/* asl.cool/carcare: the app (2026-12-09).
   Colleen's rules: every wrong answer gets a clear, short "why that's wrong" and "why the right one is right";
   every part has a read-aloud (🔊) button. No sign-in; scores stay in this browser (localStorage aslcool-carcare-v1). */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var KEY = 'aslcool-carcare-v1', store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function best(id) { return store[id]; }
  function setBest(id, pct) { if (store[id] === undefined || pct > store[id]) { store[id] = pct; save(); } }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function unit(id) { for (var i = 0; i < CC.units.length; i++) if (CC.units[i].id === id) return CC.units[i]; return null; }
  /* 2026-12-11 Teacher Portal: closed units stay out of mixed practice (unit ids = features.json unit ids) */
  function unitOpen(id) { return !window.ASLF || window.ASLF.show(id); }
  function openUnits() { return CC.units.filter(function (u) { return unitOpen(u.id); }); }
  /* per-question switch (2026-12-11): a teacher hid this question / flashcard (always false for a signed-in teacher); qBtn = the teacher's hide toggle */
  function qOff(t) { return !!(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); }
  function qBtn(t, u) { return window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }
  function openMix(mix) { return mix.filter(function (m) { return unitOpen(m[0]); }); }
  var NONE_OPEN = '<p>Your teacher hasn’t opened any units for this yet.</p>';
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  /* every simulator's id, unit, icon, title and sub, in listing order (sims-index.js; the sim files load only when opened) */
  function simIdx() { return CC.simIndex || CC.simList || []; }

  /* ---------- read aloud ---------- */
  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]US/i.test(v.lang); });
    voice = vs.filter(function (v) { return /Samantha|Google US English|Aria|Jenny|Natural/i.test(v.name); })[0] || vs[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four', 'twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'twenty-nine', 'thirty', 'thirty-one'];
  var DENW = { 2: ['half', 'halves'], 4: ['quarter', 'quarters'], 8: ['eighth', 'eighths'], 16: ['sixteenth', 'sixteenths'], 32: ['thirty-second', 'thirty-seconds'], 64: ['sixty-fourth', 'sixty-fourths'] };
  function fracWords(a, b) { var d = DENW[b], n = NUMW[a]; if (!d || !n) return a + ' over ' + b; return n + ' ' + (a === 1 ? d[0] : d[1]); }
  function plain(html) {
    var d = document.createElement('div'); d.innerHTML = String(html).replace(/<br\s*\/?>/g, '. ').replace(/<\/(li|p|div|h\d)>/g, '. ');
    var t = d.textContent || '';
    t = t.replace(/\b(LT|P)?(\d{3})\/(\d{2})\s?R(\d{2})\b/g, function (m, p, w, a, r) { return (p ? p.split('').join(' ') + ' ' : '') + w + ' slash ' + a + ' R ' + r; })
      .replace(/\b(\d{1,2})W-(\d{2})\b/g, '$1 W $2')
      .replace(/(\d{1,2})\/(\d{1,2})(?:"|\s?inch(?:es)?\b)/g, function (m, a, b) { return fracWords(+a, +b) + ' of an inch'; })
      .replace(/ft-lb/g, 'foot pounds').replace(/\b(VIN|SAE|API|ABS|PPE|PSI|psi|OBD|SDS|GVWR|MSRP|ATF|CO|EV|LED|TPMS|AWD|EPA|OSHA|DA)(s?)\b/g, function (m, a, pl) { return a.toUpperCase().split('').join(' ') + (pl ? 's' : ''); }).replace(/°F/g, ' degrees').replace(/→/g, ', then ').replace(/[✓✗🔊★•]/g, ' ').replace(/\bvs\.?/g, 'versus').replace(/\s+/g, ' ').trim();
    return t;
  }
  var speakingBtn = null;
  function say(text, btn) {
    if (!window.speechSynthesis) { alert('Read aloud isn’t available in this browser.'); return; }
    if (speechSynthesis.speaking && speakingBtn === btn) { speechSynthesis.cancel(); mark(null); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(plain(text)); u.rate = store.rate || 0.95; if (voice) u.voice = voice; u.lang = 'en-US';
    u.onend = u.onerror = function () { if (speakingBtn === btn) mark(null); };
    mark(btn); speechSynthesis.speak(u);
  }
  function mark(b) { if (speakingBtn) speakingBtn.classList.remove('on'); speakingBtn = b; if (b) b.classList.add('on'); }
  function sayBtn(text, label) { return '<button class="say" type="button" data-say="' + esc(text) + '" aria-label="Read aloud">🔊' + (label ? ' <span>' + label + '</span>' : '') + '</button>'; }
  CC.sayBtn = sayBtn;      // explain.js builds its read-aloud buttons with this
  document.addEventListener('click', function (e) { var b = e.target.closest('.say'); if (b) { e.preventDefault(); e.stopPropagation(); say(b.getAttribute('data-say'), b); } }, true);
  function stopTalk() { if (window.speechSynthesis) speechSynthesis.cancel(); mark(null); }

  /* read-aloud speed (2026-12-10): slow / normal / fast, kept on this device */
  var RATES = [[0.75, '🐢 Slow'], [0.95, 'Normal'], [1.15, '🐇 Fast']];
  function speedBtn() {
    var hd = document.querySelector('header'); if (!hd || hd.querySelector('.speed')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'speed';
    function lbl() { var r = store.rate || 0.95, n = RATES.filter(function (x) { return x[0] === r; })[0] || RATES[1]; b.innerHTML = '🔊 <span class="sl">Reading speed: </span><b>' + n[1] + '</b>'; b.setAttribute('aria-label', 'Reading speed: ' + n[1]); }
    b.onclick = function () { var r = store.rate || 0.95, k = 0; RATES.forEach(function (x, j) { if (x[0] === r) k = j; }); store.rate = RATES[(k + 1) % RATES.length][0]; save(); lbl(); say('This is how fast I will read.', b); };
    lbl(); hd.appendChild(b);
    /* bigger text (2026-12-10): three sizes, kept on this device */
    var t = document.createElement('button'); t.type = 'button'; t.className = 'speed tsize';
    var SIZES = [[1, 'Normal'], [1.15, 'Big'], [1.3, 'Bigger']];
    function tl() { var z = store.zoom || 1, n = SIZES.filter(function (x) { return x[0] === z; })[0] || SIZES[0]; t.innerHTML = '🔠 <span class="sl">Text: </span><b>' + n[1] + '</b>'; t.setAttribute('aria-label', 'Text size: ' + n[1]); document.documentElement.style.setProperty('--ccz', z); document.body.classList.toggle('ccbig', z > 1); }
    t.onclick = function () { var z = store.zoom || 1, k = 0; SIZES.forEach(function (x, j) { if (x[0] === z) k = j; }); store.zoom = SIZES[(k + 1) % SIZES.length][0]; save(); tl(); };
    tl(); hd.appendChild(t);
  }

  /* tap a word to see what it means (2026-12-10). Only in notes, answer explanations and simulator feedback,
     never in a question, so a meaning can't give an answer away. Words come from glossary.js. */
  var GLOSS = null;
  function glossList() {
    if (GLOSS) return GLOSS;
    GLOSS = [];
    (CC.glossary || []).forEach(function (g, k) { [g[0]].concat(g[2] || []).forEach(function (w) { GLOSS.push({ w: w, k: k }); }); });
    GLOSS.sort(function (a, b) { return b.w.length - a.w.length; });
    var alt = GLOSS.map(function (x) { return x.w.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&').replace(/ /g, '\\s'); }).join('|');
    GLOSS.re = new RegExp('(^|[^A-Za-z0-9])(' + alt + ')(?![A-Za-z0-9])', 'i');
    GLOSS.find = function (t) { t = t.toLowerCase().replace(/\s+/g, ' '); for (var i = 0; i < GLOSS.length; i++) if (GLOSS[i].w.toLowerCase() === t) return GLOSS[i].k; return -1; };
    return GLOSS;
  }
  function linkTerms(root) {
    if (!root || !CC.glossary || root.getAttribute('data-gl')) return;
    root.setAttribute('data-gl', '1');
    var G = glossList(), used = {}, walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = walker.nextNode())) { if (!n.parentNode.closest('button,a,summary,.term,.say,script,style,svg,input,textarea')) nodes.push(n); }
    nodes.forEach(function (node) {
      var txt = node.nodeValue, out = document.createDocumentFragment(), changed = false, guard = 0;
      while (txt && guard++ < 20) {
        var m = G.re.exec(txt); if (!m) break;
        var k = G.find(m[2]), at = m.index + m[1].length;
        if (k < 0 || used[k]) { out.appendChild(document.createTextNode(txt.slice(0, at + m[2].length))); txt = txt.slice(at + m[2].length); continue; }
        used[k] = 1; changed = true;
        out.appendChild(document.createTextNode(txt.slice(0, at)));
        var b = document.createElement('button'); b.type = 'button'; b.className = 'term'; b.setAttribute('data-g', k); b.textContent = m[2];
        out.appendChild(b); txt = txt.slice(at + m[2].length);
      }
      if (!changed) return;
      out.appendChild(document.createTextNode(txt));
      node.parentNode.replaceChild(out, node);
    });
  }
  var termPop = null;
  function closeTerm() { if (termPop) { termPop.remove(); termPop = null; } }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.term');
    if (!t) { if (termPop && !e.target.closest('.termpop')) closeTerm(); return; }
    e.preventDefault(); e.stopPropagation();
    var g = CC.glossary[+t.getAttribute('data-g')]; if (!g) return;
    closeTerm();
    termPop = el('<div class="termpop" role="dialog" aria-label="What it means"><div class="tpw">' + esc(g[0]) + '</div><div class="tpd">' + esc(g[1]) + '</div><div class="tpa">' + sayBtn(g[0] + '. ' + g[1], 'Read') + '<button type="button" class="btn ghost tpx">Close</button></div></div>');
    document.body.appendChild(termPop);
    termPop.querySelector('.tpx').onclick = closeTerm;
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTerm(); });
  window.addEventListener('hashchange', closeTerm);

  /* missed-question list (2026-12-10): every miss goes on the list; two right answers in a row take it off.
     Also when each question was last seen, so "Study what I need most" can pick older ones first. */
  function track(q, ok) {
    if (!q || !q.key) return;
    var mq = store.mq || (store.mq = {}), seen = store.seen || (store.seen = {}), now = Date.now(), m = mq[q.key];
    seen[q.key] = now;
    if (!ok) mq[q.key] = { u: q.unit, w: (m ? m.w : 0) + 1, r: 0, t: now };
    else if (m) { m.r++; m.t = now; if (m.r >= 2) delete mq[q.key]; }
    save();
  }
  function missCount() { return Object.keys(store.mq || {}).length; }

  /* ---------- page frame ---------- */
  function page(title, sub, back, body) {
    app.innerHTML = '<div class="crumbs">' + (back ? '<a href="' + back[0] + '" class="back">← ' + esc(back[1]) + '</a>' : '') + '</div>' +
      '<div class="ptitle"><h2>' + title + '</h2>' + (sub ? '<p class="lead">' + sub + '</p>' : '') + '</div>' + body;
    window.scrollTo(0, 0);
  }

  /* ---------- home: the chooser (2026-12-12, kit/path.js) ----------
     One question at a time: What are you getting ready for? → How do you want to study? → a short list. The old full home page is #all
     ("View everything on this site"). Course facts from Canvas 39221: the final (word-bank Part ID at the end), unit tests for Units 1 to 7
     (Unit 2 = Tools test + Tool Box ID), Units 8 and 9 on the final only. */
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
    if (!window.KPATH) return homeAll();
    var units = openUnits();
    function T(href, icon, name, sub, b) { return { href: href, icon: icon, name: name, sub: sub, best: b }; }
    function uOpt(u, sub) { return { key: u.id, href: '#u/' + u.id, icon: '<b style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;background:' + u.color + ';color:#0d0f20;font-size:22px">' + u.n + '</b>', label: esc(u.name), sub: sub }; }
    var fb = best('finaltest'), d = daysLeft(), mc = missCount();
    /* 🌙 Night before the final: first in the list when the final is today or tomorrow, last otherwise */
    function nightFirstOpt(o) {
      var n = { key: 'night', href: '#night', icon: '🌙', label: 'Night before the final', sub: 'The test format, your class’s answers, mix-ups, and a 10-question last check' };
      return d === 0 || d === 1 ? [n].concat(o) : o.concat([n]);
    }
    var tree = { q: 'What are you getting ready for?', opts: [
      { key: 'final', icon: '🏁', label: 'The final exam', sub: 'Every unit, then Part ID with a word bank', next: { q: 'How do you want to study for the final?', opts: nightFirstOpt([
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'The big ideas, your teacher’s answers, and the pictures', title: 'Go over what you need to know', items: [
          T('#ready', '📊', 'How ready am I?', 'Every unit’s score in one place, and what to study'),
          T('#explain', '▶️', 'See it move', 'Short animations: brakes, oil, tires, jump-starting, and more'),
          T('#class', '📚', 'Your class vs. real cars', 'Where your teacher’s answer is different, side by side'),
          T('#dash', '🚨', 'Dashboard lights', 'What each light means'),
          T('#tools', '🔧', 'Tool ID', 'Pictures with a word bank, like the test'),
          T('#vin', '🔢', 'VIN decoder', 'What each character means'),
          T('#tirecode', '🛞', 'Tire code reader', 'Read P215/65R15 and the DOT date'),
          T('#oilgrade', '🛢️', 'What does 5W-30 mean?', 'Oil grades, thicker and thinner')] },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'See if you are right, and why, after every answer', title: 'Practice questions', items: [
          T('#study', '🎯', 'Study what I need most', 'About 12 questions picked for you' + (mc ? ' · ' + mc + ' to try again' : '')),
          T('#final/practice', '💬', 'Practice mode', '30 mixed questions, answers as you go', best('final')),
          T('#final/quick', '⚡', 'Quick review', '10 questions, about 5 minutes', best('quick')),
          T('#final/safety', '🦺', 'Safety challenge', '12 questions about staying safe', best('safetyc')),
          T('#partid', '🔎', 'Part ID round', 'Name the part from a word bank'),
          T('#class/quiz', '📚', 'Answer it your class’s way', 'A drill on your teacher’s answers')] },
        { key: 'test', icon: '📝', label: 'Test myself', sub: 'Like the real thing: your score at the end', title: 'Test yourself', items: [
          T('#final/test', '📝', 'Test mode: like the real final', '40 questions from every unit, then 10 Part ID', fb),
          T('#print', '🖨️', 'Print a practice test', 'On paper, with an answer key'),
          T('#sim/mystery', '🕵️', 'Mystery car: the final challenge', 'Inspect a car, find its 3 problems', best('sim:mystery'))] },
        { key: 'hands', href: '#play', icon: '🎮', label: 'Hands-on practice', sub: playCount() + ' simulators and activities, by unit or by part of the car' }
      ]) } },
      { key: 'utest', icon: '📋', label: 'A unit test', sub: 'Units 1 to 7 each have a test', next: { q: 'Which unit test?', opts: units.filter(function (u) { return utestLen(u.id); }).map(function (u) {
        var b = best('utest:' + u.id); return uOpt(u, esc(u.test) + (b !== undefined ? ' · Best ' + b + '%' : ''));
      }) } },
      { key: 'today', icon: '📅', label: 'Today’s class', sub: 'Notes, flashcards, and simulators for the unit you are on', next: { q: 'Which unit are you on?', opts: units.map(function (u) {
        var b = best('quiz:' + u.id); return uOpt(u, esc(u.test) + (b !== undefined ? ' · Best quiz ' + b + '%' : ''));
      }) } },
      { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'With your class, or on your own', next: { q: 'Who is playing?', opts: [
        { key: 'join', href: '#join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' },
        { key: 'solo', icon: '🎮', label: 'Just me', sub: 'Quiz games and simulators', title: 'Games to play on your own', items: [
          T('#solo', '🎮', 'Play solo', 'Quiz games at your own pace'),
          T('#play', '🛠️', 'Games & simulators', playCount() + ' hands-on activities')].concat(arcadeTiles('')) }
      ] } },
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board or print', next: { q: 'What do you need?', opts: [
        { key: 'class', href: '#classgames', icon: '📽️', label: 'Run a class game', sub: 'Students join on their own devices' },
        { key: 'sims', href: '#play', icon: '🛠️', label: 'Show a simulator', sub: playCount() + ' to put on the board, by unit or by part of the car' },
        units.length ? { key: 'present', icon: '🖥️', label: 'Present the flashcards', sub: 'One big card at a time', next: { q: 'Which unit’s cards?', opts: units.map(function (u) { var o = uOpt(u, u.cards.length + ' cards'); o.href = '#present/' + u.id; return o; }) } } : null,
        { key: 'print', href: '#print', icon: '🖨️', label: 'Print a practice test', sub: 'The final or one unit test, with an answer key' },
        { key: 'guide', href: 'teachers.html', icon: '📄', label: 'Teacher guide', sub: 'One page: what is on this site' }
      ] } }
    ] };
    var top = (d !== null && d >= 0 ? countdown() : '') +
      '<a class="review r4" href="#study"><span class="big">🎯</span><div><b>Study what I need most</b>About 12 questions picked for you, from what you missed and your weakest units. About 10 minutes.' + (mc ? ' <span class="pill">' + mc + ' to try again</span>' : '') + '</div></a>';
    var p = path || [];
    app.innerHTML = KPATH.render({ base: '#go', all: '#all', key: 'carcare', path: p, tree: tree, top: top }) +
      (p.length ? '' : (d === null || d < 0 ? countdown() : '') + '<div class="quick"><a href="#ready" class="qk">📊 How ready am I?</a><a href="#explain" class="qk">▶ See it move</a><a href="#progress" class="qk">📤 Send my progress to my teacher</a></div>');
    wireCountdown();
    window.scrollTo(0, 0);
  }
  function homeAll() {
    var tiles = CC.units.map(function (u) {
      var b = best('quiz:' + u.id);
      return '<a class="utile" href="#u/' + u.id + '" style="--uc:' + u.color + '"><div class="uicon"><span class="un">' + u.n + '</span>' + (CC.unitImg ? '<img class="uimg" src="img/units/unit-' + u.id + '.png" alt="">' : '<span class="ue">' + u.icon + '</span>') + '</div>' +
        '<h3>' + esc(u.name) + '</h3><div class="ut">' + esc(u.test) + '</div>' + (b !== undefined ? '<div class="best">Best quiz: ' + b + '%</div>' : '') + '</a>';
    }).join('');
    var fb = best('finaltest'), fbp = best('final');
    app.innerHTML = (window.KPATH ? '<p style="margin:0 0 10px"><a class="btn" href="#go">🧭 Not sure where to start? Help me choose</a></p>' : '') +
      '<div class="card hero"><img class="cover" src="img/cover.png" alt=""><div class="txt"><h2>Car Care Essentials: study for the final</h2>' +
      '<p class="lead">Short notes, flashcards, quizzes that explain every answer, and hands-on practice for every unit. Tap 🔊 anywhere to hear it read aloud.</p>' + sayBtn('Car Care Essentials: study for the final. Short notes, flashcards, quizzes that explain every answer, and hands-on practice for every unit. Tap the speaker button anywhere to hear it read aloud.', 'Read this') + '</div></div>' +
      '<a class="review r4" href="#study"><span class="big">🎯</span><div><b>Study what I need most</b>One tap: about 12 questions picked for you, from what you missed, your weakest units, and safety. About 10 minutes.' + (missCount() ? ' <span class="pill">' + missCount() + ' to try again</span>' : '') + '</div></a>' +
      countdown() +
      '<a class="review" href="#final"><span class="big">🏁</span><div><b>Final Exam Review</b>A 50-question test like the real final, or practice with answers as you go.' + (fb !== undefined ? ' Your best test: ' + fb + '%.' : fbp !== undefined ? ' Your best practice: ' + fbp + '%.' : '') + '</div></a>' +
      '<a class="review r3" href="#play"><span class="big">🎮</span><div><b>Games &amp; simulators</b>' + playCount() + ' hands-on activities: jump-start a car, change a flat, fix the brakes and more. Each one says which unit it practices.</div></a>' +
      '<a class="review r2" href="#partid"><span class="big">🔎</span><div><b>Part ID round</b>Name the part from a word bank, like the last section of the final.</div></a>' +
      '<div class="quick"><a href="#night" class="qk">🌙 Night before the final</a><a href="#ready" class="qk">📊 How ready am I?</a><a href="#progress" class="qk">📤 Send my progress to my teacher</a><a href="#explain" class="qk">▶ See it move</a><a href="#vin" class="qk">🔢 VIN decoder</a><a href="#tirecode" class="qk">🛞 Tire code reader</a><a href="#oilgrade" class="qk">🛢️ What does 5W-30 mean?</a><a href="#dash" class="qk">🚨 Dashboard lights</a><a href="#bench" class="qk">🧰 Workbench</a><a href="#tools" class="qk">🔧 Tool ID</a></div>' +
      '<div class="sem">Units</div><div class="utiles">' + tiles + '</div>' +
      gamesCard() +
      '<p class="note">Made for studying, not by the class. Where the class slides say something confusing or wrong, the notes point it out in <i>italics</i>. Your scores stay on this device only.</p>';
    wireCountdown();
    window.scrollTo(0, 0);
  }

  /* ---------- #explain (2026-12-12): every animated explanation in one gallery, by unit. Nothing plays until she taps Show me. ---------- */
  function explainPage() {
    if (!CC.explainers) return home();
    var order = {}; CC.units.forEach(function (u) { order[u.id] = u.n; });
    var list = CC.explainers.filter(function (e) { return e.units.some(function (id) { return unitOpen(id); }); });
    list.sort(function (a, b) { return (order[a.units[0]] || 99) - (order[b.units[0]] || 99); });
    var cardsHtml = list.map(function (e) {
      var U = unit(e.units[0]);
      return '<div class="excard">' + (U ? '<a class="exu" href="#u/' + U.id + '/learn" style="background:' + U.color + '">Unit ' + U.n + ': ' + esc(U.name) + '</a>' : '') +
        '<h3>' + esc(e.title) + '</h3><p>' + esc(e.cap) + '</p>' + CC.ex.btn(e.id, false, true) + '</div>';
    }).join('');
    page('▶ See it move', 'Short animations of the ideas that show up most on the tests. Tap ▶ Show me to watch one; tap 🔊 to hear it.', ['#', 'Home'],
      '<div class="exgal">' + cardsHtml + '</div>' +
      '<div class="actions"><a class="btn primary" href="#study">🎯 Study what I need most</a><a class="btn" href="#ready">📊 How ready am I?</a><a class="btn ghost" href="#">Home</a></div>');
    CC.ex.css();
  }

  /* ---------- how ready am I? (2026-12-09): every unit's quiz, last test, and simulators in one place ---------- */
  /* final exam countdown (2026-12-10): she types her final's date; each day gets 2-3 tasks picked from her results.
     Tapping a task marks it done for today (kept on this device). */
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function daysLeft() {
    if (!store.examDate) return null;
    var p = store.examDate.split('-'), ex = new Date(+p[0], +p[1] - 1, +p[2]), t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((ex - t) / 86400000);
  }
  function weakUnits(n) {
    return openUnits().map(function (u) { var sc = unitScore(u.id); return [u, sc === undefined ? -1 : sc]; }).sort(function (a, b) { return a[1] - b[1]; }).slice(0, n).map(function (x) { return x[0]; });
  }
  function planTasks(d) {
    var w = weakUnits(2), u = w[0];
    if (!u) return [['#final', '🏁 Final Exam Review']];
    var sims = simIdx().filter(function (x) { return x.unit === u.id && !simMastered(x.id); });
    var sim = sims.filter(function (x) { return best('sim:' + x.id) === undefined; })[0] || sims[0];
    var T = [];
    if (d === 0) {
      T.push(['#night', '🌙 One calm last look: Night before the final']);
      T.push(['#final/quick', '⚡ Warm up with a Quick review (5 minutes)']);
      T.push(['#u/' + u.id + '/learn', '📖 Skim your ' + u.name + ' notes one last time']);
    } else if (d === 1) {
      T.push(['#night', '🌙 Night before the final: format, mix-ups, last check']);
      T.push(['#final/safety', '🦺 Safety challenge']);
      T.push(['#partid', '🔎 Part ID round']);
    } else if (d === 2) {
      T.push(['#final/test', '📝 Full practice test (test mode)']);
      T.push(['#study', '🎯 Then: Study what I need most']);
    } else if (d <= 6) {
      var ut = weakTestUnit();
      T.push(['#study', '🎯 Study what I need most']);
      if (ut) T.push(['#final/unit/' + ut.id, '📋 Unit test practice: ' + ut.name]);
      if (sim) T.push(['#sim/' + sim.id, '🎮 ' + sim.title + ' (try 🎯 Challenge mode)']);
      else T.push(['#final/quick', '⚡ Quick review']);
    } else {
      T.push(['#u/' + u.id + '/learn', '📖 Read your weakest unit’s notes: ' + u.name]);
      T.push(['#quiz/' + u.id, '✅ Take the ' + u.name + ' quiz']);
      if (sim) T.push(['#sim/' + sim.id, '🎮 ' + sim.title]);
      T.push(['#study', '🎯 Study what I need most']);
    }
    return T;
  }
  function countdown() {
    var d = daysLeft();
    if (d === null || d < 0) {
      return '<div class="cdown set"><b>📅 When is your final?</b> <input type="date" id="exdate" aria-label="Date of your final exam"> <button type="button" class="btn" id="exsave">Make my plan</button>' +
        (d !== null && d < 0 ? ' <span class="small">Your last final date has passed.</span>' : '') + '<div class="small">You get a short study plan for each day until the final. It stays on this device.</div></div>';
    }
    var today = dayKey(), done = (store.planDone && store.planDone[today]) || [], T = planTasks(d);
    var head = d === 0 ? '📅 Your final is TODAY. You’ve got this!' : d === 1 ? '📅 Your final is TOMORROW' : '📅 ' + d + ' days until your final';
    var talk = head.replace('📅 ', '') + '. Today’s plan: ' + T.map(function (t) { return t[1].replace(/^\S+\s/, ''); }).join('. ') + '.';
    return '<div class="cdown"><div class="cdhead"><b>' + (d <= 1 ? '<a href="#night" class="cdnight">' + head + ' 🌙</a>' : head) + '</b>' + sayBtn(talk, 'Read') + '<button type="button" class="linkbtn" id="exchange">Change date</button></div>' +
      '<div class="cdsub">Today’s plan' + (d === 1 ? ' (and get some sleep tonight)' : '') + ':</div><div class="cdtasks">' +
      T.map(function (t, k) { var ok = done.indexOf(t[0]) >= 0; return '<a class="cdtask' + (ok ? ' ok' : '') + '" href="' + t[0] + '" data-t="' + esc(t[0]) + '"><span class="ck">' + (ok ? '✓' : (k + 1)) + '</span>' + esc(t[1]) + '</a>'; }).join('') + '</div></div>';
  }
  function wireCountdown() {
    var sv = document.getElementById('exsave');
    if (sv) {
      var inp = document.getElementById('exdate'); inp.min = dayKey();
      sv.onclick = function () { if (!inp.value) { inp.focus(); return; } store.examDate = inp.value; save(); route(); };
    }
    var ch = document.getElementById('exchange'); if (ch) ch.onclick = function () { delete store.examDate; save(); route(); };
    [].forEach.call(document.querySelectorAll('.cdtask'), function (a) {
      a.addEventListener('click', function () { var k = dayKey(), t = a.getAttribute('data-t'), prev = (store.planDone && store.planDone[k]) || []; if (prev.indexOf(t) < 0) prev.push(t); store.planDone = {}; store.planDone[k] = prev; save(); });
    });
  }

  /* a unit's current score: last practice test if there is one, else the best unit quiz */
  function unitScore(uid) {
    var runs = store.finalRuns || [], last = runs.length ? runs[runs.length - 1] : null, t = last && last.by && last.by[uid];
    if (t) return Math.round(t[0] / t[1] * 100);
    return best('utest:' + uid) !== undefined ? best('utest:' + uid) : best('quiz:' + uid);
  }
  function simMastered(id) { return best('simc:' + id) !== undefined && store['simh:' + id] === 0; }

  /* Study what I need most (2026-12-10): one button, a short mixed set built from her own results */
  function bankIndex() {
    var idx = {};
    openUnits().forEach(function (u) { bankRows(u).concat(((CC.finalStyle && CC.finalStyle[u.id]) || []).filter(rowOn)).forEach(function (r) { idx[u.id + '|' + rowKey(r)] = [r, u.id]; }); });
    return idx;
  }
  function oldestFrom(uid, n, taken) {
    var seen = store.seen || {}, u = unit(uid); if (!u || !unitOpen(uid)) return [];
    return shuffle(bankRows(u)).filter(function (r) { return !taken[uid + '|' + rowKey(r)]; })
      .sort(function (a, b) { return (seen[uid + '|' + rowKey(a)] || 0) - (seen[uid + '|' + rowKey(b)] || 0); })
      .slice(0, n).map(function (r) { taken[uid + '|' + rowKey(r)] = 1; return fromBank(r, uid); });
  }
  function studyPage() {
    page('🎯 Study what I need most', 'About 12 questions picked just for you: ones you missed before, your weakest units, safety, and one Part ID. A missed question stays on your list until you get it right twice.', ['#', 'Home'], '<div class="card" id="qz"></div>');
    var box = document.getElementById('qz');
    (function go() {
      var idx = bankIndex(), taken = {}, qs = [], mq = store.mq || {}, now = Date.now();
      Object.keys(mq).filter(function (k) { return idx[k] && now - mq[k].t > 2 * 60000; })
        .sort(function (a, b) { return mq[b].w - mq[a].w || mq[a].t - mq[b].t; }).slice(0, 5)
        .forEach(function (k) { taken[k] = 1; qs.push(fromBank(idx[k][0], idx[k][1])); });
      var order = openUnits().map(function (u) { var sc = unitScore(u.id); return [u.id, sc === undefined ? -1 : sc]; }).sort(function (a, b) { return a[1] - b[1]; });
      if (!order.length) { box.innerHTML = NONE_OPEN; return; }
      order.slice(0, 2).forEach(function (o) { qs = qs.concat(oldestFrom(o[0], 2, taken)); });
      qs = qs.concat(oldestFrom('safety', 2, taken));
      shuffle(order.slice(2)).slice(0, 12 - qs.length - 1).forEach(function (o) { qs = qs.concat(oldestFrom(o[0], 1, taken)); });
      var ds = CC.diagrams.filter(function (d) { return !d.steps && unitOpen(d.unit); }), pq = [];
      if (ds.length) pq.push(function () { return partQ(pick(ds), true); });
      if (unitOpen('tools')) pq.push(function () { return toolQ(true); });
      if (unitOpen('road')) pq.push(dashQ);
      if (pq.length) qs.push(pick(pq)());
      var weak = order[0][0];
      runQuiz(box, shuffle(dedupe(qs)).slice(0, 12), { id: 'study', back: '#', again: go, byUnit: true, extra: function () {
        var sims = simIdx().filter(function (x) { return x.unit === weak && !simMastered(x.id); });
        var s = sims.filter(function (x) { return best('sim:' + x.id) === undefined; })[0] || sims[0];
        var left = missCount();
        return '<div class="card inner"><h3>Next</h3>' + (left ? '<p>' + left + ' question' + (left === 1 ? ' is' : 's are') + ' still on your try-again list. Come back later and tap <b>Study what I need most</b> again.</p>' : '<p>Your try-again list is empty. 🎉</p>') +
          (s ? '<p>Hands-on practice for your weakest unit: <a class="chipbtn on" href="#sim/' + s.id + '">' + s.icon + ' ' + esc(s.title) + '</a> Try it in 🎯 Challenge mode once you know it.</p>' : '') + '</div>';
      } });
    })();
  }

  function readyPage() {
    var runs = store.finalRuns || [], last = runs.length ? runs[runs.length - 1] : null;
    var sims = simIdx(), simsDone = sims.filter(function (x) { return best('sim:' + x.id) !== undefined; }).length;
    var strong = 0, talk = [];
    var rows = CC.units.map(function (u) {
      var q = best('quiz:' + u.id), t = last && last.by && last.by[u.id] ? last.by[u.id] : null;
      var tp = t ? Math.round(t[0] / t[1] * 100) : undefined;
      var ut = best('utest:' + u.id), score = tp !== undefined ? tp : ut !== undefined ? ut : q;
      var us = sims.filter(function (x) { return x.unit === u.id; }), ud = us.filter(function (x) { return best('sim:' + x.id) !== undefined; });
      var todo = us.filter(function (x) { return best('sim:' + x.id) === undefined; });
      var cls = score === undefined ? 'n' : score >= 80 ? 'g' : score >= 60 ? 'y' : 'r';
      if (cls === 'g') strong++;
      var next;
      if (q === undefined) next = '<a href="#quiz/' + u.id + '">Take the unit quiz</a>';
      else if (score < 80) next = '<a href="#u/' + u.id + '/learn">Read the notes</a>, then <a href="#quiz/' + u.id + '">redo the quiz</a>';
      else if (todo.length) next = 'Try <a href="#sim/' + todo[0].id + '">' + todo[0].icon + ' ' + esc(todo[0].title) + '</a>';
      else next = 'Ready ✓';
      var nextPlain = next.replace(/<[^>]+>/g, '');
      talk.push(u.name + ': ' + (score === undefined ? 'not started yet' : score + ' percent') + '.' + (ut !== undefined ? ' Unit test practice: ' + ut + ' percent.' : '') + ' Next: ' + nextPlain + '.');
      return '<div class="rcard ' + cls + '"><div class="rhead"><a href="#u/' + u.id + '">' + u.icon + ' ' + esc(u.name) + '</a><span class="rbadge">' + (score === undefined ? 'Not started' : score >= 80 ? 'Strong' : score >= 60 ? 'Getting there' : 'Needs work') + '</span></div>' +
        '<div class="rstats"><span>✅ Quiz best: <b>' + (q === undefined ? '—' : q + '%') + '</b></span><span>📝 Last test: <b>' + (t ? t[0] + ' / ' + t[1] : '—') + '</b></span>' + (utestLen(u.id) ? '<span>📋 Unit test: <b>' + (ut === undefined ? '—' : ut + '%') + '</b></span>' : '') + '<span>🎮 Simulators: <b>' + ud.length + ' of ' + us.length + '</b></span></div>' +
        '<div class="rnext">👉 Next: ' + next + '</div></div>';
    }).join('');
    var tb = best('finaltest');
    var top = '<div class="card"><div class="rtop">' +
      '<div><div class="big">' + (tb === undefined ? '—' : tb + '%') + '</div>Best test-mode score</div>' +
      '<div><div class="big">' + strong + ' / ' + CC.units.length + '</div>Units strong (80%+)</div>' +
      '<div><div class="big">' + simsDone + ' / ' + sims.length + '</div>Simulators done</div>' +
      '<div><div class="big">' + sims.filter(function (x) { return simMastered(x.id); }).length + '</div>Simulators mastered (🎯 Challenge, no hints)</div>' +
      '<div><div class="big">' + missCount() + '</div>Questions on your try-again list</div></div>' +
      (missCount() ? '<p class="rtip">👉 <a href="#study">Study what I need most</a> works through your try-again list first.</p>' : '') +
      (tb === undefined ? '<p class="rtip">👉 Start with a <a href="#final/test">full practice test</a>. It shows which units need the most work.</p>' : '<p class="rtip">' + runs.length + ' test run' + (runs.length === 1 ? '' : 's') + ' so far. <a href="#final">See them all</a> or <a href="#final/test">take another test</a>.</p>') + '</div>';
    var say0 = 'How ready am I? Best test score: ' + (tb === undefined ? 'no test yet' : tb + ' percent') + '. ' + strong + ' of ' + CC.units.length + ' units strong. ' + simsDone + ' of ' + sims.length + ' simulators done. ' + missCount() + ' questions on your try-again list. ' + talk.join(' ');
    page('📊 How ready am I?', 'Each unit uses your last practice test if you have one, or else your best unit test practice, or else your best unit quiz. Green = strong (80% or more), yellow = getting there, red = needs work. Scores stay on this device.', ['#', 'Home'],
      top + sayBtn(say0, 'Read it all') +
      '<a class="review r5" href="#progress"><span class="big">📤</span><div><b>Send my progress to my teacher</b>Makes a short summary of your scores that you can copy, email, or screenshot. No name or email is in it.</div></a>' +
      '<div class="rgrid">' + rows + '</div>');
  }

  /* ---------- 🖨️ print a practice test (2026-12-10) ----------
     The full final or one unit test, drawn from the same banks as the online tests (finalQs / unitQs), with a new random draw
     every time. Choices keep their written order ("all of the above", "A or C"). The answer key starts on its own page. */
  var LET = 'ABCDEFGH';
  function ptext(html) { var d = document.createElement('div'); d.innerHTML = String(html == null ? '' : html); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function printPick() {
    var tiles = '<a class="ptile" href="#print/final" style="--uc:#e88a2f"><span class="si">🏁</span><b>Full final exam</b><span class="ps">50 questions: 40 from every unit, then 10 Part ID</span></a>' +
      UNIT_TESTS.map(function (t) {
        var u = unit(t[0]); if (!u || !unitOpen(u.id)) return '';
        return '<a class="ptile" href="#print/' + u.id + '" style="--uc:' + u.color + '"><span class="si">' + u.icon + '</span><b>Unit ' + u.n + ': ' + esc(u.name) + '</b><span class="ps">' + t[1] + ' questions, like the real unit test</span></a>';
      }).join('');
    var sub = 'Pick a test. You get a paper copy with a name line, the questions, and an answer key that starts on its own page. Every print has new questions.';
    page('🖨️ Print a practice test', sub, ['#final', 'Final Exam Review'], sayBtn('Print a practice test. ' + sub + ' Pick the full final, or one unit test, units 1 to 7.', 'Read') + '<div class="ptiles">' + tiles + '</div>');
  }
  function printPage(which) {
    if (!which) return printPick();
    var u = which === 'final' ? null : unit(which);
    if (which !== 'final' && (!u || !utestLen(which) || !unitOpen(which))) return printPick();
    var qs, secs, D;
    keepOrder = true;
    try {
      if (!u) { D = finalQs(); qs = D.qs; secs = [[0, D.N1, 'Part 1: Every unit', ''], [D.N1, qs.length - D.N1, 'Part 2: Part ID', 'Name the part, tool, or light in each picture.']]; }
      else {
        D = unitQs(which); qs = D.qs;
        secs = [[0, D.nC, 'Part 1: Multiple choice', 'Fill in the circle next to the best answer.'], [D.nC, D.nT, 'Part 2: True or false', 'If any part of the sentence is wrong, the whole thing is false.'], [D.nC + D.nT, D.nM, 'Part 3: Mark all that apply', 'Fill in the square next to every answer that fits. You only get the point if you mark all the right ones and none of the wrong ones.']];
      }
    } finally { keepOrder = false; }
    if (!qs.length) return page('🖨️ Print a practice test', '', ['#print', 'Print a practice test'], '<div class="card">' + NONE_OPEN + '</div>');
    var title = u ? 'Unit ' + u.n + ' Practice Test: ' + u.name : 'Car Care Essentials: Practice Final Exam';
    function secHead(k) {
      var s = secs.filter(function (x) { return x[0] === k && x[1] > 0; })[0];
      return s ? '<div class="psec"><b>' + esc(s[2]) + '</b>' + (s[3] ? ' <span>' + esc(s[3]) + '</span>' : '') + '</div>' : '';
    }
    function qHtml(q, k) {
      var multi = q.type === 'multi', tf = q.type === 'tf', ch;
      if (tf) ch = '<div class="pch ptf"><span><i class="pb"></i>True</span><span><i class="pb"></i>False</span></div>';
      else ch = '<ul class="pch">' + q.choices.map(function (c, j) { return '<li><i class="pb' + (multi ? ' sq' : '') + '"></i><b>' + LET[j] + '.</b> <span>' + esc(c.t) + '</span></li>'; }).join('') + '</ul>';
      var tag = multi ? (/all that apply/i.test(ptext(q.q)) ? '' : '<span class="pmark">(Mark ALL that apply)</span> ') : tf ? '<span class="pmark">(True or false)</span> ' : '';
      return secHead(k) + '<div class="pqi" id="pq-' + k + '"><div class="pqt"><span class="pqn">' + (k + 1) + '.</span><div>' + tag + q.q + '</div></div>' +
        (q.pic ? '<div class="qpic ppic">' + q.pic + '</div>' : '') + ch + '</div>';
    }
    function keyRow(q, k) {
      var a = q.type === 'tf' ? (q.ans === 0 ? 'True' : 'False') : q.type === 'multi' ? q.ans.map(function (j) { return LET[j]; }).join(', ') : LET[q.ans];
      var at = q.type === 'tf' ? '' : ' <span class="pkat">(' + esc(ansText(q)) + ')</span>';
      var why = esc(ptext(q.why)).replace(/(For your class:|On a real car:|In real shops:)/g, '<b>$1</b>');
      var fix = q.fix ? '<i>Wrong part: ' + esc(ptext(q.fix)) + '</i> ' : '';
      return '<div class="pkr"><b class="pkn">' + (k + 1) + '. ' + a + '</b>' + at + '<div class="pkw">' + fix + why + '</div></div>';
    }
    var sheet = '<div class="psheet"><div class="phead"><h1>' + esc(title) + '</h1>' +
      '<div class="plines"><span>Name: <i class="pline"></i></span><span>Date: <i class="pline sh"></i></span><span>Score: <i class="pline xs"></i> / ' + qs.length + '</span></div>' +
      '<p class="pinst">' + qs.length + ' questions, 1 point each. Fill in the circle (or the squares) for your answer. The answer key is on the last page' + (qs.length > 30 ? 's' : '') + '.</p></div>' +
      qs.map(qHtml).join('') +
      '<div class="pkey"><h2>Answer key: ' + esc(title) + '</h2><p class="pinst">Each answer has a short why. “For your class” is what your teacher expects on the test; “On a real car” is what real repair shops and makers say.</p>' + qs.map(keyRow).join('') + '</div></div>';
    var talk = title + '. ' + qs.length + ' questions. Tap Print to print it, or New set of questions to get different questions. The answer key starts on a new page at the end.';
    app.innerHTML = '<div class="noprint"><div class="crumbs"><a href="#print" class="back">← Pick another test</a></div>' +
      '<div class="ptitle"><h2>🖨️ ' + esc(title) + '</h2><p class="lead">This is what prints. The answer key starts on a new page at the end, so you can keep it apart.</p></div>' +
      '<div class="actions pbar"><button type="button" class="btn primary" id="pgo">🖨️ Print</button><button type="button" class="btn" id="pnew">🔄 New set of questions</button>' + sayBtn(talk, 'Read') + '</div></div>' + sheet;
    qs.forEach(function (q, k) { if (q.after) q.after(document.getElementById('pq-' + k)); });
    [].forEach.call(app.querySelectorAll('.psheet .dg.focus [data-p].hl'), function (n) { n.style.animation = 'none'; });
    document.getElementById('pgo').onclick = function () { stopTalk(); window.print(); };
    document.getElementById('pnew').onclick = function () { stopTalk(); printPage(which); var b = document.getElementById('pnew'); if (b) b.focus({ preventScroll: true }); };
    window.scrollTo(0, 0);
  }

  /* ---------- 📤 send my progress (2026-12-10) ----------
     A short plain-text summary she can copy, email, or screenshot. No name, email, or anything that identifies her. */
  function progressInfo() {
    var sims = simIdx(), runs = store.finalRuns || [], rd = store.read || {}, I = {};
    I.date = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    I.units = CC.units.map(function (u) {
      var nr = (u.notes || []).filter(function (s, i) { return rd[u.id + ':' + i]; }).length;
      return { u: u, read: nr, notes: (u.notes || []).length, quiz: best('quiz:' + u.id), utest: utestLen(u.id) ? best('utest:' + u.id) : null, score: unitScore(u.id) };
    });
    var sc = I.units.filter(function (x) { return x.score !== undefined; });
    I.started = sc.length;
    I.avg = sc.length ? Math.round(sc.reduce(function (a, x) { return a + x.score; }, 0) / sc.length) : null;
    I.strong = sc.filter(function (x) { return x.score >= 80; }).length;
    I.ftBest = best('finaltest');
    I.last3 = runs.slice(-3).reverse().map(function (r) { var d = new Date(r.d); return { d: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), s: r.s, n: r.n, p: Math.round(r.s / r.n * 100) }; });
    I.runs = runs.length;
    I.simN = sims.length;
    I.simDone = sims.filter(function (x) { return best('sim:' + x.id) !== undefined; }).length;
    I.simM = sims.filter(function (x) { return simMastered(x.id); }).length;
    I.tryAgain = missCount();
    I.weak = I.units.slice().sort(function (a, b) { return (a.score === undefined ? -1 : a.score) - (b.score === undefined ? -1 : b.score); }).slice(0, 5);
    var dl = daysLeft();
    I.exam = dl !== null && dl >= 0 ? { d: dl, s: (function () { var p = store.examDate.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); })() } : null;
    if (I.exam) {
      var done = (store.planDone && store.planDone[dayKey()]) || [];
      I.plan = planTasks(dl).map(function (t) { return { t: t[1].replace(/^\S+\s/, ''), ok: done.indexOf(t[0]) >= 0 }; });
    }
    return I;
  }
  function pctTxt(v) { return v === undefined || v === null ? 'not yet' : v + '%'; }
  function progressText(I, short) {
    var L = ['My Car Care study progress', I.date, ''];
    L.push('Overall readiness: ' + (I.avg === null ? 'not started yet' : I.avg + '% average across ' + I.started + ' of ' + I.units.length + ' units started') + '. Units strong (80% or more): ' + I.strong + ' of ' + I.units.length + '.');
    if (!short) {
      L.push('', 'By unit (notes read, best quiz, best unit test):');
      I.units.forEach(function (x) { L.push('- ' + x.u.n + '. ' + x.u.name + ': notes ' + x.read + ' of ' + x.notes + ', quiz ' + pctTxt(x.quiz) + (x.utest === null ? '' : ', unit test ' + pctTxt(x.utest))); });
    }
    L.push('', 'Practice final (test mode): best ' + pctTxt(I.ftBest) + (I.last3.length ? '. Last ' + I.last3.length + ': ' + I.last3.map(function (r) { return r.d + ' ' + r.s + '/' + r.n + ' (' + r.p + '%)'; }).join(', ') : '') + '.');
    L.push('Simulators mastered (Challenge mode, no hints): ' + I.simM + ' of ' + I.simN + '. Tried: ' + I.simDone + '.');
    L.push('Questions on my try-again list: ' + I.tryAgain + '.');
    L.push('Weakest units: ' + I.weak.map(function (x) { return x.u.name + ' (' + (x.score === undefined ? 'not started' : x.score + '%') + ')'; }).join(', ') + '.');
    if (I.exam) {
      L.push('', 'Final exam: ' + I.exam.s + ' (' + (I.exam.d === 0 ? 'today' : I.exam.d === 1 ? 'tomorrow' : I.exam.d + ' days left') + ').');
      L.push('Today’s plan: ' + I.plan.filter(function (p) { return p.ok; }).length + ' of ' + I.plan.length + ' done.' + (short ? '' : ' ' + I.plan.map(function (p) { return (p.ok ? '[done] ' : '[not yet] ') + p.t; }).join('; ')));
    }
    return L.join('\n');
  }
  function pgBar(p) { var c = p === undefined || p === null ? '' : p >= 80 ? 'g' : p >= 60 ? 'y' : 'r'; return '<span class="hbar"><i class="' + c + '" style="width:' + (p ? Math.max(p, 3) : 0) + '%"></i></span>'; }
  function progressPage() {
    var I = progressInfo(), text = progressText(I), mailText = text;
    var SUBJ = 'My Car Care study progress';
    function mailHref(t) { return 'mailto:?subject=' + encodeURIComponent(SUBJ) + '&body=' + encodeURIComponent(t); }
    if (mailHref(mailText).length > 1900) mailText = progressText(I, true) + '\n\n(The full list by unit is on the study site. I can show you.)';
    if (mailHref(mailText).length > 1900) mailText = mailText.slice(0, 1200) + '…';
    var urows = I.units.map(function (x) {
      return '<div class="urow"><span>' + x.u.icon + ' ' + esc(x.u.name) + '<span class="small pgsub">Notes ' + x.read + ' of ' + x.notes + ' · Quiz ' + pctTxt(x.quiz) + (x.utest === null ? '' : ' · Unit test ' + pctTxt(x.utest)) + '</span></span>' + pgBar(x.score) + '<b>' + (x.score === undefined ? '—' : x.score + '%') + '</b></div>';
    }).join('');
    var shot = '<div class="card pgshot" id="pgshot"><div class="pgh"><b>📤 My Car Care study progress</b><span>' + esc(I.date) + '</span></div>' +
      '<div class="rtop"><div><div class="big">' + (I.avg === null ? '—' : I.avg + '%') + '</div>Overall readiness</div><div><div class="big">' + I.strong + ' / ' + I.units.length + '</div>Units strong (80%+)</div><div><div class="big">' + (I.ftBest === undefined ? '—' : I.ftBest + '%') + '</div>Best practice final</div>' +
      '<div><div class="big">' + I.simM + ' / ' + I.simN + '</div>Simulators mastered</div><div><div class="big">' + I.tryAgain + '</div>On my try-again list</div>' + (I.exam ? '<div><div class="big">' + I.exam.d + '</div>Days until the final</div>' : '') + '</div>' +
      '<h3>Each unit</h3><p class="small">The bar is the unit’s score now: the last practice final if there is one, or else the best unit test, or else the best quiz.</p><div class="ubars">' + urows + '</div>' +
      (I.last3.length ? '<h3>Last practice finals</h3><div class="ubars">' + I.last3.map(function (r) { return '<div class="urow"><span>' + esc(r.d) + '</span>' + pgBar(r.p) + '<b>' + r.s + ' / ' + r.n + ' (' + r.p + '%)</b></div>'; }).join('') + '</div>' : '') +
      '<h3>Weakest units</h3><p>' + I.weak.map(function (x) { return esc(x.u.name) + ' (' + (x.score === undefined ? 'not started' : x.score + '%') + ')'; }).join(', ') + '</p>' +
      (I.exam ? '<h3>Final exam: ' + esc(I.exam.s) + '</h3><p>Today’s plan: ' + I.plan.map(function (p) { return (p.ok ? '✅ ' : '⬜ ') + esc(p.t); }).join(' · ') + '</p>' : '') + '</div>';
    var sub = 'A short summary of how your studying is going. Copy it, email it, or take a screenshot of the box below. It has no name or email in it.';
    page('📤 Send my progress to my teacher', sub, ['#ready', 'How ready am I?'],
      '<div class="card"><label for="pgtext" class="pglbl">Your summary (plain text):</label><textarea id="pgtext" class="pgtext" readonly rows="22">' + esc(text) + '</textarea>' +
      '<div class="actions pgbtns"><button type="button" class="btn primary" id="pgcopy">📋 Copy</button><a class="btn" id="pgmail" href="' + esc(mailHref(mailText)) + '">✉️ Email it</a>' + sayBtn(text, 'Read') + '<span class="small" id="pgmsg" aria-live="polite"></span></div>' +
      '<p class="small">Email it opens your email app with the summary filled in. You type your teacher’s address in the To box. Nothing is sent until you press Send there.' + (mailText !== text ? ' The email has a shorter version; Copy gets the whole thing.' : '') + '</p></div>' +
      '<p class="small">Or take a screenshot of this:</p>' + shot);
    var msg = document.getElementById('pgmsg'), ta = document.getElementById('pgtext');
    document.getElementById('pgcopy').onclick = function () {
      function ok() { msg.textContent = '✓ Copied. Paste it into an email or a message.'; }
      function old() { ta.focus(); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { msg.textContent = 'Select the text in the box and copy it.'; } }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old); else old();
    };
  }

  /* ---------- games & simulators: every interactive activity in one place ---------- */
  function playItems() {
    var L = [];
    simIdx().forEach(function (x) { L.push({ h: '#sim/' + x.id, i: x.icon, t: x.title, s: x.sub, u: x.unit, k: 'sim', b: best('sim:' + x.id) }); });
    [['#vin', '🔢', 'VIN decoder', 'Tap each character; then practice', 'vin'],
     ['#tirecode', '🛞', 'Tire code reader', 'Read P215/65R15 and the DOT date', 'tires'],
     ['#oilgrade', '🛢️', 'Oil grades (5W-30)', 'Which is thicker? What does W mean?', 'oil'],
     ['#dash', '🚨', 'Dashboard lights', 'What each light means', 'road'],
     ['#bench', '🧰', 'Workbench', 'Pick up each tool and learn what it’s for', 'tools', 'bench'],
     ['#tools', '🔧', 'Tool ID', 'Pictures with a word bank, like the test', 'tools'],
     ['#partid/label', '🏷️', 'Part ID: label whole pictures', '3 pictures: name every tag from a word bank, like the final', 'vin', 'partidlabel']].forEach(function (a) {
      L.push({ h: a[0], i: a[1], t: a[2], s: a[3], u: a[4], k: 'act', b: a[5] ? best(a[5]) : undefined });
    });
    (CC.diagrams || []).forEach(function (d) { L.push({ h: '#parts/' + d.id, i: d.steps ? '🔌' : (d.photoOnly ? '📷' : '🔎'), t: (d.steps ? '' : 'Parts: ') + d.title, s: d.steps ? 'Tap where each clamp goes, in order' : 'Explore, name it, find it, label it all', u: d.unit, k: 'act', b: best('parts:' + d.id) }); });
    (CC.orders || []).forEach(function (o) { L.push({ h: '#order/' + o.id, i: '🔢', t: 'In order: ' + o.title, s: o.steps.length + ' steps', u: o.unit, k: 'act', b: best('order:' + o.id) }); });
    (CC.sorts || []).forEach(function (o) { L.push({ h: '#sort/' + o.id, i: '🗂️', t: 'Sort it: ' + o.title, s: o.items.length + ' items', u: o.unit, k: 'act', b: best('sort:' + o.id) }); });
    return L.filter(function (x) { return unit(x.u); });
  }
  function playCount() { return playItems().length; }
  /* 2026-12-12 grouped page. Two views: #play/units (one section per unit) and #play/parts (one section per part of the car).
     #play shows the view the student picked last (store.playView, default units); #play/<unit id> still shows just that unit.
     PLAY_PART: every activity's href (without #) → its part-of-car group. Anything new that is not in this list goes to its
     unit's group (PART_OF_UNIT), so nothing ever disappears. */
  var PLAY_GROUPS = [
    ['shop', '🦺', 'Shop safety', '#f2668b', 'Fire, lifts, jacks, safety gear, and shop rules.'],
    ['tools', '🔧', 'Hand tools', '#f5c537', 'Wrenches, sockets, screwdrivers, the torque wrench, and naming tools.'],
    ['engine', '🛢️', 'Engine & oil', '#e0a21a', 'Checking and changing the oil, oil grades, and tailpipe smoke.'],
    ['cool', '🌡️', 'Cooling & fluids', '#4ab0f5', 'Coolant, fluid caps, leaks, and overheating.'],
    ['elec', '🔋', 'Battery & electrical', '#3ecf8e', 'Jump-starts, fuses, the multimeter, lights, and the starting system.'],
    ['brakes', '🛑', 'Brakes', '#a685f2', 'Pads, rotors, calipers, brake fluid, and brake problems.'],
    ['tires', '🛞', 'Wheels & tires', '#5fc6e8', 'Air, tread, flats, rotation, and the tire code.'],
    ['inside', '🚗', 'Inside & dashboard', '#ff9f5a', 'Behind the wheel and what the warning lights mean.'],
    ['body', '✨', 'Body, paint & detailing', '#f58bd0', 'Wash, polish, paint, headlights, and the inside.'],
    ['whole', '🔎', 'The whole car', '#9fb4ff', 'The emergency kit, test drives, stickers, and checks that cover many parts.'],
    ['buy', '💵', 'Buying & selling', '#7ee0a0', 'The VIN, used-car checks, prices, and selling your car.']
  ];
  var PART_OF_UNIT = { safety: 'shop', tools: 'tools', vin: 'whole', oil: 'engine', road: 'whole', brakes: 'brakes', tires: 'tires', usedcar: 'buy', detail: 'body' };
  var PLAY_PART = {
    /* simulators */
    'sim/fire': 'shop', 'sim/lift': 'shop', 'sim/raise': 'shop', 'sim/hazards': 'shop', 'sim/ppe': 'shop', 'sim/shoprules': 'shop', 'sim/sds': 'shop',
    'sim/torque': 'tools', 'sim/toolbox': 'tools', 'sim/socket': 'tools', 'sim/screwdriver': 'tools', 'sim/boltfix': 'tools', 'sim/wrench': 'tools',
    'sim/checkoil': 'engine', 'sim/oilchange': 'engine', 'sim/viscosity': 'engine', 'sim/oilpath': 'engine', 'sim/exhaust': 'engine',
    'sim/overheat': 'cool', 'sim/fluids': 'cool', 'sim/leak': 'cool', 'sim/coolant': 'cool', 'sim/coolpath': 'cool',
    'sim/jump': 'elec', 'sim/jumppack': 'elec', 'sim/nostart': 'elec', 'sim/charging': 'elec', 'sim/fusebox': 'elec', 'sim/meter': 'elec', 'sim/wipers': 'elec',
    'sim/brakefluid': 'brakes', 'sim/brakeheat': 'brakes', 'sim/brakebuild': 'brakes', 'sim/braketypes': 'brakes', 'sim/brakedoc': 'brakes', 'sim/measure': 'brakes',
    'sim/flat': 'tires', 'sim/air': 'tires', 'sim/tirerepair': 'tires', 'sim/tread': 'tires', 'sim/rotate': 'tires', 'sim/buildtire': 'tires', 'sim/sidewall': 'tires',
    'sim/cockpit': 'inside', 'sim/dashemerg': 'inside',
    'sim/headlight': 'body', 'sim/detailcar': 'body', 'sim/interior': 'body', 'sim/paintfix': 'body',
    'sim/kit': 'whole', 'sim/testdrive': 'whole', 'sim/stickers': 'whole', 'sim/mystery': 'whole',
    'sim/vindetective': 'buy', 'sim/usedcar': 'buy', 'sim/carbuy': 'buy', 'sim/market': 'buy', 'sim/sellcar': 'buy',
    /* readers and tool practice */
    'vin': 'buy', 'tirecode': 'tires', 'oilgrade': 'engine', 'dash': 'inside', 'bench': 'tools', 'tools': 'tools', 'partid/label': 'whole',
    /* parts pictures */
    'parts/hood': 'whole', 'parts/under': 'whole', 'parts/disc': 'brakes', 'parts/drum': 'brakes', 'parts/bsys': 'brakes', 'parts/oil': 'engine',
    'parts/tire': 'tires', 'parts/tire2': 'tires', 'parts/sidewall': 'tires', 'parts/sticker': 'tires', 'parts/caps': 'cool', 'parts/jump': 'elec',
    /* in order */
    'order/pass': 'shop', 'order/lift': 'shop', 'order/jump': 'elec', 'order/flat': 'tires', 'order/rotate': 'tires', 'order/plug': 'tires',
    'order/checkoil': 'engine', 'order/oilchange': 'engine', 'order/oilpath': 'engine', 'order/brakepath': 'brakes', 'order/detailorder': 'body', 'order/headlight': 'body',
    /* sort it */
    'sort/fireclass': 'shop', 'sort/agencies': 'shop', 'sort/smoke': 'engine', 'sort/dashcolor': 'inside', 'sort/leaks': 'cool', 'sort/wear': 'tires',
    'sort/brakefluid': 'brakes', 'sort/calipers': 'brakes', 'sort/polishwax': 'body', 'sort/title': 'buy', 'sort/sticker': 'whole'
  };
  function playPart(x) { return PLAY_PART[x.h.slice(1)] || PART_OF_UNIT[x.u] || 'whole'; }
  function playPage(f) {
    var all = playItems(), uf = f && unit(f) ? f : '';
    var view = f === 'parts' || f === 'units' ? f : (store.playView === 'parts' ? 'parts' : 'units');
    if (f === 'parts' || f === 'units') { store.playView = f; save(); }
    var here = '#play' + (f ? '/' + f : '');
    var unitN = {};
    CC.units.forEach(function (u) { unitN[u.id] = u.n; });
    function tile(x, showUnit) {
      var u = unit(x.u), m = x.k === 'sim' && simMastered(x.h.slice(5));
      return '<a class="ptile" href="' + x.h + '" style="--uc:' + u.color + '"><span class="si" aria-hidden="true">' + x.i + '</span><b>' + esc(x.t) + '</b>' +
        (x.s ? '<span class="ps">' + esc(x.s) + '</span>' : '') + (x.b !== undefined ? '<span class="best">Best: ' + x.b + '%</span>' : '') +
        (m ? '<span class="pmast">🎯 Mastered</span>' : '') +
        (showUnit ? '<span class="pu">From Unit ' + u.n + ': ' + esc(u.name) + '</span>' : '') + '</a>';
    }
    function byUnit(a, b) { return unitN[a.u] - unitN[b.u]; }
    function stableSort(L, cmp) { return L.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return cmp(a[0], b[0]) || a[1] - b[1]; }).map(function (p) { return p[0]; }); }
    /* one section: sims first, then the other practice */
    function section(id, color, head, note, items, showUnit, blurb) {
      var sims = items.filter(function (x) { return x.k === 'sim'; }), acts = items.filter(function (x) { return x.k !== 'sim'; });
      return '<section class="pgrp" id="pg-' + id + '" aria-labelledby="pgh-' + id + '" style="--gc:' + color + '">' +
        '<div class="pgh"><h3 id="pgh-' + id + '" tabindex="-1">' + head + '</h3><span class="pgn">' + note + '</span>' +
        (uf ? '' : '<a class="ptop" href="' + here + '" data-top="1">↑ Top</a>') + '</div>' +
        (blurb ? '<p class="pgb">' + blurb + '</p>' : '') +
        (sims.length ? '<div class="psub">Simulators (' + sims.length + ')</div><div class="ptiles">' + sims.map(function (x) { return tile(x, showUnit); }).join('') + '</div>' : '') +
        (acts.length ? '<div class="psub">More practice: parts, in order, sort it, and readers (' + acts.length + ')</div><div class="ptiles">' + acts.map(function (x) { return tile(x, showUnit); }).join('') + '</div>' : '') +
        '</section>';
    }
    function count(n) { return n + (n === 1 ? ' activity' : ' activities'); }
    var secs = [];   /* [id, label for Jump to and read-aloud, html] */
    if (uf || view === 'units') {
      CC.units.forEach(function (u) {
        if (uf && u.id !== uf) return;
        var items = all.filter(function (x) { return x.u === u.id; });
        if (!items.length) return;
        secs.push([u.id, u.n + '. ' + u.name, section(u.id, u.color, '<a href="#u/' + u.id + '"><span aria-hidden="true">' + u.icon + '</span> Unit ' + u.n + ': ' + esc(u.name) + ' <span class="pgo" aria-hidden="true">›</span></a>', count(items.length), items, false), u.icon, items.length]);
      });
    } else {
      var grp = {};
      all.forEach(function (x) { var g = playPart(x); (grp[g] = grp[g] || []).push(x); });
      PLAY_GROUPS.forEach(function (g) {
        var items = grp[g[0]];
        if (!items || !items.length) return;
        items = stableSort(items, function (a, b) { return (a.k === 'sim' ? 0 : 1) - (b.k === 'sim' ? 0 : 1) || byUnit(a, b); });
        secs.push([g[0], g[2], section(g[0], g[3], '<span aria-hidden="true">' + g[1] + '</span> ' + esc(g[2]), count(items.length), items, true, esc(g[4])), g[1], items.length]);
      });
    }
    var arc = arcadeTiles(uf ? '/' + uf : '').filter(function (x) { return !linkOff(x.href); });
    var arcHtml = arc.length ? '<section class="pgrp parc" id="pg-arcade" aria-labelledby="pgh-arcade" style="--gc:#a685f2"><div class="pgh"><h3 id="pgh-arcade" tabindex="-1"><span aria-hidden="true">🕹️</span> Arcade</h3><span class="pgn">' + count(arc.length) + '</span>' +
      (uf ? '' : '<a class="ptop" href="' + here + '" data-top="1">↑ Top</a>') + '</div><p class="pgb">Race and play with ' + (uf ? 'this unit’s' : 'every unit’s') + ' quiz questions.</p><div class="ptiles">' +
      arc.map(function (x) { return '<a class="ptile" href="' + x.href + '"><span class="si" aria-hidden="true">' + x.icon + '</span><b>' + x.name + '</b><span class="ps">' + x.sub + '</span></a>'; }).join('') + '</div></section>' : '';
    var total = all.filter(function (x) { return !uf || x.u === uf; }).length;
    var u0 = uf ? unit(uf) : null;
    var talk = 'Games and simulators. ' + (uf ? 'Unit ' + u0.n + ', ' + u0.name + ': ' + total + ' activities.' :
      total + ' activities, grouped by ' + (view === 'parts' ? 'part of the car' : 'unit') + '. ' + secs.length + ' groups: ' + secs.map(function (s) { return s[1] + ', ' + s[4]; }).join('. ') + '.') + (arc.length ? ' Then the Arcade.' : '');
    var top;
    if (uf) {
      top = '<div class="ptop1"><a class="btn ghost" href="#play">🎮 See every unit</a>' + sayBtn(talk, 'Read Aloud') + '</div>';
    } else {
      top = '<div class="ptop1"><div class="pview" role="group" aria-label="Group the activities">' +
        '<a class="mode' + (view === 'units' ? ' on" aria-current="page' : '') + '" href="#play/units">📚 By unit</a>' +
        '<a class="mode' + (view === 'parts' ? ' on" aria-current="page' : '') + '" href="#play/parts">🚗 By part of the car</a></div>' + sayBtn(talk, 'Read Aloud') + '</div>' +
        '<nav class="pjumps" aria-label="Jump to a group"><span class="pjl">Jump to:</span>' + secs.map(function (s) {
          return '<a class="pjump" href="' + here + '" data-to="' + s[0] + '"><span aria-hidden="true">' + s[3] + '</span> ' + esc(s[1]) + ' <span class="pjn">' + s[4] + '</span></a>';
        }).join('') + (arc.length ? '<a class="pjump" href="' + here + '" data-to="arcade"><span aria-hidden="true">🕹️</span> Arcade <span class="pjn">' + arc.length + '</span></a>' : '') + '</nav>';
    }
    var sub = uf ? 'Every hands-on activity for Unit ' + u0.n + '.' : 'Every hands-on activity in one place, grouped by ' + (view === 'parts' ? 'part of the car. Each one says which unit it practices.' : 'unit. Tap a unit’s name to open that unit.');
    page('🎮 Games &amp; simulators' + (uf ? ': Unit ' + u0.n : ''), sub, uf ? ['#u/' + uf, 'Unit ' + u0.n + ': ' + u0.name] : ['#', 'Home'],
      '<div id="ptopbar">' + top + '</div>' + secs.map(function (s) { return s[2]; }).join('') + arcHtml);
    /* Jump to and ↑ Top: the router uses the hash, so these scroll and move focus instead of changing it */
    [].forEach.call(app.querySelectorAll('.pjump,.ptop'), function (a) {
      a.onclick = function (e) {
        e.preventDefault();
        var to = a.getAttribute('data-to'), h = to ? document.getElementById('pgh-' + to) : null;
        var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (h) { h.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); h.focus({ preventScroll: true }); }
        else { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); var first = app.querySelector('.pview .on') || app.querySelector('.pjump'); if (first) first.focus({ preventScroll: true }); }
      };
    });
  }

  /* ---------- tap to enlarge (2026-12-10, the same design as the AP sites) ----------
     zoomPic() wraps a picture that is only for looking at: the whole picture is the button.
     A picture whose parts are tappable (the parts pages) keeps its taps and gets a separate 🔍 button (class zbtn, inside a .zhost).
     The full-screen view: − / ＋ buttons, ✕ Close, Esc, opens at 2.5x on a phone, keeps focus inside, reads the picture aloud. */
  function zoomPic(inner, title, alt, cls) {
    return '<button type="button" class="zoomable ' + (cls || '') + '" data-zt="' + esc(title || '') + '" data-alt="' + esc(alt || '') + '" aria-label="Enlarge: ' + esc(title || 'the picture') + '">' +
      inner + '<span class="zbadge" aria-hidden="true">🔍 Tap to enlarge</span></button>';
  }
  /* a quiz picture: zoomable unless it is made of buttons or text (the VIN boxes, the tire code) */
  function qPicHtml(q) {
    if (!q.pic) return '';
    if (/<button|vinq|tirepic/.test(q.pic)) return q.pic;
    return zoomPic(q.pic, 'The picture', q.alt || (q.zalt || ''), 'zq');
  }
  var zoomOpen = null;
  function openZoom(src, title, alt, opener) {
    if (zoomOpen) zoomOpen();
    var z = 1, ov = document.createElement('div'); ov.className = 'zoomov';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Enlarged picture: ' + (title || ''));
    ov.innerHTML = '<div class="zbar"><b>🔍 ' + esc(title || 'Picture') + '</b><span>' + sayBtn((title ? title + '. ' : '') + (alt || ''), 'Read') +
      '<button type="button" class="btn" data-z="-1" aria-label="Zoom out">−</button><button type="button" class="btn" data-z="1" aria-label="Zoom in">＋</button>' +
      '<button type="button" class="btn primary" data-x aria-label="Close">✕ Close</button></span></div>' +
      '<div class="zarea"><div class="zin"></div></div>' + (alt ? '<div class="zalt">' + esc(alt) + '</div>' : '');
    var zin = ov.querySelector('.zin'), area = ov.querySelector('.zarea');
    var r = src.getBoundingClientRect(), ratio = r.width ? r.height / r.width : 0.625;
    var c = src.cloneNode(true);
    [].forEach.call(c.querySelectorAll('.zbadge'), function (b) { b.remove(); });
    c.removeAttribute('width'); c.removeAttribute('height'); c.removeAttribute('style');
    zin.appendChild(c);
    if (src.matches('img.toolimg,svg.toolic') || src.querySelector('img.toolimg,svg.toolic')) zin.classList.add('zlight');
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    function base() { var aw = area.clientWidth - 24, ah = area.clientHeight - 24; return Math.max(120, Math.min(aw, ah / ratio)); }
    function setZ(v) {
      var cx = area.scrollLeft + area.clientWidth / 2, cy = area.scrollTop + area.clientHeight / 2, ow = zin.offsetWidth || 1;
      z = Math.max(1, Math.min(4, v)); zin.style.width = Math.round(base() * z) + 'px';
      var k = zin.offsetWidth / ow; area.scrollLeft = cx * k - area.clientWidth / 2; area.scrollTop = cy * k - area.clientHeight / 2;
    }
    setZ(innerWidth < 700 ? 2.5 : 1);
    area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2; area.scrollTop = 0;
    function close() {
      if (!ov.parentNode) return;
      stopTalk(); ov.remove(); document.body.style.overflow = ''; zoomOpen = null;
      window.removeEventListener('keydown', key, true); window.removeEventListener('hashchange', close); window.removeEventListener('resize', fit);
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    }
    function fit() { setZ(z); }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key === '+' || e.key === '=') { e.stopPropagation(); setZ(z + 0.5); return; }
      if (e.key === '-' || e.key === '_') { e.stopPropagation(); setZ(z - 0.5); return; }
      if (e.key === 'Tab') {
        var f = [].filter.call(ov.querySelectorAll('button,a[href]'), function (x) { return !x.disabled && x.offsetParent !== null; });
        if (!f.length) return;
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
      }
    }
    window.addEventListener('keydown', key, true); window.addEventListener('hashchange', close); window.addEventListener('resize', fit);
    ov.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { setZ(z + 0.5 * +b.getAttribute('data-z')); }; });
    ov.querySelector('[data-x]').onclick = close;
    area.onclick = function (e) { if (e.target === area) close(); };
    ov.querySelector('[data-x]').focus({ preventScroll: true });
    zoomOpen = close;
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || e.target.closest('.say')) return;
    var b = e.target.closest('.zoomable');
    if (b) { e.preventDefault(); var src = [].filter.call(b.children, function (x) { return !x.classList.contains('zbadge'); })[0]; if (src) openZoom(src, b.getAttribute('data-zt'), b.getAttribute('data-alt'), b); return; }
    var zb = e.target.closest('.zbtn'), host = zb && zb.closest('.zhost'), pic = host && host.querySelector('svg.dg,img');
    if (pic) { e.preventDefault(); openZoom(pic, zb.getAttribute('data-zt'), zb.getAttribute('data-alt'), zb); }
  });
  function zbtn(title, alt) { return '<button type="button" class="zbtn" data-zt="' + esc(title) + '" data-alt="' + esc(alt || '') + '">🔍 Enlarge the picture</button>'; }

  /* ---------- unit page (2026-12-10 redesign: banner, picture strip, practice tiles, lesson cards, mistakes and fixes) ---------- */
  function diagById(id) { var d = null; (CC.diagrams || []).forEach(function (x) { if (x.id === id) d = x; }); return d; }
  /* her photos that fit a lesson: unit + a heading pattern -> photo diagrams (d), an order picture (o), her tool photos named in the text (tools), dash lights (dash) */
  var LESSON_PICS = [
    { u: 'safety', h: /lifting/i, tools: ['floorjack', 'jackstand', 'creeper'] },
    { u: 'tools', h: /./, tools: 'named' },
    { u: 'vin', h: /^stickers/i, d: ['sticker'] },
    { u: 'vin', h: /under-hood/i, d: ['hood'] },
    { u: 'vin', h: /fluid colors/i, d: ['caps'] },
    { u: 'oil', h: /oiling system/i, d: ['oil'] },
    { u: 'oil', h: /changing the oil/i, d: ['under'], tools: ['filterwrench'] },
    { u: 'road', h: /dashboard lights/i, dash: true },
    { u: 'road', h: /jump-starting/i, d: ['jump'] },
    { u: 'road', h: /flat tire/i, tools: ['floorjack', 'jackstand'] },
    { u: 'brakes', h: /path, pedal/i, d: ['bsys'] },
    { u: 'brakes', h: /^disc brakes/i, d: ['disc'] },
    { u: 'brakes', h: /^drum brakes/i, d: ['drum'] },
    { u: 'tires', h: /reading the sidewall/i, d: ['sidewall'] },
    { u: 'tires', h: /how tires are built/i, d: ['tire', 'tire2'] },
    { u: 'tires', h: /tire pressure/i, d: ['sticker'], tools: ['gauge'] },
    { u: 'tires', h: /^tread$/i, tools: ['treadgauge'] },
    { u: 'detail', h: /headlight/i, o: 'headlight' }
  ];
  function photoInfo(id) {
    var d = diagById(id), ph = d && CC.photos && CC.photos[id]; if (!ph) return null;
    var pd = CC.photoDiag ? CC.photoDiag(d) : null, names = (pd ? pd.parts : []).map(function (p) { return p[1]; });
    return { src: 'img/diagrams/' + ph.img + '.jpg', title: d.title, href: '#parts/' + id, steps: !!d.steps,
      alt: 'Photo: ' + d.title + '.' + (names.length ? ' In this photo: ' + names.join(', ') + '.' : '') };
  }
  function orderInfo(id) {
    var o = null; (CC.orders || []).forEach(function (x) { if (x.id === id) o = x; }); if (!o || !o.pic) return null;
    return { src: 'img/diagrams/' + o.pic + '.jpg', title: o.title, href: '#order/' + id, order: true, alt: 'Photo: ' + o.title + '. ' + (o.picCap || '') };
  }
  function toolsNamed(txt) {
    var t = plain(txt).toLowerCase();
    return (CC.tools || []).filter(function (x) { if (!CC.toolImgs || !CC.toolImgs[x[0]]) return false; var n = x[1].replace(/\s*\(.*$/, '').toLowerCase(); return t.indexOf(n) >= 0 || t.indexOf(n.replace(/s?$/, 's')) >= 0; });
  }
  function lessonPics(u, sec) {
    var out = { photos: [], tools: [], dash: false };
    LESSON_PICS.forEach(function (m) {
      if (m.u !== u.id || !m.h.test(sec[0])) return;
      (m.d || []).forEach(function (id) { var p = photoInfo(id); if (p) out.photos.push(p); });
      if (m.o) { var p = orderInfo(m.o); if (p) out.photos.push(p); }
      if (m.tools === 'named') out.tools = toolsNamed(sec[0] + '. ' + sec[1].join(' '));
      else if (m.tools) out.tools = (CC.tools || []).filter(function (t) { return m.tools.indexOf(t[0]) >= 0 && CC.toolImgs && CC.toolImgs[t[0]]; });
      if (m.dash) out.dash = true;
    });
    out.tools = out.tools.slice(0, 10);
    return out;
  }
  function photoFig(p) {
    return '<figure class="lfig">' + zoomPic('<img src="' + p.src + '" alt="" loading="lazy">', p.title, p.alt, 'zfull') +
      '<figcaption>📷 ' + esc(p.title) + ' ' + sayBtn(p.alt, 'Read') + '<a class="chipbtn" href="' + p.href + '">' + (p.order ? '🔢 Put the steps in order' : p.steps ? '🔌 Practice where they go' : '🔎 Explore the parts') + '</a></figcaption></figure>';
  }
  function toolCell(t) { return '<div class="lgcell">' + zoomPic(CC.toolPic(t, 140), t[1], t[1] + '. ' + t[2], 'zlight') + '<b>' + esc(t[1]) + '</b>' + sayBtn(t[1] + '. ' + t[2]) + '</div>'; }
  function dashCell(d) { return '<div class="lgcell dark">' + zoomPic(CC.dashSvg(d, 90), d[1] + ' light', d[1] + ' light. ' + d[3], 'zdark') + '<b>' + esc(d[1]) + '</b>' + sayBtn(d[1] + ' light. ' + d[3]) + '</div>'; }
  /* glossary words in a piece of text, in order */
  function glossIn(txt) {
    if (!CC.glossary) return [];
    var G = glossList(), t = plain(txt), out = [], m, re = new RegExp(G.re.source, 'ig');
    while ((m = re.exec(t))) { var k = G.find(m[2]); if (k >= 0 && out.indexOf(k) < 0) out.push(k); if (re.lastIndex === m.index) re.lastIndex++; }
    return out;
  }
  /* For your class / On a real car: split only at the data's own bold labels */
  var REAL_RE = /<b>(On a real car|In real shops):<\/b>/;
  function pairOf(x) {
    var a = x.indexOf('<b>For your class:</b>'), m = REAL_RE.exec(x);
    if (a < 0 || !m || m.index < a) return null;
    return { lead: x.slice(0, a).trim(), cls: x.slice(a + 22, m.index).trim(), real: x.slice(m.index + m[0].length).trim(), rl: m[1] };
  }
  function ideaHtml(x) {
    var p = pairOf(x);
    if (p) return '<div class="cpair">' + (p.lead ? '<div class="cplead">' + p.lead + '</div>' : '') + '<div class="cpcols"><div class="cpc"><span class="cpl">📚 For your class</span>' + p.cls + '</div><div class="cpr"><span class="cpl">🚗 ' + p.rl + '</span>' + p.real + '</div></div></div>';
    if (/<i>[^]*slides/i.test(x)) return '<div class="idea islide"><span class="cpl">📝 Heads up about the class slides</span>' + x + '</div>';
    if (/\bNever\b/.test(x) || /^(<b>)?Don’t\b/.test(x)) return '<div class="idea iwarn">' + x + '</div>';
    return '<div class="idea">' + x + '</div>';
  }
  /* the question from this unit's bank that shares the most words with the lesson */
  function checkPick(u, sec) {
    var words = {}, rows = bankRows(u);
    plain(sec[0] + ' ' + sec[1].join(' ')).toLowerCase().split(/[^a-z0-9]+/).forEach(function (w) { if (w.length >= 5) words[w] = 1; });
    var sc = rows.map(function (r) { var n = 0, seen = {}; plain(rowText(r)).toLowerCase().split(/[^a-z0-9]+/).forEach(function (w) { if (words[w] && !seen[w]) { seen[w] = 1; n++; } }); return [r, n]; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6);
    return sc.length ? fromBank(pick(sc)[0], u.id) : null;
  }
  /* every answer explained, right or wrong */
  function allWhys(q) {
    if (q.type === 'tf') return '';
    return '<div class="allwhy"><b>Every answer, explained:</b><ul>' + q.choices.map(function (c, k) {
      var ok = q.type === 'multi' ? c.ok : k === q.ans, why = q.type === 'multi' ? c.why : (ok ? q.why : c.why);
      return '<li class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ ' : '✗ ') + '<b>' + esc(c.t) + '</b>' + (why ? ': ' + (ok && q.type !== 'multi' ? why : esc(why)) : '') + '</li>';
    }).join('') + '</ul></div>';
  }
  function allWhysTalk(q) {
    if (q.type === 'tf') return '';
    return ' Every answer: ' + q.choices.map(function (c, k) { var ok = q.type === 'multi' ? c.ok : k === q.ans, why = q.type === 'multi' ? c.why : (ok ? q.why : c.why); return c.t + ', ' + (ok ? 'right' : 'wrong') + '. ' + plain(why || ''); }).join(' ');
  }
  function checkOne(box, u, sec) {
    var q = checkPick(u, sec);
    if (!q) { box.innerHTML = '<p class="small">No check questions are on for this unit right now.</p>'; return; }
    box.innerHTML = '<div class="card inner ckq">' + (q.pic ? '<div class="qpic">' + qPicHtml(q) + '</div>' : '') + qHead(q) + sayBtn(readText(q), 'Read question and choices') + choicesHtml(q) +
      (q.type === 'multi' ? '<div class="actions chkrow"><button type="button" class="btn primary" id="chk" disabled>Check ✓</button><span class="small">Mark every answer that fits, then tap Check.</span></div>' : '') + '<div class="ckfb"></div></div>';
    var card = box.firstChild;
    wireChoices(card, q, function (v) {
      var f = feedback(q, v); track(q, f.ok); markAnswered(card, q, v);
      var cr = card.querySelector('.chkrow'); if (cr) cr.remove();
      var kh = card.querySelector('.keyhint'); if (kh) kh.remove();
      var fb = card.querySelector('.ckfb');
      fb.innerHTML = f.html + allWhys(q) + '<div class="actions">' + sayBtn(f.talk + allWhysTalk(q), 'Read why') + '<button type="button" class="btn">🧠 Another one</button></div>';
      linkTerms(fb.querySelector('.msg')); linkTerms(fb.querySelector('.allwhy'));
      fb.querySelector('.actions .btn').onclick = function () { stopTalk(); checkOne(box, u, sec); };
      fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
  function lessonCard(u, sec, i, shown) {
    var key = u.id + ':' + i, read = store.read && store.read[key], pics = lessonPics(u, sec);
    var terms = glossIn(sec[0] + '. ' + sec[1].join(' ')).filter(function (k) { if (shown[k]) return false; shown[k] = 1; return true; }).slice(0, 8);
    var body = '<div class="ideas">' + sec[1].map(ideaHtml).join('') + '</div>' +
      pics.photos.map(photoFig).join('') +
      (pics.tools.length ? '<div class="lgal">' + pics.tools.map(toolCell).join('') + '</div>' : '') +
      (pics.dash ? '<div class="lgal">' + CC.dash.map(dashCell).join('') + '</div><p class="small">More: <a href="#dash">🚨 Dashboard lights</a> (learn them, then a quiz).</p>' : '') +
      (terms.length ? '<div class="sem">🔑 Key terms</div><div class="kgrid">' + terms.map(function (k) { var g = CC.glossary[k]; return '<div class="kcard"><div class="kt">' + esc(g[0]) + '</div><div class="kd">' + esc(g[1]) + '</div>' + sayBtn(g[0] + '. ' + g[1]) + '</div>'; }).join('') + '</div>' : '') +
      '<div class="checkme"><button type="button" class="btn">🧠 Check yourself: one quick question</button></div>' +
      '<div class="actions"><button type="button" class="btn ghost markread" data-k="' + key + '" aria-pressed="' + !!read + '">' + (read ? '✅ Read' : '☐ Mark as read') + '</button></div>';
    var ex = CC.ex && CC.ex.forLesson(u.id, sec[0]);      // the animated explanation for this section, if one fits (explain.js)
    var meta = sec[1].length + ' idea' + (sec[1].length === 1 ? '' : 's') + (ex ? ' · ▶ animation' : '') + (terms.length ? ' · ' + terms.length + ' key term' + (terms.length === 1 ? '' : 's') : '') + (pics.photos.length || pics.tools.length || pics.dash ? ' · 📷 pictures' : '');
    return '<details class="lcard" id="les-' + i + '" style="--uc:' + u.color + '"' + (i === 0 ? ' open' : '') + '><summary><span class="lnum">' + (i + 1) + '</span><span class="ltitle">' + esc(sec[0]) +
      '<span class="lmeta">' + meta + '</span></span>' + (read ? '<span class="lread">✅</span>' : '') + '</summary>' +
      '<div class="lbody">' + sayBtn(sec[0] + '. ' + sec[1].join(' '), 'Read this lesson') + (ex ? '<div class="exrow">' + CC.ex.btn(ex.id, true) + '</div>' : '') + body + '</div></details>';
  }
  /* 2026-12-11 unit hub (kit/hub.js): #u/oil shows the unit header + the chooser (Simulators for class first, then
     Learn · Practice · Quiz); #u/oil/learn etc. shows one section. Simulators + the interactive readers (VIN decoder, tire code
     reader, oil grades, workbench) → Simulators; pictures, lessons and dashboard lights → Learn; flashcards, parts, in order,
     sort it, Tool ID and common mistakes → Practice; unit quiz + unit test practice → Quiz. Teacher switches still work by link
     (the Teacher Portal hides the same hrefs); a section whose links are all switched off is left out for students. */
  function linkOff(h) { var F = window.ASLF; return !!(F && F.hit && !(F.teacher && !F.preview) && F.hit(h)); }
  function unitPage(id, sec) {
    var u = unit(id); if (!u) return home();
    var sims = simIdx().filter(function (s) { return s.unit === id; });
    var nq = bankRows(u).length, ut = best('utest:' + id), rd = store.read || {};
    var nread = u.notes.filter(function (s, i) { return rd[id + ':' + i]; }).length;
    function it(h, icon, name, sub, b) { return { href: h, icon: icon, name: esc(name), sub: sub ? esc(sub) : '', best: b }; }
    var main = [it('#quiz/' + id, '✅', 'Unit quiz', '10 questions, every answer explained', best('quiz:' + id))].concat(utestLen(id) ? [it('#final/unit/' + id, '📋', 'Unit test practice', utestLen(id) + ' questions, like the real unit test', ut)] : []);
    var simT = sims.map(function (s) { return it('#sim/' + s.id, s.icon, (simMastered(s.id) ? '🎯 ' : '') + s.title, s.sub, best('sim:' + s.id)); });
    var more = [];
    if (id === 'vin') simT.push(it('#vin', '🔢', 'VIN decoder', 'Tap each character; then practice'));
    if (id === 'tires') simT.push(it('#tirecode', '🛞', 'Tire code reader', 'Read P215/65R15 and the DOT date'));
    if (id === 'oil') simT.push(it('#oilgrade', '🛢️', 'Oil grades (5W-30)', 'Which is thicker? What does W mean?'));
    if (id === 'tools') simT.push(it('#bench', '🧰', 'Workbench', 'Pick up each tool and learn what it’s for', best('bench')));
    var learnT = id === 'road' ? [it('#dash', '🚨', 'Dashboard lights', 'What each light means: learn them, then a quiz')] : [];
    if (id === 'tools') more.push(['#tools', '🔧', 'Tool ID', 'Pictures with a word bank, like the test']);
    CC.diagrams.filter(function (d) { return d.unit === id; }).forEach(function (d) { more.push(['#parts/' + d.id, d.steps ? '🔌' : (d.photoOnly ? '📷' : '🔎'), (d.steps ? '' : 'Parts: ') + d.title, d.steps ? 'Tap where each clamp goes, in order' : 'Explore, name it, find it', best('parts:' + d.id)]); });
    CC.orders.filter(function (o) { return o.unit === id; }).forEach(function (o) { more.push(['#order/' + o.id, '🔢', 'In order: ' + o.title, o.steps.length + ' steps', best('order:' + o.id)]); });
    CC.sorts.filter(function (s) { return s.unit === id; }).forEach(function (s) { more.push(['#sort/' + s.id, '🗂️', 'Sort it: ' + s.title, s.items.length + ' items', best('sort:' + s.id)]); });
    var moreT = [it('#cards/' + id, '🃏', 'Flashcards', u.cards.length + ' cards')].concat(window.KPRES && !linkOff('#cards/' + id) ? [it('#present/' + id, '🖥️', 'Present the cards', 'For class: one big card at a time on the board')] : [], more.map(function (a) { return it(a[0], a[1], a[2], a[3], a[4]); }));
    /* the picture strip: every photo used in this unit's lessons, then her other photo diagrams for this unit */
    var strip = [], seenSrc = {};
    function addP(p) { if (p && !seenSrc[p.src]) { seenSrc[p.src] = 1; strip.push(zoomPic('<img src="' + p.src + '" alt="" loading="lazy">', p.title, p.alt, 'mthumb') ); } }
    var seenTool = {};
    u.notes.forEach(function (sec) { var lp = lessonPics(u, sec); lp.photos.forEach(addP); if (id !== 'tools') lp.tools.forEach(function (t) { if (!seenTool[t[0]]) { seenTool[t[0]] = 1; strip.push(zoomPic(CC.toolPic(t, 150), t[1], t[1] + '. ' + t[2], 'mthumb zlight')); } }); });
    CC.diagrams.filter(function (d) { return d.unit === id; }).forEach(function (d) { addP(photoInfo(d.id)); });
    CC.orders.filter(function (o) { return o.unit === id; }).forEach(function (o) { addP(orderInfo(o.id)); });
    if (id === 'tools') (CC.tools || []).forEach(function (t) { if (CC.toolImgs && CC.toolImgs[t[0]]) strip.push(zoomPic(CC.toolPic(t, 150), t[1], t[1] + '. ' + t[2], 'mthumb zlight')); });
    if (id === 'road') CC.dash.forEach(function (d) { strip.push(zoomPic(CC.dashSvg(d, 110), d[1] + ' light', d[1] + ' light. ' + d[3], 'mthumb zdark')); });
    var traps = ((CC.more && CC.more[id]) || []).filter(function (r) { return r.tf && !r.a && r.fix && rowOn(r); });
    var shown = {};
    var talkTop = 'Unit ' + u.n + ': ' + u.name + '. ' + u.test + '. ' + u.notes.length + ' lessons, ' + nq + ' questions, ' + sims.length + ' simulators.' + (utestLen(id) ? ' Unit test best: ' + (ut === undefined ? 'not tried yet.' : ut + ' percent.') : '') + ' ' + nread + ' of ' + u.notes.length + ' lessons read.';
    var hub = { base: '#u/' + id, sections: [
      { key: 'sim', title: 'For class', blurb: 'Put it on the board: class games and simulators.', items: [{ href: '#classgames', icon: '👥', name: 'Class games', sub: 'Everyone plays on their own device; the board shows the game' }].concat(simT).filter(function (x) { return !linkOff(x.href); }) },
      { key: 'learn', note: nread + ' of ' + u.notes.length + ' lessons read', done: nread >= u.notes.length, items: learnT.filter(function (x) { return !linkOff(x.href); }),
        html: (strip.length ? '<div class="sem">📷 Pictures in this unit (tap one to enlarge)</div><div class="mstrip">' + strip.join('') + '</div>' : '') +
          '<div class="sem">📖 Lessons</div><p class="small lhint">Tap a <span class="term demo">dotted word</span> to see what it means. Tap a picture to enlarge it.</p>' +
          '<div class="lnav">' + u.notes.map(function (s, i) { return '<button type="button" class="chipbtn' + (rd[id + ':' + i] ? ' on' : '') + '" data-go="' + i + '">' + (rd[id + ':' + i] ? '✅ ' : '') + (i + 1) + '. ' + esc(s[0]) + '</button>'; }).join('') + '</div>' +
          u.notes.map(function (s, i) { return lessonCard(u, s, i, shown); }).join('') },
      { key: 'practice', blurb: 'Flashcards, parts, steps in order, sorting, and common mistakes.', items: moreT.filter(function (x) { return !linkOff(x.href); }),
        html: (traps.length ? '<div class="sem">⚠️ Common mistakes: the mistake and the fix</div><div class="trapgrid">' + traps.map(function (r) {
        return '<div class="trapc"><div class="trx"><span class="cpl">❌ The mistake</span>' + esc(r.tf) + '</div><div class="trf"><span class="cpl">✅ The fix</span>' + esc(r.fix) + (r.why ? ' ' + esc(r.why) : '') + '</div>' + sayBtn('The mistake: ' + r.tf + ' The fix: ' + r.fix + ' ' + (r.why || ''), 'Read') + '</div>';
      }).join('') + '</div>' : '') },
      { key: 'quiz', done: best('quiz:' + id) !== undefined, items: main.filter(function (x) { return !linkOff(x.href); }) },
      { key: 'games', items: arcadeTiles('/' + id).filter(function (x) { return !linkOff(x.href); }) }] };      // 2026-12-11 shared Arcade (kit/arcade.js)
    if (sec && !KHUB.has(hub, sec)) sec = '';
    page('<span class="unum" style="background:' + u.color + '">' + u.n + '</span> ' + esc(u.name), '', sec ? ['#u/' + id, 'Unit ' + u.n + ': ' + u.name] : ['#', 'Home'],
      '<div class="uhero' + (sec ? ' kh-compact' : '') + '" style="--uc:' + u.color + '">' + (CC.unitImg ? '<img class="uhe" src="img/units/unit-' + u.id + '.png" alt="">' : '<div class="uhe">' + u.icon + '</div>') +
      '<div><div class="uhn">Unit ' + u.n + '</div><div class="uhb">' + esc(u.test) + '</div>' +
      '<div class="upills"><span>📖 ' + u.notes.length + ' lessons</span><span>❓ ' + nq + ' questions</span><span>🎮 ' + sims.length + ' simulator' + (sims.length === 1 ? '' : 's') + '</span>' +
      (utestLen(id) ? '<span>📋 Unit test best: ' + (ut === undefined ? 'not tried' : ut + '%') + '</span>' : '') + '<span>✅ ' + nread + ' of ' + u.notes.length + ' read</span></div>' + sayBtn(talkTop, 'Read') + '</div></div>' +
      '<div style="--uc:' + u.color + '">' + (sec ? KHUB.section(hub, sec) : KHUB.chooser(hub)) + '</div>');
    [].forEach.call(app.querySelectorAll('.lcard .ideas, .trapgrid'), linkTerms);
    app.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { var el2 = document.getElementById('les-' + b.getAttribute('data-go')); el2.open = true; el2.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    app.querySelectorAll('.markread').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-k'), r = store.read || (store.read = {}); if (r[k]) delete r[k]; else r[k] = 1; save();
        var on = !!r[k], i = k.split(':')[1], card = document.getElementById('les-' + i), chip = app.querySelector('[data-go="' + i + '"]');
        b.textContent = on ? '✅ Read' : '☐ Mark as read'; b.setAttribute('aria-pressed', on);
        var lr = card.querySelector('summary .lread'); if (on && !lr) card.querySelector('summary').insertAdjacentHTML('beforeend', '<span class="lread">✅</span>'); if (!on && lr) lr.remove();
        if (chip) { chip.classList.toggle('on', on); chip.textContent = (on ? '✅ ' : '') + (+i + 1) + '. ' + u.notes[i][0]; }
        var n = u.notes.filter(function (s, j) { return r[id + ':' + j]; }).length, pl = app.querySelector('.upills span:last-child'); if (pl) pl.textContent = '✅ ' + n + ' of ' + u.notes.length + ' read';
      };
    });
    app.querySelectorAll('.checkme').forEach(function (c) { var i = +c.closest('.lcard').id.split('-')[1]; c.querySelector('button').onclick = function () { stopTalk(); checkOne(c, u, u.notes[i]); }; });
  }

  /* ---------- flashcards ---------- */
  function cards(id) {
    var u = unit(id); if (!u) return home();
    var deck = u.cards.filter(function (c) { return !qOff(c[0]); }), i = 0, flipped = false;
    page('🃏 Flashcards: ' + esc(u.name), 'Tap the card to flip it.', ['#u/' + id, u.name], '<div class="card"><div id="fc"></div></div>');
    var box = document.getElementById('fc');
    function draw() {
      var c = deck[i];
      box.innerHTML = '<div class="fcount">' + (i + 1) + ' of ' + deck.length + '</div>' +
        '<button class="flash' + (flipped ? ' back' : '') + '" id="flip"><span class="side">' + (flipped ? 'Answer' : 'Term') + '</span><span class="ftxt">' + (flipped ? c[1] : c[0]) + '</span></button>' + qBtn(c[0], 'Unit ' + u.n + ' flashcard') +
        '<div class="actions">' + sayBtn(flipped ? c[0] + '. ' + c[1] : c[0], 'Read') + '<button class="btn" id="prev">← Back</button><button class="btn" id="flip2">Flip</button><button class="btn primary" id="next">Next →</button><button class="btn ghost" id="shuf">🔀 Shuffle</button></div>';
      document.getElementById('flip').onclick = document.getElementById('flip2').onclick = function () { flipped = !flipped; draw(); };
      document.getElementById('next').onclick = function () { i = (i + 1) % deck.length; flipped = false; draw(); };
      document.getElementById('prev').onclick = function () { i = (i - 1 + deck.length) % deck.length; flipped = false; draw(); };
      document.getElementById('shuf').onclick = function () { deck = shuffle(deck); i = 0; flipped = false; draw(); };
    }
    draw();
  }

  /* ---------- the question engine ----------
     q = { q: html, pic: html (optional), choices: [{t, why}], ans: index, why: html, unit: id, tag: short label }
     2026-12-10: two more kinds, from CC.more in data1.js / data2.js.
       type 'tf' (true/false): choices True and False, ans 0 or 1, fix = the exact wrong part of a false sentence.
       type 'multi' (mark all that apply): choices [{t, ok, why}], ans = the list of right indexes. Right only for exactly that set.
     An answer (v) is a choice index, or for 'multi' a list of indexes. */
  function rowQ(r) { return Array.isArray(r) ? r[0] : (r.tf || r.multi || r.mc); }
  function rowOn(r) { return !qOff(rowQ(r)); }
  function bankRows(u) { return u.quiz.concat((CC.more && CC.more[u.id]) || []).filter(rowOn); }
  /* picture rows (pics.js, 2026-12-10): an array row's 5th item, or .pic on a tf / multi row, is a CC.pics id; the 6th item (or .topic)
     marks a "name it" question so one set never names the same light twice. The picture id is part of the key, so the same
     question text with a different picture is a different question. */
  function rowPic(r) { return Array.isArray(r) ? r[4] : r.pic; }
  function rowKey(r) { var p = CC.pics && rowPic(r) && CC.pics[rowPic(r)] ? ' #' + rowPic(r) : ''; return (Array.isArray(r) ? r[0] : (r.tf || r.multi || r.mc)) + p; }
  function withPic(q, r) {
    var id = rowPic(r), P = CC.pics && id && CC.pics[id];
    if (P) { q.pic = CC.picHtml(id); q.alt = P.alt; q.photo = 1; }
    var tp = Array.isArray(r) ? r[5] : r.topic; if (tp) q.topic = tp;
    return q;
  }
  function rowText(r) { return Array.isArray(r) ? r[0] + ' ' + r[1] + ' ' + r[2] : rowKey(r) + ' ' + (r.why || '') + ' ' + (r.fix || '') + ' ' + (r.opts || []).map(function (o) { return o[0]; }).join(' '); }
  function fromBank(row, uid) {
    var q = fromRow(row, uid); q.p = rowQ(row); return q; /* q.p = the original prompt, for the hide switch */
  }
  function fromRow(row, uid) {
    if (!Array.isArray(row)) return row.mc ? mcFrom(row, uid) : row.tf ? tfFrom(row, uid) : multiFrom(row, uid);
    var seen = {}; seen[row[1]] = 1;
    var ch = [{ t: row[1], why: row[2], ok: true }].concat(row[3].filter(function (w) { if (seen[w[0]]) return false; seen[w[0]] = 1; return true; }).map(function (w) { return { t: w[0], why: w[1] }; }));
    ch = shuffle(ch);
    var ans = 0; ch.forEach(function (c, k) { if (c.ok) ans = k; });
    return withPic({ q: esc(row[0]), choices: ch, ans: ans, why: row[2], unit: uid, key: uid + '|' + rowKey(row) }, row);
  }
  /* final-style rows (finalstyle.js, 2026-12-10): { mc, a, ch: [[text, why]], why }. Choices keep the order written, because
     the teacher's style uses "A or C should work" and "all of the above"; keep = 1 stops any reshuffle. grp / gi keep a shared stem together. */
  function mcFrom(r, uid) {
    var ch = r.ch.map(function (c, k) { return k === r.a ? { t: c[0], why: r.why, ok: true } : { t: c[0], why: c[1] }; });
    var q = withPic({ q: esc(r.mc), choices: ch, ans: r.a, why: r.why, unit: uid, key: uid + '|' + rowKey(r), keep: 1 }, r);
    if (r.grp) { q.grp = r.grp; q.gi = r.gi || 0; }
    return q;
  }
  function tfFrom(r, uid) {
    return withPic({ type: 'tf', q: esc(r.tf), choices: [{ t: 'True', why: r.a ? '' : 'One part of that sentence is wrong.' }, { t: 'False', why: r.a ? 'Every part of that sentence is right.' : '' }],
      ans: r.a ? 0 : 1, fix: r.a ? '' : (r.fix || ''), why: r.why || '', unit: uid, key: uid + '|' + rowKey(r) }, r);
  }
  function okIdx(ch) { var a = []; ch.forEach(function (c, k) { if (c.ok) a.push(k); }); return a; }
  /* keepOrder (2026-12-10): the printed practice test keeps mark-all choices in their written order */
  var keepOrder = false;
  function multiFrom(r, uid) {
    var ch = r.opts.map(function (o) { return { t: o[0], ok: !!o[1], why: o[2] || '' }; });
    if (!keepOrder) ch = shuffle(ch);
    return withPic({ type: 'multi', q: esc(r.multi), choices: ch, ans: okIdx(ch), why: r.why || '', unit: uid, key: uid + '|' + rowKey(r) }, r);
  }
  function isRight(q, v) {
    if (q.type !== 'multi') return v === q.ans;
    return !!v && v.length === q.ans.length && v.every(function (k) { return q.ans.indexOf(k) >= 0; });
  }
  function ansText(q) { return q.type === 'multi' ? q.ans.map(function (k) { return q.choices[k].t; }).join('; ') : q.choices[q.ans].t; }
  function pickText(q, v) {
    if (q.type === 'multi') return v && v.length ? v.map(function (k) { return q.choices[k].t; }).join('; ') : 'nothing';
    return v === undefined || !q.choices[v] ? 'nothing' : q.choices[v].t;
  }
  var TYPE_LBL = { tf: 'True or false?', multi: 'Mark ALL that apply' };
  function qHead(q) { return (TYPE_LBL[q.type] ? '<div class="qtype ' + q.type + '">' + TYPE_LBL[q.type] + '</div>' : '') + '<div class="qq">' + q.q + '</div>' + qHide(q); }
  function qHide(q) { var U = q.p && unit(q.unit); return q.p ? qBtn(q.p, U ? 'Unit ' + U.n : '') : ''; }
  function lookText(q) { return q.alt ? 'Look at the picture. ' + q.alt + ' ' : ''; }
  function readText(q) {
    if (q.type === 'tf') return lookText(q) + 'True or false? ' + plain(q.q) + ' Is that true, or false?';
    var lst = q.choices.map(function (c, k) { return 'Choice ' + 'ABCDEFGH'[k] + ': ' + c.t + '.'; }).join(' ');
    return lookText(q) + plain(q.q) + (q.type === 'multi' && !/all that apply/i.test(q.q) ? ' Mark all that apply. ' : '. ') + lst;
  }
  function choicesHtml(q, sel) {
    if (q.type === 'tf') return '<div class="choices tf">' + ['True', 'False'].map(function (t, k) {
      return '<button type="button" class="choice tfb' + (sel === k ? ' picked' : '') + '" data-k="' + k + '" aria-keyshortcuts="' + t[0] + '"><b>' + t[0] + '</b><span>' + t + '</span></button>';
    }).join('') + '</div><p class="small keyhint">Keyboard: press T for True or F for False.</p>';
    if (q.type === 'multi') return '<div class="choices multi" role="group" aria-label="Mark all that apply">' + q.choices.map(function (c, k) {
      var on = sel && sel.indexOf(k) >= 0;
      return '<label class="choice mchk' + (on ? ' picked' : '') + '" data-k="' + k + '"><input type="checkbox" value="' + k + '"' + (on ? ' checked' : '') + '><span>' + esc(c.t) + '</span><em class="mtag"></em></label>';
    }).join('') + '</div>';
    return '<div class="choices">' + q.choices.map(function (c, k) { return '<button type="button" class="choice' + (sel === k ? ' picked' : '') + '" data-k="' + k + '"><b>' + 'ABCDEFGH'[k] + '</b><span>' + esc(c.t) + '</span></button>'; }).join('') + '</div>';
  }
  /* test = true: every change is reported (a multi with nothing marked reports an empty list).
     test = false: a tap answers; a multi answers when she taps Check. */
  function wireChoices(box, q, onPick, test) {
    if (q.type === 'multi') {
      var boxes = [].slice.call(box.querySelectorAll('.mchk input')), chk = box.querySelector('#chk');
      var cur = function () { return boxes.filter(function (b) { return b.checked; }).map(function (b) { return +b.value; }); };
      boxes.forEach(function (b) { b.onchange = function () { b.parentNode.classList.toggle('picked', b.checked); if (test) onPick(cur()); else if (chk) chk.disabled = !cur().length; }; });
      if (chk) chk.onclick = function () { var v = cur(); if (v.length) onPick(v); };
      return;
    }
    box.querySelectorAll('.choice').forEach(function (b) { b.onclick = function () { onPick(+b.getAttribute('data-k')); }; });
  }
  /* T / F keys answer a true/false question */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input,textarea,select'))) return;
    var k = (e.key || '').toLowerCase(); if (k !== 't' && k !== 'f') return;
    var b = document.querySelector('#app .tfb[data-k="' + (k === 't' ? 0 : 1) + '"]:not(:disabled)');
    if (b) { e.preventDefault(); b.focus(); b.click(); }
  });
  function markAnswered(box, q, v) {
    if (q.type === 'multi') {
      box.querySelectorAll('.mchk').forEach(function (l) {
        var k = +l.getAttribute('data-k'), c = q.choices[k], p = v.indexOf(k) >= 0, tag = l.querySelector('.mtag');
        l.querySelector('input').disabled = true; l.classList.add('done'); l.classList.remove('picked');
        if (c.ok && p) { l.classList.add('right'); tag.textContent = '✓ Right pick'; }
        else if (c.ok) { l.classList.add('right', 'missed'); tag.textContent = '➕ You missed this'; }
        else if (p) { l.classList.add('wrong'); tag.textContent = '✗ Doesn’t belong'; }
        else l.classList.add('dim');
      });
      return;
    }
    box.querySelectorAll('.choice').forEach(function (b, j) { b.disabled = true; if (j === q.ans) b.classList.add('right'); else if (j === v) b.classList.add('wrong'); else b.classList.add('dim'); });
  }
  /* what she got wrong on a mark-all question: missed right ones and extra wrong ones, each with its why */
  function multiProbs(q, v) {
    v = v || [];
    var P = q.choices.map(function (c, k) { var p = v.indexOf(k) >= 0; return c.ok && !p ? ['miss', c] : !c.ok && p ? ['extra', c] : null; }).filter(Boolean);
    return {
      html: P.length ? '<ul class="mlist">' + P.map(function (x) { return '<li>' + (x[0] === 'miss' ? '➕ You missed <b>' + esc(x[1].t) + '</b>: ' : '✗ <b>' + esc(x[1].t) + '</b> doesn’t belong: ') + esc(x[1].why) + '</li>'; }).join('') + '</ul>' : '',
      talk: P.map(function (x) { return (x[0] === 'miss' ? 'You missed: ' + x[1].t + '. ' : x[1].t + ' does not belong. ') + x[1].why; }).join(' '),
      list: P
    };
  }
  /* animated explanations (2026-12-12, explain.js): the "Show me" button for a missed question, matched on the question + its right answer.
     ptext, not plain: plain() rewrites P215/65R15, 5W-30, 2/32 inch and VIN for the voice, and the matches need the printed text. */
  function exFor(q) { return CC.ex ? CC.ex.find(ptext(q.q) + ' ' + ansText(q) + ' ' + (q.fix || ''), q.unit) : null; }
  /* v = her wrong pick (multiple choice): the Show me button then opens with her pick and the right part marked, where it marks cleanly */
  function exHtml(q, v) {
    var e = exFor(q); if (!e) return '';
    var ctx = !q.type && v !== undefined && v !== q.ans && q.choices[v] ? { pick: q.choices[v].t, right: q.choices[q.ans].t, q: ptext(q.q) } : null;
    return '<div class="exrow">' + CC.ex.btn(e.id, false, false, ctx) + '</div>';
  }
  /* mistake replays (2026-12-13, replay.js): her own pick next to the right one, the difference highlighted, a gauge for number questions */
  function replay(q, v, pr) { return CC.replay && v !== undefined && v !== null ? CC.replay.html(q, v, pr ? { probs: pr.list } : null) : ''; }
  function fixHtml(q) { return q.fix ? '<div class="fix">🔎 ' + esc(q.fix) + '</div>' : ''; }
  function feedback(q, v) {
    var ok = isRight(q, v), html, talk, good = ansText(q);
    if (q.type === 'tf') {
      if (ok) {
        html = '<div class="msg good"><b>✓ Right! It’s ' + good.toLowerCase() + '.</b>' + fixHtml(q) + ' ' + q.why + '</div>';
        talk = 'Right! It is ' + good + '. ' + (q.fix ? q.fix + ' ' : '') + q.why;
      } else {
        var but = q.ans === 1 ? 'one part of that sentence is wrong.' : 'every part of that sentence is right.', rp = replay(q, v);
        html = '<div class="msg bad"><div><b>✗ Not quite.</b> You picked <b>' + esc(pickText(q, v)) + '</b>, but ' + but + '</div>' +
          (rp || fixHtml(q) + '<div class="rightans"><b>✓ The answer is ' + good + '.</b> ' + q.why + '</div>') + exHtml(q, v) + '</div>';
        talk = 'Not quite. You picked ' + pickText(q, v) + ', but ' + but + ' ' + (q.fix ? q.fix + ' ' : '') + 'The answer is ' + good + '. ' + q.why;
      }
    } else if (q.type === 'multi') {
      var n = q.ans.length;
      if (ok) {
        html = '<div class="msg good"><b>✓ Right! You marked all ' + n + ' and nothing extra.</b> ' + q.why + '</div>';
        talk = 'Right! You marked all ' + n + ' and nothing extra. ' + q.why;
      } else {
        var pr = multiProbs(q, v), rpm = replay(q, v, pr);
        html = '<div class="msg bad"><div><b>✗ Not quite.</b> To get it right, mark every right answer and nothing else.</div>' + (rpm || pr.html) +
          '<div class="rightans"><b>✓ The ' + n + ' right answers: ' + esc(good) + '.</b> ' + q.why + '</div>' + exHtml(q, v) + '</div>';
        talk = 'Not quite. ' + pr.talk + ' The ' + n + ' right answers are: ' + good + '. ' + q.why;
      }
    } else if (ok) {
      html = '<div class="msg good"><b>✓ Right!</b> ' + q.why + '</div>';
      talk = 'Right! ' + q.why;
    } else {
      var picked = q.choices[v], rpc = replay(q, v);
      html = '<div class="msg bad">' + (rpc ? '<div><b>✗ Not quite.</b> You picked <b>' + esc(picked.t) + '</b>. The answer is <b>' + esc(good) + '</b>.</div>' + rpc :
        '<div><b>✗ Not quite.</b> You picked <b>' + esc(picked.t) + '</b>: ' + (picked.why || 'that isn’t it.') + '</div>' +
        '<div class="rightans"><b>✓ The answer is ' + esc(good) + '.</b> ' + q.why + '</div>') + exHtml(q, v) + '</div>';
      talk = 'Not quite. You picked ' + picked.t + '. ' + (picked.why || '') + ' The answer is ' + good + '. ' + q.why;
    }
    return { ok: ok, html: html, talk: talk };
  }
  /* one missed question on a results page. v = what she picked (undefined if not known); n = question number (optional) */
  function missParts(q, v, n, pair) {
    var body, t = (n ? 'Question ' + n + '. ' : '') + lookText(q) + (q.type === 'tf' ? 'True or false? ' : '') + plain(q.q) + ' ';
    var why = '<div class="mw">' + (pair && pairOf(q.why) ? ideaHtml(q.why) : q.why) + '</div>';
    if (q.type === 'multi') {
      var pr = multiProbs(q, v);
      body = (v ? '<div class="mx">✗ You marked: <b>' + esc(pickText(q, v)) + '</b></div>' + (replay(q, v, pr) || pr.html) : '') + '<div class="ma">✓ ' + esc(ansText(q)) + '</div>' + why;
      t += 'Mark all that apply. ' + (v ? 'You marked: ' + pickText(q, v) + '. ' + pr.talk + ' ' : '') + 'The right answers are: ' + ansText(q) + '. ' + plain(q.why);
    } else if (q.type === 'tf') {
      var rt = replay(q, v);
      body = rt ? rt : (v !== undefined ? '<div class="mx">✗ You picked <b>' + esc(pickText(q, v)) + '</b></div>' : '') + fixHtml(q) + '<div class="ma">✓ ' + ansText(q) + '</div>' + why;
      t += (v !== undefined ? 'You picked ' + pickText(q, v) + '. ' : '') + 'The answer is ' + ansText(q) + '. ' + (q.fix ? q.fix + ' ' : '') + plain(q.why);
    } else {
      var pc = v === undefined ? null : q.choices[v];
      var rc = pc ? replay(q, v) : '';
      body = rc ? rc : (pc ? '<div class="mx">✗ You picked <b>' + esc(pc.t) + '</b>' + (pc.why ? ': ' + esc(pc.why) : '') + '</div>' : '') + '<div class="ma">✓ ' + esc(ansText(q)) + '</div>' + why;
      t += (pc ? 'You picked ' + pc.t + '. ' + (pc.why || '') + ' ' : '') + 'The answer is ' + ansText(q) + '. ' + plain(q.why);
    }
    return { body: body + exHtml(q, v), t: t };
  }
  function missRow(q, v, n) {
    var m = missParts(q, v, n);
    return '<div class="mrow">' + (q.pic ? '<div class="mpic">' + qPicHtml(q) + '</div>' : '') + '<div><div class="mq">' + (n ? '<span class="small">Question ' + n + '.</span> ' : '') +
      (TYPE_LBL[q.type] ? '<span class="qtype sm ' + q.type + '">' + TYPE_LBL[q.type] + '</span> ' : '') + q.q + '</div>' + m.body + sayBtn(m.t, 'Read why') + '</div></div>';
  }
  function runQuiz(box, qs, opt) {
    if (!qs.length) { box.innerHTML = NONE_OPEN + (opt.back ? '<div class="actions"><a class="btn ghost" href="' + opt.back + '">Done</a></div>' : ''); return; }
    var i = 0, right = 0, missed = [];
    function show() {
      var q = qs[i];
      box.innerHTML = '<div class="qtop"><span class="qn">Question ' + (i + 1) + ' of ' + qs.length + '</span><span class="qs">' + right + ' right</span></div>' +
        '<div class="bar"><i style="width:' + Math.round(i / qs.length * 100) + '%"></i></div>' +
        (q.pic ? '<div class="qpic">' + qPicHtml(q) + '</div>' : '') +
        qHead(q) + sayBtn(readText(q), 'Read question and choices') + choicesHtml(q) +
        (q.type === 'multi' ? '<div class="actions chkrow"><button type="button" class="btn primary" id="chk" disabled>Check ✓</button><span class="small">Mark every answer that fits, then tap Check.</span></div>' : '') +
        '<div id="fb"></div>';
      if (q.after) q.after(box);
      wireChoices(box, q, answer);
    }
    function answer(v) {
      var q = qs[i], f = feedback(q, v), fb = box.querySelector('#fb');
      track(q, f.ok);
      markAnswered(box, q, v);
      var cr = box.querySelector('.chkrow'); if (cr) cr.remove();
      var kh = box.querySelector('.keyhint'); if (kh) kh.remove();
      if (q.reveal) q.reveal(box, f.ok);
      if (f.ok) right++; else missed.push({ q: q, v: v });
      fb.innerHTML = f.html + '<div class="actions">' + sayBtn(f.talk, 'Read why') + '<button class="btn primary" id="nx">' + (i + 1 < qs.length ? 'Next →' : 'See my score') + '</button></div>';
      linkTerms(fb.querySelector('.msg'));
      var nx = document.getElementById('nx'); nx.focus({ preventScroll: true });
      fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      nx.onclick = function () { stopTalk(); i++; if (i < qs.length) show(); else done(); };
    }
    function done() {
      var pct = Math.round(right / qs.length * 100);
      if (opt.id) setBest(opt.id, pct);
      var msg = pct === 100 ? 'Perfect!' : pct >= 80 ? 'Great work!' : pct >= 60 ? 'Getting there!' : 'Keep practicing. You’ll get it.';
      var by = '';
      if (opt.byUnit && missed.length) {
        var cnt = {}; missed.forEach(function (m) { if (m.q.unit) cnt[m.q.unit] = (cnt[m.q.unit] || 0) + 1; });
        by = '<div class="card inner"><b>Study these next:</b><div class="chips">' + Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (u) { var U = unit(u); return '<a class="chipbtn" href="#u/' + u + '">' + U.icon + ' ' + esc(U.name) + ' (' + cnt[u] + ' missed)</a>'; }).join('') + '</div></div>';
      }
      box.innerHTML = '<div class="score"><div class="big">' + right + ' / ' + qs.length + '</div><div>' + pct + '% · ' + msg + '</div>' + sayBtn('You got ' + right + ' out of ' + qs.length + '. ' + msg, 'Read') + '</div>' + by +
        (missed.length ? '<h3>What you missed</h3><div class="missed">' + missed.map(function (m) { return missRow(m.q, m.v); }).join('') + '</div>' : '') +
        (opt.extra ? opt.extra(pct, missed) : '') + '<div class="actions">' + (missed.length ? '<button class="btn primary" id="redo">Try the ones I missed</button>' : '') + (opt.again ? '<button class="btn" id="again">New set</button>' : '') + (opt.back ? '<a class="btn ghost" href="' + opt.back + '">Done</a>' : '') + '</div>';
      if (pct >= 80) confetti();
      linkTerms(box.querySelector('.missed'));
      var r = document.getElementById('redo'); if (r) r.onclick = function () { runQuiz(box, shuffle(missed.map(function (m) { return m.q; })).map(reshuffle), { back: opt.back, again: opt.again }); };
      var ag = document.getElementById('again'); if (ag) ag.onclick = function () { opt.again(); };
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    show();
  }
  function reshuffle(q) {
    if (q.type === 'tf' || q.keep) return q;
    var ch = shuffle(q.choices), n = Object.assign({}, q); n.choices = ch;
    n.ans = q.type === 'multi' ? okIdx(ch) : ch.indexOf(q.choices[q.ans]);
    return n;
  }
  /* test mode (no answers until she turns it in). opt.sec(i) = section name, opt.intro(i) = a note before question i,
     opt.done(picks, cv) is called when she turns it in (cv = true when the Canvas look is on). Used by the final test and by unit test practice.
     2026-12-10: the "Look like Canvas" toggle (store.cvLook, on unless she turns it off) shows every question on one page, like her
     teacher's Canvas quizzes. Her answers carry over when she switches views. */
  function cvOn() { return store.cvLook !== false; }
  function cvToggle() {
    return '<div class="cvtogrow"><label class="cvtog"><input type="checkbox" id="cvtog"' + (cvOn() ? ' checked' : '') + '><span>📝 Look like Canvas</span></label>' +
      '<span class="small cvtoghint">' + (cvOn() ? 'All the questions on one page, like the real test.' : 'One question at a time.') + '</span></div>';
  }
  function testUI(box, qs, opt) {
    if (!qs.length) { box.innerHTML = NONE_OPEN; return; }
    var picks = [], i = 0;
    function render() {
      stopTalk();
      box.classList.toggle('cvon', cvOn());
      if (cvOn()) cvShow(); else show();
      var tg = document.getElementById('cvtog');
      if (tg) tg.onchange = function () { store.cvLook = tg.checked; save(); render(); var nt = document.getElementById('cvtog'); if (nt) nt.focus({ preventScroll: true }); window.scrollTo({ top: Math.max(0, box.offsetTop - 70), behavior: 'smooth' }); };
    }
    function finish() { stopTalk(); opt.done(picks, cvOn()); }
    function show() {
      var q = qs[i], answered = picks.filter(function (p) { return p !== undefined; }).length, multi = q.type === 'multi';
      box.innerHTML = cvToggle() + '<div class="qtop"><span class="qn">' + opt.sec(i) + ' · Question ' + (i + 1) + ' of ' + qs.length + '</span><span class="qs">' + answered + ' answered</span></div>' +
        '<div class="bar"><i style="width:' + Math.round(answered / qs.length * 100) + '%"></i></div>' +
        (opt.intro ? opt.intro(i) : '') +
        (q.pic ? '<div class="qpic">' + qPicHtml(q) + '</div>' : '') +
        qHead(q) + sayBtn(readText(q), 'Read question and choices') + choicesHtml(q, picks[i]) +
        '<div class="actions tnav">' + (i > 0 ? '<button class="btn ghost" id="bk">← Back</button>' : '') +
        '<button class="btn primary" id="nx"' + (picks[i] === undefined ? ' disabled' : '') + '>' + (i + 1 < qs.length ? 'Next →' : 'Turn it in ✓') + '</button></div>' +
        (picks[i] === undefined ? '<p class="note tnote">' + (multi ? 'Mark every answer that fits, then tap Next.' : 'Tap an answer to go on.') + '</p>' : '');
      if (q.after) q.after(box);
      wireChoices(box, q, function (v) {
        picks[i] = multi && !v.length ? undefined : v;
        if (!multi) box.querySelectorAll('.choice').forEach(function (c) { c.classList.toggle('picked', +c.getAttribute('data-k') === v); });
        var nx = document.getElementById('nx'); nx.disabled = picks[i] === undefined;
        var tn = box.querySelector('.tnote'); if (tn && picks[i] !== undefined) tn.remove();
        if (!multi) { nx.focus({ preventScroll: true }); nx.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      }, true);
      var bk = document.getElementById('bk'); if (bk) bk.onclick = function () { stopTalk(); i--; render(); };
      document.getElementById('nx').onclick = function () { stopTalk(); if (picks[i] === undefined) return; i++; if (i < qs.length) { render(); window.scrollTo({ top: box.offsetTop - 70, behavior: 'smooth' }); } else finish(); };
    }
    /* the Canvas look: every question in a card, one Submit Quiz button at the bottom */
    function cvShow() {
      box.innerHTML = '<div class="cv">' + cvToggle() +
        '<div class="cvinfo"><b>' + qs.length + ' questions</b> · ' + qs.length + ' pts · Answer every question, then tap Submit Quiz at the bottom. You can change an answer until you submit.</div>' +
        qs.map(function (q, k) {
          return (opt.intro ? opt.intro(k) : '') + '<section class="cvq' + (picks[k] === undefined ? '' : ' done') + '" id="cvq-' + k + '" data-i="' + k + '" aria-labelledby="cvqn-' + k + '">' +
            '<div class="cvqh"><span class="cvqn" id="cvqn-' + k + '">Question ' + (k + 1) + '</span><span class="cvpts">1 pts</span></div>' +
            '<div class="cvqb">' + (q.pic ? '<div class="qpic cvpic">' + qPicHtml(q) + '</div>' : '') +
            (TYPE_LBL[q.type] ? '<div class="qtype ' + q.type + '">' + TYPE_LBL[q.type] + '</div>' : '') + '<div class="cvtext">' + q.q + '</div>' + qHide(q) +
            sayBtn('Question ' + (k + 1) + '. ' + readText(q), 'Read question and choices') + cvChoices(q, k, picks[k], false) + '</div></section>';
        }).join('') +
        '<div class="cvfoot"><span class="cvleft" id="cvleft" aria-live="polite"></span><button type="button" class="cvbtn" id="cvsub">Submit Quiz</button></div>' +
        '<div class="cvconfirm" id="cvconf" role="alertdialog" aria-labelledby="cvconft" hidden><p id="cvconft"></p><div class="cvcbtns"><button type="button" class="cvbtn ghost" id="cvback">Go back</button><button type="button" class="cvbtn" id="cvyes">Submit anyway</button></div></div></div>';
      qs.forEach(function (q, k) {
        var card = document.getElementById('cvq-' + k);
        if (q.after) q.after(card);
        [].forEach.call(card.querySelectorAll('.cvc input'), function (inp) {
          inp.onchange = function () {
            if (q.type === 'multi') { var v = [].filter.call(card.querySelectorAll('.cvc input'), function (x) { return x.checked; }).map(function (x) { return +x.value; }); picks[k] = v.length ? v : undefined; }
            else picks[k] = +inp.value;
            [].forEach.call(card.querySelectorAll('.cvc'), function (l) { l.classList.toggle('picked', l.querySelector('input').checked); });
            card.classList.toggle('done', picks[k] !== undefined);
            if (picks[k] !== undefined) card.classList.remove('unans');
            left();
          };
        });
      });
      function blanks() { var L = []; qs.forEach(function (q, k) { if (picks[k] === undefined) L.push(k); }); return L; }
      function left() { var n = blanks().length; document.getElementById('cvleft').textContent = n ? (qs.length - n) + ' of ' + qs.length + ' answered' : 'All ' + qs.length + ' answered'; }
      left();
      var conf = document.getElementById('cvconf');
      document.getElementById('cvsub').onclick = function () {
        var L = blanks();
        if (!L.length) return finish();
        L.forEach(function (k) { document.getElementById('cvq-' + k).classList.add('unans'); });
        document.getElementById('cvconft').textContent = 'You have ' + L.length + ' unanswered question' + (L.length === 1 ? '' : 's') + '. Submit anyway?';
        conf.hidden = false; document.getElementById('cvyes').focus();
        conf.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      document.getElementById('cvyes').onclick = finish;
      document.getElementById('cvback').onclick = function () {
        conf.hidden = true;
        var L = blanks(), c = L.length ? document.getElementById('cvq-' + L[0]) : null;
        if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); var f = c.querySelector('input'); if (f) f.focus({ preventScroll: true }); }
      };
    }
    render();
  }
  /* radios (checkboxes for mark-all) for one Canvas-look card. res = true on the results page: locked, with the pick and the right answer marked. */
  function cvChoices(q, k, v, res) {
    var multi = q.type === 'multi', labels = q.type === 'tf' ? ['True', 'False'] : q.choices.map(function (c) { return c.t; });
    return '<div class="cvchoices" role="' + (multi ? 'group' : 'radiogroup') + '" aria-labelledby="cvqn-' + k + '">' + labels.map(function (t, j) {
      var on = multi ? !!(v && v.indexOf(j) >= 0) : v === j, ok = multi ? q.choices[j].ok : j === q.ans, tags = '', cls = 'cvc' + (on ? ' picked' : '');
      if (res) {
        if (on) { tags += '<em class="cvtag ' + (ok ? 'you' : 'youx') + '">You answered</em>'; cls += ok ? ' right' : ' wrong'; }
        if (ok) { tags += '<em class="cvtag ok">Correct Answer</em>'; if (!on) cls += ' key'; }
      }
      return '<label class="' + cls + '"><input type="' + (multi ? 'checkbox' : 'radio') + '" name="cvr-' + k + '" value="' + j + '"' + (on ? ' checked' : '') + (res ? ' disabled' : '') + '><span class="cvct">' + esc(t) + '</span>' + tags + '</label>';
    }).join('') + '</div>';
  }
  /* the Canvas-look results page. o.line = the line under the score, o.talk = what the score button reads,
     o.summary = score by unit or part (and study links), o.actions = the buttons at the bottom */
  function cvResults(box, qs, picks, o) {
    var right = 0;
    var cards = qs.map(function (q, k) {
      var v = picks[k], ok = isRight(q, v); if (ok) right++;
      var m = ok ? null : missParts(q, v, k + 1, true);
      var talk = ok ? 'Question ' + (k + 1) + '. ' + lookText(q) + plain(q.q) + ' You got it right. The answer is ' + ansText(q) + '.' : m.t;
      return '<section class="cvq res' + (ok ? ' isok' : ' isbad') + '" id="cvq-' + k + '" aria-labelledby="cvqn-' + k + '">' +
        '<div class="cvqh"><span class="cvqn" id="cvqn-' + k + '">Question ' + (k + 1) + '</span>' + (ok ? '' : '<span class="cvinc">Incorrect</span>') + '<span class="cvpts">' + (ok ? 1 : 0) + ' / 1 pts</span></div>' +
        '<div class="cvqb">' + (q.pic ? '<div class="qpic cvpic">' + qPicHtml(q) + '</div>' : '') +
        (TYPE_LBL[q.type] ? '<div class="qtype ' + q.type + '">' + TYPE_LBL[q.type] + '</div>' : '') + '<div class="cvtext">' + q.q + '</div>' + qHide(q) +
        sayBtn('Question ' + (k + 1) + '. ' + readText(q), 'Read question and choices') +
        (v === undefined ? '<p class="cvnone">You did not answer this question.</p>' : '') + cvChoices(q, k, v, true) +
        (ok ? '' : '<div class="cvwhy"><div class="cvwhyh">Why</div>' + m.body + sayBtn(talk, 'Read why') + '</div>') + '</div></section>';
    }).join('');
    box.innerHTML = '<div class="cv cvres"><div class="cvscore"><div class="cvsc">Quiz Score: <b>' + right + '</b> out of ' + qs.length + '</div><div class="cvline">' + o.line + '</div>' + sayBtn(o.talk, 'Read my score') + '</div>' +
      '<div class="cvsum">' + o.summary + '</div>' + cards + o.actions + '</div>';
    qs.forEach(function (q, k) { if (q.after) q.after(document.getElementById('cvq-' + k)); });
    [].forEach.call(box.querySelectorAll('.cvwhy'), function (w) { linkTerms(w); });
  }
  /* ---------- unit quiz ---------- */
  function unitQuestions(id) {
    var u = unit(id), qs = bankRows(u).map(function (r) { return fromBank(r, id); });
    if (id === 'vin') qs = qs.concat([vinQ(), vinQ(), vinQ()]);
    if (id === 'tires') qs = qs.concat([tireQ(), tireQ(), tireQ()]);
    if (id === 'oil') qs = qs.concat([oilQ(), oilQ()]);
    if (id === 'road') qs = qs.concat([dashQ(), dashQ(), dashQ()]);
    if (id === 'tools') qs = qs.concat([toolQ(), toolQ(), toolQ(), toolQ(), toolQ()]);
    CC.diagrams.filter(function (d) { return d.unit === id && !d.steps; }).forEach(function (d) { qs.push(partQ(d)); qs.push(partQ(d)); });
    return qs;
  }
  function quiz(id) {
    var u = unit(id); if (!u) return home();
    page('✅ Quiz: ' + esc(u.name), 'Every answer comes with the why.', ['#u/' + id, u.name], '<div class="card" id="qz"></div>');
    var box = document.getElementById('qz');
    (function go() { runQuiz(box, shuffle(unitQuestions(id)).slice(0, 10), { id: 'quiz:' + id, back: '#u/' + id, again: go }); })();
  }

  /* ---------- final review ---------- */
  var FINAL_MIX = [['safety', 4], ['tools', 2], ['vin', 4], ['road', 4], ['oil', 4], ['brakes', 4], ['tires', 2], ['detail', 3], ['usedcar', 3]];
  /* Test mode (2026-12-09): like the real final. 40 unit questions, then a 10-question Part ID section.
     No answers until she turns it in; then a score by unit, every miss explained, simulators to try, and a run history. */
  var TEST_MIX = [['safety', 5], ['tools', 2], ['vin', 5], ['road', 5], ['oil', 5], ['brakes', 5], ['tires', 3], ['detail', 5], ['usedcar', 5]];
  function finalReview(mode, sub) {
    if (mode === 'test') return finalTest();
    if (mode === 'unit') return sub ? unitTest(sub) : unitTestPick();
    if (mode === 'practice') return finalPractice();
    if (mode === 'quick') return quickSet('quick');
    if (mode === 'safety') return quickSet('safety');
    var runs = store.finalRuns || [];
    var hist = runs.length ? '<div class="card"><h3>Your test runs</h3><div class="hist">' + runs.slice().reverse().map(function (r) {
      var pct = Math.round(r.s / r.n * 100), d = new Date(r.d);
      return '<div class="hrow"><span>' + esc(d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })) + ' ' + esc(d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })) + '</span><span class="hbar"><i class="' + (pct >= 80 ? 'g' : pct >= 60 ? 'y' : 'r') + '" style="width:' + pct + '%"></i></span><b>' + r.s + ' / ' + r.n + ' (' + pct + '%)</b></div>';
    }).join('') + '</div></div>' : '';
    page('🏁 Final Exam Review', 'Pick a way to practice for the final.', ['#', 'Home'],
      '<p class="lead fstyle">These practice questions are written the way your teacher writes his tests.</p>' +
      '<div class="fmodes">' +
      '<a class="fmode" href="#final/test"><span class="big">📝</span><div><b>Test mode: like the real final</b>50 questions: 40 from every unit, then 10 Part ID. No answers until you turn it in, just like a real test. Then you see your score for each unit and the why for everything you missed. Takes about 30 to 40 minutes.</div></a>' +
      '<a class="fmode m9" href="#night"><span class="big">🌙</span><div><b>Night before the final</b>A short, calm last look: what the final looks like, your class’s answers, the mix-ups to keep straight, and a 10-question last check.</div></a>' +
      '<a class="fmode m2" href="#final/practice"><span class="big">💬</span><div><b>Practice mode: answers as you go</b>30 mixed questions. After each one you see if you were right and why. Good for warming up.</div></a>' +
      '<a class="fmode m6" href="#final/unit"><span class="big">📋</span><div><b>Unit test practice</b>Pick a unit (1 to 7) and take a test as long as the real unit test, worth the same points: multiple choice, true or false, and mark all that apply. Answers at the end.' + utestBests() + '</div></a>' +
      '<a class="fmode m8" href="#class"><span class="big">📚</span><div><b>Your class vs. real cars</b>Every place your teacher’s answer is different from a real car, side by side, and a drill to practice giving his answer.</div></a>' +
      '<a class="fmode m7" href="#print"><span class="big">🖨️</span><div><b>Print a practice test</b>A paper copy of the full final or one unit test, with a name line and an answer key on its own page. New questions every time you print.</div></a>' +
      '<a class="fmode m3" href="#final/quick"><span class="big">⚡</span><div><b>Quick review</b>10 mixed questions, answers as you go. About 5 minutes.' + (best('quick') !== undefined ? ' Best: ' + best('quick') + '%.' : '') + '</div></a>' +
      '<a class="fmode m5" href="#sim/mystery"><span class="big">🕵️</span><div><b>Mystery car: the final challenge</b>A hands-on test of everything: gear up, inspect a car, find its 3 problems, and decide if it is safe to drive. New car every time.' + (best('sim:mystery') !== undefined ? ' Best: ' + best('sim:mystery') + '%.' : '') + '</div></a>' +
      '<a class="fmode m4" href="#final/safety"><span class="big">🦺</span><div><b>Safety challenge</b>12 questions about staying safe: in the shop, on the road, and under the car.' + (best('safetyc') !== undefined ? ' Best: ' + best('safetyc') + '%.' : '') + '</div></a>' +
      '</div>' + sayBtn('Final Exam Review. These practice questions are written the way your teacher writes his tests. Test mode: like the real final. 50 questions: 40 from every unit, then 10 Part ID. No answers until you turn it in. Then you see your score for each unit and the why for everything you missed. Night before the final: a short, calm last look, with the test format, your class’s answers, the mix-ups to keep straight, and a 10-question last check. Practice mode: 30 mixed questions, with the answer and the why after each one. Unit test practice: pick a unit and take a test as long as the real unit test, with multiple choice, true or false, and mark all that apply.' + utestBests() + ' Your class versus real cars: every place your teacher’s answer is different from a real car, and a drill to practice giving his answer. Print a practice test: a paper copy of the full final or one unit test, with an answer key. Quick review: 10 mixed questions. Safety challenge: 12 questions about staying safe.', 'Read') + hist);
  }
  /* ---------- 📚 Your class vs. real cars (2026-12-10) ----------
     Every lesson note with a "For your class / On a real car" pair, gathered by unit (read straight from the notes,
     so it stays in step with them), plus a short drill from the questions that ask for the class answer. */
  function classRows(u) { return bankRows(u).filter(function (r) { return /For your class|In your class/.test(rowText(r)); }); }
  function classPage(mode) {
    if (mode === 'quiz') {
      page('📚 Drill: answer it your class’s way', 'Questions where your teacher’s answer is different from a real car. Pick the answer your class wants. After each one you see both views.', ['#class', 'Your class vs. real cars'], '<div class="card" id="qz"></div>');
      var box = document.getElementById('qz');
      (function go() {
        var qs = []; openUnits().forEach(function (u) { classRows(u).forEach(function (r) { qs.push(fromBank(r, u.id)); }); });
        runQuiz(box, shuffle(dedupe(qs)).slice(0, 10), { id: 'classvs', back: '#class', again: go, byUnit: true });
      })();
      return;
    }
    var n = 0, talk = [], nq = 0;
    var body = openUnits().map(function (u) {
      var items = [];
      (u.notes || []).forEach(function (sec) { sec[1].forEach(function (x) { if (pairOf(x)) items.push(x); }); });
      nq += classRows(u).length;
      if (!items.length) return '';
      n += items.length;
      talk.push(u.name + '. ' + items.map(function (x) { var p = pairOf(x); return plain(p.lead) + ' For your class: ' + plain(p.cls) + ' ' + p.rl + ': ' + plain(p.real); }).join(' '));
      return '<div class="card"><h3>' + u.icon + ' ' + esc(u.name) + ' <span class="pill">' + items.length + '</span></h3>' + items.map(ideaHtml).join('') +
        '<p class="rtip"><a href="#u/' + u.id + '">Open the ' + esc(u.name) + ' unit</a></p></div>';
    }).join('') || '<div class="card">' + NONE_OPEN + '</div>';
    page('📚 Your class vs. real cars', 'In ' + n + ' places, what your teacher teaches is different from what you would read about real cars. On his tests and the final, give <b>your class’s answer</b>. The real-car side is there so you know it for later, with where it comes from.', ['#final', 'Final Exam Review'],
      '<div class="actions"><a class="btn primary" href="#class/quiz">📚 Drill: answer it your class’s way (10 questions)</a>' + sayBtn('Your class versus real cars. On his tests and the final, give your class’s answer. ' + talk.join(' '), 'Read it all') + '</div>' + body +
      '<div class="actions"><a class="btn primary" href="#class/quiz">📚 Drill: 10 questions</a><a class="btn ghost" href="#final">Back to Final Exam Review</a></div>');
  }
  function finalPractice() {
    page('💬 Final Exam Review: practice', 'Questions from every unit, mixed like the final. The teacher’s review list: Safety, VIN, Roadside, Oil, Brakes, Detailing, Used Car, and Part ID. Tools and Tires were tested this semester too, so they’re mixed in.', ['#final', 'Final Exam Review'], '<div class="card" id="qz"></div>');
    var box = document.getElementById('qz');
    (function go() {
      var qs = [];
      openMix(FINAL_MIX).forEach(function (m) { qs = qs.concat(styleTake(m[0], m[1])); });
      runQuiz(box, shuffle(qs), { id: 'final', back: '#final', again: go, byUnit: true });
    })();
  }
  var SAFE_RE = /\b(danger|unsafe|safe(ly|ty)?|fire|burns?|explo\w*|jack|crush\w*|acid|goggles?|safety glasses|gloves|fumes|carbon monoxide|scald\w*|shock|pull over|hazard\w*|triangles?|injur\w*|hurt|emergency|hot coolant|radiator cap|under the car|blowout|lose control|crash)\b/i;
  function quickSet(kind) {
    var safety = kind === 'safety';
    page(safety ? '🦺 Safety challenge' : '⚡ Quick review', safety ? '12 questions about staying safe. Every answer explained.' : '10 mixed questions from every unit. Every answer explained.', ['#final', 'Final Exam Review'], '<div class="card" id="qz"></div>');
    var box = document.getElementById('qz');
    (function go() {
      var qs = [];
      if (safety) {
        var more = [];
        openUnits().filter(function (u) { return u.id !== 'safety'; }).forEach(function (u) {
          more = more.concat(shuffle(bankRows(u).filter(function (r) { return SAFE_RE.test(rowText(r)); })).slice(0, 3).map(function (r) { return fromBank(r, u.id); }));
        });
        more = shuffle(dedupe(more)).slice(0, 5);
        qs = (unitOpen('safety') ? shuffle(dedupe(bankRows(unit('safety')).map(function (r) { return fromBank(r, 'safety'); }))).slice(0, 12 - more.length) : []).concat(more);
      } else {
        openMix(FINAL_MIX).forEach(function (m) { qs = qs.concat(shuffle(unitQuestions(m[0])).slice(0, 2)); });
        qs = shuffle(dedupe(qs)).slice(0, 10);
      }
      runQuiz(box, shuffle(qs), { id: safety ? 'safetyc' : 'quick', back: '#final', again: go, byUnit: true });
    })();
  }
  /* final-style bank (finalstyle.js): every row of a unit as a question */
  function styleQs(id) { return ((CC.finalStyle && CC.finalStyle[id]) || []).filter(rowOn).map(function (r) { return fromBank(r, id); }); }
  /* n questions from a unit's final-style bank; the old bank fills in only if it runs short */
  function styleTake(id, n) {
    var qs = shuffle(dedupe(styleQs(id))).slice(0, n);
    if (qs.length < n) qs = dedupe(qs.concat(shuffle(unitQuestions(id)))).slice(0, n);
    return qs;
  }
  /* questions that share one stem (grp) sit together, in their written order (gi), where the first one landed */
  function cluster(qs) {
    var out = [], done = {};
    qs.forEach(function (q) {
      if (!q.grp) { out.push(q); return; }
      if (done[q.grp]) return; done[q.grp] = 1;
      out = out.concat(qs.filter(function (x) { return x.grp === q.grp; }).sort(function (a, b) { return a.gi - b.gi; }));
    });
    return out;
  }
  function dedupe(qs) {
    var seen = {};
    return qs.filter(function (q) {
      var k = q.type ? q.key : plain(q.q) + '|' + (q.pic ? q.pic.length : 0) + '|' + ansText(q);
      if (seen[k] || (q.topic && seen['topic:' + q.topic])) return false;
      seen[k] = 1; if (q.topic) seen['topic:' + q.topic] = 1; return true;
    });
  }
  /* the final's 50 questions (2026-12-10: shared by test mode and the printed practice test) */
  function finalQs() {
    var part1 = [];
    openMix(TEST_MIX).forEach(function (m) { part1 = part1.concat(styleTake(m[0], m[1])); });
    part1 = shuffle(part1);
    var pid = [];
    CC.diagrams.filter(function (d) { return !d.steps && unitOpen(d.unit); }).forEach(function (d) { pid.push(partQ(d, true)); });
    pid = shuffle(dedupe(pid)).slice(0, 6);
    for (var k = 0; k < 8; k++) { if (unitOpen('tools')) pid.push(toolQ(true)); if (unitOpen('road')) pid.push(dashQ()); } /* spares: a repeated tool or light is dropped below */
    pid = shuffle(dedupe(part1.concat(pid)).slice(part1.length, part1.length + 10)); /* 10, never naming a light Part 1 already asked about */
    return { qs: part1.concat(pid), N1: part1.length };
  }
  function finalTest() {
    page('📝 Final Exam Review: test mode', 'Like the real final: no answers until you turn it in. You can go back and change an answer before you turn it in. Stay on this page until you finish: leaving it starts the test over.', ['#final', 'Final Exam Review'], '<div class="card" id="qz"></div>');
    var box = document.getElementById('qz');
    var F = finalQs(), qs = F.qs, N1 = F.N1;
    testUI(box, qs, {
      sec: function (i) { return i < N1 ? 'Part 1: Every unit' : 'Part 2: Part ID'; },
      intro: function (i) { return i === N1 ? '<div class="msg info"><b>Part 2: Part ID.</b> Name the part, tool or light. Like the last part of the real final.</div>' : ''; },
      done: done
    });
    function done(picks, cv) {
      var right = 0, by = {}, missed = [];
      qs.forEach(function (q, k) {
        var u = q.unit || 'tools', ok = isRight(q, picks[k]);
        if (!by[u]) by[u] = [0, 0];
        by[u][1]++;
        if (ok) { right++; by[u][0]++; } else missed.push({ q: q, k: picks[k], n: k + 1 });
        track(q, ok);
      });
      var pct = Math.round(right / qs.length * 100);
      setBest('finaltest', pct);
      store.finalRuns = (store.finalRuns || []).concat([{ d: Date.now(), s: right, n: qs.length, by: by }]).slice(-10);
      save();
      var msg = pct === 100 ? 'Perfect!' : pct >= 90 ? 'Excellent. You’re ready.' : pct >= 80 ? 'Great work!' : pct >= 70 ? 'Close. Study the red units below.' : pct >= 60 ? 'Getting there. Study the red units below.' : 'Keep practicing. Start with the red units below.';
      var units = Object.keys(by).sort(function (a, b) { return by[a][0] / by[a][1] - by[b][0] / by[b][1]; });
      var rows = units.map(function (u) {
        var U = unit(u), r = by[u], p = Math.round(r[0] / r[1] * 100);
        return '<a class="urow" href="#u/' + u + '"><span>' + (U ? U.icon + ' ' + esc(U.name) : esc(u)) + '</span><span class="hbar"><i class="' + (p >= 80 ? 'g' : p >= 60 ? 'y' : 'r') + '" style="width:' + Math.max(p, 3) + '%"></i></span><b>' + r[0] + ' / ' + r[1] + '</b></a>';
      }).join('');
      var weak = units.filter(function (u) { return by[u][0] / by[u][1] < 0.8; }).slice(0, 3);
      var study = weak.length ? '<div class="card inner"><h3>Study these next</h3>' + weak.map(function (u) {
        var U = unit(u); if (!U) return '';
        var sims = simIdx().filter(function (s) { return s.unit === u; }).slice(0, 3);
        return '<div class="srow"><b>' + U.icon + ' ' + esc(U.name) + '</b> <span class="small">(' + by[u][0] + ' of ' + by[u][1] + ' right)</span><div class="chips">' +
          '<a class="chipbtn on" href="#u/' + u + '/learn">📖 Notes</a><a class="chipbtn" href="#cards/' + u + '">🃏 Flashcards</a><a class="chipbtn" href="#quiz/' + u + '">✅ Quiz</a>' +
          sims.map(function (s) { return '<a class="chipbtn" href="#sim/' + s.id + '">' + s.icon + ' ' + esc(s.title) + '</a>'; }).join('') + '</div></div>';
      }).join('') + '</div>' : '';
      var talk = 'You got ' + right + ' out of ' + qs.length + '. ' + pct + ' percent. ' + msg + ' ' + units.map(function (u) { var U = unit(u); return (U ? U.name : u) + ': ' + by[u][0] + ' of ' + by[u][1] + '.'; }).join(' ');
      var sumHtml = '<div class="card inner"><h3>Your score by unit</h3><p class="small">Weakest first. Tap a unit to open its notes.</p><div class="ubars">' + rows + '</div></div>' + study;
      var actHtml = '<div class="actions">' + (missed.length ? '<button class="btn primary" id="redo">' + (cv ? 'Try the ones I missed' : 'Practice the ones I missed') + '</button>' : '') + '<button class="btn" id="again">Take a new test</button><a class="btn ghost" href="#final">Done</a></div>';
      if (cv) cvResults(box, qs, picks, { line: pct + '% · ' + msg, talk: talk, summary: sumHtml, actions: actHtml });
      else {
        box.innerHTML = '<div class="score"><div class="big">' + right + ' / ' + qs.length + '</div><div>' + pct + '% · ' + msg + '</div>' + sayBtn(talk, 'Read my score') + '</div>' + sumHtml +
          (missed.length ? '<h3>What you missed (' + missed.length + ')</h3><div class="missed">' + missed.map(function (m) { return missRow(m.q, m.k, m.n); }).join('') + '</div>' : '<p>You didn’t miss any. 🎉</p>') + actHtml;
        linkTerms(box.querySelector('.missed'));
      }
      if (pct >= 80) confetti();
      var r = document.getElementById('redo');
      if (r) r.onclick = function () { box.classList.remove('cvon'); runQuiz(box, shuffle(missed.map(function (m) { return m.q; })).map(reshuffle), { back: '#final', again: finalTest }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      document.getElementById('again').onclick = function () { finalTest(); };
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* ---------- unit test practice (2026-12-10) ----------
     Same length and points as the real unit test (1 point a question): multiple choice, then true/false, then mark all that apply.
     No answers until she turns it in. Best score per unit: store['utest:' + id]. */
  var UNIT_TESTS = [['safety', 30], ['tools', 18], ['vin', 25], ['oil', 30], ['road', 21], ['brakes', 26], ['tires', 25]];
  /* about how many picture questions the real unit test has (2026-12-10). Other units: whatever the shuffle brings. */
  var UNIT_PICS = { road: 5, vin: 7, oil: 2 };
  function utestLen(id) { var t = UNIT_TESTS.filter(function (x) { return x[0] === id; })[0]; return t ? t[1] : 0; }
  function weakTestUnit() {
    return UNIT_TESTS.map(function (t) { var b = best('utest:' + t[0]), sc = b !== undefined ? b : unitScore(t[0]); return [unit(t[0]), sc === undefined ? -1 : sc]; })
      .filter(function (x) { return x[0] && unitOpen(x[0].id); }).sort(function (a, b) { return a[1] - b[1]; }).concat([[null]])[0][0];
  }
  function utestBests() {
    var L = UNIT_TESTS.filter(function (t) { return best('utest:' + t[0]) !== undefined; }).map(function (t) { return unit(t[0]).name + ' ' + best('utest:' + t[0]) + '%'; });
    return L.length ? ' Your bests: ' + L.join(', ') + '.' : '';
  }
  function unitTestPick() {
    var tiles = UNIT_TESTS.map(function (t) {
      var u = unit(t[0]), b = best('utest:' + t[0]); if (!u) return '';
      return '<a class="ptile" href="#final/unit/' + u.id + '" style="--uc:' + u.color + '"><span class="si">' + u.icon + '</span><b>Unit ' + u.n + ': ' + esc(u.name) + '</b>' +
        '<span class="ps">' + t[1] + ' questions · ' + t[1] + ' points</span>' + (b !== undefined ? '<span class="best">Best: ' + b + '%</span>' : '<span class="ps">Not tried yet</span>') + '</a>';
    }).join('');
    var talk = 'Unit test practice. Pick a unit. You get a practice test as long as the real unit test, worth the same points: multiple choice, true or false, and mark all that apply. You see your score and the why for everything you missed when you turn it in.' + utestBests();
    page('📋 Unit test practice', 'Pick a unit. Each practice test is as long as the real unit test and worth the same points: multiple choice, true or false, and mark all that apply. Answers come at the end. Units 8 and 9 have no unit test.', ['#final', 'Final Exam Review'],
      sayBtn(talk, 'Read') + '<div class="ptiles">' + tiles + '</div>' +
      '<div class="actions"><a class="btn pbtn" href="#print">🖨️ Print a practice test</a>' + sayBtn('Print a practice test: a paper copy of one unit test or the full final, with an answer key on its own page.', 'Read') + '</div>');
  }
  /* one unit test's questions: multiple choice, then true/false, then mark all (2026-12-10: shared with the printed practice test) */
  function unitQs(id) {
    var N = utestLen(id);
    /* 2026-12-10: questions come from the final-style bank (finalstyle.js), written the way her teacher writes his tests.
       Only if a unit runs short do the old banks fill the rest. */
    var pool = shuffle(dedupe(styleQs(id)));
    if (pool.length < N) {
      var old = unitQuestions(id).concat(unitQuestions(id)); /* picture questions are random, so two rounds give more of them */
      if (id === 'tools') for (var k = 0; k < 8; k++) old.push(toolQ(true));
      old = dedupe(shuffle(old));
      if (UNIT_PICS[id]) {
        var pics = old.filter(function (q) { return q.photo; }).sort(function (a, b) { return (b.alt ? 1 : 0) - (a.alt ? 1 : 0); }).slice(0, UNIT_PICS[id]);
        old = pics.concat(old.filter(function (q) { return !q.photo; }));
      }
      pool = dedupe(pool.concat(old));
    }
    pool = pool.slice(0, N);
    var mc = cluster(pool.filter(function (q) { return !q.type; })), tf = shuffle(pool.filter(function (q) { return q.type === 'tf'; })), mu = shuffle(pool.filter(function (q) { return q.type === 'multi'; }));
    var nC = mc.length, nT = tf.length, nM = mu.length;
    return { qs: mc.concat(tf, mu), nC: nC, nT: nT, nM: nM };
  }
  function unitTest(id) {
    var N = utestLen(id), u = unit(id); if (!N || !u) return unitTestPick();
    page('📋 Unit ' + u.n + ' test practice: ' + esc(u.name), N + ' questions, ' + N + ' points, like the real unit test. No answers until you turn it in. You can go back and change an answer. Leaving this page starts the test over.', ['#final/unit', 'Unit test practice'], '<div class="card" id="qz"></div>');
    var box = document.getElementById('qz');
    var D = unitQs(id), nC = D.nC, nT = D.nT, nM = D.nM;
    var qs = D.qs, S = [['Part 1: Multiple choice', 0], ['Part 2: True or false', nC], ['Part 3: Mark all that apply', nC + nT]];
    function secOf(i) { var s = S[0]; S.forEach(function (x) { if (i >= x[1]) s = x; }); return s; }
    testUI(box, qs, {
      sec: function (i) { return secOf(i)[0]; },
      intro: function (i) {
        if (i === nC && nT) return '<div class="msg info"><b>Part 2: True or false.</b> If any part of the sentence is wrong, the whole thing is false. Watch for swapped facts, steps out of order, and one wrong word.</div>';
        if (i === nC + nT && nM) return '<div class="msg info"><b>Part 3: Mark all that apply.</b> Mark every answer that fits. You only get the point if you mark all the right ones and none of the wrong ones.</div>';
        return '';
      },
      done: done
    });
    function done(picks, cv) {
      var right = 0, missed = [], part = [[0, 0], [0, 0], [0, 0]];
      qs.forEach(function (q, k) {
        var ok = isRight(q, picks[k]), p = q.type === 'tf' ? 1 : q.type === 'multi' ? 2 : 0;
        part[p][1]++; if (ok) { right++; part[p][0]++; } else missed.push({ q: q, k: picks[k], n: k + 1 });
        track(q, ok);
      });
      var pct = Math.round(right / qs.length * 100), was = best('utest:' + id);
      setBest('utest:' + id, pct);
      var msg = pct === 100 ? 'Perfect!' : pct >= 90 ? 'Excellent. You know this unit.' : pct >= 80 ? 'Great work!' : pct >= 60 ? 'Getting there. Read the misses below.' : 'Keep practicing. Read the notes, then try again.';
      var nb = was !== undefined && pct > was ? ' New best! (Your old best was ' + was + '%.)' : '';
      var names = ['Multiple choice', 'True or false', 'Mark all that apply'];
      var parts = part.map(function (x, j) { if (!x[1]) return ''; var p = Math.round(x[0] / x[1] * 100); return '<div class="urow"><span>' + names[j] + '</span><span class="hbar"><i class="' + (p >= 80 ? 'g' : p >= 60 ? 'y' : 'r') + '" style="width:' + Math.max(p, 3) + '%"></i></span><b>' + x[0] + ' / ' + x[1] + '</b></div>'; }).join('');
      var talk = 'Unit ' + u.n + ' test practice. You got ' + right + ' out of ' + qs.length + ' points. ' + pct + ' percent. ' + msg + nb + ' ' + part.map(function (x, j) { return x[1] ? names[j] + ': ' + x[0] + ' of ' + x[1] + '.' : ''; }).join(' ');
      var sumHtml = '<div class="card inner"><h3>Your score by part</h3><div class="ubars">' + parts + '</div></div>';
      var actHtml = '<div class="actions">' + (missed.length ? '<button class="btn primary" id="redo">' + (cv ? 'Try the ones I missed' : 'Practice the ones I missed') + '</button>' : '') + '<button class="btn" id="again">Take a new ' + esc(u.name) + ' test</button>' +
        '<a class="btn" href="#u/' + u.id + '/learn">📖 ' + esc(u.name) + ' notes</a><a class="btn ghost" href="#final/unit">Pick another unit</a></div>';
      if (cv) cvResults(box, qs, picks, { line: pct + '% · ' + msg + nb, talk: talk, summary: sumHtml, actions: actHtml });
      else {
        box.innerHTML = '<div class="score"><div class="big">' + right + ' / ' + qs.length + ' points</div><div>' + pct + '% · ' + msg + nb + '</div>' + sayBtn(talk, 'Read my score') + '</div>' + sumHtml +
          (missed.length ? '<h3>What you missed (' + missed.length + ')</h3><div class="missed">' + missed.map(function (m) { return missRow(m.q, m.k, m.n); }).join('') + '</div>' : '<p>You didn’t miss any. 🎉</p>') + actHtml;
        linkTerms(box.querySelector('.missed'));
      }
      if (pct >= 80) confetti();
      var r = document.getElementById('redo');
      if (r) r.onclick = function () { box.classList.remove('cvon'); runQuiz(box, shuffle(missed.map(function (m) { return m.q; })).map(reshuffle), { back: '#final/unit', again: function () { unitTest(id); } }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      document.getElementById('again').onclick = function () { unitTest(id); };
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  /* 2026-12-13: two ways to practice Part ID. #partid = the word-bank quiz (default); #partid/label = label 3 whole pictures in a row. */
  function partIdRound(sub) {
    var lab = sub === 'label';
    page('🔎 Part ID round', lab ? 'Label every part of a whole picture from a word bank, like the last part of the final.' : 'Name the glowing part (or the picture) using the word bank, like the last part of the final.', ['#', 'Home'],
      '<div class="modebar" role="group" aria-label="Choose how to practice"><button class="mode' + (lab ? '' : ' on') + '" type="button" data-h="#partid"' + (lab ? '' : ' aria-pressed="true"') + '>Word-bank quiz (like the test)</button>' +
      '<button class="mode' + (lab ? ' on' : '') + '" type="button" data-h="#partid/label"' + (lab ? ' aria-pressed="true"' : '') + '>🏷️ Label whole pictures</button></div><div class="card" id="qz"></div>');
    app.querySelectorAll('.modebar .mode').forEach(function (b) { b.onclick = function () { var h = b.getAttribute('data-h'); if (location.hash !== h) location.hash = h; }; });
    var box = document.getElementById('qz');
    if (lab) return labelRun(box);
    (function go() {
      var qs = [];
      CC.diagrams.filter(function (d) { return !d.steps && unitOpen(d.unit); }).forEach(function (d) { qs.push(partQ(d, true)); qs.push(partQ(d, true)); });
      for (var k = 0; k < 3; k++) { if (unitOpen('tools')) qs.push(toolQ(true)); if (unitOpen('road')) qs.push(dashQ()); }
      runQuiz(box, shuffle(qs).slice(0, 15), { id: 'partid', back: '#', again: go, byUnit: true });
    })();
  }
  /* 3 random open pictures in a row, each in Label it all mode, then one score. */
  function labelRun(box) {
    var pool = CC.diagrams.filter(function (d) { return !d.steps && unitOpen(d.unit); });
    if (!pool.length) { box.innerHTML = NONE_OPEN + '<div class="actions"><a class="btn ghost" href="#">Done</a></div>'; return; }
    var set = shuffle(pool).slice(0, 3), k = 0, res = [];
    function one() {
      var D0 = set[k];
      labelIt(box, view(D0), D0, { run: { k: k, n: set.length }, nextText: k + 1 < set.length ? 'Next picture →' : 'See my score',
        first: function (r, n) { res[k] = { d: D0, r: r, n: n }; },
        next: function () { k++; if (k < set.length) { one(); window.scrollTo({ top: Math.max(0, box.offsetTop - 80), behavior: 'auto' }); } else done(); } });
    }
    function done() {
      stopTalk();
      var r = 0, n = 0; res.forEach(function (x) { r += x.r; n += x.n; });
      var pct = n ? Math.round(r / n * 100) : 0; setBest('partidlabel', pct);
      var msg = pct === 100 ? 'Perfect!' : pct >= 80 ? 'Great work!' : pct >= 60 ? 'Getting there!' : 'Keep practicing. You’ll get it.';
      var worst = res.slice().sort(function (a, b) { return a.r / a.n - b.r / b.n; })[0];
      box.innerHTML = '<div class="score"><div class="big">' + r + ' / ' + n + '</div><div>' + pct + '% of the tags right on the first check · ' + msg + '</div>' +
        sayBtn('You got ' + r + ' out of ' + n + ' tags right on the first check. ' + msg + ' ' + res.map(function (x) { return x.d.title + ': ' + x.r + ' out of ' + x.n + '.'; }).join(' '), 'Read') + '</div>' +
        '<h3>Your pictures</h3><div class="missed">' + res.map(function (x) {
          return '<div class="lb-sum"><b>' + esc(x.d.title) + '</b><span>' + x.r + ' of ' + x.n + ' right' + (x.r === x.n ? ' ✓' : '') + '</span>' + (x.r < x.n ? '<a class="chipbtn" href="#parts/' + x.d.id + '/label">Label it again</a>' : '') + '</div>';
        }).join('') + '</div>' +
        '<div class="actions"><button class="btn primary" id="lbagain">Do it again</button>' + (worst && worst.r < worst.n ? '<a class="btn" href="#parts/' + worst.d.id + '">Study: ' + esc(worst.d.title) + '</a>' : '') + '<a class="btn ghost" href="#">Done</a></div>';
      if (pct >= 80) confetti();
      document.getElementById('lbagain').onclick = function () { labelRun(box); };
      window.scrollTo({ top: 0, behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    one();
  }

  /* ---------- diagrams ---------- */
  function diagSvg(d, cls) { return '<svg class="dg ' + (d.cls || '') + ' ' + (cls || '') + '" viewBox="' + d.vb + '" role="img" aria-label="' + esc(d.title) + ' diagram">' + d.svg + '</svg>'; }
  var drawMode = false;
  function view(d) { return ((d.photoOnly || !drawMode) && CC.photoDiag && CC.photoDiag(d)) || d; }
  function partQ(d, bank) {
    var p = pick(d.parts), ph = (d.photoOnly || !drawMode) && CC.photoDiag && CC.photoDiag(d);
    if (ph && ph.parts.indexOf(p) >= 0) d = ph;
    var others = shuffle(d.parts.filter(function (x) { return x !== p; })).slice(0, bank ? 5 : 3);
    var ch = shuffle([p].concat(others)).map(function (x) { return { t: x[1], why: x === p ? '' : 'That’s not the glowing part. ' + x[1] + ': ' + x[2], ok: x === p }; });
    var ans = 0; ch.forEach(function (c, k) { if (c.ok) ans = k; });
    return { q: 'What is the glowing part? <span class="small">(' + esc(d.title) + ')</span>', pic: diagSvg(d, 'focus small'), zalt: 'A picture of the ' + d.title.toLowerCase() + '. One part glows yellow.', choices: ch, ans: ans, why: p[1] + ': ' + p[2], unit: d.unit, photo: 1,
      after: function (box) { box.querySelectorAll('.qpic [data-p="' + p[0] + '"]').forEach(function (n) { n.classList.add('hl'); }); } };
  }
  function partsPage(did, startMode) {
    var d = null; CC.diagrams.forEach(function (x) { if (x.id === did) d = x; }); if (!d) return home();
    var u = unit(d.unit), mode = startMode === 'label' && !d.steps ? 'label' : 'explore', D0 = d, hasPh = !!(CC.photos && CC.photos[d.id]) && !d.photoOnly;
    page((d.steps ? '🔌 ' : '🔎 Parts: ') + esc(d.title), '', ['#u/' + u.id, u.name], '<div class="card"><div class="modebar"><button class="mode' + (mode === 'explore' ? ' on' : '') + '" data-m="explore">👆 Explore</button>' + (d.steps ? '<button class="mode" data-m="find">🔌 Connect in order</button>' : '<button class="mode" data-m="name">🏷️ Name it</button><button class="mode" data-m="find">🎯 Find it</button><button class="mode' + (mode === 'label' ? ' on' : '') + '" data-m="label">🏷️ Label it all</button>') + '' +
      (hasPh ? '<span class="viewsw"><button class="vbtn" data-v="photo">📷 Photo</button><button class="vbtn" data-v="draw">✏️ Drawing</button></span>' : '') + '</div><div id="pz"></div></div>');
    var box = document.getElementById('pz');
    app.querySelectorAll('.mode').forEach(function (b) { b.onclick = function () { app.querySelectorAll('.mode').forEach(function (x) { x.classList.toggle('on', x === b); }); mode = b.getAttribute('data-m'); run(); }; });
    app.querySelectorAll('.vbtn').forEach(function (b) { b.onclick = function () { drawMode = b.getAttribute('data-v') === 'draw'; run(); }; });
    function run() {
      stopTalk();
      d = view(D0);
      app.querySelectorAll('.vbtn').forEach(function (b) { b.classList.toggle('on', (b.getAttribute('data-v') === 'draw') === (d === D0)); });
      if (mode === 'explore') {
        box.innerHTML = '<p class="lead">Tap any part (or a name below) to see what it is and what it does.' + (d.all && d.all.parts.length > d.parts.length ? ' <span class="small">Not in this photo: ' + d.all.parts.filter(function (p) { return d.parts.indexOf(p) < 0; }).map(function (p) { return esc(p[1]); }).join(', ') + '. Switch to ✏️ Drawing to see it.</span>' : '') + '</p><div class="dgwrap zhost">' + diagSvg(d, 'tap') + zbtn(d.title, (d.cls === 'ph' ? 'Photo: ' : 'Drawing: ') + d.title + '. Parts: ' + d.parts.map(function (p) { return p[1]; }).join(', ') + '.') + '</div><div id="info" class="info">Tap a part.</div><div class="chips">' + d.parts.map(function (p) { return '<button class="chipbtn" data-p="' + p[0] + '">' + esc(p[1]) + '</button>'; }).join('') + '</div>';
        var svg = box.querySelector('svg');
        function showP(key) {
          var p = d.parts.filter(function (x) { return x[0] === key; })[0]; if (!p) return;
          svg.classList.add('focus'); svg.querySelectorAll('[data-p]').forEach(function (n) { n.classList.toggle('hl', n.getAttribute('data-p') === key); });
          box.querySelectorAll('.chipbtn').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-p') === key); });
          box.querySelector('#info').innerHTML = '<b>' + esc(p[1]) + '</b>: ' + esc(p[2]) + ' ' + sayBtn(p[1] + '. ' + p[2]);
        }
        svg.querySelectorAll('[data-p]').forEach(function (n) { n.addEventListener('click', function () { showP(n.getAttribute('data-p')); }); });
        box.querySelectorAll('.chipbtn').forEach(function (c) { c.onclick = function () { showP(c.getAttribute('data-p')); }; });
      } else if (mode === 'name') {
        (function go() { var qs = []; shuffle(d.parts).forEach(function () { qs.push(partQ(D0, true)); }); runQuiz(box, qs.slice(0, 8), { id: 'parts:' + d.id, again: go }); })();
      } else if (mode === 'label') {
        var nx = nextLabelDiag(D0);
        labelIt(box, d, D0, { nextText: nx ? 'New picture →' : '', next: nx ? function () { location.hash = '#parts/' + nx.id + '/label'; } : null });
      } else {
        findIt();
      }
    }
    function findIt() {
      var order = d.steps ? d.steps.map(function (k) { return d.parts.filter(function (p) { return p[0] === k; })[0]; }) : shuffle(d.parts), i = 0, right = 0, tries = 0;
      function next() {
        if (i >= order.length) { var pct = Math.round(right / order.length * 100); setBest('parts:' + d.id, pct); box.innerHTML = '<div class="score"><div class="big">' + right + ' / ' + order.length + '</div><div>found on the first try</div>' + sayBtn('You found ' + right + ' out of ' + order.length + ' on the first try.', 'Read') + '</div><div class="actions"><button class="btn primary" id="again">Again</button></div>'; if (pct >= 80) confetti(); document.getElementById('again').onclick = findIt; return; }
        var p = order[i]; tries = 0;
        box.innerHTML = '<div class="qtop"><span class="qn">' + (i + 1) + ' of ' + order.length + '</span><span class="qs">' + right + ' first try</span></div><div class="qq">' + (d.steps ? 'Clamp ' + (i + 1) + ': where does it go?' : 'Tap the <b>' + esc(p[1]) + '</b>.') + '</div>' + sayBtn(d.steps ? 'Clamp ' + (i + 1) + '. Where does it go?' : 'Tap the ' + p[1]) + '<div class="dgwrap zhost">' + diagSvg(d, 'tap') + zbtn(d.title, (d.cls === 'ph' ? 'Photo: ' : 'Drawing: ') + d.title + '.') + '</div><div id="fb"></div>';
        var svg = box.querySelector('svg');
        svg.querySelectorAll('[data-p]').forEach(function (n) {
          n.addEventListener('click', function () {
            var k = n.getAttribute('data-p'), fb = box.querySelector('#fb');
            if (svg.classList.contains('done')) return;
            if (k === p[0]) {
              if (!tries) right++;
              svg.classList.add('focus', 'done'); svg.querySelectorAll('[data-p="' + k + '"]').forEach(function (x) { x.classList.add('hl'); });
              fb.innerHTML = '<div class="msg good"><b>✓ Yes, that’s the ' + esc(p[1]) + '.</b> ' + esc(p[2]) + '</div><div class="actions">' + sayBtn('Yes. ' + p[1] + '. ' + p[2], 'Read why') + '<button class="btn primary" id="nx">Next →</button></div>';
              document.getElementById('nx').onclick = function () { i++; next(); };
            } else {
              tries++;
              var wp = d.parts.filter(function (x) { return x[0] === k; })[0];
              fb.innerHTML = '<div class="msg bad"><b>✗ That’s the ' + esc(wp[1]) + '.</b> ' + esc(wp[2]) + (d.steps ? (tries >= 2 ? '<div class="rightans">The answer: <b>' + esc(p[1]) + '</b>. ' + esc(p[2]) + '</div>' : '<div class="rightans">Try again.</div>') : '<div class="rightans">Look for the <b>' + esc(p[1]) + '</b>: ' + esc(p[2]) + '</div>') + '</div>' + sayBtn('That is the ' + wp[1] + '. ' + wp[2] + (d.steps ? (tries >= 2 ? ' The answer is ' + p[1] + '. ' + p[2] : ' Try again.') : ' Look for the ' + p[1] + '. ' + p[2]), 'Read why') +
                (tries >= 2 ? ' <button class="btn" id="show">Show me</button>' : '');
              var s = document.getElementById('show'); if (s) s.onclick = function () { svg.classList.add('focus'); svg.querySelectorAll('[data-p="' + p[0] + '"]').forEach(function (x) { x.classList.add('hl'); }); };
            }
          });
        });
      }
      next();
    }
    run();
  }

  /* ---------- 🏷️ Label it all (2026-12-13) ----------
     Like the Part ID section of the final: a whole picture with a numbered empty tag on every part, and a word bank of every part name
     plus 2 names from other pictures in the same unit. Fill the tags by dragging, or tap a word then a tag (keyboard: Enter on a word,
     then Enter on a tag). Check my labels marks each tag; Try the wrong ones again clears only the wrong ones.
     Tag spots are worked out from the picture itself: the most open point inside each part that no other part covers (labelAnchors).
     A part too small for a tag to sit on gets its tag beside it with a leader line, and tags never overlap (labelLayout).
     Best score (first check) per picture: store['label:<id>']; the 3-picture run in #partid: store.partidlabel. */
  var LB_CSS = '.lb-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(250px,1fr);gap:16px;align-items:start}' +
    '@media (max-width:760px){.lb-grid{grid-template-columns:1fr}}' +
    '.lb-top{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;margin-bottom:8px}.lb-top .lead{margin:0;flex:1 1 300px}' +
    '.lb-prog{font-weight:800;color:var(--mute);font-size:15px}' +
    '.lb-wrap{padding:6px}.lb-stage{position:relative}.lb-stage .dg{max-height:max(260px,min(58vh,calc(100vh - 300px)))}' +
    '.lb-lines{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}' +
    '.lb-pin{position:absolute;padding:0;border:0;background:transparent;display:grid;place-items:center;cursor:pointer;z-index:2;color:#14162b;touch-action:manipulation}' +
    '.lb-pin i{font-style:normal;width:28px;height:28px;box-sizing:border-box;border-radius:50%;display:grid;place-items:center;font:800 15px/1 system-ui,sans-serif;background:#fff;color:#14162b;border:2.5px dashed #14162b;box-shadow:0 0 0 2px rgba(255,255,255,.85),0 2px 6px rgba(0,0,0,.6)}' +
    '.lb-pin.full i{background:var(--yellow);border-style:solid;touch-action:none}.lb-pin.ok i{background:var(--good);border-style:solid}.lb-pin.no i{background:var(--bad);border-style:solid}' +
    '.lb-pin s{position:absolute;left:50%;top:50%;margin:-22px 0 0 6px;width:17px;height:17px;border-radius:50%;text-decoration:none;font:900 11px/17px system-ui,sans-serif;text-align:center;background:#14162b;color:#fff;border:1.5px solid #fff}' +
    '.lb-pin:focus{outline:none}.lb-pin:focus-visible i,.lb-pin.hot i{outline:3px solid var(--yellow);outline-offset:2px}' +
    '.lb-armed .lb-pin:not(.ok) i{box-shadow:0 0 0 2px #fff,0 0 0 6px rgba(166,133,242,.95)}' +
    '.lb-bankhd{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:10px 0 6px}.lb-side .lb-bankhd{margin-top:0}.lb-bankhd b{font-size:17px}.lb-bankhd span{font-size:14px;color:var(--mute)}' +
    '.lb-bank{display:flex;flex-wrap:wrap;gap:8px;padding:10px;border:2px dashed var(--line);border-radius:12px;min-height:64px;box-sizing:border-box}' +
    '.lb-bank.hot{border-color:var(--yellow)}.lb-bank .lb-empty{color:var(--mute);font-size:15px;align-self:center}' +
    '.lb-word{border:2px solid #4b5188;background:var(--card2);color:var(--ink);border-radius:10px;padding:8px 12px;min-height:44px;font:inherit;font-weight:700;font-size:16px;cursor:grab;touch-action:none;text-align:left;line-height:1.25}' +
    '.lb-word:hover{border-color:var(--purple)}.lb-word.sel{background:var(--purple);border-color:#fff;color:#14102b}.lb-word.used{display:none}' +
    '.lb-slots{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:1fr;gap:6px}' +
    '.lb-slots li{display:flex;align-items:center;gap:8px;margin:0}' +
    '.lb-slots .lb-n{flex:none;width:28px;height:28px;border-radius:50%;background:#fff;color:#14162b;display:grid;place-items:center;font-weight:800;font-size:15px}' +
    '.lb-slot{flex:1;min-width:0;min-height:44px;border:2px dashed #5a6094;background:transparent;color:var(--mute);border-radius:10px;padding:6px 10px;font:inherit;font-size:15px;text-align:left;cursor:pointer;line-height:1.25}' +
    '.lb-slot.full{border-style:solid;border-color:var(--yellow);color:var(--ink);font-weight:700;touch-action:none}' +
    '.lb-slot.ok{border-color:var(--good);background:var(--goodbg);color:var(--goodink);cursor:default}.lb-slot.no{border-color:var(--bad);background:var(--badbg);color:var(--badink)}' +
    '.lb-slot.hot,.lb-slot:hover:not(.ok){border-color:var(--yellow)}' +
    '.lb-armed .lb-slot:not(.ok){border-color:var(--purple)}' +
    '.lb-slot:focus-visible,.lb-word:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}' +
    '.lb-status{font-size:15px;color:var(--mute);margin-top:8px;min-height:1.4em}' +
    '.lb-ghost{position:fixed;z-index:9999;pointer-events:none;left:0;top:0;background:var(--purple);color:#14102b;font-weight:800;border-radius:10px;padding:8px 12px;box-shadow:0 6px 18px rgba(0,0,0,.5);white-space:nowrap}' +
    '.lb-res .kmx-row .kmx-res{display:flex;align-items:center;gap:6px}.lb-res .kmx-row .say{margin:0}' +
    '.lb-res .lbr{border-radius:10px;padding:8px 10px;margin-top:6px}.lb-sum{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;padding:8px 10px;border-radius:10px;background:var(--card2);margin:6px 0}.lb-sum span{color:var(--mute)}' +
    '@media (pointer:fine) and (min-width:761px){.lb-slot,.lb-word{min-height:38px;padding-top:5px;padding-bottom:5px}.lb-slots{gap:5px}}' +
    '@media (min-width:480px) and (max-width:760px){.lb-slots{grid-template-columns:1fr 1fr}}' +
    '@media (max-width:760px){.lb-top .lead{font-size:16px;line-height:1.4}.lb-top .say{padding:3px 10px}}' +
    '@media (prefers-reduced-motion:reduce){.lb-res .kmx-row{animation:none;opacity:1}}';
  function labelCss() { if (document.getElementById('lbcss')) return; var st = document.createElement('style'); st.id = 'lbcss'; st.textContent = LB_CSS; document.head.appendChild(st); if (window.KMIST && KMIST.css) KMIST.css(); }
  function nextLabelDiag(D0) {
    var L = CC.diagrams.filter(function (x) { return !x.steps && unitOpen(x.unit); }), i = L.indexOf(D0);
    return L.length > 1 ? L[(i + 1) % L.length] : null;
  }
  /* 2 names from other pictures in the same unit that are not names in this picture (then any other picture) */
  function labelDistractors(D0, n) {
    var mine = {}; D0.parts.forEach(function (p) { mine[p[1].toLowerCase()] = 1; });
    var STOPW = { the: 1, and: 1, for: 1, this: 1, car: 1 };
    function words(t) { return t.toLowerCase().split(/[^a-z]+/).filter(function (w) { return w.length >= 3 && !STOPW[w]; }).map(function (w) { w = w.replace(/s$/, ''); return w === 'radiator' ? 'coolant' : w; }); }
    var mineW = D0.parts.map(function (p) { return words(p[1]); });
    function near(t) {
      var tw = words(t);
      return mineW.some(function (pw) { var same = tw.filter(function (w) { return pw.indexOf(w) >= 0; }); return same.length >= 2 || same.some(function (w) { return w.length >= 4; }); });
    }
    var short = D0.parts.filter(function (p) { return p[1].length <= 4; }).length > D0.parts.length / 2;
    function pool(same) {
      var out = [], seen = {};
      CC.diagrams.forEach(function (x) {
        if (x === D0 || x.steps || (same ? x.unit !== D0.unit : x.unit === D0.unit)) return;
        x.parts.forEach(function (p) { var k = p[1].toLowerCase(); if (mine[k] || seen[k] || near(p[1]) || (!short && p[1].length <= 4)) return; seen[k] = 1; out.push(p[1]); });
      });
      return shuffle(out);
    }
    var a = pool(true); if (a.length < n) a = a.concat(pool(false));
    return a.slice(0, n);
  }
  /* the tag spot for each part, in the picture's own units: { x, y, clr } (clr = how far the spot is from the part's edge) */
  var LB_ANCH = {};
  function labelAnchors(svg, cacheKey) {
    if (LB_ANCH[cacheKey]) return LB_ANCH[cacheKey];
    var rootInv = svg.getScreenCTM().inverse(), groups = [].slice.call(svg.querySelectorAll('[data-p]')), recs = [], out = {};
    function tp(m, x, y) { return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }; }
    groups.forEach(function (g, gi) {
      [].forEach.call(g.querySelectorAll('*'), function (el) {
        if (!(el instanceof SVGGeometryElement) || el.classList.contains('lo')) return;
        var cs = getComputedStyle(el), sw = parseFloat(cs.strokeWidth) || 0, m = rootInv.multiply(el.getScreenCTM()), b = el.getBBox();
        var c = [tp(m, b.x, b.y), tp(m, b.x + b.width, b.y), tp(m, b.x, b.y + b.height), tp(m, b.x + b.width, b.y + b.height)], h = sw / 2 * Math.abs(m.a || 1);
        recs.push({ el: el, key: g.getAttribute('data-p'), gi: gi, hit: el.classList.contains('hit'), m: m, inv: m.inverse(),
          fill: cs.fill !== 'none', stroke: cs.stroke !== 'none' && sw > 0,
          x0: Math.min(c[0].x, c[1].x, c[2].x, c[3].x) - h, x1: Math.max(c[0].x, c[1].x, c[2].x, c[3].x) + h,
          y0: Math.min(c[0].y, c[1].y, c[2].y, c[3].y) - h, y1: Math.max(c[0].y, c[1].y, c[2].y, c[3].y) + h });
      });
    });
    function inR(r, x, y) {
      if (x < r.x0 || x > r.x1 || y < r.y0 || y > r.y1) return false;
      var l = tp(r.inv, x, y);
      try { return (r.fill && r.el.isPointInFill(l)) || (r.stroke && r.el.isPointInStroke(l)); } catch (e) { return false; }
    }
    var keys = {}; recs.forEach(function (r) { keys[r.key] = 1; });
    Object.keys(keys).forEach(function (key) {
      var own = recs.filter(function (r) { return r.key === key; }), g0 = own[0].gi;
      var later = recs.filter(function (r) { return r.key !== key && !r.hit && r.gi > g0; });
      var X0 = Infinity, X1 = -Infinity, Y0 = Infinity, Y1 = -Infinity;
      own.forEach(function (r) { X0 = Math.min(X0, r.x0); X1 = Math.max(X1, r.x1); Y0 = Math.min(Y0, r.y0); Y1 = Math.max(Y1, r.y1); });
      var w = Math.max(X1 - X0, 1e-3), h = Math.max(Y1 - Y0, 1e-3), nx = Math.max(6, Math.min(60, Math.round(Math.sqrt(900 * w / h)))), ny = Math.max(6, Math.min(60, Math.round(900 / nx)));
      var sx = w / nx, sy = h / ny, cand = [], i, j;
      for (i = 0; i <= nx; i++) for (j = 0; j <= ny; j++) cand.push({ x: X0 + i * sx, y: Y0 + j * sy });
      own.forEach(function (r) {      /* thin lines can fall between grid points: add points along each shape */
        var L = 0; try { L = r.el.getTotalLength(); } catch (e) { L = 0; }
        for (var t = 0; L && t < 24; t++) { var q = r.el.getPointAtLength(L * (t + 0.5) / 24), p = tp(r.m, q.x, q.y); cand.push({ x: p.x, y: p.y, s: 1 }); }
      });
      var good = [], bad = [], loose = [];
      cand.forEach(function (p) {
        var inside = own.some(function (r) { return inR(r, p.x, p.y); });
        if (!inside) { if (!p.s) bad.push(p); return; }
        if (later.some(function (r) { return inR(r, p.x, p.y); })) { loose.push(p); if (!p.s) bad.push(p); return; }
        good.push(p);
      });
      if (!good.length) good = loose;
      var best = null;
      good.forEach(function (p) {
        var d = Math.min(p.x - X0 + sx, X1 - p.x + sx, p.y - Y0 + sy, Y1 - p.y + sy);
        for (var k = 0; k < bad.length && d > 0; k++) { var dx = bad[k].x - p.x, dy = bad[k].y - p.y, dd = Math.sqrt(dx * dx + dy * dy); if (dd < d) d = dd; }
        if (!best || d > best.clr) best = { x: p.x, y: p.y, clr: d };
      });
      out[key] = best || { x: (X0 + X1) / 2, y: (Y0 + Y1) / 2, clr: 0 };
    });
    LB_ANCH[cacheKey] = out;
    return out;
  }
  /* where each tag goes, in pixels inside the stage. tags: [{ ax, ay, clr }] (anchor in px, clr in px). Returns [{ x, y, off }] */
  function labelLayout(tags, W, H, S) {
    var R = 14, pad = S / 2, pins = [], n = tags.length;
    function inB(x, y) { return x >= pad && x <= W - pad && y >= pad && y <= H - pad; }
    function ok(x, y, i, onOwn) {
      if (!inB(x, y)) return false;
      for (var k = 0; k < pins.length; k++) { if (!pins[k]) continue; var dx = pins[k].x - x, dy = pins[k].y - y; if (dx * dx + dy * dy < S * S) return false; }
      for (var j = 0; j < n; j++) { if (j === i && onOwn) continue; var ex = tags[j].ax - x, ey = tags[j].ay - y; if (ex * ex + ey * ey < (R + 8) * (R + 8)) return false; }
      return true;
    }
    var order = tags.map(function (t, i) { return i; }).sort(function (a, b) { return tags[b].clr - tags[a].clr; });
    var off = [];
    order.forEach(function (i) {      /* roomy parts keep their tag on the part */
      var t = tags[i];
      if (t.clr >= R * 1.5 && ok(t.ax, t.ay, i, true)) pins[i] = { x: t.ax, y: t.ay, off: false }; else off.push(i);
    });
    off.sort(function (a, b) { return tags[a].ay - tags[b].ay || tags[a].ax - tags[b].ax; });
    off.forEach(function (i) {        /* the rest go beside their part, pointing away from crowded spots */
      var t = tags[i], cx = 0, cy = 0, cn = 0;
      tags.forEach(function (o, j) { if (j === i) return; var dx = o.ax - t.ax, dy = o.ay - t.ay; if (dx * dx + dy * dy < 9 * S * S) { cx += o.ax; cy += o.ay; cn++; } });
      var px = cn ? t.ax - cx / cn : t.ax - W / 2, py = cn ? t.ay - cy / cn : t.ay - H / 2, pa = Math.atan2(py, px);
      if (!px && !py) pa = -Math.PI / 2;
      var angs = []; for (var a = 0; a < 24; a++) angs.push(a * Math.PI / 12);
      angs.sort(function (a1, a2) { function df(a) { var d = Math.abs(a - pa) % (2 * Math.PI); return d > Math.PI ? 2 * Math.PI - d : d; } return df(a1) - df(a2); });
      var got = null, r0 = Math.max(R + 12, S * 0.85);
      for (var r = r0; r <= Math.max(W, H) && !got; r += S / 3) {
        for (var k = 0; k < angs.length; k++) { var x = t.ax + r * Math.cos(angs[k]), y = t.ay + r * Math.sin(angs[k]); if (ok(x, y, i, false)) { got = { x: x, y: y, off: true }; break; } }
      }
      if (!got) {           /* no free spot (very small picture): the least crowded spot inside the picture */
        var bestD = -1;
        for (var gx = pad; gx <= W - pad; gx += S / 4) for (var gy = pad; gy <= H - pad; gy += S / 4) {
          var md = Infinity; pins.forEach(function (p) { if (p) { var dx = p.x - gx, dy = p.y - gy; md = Math.min(md, dx * dx + dy * dy); } });
          if (md > bestD) { bestD = md; got = { x: gx, y: gy, off: true }; }
        }
        got = got || { x: t.ax, y: t.ay, off: false };
      }
      pins[i] = got;
    });
    /* untangle: swap two moved tags when their leader lines cross */
    function cross(a, b, c, d) {
      function o(p, q, r) { return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); }
      return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
    }
    for (var pass = 0; pass < 4; pass++) {
      var changed = false;
      for (var a1 = 0; a1 < n; a1++) for (var b1 = a1 + 1; b1 < n; b1++) {
        var p = pins[a1], q = pins[b1]; if (!p.off || !q.off) continue;
        if (cross({ x: tags[a1].ax, y: tags[a1].ay }, p, { x: tags[b1].ax, y: tags[b1].ay }, q)) { pins[a1] = q; pins[b1] = p; changed = true; }
      }
      if (!changed) break;
    }
    return pins;
  }
  /* box: where it goes; d: the picture to show (view(D0)); D0: the diagram; opt: { run: {k, n}, next(), nextText, first(right, total) } */
  function labelIt(box, d, D0, opt) {
    labelCss();
    opt = opt || {};
    var parts = d.parts.slice(), words = shuffle(parts.map(function (p) { return p[1]; }).concat(labelDistractors(D0, 2)));
    var N = parts.length, slots = [], lock = [], checked = false, firstScore = null, sel = null, kbd = false;
    var intro = 'Name every numbered tag. Drag a word from the word bank onto its tag. Or tap a word, then tap a tag. With a keyboard: press Enter on a word, then Enter on a tag. Two words in the bank are extras that do not belong. When you are done, choose Check my labels.';
    box.innerHTML = '<div class="lb">' +
      '<div class="lb-top"><p class="lead">Put the right name on every numbered tag. <span class="small">Drag a word onto a tag, or tap a word and then a tag. 2 words are extras.</span></p>' + sayBtn(intro, 'Read Aloud') +
      (opt.run ? '<span class="lb-prog">Picture ' + (opt.run.k + 1) + ' of ' + opt.run.n + ': ' + esc(d.title) + '</span>' : '') + '</div>' +
      '<div class="lb-grid"><div class="lb-pic"><div class="dgwrap lb-wrap"><div class="lb-stage">' + diagSvg(d, '') + '<svg class="lb-lines" aria-hidden="true"></svg></div></div>' +
      '<div class="lb-bankhd"><b id="lbbankh">Word bank</b><span>' + words.length + ' words for ' + N + ' tags</span></div>' +
      '<div class="lb-bank" role="group" aria-labelledby="lbbankh"></div></div>' +
      '<div class="lb-side"><div class="lb-bankhd"><b id="lbtagh">Your tags</b></div><ol class="lb-slots" aria-labelledby="lbtagh"></ol>' +
      '<div class="actions"><button class="btn primary" type="button" id="lbchk">Check my labels</button></div>' +
      '<div class="lb-status" aria-live="polite"></div></div></div>' +
      '<div class="lb-res"></div></div>';
    var root = box.querySelector('.lb'), stage = box.querySelector('.lb-stage'), svg = stage.querySelector('svg.dg'), lines = stage.querySelector('.lb-lines');
    var bankEl = box.querySelector('.lb-bank'), slotsEl = box.querySelector('.lb-slots'), status = box.querySelector('.lb-status'), resEl = box.querySelector('.lb-res'), chk = box.querySelector('#lbchk');
    var anch = labelAnchors(svg, d.id + (d.cls === 'ph' ? ':ph' : ':dr'));
    var vb = d.vb.split(/\s+/).map(Number);
    /* number the tags in reading order: top to bottom in bands, then left to right */
    var order = parts.map(function (p, i) { return i; }).sort(function (a, b) {
      var A = anch[parts[a][0]] || { x: 0, y: 0 }, B = anch[parts[b][0]] || { x: 0, y: 0 }, band = vb[3] / 6;
      return Math.floor((A.y - vb[1]) / band) - Math.floor((B.y - vb[1]) / band) || A.x - B.x;
    });
    parts = order.map(function (i) { return parts[i]; });
    parts.forEach(function () { slots.push(null); lock.push(false); });
    bankEl.innerHTML = words.map(function (w, k) { return '<button type="button" class="lb-word" data-w="' + k + '">' + esc(w) + '</button>'; }).join('') + '<span class="lb-empty" hidden>Every word is used.</span>';
    slotsEl.innerHTML = parts.map(function (p, i) { return '<li><span class="lb-n" aria-hidden="true">' + (i + 1) + '</span><button type="button" class="lb-slot" data-i="' + i + '"></button></li>'; }).join('');
    stage.insertAdjacentHTML('beforeend', parts.map(function (p, i) { return '<button type="button" class="lb-pin" data-i="' + i + '" tabindex="-1"><i>' + (i + 1) + '</i></button>'; }).join(''));
    var pins = [].slice.call(stage.querySelectorAll('.lb-pin')), slotBtns = [].slice.call(slotsEl.querySelectorAll('.lb-slot')), wordBtns = [].slice.call(bankEl.querySelectorAll('.lb-word'));

    function layout() {
      if (!document.body.contains(stage)) { window.removeEventListener('resize', onResize); return; }
      var sr = stage.getBoundingClientRect(), m = svg.getScreenCTM(); if (!m || !sr.width) return;
      var W = sr.width, H = sr.height, coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches, S = W < 560 || coarse ? 44 : 36;
      var tags = parts.map(function (p) {
        var a = anch[p[0]] || { x: vb[0] + vb[2] / 2, y: vb[1] + vb[3] / 2, clr: 0 };
        return { ax: m.a * a.x + m.c * a.y + m.e - sr.left, ay: m.b * a.x + m.d * a.y + m.f - sr.top, clr: a.clr * Math.abs(m.a) };
      });
      var P = labelLayout(tags, W, H, S), L = '';
      lines.setAttribute('width', W); lines.setAttribute('height', H); lines.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      P.forEach(function (p, i) {
        pins[i].style.left = (p.x - S / 2) + 'px'; pins[i].style.top = (p.y - S / 2) + 'px'; pins[i].style.width = pins[i].style.height = S + 'px';
        if (p.off) {
          var t = tags[i];
          L += '<line x1="' + t.ax.toFixed(1) + '" y1="' + t.ay.toFixed(1) + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="#14162b" stroke-width="4.5" stroke-linecap="round"/>' +
            '<line x1="' + t.ax.toFixed(1) + '" y1="' + t.ay.toFixed(1) + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' +
            '<circle data-i="' + i + '" cx="' + t.ax.toFixed(1) + '" cy="' + t.ay.toFixed(1) + '" r="4.5" fill="#fff" stroke="#14162b" stroke-width="2"/>';
        }
      });
      lines.innerHTML = L;
    }
    var rsT = 0;
    function onResize() { clearTimeout(rsT); rsT = setTimeout(layout, 120); }
    window.addEventListener('resize', onResize);
    layout();

    function partOf(i) { return parts[i]; }
    function hot(i, on) {
      svg.classList.toggle('focus', !!on);
      svg.querySelectorAll('[data-p]').forEach(function (n) { n.classList.toggle('hl', !!on && n.getAttribute('data-p') === partOf(i)[0]); });
      pins[i].classList.toggle('hot', !!on); slotBtns[i].classList.toggle('hot', !!on);
    }
    function slotLabel(i) {
      var w = slots[i], st = checked && w !== null || lock[i] ? (slots[i] === parts[i][1] ? ' ✓ right' : ' ✗ wrong') : '';
      return 'Tag ' + (i + 1) + ': ' + (w === null ? 'empty' : w) + st;
    }
    function paint() {
      var used = {};
      slots.forEach(function (w, i) {
        var ok = w !== null && w === parts[i][1], mark = lock[i] || checked;
        if (w !== null) used[w] = 1;
        var cls = (w !== null ? ' full' : '') + (mark && (w !== null || checked) ? (ok ? ' ok' : ' no') : '');
        slotBtns[i].className = 'lb-slot' + cls;
        slotBtns[i].innerHTML = w === null ? (checked ? '✗ Left empty' : (sel !== null ? 'Put “' + esc(words[sel]) + '” here' : 'Drop a word here')) : (mark ? (ok ? '✓ ' : '✗ ') : '') + esc(w);
        slotBtns[i].setAttribute('aria-label', slotLabel(i));
        slotBtns[i].disabled = !!lock[i] && ok;
        pins[i].className = 'lb-pin' + cls;
        pins[i].innerHTML = '<i>' + (i + 1) + '</i>' + (mark && (w !== null || checked) ? '<s aria-hidden="true">' + (ok ? '✓' : '✗') + '</s>' : '');
        pins[i].setAttribute('aria-label', slotLabel(i));
        pins[i].title = w === null ? 'Tag ' + (i + 1) : w;
      });
      wordBtns.forEach(function (b) { var k = +b.getAttribute('data-w'); b.classList.toggle('used', !!used[words[k]]); b.classList.toggle('sel', sel === k); b.setAttribute('aria-pressed', sel === k ? 'true' : 'false'); });
      bankEl.querySelector('.lb-empty').hidden = wordBtns.some(function (b) { return !b.classList.contains('used'); });
      root.classList.toggle('lb-armed', sel !== null);
      var filled = slots.filter(function (w) { return w !== null; }).length;
      if (!checked) status.textContent = filled + ' of ' + N + ' tags filled.' + (sel !== null ? ' “' + words[sel] + '” is picked up. Choose a tag.' : '');
      chk.disabled = checked || !filled;
    }
    function nextFocus() {
      var w = wordBtns.filter(function (b) { return !b.classList.contains('used'); })[0];
      (w || chk).focus();
    }
    function place(k, i, from) {
      var w = words[k];
      if (lock[i] && slots[i] === parts[i][1]) return;
      var old = slots[i];
      slots.forEach(function (x, j) { if (x === w) slots[j] = null; });
      slots[i] = w;
      if (old !== null && old !== w && from !== undefined && from !== null && from !== i && slots[from] === null) slots[from] = old;   /* dragged from another tag: swap */
      sel = null;
      if (checked) unCheck();
      paint();
      status.textContent = '“' + w + '” is on tag ' + (i + 1) + '. ' + slots.filter(function (x) { return x !== null; }).length + ' of ' + N + ' tags filled.';
    }
    function unCheck() { checked = false; resEl.innerHTML = ''; }
    function toBank(i) { if (lock[i] && slots[i] === parts[i][1]) return; slots[i] = null; if (checked) unCheck(); paint(); }
    function wordIdx(w) { for (var k = 0; k < words.length; k++) if (words[k] === w) return k; return -1; }
    function clickWord(k, isKbd) {
      sel = sel === k ? null : k; paint();
      if (sel !== null && isKbd) { var e = slotBtns.filter(function (b, i) { return slots[i] === null; })[0] || slotBtns.filter(function (b) { return !b.disabled; })[0]; if (e) e.focus(); }
    }
    function clickTag(i, isKbd) {
      if (lock[i] && slots[i] === parts[i][1]) return;
      if (sel !== null) { place(sel, i); if (isKbd) nextFocus(); return; }
      if (slots[i] !== null) {     /* nothing picked up: pick this tag's word back up so it can move */
        var k = wordIdx(slots[i]); slots[i] = null; sel = k; if (checked) unCheck(); paint();
        status.textContent = '“' + words[k] + '” is picked up. Choose a tag, or choose it again in the word bank to put it back.';
        if (isKbd) { var e = slotBtns.filter(function (b, j) { return slots[j] === null && j !== i; })[0]; if (e) e.focus(); }
      } else {
        status.textContent = 'Pick a word in the word bank first, then choose tag ' + (i + 1) + '.';
      }
    }
    /* pointer drag (mouse, touch, pen): a short press without moving is a tap (the click handlers) */
    var drag = null, eatClick = false;
    function targetAt(x, y) {
      var el = document.elementFromPoint(x, y); if (!el) return null;
      var t = el.closest('.lb-pin,.lb-slot'); if (t && root.contains(t)) return { i: +t.getAttribute('data-i') };
      var b = el.closest('.lb-bank'); if (b && root.contains(b)) return { bank: true };
      return null;
    }
    function clearHot() { pins.forEach(function (p, i) { if (p.classList.contains('hot')) hot(i, false); }); bankEl.classList.remove('hot'); }
    function down(e, k, from) {
      if (e.button && e.button !== 0) return;
      drag = { k: k, from: from, x: e.clientX, y: e.clientY, on: false, id: e.pointerId, src: e.currentTarget };
    }
    root.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.on) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8) return;
        drag.on = true; try { drag.src.setPointerCapture(e.pointerId); } catch (er) {}
        drag.g = document.createElement('div'); drag.g.className = 'lb-ghost'; drag.g.textContent = words[drag.k]; document.body.appendChild(drag.g);
        sel = null; paint();
      }
      e.preventDefault();
      drag.g.style.transform = 'translate(' + (e.clientX + 10) + 'px,' + (e.clientY - 22) + 'px)';
      clearHot();
      var t = targetAt(e.clientX, e.clientY);
      if (t && t.bank && drag.from !== null) bankEl.classList.add('hot'); else if (t && t.i !== undefined && !(lock[t.i] && slots[t.i] === parts[t.i][1])) hot(t.i, true);
    });
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dg = drag; drag = null;
      if (!dg.on) return;
      eatClick = true; setTimeout(function () { eatClick = false; }, 0);
      if (dg.g) dg.g.remove(); clearHot();
      if (e.type === 'pointercancel') return;
      var t = targetAt(e.clientX, e.clientY);
      if (t && t.i !== undefined) place(dg.k, t.i, dg.from);
      else if (t && t.bank && dg.from !== null) { toBank(dg.from); status.textContent = '“' + words[dg.k] + '” is back in the word bank.'; }
      else paint();
    }
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    wordBtns.forEach(function (b) {
      var k = +b.getAttribute('data-w');
      b.addEventListener('pointerdown', function (e) { down(e, k, null); });
      b.addEventListener('click', function (e) { if (eatClick) return; clickWord(k, e.detail === 0); });
    });
    function wireTag(b) {
      var i = +b.getAttribute('data-i');
      b.addEventListener('pointerdown', function (e) { if (slots[i] !== null && !(lock[i] && slots[i] === parts[i][1])) down(e, wordIdx(slots[i]), i); });
      b.addEventListener('click', function (e) { if (eatClick) return; clickTag(i, e.detail === 0); });
      b.addEventListener('mouseenter', function () { if (!drag) hot(i, true); });
      b.addEventListener('mouseleave', function () { if (!drag) hot(i, false); });
      b.addEventListener('focus', function () { hot(i, true); });
      b.addEventListener('blur', function () { hot(i, false); });
    }
    pins.forEach(wireTag); slotBtns.forEach(wireTag);

    chk.onclick = function () {
      stopTalk();
      checked = true;
      var right = 0, rows = [], okRows = [], kmx = !!window.KMIST, n = 0;
      parts.forEach(function (p, i) {
        var w = slots[i], ok = w === p[1];
        if (ok) { right++; lock[i] = true; }
        var talk, html;
        if (ok) {
          talk = 'Tag ' + (i + 1) + '. Right: ' + p[1] + '. ' + p[2];
          html = '<b><span class="kmx-tag">Tag ' + (i + 1) + '</span>' + esc(p[1]) + '</b><span class="kmx-math">' + esc(p[2]) + '</span><span class="kmx-res">✓ Right ' + sayBtn(talk) + '</span>';
        } else {
          talk = 'Tag ' + (i + 1) + '. ' + (w === null ? 'You left this tag empty.' : 'You put ' + w + ' here.') + ' This is ' + p[1] + '. ' + p[2];
          html = '<b><span class="kmx-tag">Tag ' + (i + 1) + '</span>' + (w === null ? 'Left empty' : esc(w)) + '</b><span class="kmx-math">' + (w === null ? 'You left this tag empty.' : 'You put <b>' + esc(w) + '</b> here.') + ' This is <b>' + esc(p[1]) + '</b>: ' + esc(p[2]) + '</span><span class="kmx-res">✗ ' + sayBtn(talk) + '</span>';
        }
        var row = kmx ? '<div class="kmx-row ' + (ok ? 'ok' : 'no') + '" style="animation-delay:' + (0.05 + (n++) * 0.08).toFixed(2) + 's">' + html + '</div>' :
          '<div class="lbr msg ' + (ok ? 'good' : 'bad') + '">' + html + '</div>';
        (ok ? okRows : rows).push(row);
      });
      var pct = Math.round(right / N * 100), first = firstScore === null;
      if (first) { firstScore = right; setBest('label:' + D0.id, pct); if (opt.first) opt.first(right, N); }
      var allOk = right === N, msg = allOk ? (first ? 'Every tag is right!' : 'Now every tag is right!') : right + ' of ' + N + ' tags are right.';
      var sub = first ? '' : ' First check: ' + firstScore + ' of ' + N + '.';
      var talkAll = msg + sub + (allOk ? '' : ' ' + (N - right) + ' to fix. Pink tags are wrong; green tags are right.');
      resEl.innerHTML = '<div class="' + (kmx ? 'kmx' : 'card inner') + '" role="region" aria-label="Your labels, checked">' +
        '<h4 style="margin:0 0 4px;font-size:19px">' + (allOk ? '✓ ' : '') + esc(msg) + '</h4><p class="kmx-sub" style="margin:0 0 6px">' + (allOk ? 'Green ✓ tags are right.' : 'Green ✓ tags are right. Pink ✗ tags need fixing.') + esc(sub) + ' ' + sayBtn(talkAll, 'Read Aloud') + '</p>' +
        rows.join('') + okRows.join('') + '</div>' +
        '<div class="actions">' + (allOk ? '' : '<button class="btn primary" type="button" id="lbredo">Try the wrong ones again</button>') +
        (opt.next ? '<button class="btn' + (allOk ? ' primary' : '') + '" type="button" id="lbnext">' + esc(opt.nextText || 'Next →') + '</button>' : '') + '</div>';
      paint();
      status.textContent = msg + sub;
      linkTerms(resEl.querySelector('.kmx,.card'));
      if (allOk && first && pct >= 80) confetti();
      var rd = document.getElementById('lbredo'), nx = document.getElementById('lbnext');
      if (rd) rd.onclick = function () {
        stopTalk();
        slots.forEach(function (w, i) { if (w !== parts[i][1]) slots[i] = null; });
        unCheck(); paint();
        status.textContent = 'The wrong tags are empty again. ' + slots.filter(function (x) { return x === null; }).length + ' to fill.';
        var w0 = wordBtns.filter(function (b) { return !b.classList.contains('used'); })[0]; if (w0) w0.focus({ preventScroll: true });
        root.scrollIntoView({ behavior: 'auto', block: 'start' });
      };
      if (nx) nx.onclick = function () { stopTalk(); opt.next(); };
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      resEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      (rd || nx || chk).focus({ preventScroll: true });
    };
    paint();
  }

  /* ---------- tools + dash pictures ---------- */
  function toolQ(bank) {
    var t = pick(CC.tools), others = shuffle(CC.tools.filter(function (x) { return x !== t; })).slice(0, bank ? 5 : 3);
    var ch = shuffle([t].concat(others)).map(function (x) { return { t: x[1], why: x === t ? '' : 'A ' + x[1].toLowerCase() + ' is different: ' + x[2], ok: x === t }; });
    var ans = 0; ch.forEach(function (c, k) { if (c.ok) ans = k; });
    return { q: 'What tool is this?', pic: CC.toolPic(t, 240), zalt: 'A picture of a tool.', choices: ch, ans: ans, why: t[1] + ': ' + t[2], unit: 'tools', photo: 1 };
  }
  function dashQ() {
    var d = pick(CC.dash), others = shuffle(CC.dash.filter(function (x) { return x !== d; })).slice(0, 3);
    var ch = shuffle([d].concat(others)).map(function (x) { return { t: x[1], why: x === d ? '' : 'The ' + x[1].toLowerCase() + ' light looks different. It means: ' + x[3], ok: x === d }; });
    var ans = 0; ch.forEach(function (c, k) { if (c.ok) ans = k; });
    var col = d[2] === '#ff4b4b' ? 'Red' : d[2] === '#ffb21a' ? 'Yellow' : d[2] === '#4a9bff' ? 'Blue' : 'Green';
    return { q: 'What does this dashboard light mean?', pic: '<div class="dashbox">' + CC.dashSvg(d, 130) + '</div>', zalt: 'A dashboard light.', choices: ch, ans: ans, why: d[1] + ' (' + col + '): ' + d[3], unit: 'road', photo: 1, topic: 'name:dash:' + d[0] };
  }
  function toolsPage() {
    var mode = 'quiz';
    page('🔧 Tool ID', 'Like the Tools test: look at the picture and pick its name from the word bank.', ['#u/tools', 'Tools'], '<div class="card"><div class="modebar"><button class="mode on" data-m="quiz">🏷️ Name it</button><button class="mode" data-m="see">👀 See them all</button></div><div id="tz"></div></div>');
    var box = document.getElementById('tz');
    app.querySelectorAll('.mode').forEach(function (b) { b.onclick = function () { app.querySelectorAll('.mode').forEach(function (x) { x.classList.toggle('on', x === b); }); mode = b.getAttribute('data-m'); run(); }; });
    function run() {
      stopTalk();
      if (mode === 'see') box.innerHTML = '<div class="tgrid">' + CC.tools.map(function (t) { return '<div class="tcell">' + zoomPic(CC.toolPic(t, 180), t[1], t[1] + '. ' + t[2], 'zlight') + '<b>' + esc(t[1]) + '</b><span>' + esc(t[2]) + '</span>' + sayBtn(t[1] + '. ' + t[2]) + '</div>'; }).join('') + '</div>';
      else (function go() { var qs = shuffle(CC.tools).slice(0, 12).map(function (t) { var q = toolQ(true); return q; }); runQuiz(box, qs, { id: 'tools', again: go }); })();
    }
    run();
  }
  function dashPage() {
    var mode = 'see';
    page('🚨 Dashboard lights', 'Red = stop soon and safely. Yellow = check soon. Green or blue = just information.', ['#u/road', 'Roadside Safety'], '<div class="card"><div class="modebar"><button class="mode on" data-m="see">👀 Learn them</button><button class="mode" data-m="quiz">✅ Quiz me</button></div><div id="dz"></div></div>');
    var box = document.getElementById('dz');
    app.querySelectorAll('.mode').forEach(function (b) { b.onclick = function () { app.querySelectorAll('.mode').forEach(function (x) { x.classList.toggle('on', x === b); }); mode = b.getAttribute('data-m'); run(); }; });
    function run() {
      stopTalk();
      if (mode === 'see') box.innerHTML = sayBtn('Dashboard light colors. Red means stop soon and safely. Yellow means check soon. Green or blue is just information.', 'Read the colors') + '<div class="tgrid">' + CC.dash.map(function (d) { return '<div class="tcell dark">' + zoomPic(CC.dashSvg(d, 110), d[1] + ' light', d[1] + ' light. ' + d[3], 'zdark') + '<b>' + esc(d[1]) + '</b><span>' + esc(d[3]) + '</span>' + sayBtn(d[1] + ' light. ' + d[3]) + '</div>'; }).join('') + '</div>';
      else (function go() { var qs = []; for (var k = 0; k < 10; k++) qs.push(dashQ()); runQuiz(box, qs, { id: 'dash', again: go }); })();
    }
    run();
  }


  /* ---------- the workbench: click a tool, it lifts off the bench into the foreground ---------- */
  function benchPage() {
    var mode = 'explore';
    page('🧰 Workbench', 'Click a tool to pick it up and learn about it. Click “Put it back” (or anywhere outside) to set it down.', ['#u/tools', 'Tools'],
      '<div class="modebar"><button class="mode on" data-m="explore">👆 Pick up tools</button><button class="mode" data-m="find">🎯 Find the tool</button><span class="benchmsg" id="bmsg"></span></div><div class="bench" id="bench"></div>');
    var bench = document.getElementById('bench'), msg = document.getElementById('bmsg');
    var tools = shuffle(CC.tools), lifted = null, round = null;
    bench.innerHTML = tools.map(function (t) {
      var info = CC.toolInfo[t[0]] || ['', '', 1], w = Math.round(150 * info[2]);
      return '<button class="btool" data-k="' + t[0] + '" style="--w:' + w + 'px;--r:' + (Math.random() * 14 - 7).toFixed(1) + 'deg" aria-label="' + esc(t[1]) + '">' + CC.toolPic(t, w) + '</button>';
    }).join('');
    app.querySelectorAll('.mode').forEach(function (b) { b.onclick = function () { app.querySelectorAll('.mode').forEach(function (x) { x.classList.toggle('on', x === b); }); mode = b.getAttribute('data-m'); putBack(true); if (mode === 'find') startFind(); else { round = null; msg.innerHTML = ''; } }; });
    bench.querySelectorAll('.btool').forEach(function (b) { b.onclick = function () { if (!lifted) lift(b); }; });
    function tool(k) { return CC.tools.filter(function (t) { return t[0] === k; })[0]; }
    function lift(b) {
      stopTalk();
      var t = tool(b.getAttribute('data-k')), info = CC.toolInfo[t[0]] || ['', '', 1];
      var r = b.querySelector('svg,img').getBoundingClientRect();
      var ov = el('<div class="liftov"><div class="liftback"></div><div class="lifter"><div class="liftin">' + CC.toolPic(t, Math.round(r.width)) + '</div></div><div class="liftcard"></div></div>');
      document.body.appendChild(ov);
      var lf = ov.querySelector('.lifter');
      lf.style.left = r.left + 'px'; lf.style.top = r.top + 'px'; lf.style.width = r.width + 'px'; lf.style.height = r.height + 'px';
      lf.style.transform = 'rotate(' + getComputedStyle(b).getPropertyValue('--r') + ')';
      b.classList.add('gone');
      var W = Math.min(window.innerWidth * 0.78, 460), s = W / r.width;
      if (r.height * s > window.innerHeight * 0.34) s = window.innerHeight * 0.34 / r.height;
      var cx = window.innerWidth / 2, cy = Math.max(r.height * s / 2 + 20, window.innerHeight * 0.24);
      var dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
      var card = ov.querySelector('.liftcard'), verdict = '';
      if (round) {
        var want = tool(round.want);
        if (t[0] === round.want) { round.right += round.miss ? 0 : 1; verdict = '<div class="msg good"><b>✓ Yes! That’s the ' + esc(t[1]) + '.</b></div>'; round.done = true; }
        else { round.miss = true; verdict = '<div class="msg bad"><b>✗ That’s the ' + esc(t[1]) + ', not the ' + esc(want[1]) + '.</b><div class="rightans">Look for the <b>' + esc(want[1]) + '</b>: ' + esc(want[2]) + '</div></div>'; }
      }
      var talk = (round ? (round.done ? 'Yes! ' : 'That is the ' + t[1] + ', not the ' + tool(round.want)[1] + '. Look for the ' + tool(round.want)[1] + ': ' + tool(round.want)[2] + ' ') : '') + t[1] + '. ' + t[2] + ' Use it for: ' + info[0] + ' Tip: ' + info[1];
      card.innerHTML = verdict + '<h3>' + esc(t[1]) + '</h3><p>' + esc(t[2]) + '</p><p><b>Use it for:</b> ' + esc(info[0]) + '</p><p class="tip"><b>💡 Tip:</b> ' + esc(info[1]) + '</p>' +
        '<div class="actions">' + sayBtn(talk, 'Read aloud') + '<button type="button" class="btn" id="benchzoom">🔍 Enlarge</button><button class="btn primary" id="putback">' + (round && round.done ? 'Next tool →' : 'Put it back') + '</button></div>';
      lifted = { ov: ov, lf: lf, b: b, rot: lf.style.transform };
      // 2026-12-10: leaving the page (any link, Back, or the menu) takes the lifted tool's pop-up away with it
      var onNav = function () { window.removeEventListener('hashchange', onNav); if (lifted && lifted.ov === ov) { stopTalk(); lifted = null; } ov.remove(); };
      window.addEventListener('hashchange', onNav);
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        ov.classList.add('up');
        lf.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ') rotate(0deg)';
      }); });
      ov.querySelector('.liftback').onclick = function () { putBack(); };
      ov.querySelector('#putback').onclick = function () { putBack(); };
      ov.querySelector('#benchzoom').onclick = function () { var big = el('<div>' + CC.toolPic(t, 600) + '</div>').firstElementChild, liftin = ov.querySelector('.liftin'); openZoom(liftin.firstElementChild || big, t[1], t[1] + '. ' + t[2], this); };
      ov.querySelector('#putback').focus({ preventScroll: true });
    }
    function putBack(now) {
      if (!lifted) return;
      stopTalk();
      var L = lifted; lifted = null;
      L.ov.classList.remove('up'); L.lf.style.transform = L.rot;
      setTimeout(function () { L.ov.remove(); L.b.classList.remove('gone'); if (round && round.done) nextFind(); }, now ? 0 : 480);
    }
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') putBack(); if (!document.getElementById('bench')) document.removeEventListener('keydown', esc); });
    function startFind() { round = { order: shuffle(CC.tools).slice(0, 10).map(function (t) { return t[0]; }), i: -1, right: 0 }; nextFind(); }
    function nextFind() {
      round.i++; round.done = false; round.miss = false;
      if (round.i >= round.order.length) {
        msg.innerHTML = '<b>' + round.right + ' / ' + round.order.length + '</b> on the first try! ' + sayBtn('You found ' + round.right + ' out of ' + round.order.length + ' on the first try.') + ' <button class="btn" id="fagain">Again</button>';
        setBest('bench', Math.round(round.right / round.order.length * 100)); if (round.right >= 8) confetti();
        document.getElementById('fagain').onclick = startFind; round = null; return;
      }
      round.want = round.order[round.i];
      var w = tool(round.want);
      msg.innerHTML = '<span class="qn">' + (round.i + 1) + ' of ' + round.order.length + '</span> Pick up the <b>' + esc(w[1]) + '</b>. ' + sayBtn('Pick up the ' + w[1]);
    }
  }

  /* ---------- VIN ---------- */
  var VALID = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789', YEARS = 'ABCDEFGHJKLMNPRSTVWXY123456789';
  var WMI = [['1FA', 'the United States', 'Ford'], ['1G1', 'the United States', 'Chevrolet'], ['1HG', 'the United States', 'Honda'], ['4T1', 'the United States', 'Toyota'], ['5YJ', 'the United States', 'Tesla'], ['1C4', 'the United States', 'Jeep/Chrysler'],
    ['2T1', 'Canada', 'Toyota'], ['2HG', 'Canada', 'Honda'], ['3VW', 'Mexico', 'Volkswagen'], ['3FA', 'Mexico', 'Ford'], ['JTD', 'Japan', 'Toyota'], ['JHM', 'Japan', 'Honda'], ['JN1', 'Japan', 'Nissan'],
    ['KMH', 'South Korea', 'Hyundai'], ['KNA', 'South Korea', 'Kia'], ['WBA', 'Germany', 'BMW'], ['WVW', 'Germany', 'Volkswagen'], ['SAJ', 'the United Kingdom', 'Jaguar']];
  var COUNTRY1 = { '1': 'the United States', '4': 'the United States', '5': 'the United States', '2': 'Canada', '3': 'Mexico', 'J': 'Japan', 'K': 'South Korea', 'W': 'Germany', 'S': 'the United Kingdom' };
  function yearCode(y) { return YEARS[(y - 1980) % 30]; }
  function checkDigit(v) {
    var tr = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
    var w = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2], s = 0;
    for (var i = 0; i < 17; i++) { var c = v[i]; s += (/\d/.test(c) ? +c : tr[c]) * w[i]; }
    var r = s % 11; return r === 10 ? 'X' : String(r);
  }
  function makeVin() {
    var m = pick(WMI), y = rnd(2001, 2030), s = m[0];
    for (var i = 0; i < 5; i++) s += pick('ABCDEFGHJKLMNPRSTUVWXYZ123456789');
    s += '0' + yearCode(y) + pick('ABCDEFGHJKLMNPRSTUVWXYZ0123456789');
    for (var j = 0; j < 6; j++) s += rnd(0, 9);
    s = s.slice(0, 8) + checkDigit(s) + s.slice(9);
    return { vin: s, maker: m, year: y };
  }
  var VINPOS = [
    [[0], 'Character 1', 'Country or region where it was built.'], [[1, 2], 'Characters 2–3', 'Manufacturer and vehicle type (1–3 together are the WMI).'],
    [[3, 4, 5, 6], 'Characters 4–7', 'The maker’s codes for model, body style, restraints and trim.'], [[7], 'Character 8', 'Very often the engine code.'],
    [[8], 'Character 9', 'The check digit (0–9 or X), worked out from the other 16 characters to catch fake or mistyped VINs.'],
    [[9], 'Character 10', 'Model year.'], [[10], 'Character 11', 'Assembly plant.'], [[11, 12, 13, 14, 15, 16], 'Characters 12–17', 'Serial number: the order it came off the line.']];
  function vinDecode(v, gi) {
    var V = v.vin;
    switch (gi) {
      case 0: return '<b>' + V[0] + '</b> = built in ' + v.maker[1] + '.';
      case 1: return '<b>' + V.slice(0, 3) + '</b> = ' + v.maker[2] + ', built in ' + v.maker[1] + '.';
      case 2: return '<b>' + V.slice(3, 7) + '</b> = ' + v.maker[2] + '’s own codes (model, body, trim).';
      case 3: return '<b>' + V[7] + '</b> = the engine code for this car.';
      case 4: return '<b>' + V[8] + '</b> = check digit. It matches the math, so this VIN is real.';
      case 5: return '<b>' + V[9] + '</b> = model year ' + v.year + '.';
      case 6: return '<b>' + V[10] + '</b> = the plant that built it.';
      default: return '<b>' + V.slice(11) + '</b> = serial number.';
    }
  }
  function vinBoxes(V, cls) { var out = '', colors = ['#f2668b', '#f2668b', '#f2668b', '#a685f2', '#a685f2', '#a685f2', '#a685f2', '#f5c537', '#3ecf8e', '#4ab0f5', '#e0a21a', '#8d94a8', '#8d94a8', '#8d94a8', '#8d94a8', '#8d94a8', '#8d94a8']; for (var i = 0; i < 17; i++) out += '<button class="vb ' + (cls || '') + '" data-i="' + i + '" style="--vc:' + colors[i] + '"><small>' + (i + 1) + '</small>' + V[i] + '</button>'; return '<div class="vinrow">' + out + '</div>'; }
  function vinQ() {
    var v = makeVin(), V = v.vin, type = rnd(0, 4), q, right, wrongs, why;
    if (type === 0) {
      q = 'What model year is this car?'; right = String(v.year); why = 'Look at character 10: <b>' + V[9] + '</b>. ' + V[9] + ' = ' + v.year + '. (Years 2001–2009 are the digits 1–9. From 2010 it starts again at A, skipping I, O, Q, U and Z.)';
      var ys = shuffle([v.year - 1, v.year + 1, v.year - 10, v.year + 10, v.year - 2].filter(function (y) { return y >= 2001 && y <= 2030; })).slice(0, 3);
      wrongs = ys.map(function (y) { return [String(y), 'That would be the code ' + yearCode(y) + ', not ' + V[9] + '.']; });
    } else if (type === 1) {
      q = 'Where was this car built?'; right = v.maker[1].replace(/^the /, '').replace(/^./, function (c) { return c.toUpperCase(); }); why = 'Character 1 is <b>' + V[0] + '</b>. ' + V[0] + ' = ' + v.maker[1] + '. (1, 4, 5 USA · 2 Canada · 3 Mexico · J Japan · K Korea · W Germany · S UK)';
      var cs = shuffle(['United States', 'Canada', 'Mexico', 'Japan', 'South Korea', 'Germany', 'United Kingdom'].filter(function (c) { return c !== right; })).slice(0, 3);
      var codeFor = { 'United States': '1, 4 or 5', 'Canada': '2', 'Mexico': '3', 'Japan': 'J', 'South Korea': 'K', 'Germany': 'W', 'United Kingdom': 'S' };
      wrongs = cs.map(function (c) { return [c, c + ' would start with ' + codeFor[c] + '.']; });
    } else if (type === 2) {
      var pos = pick([[8, 'the engine code (usually)'], [9, 'the check digit'], [10, 'the model year'], [11, 'the assembly plant']]);
      q = 'Which character is <b>' + pos[1] + '</b>?'; right = 'Character ' + pos[0] + ' (' + V[pos[0] - 1] + ')'; why = 'Character ' + pos[0] + ' is ' + pos[1] + '.';
      var names = { 8: 'the engine code', 9: 'the check digit', 10: 'the model year', 11: 'the assembly plant', 1: 'the country', 3: 'the vehicle type' };
      wrongs = shuffle([1, 3, 8, 9, 10, 11].filter(function (n) { return n !== pos[0]; })).slice(0, 3).map(function (n) { return ['Character ' + n + ' (' + V[n - 1] + ')', 'Character ' + n + ' is ' + names[n] + '.']; });
    } else if (type === 3) {
      q = 'What does the check digit in this VIN look like?'; right = V[8]; why = 'The check digit is character 9: <b>' + V[8] + '</b>. It’s always a number 0–9 or the letter X.';
      wrongs = [[V[9], 'That’s character 10, the year.'], [V[7], 'That’s character 8, usually the engine.'], [V[10], 'That’s character 11, the plant.']];
      var seen = {}; seen[right] = 1; wrongs = wrongs.filter(function (w) { if (seen[w[0]]) return false; seen[w[0]] = 1; return true; });
    } else {
      q = 'Who made this car?'; right = v.maker[2]; why = 'Characters 1–3 (<b>' + V.slice(0, 3) + '</b>) are the World Manufacturer Identifier: ' + v.maker[2] + '.';
      var ms = shuffle(WMI.filter(function (m) { return m[2] !== right; })); var used = {}; wrongs = [];
      ms.forEach(function (m) { if (wrongs.length < 3 && !used[m[2]]) { used[m[2]] = 1; wrongs.push([m[2], m[2] + ' would start with something like ' + m[0] + '.']); } });
    }
    var row = [q, right, why, wrongs];
    var Q = fromBank(row, 'vin'); Q.q = q; Q.pic = '<div class="vinq">' + vinBoxes(V, 'small') + '</div>'; return Q;
  }
  function vinPage() {
    var v = makeVin(), mode = 'explore';
    page('🔢 VIN decoder', 'Every car since 1981 has a 17-character VIN. Tap any character to see what it means.', ['#u/vin', 'VIN & Under the Hood'], '<div class="card"><div class="modebar"><button class="mode on" data-m="explore">👆 Explore</button><button class="mode" data-m="quiz">✅ Practice</button><button class="mode" data-m="years">📅 Year codes</button></div><div id="vz"></div></div>');
    var box = document.getElementById('vz');
    app.querySelectorAll('.mode').forEach(function (b) { b.onclick = function () { app.querySelectorAll('.mode').forEach(function (x) { x.classList.toggle('on', x === b); }); mode = b.getAttribute('data-m'); run(); }; });
    function run() {
      stopTalk();
      if (mode === 'explore') {
        box.innerHTML = '<div class="vinwrap">' + vinBoxes(v.vin) + '</div><div class="legend">' + VINPOS.map(function (p, gi) { return '<button class="lg" data-g="' + gi + '" style="--vc:' + ['#f2668b', '#f2668b', '#a685f2', '#f5c537', '#3ecf8e', '#4ab0f5', '#e0a21a', '#8d94a8'][gi] + '">' + p[1] + '</button>'; }).join('') + '</div><div id="info" class="info">Tap a character.</div><div class="actions"><button class="btn" id="newv">🔄 New VIN</button>' + sayBtn('A VIN has 17 characters. 1 is the country. 2 and 3 are the manufacturer. 1 through 3 together are the World Manufacturer Identifier. 4 through 7 are the maker’s model codes. 8 is usually the engine. 9 is the check digit. 10 is the model year. 11 is the plant. 12 through 17 are the serial number. The letters I, O and Q are never used.', 'Read the whole VIN rule') + '</div>' +
          '<p class="small">Never used in a VIN: <b>I, O, Q</b> (they look like 1 and 0).</p>';
        function showG(gi) {
          box.querySelectorAll('.vb').forEach(function (b) { b.classList.toggle('on', VINPOS[gi][0].indexOf(+b.getAttribute('data-i')) >= 0); });
          var t = VINPOS[gi][1] + ': ' + VINPOS[gi][2] + ' ' + vinDecode(v, gi);
          box.querySelector('#info').innerHTML = '<b>' + VINPOS[gi][1] + '</b>: ' + VINPOS[gi][2] + '<br>In this VIN: ' + vinDecode(v, gi) + ' ' + sayBtn(t);
        }
        box.querySelectorAll('.vb').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-i'); VINPOS.forEach(function (p, gi) { if (p[0].indexOf(i) >= 0) showG(gi); }); }; });
        box.querySelectorAll('.lg').forEach(function (b) { b.onclick = function () { showG(+b.getAttribute('data-g')); }; });
        document.getElementById('newv').onclick = function () { v = makeVin(); run(); };
      } else if (mode === 'quiz') {
        (function go() { var qs = []; for (var k = 0; k < 10; k++) qs.push(vinQ()); runQuiz(box, qs, { id: 'vinq', again: go }); })();
      } else {
        var rows = ''; for (var y = 2001; y <= 2030; y++) rows += '<div class="yc"><b>' + yearCode(y) + '</b><span>' + y + '</span></div>';
        box.innerHTML = '<p class="lead">Character 10. 2001–2009 are the digits 1–9. Starting in 2010 the letters begin again at A (no I, O, Q, U, Z). 1980–2000 used A–Y, and the pattern repeats every 30 years.</p>' + sayBtn('Character 10 is the model year. 2001 to 2009 are the digits 1 to 9. Starting in 2010 the letters begin again at A, skipping I, O, Q, U and Z. So A is 2010, B is 2011, L is 2020, R is 2024, S is 2025, and T is 2026.', 'Read') + '<div class="ygrid">' + rows + '</div>';
      }
    }
    run();
  }

  /* ---------- tire code ---------- */
  var SPEED = { S: 112, T: 118, H: 130, V: 149, W: 168, Y: 186 };
  function makeTire() {
    var t = { p: Math.random() < 0.8 ? 'P' : 'LT', w: pick([185, 195, 205, 215, 225, 235, 245, 255, 265, 275]), a: pick([40, 45, 50, 55, 60, 65, 70, 75]), r: pick([15, 16, 17, 18, 19, 20]), li: rnd(85, 110), sp: pick(['S', 'T', 'H', 'V', 'W']), wk: rnd(1, 52), yr: rnd(19, 26) };
    t.code = t.p + t.w + '/' + t.a + 'R' + t.r + ' ' + t.li + t.sp; t.dot = ('0' + t.wk).slice(-2) + t.yr; t.sw = Math.round(t.w * t.a / 100); return t;
  }
  function tirePic(t) { return '<div class="tirepic"><div class="tring"><span class="tc">' + t.code + '</span><span class="td">DOT XX4R 6TY ' + t.dot + '</span></div></div>'; }
  function tireQ() {
    var t = makeTire(), type = rnd(0, 5), row;
    if (type === 0) row = ['How wide is this tire?', t.w + ' millimeters', 'The first number (' + t.w + ') is the width in mm.', [[t.r + ' inches', t.r + ' is the rim (wheel) size.'], [t.a + ' millimeters', t.a + ' is the aspect ratio, a percent.'], [t.w + ' inches', 'It’s millimeters, not inches. A 215-inch tire would be 18 feet wide!']]];
    else if (type === 1) row = ['What size wheel (rim) does it fit?', t.r + ' inches', 'The number after R (' + t.r + ') is the rim diameter in inches.', [[t.a + ' inches', t.a + ' is the aspect ratio.'], [t.w + ' millimeters', 'That’s the width.'], [t.li + ' inches', t.li + ' is the load index.']]];
    else if (type === 2) row = ['What does the ' + t.a + ' mean?', 'The sidewall is ' + t.a + '% as tall as the tire is wide', 'It’s the aspect ratio. Here the sidewall is about ' + t.sw + ' mm tall (' + t.a + '% of ' + t.w + ').', [[t.a + ' mm sidewall height', 'It’s a percent of the width, not mm.'], ['Max ' + t.a + ' psi', 'Pressure isn’t in the size code.'], ['Made in 20' + t.a, 'The date is in the DOT code.']]];
    else if (type === 3) row = ['When was this tire made?', 'Week ' + t.wk + ' of 20' + t.yr, 'The last 4 digits of the DOT code: ' + t.dot + ' = week ' + t.wk + ', year 20' + t.yr + '.', [['Month ' + (t.wk % 12 + 1) + ' of 20' + t.yr, 'The first two digits are the WEEK, not the month.'], ['Week ' + t.yr + ' of 20' + ('0' + t.wk).slice(-2), 'Backward: week first, then year.'], ['20' + t.r, 'The ' + t.r + ' is the rim size.']]];
    else if (type === 4) row = ['What does the "' + t.p + '" mean?', t.p === 'P' ? 'Passenger car tire' : 'Light truck tire', t.p === 'P' ? 'P = passenger car.' : 'LT = light truck.', [[t.p === 'P' ? 'Light truck tire' : 'Passenger car tire', t.p === 'P' ? 'That would be LT.' : 'That would be P.'], ['Performance tire', 'Not what the letter means.'], ['Pressure', 'Not what the letter means.']]];
    else row = ['What does the R mean?', 'Radial construction', 'R = radial: cords run straight across with steel belts on top.', [['Rim', 'The rim is the number after R.'], ['Rear tire', 'No.'], ['Racing', 'No.']]];
    var Q = fromBank(row, 'tires'); Q.pic = tirePic(t); return Q;
  }
  function tirePage() {
    var t = makeTire(), mode = 'explore';
    page('🛞 Tire code reader', 'Read the size on the sidewall and the DOT date.', ['#u/tires', 'Tires'], '<div class="card"><div class="modebar"><button class="mode on" data-m="explore">👆 Explore</button><button class="mode" data-m="quiz">✅ Practice</button></div><div id="tz"></div></div>');
    var box = document.getElementById('tz');
    app.querySelectorAll('.mode').forEach(function (b) { b.onclick = function () { app.querySelectorAll('.mode').forEach(function (x) { x.classList.toggle('on', x === b); }); mode = b.getAttribute('data-m'); run(); }; });
    function run() {
      stopTalk();
      if (mode === 'quiz') { (function go() { var qs = []; for (var k = 0; k < 10; k++) qs.push(tireQ()); runQuiz(box, qs, { id: 'tireq', again: go }); })(); return; }
      var parts = [[t.p, t.p === 'P' ? 'P = passenger car (LT = light truck).' : 'LT = light truck (P = passenger car).'], [String(t.w), 'Width: ' + t.w + ' millimeters across.'], ['/' + t.a, 'Aspect ratio: the sidewall is ' + t.a + '% as tall as the width (about ' + t.sw + ' mm).'], ['R', 'Radial construction.'], [String(t.r), 'Fits a ' + t.r + '-inch wheel (rim).'], [String(t.li), 'Load index: how much weight the tire can carry.'], [t.sp, 'Speed rating: ' + t.sp + ' = up to ' + SPEED[t.sp] + ' mph.'], ['DOT ' + t.dot, 'Made week ' + t.wk + ' of 20' + t.yr + ' (last 4 digits of the DOT code).']];
      box.innerHTML = tirePic(t) + '<div class="tparts">' + parts.map(function (p, i) { return '<button class="tp" data-i="' + i + '">' + esc(p[0]) + '</button>'; }).join('') + '</div><div id="info" class="info">Tap a piece of the code.</div><div class="actions"><button class="btn" id="newt">🔄 New tire</button>' + sayBtn('Example: P 215 slash 65 R 15. P is passenger car. 215 is the width in millimeters. 65 is the aspect ratio: the sidewall is 65 percent as tall as the tire is wide. R is radial. 15 is the rim size in inches. On the DOT code, the last four digits are the week and year it was made.', 'Read how to read it') + '</div>' +
        '<p class="small">Fill to the pressure on the <b>door sticker</b>, not the sidewall: the sidewall number is the tire’s maximum.</p>';
      box.querySelectorAll('.tp').forEach(function (b) { b.onclick = function () { box.querySelectorAll('.tp').forEach(function (x) { x.classList.toggle('on', x === b); }); var p = parts[+b.getAttribute('data-i')]; box.querySelector('#info').innerHTML = '<b>' + esc(p[0]) + '</b>: ' + esc(p[1]) + ' ' + sayBtn(p[0] + '. ' + p[1]); }; });
      document.getElementById('newt').onclick = function () { t = makeTire(); run(); };
    }
    run();
  }

  /* ---------- oil grades ---------- */
  var GRADES = ['0W-16', '0W-20', '5W-20', '5W-30', '10W-30', '10W-40', '15W-40', '20W-50', '0W-40', '5W-40'];
  function gp(s) { var m = s.match(/(\d+)W-(\d+)/); return { c: +m[1], h: +m[2] }; }
  function oilQ() {
    var a = pick(GRADES), b, A = gp(a), B, type = rnd(0, 3), row;
    if (type === 0) { do { b = pick(GRADES); B = gp(b); } while (B.h === A.h); var thick = A.h > B.h ? a : b, thin = thick === a ? b : a;
      row = ['Which oil is thicker when the engine is HOT: ' + a + ' or ' + b + '?', thick, 'Compare the second (hot) numbers: ' + gp(thick).h + ' is higher than ' + gp(thin).h + ', and higher = thicker.', [[thin, 'Its hot number (' + gp(thin).h + ') is lower, so it’s thinner when hot.'], ['They’re the same when hot', 'The second numbers are different.'], ['You can’t tell from the label', 'You can: the second number is the hot rating.']]]; }
    else if (type === 1) { do { b = pick(GRADES); B = gp(b); } while (B.c === A.c); var fast = A.c < B.c ? a : b, slow = fast === a ? b : a;
      row = ['Which oil flows more easily on a COLD start: ' + a + ' or ' + b + '?', fast, 'Compare the first (W, winter) numbers: ' + gp(fast).c + ' is lower than ' + gp(slow).c + ', and lower = thinner = flows faster when cold.', [[slow, 'Its cold number (' + gp(slow).c + 'W) is higher, so it’s thicker when cold.'], ['They flow the same', 'The W numbers are different.'], ['The one with the bigger second number', 'The second number is about HOT, not cold.']]]; }
    else if (type === 2) row = ['In ' + a + ', what does the ' + A.c + 'W tell you?', 'How it flows when cold (W = winter)', 'The number before W is the cold rating. Lower = flows better when cold.', [['How it protects when hot', 'That’s the second number (' + A.h + ').'], ['Its weight in pounds', 'W means winter, not weight.'], ['How many quarts to add', 'No.']]];
    else row = ['What does ' + a + ' mean?', 'Flows like a ' + A.c + ' when cold and protects like a ' + A.h + ' when hot', 'Multigrade: first number = cold (winter), second = hot (running).', [['Flows like a ' + A.h + ' when cold and a ' + A.c + ' when hot', 'Backward: the W number is the cold one.'], ['It’s ' + A.c + '% water', 'Oil has no water in it.'], ['Change it every ' + A.c + ',000 miles', 'It’s a thickness rating, not a schedule.']]];
    return fromBank(row, 'oil');
  }
  function oilPage() {
    page('🛢️ What does 5W-30 mean?', 'Oil grades from SAE: how thick (viscous) the oil is.', ['#u/oil', 'Oil & Lubrication'],
      '<div class="card"><div class="oilex"><div class="og"><span class="ogc">5W</span><small>cold / winter<br>lower = flows faster cold</small></div><div class="ogd">–</div><div class="og hot"><span class="ogc">30</span><small>hot / running<br>higher = thicker hot</small></div></div>' +
      sayBtn('5 W 30. The 5 W is the cold, or winter, rating. W stands for winter, not weight. A lower W number flows faster on a cold start. The 30 is the hot rating, at running temperature. A higher number is thicker when hot. Viscosity means resistance to flow. The higher the number, the thicker the oil.', 'Read this') +
      '<ul class="bul"><li><b>Viscosity</b> = resistance to flow (thickness).</li><li><b>Higher number = thicker.</b></li><li><b>W = winter</b>, not weight.</li><li>Use the grade in the <b>owner’s manual</b> (often printed on the oil fill cap).</li><li>The <b>donut</b> on the bottle: API rating on top (S = gas, C = diesel), SAE grade in the middle.</li></ul></div>' +
      '<div class="card" id="oz"></div>');
    var box = document.getElementById('oz');
    (function go() { var qs = []; for (var k = 0; k < 8; k++) qs.push(oilQ()); runQuiz(box, qs, { id: 'oilq', again: go }); })();
  }

  /* ---------- put it in order ---------- */
  function orderPage(oid) {
    var o = null; CC.orders.forEach(function (x) { if (x.id === oid) o = x; }); if (!o) return home();
    var u = unit(o.unit);
    page('🔢 In order: ' + esc(o.title), 'Tap the steps in the right order. A wrong tap tells you why.', ['#u/' + u.id, u.name], (o.pic ? '<div class="card opic">' + zoomPic('<img src="img/diagrams/' + o.pic + '.jpg" alt="">', o.title, 'Photo: ' + o.title + '. ' + (o.picCap || ''), 'zfull') + (o.picCap ? '<p class="lead">' + o.picCap + '</p>' : '') + '</div>' : '') + '<div class="card" id="oz"></div>');
    var box = document.getElementById('oz');
    (function go() {
      var placed = 0, mistakes = 0, pool = shuffle(o.steps.map(function (s, i) { return { s: s, i: i }; }));
      function draw(fbHtml) {
        box.innerHTML = '<div class="qtop"><span class="qn">Step ' + Math.min(placed + 1, o.steps.length) + ' of ' + o.steps.length + '</span><span class="qs">' + mistakes + ' wrong taps</span></div>' +
          '<ol class="placed">' + o.steps.slice(0, placed).map(function (s) { return '<li><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>'; }).join('') + '</ol>' +
          (placed < o.steps.length ? '<div class="qq">What comes ' + (placed ? 'next' : 'first') + '?</div>' + sayBtn('What comes ' + (placed ? 'next' : 'first') + '? The choices are: ' + pool.filter(function (p) { return p.i >= placed; }).map(function (p) { return p.s[0]; }).join('. ') + '.', 'Read the choices') +
            '<div class="choices">' + pool.filter(function (p) { return p.i >= placed; }).map(function (p) { return '<button class="choice" data-i="' + p.i + '"><span>' + esc(p.s[0]) + '</span></button>'; }).join('') + '</div>' : '') +
          '<div id="fb">' + (fbHtml || '') + '</div>';
        box.querySelectorAll('.choice').forEach(function (b) {
          b.onclick = function () {
            var i = +b.getAttribute('data-i');
            if (i === placed) { placed++; if (placed === o.steps.length) finish(); else draw('<div class="msg good"><b>✓ Right.</b> ' + esc(o.steps[i][1]) + '</div>'); }
            else {
              mistakes++;
              var need = o.steps[placed], t = 'Not yet. “' + o.steps[i][0] + '” is step ' + (i + 1) + ', so it comes ' + (i > placed ? 'later' : 'earlier') + '. Right now you need: “' + need[0] + '”, because: ' + need[1];
              draw('<div class="msg bad"><b>✗ Not yet.</b> “' + esc(o.steps[i][0]) + '” is step ' + (i + 1) + '. It comes later.<div class="rightans">Next is <b>' + esc(need[0]) + '</b>: ' + esc(need[1]) + '</div></div>' + sayBtn(t, 'Read why'));
              box.querySelectorAll('.choice').forEach(function (c) { if (+c.getAttribute('data-i') === placed) c.classList.add('right'); });
            }
          };
        });
      }
      function finish() {
        var pct = Math.max(0, Math.round(100 - mistakes / o.steps.length * 100)); setBest('order:' + o.id, pct);
        draw('<div class="msg good"><b>✓ All in order!</b> ' + (mistakes ? mistakes + ' wrong tap' + (mistakes > 1 ? 's' : '') + '.' : 'No mistakes!') + '</div><div class="actions">' + sayBtn(o.title + '. ' + o.steps.map(function (s, k) { return 'Step ' + (k + 1) + ': ' + s[0] + '.'; }).join(' '), 'Read all the steps') + '<button class="btn primary" id="again">Again</button><a class="btn ghost" href="#u/' + u.id + '">Done</a></div>');
        if (!mistakes) confetti();
        document.getElementById('again').onclick = go;
      }
      draw();
    })();
  }

  /* ---------- sort it ---------- */
  function sortPage(sid) {
    var s = null; CC.sorts.forEach(function (x) { if (x.id === sid) s = x; }); if (!s) return home();
    var u = unit(s.unit);
    page('🗂️ Sort it: ' + esc(s.title), 'Pick the group each one belongs in.', ['#u/' + u.id, u.name], '<div class="card" id="sz"></div>');
    var box = document.getElementById('sz');
    (function go() {
      var items = shuffle(s.items), i = 0, right = 0;
      function draw() {
        if (i >= items.length) {
          var pct = Math.round(right / items.length * 100); setBest('sort:' + s.id, pct);
          box.innerHTML = '<div class="score"><div class="big">' + right + ' / ' + items.length + '</div><div>' + pct + '%</div>' + sayBtn('You got ' + right + ' out of ' + items.length + '.', 'Read') + '</div><h3>All of them</h3><div class="bins">' + s.bins.map(function (b, bi) { return '<div class="binlist"><b>' + esc(b) + '</b><ul>' + s.items.filter(function (it) { return it[1] === bi; }).map(function (it) { return '<li>' + esc(it[0]) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div><div class="actions"><button class="btn primary" id="again">Again</button><a class="btn ghost" href="#u/' + u.id + '">Done</a></div>';
          if (pct >= 80) confetti(); document.getElementById('again').onclick = go; return;
        }
        var it = items[i];
        box.innerHTML = '<div class="qtop"><span class="qn">' + (i + 1) + ' of ' + items.length + '</span><span class="qs">' + right + ' right</span></div><div class="bar"><i style="width:' + Math.round(i / items.length * 100) + '%"></i></div>' +
          '<div class="sortitem">' + esc(it[0]) + '</div>' + sayBtn(it[0] + '. Is it ' + s.bins.join(', or ') + '?', 'Read') +
          '<div class="choices bins2">' + s.bins.map(function (b, bi) { return '<button class="choice" data-b="' + bi + '"><span>' + esc(b) + '</span></button>'; }).join('') + '</div><div id="fb"></div>';
        box.querySelectorAll('.choice').forEach(function (bt) {
          bt.onclick = function () {
            var b = +bt.getAttribute('data-b'), ok = b === it[1], fb = box.querySelector('#fb');
            box.querySelectorAll('.choice').forEach(function (c, j) { c.disabled = true; if (j === it[1]) c.classList.add('right'); else if (j === b) c.classList.add('wrong'); else c.classList.add('dim'); });
            var talk;
            if (ok) { right++; fb.innerHTML = '<div class="msg good"><b>✓ Right: ' + esc(s.bins[it[1]]) + '.</b> ' + esc(it[2]) + '</div>'; talk = 'Right. ' + s.bins[it[1]] + '. ' + it[2]; }
            else { fb.innerHTML = '<div class="msg bad"><b>✗ Not ' + esc(s.bins[b]) + '.</b><div class="rightans"><b>✓ It’s ' + esc(s.bins[it[1]]) + '.</b> ' + esc(it[2]) + '</div></div>'; talk = 'Not ' + s.bins[b] + '. It is ' + s.bins[it[1]] + '. ' + it[2]; }
            fb.innerHTML += '<div class="actions">' + sayBtn(talk, 'Read why') + '<button class="btn primary" id="nx">Next →</button></div>';
            document.getElementById('nx').onclick = function () { stopTalk(); i++; draw(); };
          };
        });
      }
      draw();
    })();
  }

  /* ---------- confetti ---------- */
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('div'); c.className = 'confetti'; document.body.appendChild(c);
    var cols = ['#f2668b', '#f5c537', '#3ecf8e', '#a685f2', '#4ab0f5'];
    for (var i = 0; i < 60; i++) { var p = document.createElement('i'); p.style.left = Math.random() * 100 + 'vw'; p.style.background = pick(cols); p.style.animationDelay = Math.random() * 0.6 + 's'; p.style.transform = 'rotate(' + rnd(0, 360) + 'deg)'; c.appendChild(p); }
    setTimeout(function () { c.remove(); }, 3000);
  }

  /* ---------- simulators (sims.js) ---------- */
  /* Lazy loading (2026-12-10): a sim's file (plus sims.js and any file it borrows from, CC.simDeps) loads the first
     time it is opened. Scripts are added with async = false so they run in order while downloading together. */
  var simFiles = {};   /* file -> 'ok' | 'wait' (a script tag is out) */
  var simWaiters = {}; /* file -> [callbacks] */
  var simTok = 0;
  function simUrl(f) { var v = CC.simVer && CC.simVer[f]; return f + (v ? '?v=' + v : ''); }
  function simChain(s) {
    var f = s.file || ('sim-' + s.id + '.js'), L = [CC.simBase || 'sims.js'];
    ((CC.simDeps || {})[f] || []).forEach(function (d) { if (L.indexOf(d) < 0) L.push(d); });
    if (L.indexOf(f) < 0) L.push(f);
    return L;
  }
  function simLoadFile(f, cb) {
    if (simFiles[f] === 'ok') return cb(true);
    (simWaiters[f] = simWaiters[f] || []).push(cb);
    if (simFiles[f] === 'wait') return;
    simFiles[f] = 'wait';
    var sc = document.createElement('script');
    sc.src = simUrl(f); sc.async = false;
    function done(ok) {
      sc.onload = sc.onerror = null;
      if (ok) simFiles[f] = 'ok'; else { delete simFiles[f]; if (sc.parentNode) sc.parentNode.removeChild(sc); }
      var w = simWaiters[f] || []; delete simWaiters[f];
      w.forEach(function (fn) { fn(ok); });
    }
    sc.onload = function () { done(true); };
    sc.onerror = function () { done(false); };
    document.body.appendChild(sc);
  }
  function simLoad(s, cb) {
    var L = simChain(s), left = L.length, res = {};
    L.forEach(function (f) {
      simLoadFile(f, function (ok) {
        res[f] = ok;
        if (--left) return;
        var bad = -1;
        L.forEach(function (g, i) { if (!res[g] && bad < 0) bad = i; });
        var fine = bad < 0 && simReady(s);
        /* a file that ran after a missing one may have run without its helpers: fetch it again next time */
        if (!fine) L.forEach(function (g, i) { if (i >= (bad < 0 ? L.length - 1 : bad)) delete simFiles[g]; });
        cb(fine);
      });
    });
  }
  /* while a student is on a sim, quietly fetch (not run) the next sims in the same unit so they open fast */
  function simPrefetch(s) {
    var all = simIdx(), same = all.filter(function (x) { return x.unit === s.unit; }), i = same.indexOf(s), next = [];
    for (var k = 1; k < same.length && next.length < 2; k++) next.push(same[(i + k) % same.length]);
    setTimeout(function () {
      next.forEach(function (x) {
        simChain(x).forEach(function (f) {
          if (simFiles[f] || document.querySelector('link[data-simpf="' + f + '"]')) return;
          var l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'script'; l.href = simUrl(f); l.setAttribute('data-simpf', f);
          document.head.appendChild(l);
        });
      });
    }, 1500);
  }
  /* ready = its runner exists and every file it needs ran (when the sims are all on the page, as before, CC.simIndex is absent) */
  function simReady(s) {
    if (!CC.sims || typeof CC.sims[s.id] !== 'function') return false;
    return !CC.simIndex || simChain(s).every(function (f) { return simFiles[f] === 'ok'; });
  }
  function simLoadPage(s) {
    var u = unit(s.unit), tok = ++simTok, slow;
    function here() { var p = location.hash.replace(/^#/, '').split('/'); return tok === simTok && p[0] === 'sim' && p[1] === s.id; }
    function fail(slowOnly) {
      var box = document.getElementById('simbox'); if (!box) return;
      box.innerHTML = '<p><b>' + (slowOnly ? 'This is taking a while.' : 'This simulator didn’t load.') + '</b> ' +
        (slowOnly ? 'Your internet may be slow.' : 'Check that you are online.') + ' Then tap Try again.</p>' +
        '<p><button type="button" class="btn primary" id="simretry">↻ Try again</button></p>';
      document.getElementById('simretry').onclick = function () { simPage(s.id); };
    }
    page(s.icon + ' ' + esc(s.title), esc(s.sub), ['#u/' + u.id, u.name], '<div class="card" id="simbox"><p>Loading…</p></div>');
    slow = setTimeout(function () { if (here()) fail(true); }, 15000);
    simLoad(s, function (ok) {
      clearTimeout(slow);
      if (!here()) return;
      if (ok) simPage(s.id); else fail(false);
    });
  }

  function simPage(id) {
    var s = simIdx().filter(function (x) { return x.id === id; })[0]; if (!s) return home();
    if (!simReady(s)) return simLoadPage(s);
    simTok++; simPrefetch(s);
    var u = unit(s.unit);
    var chal = !!store.chal, hints = 0;
    var cb = best('simc:' + id), ch = store['simh:' + id];
    page(s.icon + ' ' + esc(s.title), esc(s.sub), ['#u/' + u.id, u.name],
      '<div class="chalrow"><button type="button" class="chaltog' + (chal ? ' on' : '') + '" id="chaltog" aria-pressed="' + chal + '"><span class="sw"><i></i></span><span><b>🎯 Challenge mode</b> ' + (chal ? 'ON: no glowing hints and no step-by-step. Tap 💡 Hint if you get stuck.' : 'OFF: turn it on to try it with no glowing hints and no step-by-step.') + '</span></button>' +
      (simMastered(id) ? '<span class="chalbadge">🎯 Mastered: done with no hints</span>' : cb !== undefined ? '<span class="chalbadge y">🎯 Best challenge: ' + cb + '% with ' + ch + ' hint' + (ch === 1 ? '' : 's') + '</span>' : '') + '</div>' +
      '<div class="simphone">📱↻ Tip: turn your phone sideways, or use a Chromebook, to see this bigger.</div><div class="card' + (chal ? ' chal' : '') + '" id="simbox"></div>');
    document.getElementById('chaltog').onclick = function () { store.chal = !chal; save(); stopTalk(); simPage(id); };
    var sb = document.getElementById('simbox');
    CC.sims[id](sb, { sayBtn: sayBtn, esc: esc, stopTalk: stopTalk, confetti: confetti, setBest: function (k, pct) {
      setBest(k, pct);
      if (chal && k === 'sim:' + id) { setBest('simc:' + id, pct); if (store['simh:' + id] === undefined || hints < store['simh:' + id]) { store['simh:' + id] = hints; save(); } }
    } });
    watchSim(sb);
    if (chal) challenge(sb, s, function () { return ++hints; });
  }

  /* every sim: flash the "Your turn" bar when the step changes; let the end screen sit in the page instead of pinned */
  /* Challenge mode (2026-12-10): the step bar shows the goal, not the next step; nothing glows; 💡 Hint shows the step
     for a few seconds and is counted. Questions the sim asks (a step with a ?) always show. */
  function challenge(box, s, addHint) {
    var peekT = null;
    function setup() {
      var bar = box.querySelector('.simbar'); if (!bar || bar.querySelector('.hintbtn')) return;
      var h = document.createElement('button'); h.type = 'button'; h.className = 'btn hintbtn'; h.innerHTML = '💡 Hint';
      h.onclick = function () {
        var st = box.querySelector('.simstep'); if (!st) return;
        var n = addHint(); h.innerHTML = '💡 Hint <small>(' + n + ' used)</small>';
        st.classList.add('peek'); clearTimeout(peekT); peekT = setTimeout(function () { st.classList.remove('peek'); }, 6000);
      };
      bar.insertBefore(h, bar.firstChild.nextSibling);
      var goal = document.createElement('div'); goal.className = 'chalgoal'; goal.textContent = '🎯 Goal: ' + s.sub; bar.insertBefore(goal, bar.firstChild);
    }
    function mark() { var st = box.querySelector('.simstep'); if (st) st.classList.toggle('ask', /\?/.test(st.textContent)); setup(); }
    new MutationObserver(mark).observe(box, { childList: true, subtree: true, characterData: true });
    mark();
  }

  function watchSim(box) {
    if (!box || !window.MutationObserver) return;
    var last = '';
    function check() {
      var st = box.querySelector('.simstep');
      if (st) {
        var t = st.textContent;
        if (t !== last) { if (last) { st.classList.remove('ccflash'); void st.offsetWidth; st.classList.add('ccflash'); } last = t; }
      }
      var fb = box.querySelector('.simfb');
      if (fb) {
        var msgs = fb.querySelectorAll('.msg'), m = msgs[msgs.length - 1], txt = m ? m.textContent.replace(/\s+/g, ' ').trim() : '';
        if (txt && txt !== lastMsg) { lastMsg = txt; if (ready) showPill(fb, m, txt); }
        if (m && !m.getAttribute('data-gl')) linkTerms(m);
        if (!txt) { lastMsg = ''; hidePill(); }
      }
    }
    var lastMsg = '', pill = null;
    function hidePill() { if (pill) { pill.remove(); pill = null; } }
    function offScreen(el) { var r = el.getBoundingClientRect(); return r.top > window.innerHeight - 40 || r.bottom < 60; }
    function showPill(fb, m, txt) {
      hidePill();
      if (!offScreen(m)) return;
      pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'ccpill' + (m.classList.contains('bad') ? ' bad' : m.classList.contains('good') ? ' good' : '');
      pill.innerHTML = '<b>' + (/^\s*(✗|💥|⚡)/.test(txt) ? '⬇ Why?' : '⬇ Read') + '</b><span>' + esc(txt.slice(0, 120)) + '</span>';
      pill.onclick = function () { m.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); hidePill(); };
      var bar = box.querySelector('.simbar'); if (!bar) { pill = null; return; }
      var stats = bar.querySelector('.simstats'); if (stats && stats.parentNode === bar) bar.insertBefore(pill, stats); else bar.appendChild(pill);
      var me = pill; setTimeout(function () { if (pill === me) { me.classList.add('fade'); setTimeout(function () { if (pill === me) hidePill(); }, 700); } }, 6000);
    }
    function onScroll() {
      if (!box.isConnected) { hidePill(); window.removeEventListener('scroll', onScroll); window.removeEventListener('hashchange', gone); return; }
      if (pill) { var fb = box.querySelector('.simfb .msg:last-child') || box.querySelector('.simfb'); if (fb && !offScreen(fb)) hidePill(); }
    }
    function gone() { hidePill(); window.removeEventListener('scroll', onScroll); window.removeEventListener('hashchange', gone); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', gone);
    var ready = false;
    new MutationObserver(check).observe(box, { childList: true, subtree: true, characterData: true });
    check(); setTimeout(function () { check(); ready = true; }, 600);
  }

  /* ---------- 2026-12-11 shared study tools (kit/arcade.js, kit/present.js): this course's questions and cards in the kit's common format ---------- */
  function kItem(row, uid) {      // multiple-choice rows only (true/false, mark-all and grouped rows stay in the course's own quizzes)
    if (!Array.isArray(row) && (!row.mc || row.grp)) return null;
    var q = fromRow(row, uid), w = q.choices.map(function (c) { return esc(c.why || ''); });
    return { q: q.q, c: q.choices.map(function (c) { return esc(c.t); }), a: q.ans, why: esc(q.why || ''), whys: w, pic: q.pic || '', keep: !!q.keep };
  }
  function arcadeTiles(post) { return window.KARC ? [{ href: '#arcade/drag' + post, icon: KARC.tile('shop', 'drag').icon, name: KARC.tile('shop', 'drag').name, sub: KARC.tile('shop', 'drag').sub }, { href: '#arcade/cones' + post, icon: KARC.tile('shop', 'cones').icon, name: KARC.tile('shop', 'cones').name, sub: KARC.tile('shop', 'cones').sub }] : []; }
  function kitTool(p) {
    var arcade = p[0] === 'arcade', id = arcade ? p[2] : p[1], u = id ? unit(id) : null;
    if (id && (!u || !unitOpen(id))) return page('Not open yet', '', ['#', 'Home'], '<div class="card">' + NONE_OPEN + '</div>');
    var back = u ? ['#u/' + id, 'Unit ' + u.n] : ['#play', 'Games & simulators'];
    app.innerHTML = '<div id="kit-tool"></div>'; window.scrollTo(0, 0);
    var el = document.getElementById('kit-tool');
    if (arcade && window.KARC) return KARC.mount(el, { theme: 'shop', game: p[1], title: u ? 'Unit ' + u.n + ': ' + u.name : 'Every open unit', back: back, readAloud: true, other: '#arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (u ? '/' + id : ''),
      items: (u ? [u] : openUnits()).reduce(function (a, x) { return a.concat(bankRows(x).map(function (r) { return kItem(r, x.id); }).filter(Boolean)); }, []) });
    if (!arcade && window.KPRES && u && !linkOff('#cards/' + id)) return KPRES.mount(el, { title: 'Unit ' + u.n + ' flashcards: ' + u.name, back: back, readAloud: true, labels: ['Term', 'Answer'], cards: u.cards.filter(function (c) { return !qOff(c[0]); }) });
    return home();
  }

  /* ---------- router ---------- */
  /* 👥 Class games + 🎮 solo games (2026-12-11): the shared pack ../kit/classpack.js (5 games on this site's quiz questions), loaded the first time.
     #classgames = the projector, #join = students join with a code, #solo = play alone. Teacher Portal ids: classgames, sologames.
     (#class is already "Your class vs. real cars", so the projector is #classgames.) Mark-all-that-apply rows are left out. */
  function gamesCard() { return '<div class="sem">Games</div><div class="card"><p class="small" style="margin-top:0">Play solo any time, at your own pace. Or play together in class: your teacher puts a game on the board, and you join with a code.</p><div class="actions" style="margin-top:0"><a class="btn primary" href="#join">🙋 Join a class game</a><a class="btn" href="#solo">🎮 Play solo</a><a class="btn ghost" href="#classgames">📽️ Run a class game (teachers)</a></div></div>'; }
  function classPack(mode) {
    var cfg = { site: 'carcare', name: 'Car Care Essentials', url: 'asl.cool/carcare',
      units: CC.units.filter(function (u) { return unitOpen(u.id); }).map(function (u) { return { id: u.id, name: 'Unit ' + u.n + ': ' + u.name }; }),
      bank: function (ids) { var out = []; CC.units.forEach(function (u) { if (ids.indexOf(u.id) < 0) return;
        bankRows(u).forEach(function (r) { if (!Array.isArray(r) && !r.tf && !r.mc) return; var q = fromBank(r, u.id);
          out.push({ q: (q.type === 'tf' ? '<b>True or false?</b> ' : '') + q.q, c: q.choices.map(function (c) { return esc(c.t); }), a: q.ans, w: q.choices.map(function (c, k) { return k === q.ans ? q.why : c.why || ''; }), why: q.why, unit: u.id, keep: q.keep || q.type === 'tf' ? 1 : 0, fig: q.pic || '' }); }); });
        return out; } };
    if (window.CLASSPACK) return CLASSPACK.open(app, mode, cfg);
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = '../kit/classpack.js?v=2';
    sc.onload = function () { CLASSPACK.open(app, mode, cfg); }; sc.onerror = function () { app.innerHTML = '<div class="card">The games could not load. Check the internet and try again. <a href="#">Home</a></div>'; };
    document.body.appendChild(sc);
  }
  /* ---------- 🌙 Night before the final (2026-12-13, #night) ----------
     One calm page: what the final looks like, every "answer it your class's way" difference (read from the notes, like #class),
     the mix-ups students confuse (each fact copied from data1.js / data2.js / finalstyle.js), a 10-question last check
     (#night/check: her try-again list first, then her weakest units), a Part ID warm-up, and a short "you're ready".
     🖨️ prints sections 1 to 3 on one or two pages (the hidden .nsheet; same body:has(.psheet) print rules as #print). */
  var NIGHT_MIX = [
    { u: 'brakes', t: 'Pads vs. shoes', ex: 'discdrum', rows: [['Disc brakes', 'use <b>pads</b>, squeezed by a caliper.'], ['Drum brakes', 'use <b>shoes</b>, pushed by a wheel cylinder.']] },
    { u: 'brakes', t: '1/8 inch pads, 1/16 inch shoes', ex: 'padwear', rows: [['Disc pads', 'need at least <b>1/8 inch</b> of lining (your class).'], ['Drum shoes', 'need at least <b>1/16 inch</b> (your class).']] },
    { u: 'tires', t: '2/32 inch tread', ex: 'penny', rows: [['Legal minimum', 'tread depth in most states is <b>2/32 inch</b>. Careful: 2/32 inch is the same as 1/16 inch.'], ['Penny test', 'penny upside down in the tread: if you see all of Lincoln’s head, replace the tire.']] },
    { u: 'brakes', t: 'DOT 3, DOT 4, DOT 5', ex: 'dotfluid', rows: [['DOT 3', 'glycol-based, hygroscopic (soaks up water from the air). Your class: most brake systems use DOT 3.'], ['DOT 4', 'like DOT 3 with a higher boiling point. DOT 3 + DOT 4 = OK.'], ['DOT 5', 'silicone-based, purple, not hygroscopic. <b>Never mix it with the others.</b>']] },
    { u: 'road', t: 'Blue, white, or black smoke', ex: 'smoke', rows: [['Blue (blue-gray)', 'burning <b>oil</b>.'], ['Thick white, sweet-smelling', '<b>coolant</b>.'], ['Black', 'too much <b>fuel</b> (running rich).']] },
    { u: 'brakes', t: 'Floating vs. fixed caliper', ex: 'caliper', rows: [['Floating (sliding)', 'piston(s) on the <b>inside only</b>; the caliper slides on pins and pulls the outer pad in. Common on regular cars.'], ['Fixed', 'bolted solid, pistons on <b>both sides</b> of the rotor.'], ['How to tell', 'look at where the pistons are, not how many.']] },
    { u: 'safety', t: 'OSHA vs. EPA vs. SDS', ex: 'groups', rows: [['OSHA', 'makes the rules that keep <b>workers</b> safe at work.'], ['EPA', 'protects the <b>environment</b>: how shops store and get rid of oil, coolant, batteries and other waste.'], ['SDS (MSDS)', 'the <b>sheet</b> that comes with every chemical: its dangers, how to handle it, and first aid.']] },
    { u: 'safety', t: 'Fire classes A, B, C, D', ex: 'fireclass', rows: [['A', 'ordinary things that leave <b>A</b>sh (wood, paper, cloth).'], ['B', 'flammable liquids (gas, oil, paint). Think <b>B</b>arrel.'], ['C', 'electrical fires. Think <b>C</b>urrent.'], ['D', 'burning metals (like magnesium).']] },
    { u: 'tires', t: 'Under- vs. over-inflation wear', ex: 'wear', rows: [['Worn in the center', '<b>over</b>-inflated (too much air).'], ['Worn on both edges', '<b>under</b>-inflated (too little air).'], ['Worn on one edge', 'an alignment problem.']] },
    { u: 'oil', t: 'What 5W-30 means', ex: 'oilgrade', rows: [['W', 'means <b>winter</b> (not weight, not weather).'], ['5 and 30', 'flows like a 5 when cold and protects like a 30 when hot.'], ['Heat', 'all oil gets thinner as it gets hotter.']] },
    { u: 'road', t: 'The jump-start order', ex: 'jump', rows: [['1', 'Red (+) on the <b>dead</b> battery’s +.'], ['2', 'Red (+) on the <b>good</b> battery’s +.'], ['3', 'Black (−) on the <b>good</b> battery’s −.'], ['4', 'Black on <b>bare metal</b> of the dead car, away from the battery. The last clamp sparks.']] },
    { u: 'road', t: 'No crank vs. cranks but won’t start', ex: 'nostart', rows: [['No crank (clicks or nothing)', 'dead battery, loose or corroded battery cables, or a bad starter.'], ['Cranks but won’t start', 'usually no fuel or no spark.']] },
    { u: 'usedcar', t: 'Clean vs. salvage vs. rebuilt title', ex: 'titles', rows: [['Clean', 'never declared a total loss.'], ['Salvage', 'an insurance company declared it a total loss (wreck, flood, fire).'], ['Rebuilt', 'a salvage car that was repaired and passed inspection. Cheaper, but harder to insure, resell or trust.']] },
    { u: 'safety', t: 'Jack vs. jack stand', ex: 'jack', rows: [['Floor jack', 'only <b>lifts</b>.'], ['Jack stands', '<b>hold</b> the car. Never get under a car held up only by a jack.']] }
  ];
  var NIGHT_CSS = '.nsec{margin-bottom:14px}.nsec h3{margin:0 0 8px;font-size:22px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}.nsec h3 .say{margin:0}' +
    '.nfacts{margin:0 0 6px;padding-left:22px;line-height:1.55;font-size:17px}.nfacts li{margin:4px 0}' +
    '.ntips{background:var(--card2);border-radius:10px;padding:10px 14px;margin-top:10px}.ntips b{display:block;margin-bottom:4px}.ntips ul{margin:0;padding-left:20px;line-height:1.5}' +
    '.nunit{font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin:14px 0 6px}' +
    '.ncls{list-style:none;margin:0;padding:0;display:grid;gap:8px}.ncls li{background:var(--card2);border-left:4px solid var(--purple);border-radius:8px;padding:8px 12px;line-height:1.5}' +
    '.ncls .nlbl{font-weight:800}.ncls .nreal{display:block;color:var(--mute);font-size:15px;margin-top:2px}' +
    '.nmixg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}' +
    '.nmx{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}' +
    '.nmx h4{margin:0;font-size:18px}.nmx dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;line-height:1.45}.nmx dt{font-weight:800;color:#d9c9ff}.nmx dd{margin:0}' +
    '.nmx .exbtn{align-self:flex-start}.nmx .exbox{width:100%}' +
    '.nready{list-style:none;padding:0;margin:6px 0 0;display:grid;gap:6px;font-size:17px}' +
    '.fmode.m9{background:linear-gradient(90deg,#283a7a,#47307a)}' +
    '.cdnight{color:inherit;text-decoration:underline;text-underline-offset:3px}.cdnight:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}' +
    '.nsheet{display:none}' +
    '@media (max-width:700px){.nmixg{grid-template-columns:1fr}.nmx dl{grid-template-columns:1fr;gap:0 0}.nmx dd{margin-bottom:4px}}' +
    '@media print{body:has(.nsheet) #app>:not(.nsheet),body:has(.nsheet)>:not(main){display:none!important}' +
    '.psheet.nsheet{display:block;font:10pt/1.3 system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '.nsheet h1{font-size:17pt;margin:0 0 2pt}.nsheet .nsub{margin:0 0 6pt;color:#333}.nsheet h2{font-size:12.5pt;margin:8pt 0 3pt;border-bottom:1.5px solid #000;padding-bottom:1pt;break-after:avoid;page-break-after:avoid}' +
    '.nsheet ul{margin:0;padding-left:15pt}.nsheet li{margin:1pt 0}.nsheet b{color:#000}' +
    '.nsheet .pcls{columns:2;column-gap:16pt;padding-left:0;list-style:none}.nsheet .pcls li{break-inside:avoid;page-break-inside:avoid;margin:0 0 3pt}.nsheet .pcls i{color:#333}' +
    '.nsheet .pmix{columns:2;column-gap:16pt}.nsheet .pmx{break-inside:avoid;page-break-inside:avoid;margin:0 0 5pt}.nsheet .pmx b.t{display:block;font-size:10.5pt}' +
    '.nsheet .pmx div{padding-left:8pt}@page{margin:.5in .55in}}';
  function nightCss() { if (document.getElementById('nightcss')) return; var st = document.createElement('style'); st.id = 'nightcss'; st.textContent = NIGHT_CSS; document.head.appendChild(st); }
  function nightN1() { var n = 0; TEST_MIX.forEach(function (m) { n += m[1]; }); return n; }
  /* one-line label for a class-vs-real note: its first bold phrase, or its first sentence */
  function nightLabel(lead) {
    var m = /^<b>([^<]+)<\/b>/.exec(lead), t = m ? m[1] : ptext(lead).split(/\.\s/)[0];
    return t.replace(/[:.]\s*$/, '').trim();
  }
  function nightFirst(html) {
    var t = ptext(html), re = /[.!?](\s|$)/g, m, end = t.length;
    while ((m = re.exec(t))) { if (!/(^|[\s.])[A-Z]\.$/.test(t.slice(0, m.index + 1))) { end = m.index + 1; break; } } /* not after U.S. */
    t = t.slice(0, end);
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function nightClass() {
    var out = [];
    openUnits().forEach(function (u) {
      var items = [];
      (u.notes || []).forEach(function (sec) { sec[1].forEach(function (x) { var p = pairOf(x); if (p) { p.sec = plain(sec[0]); items.push(p); } }); });
      if (items.length) out.push({ u: u, items: items });
    });
    return out;
  }
  function nightMixes() { return NIGHT_MIX.filter(function (m) { return unitOpen(m.u); }); }
  function nightCheckQs() {
    var idx = bankIndex(), taken = {}, qs = [], mq = store.mq || {};
    Object.keys(mq).filter(function (k) { return idx[k]; }).sort(function (a, b) { return mq[b].w - mq[a].w || mq[a].t - mq[b].t; }).slice(0, 10)
      .forEach(function (k) { taken[k] = 1; qs.push(fromBank(idx[k][0], idx[k][1])); });
    var mine = qs.length;
    if (mine) {
      weakUnits(3).forEach(function (u) { if (qs.length < 10) qs = qs.concat(styleTake(u.id, 2).filter(function (q) { return !taken[q.key]; })); });
    }
    if (qs.length < 10) openMix(TEST_MIX).forEach(function (m) { qs = qs.concat(styleTake(m[0], 2)); });
    var first = qs.slice(0, mine), rest = shuffle(dedupe(qs.slice(mine))).filter(function (q) { return !taken[q.key]; });
    return { qs: shuffle(dedupe(first.concat(rest)).slice(0, 10)), mine: mine };
  }
  function nightCheck() {
    nightCss();
    var D = nightCheckQs();
    page('🌙 Last check: 10 questions', D.mine ? 'Starting with ' + (D.mine === 1 ? 'the question' : 'the ' + D.mine + ' questions') + ' on your try-again list, then your weakest units. You see why after each one.' : 'A mixed set from every unit, written the way your teacher writes his tests. You see why after each one.', ['#night', 'Night before the final'], '<div class="card" id="qz"></div>');
    var box = document.getElementById('qz');
    function extra() {
      return '<div class="card inner"><h3>Next</h3><p>Warm up for the last part of the final: <a class="chipbtn on" href="#partid/label">🏷️ Label 3 pictures</a> <a class="chipbtn" href="#partid">🔎 Part ID word-bank quiz</a></p>' +
        '<p class="small" style="margin:0">Then close the books and get some sleep. <a href="#night">Back to the night-before page</a></p></div>';
    }
    (function go() { runQuiz(box, nightCheckQs().qs, { id: 'night', back: '#night', again: go, byUnit: true, extra: extra }); })();
  }
  function nightPage(sub) {
    if (sub === 'check') return nightCheck();
    nightCss();
    var N1 = nightN1(), fb = best('finaltest'), d = daysLeft(), idx0 = bankIndex(), mc = Object.keys(store.mq || {}).filter(function (k) { return idx0[k]; }).length;
    var facts = [
      '<b>' + (N1 + 10) + ' questions</b> in all.',
      '<b>Part 1: ' + N1 + ' questions from every unit</b>, Units 1 to 9: multiple choice, true or false, and mark all that apply, written the way your teacher writes his tests.',
      '<b>Part 2, at the end: 10 Part ID questions</b> with a word bank. Name the part, tool, or dashboard light in each picture.'
    ];
    var tips = [
      'Give <b>your class’s answer</b>, the one your teacher taught, even where a real car is different.',
      'True or false: if <b>any part</b> of the sentence is wrong, the whole thing is false.',
      'Read <b>every</b> choice before you pick. “All of the above” or “A or C” can be the right one. Mark all that apply: mark every right answer and nothing extra.'
    ];
    var s1talk = 'What the final looks like. ' + facts.map(ptext).join(' ') + ' Test tips. ' + tips.map(ptext).join(' ');
    var s1 = '<div class="card nsec"><h3>📋 What the final looks like ' + sayBtn(s1talk, 'Read') + '</h3><ul class="nfacts">' + facts.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' +
      '<div class="ntips"><b>3 test tips</b><ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div></div>';
    var cl = nightClass(), nCl = 0, clTalk = [];
    var clHtml = cl.map(function (g) {
      nCl += g.items.length;
      return '<div class="nunit">Unit ' + g.u.n + ': ' + esc(g.u.name) + '</div><ul class="ncls">' + g.items.map(function (p) {
        var lbl = p.lead ? nightLabel(p.lead) : (p.sec || ''), real = nightFirst(p.real);
        clTalk.push((lbl ? lbl + '. ' : '') + 'For your class: ' + plain(p.cls) + ' ' + p.rl + ': ' + plain(real));
        return '<li>' + (lbl ? '<span class="nlbl">' + esc(lbl) + ':</span> ' : '') + '📚 ' + p.cls + '<span class="nreal">🚗 ' + esc(p.rl) + ': ' + esc(real) + '</span></li>';
      }).join('') + '</ul>';
    }).join('');
    var s2 = nCl ? '<div class="card nsec"><h3>📚 Answer it your class’s way ' + sayBtn('Answer it your class’s way. On the final, the class answer counts. ' + clTalk.join(' '), 'Read') + '</h3>' +
      '<p style="margin:0 0 4px">In these ' + nCl + ' places, your teacher’s answer is different from a real car. <b>On the final, the class answer counts.</b> The 🚗 line is the real-car fact, for later.</p>' + clHtml +
      '<p class="rtip noprint" style="margin-bottom:0"><a href="#class">Both sides in full</a> · <a href="#class/quiz">Drill: answer it your class’s way</a></p></div>' : '';
    var mx = nightMixes(), mxTalk = [];
    var mxHtml = mx.map(function (m) {
      mxTalk.push(m.t + '. ' + m.rows.map(function (r) { return plain(r[0]) + ': ' + plain(r[1]); }).join(' '));
      return '<div class="nmx"><h4>' + esc(m.t) + '</h4><dl>' + m.rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>' +
        (CC.ex && CC.ex.byId(m.ex) ? CC.ex.btn(m.ex, true, true) : '') + '</div>';
    }).join('');
    var s3 = mx.length ? '<div class="card nsec"><h3>🔀 Mix-ups to keep straight ' + sayBtn('Mix-ups to keep straight. ' + mxTalk.join(' '), 'Read') + '</h3>' +
      '<p class="small" style="margin:0 0 10px">The pairs students confuse most. Tap ▶ Show me to watch a short animation.</p><div class="nmixg">' + mxHtml + '</div></div>' : '';
    var s4txt = mc ? 'Ten questions, starting with ' + (mc === 1 ? 'the 1 question' : 'the ' + Math.min(mc, 10) + ' questions') + ' on your try-again list, then your weakest units.' : 'Ten mixed questions from every unit, written the way your teacher writes his tests.';
    var s4 = '<div class="card nsec"><h3>✅ Last check: 10 questions ' + sayBtn('Last check. ' + s4txt + ' After each one you see why, and what you missed is shown next to the right answer.', 'Read') + '</h3>' +
      '<p style="margin:0 0 4px">' + esc(s4txt) + ' You see why after each one.' + (best('night') !== undefined ? ' <span class="pill">Best: ' + best('night') + '%</span>' : '') + '</p>' +
      '<div class="actions"><a class="btn primary" href="#night/check">Start the last check →</a></div></div>';
    var s5 = '<div class="card nsec"><h3>🔎 Part ID warm-up ' + sayBtn('Part ID warm-up. The last 10 questions of the final are Part ID with a word bank. Label 3 whole pictures, or take the word-bank quiz.', 'Read') + '</h3>' +
      '<p style="margin:0 0 4px">The last 10 questions of the final. Warm up with a word bank, like the test.</p>' +
      '<div class="actions"><a class="btn" href="#partid/label">🏷️ Label 3 pictures</a><a class="btn" href="#partid">🔎 Word-bank quiz</a></div></div>';
    var ready = ['😴 Go to bed on time. Sleep helps you remember more than one more hour of studying.', '🍳 Eat breakfast before the test.', '✏️ Bring a pencil, and charge your Chromebook.', '🧘 Stuck on a question? Skip it, answer the rest, then come back.'];
    var s6 = '<div class="card nsec"><h3>💙 You’re ready ' + sayBtn('You’re ready. ' + (fb !== undefined ? 'Your best practice test: ' + fb + ' percent. ' : '') + ready.map(function (r) { return r.replace(/^\S+\s/, ''); }).join(' ') + ' Good luck.', 'Read') + '</h3>' +
      (fb !== undefined ? '<p style="margin:0 0 4px">Your best practice test: <b>' + fb + '%</b>. ' + (fb >= 80 ? 'That’s strong.' : 'Every practice test made you better at this one.') + '</p>' : '') +
      '<ul class="nready">' + ready.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul><p style="margin:10px 0 0">Good luck. You’ve got this.</p></div>';
    /* the printout: sections 1 to 3 only, plain and small */
    var sheet = '<div class="psheet nsheet"><h1>🌙 Car Care Essentials: the night before the final</h1><p class="nsub">' + (N1 + 10) + ' questions: ' + N1 + ' from every unit, then 10 Part ID with a word bank.</p>' +
      '<h2>What the final looks like</h2><ul>' + facts.map(function (f) { return '<li>' + f + '</li>'; }).join('') + tips.map(function (t) { return '<li>Tip: ' + t + '</li>'; }).join('') + '</ul>' +
      (nCl ? '<h2>Answer it your class’s way (the class answer counts)</h2><ul class="pcls">' + cl.map(function (g) {
        return g.items.map(function (p) { var lbl = p.lead ? nightLabel(p.lead) : (p.sec || ''); return '<li><b>U' + g.u.n + (lbl ? ' ' + esc(lbl) : '') + ':</b> ' + p.cls + ' <i>(Real car: ' + esc(nightFirst(p.real)) + ')</i></li>'; }).join('');
      }).join('') + '</ul>' : '') +
      (mx.length ? '<h2>Mix-ups to keep straight</h2><div class="pmix">' + mx.map(function (m) { return '<div class="pmx"><b class="t">' + esc(m.t) + '</b>' + m.rows.map(function (r) { return '<div><b>' + esc(r[0]) + ':</b> ' + r[1] + '</div>'; }).join('') + '</div>'; }).join('') + '</div>' : '') + '</div>';
    page('🌙 Night before the final', 'A short, calm last look. Not a cram session.' + (d === 1 ? ' Your final is tomorrow.' : d === 0 ? ' Your final is today.' : ''), ['#final', 'Final Exam Review'],
      '<div class="actions" style="margin-top:0"><button type="button" class="btn" id="nprint">🖨️ Print sections 1 to 3</button>' + sayBtn('Night before the final. A short, calm last look. Six parts: what the final looks like, answer it your class’s way, mix-ups to keep straight, a last check of 10 questions, a Part ID warm-up, and you’re ready.', 'Read') + '</div>' +
      s1 + s2 + s3 + s4 + s5 + s6 +
      '<div class="actions"><a class="btn ghost" href="#final">Final Exam Review</a><a class="btn ghost" href="#">Home</a></div>' + sheet);
    document.getElementById('nprint').onclick = function () { stopTalk(); window.print(); };
  }
  function route() {
    stopTalk();
    var h = location.hash.replace(/^#/, ''), parts = h.split('/');
    if (parts[0] === 'classgames' || parts[0] === 'solo' || /^join/.test(parts[0])) return classPack(parts[0] === 'classgames' ? 'host' : parts[0] === 'solo' ? 'solo' : 'join');
    switch (parts[0]) {
      case 'u': return unitPage(parts[1], parts[2] || '');
      case 'cards': return cards(parts[1]);
      case 'quiz': return quiz(parts[1]);
      case 'final': return finalReview(parts[1], parts[2]);
      case 'ready': return readyPage();
      case 'print': return printPage(parts[1]);
      case 'progress': return progressPage();
      case 'class': return classPage(parts[1]);
      case 'study': return studyPage();
      case 'partid': return partIdRound(parts[1]);
      case 'parts': return partsPage(parts[1], parts[2]);
      case 'order': return orderPage(parts[1]);
      case 'sort': return sortPage(parts[1]);
      case 'vin': return vinPage();
      case 'tirecode': return tirePage();
      case 'oilgrade': return oilPage();
      case 'tools': return toolsPage();
      case 'bench': return benchPage();
      case 'dash': return dashPage();
      case 'explain': return explainPage();
      case 'sim': return simPage(parts[1]);
      case 'play': return playPage(parts[1]);
      case 'arcade': case 'present': return kitTool(parts);
      case 'go': return home(parts.slice(1));
      case 'all': return homeAll();
      case 'night': return nightPage(parts[1]);
      default: return home();
    }
  }
  window.addEventListener('hashchange', route);
  CC.units.sort(function (a, b) { return a.n - b.n; });
  speedBtn();
  nightCss();
  route();
})();
