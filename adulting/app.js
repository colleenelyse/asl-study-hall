/* Adulting of the Day (asl.cool/adulting). Colleen's brief: dev/adulting-brief.md; content format: dev/adulting/SCHEMA.md.
   Content comes from /adulting/content.json (the Worker sends ONLY approved lessons; with ?preview=1 and her password cookie, drafts too).
   Everything a student does (saved, explored cards, settings) stays in this browser. No sign-in. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LS = 'adulting-me', A11Y = 'adulting-a11y';
  var DB = null, L = {}, TH = {}, BYDATE = {}, LESSON_THEME = {}, CATS = {}, PREVIEW = false, INDEX = null;
  var ME = { saved: { lessons: [], cards: [] }, explored: {}, knew: {}, rate: {}, rskip: {} };
  try { Object.assign(ME, JSON.parse(localStorage.getItem(LS) || '{}')); } catch (e) {}
  ME.rate = ME.rate || {}; ME.rskip = ME.rskip || {};
  function saveMe() { try { localStorage.setItem(LS, JSON.stringify(ME)); } catch (e) {} }
  var A = { theme: 'auto', size: 100, motion: 'auto' };
  try { Object.assign(A, JSON.parse(localStorage.getItem(A11Y) || '{}')); } catch (e) {}

  // ---------- helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function md(t) {
    return String(t || '').split(/\n\s*\n/).map(function (p) {
      var lines = p.split('\n'), out = '', list = [];
      lines.forEach(function (ln) { if (/^\s*- /.test(ln)) list.push('<li>' + inline(ln.replace(/^\s*- /, '')) + '</li>'); else { if (list.length) { out += '<ul>' + list.join('') + '</ul>'; list = []; } if (ln.trim()) out += inline(ln) + ' '; } });
      var body = out.trim() ? '<p>' + out.trim() + '</p>' : '';
      return body + (list.length ? '<ul>' + list.join('') + '</ul>' : '');
    }).join('');
  }
  function mdInline(t) { return md(t).replace(/^<p>|<\/p>$/g, ''); }
  function spk(small) { return '<button class="spk' + (small ? ' sm' : '') + '" type="button" data-spk aria-label="Read this aloud" title="Read this aloud">🔊</button>'; }
  var H = { esc: esc, md: mdInline, spk: spk };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var TODAY = iso(new Date());
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function longDate(s) { var d = parse(s); return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); }
  var TYPES = { vocab: ['📖', 'Word of the Week'], 'life-skill': ['🧭', 'Life Skill'], 'how-to': ['🛠️', 'How To'], wwyd: ['🤷', 'What Would You Do?'], 'what-if': ['❓', 'What Happens If…?'], 'good-to-know': ['💡', 'Good to Know'], myth: ['🧐', 'Common Misconception'] };
  var JUR = { il: '📍 Illinois', us: '🇺🇸 United States law', varies: '🗺️ Varies by state' };
  function tc(lid) { var t = TH[LESSON_THEME[lid]]; return t && t.color ? t.color : 'var(--acc)'; }
  function base() { return location.origin + location.pathname; }
  function link(h) { return base() + (PREVIEW ? '?preview=1' : '') + h; }
  function announce(msg) { var r = $('#live'); if (!r) { r = document.createElement('div'); r.id = 'live'; r.className = 'sr'; r.setAttribute('aria-live', 'polite'); document.body.appendChild(r); } r.textContent = ''; setTimeout(function () { r.textContent = msg; }, 30); }
  function copy(text, done) { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(done, function () { prompt('Copy this link:', text); }); }

  // ---------- data ----------
  function load() {
    PREVIEW = /[?&]preview=1/.test(location.search);
    var tq = (location.search.match(/[?&]today=(\d{4}-\d\d-\d\d)/) || [])[1];      // her preview only: pretend it's another day (to test the vote)
    fetch('content.json' + (PREVIEW ? '?preview=1' + (tq ? '&today=' + tq : '') : ''), { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      DB = d; PREVIEW = !!d.preview; if (PREVIEW && d.today) TODAY = d.today;
      (d.categories || []).forEach(function (c) { CATS[c.id] = c; });
      (d.lessons || []).forEach(function (l) { L[l.id] = l; });
      (d.themes || []).forEach(function (t) { TH[t.id] = t; (t.days || []).forEach(function (id) { if (!LESSON_THEME[id]) LESSON_THEME[id] = t.id; }); });
      (d.schedule || []).forEach(function (s) { if (L[s.lesson]) { BYDATE[s.date] = s; LESSON_THEME[s.lesson] = s.theme || LESSON_THEME[s.lesson]; } });
      buildIndex(); route();
    }).catch(function () { $('#main').innerHTML = '<div class="panel"><h1>We couldn\'t load the lessons</h1><p>Check your internet connection and reload the page.</p></div>'; });
  }
  function lessons() { return Object.keys(L).map(function (k) { return L[k]; }); }

  // ---------- schedule ----------
  function featured() {      // today's entry, or the most recent one before today (weekends, breaks)
    if (BYDATE[TODAY]) return { s: BYDATE[TODAY], today: true };
    var past = Object.keys(BYDATE).filter(function (d) { return d < TODAY; }).sort();
    return past.length ? { s: BYDATE[past[past.length - 1]], today: false } : null;
  }
  function weekOf(dateStr) { var d = parse(dateStr); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); }      // that week's Monday
  function wordOfWeek() {
    var f = featured(); if (!f) return null; var mon = parse(weekOf(f.s.date));
    for (var i = 0; i < 5; i++) { var d = new Date(mon); d.setDate(mon.getDate() + i); var s = BYDATE[iso(d)]; if (s && iso(d) <= TODAY && L[s.lesson] && L[s.lesson].type === 'vocab') return L[s.lesson]; }
    return null;
  }

  // ---------- search ----------
  var STOP = 'a an the i my me to of and or is it in on for do does did what whats how can could if im am be was are with your you that this so at by from get got just about when should would will there their they them we our us its as has have had not no but'.split(' ');
  var SYN = { hit: ['accident', 'crash'], crash: ['accident', 'collision'], crashed: ['accident'], wreck: ['accident'], fender: ['accident'], cop: ['police', 'officer'], cops: ['police', 'officer'], police: ['officer', 'pulled', 'traffic'], lights: ['pulled', 'police'], ticket: ['citation', 'pulled'], check: ['paycheck', 'pay'], paycheck: ['pay', 'withholding'], taken: ['withholding', 'deduction'], taxes: ['tax', 'withholding'], toilet: ['overflowing', 'shutoff'], leak: ['pipe', 'water', 'gas'], flood: ['water', 'pipe', 'burst'], water: ['shutoff', 'pipe'], power: ['outage', 'electricity'], lights_out: ['outage'], smell: ['gas', 'leak'], egg: ['gas'], doctor: ['health', 'copay', 'medical'], hospital: ['medical', 'bill', 'emergency'], er: ['emergency'], sick: ['health', 'insurance', 'calling'], bill: ['medical', 'charge', 'payment'], quit: ['notice', 'giving'], quitting: ['notice'], boss: ['manager', 'job', 'work'], job: ['work', 'employer', 'paycheck'], work: ['job', 'employer'], '26': ['parents', 'turning'], parents: ['26'], money: ['pay', 'cost'], broke: ['afford'], cant: ['afford'], afford: ['cost', 'pay'], car: ['auto', 'vehicle'], auto: ['car'], insurance: ['coverage', 'policy'], cash: ['money'] };
  function stem(w) { if (w.length > 4) { if (/ies$/.test(w)) return w.slice(0, -3) + 'y'; if (/ing$/.test(w) && w.length > 5) return w.slice(0, -3); if (/ed$/.test(w) && w.length > 5) return w.slice(0, -2); if (/es$/.test(w) && !/(ss|us)es$/.test(w)) return w.slice(0, -1).replace(/e$/, ''); if (/s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1); } return w; }
  function words(s) { return String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$ ]+/g, ' ').split(/\s+/).filter(Boolean); }
  function toks(s) { return words(s).map(stem); }
  function lev(a, b, max) { if (Math.abs(a.length - b.length) > max) return max + 1; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var c = [i], m = i; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < m) m = c[j]; } if (m > max) return max + 1; p = c; } return p[b.length]; }
  function strength(q, set) {
    if (set[q]) return 1; var best = 0;
    for (var t in set) {
      if (q.length >= 3 && t.indexOf(q) === 0) best = Math.max(best, .75);
      else if (t.length >= 4 && q.indexOf(t) === 0) best = Math.max(best, .6);
      else if (q.length >= 4 && Math.abs(t.length - q.length) <= 2) { var d = lev(q, t, 2); if (d === 1) best = Math.max(best, .6); else if (d === 2 && q.length >= 7) best = Math.max(best, .4); }
    }
    return best;
  }
  function set(arr) { var o = {}; arr.forEach(function (w) { o[w] = 1; }); return o; }
  function buildIndex() {
    INDEX = lessons().map(function (l) {
      var th = TH[LESSON_THEME[l.id]], v = l.vocab || {};
      var f = [
        [10, set(toks(l.title + ' ' + l.calTitle + ' ' + (v.word || '')))],
        [8, set(toks((l.keywords || []).join(' ')))],
        [3, set(toks(l.hook + ' ' + (v.def || '') + ' ' + (l.categories || []).map(function (c) { return CATS[c] ? CATS[c].name : ''; }).join(' ') + ' ' + (th ? th.name : '')))],
        [2, set(toks(l.intro + ' ' + (l.funFact || '') + ' ' + (v.why || '') + ' ' + (v.examples || []).join(' ') + ' ' + (l.blocks || []).map(function (b) { return (b.title || '') + ' ' + (b.text || '') + ' ' + (b.steps || []).join(' ') + ' ' + (b.do || []).join(' ') + ' ' + (b.dont || []).join(' '); }).join(' ')))]
      ];
      var cards = (l.cards || []).map(function (c) { return { c: c, f: [[5, set(toks(c.front))], [2, set(toks(c.back))], [1.5, set(toks((c.example || '') + ' ' + (c.warning || '')))]] }; });
      var phrases = (l.phrases || []).map(function (p) { return toks(p).filter(function (w) { return STOP.indexOf(w) < 0; }); });
      return { l: l, f: f, cards: cards, phrases: phrases };
    });
  }
  function scoreFields(qs, fields) {
    var total = 0, hit = 0;
    qs.forEach(function (q) { var best = 0; fields.forEach(function (fw) { var s = strength(q.t, fw[1]) * fw[0] * q.w; if (s > best) best = s; }); total += best; if (best > 0) hit++; });
    return { s: total, hit: hit };
  }
  function search(query) {
    var raw = toks(query), main = raw.filter(function (w) { return STOP.indexOf(w) < 0; });
    if (!main.length) main = raw; if (!main.length) return [];
    var qs = main.map(function (t) { return { t: t, w: 1 }; });
    main.forEach(function (t) { (SYN[t] || []).forEach(function (s) { s = stem(s); if (!qs.some(function (q) { return q.t === s; })) qs.push({ t: s, w: .55 }); }); });
    var out = [];
    INDEX.forEach(function (d) {
      var ls = scoreFields(qs, d.f), bestCard = null, bc = 0;
      d.cards.forEach(function (c) { var s = scoreFields(qs, c.f).s; if (s > bc) { bc = s; bestCard = c.c; } });
      var ph = 0; d.phrases.forEach(function (p) { if (!p.length) return; var m = main.filter(function (q) { return strength(q, set(p)) >= .6; }).length / main.length; if (m > ph) ph = m; });
      var score = ls.s + bc * .8 + (ph >= .5 ? 14 * ph : 0);
      if (score >= 3) out.push({ l: d.l, score: score, card: bc >= 4 ? bestCard : null });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    var top = out.length ? out[0].score : 0;
    return out.filter(function (r) { return r.score >= Math.max(3, top * .2); });      // drop weak matches far below the best one
  }
  function markup(text, query) {
    var t = esc(text), ws = words(query).filter(function (w) { return w.length > 2 && STOP.indexOf(w) < 0; });
    ws.forEach(function (w) { t = t.replace(new RegExp('\\b(' + stem(w).replace(/[^a-z0-9]/g, '') + '[a-z]*)', 'gi'), '<mark>$1</mark>'); });
    return t;
  }

  // ---------- views ----------
  function setNav(n) { $$('[data-nav]').forEach(function (a) { if (a.dataset.nav === n) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  function page(html, nav, title) {
    if (window.Speak) Speak.stop();
    if (POD_NOW) { POD_NOW.stop(); POD_NOW = null; }
    document.body.classList.remove('present'); var p = $('.pres'); if (p) p.remove();
    $('#main').innerHTML = (PREVIEW ? '<div class="preview">👀 Preview: you are seeing drafts too. Students only see lessons marked Approved.</div>' : '') + html;
    setNav(nav); document.title = (title ? title + ' · ' : '') + 'Adulting of the Day';
  }
  function themeChip(tid) { var t = TH[tid]; return t ? '<a class="chip theme" style="--tc:' + esc(t.color) + '" href="#/week/' + esc(t.id) + '">' + esc(t.icon || '') + ' ' + esc(t.name) + '</a>' : ''; }
  function statusChip(l) { return PREVIEW && l.status !== 'approved' ? '<span class="chip st">' + esc(l.status || 'draft') + '</span>' : ''; }

  // ---------- the student vote (next week's theme) ----------
  var VK = 'adulting-vote';
  function myVote() { try { var v = JSON.parse(localStorage.getItem(VK) || '{}'); return v.date === TODAY ? v.theme : ''; } catch (e) { return ''; } }
  function deviceId() { var k = 'adulting-device', d = ''; try { d = localStorage.getItem(k) || ''; } catch (e) {} if (!/^[a-z0-9]{12,40}$/.test(d)) { d = ''; var a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (x, i) { a[i] = Math.random() * 256; }); a.forEach(function (x) { d += (x % 36).toString(36); }); try { localStorage.setItem(k, d); } catch (e) {} } return d; }
  function shortDate(s) { var d = parse(s); return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate(); }
  function voteHtml(msg) {
    var v = DB.vote; if (!v) return PREVIEW && DB.voteWhy ? '<section class="panel vote"><p class="mute" style="margin:0">🗳️ <b>Preview note (only you see this):</b> no student vote this week. ' + esc(DB.voteWhy === 'off' ? 'Voting is turned off in your admin page.' : DB.voteWhy) + '</p></section>' : '';
    var mine = myVote(), last = TODAY >= v.closes;
    return '<section class="panel vote" id="votep" data-say><div class="saywrap"><div><h2>🗳️ You choose: what should next week be about?</h2>' +
      '<p style="margin:0 0 4px">Next week starts ' + esc(shortDate(v.target)) + '. ' + (last ? 'Today is the last day to vote.' : 'You can vote once a day until Friday.') + ' The topic with the most votes wins.</p>' +
      (v.test ? '<p class="mute small" style="margin:0">Preview: voting is turned off, so practice votes here aren\'t counted.</p>' : '') + '</div>' + spk() + '</div>' +
      '<div class="vchoices" role="group" aria-label="Choices for next week">' + v.choices.map(function (c) {
        return '<button type="button" class="vopt' + (mine === c.id ? ' on' : '') + '" style="--tc:' + esc(c.color || 'var(--acc)') + '" data-vote="' + esc(c.id) + '" aria-pressed="' + (mine === c.id) + '"><span class="vic" aria-hidden="true">' + esc(c.icon || '🗂️') + '</span><span><b>' + esc(c.name) + '</b><span class="vd">' + esc(c.description) + '</span>' + (mine === c.id ? '<span class="vck">✓ Your vote today</span>' : '') + '</span></button>';
      }).join('') + '</div><p class="vmsg" aria-live="polite">' + (msg || (mine ? 'Thanks for voting! ' + (last ? 'Voting closes tonight.' : 'Come back tomorrow to vote again.') + ' You can change today\'s vote until midnight.' : '')) + '</p></section>';
  }
  function castVote(id, btn) {
    var v = DB.vote, c = v && v.choices.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    var done = function () { try { localStorage.setItem(VK, JSON.stringify({ date: TODAY, theme: id })); } catch (e) {} var p = $('#votep'); if (p) { p.outerHTML = voteHtml(); var nb = $('#votep [data-vote="' + id + '"]'); if (nb) nb.focus(); } announce('You voted for ' + c.name + '.'); };
    if (v.test) return done();
    btn.disabled = true;
    fetch('api/vote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ theme: id, device: deviceId() }) }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.ok) done(); else { btn.disabled = false; $('#votep .vmsg').textContent = d.error || 'That vote didn\'t go through. Try again.'; }
    }).catch(function () { btn.disabled = false; $('#votep .vmsg').textContent = 'That vote didn\'t go through. Check your internet and try again.'; });
  }

  /* 2026-12-12 home chooser (kit/path.js): one question at a time; the old full home page is #/all ("View everything") */
  function viewHome(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return viewAll();
    if (!window.KPATH) return viewAll();
    var f = featured(), tl = f && L[f.s.lesson], w = wordOfWeek(), all = lessons();
    function plain(x) { var d = document.createElement('div'); d.innerHTML = inline(x || ''); return esc(d.textContent); }
    function tileOf(l) { var ty = TYPES[l.type] || TYPES['good-to-know']; return { href: '#/l/' + l.id, icon: esc(l.icon || ty[0]), name: esc(l.title) + statusChip(l), sub: plain(l.hook) }; }
    function life(key, icon, label, sub, cats) {
      var list = all.filter(function (l) { return l.type !== 'vocab' && (l.categories || []).some(function (c) { return cats.indexOf(c) >= 0; }); });
      if (!list.length) return null;
      var items = list.slice(0, 8).map(tileOf);
      cats.forEach(function (c) { if (CATS[c]) items.push({ href: '#/browse/' + c, icon: esc(CATS[c].icon), name: 'See everything in ' + esc(CATS[c].name), sub: 'Every lesson on this topic' }); });
      return { key: key, icon: icon, label: label, sub: sub, title: label, items: items };
    }
    var events = [
      life('job', '💼', 'My first job', 'Paychecks, calling in sick, and benefits', ['jobs']),
      life('money', '💳', 'My own money', 'A debit card, payment apps, saving, and credit', ['money', 'credit']),
      life('car', '🚗', 'Driving and a car', 'Insurance, crashes, and what to do', ['cars']),
      life('home', '🏠', 'Taking care of a place', 'Laundry, leaks, power outages, and renting', ['household', 'laundry', 'housing', 'living']),
      life('health', '🩺', 'Doctor visits and insurance', 'Copays, health insurance, and where to get care', ['health', 'insurance']),
      life('food', '🛒', 'Cooking and groceries', 'Food labels, safe cooking, and shopping on a budget', ['food', 'grocery']),
      life('safe', '🎣', 'Staying safe online and off', 'Scams, phishing, and emergencies', ['scams', 'safety']),
      { key: 'other', href: '#/browse', icon: '🗂️', label: 'Something else', sub: 'See every topic' }].filter(Boolean);
    var tree = { q: 'What are you getting ready for?', opts: [
      DB.vote ? { key: 'vote', icon: '🗳️', label: 'Pick next week’s topic', sub: 'Vote once a day until Friday', title: 'Vote for next week', items: [], html: voteHtml() } : null,
      { key: 'life', icon: '🧭', label: 'Something coming up in my life', sub: 'A job, a car, my own money, and more', next: { q: 'What is coming up?', opts: events } },
      { key: 'find', href: '#/search', icon: '🔎', label: 'I have a question', sub: 'Search every lesson' },
      { key: 'explore', icon: '🎲', label: 'Nothing special: just exploring', sub: 'Surprise me, the calendar, and every topic', title: 'Just exploring', items: [
        { href: '#/surprise', icon: '🎲', name: 'Surprise me', sub: 'Open a random lesson' },
        w ? { href: '#/l/' + w.id, icon: '📖', name: 'Word of the Week: ' + esc(w.vocab.word), sub: plain(w.vocab.def) } : null,
        { href: '#/calendar', icon: '📅', name: 'Calendar', sub: 'Every past lesson, day by day' },
        { href: '#/browse', icon: '🗂️', name: 'Browse by topic', sub: 'Themed weeks and every topic' },
        { href: '#/saved', icon: '⭐', name: 'Saved', sub: (ME.saved.lessons.length + ME.saved.cards.length) + ' saved' },
        { href: '#/suggest', icon: '💬', name: 'I wish I knew…', sub: 'Tell us what to teach. No name needed.' }].filter(Boolean) },
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board', title: 'For teachers', items: [
        tl ? { href: '#/l/' + tl.id + '?from=' + f.s.date, icon: esc(tl.icon || '📅'), name: 'Today’s lesson: ' + esc(tl.title), sub: 'Open it on the board' } : null,
        tl && (tl.cards || []).length ? { href: '#/present/' + tl.id, icon: '🖥️', name: 'Present today’s cards', sub: 'One card at a time, big on the board' } : null,
        { href: '#/calendar', icon: '📅', name: 'Calendar', sub: 'Pick any past lesson' },
        { href: 'teachers.html', icon: '📄', name: 'Teacher guide', sub: 'One page: using this site in class' }].filter(Boolean) }
    ] };
    var top = tl ? '<a class="panel" href="#/l/' + esc(tl.id) + '?from=' + f.s.date + '" style="display:flex;gap:14px;align-items:center;text-decoration:none;color:inherit;border:2px solid ' + tc(tl.id) + ';margin-bottom:14px"><span style="font-size:36px" aria-hidden="true">' + esc(tl.icon || '📅') + '</span><span style="flex:1"><span class="mute">' + (f.today ? '▶ Today · ' + esc(longDate(TODAY)) : '▶ Latest · ' + esc(longDate(f.s.date))) + '</span><br><b style="font-size:1.15rem">' + esc(tl.title) + '</b><br><span class="mute">' + inline(tl.hook) + '</span></span><span class="kp-fo" aria-hidden="true" style="font-weight:800">Find out →</span></a>' : '';
    page(KPATH.render({ base: '#/go', all: '#/all', key: 'adulting', path: path || [], tree: tree, top: top }), 'home');
  }
  function viewAll() {
    var f = featured(), l = f && L[f.s.lesson], w = wordOfWeek(), h = '';
    if (l) {
      var ty = TYPES[l.type] || TYPES['good-to-know'];
      h += '<section class="hero"><div class="today" style="--tc:' + tc(l.id) + '" data-say>' +
        '<div class="big-ic" aria-hidden="true">' + esc(l.icon || ty[0]) + '</div>' +
        '<div class="date">' + (f.today ? 'Today · ' + esc(longDate(TODAY)) : 'Latest · ' + esc(longDate(f.s.date))) + '</div>' +
        '<div class="chips" style="margin-top:8px">' + themeChip(f.s.theme) + (f.s.voted ? '<span class="chip">🗳️ Students voted for this week</span>' : '') + '<span class="chip">' + ty[0] + ' ' + ty[1] + '</span>' + statusChip(l) + '</div>' +
        '<p class="hook">' + inline(l.hook) + '</p><p style="font-size:1.1rem;margin:0 0 6px"><b>' + esc(l.title) + '</b></p>' +
        '<div class="row" style="margin-top:14px"><a class="btn pri big" href="#/l/' + esc(l.id) + '?from=' + f.s.date + '">Find out →</a>' + spk() + '</div>' +
        (f.today ? '' : '<p class="mute" style="margin:12px 0 0">No new entry today, so here\'s the latest one.</p>') + '</div>';
      h += '<div class="wotw">' + (w ? '<div class="lab">📖 Word of the Week</div><div class="saywrap" data-say><div><p class="word">' + esc(w.vocab.word) + '</p><div class="pron">' + esc(w.vocab.say || '') + (w.vocab.pos ? ' · <i>' + esc(w.vocab.pos) + '</i>' : '') + '</div></div><button class="spk" type="button" data-pron="' + esc(w.vocab.word) + '" aria-label="Say the word" title="Say the word">🗣️</button></div>' +
        '<div class="saywrap" data-say style="margin-top:10px"><p style="margin:0">' + inline(w.vocab.def) + '</p>' + spk(1) + '</div><div style="margin-top:auto;padding-top:14px"><a class="btn" href="#/l/' + esc(w.id) + '">Learn the word →</a></div>'
        : '<div class="lab">📖 Word of the Week</div><p class="mute">A new word every Monday.</p>') + '</div></section>';
    } else {
      h += '<section class="panel"><h1>Adulting of the Day</h1><p class="intro">All the things nobody thought to teach you. New lessons are on their way. Search or browse below.</p></section>';
    }
    if (window.KPATH) h = '<p style="margin:0 0 12px"><a class="btn" href="#/go">🧭 Not sure where to start? Help me choose</a></p>' + h;
    h += voteHtml();
    h += '<section class="panel" id="calp">' + calendarHtml(TODAY.slice(0, 7)) + '</section>';
    h += '<section class="panel"><div class="row" style="margin-bottom:12px"><h2 style="margin:0 auto 0 0">Browse by topic</h2><button class="btn" type="button" data-surprise>🎲 Surprise me</button><a class="btn" href="#/saved">⭐ Saved (' + (ME.saved.lessons.length + ME.saved.cards.length) + ')</a></div>' + catsHtml() + '</section>';
    h += '<section class="panel saywrap" data-say><div><h2>Wish someone had taught you something?</h2><p style="margin:0 0 12px">Tell us what you wish you knew. No name needed.</p><a class="btn" href="#/suggest">💬 I wish I knew…</a></div>' + spk() + '</section>';
    page(h, 'home');
  }

  function catsHtml(only) {
    var counts = {}; lessons().forEach(function (l) { (l.categories || []).forEach(function (c) { counts[c] = (counts[c] || 0) + 1; }); });
    return '<div class="cats">' + (DB.categories || []).filter(function (c) { return counts[c.id]; }).map(function (c) { return '<a class="cat" href="#/browse/' + esc(c.id) + '"><span class="ci" aria-hidden="true">' + esc(c.icon) + '</span>' + esc(c.name) + '<span class="n">' + counts[c.id] + '</span></a>'; }).join('') + '</div>';
  }

  function calendarHtml(ym) {
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1, first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay()), h = '';
    var prev = iso(new Date(y, m - 1, 1)).slice(0, 7), next = iso(new Date(y, m + 1, 1)).slice(0, 7);
    h += '<div class="calhead"><h2 data-say>' + MONTHS[m] + ' ' + y + '</h2>' +
      '<button class="btn sm" type="button" data-cal="' + prev + '" aria-label="Previous month">‹ ' + MONTHS[(m + 11) % 12].slice(0, 3) + '</button>' +
      '<button class="btn sm" type="button" data-cal="' + TODAY.slice(0, 7) + '">Today</button>' +
      '<button class="btn sm" type="button" data-cal="' + next + '" aria-label="Next month">' + MONTHS[(m + 1) % 12].slice(0, 3) + ' ›</button></div>';
    h += '<div class="cal" role="grid" aria-label="' + MONTHS[m] + ' ' + y + '">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d) { return '<div class="dow" role="columnheader">' + d + '</div>'; }).join('');
    for (var w = 0; w < 6; w++) {
      var rowStart = new Date(start); rowStart.setDate(start.getDate() + w * 7);
      if (w > 3 && rowStart.getMonth() !== m) break;
      var tid = null; for (var k = 1; k <= 5; k++) { var dd = new Date(rowStart); dd.setDate(rowStart.getDate() + k); var s0 = BYDATE[iso(dd)]; if (s0 && iso(dd) <= TODAY) { tid = s0.theme; break; } }
      if (tid && TH[tid]) h += '<div class="weekline" style="--tc:' + esc(TH[tid].color) + '">' + esc(TH[tid].icon || '') + ' This week: ' + esc(TH[tid].name) + '</div>';
      for (var i = 0; i < 7; i++) {
        var d = new Date(rowStart); d.setDate(rowStart.getDate() + i); var ds = iso(d), s = BYDATE[ds], l = s && L[s.lesson], cls = 'day', inner = '<span class="dn">' + d.getDate() + '</span>';
        if (d.getMonth() !== m) cls += ' out'; if (i === 0 || i === 6) cls += ' we'; if (ds === TODAY) cls += ' today';
        var label = DAYS[i] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
        if (l && ds <= TODAY) {
          cls += ' has';
          inner += (l.type === 'vocab' ? '<span class="vi" title="Word of the Week">📖</span>' : '') + '<span class="tt">' + esc(l.calTitle || l.title) + '</span>';
          h += '<a class="' + cls + '" role="gridcell" style="--tc:' + tc(l.id) + '" href="#/l/' + esc(l.id) + '?from=' + ds + '" aria-label="' + esc(label + ': ' + (l.type === 'vocab' ? 'Word of the Week, ' : '') + (l.calTitle || l.title)) + '">' + inner + '</a>';
        } else {
          if (l) inner += '<span class="tt">Coming soon</span>';
          h += '<div class="' + cls + (l ? ' future' : '') + '" role="gridcell" aria-label="' + esc(label + (l ? ': coming soon' : '')) + '">' + inner + '</div>';
        }
      }
    }
    return h + '</div>';
  }
  function viewCalendar(ym) { page('<section class="panel" id="calp">' + calendarHtml(ym || TODAY.slice(0, 7)) + '</section><p class="mute">Every lesson, even ones coming later, is always in <a href="#/browse">Browse</a> and search.</p>', 'calendar', 'Calendar'); }

  // a lesson
  function cardHtml(l, c) {
    var saved = ME.saved.cards.indexOf(l.id + '/' + c.id) >= 0, seen = ME.explored[l.id + '/' + c.id];
    return '<article class="dcard" id="card-' + esc(c.id) + '" data-card="' + esc(c.id) + '"><div class="dinner">' +
      '<div class="face front" data-say>' +
        '<div class="ftop"><span class="ci" aria-hidden="true">' + esc(c.icon || '❔') + '</span>' + (seen ? '<span class="seen">✓ explored</span>' : '') +
        '<button class="tiny' + (saved ? ' on' : '') + '" type="button" data-savecard aria-label="' + (saved ? 'Remove from saved' : 'Save this card') + '" title="Save this card">' + (saved ? '★' : '☆') + '</button>' +
        '<button class="tiny" type="button" data-linkcard aria-label="Copy a link to this card" title="Copy a link to this card">🔗</button>' + spk(1) + '</div>' +
        '<p class="q">' + inline(c.front) + '</p>' +
        '<button class="flipbtn" type="button" aria-label="Flip: see the answer">Find out ↻</button></div>' +
      '<div class="face backf" data-say inert>' +
        '<div class="ftop"><span class="ci" aria-hidden="true">💡</span>' + (c.jur && JUR[c.jur] ? '<span class="chip jur">' + JUR[c.jur] + '</span>' : '') + spk(1) + '</div>' +
        '<div class="ans">' + md(c.back) + '</div>' +
        (c.example ? '<div class="ex"><b class="l">Example</b>' + mdInline(c.example) + '</div>' : '') +
        (c.warning ? '<div class="warn"><b class="l">⚠️ Watch out</b>' + mdInline(c.warning) + '</div>' : '') +
        ((c.links || []).length ? '<div>' + c.links.map(function (k) { return '<a href="' + esc(k.url) + '" target="_blank" rel="noopener">' + esc(k.title) + ' ↗</a>'; }).join('<br>') + '</div>' : '') +
        '<button class="flipbtn" type="button" aria-label="Flip back to the question">↺ Back to the question</button></div>' +
      '</div></article>';
  }
  function progHtml(l) {
    var n = (l.cards || []).length, k = (l.cards || []).filter(function (c) { return ME.explored[l.id + '/' + c.id]; }).length;
    return '<span class="prog" aria-label="' + k + ' of ' + n + ' cards explored"><span class="pb"><i style="width:' + (n ? k / n * 100 : 0) + '%"></i></span>' + k + ' of ' + n + ' explored</span>';
  }
  function blockHtml(b) {
    if (b.type === 'dodont') return '<section class="sect"><div class="saywrap"><h2>' + esc(b.title || 'Do and don\'t') + '</h2></div><div class="dd"><div class="col do" data-say><div class="saywrap"><h3>✅ Do</h3>' + spk(1) + '</div><ul>' + (b.do || []).map(function (t) { return '<li><span aria-hidden="true">✓</span><span>' + inline(t) + '</span></li>'; }).join('') + '</ul></div><div class="col dont" data-say><div class="saywrap"><h3>🚫 Don\'t</h3>' + spk(1) + '</div><ul>' + (b.dont || []).map(function (t) { return '<li><span aria-hidden="true">✗</span><span>' + inline(t) + '</span></li>'; }).join('') + '</ul></div></div></section>';
    if (b.type === 'steps') return '<section class="sect panel" data-say><div class="saywrap"><h2>' + esc(b.title || 'Step by step') + '</h2>' + spk() + '</div><ol class="steps">' + (b.steps || []).map(function (t) { return '<li><span>' + inline(t) + '</span></li>'; }).join('') + '</ol></section>';
    return '<section class="sect box saywrap" data-say><div><h3>' + esc(b.title || 'Good to know') + '</h3>' + md(b.text) + '</div>' + spk(1) + '</section>';
  }
  // 2026-12-08 Colleen: every lesson asks "How much new information did you learn?" 0-10 at the bottom. Not answered? A pop-up asks once more when
  // the student goes to another page in the app (OK, or skip on purpose). One answer per device per lesson, can be changed; sent with no name (api/rate).
  function rateHtml(id, pre) {
    var cur = ME.rate[id];
    return '<h2 style="margin:0 0 4px" id="' + pre + 'q">How much new information did you learn?</h2><p class="mute" style="margin:0 0 10px">Tap a number.</p>' +
      '<div class="scale" role="radiogroup" aria-labelledby="' + pre + 'q">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<button type="button" role="radio" data-rate="' + n + '" data-pre="' + pre + '" aria-checked="' + (cur === n) + '"' + (n === 0 ? ' aria-label="0, I already knew about this topic"' : n === 10 ? ' aria-label="10, I knew nothing about this topic before today"' : '') + '>' + n + '</button>'; }).join('') + '</div>' +
      '<div class="scalelab"><span>0 = I already knew about this topic</span><span>10 = I knew nothing about this topic before today</span></div>' +
      '<p class="rmsg mute" id="' + pre + 'msg" aria-live="polite">' + (cur != null ? 'Thanks! You can change your answer anytime.' : '') + '</p>';
  }
  function sendRate(id, n) {
    ME.rate[id] = n; delete ME.rskip[id]; saveMe();
    fetch('api/rate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lesson: id, score: n, device: deviceId() }) }).catch(function () {});
  }
  var SHOWN = '';      // the lesson on screen now
  function needsRate(next) {      // leaving a lesson that has no answer yet (and wasn't skipped on purpose)?
    var id = SHOWN; if (!id || !L[id] || ME.rate[id] != null || ME.rskip[id]) return false;
    var same = '#/l/' + id, pres = '#/present/' + id, nx = next.split('?')[0];
    return !(nx === same || nx.indexOf(same + '/') === 0 || nx === pres || nx.indexOf(pres + '/') === 0);
  }
  function askRate(id, then) {
    var d = $('#rated'); if (!d) { d = document.createElement('dialog'); d.id = 'rated'; d.setAttribute('aria-labelledby', 'dq'); document.body.appendChild(d); }
    var pick = null;
    d.innerHTML = '<div class="dlg"><p class="mute" style="margin:0 0 4px">Before you go: <b>' + esc(L[id].title) + '</b></p>' + rateHtml(id, 'd') +
      '<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" type="button" id="dskip">Skip</button><button class="btn pri" type="button" id="dok" disabled>OK</button></div></div>';
    $$('[data-pre="d"]', d).forEach(function (b) { b.onclick = function () { pick = +b.dataset.rate; $$('[data-pre="d"]', d).forEach(function (x) { x.setAttribute('aria-checked', x === b); }); $('#dok').disabled = false; }; });
    var finish = function () { if (d.close) d.close(); else d.open = false; then(); };
    $('#dok').onclick = function () { if (pick != null) sendRate(id, pick); finish(); };
    $('#dskip').onclick = function () { ME.rskip[id] = 1; saveMe(); finish(); };
    d.oncancel = function (e) { e.preventDefault(); };      // Esc does nothing: OK or Skip, on purpose
    if (d.showModal) d.showModal(); else d.open = true;
    var b0 = $('[data-pre="d"]', d); if (b0) b0.focus();
  }

  // 2026-12-08 Colleen: a podcast episode for each themed WEEK (shared player ../podcast/player.js; episodes in podcast.js,
  // built by dev/podcast/build-adulting.py). Students see an episode only when it is approved and has audio; ?preview=1 shows drafts.
  var POD_NOW = null;
  // An episode is for a themed week ("theme") or, as a bonus, for one lesson ("lesson", Colleen 2026-12-09). A lesson page plays its own bonus episode first, else its week's.
  function podEp(tid, lid) {
    var P = window.ADULT_POD; if (!P) return null;
    var eps = (P.episodes || []).filter(function (e) { return (e.status === 'approved' && e.audio) || PREVIEW; });
    return (lid && eps.filter(function (e) { return e.lesson === lid; })[0]) || (tid && eps.filter(function (e) { return e.theme === tid && !e.lesson; })[0]) || null;
  }
  function podSlot(tid, lid) { return podEp(tid, lid) ? '<div id="podslot" class="noprint" style="margin-top:14px"></div>' : ''; }
  function podMount(tid, lid) {
    var e = podEp(tid, lid), el = $('#podslot'), t = TH[tid] || {}; if (!e || !el || !window.Podcast) return;
    POD_NOW = Podcast.mount(el, { id: e.lesson ? 'lesson-' + e.lesson : 'week-' + tid, title: (e.lesson ? 'Bonus episode: ' : 'This week’s episode: ') + (e.title || t.name || ''), sub: e.summary, audio: e.audio, minutes: e.minutes,
      draft: e.status !== 'approved', hosts: window.ADULT_POD.hosts, lines: e.lines }, { key: 'aslcool-adulting-pod', vars: { '--card2': 'var(--bg2)', '--purple': 'var(--acc)', '--pod-playink': 'var(--accink)', '--pod-err': 'var(--bad)' } });
  }
  // 2026-12-11 unit hub (kit/hub.js), Colleen: "i want people to first choose if they want to learn and it takes them to lessons or practice or quiz or games or simulators
  // ... simulators that a teacher might choose to use during class ... at the top". Here the lesson is the unit: #/l/<id> = the chooser,
  // #/l/<id>/sim|learn|practice|quiz = one part (#/l/<id>/c/<card> still opens Learn with that card turned over).
  //   For class (sim): Present mode (cards on the board) + the hands-on models (deductible calculator, pay stub).
  //   Learn: intro, fun fact, podcast, Word of the Week, the Find out cards, Do/Don't + steps + good-to-know blocks, Related, Learn more.
  //   Practice: the "What would you do?" choices and checklists.   Quiz: Check yourself.   The 0-10 "How much new information" question ends every part.
  var SIM_ACTS = { deductible: 1, paystub: 1 };
  function viewLesson(id, cardId, from, sec) {
    var l = L[id]; if (!l) { page('<div class="panel"><h1>We couldn\'t find that lesson</h1><p>It may have moved. Try searching for it.</p></div>', ''); return; }
    var ty = TYPES[l.type] || TYPES['good-to-know'], tid = LESSON_THEME[id], v = l.vocab, h = '';
    var sched = (DB.schedule || []).filter(function (s) { return s.lesson === id && s.date <= TODAY; }).map(function (s) { return s.date; }).sort().pop();
    from = from || sched;
    if (cardId) sec = 'learn';
    var acts = l.activities || [], simActs = acts.filter(function (a) { return SIM_ACTS[a.type]; }), tryActs = acts.filter(function (a) { return !SIM_ACTS[a.type]; });
    var actHtml = function (a) { return '<section class="act" id="act-' + esc(a.id) + '" style="--tc:' + tc(id) + '"><h2>' + esc(a.title || 'Try it') + '</h2><div data-act="' + esc(a.id) + '"></div></section>'; };
    var nCards = (l.cards || []).length, nSeen = (l.cards || []).filter(function (c) { return ME.explored[id + '/' + c.id]; }).length;
    var learn = '<div class="saywrap" data-say><div class="intro">' + md(l.intro) + '</div>' + spk() + '</div>' +
      (l.funFact ? '<aside class="funfact saywrap" data-say><div><b class="fl">🤓 Fun fact</b>' + inline(l.funFact) + '</div>' + spk(1) + '</aside>' : '') +      // 2026-12-08 Colleen: a fun fact wherever there is a good one
      podSlot(tid, id);
    if (v) {
      learn += '<section class="panel vocab"><div><div class="saywrap" data-say><div><div class="mute" style="font-weight:800;text-transform:uppercase;letter-spacing:.08em;font-size:.8rem">📖 Word of the Week</div><div class="vword">' + esc(v.word) + '</div><div class="pron" style="margin-top:6px">' + esc(v.say || '') + (v.pos ? ' · <i>' + esc(v.pos) + '</i>' : '') + '</div></div>' +
        '<button class="btn" type="button" data-pron="' + esc(v.word) + '">🗣️ Say it</button></div>' +
        '<div class="box saywrap" data-say style="margin-top:14px"><div><h3>What it means</h3><p style="margin:0;font-size:1.15rem;font-weight:600">' + inline(v.def) + '</p></div>' + spk(1) + '</div>' +
        '<div class="box saywrap" data-say><div><h3>Why you need this word</h3>' + md(v.why) + '</div>' + spk(1) + '</div></div><div>' +
        ((v.where || []).length ? '<div class="box saywrap" data-say><div><h3>Where you\'ll see it</h3><ul>' + v.where.map(function (t) { return '<li>' + inline(t) + '</li>'; }).join('') + '</ul></div>' + spk(1) + '</div>' : '') +
        ((v.examples || []).length ? '<div class="box saywrap" data-say><div><h3>Used in a sentence</h3><ul>' + v.examples.map(function (t) { return '<li>“' + inline(t) + '”</li>'; }).join('') + '</ul></div>' + spk(1) + '</div>' : '') +
        ((v.mixups || []).length ? '<div class="box saywrap" data-say><div><h3>Common mix-ups</h3><ul>' + v.mixups.map(function (t) { return '<li>' + inline(t) + '</li>'; }).join('') + '</ul></div>' + spk(1) + '</div>' : '') +
        ((v.relatedWords || []).length ? '<p class="mute" style="margin:4px 0 0">Related words: ' + v.relatedWords.map(esc).join(', ') + '</p>' : '') +
        '</div></section>';
    }
    if (nCards) learn += '<div class="cardbar"><h2>' + (nCards > 1 ? 'Tap a card to find out' : 'Find out') + '</h2>' + progHtml(l) +
      '<button class="btn sm" type="button" data-revealall>Reveal all answers</button><button class="btn sm" type="button" data-flipall>Flip all back</button></div>' +
      '<div class="cards">' + l.cards.map(function (c) { return cardHtml(l, c); }).join('') + '</div>';
    (l.blocks || []).forEach(function (b) { learn += blockHtml(b); });
    var rel = (l.related || []).filter(function (r) { return L[r]; });
    if (rel.length) learn += '<section class="sect"><h2>Related</h2><div class="rel">' + rel.map(function (r) { var x = L[r]; return '<a class="relc" style="--tc:' + tc(r) + '" href="#/l/' + esc(r) + '"><b>' + esc(x.icon || '') + ' ' + esc(x.title) + '</b><span class="mute">' + inline(x.hook) + '</span></a>'; }).join('') + '</div></section>';
    if ((l.resources || []).length) learn += '<section class="sect panel"><h2>Learn more</h2>' + l.resources.map(function (r) {
      return '<div class="res" data-say><div style="flex:1"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title) + ' ↗</a><div class="mute" style="font-size:.9rem">' + esc(r.org || '') + (r.jur && JUR[r.jur] ? ' · ' + JUR[r.jur] : '') + '</div><div>' + inline(r.desc || '') + '</div></div>' + spk(1) + '</div>';
    }).join('') + (l.reviewed ? '<p class="mute" style="font-size:.85rem;margin-bottom:0">Last checked for accuracy: ' + esc(longDate(l.reviewed)) + '</p>' : '') + '</section>';
    var nCheck = (l.check || []).length, base = '#/l/' + id;
    var presentTile = nCards ? [{ href: '#/present/' + id, icon: '🖥️', name: 'Present the cards', sub: 'One card at a time, big on the board. ← → to move, space to flip.' }] : [];
    var hub = { base: base, backLabel: 'Return to Lesson', sections: [
      { key: 'sim', title: 'For class', blurb: 'Put it on the board to teach with, or explore on your own.',
        items: presentTile.concat(simActs.map(function (a) { return { href: base + '/sim', icon: a.type === 'paystub' ? '🧾' : '🧮', name: esc(a.title || 'Try it'), sub: a.type === 'paystub' ? 'Tap each line of a real-looking pay stub' : 'Move the slider and compare the plans' }; })),
        html: simActs.map(actHtml).join('') },
      { key: 'learn', blurb: 'Read the lesson and turn over the Find out cards.', note: nCards ? nSeen + ' of ' + nCards + ' cards explored' : '', done: nCards > 0 && nSeen >= nCards, html: learn },
      { key: 'practice', blurb: 'Try it: real-life choices and checklists.', note: tryActs.length ? tryActs.length + (tryActs.length === 1 ? ' activity' : ' activities') : '', html: tryActs.map(actHtml).join('') },
      { key: 'quiz', title: 'Check yourself', blurb: 'Just for you. Nothing is graded or saved.', note: nCheck ? nCheck + (nCheck === 1 ? ' question' : ' questions') : '', html: nCheck ? '<section class="sect panel" style="margin-top:0"><div data-check></div></section>' : '' }
    ] };
    if (sec && !KHUB.has(hub, sec)) sec = '';
    if (!sec) hub.sections[0].html = '';      // the chooser shows the For class tiles; the models themselves open on the For class page
    else hub.sections[0].items = presentTile;
    h += '<div style="--tc:' + tc(id) + '">';
    h += sec ? '<a class="back" href="' + base + '">← ' + esc(l.title) + '</a>' : '<a class="back" href="#/calendar' + (from ? '/' + from.slice(0, 7) : '') + '">← ' + (from ? 'Back to the calendar' : 'Calendar') + '</a>';
    h += '<div class="lhead' + (sec ? ' kh-compact' : '') + '"><div class="chips">' + themeChip(tid) + '<span class="chip">' + ty[0] + ' ' + ty[1] + '</span>' + (l.jurisdiction && JUR[l.jurisdiction] ? '<span class="chip jur">' + JUR[l.jurisdiction] + '</span>' : '') + statusChip(l) + (from ? '<span class="chip">' + esc(longDate(from)) + '</span>' : '') + '</div>' +
      '<div class="saywrap" data-say><h1>' + esc(l.title) + '</h1>' + spk() + '</div>' +
      (sec ? '' : '<div class="saywrap" data-say><p class="hook" style="margin:0">' + inline(l.hook) + '</p>' + spk() + '</div>') +
      '<div class="row noprint" style="margin-top:10px">' +
        '<button class="btn sm" type="button" data-savelesson>' + (ME.saved.lessons.indexOf(id) >= 0 ? '★ Saved' : '☆ Save') + '</button>' +
        '<button class="btn sm" type="button" data-share="#/l/' + esc(id) + '">🔗 Share</button>' +
        (sec ? '<button class="btn sm" type="button" data-readpage>▶️ Read the whole page</button>' : '') + '</div></div>';
    h += sec ? KHUB.section(hub, sec) : KHUB.chooser(hub);
    if (sec) h += '<section class="sect panel rate" id="ratep">' + rateHtml(id, 'r') + '</section>';
    h += '</div>';
    page(h, '', l.title);
    acts.forEach(function (a) { var el = $('[data-act="' + a.id + '"]'); if (el && window.Acts) Acts.mount(el, a, H); });      // only the activities on this page are found
    var ch = $('[data-check]'); if (ch && window.Acts) Acts.check(ch, l.check, H);
    $('#main').dataset.lesson = id; SHOWN = id; podMount(tid, id);
    if (cardId) { var ce = $('#card-' + cardId); if (ce) { flip(ce, true); ce.classList.add('hl'); setTimeout(function () { ce.scrollIntoView({ block: 'center' }); }, 30); } }
    else window.scrollTo(0, 0);
  }

  function flip(card, toBack) {
    var on = toBack === undefined ? !card.classList.contains('flipped') : toBack;
    card.classList.toggle('flipped', on);
    var fr = $('.front', card), bk = $('.backf', card);
    if (on) { fr.setAttribute('inert', ''); bk.removeAttribute('inert'); } else { bk.setAttribute('inert', ''); fr.removeAttribute('inert'); }
    var lid = $('#main').dataset.lesson || (card.closest('[data-lesson]') || {}).dataset && card.closest('[data-lesson]').dataset.lesson;
    if (on && lid) {
      var k = lid + '/' + card.dataset.card;
      if (!ME.explored[k]) { ME.explored[k] = 1; saveMe(); var f = $('.ftop', fr); if (f && !$('.seen', f)) $('.ci', f).insertAdjacentHTML('afterend', '<span class="seen">✓ explored</span>'); }
      var pg = $('.prog'); if (pg && L[lid]) pg.outerHTML = progHtml(L[lid]);
    }
    var fb = $(on ? '.backf .flipbtn' : '.front .flipbtn', card); if (fb && document.activeElement && card.contains(document.activeElement)) fb.focus();
    if (on && Speak.settings.autoflip) Speak.el(bk); else if (Speak) Speak.stop();
    announce(on ? 'Answer showing' : 'Question showing');
  }

  function viewBrowse(cat) {
    var all = lessons().slice().sort(function (a, b) { return a.title.localeCompare(b.title); }), h = '';
    if (cat && CATS[cat]) {
      var list = all.filter(function (l) { return (l.categories || []).indexOf(cat) >= 0; });
      h += '<a class="back" href="#/browse">← All topics</a><h1>' + esc(CATS[cat].icon) + ' ' + esc(CATS[cat].name) + '</h1>' + list.map(tile).join('');
    } else {
      h += '<h1>Browse</h1><section class="panel"><h2>Topics</h2>' + catsHtml() + '</section>';
      var th = Object.keys(TH).map(function (k) { return TH[k]; });
      if (th.length) h += '<section class="panel"><h2>Themed weeks</h2><div class="rel">' + th.map(function (t) { return '<a class="relc" style="--tc:' + esc(t.color) + '" href="#/week/' + esc(t.id) + '"><b>' + esc(t.icon || '') + ' ' + esc(t.name) + '</b><span class="mute">' + inline(t.description || '') + '</span></a>'; }).join('') + '</div></section>';
      h += '<section class="panel"><h2>Every lesson, A to Z</h2>' + all.map(tile).join('') + '</section>';
    }
    page(h, 'browse', cat && CATS[cat] ? CATS[cat].name : 'Browse');
  }
  function tile(l) { var ty = TYPES[l.type] || TYPES['good-to-know']; return '<a class="ltile" style="--tc:' + tc(l.id) + '" href="#/l/' + esc(l.id) + '"><span class="li" aria-hidden="true">' + esc(l.icon || ty[0]) + '</span><span><b>' + esc(l.title) + '</b> ' + statusChip(l) + '<br><span class="mute">' + ty[1] + ' · ' + inline(l.hook) + '</span></span></a>'; }
  function viewWeek(tid) {
    var t = TH[tid]; if (!t) { viewBrowse(); return; }
    var names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    page('<div style="--tc:' + esc(t.color) + '"><a class="back" href="#/browse">← Browse</a><div class="lhead"><div class="saywrap" data-say><h1>' + esc(t.icon || '') + ' ' + esc(t.name) + '</h1>' + spk() + '</div><p class="intro">' + inline(t.description || '') + '</p>' +
      '<button class="btn sm" type="button" data-share="#/week/' + esc(t.id) + '">🔗 Share this week</button></div>' + podSlot(tid) +
      (t.days || []).map(function (id, i) { var l = L[id]; return l ? '<div class="mute" style="font-weight:800;margin-top:12px">' + names[i] + '</div>' + tile(l) : ''; }).join('') + '</div>', 'browse', t.name);
    podMount(tid);
  }

  function viewSearch(q, cat) {
    $('#q').value = q;
    var res = q ? search(q) : [], cats = {}, h = '<h1>Search</h1>';
    res.forEach(function (r) { (r.l.categories || []).forEach(function (c) { cats[c] = 1; }); });
    var shown = cat ? res.filter(function (r) { return (r.l.categories || []).indexOf(cat) >= 0; }) : res;
    if (!q) h += '<p class="intro">Type what\'s going on, in your own words.</p>';
    else if (!res.length) h += '<div class="panel saywrap" data-say><div><h2>No lessons match “' + esc(q) + '” yet</h2><p>Try fewer words, or a different way to say it. Or tell us you wish you knew this, and we\'ll think about adding it.</p><a class="btn" href="#/suggest?q=' + encodeURIComponent(q) + '">💬 I wish I knew this</a></div>' + spk() + '</div>';
    else {
      h += '<p class="mute" aria-live="polite">' + shown.length + ' lesson' + (shown.length === 1 ? '' : 's') + ' for “' + esc(q) + '”</p>';
      h += '<div class="chips" style="margin-bottom:14px" role="group" aria-label="Filter by topic"><a class="chip" href="#/search?q=' + encodeURIComponent(q) + '"' + (!cat ? ' style="background:var(--acc);color:var(--accink)"' : '') + '>All</a>' + Object.keys(cats).filter(function (c) { return CATS[c]; }).map(function (c) { return '<a class="chip" href="#/search?q=' + encodeURIComponent(q) + '&cat=' + c + '"' + (cat === c ? ' style="background:var(--acc);color:var(--accink)"' : '') + '>' + esc(CATS[c].icon) + ' ' + esc(CATS[c].name) + '</a>'; }).join('') + '</div>';
      h += shown.map(function (r) {
        var l = r.l, href = '#/l/' + l.id + (r.card ? '/c/' + r.card.id : '');
        return '<div class="result" style="--tc:' + tc(l.id) + '" data-say><div style="flex:1"><a class="t" href="' + esc(href) + '">' + esc(l.icon || '') + ' ' + esc(l.title) + '</a> ' + statusChip(l) +
          '<div class="sn">' + (r.card ? '<b>' + markup(r.card.front, q) + '</b>' : markup(l.hook, q)) + '</div></div>' + spk(1) + '</div>';
      }).join('');
      var more = {}; res.slice(0, 3).forEach(function (r) { (r.l.related || []).forEach(function (id) { if (L[id] && !res.some(function (x) { return x.l.id === id; })) more[id] = 1; }); });
      if (Object.keys(more).length) h += '<h3 style="margin-top:20px">You might also want</h3><div class="chips">' + Object.keys(more).map(function (id) { return '<a class="chip" href="#/l/' + esc(id) + '">' + esc(L[id].title) + '</a>'; }).join('') + '</div>';
    }
    page(h, '', 'Search');
  }

  function viewSaved() {
    var h = '<h1>⭐ Saved</h1><p class="mute">Saved on this device only.</p>';
    var ls = ME.saved.lessons.filter(function (id) { return L[id]; }), cs = ME.saved.cards.filter(function (k) { var p = k.split('/'); return L[p[0]] && (L[p[0]].cards || []).some(function (c) { return c.id === p[1]; }); });
    if (!ls.length && !cs.length) h += '<div class="panel"><p style="margin:0">Nothing saved yet. Tap <b>☆ Save</b> on a lesson, or the ☆ on any card.</p></div>';
    if (ls.length) h += '<section class="panel"><h2>Lessons</h2>' + ls.map(function (id) { return tile(L[id]); }).join('') + '</section>';
    if (cs.length) h += '<section class="panel"><h2>Cards</h2>' + cs.map(function (k) { var p = k.split('/'), l = L[p[0]], c = l.cards.filter(function (x) { return x.id === p[1]; })[0]; return '<a class="ltile" style="--tc:' + tc(l.id) + '" href="#/l/' + esc(l.id) + '/c/' + esc(c.id) + '"><span class="li">' + esc(c.icon || '❔') + '</span><span><b>' + inline(c.front) + '</b><br><span class="mute">' + esc(l.title) + '</span></span></a>'; }).join('') + '</section>';
    page(h, 'saved', 'Saved');
  }

  function viewSuggest(pre) {
    page('<h1>💬 I wish I knew…</h1><section class="panel"><div class="saywrap" data-say><p class="intro" style="margin-top:0">What do you wish someone had taught you? A question, a situation, a word you keep hearing. Anything.</p>' + spk() + '</div>' +
      '<form id="sug"><label for="sugt" class="sr">Your idea</label><textarea id="sugt" class="in" rows="5" maxlength="600" placeholder="Example: How do I know if a job offer is fair?">' + esc(pre || '') + '</textarea>' +
      '<p class="mute" style="font-size:.9rem">Don\'t type your name or anything private. Ideas are read by a teacher first and never posted automatically.</p>' +
      '<button class="btn pri" type="submit">Send my idea</button> <span id="sugmsg" aria-live="polite"></span></form></section>', '', 'I wish I knew');
    $('#sug').onsubmit = function (e) {
      e.preventDefault(); var t = $('#sugt').value.trim(); if (t.length < 4) { $('#sugmsg').textContent = 'Type a little more first.'; return; }
      $('#sugmsg').textContent = 'Sending…';
      fetch('api/suggest', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: t }) }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.ok) { $('#sugt').value = ''; $('#sugmsg').textContent = '✓ Thank you! Your idea was sent.'; } else $('#sugmsg').textContent = d.error || 'That didn\'t send. Try again later.';
      }).catch(function () { $('#sugmsg').textContent = 'That didn\'t send. Check your internet and try again.'; });
    };
  }

  // presentation mode: one big card at a time, for the projector
  function viewPresent(id, n) {
    var l = L[id]; if (!l) { route('#/'); return; }
    n = Math.max(0, Math.min((l.cards || []).length - 1, +n || 0));
    if (window.Speak) Speak.stop();
    var old = $('.pres'); if (old) old.remove();
    document.body.classList.add('present');
    var d = document.createElement('div'); d.className = 'pres'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Presentation: ' + l.title); d.dataset.lesson = id;
    d.innerHTML = '<div class="ptop" style="--tc:' + tc(id) + '"><span>' + esc(l.icon || '') + ' ' + esc(l.title) + '</span><span class="mute" style="margin-left:auto">Card ' + (n + 1) + ' of ' + l.cards.length + ' · ← → to move, space to flip</span><a class="btn sm" href="#/l/' + esc(id) + '">✕ Exit</a></div>' +
      '<div class="pstage" style="--tc:' + tc(id) + '">' + cardHtml(l, l.cards[n]) + '</div>' +
      '<div class="pbtm"><a class="btn" href="#/present/' + esc(id) + '/' + (n - 1) + '"' + (n === 0 ? ' aria-disabled="true" style="opacity:.4;pointer-events:none"' : '') + '>‹ Back</a><button class="btn pri" type="button" data-pflip>Flip ↻</button><a class="btn" href="#/present/' + esc(id) + '/' + (n + 1) + '"' + (n >= l.cards.length - 1 ? ' aria-disabled="true" style="opacity:.4;pointer-events:none"' : '') + '>Next ›</a></div>';
    document.body.appendChild(d); $('#main').dataset.lesson = id;
    d.onclick = function (e) { if (e.target.closest('[data-pflip]')) flip($('.dcard', d)); };
    $('[data-pflip]', d).focus();
  }
  document.addEventListener('keydown', function (e) {
    var p = $('.pres'); if (!p || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var m = /^#\/present\/([^/]+)\/?(\d*)/.exec(location.hash), id = m && m[1], n = +(m && m[2]) || 0;
    if (e.key === 'ArrowRight' && L[id] && n < L[id].cards.length - 1) location.hash = '#/present/' + id + '/' + (n + 1);
    else if (e.key === 'ArrowLeft' && n > 0) location.hash = '#/present/' + id + '/' + (n - 1);
    else if (e.key === ' ' || e.key === 'Enter') { if (e.target.tagName !== 'A' && e.target.tagName !== 'BUTTON') { e.preventDefault(); flip($('.dcard', p)); } }
    else if (e.key === 'Escape') location.hash = '#/l/' + id;
  });

  // ---------- settings: read-aloud and display ----------
  var RATES = [0.5, 0.75, 1, 1.25, 1.5];
  function saveA() { var all = {}; try { all = JSON.parse(localStorage.getItem(A11Y) || '{}'); } catch (e) {} Object.assign(all, A); localStorage.setItem(A11Y, JSON.stringify(all)); }
  function applyA() {
    var d = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)').matches;
    d.dataset.theme = A.theme !== 'auto' ? A.theme : (dark ? 'dark' : 'light');
    d.style.fontSize = A.size + '%';
    var rm = A.motion === 'on' || (A.motion !== 'off' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (rm) d.dataset.rm = '1'; else delete d.dataset.rm;
  }
  function seg(name, opts, cur) { return '<div class="seg" role="group" aria-label="' + esc(name) + '">' + opts.map(function (o) { return '<button type="button" data-set="' + esc(name) + '" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; }
  function drawA() {
    var S = Speak.settings, vs = Speak.voices();
    $('#a11yBody').innerHTML = '<h2 id="a11yTitle">🔊 Read aloud &amp; display <button class="btn sm" type="button" data-close>Done</button></h2>' +
      (Speak.supported ? '' : '<p class="warn">This browser can\'t read aloud. Chrome and Edge can.</p>') +
      '<div class="row"><button class="btn pri" type="button" data-readpage>▶️ Read the whole page</button><button class="btn" type="button" data-readsel>📝 Read text I selected</button></div>' +
      '<div class="set"><b>Reading speed</b>' + seg('rate', RATES.map(function (r) { return [r, r + '×']; }), S.rate) + '</div>' +
      (vs.length ? '<div class="set"><label for="vsel"><b>Voice</b></label><select id="vsel" class="in">' + '<option value="">Automatic</option>' + vs.map(function (v) { return '<option value="' + esc(v.voiceURI) + '"' + (v.voiceURI === S.voice ? ' selected' : '') + '>' + esc(v.name) + ' (' + esc(v.lang) + ')</option>'; }).join('') + '</select> <button class="btn sm" type="button" data-testvoice style="margin-top:6px">Test the voice</button></div>' : '') +
      '<label class="sw"><input type="checkbox" data-opt="highlight"' + (S.highlight ? ' checked' : '') + '> Highlight each word as it\'s read' + (Speak.wordHighlight ? '' : ' (not in this browser)') + '</label>' +
      '<label class="sw"><input type="checkbox" data-opt="autoflip"' + (S.autoflip ? ' checked' : '') + '> Read the answer out loud when I flip a card</label>' +
      '<hr style="border:none;border-top:1px solid var(--line);margin:16px 0">' +
      '<div class="set"><b>Text size</b>' + seg('size', [[90, 'Smaller'], [100, 'Normal'], [115, 'Bigger'], [130, 'Biggest'], [150, 'Huge']], A.size) + '</div>' +
      '<div class="set"><b>Colors</b>' + seg('theme', [['auto', 'Match my device'], ['light', 'Light'], ['dark', 'Dark'], ['contrast', 'High contrast']], A.theme) + '</div>' +
      '<div class="set"><b>Motion</b>' + seg('motion', [['auto', 'Match my device'], ['on', 'Reduce motion'], ['off', 'Allow motion']], A.motion) + '</div>' +
      '<p class="mute" style="font-size:.88rem;margin-bottom:0">These settings are saved on this device. Keyboard: Tab to move, Enter or Space to press.</p>';
  }
  function openA() { drawA(); var d = $('#a11y'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  $('#a11yBtn').onclick = openA;
  $('#a11y').addEventListener('click', function (e) {
    var b = e.target.closest('button'), d = $('#a11y');
    if (e.target === d || (b && b.hasAttribute('data-close'))) { d.close(); return; }
    if (!b) return;
    if (b.dataset.set) {
      var k = b.dataset.set, v = b.dataset.v;
      if (k === 'rate') { Speak.setRate(+v); syncRate(); } else { A[k] = k === 'size' ? +v : v; saveA(); applyA(); }
      drawA(); var again = $('[data-set="' + k + '"][data-v="' + v + '"]', d); if (again) again.focus();
    } else if (b.hasAttribute('data-testvoice')) Speak.say('Hi! This is how I sound. You can change my speed, too.', 'Voice test');
    else if (b.hasAttribute('data-readpage')) { d.close(); readPage(); }
    else if (b.hasAttribute('data-readsel')) { d.close(); readSel(); }
  });
  $('#a11y').addEventListener('mousedown', function (e) { if (e.target.closest('[data-readsel]')) e.preventDefault(); });      // keep the selection
  $('#a11y').addEventListener('change', function (e) {
    if (e.target.id === 'vsel') { Speak.settings.voice = e.target.value; Speak.save(); }
    if (e.target.dataset.opt) { Speak.settings[e.target.dataset.opt] = e.target.checked; Speak.save(); }
  });
  var lastSel = '';
  document.addEventListener('selectionchange', function () { var s = String(getSelection()); if (s.trim()) lastSel = s; });
  function readSel() { var s = String(getSelection()).trim() || lastSel.trim(); if (s) Speak.say(s, 'Selected text'); else alert('First select some text on the page with your mouse or finger, then press "Read text I selected".'); }
  function readPage() {
    var els = $$('#main [data-say]').filter(function (el) { return !el.parentElement.closest('[data-say]') && !el.closest('[inert]'); });
    Speak.queue(els, 'Whole page');
  }
  // reading bar
  function syncRate() { $('#rbRate').innerHTML = RATES.map(function (r) { return '<option value="' + r + '"' + (r === Speak.settings.rate ? ' selected' : '') + '>' + r + '×</option>'; }).join(''); }
  syncRate();
  Speak.on(function (s) { $('#readbar').classList.toggle('on', s.on); $('#rbPause').textContent = s.paused ? '▶ Resume' : '⏸ Pause'; $('#rbLabel').textContent = s.paused ? 'Paused' : 'Reading…'; });
  $('#rbPause').onclick = function () { if ($('#rbPause').textContent.indexOf('Resume') >= 0) Speak.resume(); else Speak.pause(); };
  $('#rbStop').onclick = function () { Speak.stop(); };
  $('#rbRestart').onclick = function () { Speak.restart(); };
  $('#rbRate').onchange = function () { Speak.setRate(+this.value); };

  // ---------- clicks everywhere ----------
  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-vote]'))) { castVote(b.dataset.vote, b); return; }
    if ((b = t.closest('[data-spk]'))) { e.preventDefault(); e.stopPropagation(); var tg = b.closest('[data-say]'); if (tg) Speak.el(tg); return; }
    if ((b = t.closest('[data-pron]'))) { e.preventDefault(); e.stopPropagation(); Speak.say(b.dataset.pron, 'Word'); return; }
    if ((b = t.closest('[data-cal]'))) { var cp = $('#calp'); if (cp) { cp.innerHTML = calendarHtml(b.dataset.cal); var nb = $('[data-cal="' + b.dataset.cal + '"]', cp); if (nb) nb.focus(); } return; }
    if (t.closest('[data-surprise]') || t.closest('#surprise')) { surprise(); return; }
    if (t.closest('[data-readpage]')) { readPage(); return; }
    var card = t.closest('.dcard');
    if (card) {
      if ((b = t.closest('[data-savecard]'))) { var lid = $('#main').dataset.lesson, k = lid + '/' + card.dataset.card, i = ME.saved.cards.indexOf(k); if (i >= 0) ME.saved.cards.splice(i, 1); else ME.saved.cards.push(k); saveMe(); b.classList.toggle('on', i < 0); b.textContent = i < 0 ? '★' : '☆'; b.setAttribute('aria-label', i < 0 ? 'Remove from saved' : 'Save this card'); announce(i < 0 ? 'Card saved' : 'Card removed from saved'); return; }
      if ((b = t.closest('[data-linkcard]'))) { copy(link('#/l/' + $('#main').dataset.lesson + '/c/' + card.dataset.card), function () { b.textContent = '✓'; setTimeout(function () { b.textContent = '🔗'; }, 1500); announce('Link copied'); }); return; }
      if (t.closest('.flipbtn') || (t.closest('.face') && !t.closest('a,button,input,label,select'))) { if (!$('.pres') || t.closest('.pres')) flip(card); return; }
    }
    if ((b = t.closest('[data-revealall]'))) { $$('#main .dcard').forEach(function (c) { flip(c, true); }); Speak.stop(); announce('All answers showing'); return; }
    if ((b = t.closest('[data-flipall]'))) { $$('#main .dcard').forEach(function (c) { flip(c, false); }); Speak.stop(); announce('All cards flipped back'); return; }
    if ((b = t.closest('[data-savelesson]'))) { var id = $('#main').dataset.lesson, j = ME.saved.lessons.indexOf(id); if (j >= 0) ME.saved.lessons.splice(j, 1); else ME.saved.lessons.push(id); saveMe(); b.textContent = j < 0 ? '★ Saved' : '☆ Save'; announce(j < 0 ? 'Lesson saved' : 'Removed from saved'); return; }
    if ((b = t.closest('[data-share]'))) { copy(link(b.dataset.share), function () { var o = b.textContent; b.textContent = '✓ Link copied'; setTimeout(function () { b.textContent = o; }, 1800); announce('Link copied'); }); return; }
    if ((b = t.closest('[data-rate][data-pre="r"]'))) { var rl = $('#main').dataset.lesson, rn = +b.dataset.rate; sendRate(rl, rn); $$('[data-pre="r"]').forEach(function (x) { x.setAttribute('aria-checked', x === b); }); $('#rmsg').textContent = 'Thanks! You can change your answer anytime.'; return; }
    if ((b = t.closest('[data-knew]'))) { var lk = $('#main').dataset.lesson; ME.knew[lk] = b.dataset.knew; saveMe(); $$('[data-knew]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); $('.kmsg').textContent = b.dataset.knew === 'new' ? 'Now you do. That\'s the whole point!' : 'Nice. You\'re ahead of a lot of adults.'; return; }
  });
  var seenSurprise = [];
  try { seenSurprise = JSON.parse(sessionStorage.getItem('adulting-surprise') || '[]'); } catch (e) {}
  function surprise() {
    var ids = Object.keys(L), cur = $('#main').dataset.lesson, pool = ids.filter(function (x) { return seenSurprise.indexOf(x) < 0 && x !== cur; });
    if (!pool.length) { seenSurprise = []; pool = ids.filter(function (x) { return x !== cur; }); }
    if (!pool.length) return; var pick = pool[Math.floor(Math.random() * pool.length)];
    seenSurprise.push(pick); try { sessionStorage.setItem('adulting-surprise', JSON.stringify(seenSurprise)); } catch (e) {}
    location.hash = '#/l/' + pick;
  }
  $('#sform').onsubmit = function (e) { e.preventDefault(); var q = $('#q').value.trim(); location.hash = '#/search?q=' + encodeURIComponent(q); };

  // ---------- router ----------
  function route() {
    if (!DB) return;
    if (needsRate(location.hash || '#/')) { var was = SHOWN; SHOWN = ''; askRate(was, route); return; }
    SHOWN = '';
    var h = location.hash || '#/', m, qs = {}, qi = h.indexOf('?');
    if (qi >= 0) { h.slice(qi + 1).split('&').forEach(function (p) { var kv = p.split('='); qs[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); }); h = h.slice(0, qi); }
    $('#main').dataset.lesson = '';
    if ((m = /^#\/l\/([a-z0-9-]+)(?:\/c\/([a-z0-9-]+)|\/([a-z]+))?\/?$/.exec(h))) viewLesson(m[1], m[2], qs.from, m[3] || '');      // 2026-12-11 unit hub (kit/hub.js): #/l/<id>/learn etc.
    else if ((m = /^#\/present\/([a-z0-9-]+)\/?(\d*)$/.exec(h))) { viewPresent(m[1], m[2]); if (L[m[1]]) SHOWN = m[1]; }
    else if ((m = /^#\/calendar(?:\/(\d{4}-\d{2}))?$/.exec(h))) viewCalendar(m[1]);
    else if ((m = /^#\/day\/(\d{4}-\d{2}-\d{2})$/.exec(h))) { var s = BYDATE[m[1]]; if (s && m[1] <= TODAY) viewLesson(s.lesson, null, m[1]); else viewCalendar(m[1].slice(0, 7)); }
    else if ((m = /^#\/browse(?:\/([a-z0-9-]+))?$/.exec(h))) viewBrowse(m[1]);
    else if ((m = /^#\/week\/([a-z0-9-]+)$/.exec(h))) viewWeek(m[1]);
    else if (h === '#/search') viewSearch(qs.q || '', qs.cat);
    else if (h === '#/saved') viewSaved();
    else if (h === '#/suggest') viewSuggest(qs.q);
    else if ((m = /^#\/go(?:\/(.*))?$/.exec(h))) viewHome((m[1] || '').split('/'));      // 2026-12-12 home chooser steps
    else if (h === '#/all') viewAll();
    else if (h === '#/surprise') { history.replaceState(null, '', location.pathname + location.search + '#/go/explore'); viewHome(['explore']); surprise(); return; }
    else viewHome([]);
    if (!/^#\/(l|present)\//.test(h) && !/^#\/calendar/.test(h)) window.scrollTo(0, 0);
    if (h !== '#/' && h !== '' && !/^#\/present/.test(h)) { var mn = $('#main'); if (document.activeElement === document.body || !document.activeElement) mn.focus({ preventScroll: true }); }
  }
  window.addEventListener('hashchange', route);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyA);
  $('#foot').innerHTML = 'Adulting of the Day gives general information to help you learn. For your own situation, check the official sources in each lesson or ask a trusted adult. · <a href="#/suggest">💬 I wish I knew…</a>';
  applyA();
  load();
  window.AdultingTest = { search: search, L: L, BYDATE: BYDATE, featured: featured };
})();
