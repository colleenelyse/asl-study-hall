/* Illinois Permit Practice (asl.cool/permit), 2026-12-08.
   Course data: window.PERMIT (course.js, built from the 2026 handbook). Signs: window.SIGNS (signs.js, our own drawings).
   Pages (hash routes): #/ course map, #/u/<unit> unit hub (2026-12-11: #/u/<unit>/learn|practice|quiz|games|sim), #/u/<unit>/<n> lesson screen, #/quiz/<unit>, #/test practice test, #/review smart review, #/numbers,
   #/shapes, #/who, #/wheel (wheel.js), #/mirror (mirror.js), #/road, #/limit, #/signs, #/teen, #/log, #/bring, #/ready (certificate).
   Smart review: every answer anywhere moves that question between boxes 0-4 (wrong = box 0, due now; right = next box,
   due in 0/1/3/7/14 days). Three right in a row = mastered. Saved only in this browser (localStorage aslcool-permit-v1). */
(function () {
  'use strict';
  var D = window.PERMIT || { units: [], bank: [], signs: {}, extras: {}, scenarios: [] };
  var KEY = 'aslcool-permit-v1', TEST_N = 35, TEST_SIGNS = 15, PASS = 28, DAYS = [0, 1, 3, 7, 14];
  var S = { box: {}, units: {}, tests: [], log: [], name: '' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in sv) S[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Couldn’t save in this browser.'); } if (window.permitBadges) window.permitBadges(); }
  var Q = {}; D.bank.forEach(function (q) { Q[q.id] = q; });
  // 2026-12-10: duplicate questions were merged; move a student's saved progress on a removed copy to the copy that stayed (keep the stronger record)
  (function () { var m = D.merged || {}, ch = false; Object.keys(m).forEach(function (o) { var r = S.box[o]; if (!r) return; var k = S.box[m[o]]; if (!k || (r.b || 0) > (k.b || 0)) { if (k) { r.n = (r.n || 0) + (k.n || 0); r.w = (r.w || 0) + (k.w || 0); } S.box[m[o]] = r; } else { k.n = (k.n || 0) + (r.n || 0); k.w = (k.w || 0) + (r.w || 0); } delete S.box[o]; ch = true; }); if (ch) save(); })();
  var U = {}; D.units.forEach(function (u) { U[u.id] = u; });
  function unitOpen(id) { return !window.ASLF || window.ASLF.show(id); }      // 2026-12-11 Teacher Portal: closed units stay out of mixed practice
  // per-question switch (2026-12-11): a teacher hides one question. The id is made from the ENGLISH prompt, so one switch covers
  // both languages: in Spanish mode the English prompts are read from course.js (by question id). Until that arrives nothing is hidden and no button shows.
  var QEN = D.lang === 'es' ? null : true;
  if (!QEN && window.ASLF && window.ASLF.qOff && window.fetch) fetch('course.js').then(function (r) { return r.text(); }).then(function (t) {
    var m = {}; JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)).bank.forEach(function (x) { m[x.id] = x.q; }); QEN = m; }).catch(function () {});
  function qEn(q) { return QEN === true ? q.q : QEN ? QEN[q.id] || null : null; }
  function qHid(q) { var t = qEn(q); return !!(t && window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); }
  function qBtn(q) { var t = qEn(q), u = U[q.unit]; return t && window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u ? u.title : 'Permit') : ''; }
  function qOpen(id) { var q = Q[id]; return !!q && (!q.unit || unitOpen(q.unit)) && !qHid(q); }
  var main = document.getElementById('main');
  var SPOT = window.KIT ? window.KIT.spot('dmv') : { save: function () {}, get: function () { return null; }, clear: function () {} };      // 2026-12-10 shared kit

  // ---------- Español (2026-12-09) ----------
  // Course text comes from course-es.js. On-screen text written in the code is swapped through ui-es.js
  // (window.PERMIT_UI_ES: English text with every number as # -> Spanish with #). Drawings (svg) are never touched.
  var ES = D.lang === 'es' && window.PERMIT_UI_ES ? window.PERMIT_UI_ES : null;
  (function () {
    var fbn = document.getElementById('findBtn'); if (fbn && D.lang === 'es') { fbn.title = 'Búscalo'; fbn.setAttribute('aria-label', 'Búscalo'); }
    var lb = document.getElementById('langBtn'); if (!lb) return;
    lb.innerHTML = D.lang === 'es' ? '🌎 <span class="lbw">English</span><span class="lbs">EN</span>' : '🌎 <span class="lbw">Español</span><span class="lbs">ES</span>'; lb.setAttribute('lang', D.lang === 'es' ? 'en' : 'es');
    lb.onclick = function () { try { localStorage.setItem(KEY + '-lang', D.lang === 'es' ? 'en' : 'es'); } catch (e) {} location.reload(); };
  })();
  var DONE = new Set();      // text we produced: never translate it again (stops A->B->A loops)
  // joined pieces: "❌ The answer is: " + an answer, "🔒 " + a badge rule, "Title · 3 of 8"
  var PRE = [['❌ Not quite. The answer is: ', '❌ Casi. La respuesta es: '], ['❌ The answer is: ', '❌ La respuesta es: '], ['You picked: ', 'Elegiste: '],
    ['📘 From: ', '📘 De la unidad: '], ['📖 Rules of the Road, page ', '📖 Manual Rules of the Road, página '], ['Rules of the Road, page ', 'Manual Rules of the Road, página '], ['page ', 'página '],
    ['✔ Counts for: ', '✔ Cuenta como: '], ['✘ Doesn’t count: ', '✘ No cuenta: '], ['Question ', 'Pregunta '], ['Screen ', 'Pantalla '], ['The answer is: ', 'La respuesta es: ']];
  function trES(s) {
    var r = trES1(s); if (r != null || !ES || !s || DONE.has(s)) return r;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2], out = null, k;
    for (k = 0; k < PRE.length && out == null; k++) if (core.indexOf(PRE[k][0]) === 0) { var rest = core.slice(PRE[k][0].length); out = PRE[k][1] + (trES1(rest) || trES2(rest) || rest); }
    if (out == null) out = trES2(core);
    if (out == null && /\d+ of \d+/.test(core) && !/[A-Za-z]{3}/.test(core.replace(/\d+ of \d+/g, ''))) out = core;
    if (out == null) return null;
    out = m[1] + out.replace(/(\d+) of (\d+)/g, '$1 de $2') + m[3]; DONE.add(out); return out;
  }
  function trES2(core, depth) {      // split a joined line into pieces, translate the pieces we know, put it back together
    depth = depth || 0; if (depth > 4) return null;
    var one = function (p) {
      var x = trES1(p); if (x != null) return x;
      if (/[.!?]$/.test(p)) { x = trES1(p.slice(0, -1)); if (x != null) return x + p.slice(-1); } else { x = trES1(p + '.'); if (x != null) return x.replace(/\.$/, ''); }
      var e = /^([^A-Za-z¿¡]+?)\s*([A-Za-z][\s\S]*)$/.exec(p); if (e && e[1] && !/\d/.test(e[1])) { x = one(e[2]) || trES2(e[2], depth + 1); if (x != null) return e[1] + ' ' + x.replace(/^\s+/, ''); }
      if (/^\d+ of \d+$/.test(p)) return p.replace(' of ', ' de ');
      return null;
    };
    var seps = [/(\. )/, /( · )/, /(: )/, /(, | and )/];
    for (var k = 0; k < seps.length; k++) {
      var bits = core.split(seps[k]); if (bits.length < 3) continue;
      var all = k >= 3, miss = 0, changed = false, out = bits.map(function (b, n) { if (n % 2) return b === ' and ' ? ' y ' : b; var x = one(b) || trES2(b, depth + 1); if (x != null) { changed = true; return x; } miss++; return b; });
      if (changed && !(all && miss)) return out.join('');      // a list (", " / " and ") only if every part is known
    }
    return depth ? null : one(core);
  }
  function trES1(s) {
    if (!ES || !s || DONE.has(s) || !/[A-Za-z]{2}/.test(s)) return null;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2], nums = [], key = core.replace(/\d[\d,.:]*/g, function (n) { nums.push(n); return '#'; });
    var v = ES[key]; if (v == null) return null; var k = 0;
    var r = m[1] + v.replace(/#/g, function () { return nums[k++] || ''; }) + m[3]; DONE.add(r); return r;
  }
  function trNode(root) {
    if (!ES) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: function (n) {
      if (n.nodeType === 1) return /^(svg|script|style|textarea)$/i.test(n.nodeName) || n.hasAttribute('data-noes') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
      return NodeFilter.FILTER_ACCEPT; } }), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) { var v = trES(n.nodeValue); if (v != null && v !== n.nodeValue) n.nodeValue = v; });
    if (root.querySelectorAll) [].forEach.call(root.querySelectorAll('[aria-label],[title],[placeholder]'), function (el) {
      if (el.closest('svg')) return;
      ['aria-label', 'title', 'placeholder'].forEach(function (a) { var o = el.getAttribute(a), v = trES(o); if (v != null && v !== o) el.setAttribute(a, v); }); });
  }
  if (ES) {
    var busy = false;
    new MutationObserver(function (ms) { if (busy) return; busy = true; ms.forEach(function (m) {
      if (m.type === 'characterData') { var v = trES(m.target.nodeValue); if (v != null && v !== m.target.nodeValue && !(m.target.parentNode && m.target.parentNode.closest && m.target.parentNode.closest('svg'))) m.target.nodeValue = v; }
      else [].forEach.call(m.addedNodes, function (a) { if (a.nodeType === 3) { if (!(a.parentNode && a.parentNode.closest && a.parentNode.closest('svg'))) { var v = trES(a.nodeValue); if (v != null) a.nodeValue = v; } } else if (a.nodeType === 1 && !a.closest('svg')) trNode(a); });
    }); busy = false; }).observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener('DOMContentLoaded', function () { trNode(document.body); });
    var _alert = window.confirm; window.confirm = function (s) { return _alert(trES(s) || s); };
    document.title = 'Permiso de Illinois: práctica · asl.cool';
  }

  // ---------- small helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // 2026-12-10 driving-vocabulary glossary (Colleen's item 9): the first use of each glossary word on a lesson screen gets a dotted underline;
  // tapping it shows a plain definition, an example, and sometimes a picture. Lessons and the word list only: never in the practice test.
  var GL = D.glossary || [], GLre = null, GLmap = {};
  (function () { var w = []; GL.forEach(function (g) { (D.lang === 'es' ? g.es : g.en).forEach(function (t) { GLmap[t.toLowerCase()] = g; w.push(t); }); });
    w.sort(function (a, b) { return b.length - a.length; }); if (w.length) GLre = new RegExp('(^|[^\\wáéíóúñ])(' + w.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')(?![\\wáéíóúñ])', 'i'); })();
  function glossify(root) {
    if (!root || !GLre) return; var used = {}, walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], t;
    while ((t = walk.nextNode())) if (!t.parentNode.closest('a,button,.srcx,.gl')) nodes.push(t);
    nodes.forEach(function (node) { var txt = node.nodeValue, m, frag = null, last = 0, rest = txt, off = 0;
      while ((m = GLre.exec(rest))) { var word = m[2], g = GLmap[word.toLowerCase()], at = off + m.index + m[1].length; off = at + word.length; rest = txt.slice(off);
        if (!g || used[g.id]) continue; used[g.id] = 1; frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(txt.slice(last, at))); var bt = document.createElement('button'); bt.className = 'gl'; bt.type = 'button'; bt.setAttribute('data-g', g.id); bt.textContent = word; frag.appendChild(bt); last = at + word.length; }
      if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); node.parentNode.replaceChild(frag, node); } });
    root.querySelectorAll('.gl').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); glPop(b); }; });
  }
  function glCard(g) { var es = D.lang === 'es';
    return '<b>' + esc((es ? g.es : g.en)[0]) + '</b>' + (es ? ' <span class="mute small">(en inglés: ' + esc(g.en[0]) + ')</span>' : '') + '<p>' + esc(es ? g.def_es : g.def) + '</p>' +
      (g.ex ? '<p class="small"><i>' + (es ? 'Ejemplo: ' : 'Example: ') + esc(es ? g.ex_es : g.ex) + '</i></p>' : '') + (g.img ? '<img src="img/' + esc(g.img) + '.jpg" alt="" loading="lazy">' : ''); }
  function glPop(b) { var old = document.getElementById('glpop'); if (old) { old.remove(); if (old.getAttribute('data-for') === b.getAttribute('data-g')) return; }
    var g = GL.filter(function (x) { return x.id === b.getAttribute('data-g'); })[0]; if (!g) return;
    var p = document.createElement('div'); p.id = 'glpop'; p.setAttribute('data-for', g.id); p.setAttribute('role', 'dialog'); p.innerHTML = '<button class="glx" aria-label="Close">✕</button>' + glCard(g) + '<a class="small" href="#/words">' + (D.lang === 'es' ? '📘 Todas las palabras' : '📘 All driving words') + '</a>';
    b.insertAdjacentElement('afterend', p); p.querySelector('.glx').onclick = function () { p.remove(); }; }
  document.addEventListener('click', function (e) { var p = document.getElementById('glpop'); if (p && !p.contains(e.target)) p.remove(); });
  function wordList() { var es = D.lang === 'es', L = GL.slice().sort(function (a, b) { return (es ? a.es : a.en)[0].localeCompare((es ? b.es : b.en)[0]); });
    main.innerHTML = '<div class="card" id="wds"><div class="row"><h2 class="grow" style="margin:0 0 8px">📘 ' + (es ? 'Palabras de manejo' : 'Driving words') + '</h2>' + kitSpk('wds') + '</div><p class="small mute">' + (es ? 'Palabras del manual, en palabras sencillas. En las lecciones, toca una palabra subrayada para verla.' : 'Words from the handbook, in plain words. In the lessons, tap an underlined word to see it.') + '</p>' +
      L.map(function (g) { return '<div class="glrow" id="w-' + esc(g.id.replace(/\W+/g, '-')) + '">' + glCard(g) + '</div>'; }).join('') + '<div class="row" style="margin-top:12px"><a class="btn" href="#/">🏠 ' + (es ? 'Curso' : 'Course') + '</a></div></div>'; }
  function md(s) {      // the lesson text format: blank line = new paragraph, "- " = bullet, **bold**
    return String(s || '').split(/\n\s*\n/).map(function (blk) {
      var lines = blk.split('\n'), bul = lines.every(function (l) { return /^\s*- /.test(l) || !l.trim(); });
      var f = function (t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>'); };      // [words](https://...) = an official link
      if (bul) return '<ul>' + lines.filter(function (l) { return l.trim(); }).map(function (l) { return '<li>' + f(l.replace(/^\s*- /, '')) + '</li>'; }).join('') + '</ul>';
      var out = '', items = [];
      lines.forEach(function (l) { if (/^\s*- /.test(l)) items.push('<li>' + f(l.replace(/^\s*- /, '')) + '</li>'); else { if (items.length) { out += '<ul>' + items.join('') + '</ul>'; items = []; } out += (out && !/<\/ul>$/.test(out) ? '<br>' : '') + f(l); } });
      return (out ? '<p>' + out + '</p>' : '') + (items.length ? '<ul>' + items.join('') + '</ul>' : '');
    }).join('');
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.className = 'toast on'; clearTimeout(toast.t); toast.t = setTimeout(function () { t.className = 'toast'; }, 2600); }
  var UID = 0;
  function uniq(svg) { var n = ++UID; return svg.replace(/id="([\w-]+)"/g, 'id="$1_' + n + '"').replace(/url\(#([\w-]+)\)/g, 'url(#$1_' + n + ')').replace(/href="#([\w-]+)"/g, 'href="#$1_' + n + '"'); }      // each drawing gets its own arrowhead ids, so a hidden sign can't take another sign's arrows with it
  function signHtml(id) { var s = window.SIGNS && window.SIGNS[id]; return s ? uniq(s.svg()) : ''; }
  function signName(id) { var s = D.signs[id] || (window.SIGNS && window.SIGNS[id]); return s ? s.name : id; }
  function now() { return Date.now(); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function pageRef(q) { return q.page ? (D.lang === 'es' ? 'Manual Rules of the Road, página ' : 'Rules of the Road, page ') + esc(q.page) : ''; }
  function quoteHtml(q) { return '<q lang="en" data-noes>' + esc(q.quote) + '</q>' + (D.lang === 'es' ? ' <span class="small mute" data-noes>(texto del manual en inglés)</span>' : ''); }

  // ---------- read aloud (the browser's own voice; nothing is sent anywhere) ----------
  var syn = window.speechSynthesis;
  function say(text) {
    if (!syn) return toast('This browser can’t read aloud.');
    if (syn.speaking) { syn.cancel(); if (say.last === text) { say.last = ''; return; } }
    say.last = text;
    var parts = String(text).replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) || [text], es = D.lang === 'es', vs = syn.getVoices().filter(function (v) { return es ? /^es/i.test(v.lang) : /^en-US/i.test(v.lang); });
    parts.forEach(function (p) { var u = new SpeechSynthesisUtterance(p.trim()); u.lang = es ? 'es-US' : 'en-US'; if (vs.length) u.voice = vs.filter(function (v) { return es ? /es-US|es-MX/.test(v.lang) : /Google US English/.test(v.name); })[0] || vs[0]; syn.speak(u); });
  }
  function spk(id) { return '<button class="spk noprint" title="Read aloud" aria-label="Read aloud" data-say="' + id + '">🔊</button>'; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-say]'); if (!b) return;
    var el = document.getElementById(b.getAttribute('data-say')); if (!el) return;
    var hid = [].slice.call(el.querySelectorAll('svg')); hid.forEach(function (s) { s.style.display = 'none'; });   // skip drawings' labels
    var txt = el.innerText; hid.forEach(function (s) { s.style.display = ''; }); say(txt);
  });
  window.addEventListener('hashchange', function () { if (syn) syn.cancel(); });
  // accessibility (2026-12-09): Enter or Space on a drawing's tap target taps its center
  document.addEventListener('keydown', function (e) {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.closest) return; var el = e.target.closest('[data-kbd]'); if (!el) return;
    e.preventDefault(); var r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  });

  // ---------- memory of every question (smart review) ----------
  function rec(id) { return S.box[id] || null; }
  function mark(id, right) {
    var r = S.box[id] || { b: 0, s: 0, n: 0, w: 0, due: 0 };
    r.n++; if (right) { r.s++; r.b = Math.min(4, r.b + 1); } else { r.w++; r.s = 0; r.b = 0; }
    r.due = now() + DAYS[r.b] * 864e5 - 36e5; S.box[id] = r; save();
  }
  function mastered(id) { var r = rec(id); return !!(r && r.s >= 3); }
  function reviewPool() {
    var t = now(), missed = [], due = [], fresh = [];
    D.bank.forEach(function (q) { if (!qOpen(q.id)) return; var r = rec(q.id); if (!r) fresh.push(q.id); else if (r.s < 3 && r.w > 0 && r.due <= t) missed.push(q.id); else if (r.due <= t && r.s < 3) due.push(q.id); });
    return { missed: shuffle(missed), due: shuffle(due), fresh: shuffle(fresh) };
  }
  function reviewCount() { var p = reviewPool(); return p.missed.length + p.due.length; }

  // ---------- unit status ----------
  function unitQs(uid) { return D.bank.filter(function (q) { return q.unit === uid && !qHid(q); }).map(function (q) { return q.id; }); }
  function ustate(uid) { var u = S.units[uid] || {}; return u.best >= 80 ? 'done' : (u.read || u.best != null || u.at > 0) ? 'learn' : 'new'; }
  function chip(st) { return '<span class="chip ' + st + '">' + { new: '○ Not started', learn: '◐ In progress', done: '✓ Mastered' }[st] + '</span>'; }

  // ---------- readiness ----------
  function readiness() {
    var n = D.units.length, m = D.units.filter(function (u) { return ustate(u.id) === 'done'; }).length;
    var last3 = S.tests.slice(-3), streak = 0; for (var i = S.tests.length - 1; i >= 0 && S.tests[i].pass; i--) streak++;
    var qm = D.bank.filter(function (q) { return mastered(q.id); }).length;
    var pct = Math.round(((n ? m / n : 0) * 50) + (Math.min(streak, 3) / 3 * 40) + (qm / Math.max(1, D.bank.length) * 10));
    return { units: m, unitsN: n, streak: streak, last3: last3, qm: qm, pct: Math.min(100, pct), ready: n > 0 && m === n && streak >= 3 };
  }


  // ---------- badges (2026-12-10, plan: dev/permit/badges-plan.md; Colleen's batch 15 pictures in anim/badges) ----------
  // S.badge.did = things done in games (saved once each), S.badge.got = badge id -> date earned
  S.badge = S.badge || {}; S.badge.did = S.badge.did || {}; S.badge.got = S.badge.got || {};
  function did(key) { if (!S.badge.did[key]) { S.badge.did[key] = 1; save(); } }
  // 2026-12-10: Colleen removed the Garage and tokens (no rewards layer); clear any saved ones
  delete S.tok; delete S.cars; delete S.fav; delete S.dragLv;
  function hasAll(keys) { return keys.every(function (k) { return S.badge.did[k]; }); }
  function mast() { return [].slice.call(arguments).every(function (u) { return ustate(u) === 'done'; }); }
  var BADGES = [
    ['learners-permit', 'Learner’s Permit', 'Master your first unit (80% or better on its quiz).', function () { return D.units.some(function (u) { return ustate(u.id) === 'done'; }); }, 1],
    ['road-sign-master', 'Road Sign Master', 'Master Road Signs and Signals and Road Lines, and get a perfect Read the Road game.', function () { return mast('signs', 'signals-markings') && S.badge.did['road:perfect']; }],
    ['right-of-way-expert', 'Right of Way Expert', 'Master Who Goes First, and solve every Who Goes First puzzle right on the first try.', function () { return mast('right-of-way') && (D.scenarios || []).length > 0 && hasAll(D.scenarios.map(function (s) { return 'who:' + s.id; })); }],
    ['school-zone-protector', 'School Zone Protector', 'Get a perfect game in What’s the limit? Level 1 and Level 2.', function () { return hasAll(['limit:1', 'limit:2']); }],
    ['railroad-safety-expert', 'Railroad Safety Expert', 'Master Special Stops (railroad crossings, school buses, emergency vehicles).', function () { return mast('special-stops'); }],
    ['safe-following-distance-champion', 'Safe Following Distance Champion', 'Master Safe Driving Skills (it starts with the three-second rule).', function () { return mast('safe-driving'); }],
    ['perfect-parking', 'Perfect Parking', 'Master Parking and Safety Laws, and get all 3 hill-parking rounds right in Behind the Wheel (uphill, downhill, no curb).', function () { return mast('parking-safety-laws') && hasAll(['wheel:hill0', 'wheel:hill1', 'wheel:hill2']); }],
    ['night-driving-expert', 'Night Driving Expert', 'Behind the Wheel: the sunset, oncoming high beams, and headlights-fail rounds, each safe without a hint.', function () { return hasAll(['wheel:sunset', 'wheel:dim', 'wheel:nolights']); }],
    ['winter-driving-expert', 'Winter Driving Expert', 'Behind the Wheel: the snow, heavy rain, and fog rounds, each safe without a hint.', function () { return hasAll(['wheel:winter', 'wheel:rain', 'wheel:fog']); }],
    ['hazard-hunter', 'Hazard Hunter', 'Behind the Wheel: every emergency round safe without a hint (stranded, blowout, brakes fail, stuck gas pedal, siren, police).', function () { return hasAll(['wheel:stranded', 'wheel:blowout', 'wheel:brakes', 'wheel:stuck', 'wheel:siren', 'wheel:police']); }],
    ['defensive-driver', 'Defensive Driver', 'Get a perfect Mirror Check game (every round safe, no hints).', function () { return S.badge.did['mirror:perfect']; }],
    ['car-care-expert', 'Road Ready', 'Master Your Car’s Equipment and Owning a Vehicle.', function () { return mast('equipment', 'owning-a-vehicle'); }],      // was Car Care Expert (renamed 2026-12-09; id kept so earned badges stay); Road Ready picture 12/12 (badges-02)
    ['perfect-practice-test', 'Perfect Practice Test', 'Get 35 out of 35 on a practice test.', function () { return S.tests.some(function (x) { return x.r >= TEST_N; }); }],
    ['drivers-license', 'Driver’s License', 'Earn the “I’m ready” certificate: every unit mastered and 3 practice tests passed in a row.', function () { return readiness().ready; }, 1],
    ['road-ready-champion', 'Road Ready Champion', 'Earn the 14 badges above.', function () { return BADGES.slice(0, 14).every(function (b) { return S.badge.got[b[0]]; }); }],
    // 2026-12-09: badges for the drill games (emoji until Colleen makes pictures: b[5])
    ['on-the-road', 'On the Road', 'Get a perfect game in Hazard Hunt, Three-Second Rule, Roundabout and Night Lights.', function () { return hasAll(['hazard:perfect', 'follow:perfect', 'round:perfect', 'night:perfect']); }],
    ['rule-keeper', 'Rule Keeper', 'Get a perfect game in Can I Park Here?, Who Must Stop?, At a Crash and What Happens Next?', function () { return hasAll(['park:perfect', 'bus:perfect', 'crash:perfect', 'next:perfect']); }],
    ['share-the-road', 'Share the Road', 'Get a perfect game in Truck No-Zones and Hand Signals.', function () { return hasAll(['truck:perfect', 'hand:perfect']); }],
    ['inspector', 'Inspector', 'Get a perfect game in Car Check, Buying a Car and The DMV Visit.', function () { return hasAll(['car:perfect', 'buy:perfect', 'visit:perfect']); }],
    ['game-master', 'Game Master', 'Get a perfect game in every game on the Games page.', function () { return !!(GAMES && GAMES.length) && GAMES.every(function (g) { return !g[5] || S.badge.did[g[5]]; }); }]];
  function bimg(b, cls) { return b[5] ? '<div class="bemo' + (cls || '') + '">' + b[5] + '</div>' : '<img src="anim/badges/' + b[0] + '.png" alt="">'; }
  var badgeNew = [];
  window.permitBadges = function () {
    var fresh = [];
    for (var pass = 0; pass < 2; pass++) BADGES.forEach(function (b) { if (!S.badge.got[b[0]] && b[3]()) { S.badge.got[b[0]] = today(); fresh.push(b); } });   // twice: the last badge needs the others
    if (!fresh.length) return;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    badgeNew = badgeNew.concat(fresh); badgePop();
  };
  function badgePop() {
    if (!badgeNew.length || document.getElementById('bpop')) return;
    var b = badgeNew.shift(), d = document.createElement('div'); d.id = 'bpop'; d.setAttribute('role', 'status');
    d.innerHTML = bimg(b) + '<div><b>🎉 New badge!</b><div>' + esc(b[1]) + '</div><div class="row" style="margin-top:6px"><a class="btn sm main" href="#/badges">See my badges</a><button class="btn sm" id="bpx">OK</button></div></div>';
    document.body.appendChild(d);
    var close = function () { d.remove(); setTimeout(badgePop, 300); };
    d.querySelector('#bpx').onclick = close; d.querySelector('a').onclick = close;
  }
  window.BADGE = { did: did };
  function badgesPage() {
    var n = BADGES.filter(function (b) { return S.badge.got[b[0]]; }).length;
    main.innerHTML = '<div class="card"><h2>🎖️ My badges: ' + n + ' of ' + BADGES.length + '</h2><p class="small mute">Earn them by showing you know it. Saved only in this browser.</p><div class="bgrid">' +
      BADGES.map(function (b) { var g = S.badge.got[b[0]]; return '<div class="bdg' + (g ? ' got' : '') + '">' + bimg(b) + '<b>' + esc(b[1]) + '</b><div class="small">' + (g ? '✅ Earned ' + esc(new Date(g + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })) : '🔒 ' + esc(b[2])) + '</div>' + (b[4] ? '<div class="small mute">Practice badge, not a real permit or license.</div>' : '') + '</div>'; }).join('') +
      '</div><div class="row" style="margin-top:12px"><a class="btn" href="#/">🏠 Course</a></div></div>';
  }

  // ---------- games page (2026-12-09) ----------
  // [href, icon, title, what it practices, section, perfect key (shows ✓), unit it comes from]
  var GAMES = [
    ['#/wheel', '🚘', 'Behind the Wheel', 'Use the controls: lights, wipers, signals, brakes', 'On the road', '', 'Safe Driving Skills'],
    ['#/mirror', '🪞', 'Mirror Check', 'Mirrors and blind spots before you move', 'On the road', 'mirror:perfect', 'Speed, Passing and Lanes'],
    ['#/hazard', '🔎', 'Hazard Hunt', 'Spot every hazard, then choose what to do', 'On the road', 'hazard:perfect', 'Sharing the Road'],
    ['#/follow', '⏱️', 'Three-Second Rule', 'Following distance, in good and bad weather', 'On the road', 'follow:perfect', 'Safe Driving Skills'],
    ['#/round', '🔄', 'Roundabout', 'Yield, enter right, signal right to exit', 'On the road', 'round:perfect', 'Who Goes First'],
    ['#/night', '🌙', 'Night Lights', 'When to dim your high beams', 'On the road', 'night:perfect', 'Safe Driving Skills'],
    ['#/hand', '✋', 'Hand Signals', 'Turn and stop signals with your arm', 'On the road', 'hand:perfect', 'Who Goes First'],
    ['#/spot', '👀', 'Sign Spotter', 'Read the meaning, find the sign', 'Signs and rules', 'spot:perfect', 'Road Signs'],
    ['#/match', '🧩', 'Match it: signs', 'Match 6 signs to what they mean', 'Signs and rules', 'match:perfect', 'Road Signs'],
    ['#/road', '🛣️', 'Read the Road', 'Lines and markings on the road', 'Signs and rules', 'road:perfect', 'Signals and Road Lines'],
    ['#/limit', '🎯', 'What’s the limit?', 'Illinois speed limits', 'Signs and rules', 'limit:1', 'Speed, Passing and Lanes'],
    ['#/limit?lv=2', '🎯', 'What’s the limit? Level 2', 'Read the road AND the signs', 'Signs and rules', 'limit:2', 'Speed, Passing and Lanes + Road Signs'],
    ['#/who', '🚗', 'Who goes first?', 'Right-of-way puzzles', 'Signs and rules', '', 'Who Goes First'],
    ['#/park', '🅿️', 'Can I Park Here?', 'Parking distances: hydrants, crosswalks, stop signs', 'Signs and rules', 'park:perfect', 'Parking and Safety Laws'],
    ['#/parallel', '🅿️', 'Parallel Parking', 'Watch the 6 steps, pick what comes next, check the parking', 'On the road', 'parallel:perfect', 'Parking and Safety Laws'],
    ['#/moves', '🔄', 'Turnabouts and Parking Lots', '8 moves step by step: three-point turn, angle parking, backing out', 'On the road', 'moves:perfect', 'Getting Your License'],
    ['#/reverse', '⏪', 'Backing Up', 'Back up straight, steer in reverse, fix mistakes', 'On the road', 'reverse:perfect', 'Getting Your License'],
    ['#/turns', '↪️', 'Turn Into the Right Lane', 'Right turns, left turns, one-way streets', 'On the road', 'turns:perfect', 'Who Goes First'],
    ['#/control', '🎛️', 'Car Control', 'Hold the wheel, steer smoothly, use the pedals', 'On the road', 'control:perfect', 'Safe Driving Skills'],
    ['#/size', '📏', 'How Big Is Your Car?', 'Mirrors, bumpers, and tight spaces', 'On the road', 'size:perfect', 'Safe Driving Skills'],
    ['#/sos', '🆘', 'When Things Go Wrong', 'Blowouts, skids, brakes that fail', 'On the road', 'sos:perfect', 'Safe Driving Skills'],
    ['#/safe55', '❄️', 'Is 55 Safe Today?', 'Pick a safe speed: sunny day or snow', 'On the road', 's55:perfect', 'Safe Driving Skills'],
    ['#/ahead', '👀', 'Road Ahead', 'See it, choose, then watch the right move', 'On the road', 'ahead:perfect', 'Safe Driving Skills'],
    ['#/cam', '📹', 'What Went Wrong?', 'Watch the traffic camera, then find the mistake', 'On the road', 'cam:perfect', 'Right-of-way and safe driving'],
    ['#/drive', '🕹️', 'Park It Yourself', 'Drive the car yourself: six parking levels', 'On the road', 'drive:perfect', 'Safe Driving Skills'],
    ['#/bus', '🚌', 'Who Must Stop?', 'School buses and railroad crossings', 'Signs and rules', 'bus:perfect', 'Special Stops'],
    ['#/truck', '🚚', 'Truck No-Zones', 'Trucks, bikes, motorcycles and walkers', 'Signs and rules', 'truck:perfect', 'Sharing the Road'],
    ['#/detective', '🎫', 'Ticket Detective', 'Two drivers, one rule: who did it right?', 'Signs and rules', 'detective:perfect', 'Parking, passing, buses, phones and more'],
    ['#/crash', '🚨', 'At a Crash', 'What to do, and when to report it', 'Laws and paperwork', 'crash:perfect', 'Crashes and Tickets'],
    ['#/next', '⚖️', 'What Happens Next?', 'Suspension, revocation, and how long', 'Laws and paperwork', 'next:perfect', 'Losing Your License + DUI'],
    ['#/car', '🔍', 'Car Check', 'The equipment the law requires', 'Laws and paperwork', 'car:perfect', 'Your Car’s Equipment'],
    ['#/pulled', '🚓', 'Pulled Over', 'What to do when police stop you', 'Laws and paperwork', 'pulled:perfect', 'Parking and Safety Laws'],
    ['#/mistake', '🕵️', 'Spot the Mistake', 'Find where Jordan breaks the rules on a drive', 'Laws and paperwork', 'mistake:perfect', 'Every unit'],
    ['#/tonight', '🌙', 'Can I Drive Tonight?', 'Teen curfew, passengers and phones', 'Laws and paperwork', 'tonight:perfect', 'Teen Drivers'],
    ['#/buy', '🔑', 'Buying a Car', 'Title, plates, insurance and registration', 'Laws and paperwork', 'buy:perfect', 'Owning a Vehicle'],
    ['#/visit', '🪪', 'The DMV Visit', 'Papers, vision, the written test, fees', 'Laws and paperwork', 'visit:perfect', 'Getting Your License'],
    ['#/drag', '🏎️', 'Drag Strip', 'Race 3 cars: right answers drive you forward', 'Arcade', 'drag:win', 'Every unit'],
    ['#/cones', '🎁', 'Mystery Cones', 'Lift a traffic cone after every right answer', 'Arcade', 'cones:win', 'Every unit'],
    ['#/final', '🏁', 'Final Challenge', '2 rounds from 15 games: 30 in a row', 'Final', 'final:perfect', 'Every unit']];
  // Final Challenge: 2 rounds from each drill game, back to back (the games call CHAL.label in frame() and CHAL.next instead of their own Next button)
  var CHAL_GAMES = [['DRILLS', 'hunt'], ['DRILLS', 'follow'], ['DRILLS', 'hand'], ['DRILLS2', 'park'], ['DRILLS2', 'round'], ['DRILLS2', 'crash'], ['DRILLS2', 'night'], ['DRILLS3', 'bus'], ['DRILLS3', 'truck'], ['DRILLS3', 'next'], ['DRILLS3', 'car'], ['DRILLS3', 'buy'], ['DRILLS3', 'visit'], ['DRILLS3', 'tonight'], ['DRILLS3', 'pulled']];
  window.CHAL = { on: false };
  function finalGame() {
    var list = shuffle(CHAL_GAMES.filter(function (g) { return window[g[0]] && window[g[0]][g[1]]; })), C = window.CHAL = { on: true, gi: 0, k: 0, done: 0, right: 0, per: 2, total: list.length * 2 };
    C.label = function (title) { return '🏁 Final Challenge · ' + (C.done + 1) + ' of ' + C.total + ' · ' + title.replace(/^\S+\s/, ''); };
    C.next = function (m, go) {
      var ok = !!m.querySelector('#dfb .fb.ok'); C.done++; C.k++; if (ok) C.right++;
      var d = document.createElement('div'); d.className = 'row'; d.style.marginTop = '10px';
      d.innerHTML = '<span class="small mute">⭐ ' + C.right + ' of ' + C.done + '</span><span class="grow"></span><button class="btn main">' + (C.done >= C.total ? 'See my score' : 'Next ➜') + '</button>';
      m.querySelector('.card').appendChild(d);
      d.querySelector('button').onclick = function () { if (window.speechSynthesis) speechSynthesis.cancel(); window.scrollTo(0, 0); if (C.k < C.per) return go(); C.gi++; C.k = 0; start(); };
    };
    function start() {
      if (C.gi >= list.length) {
        C.on = false; if (C.right === C.total) did('final:perfect');
        main.innerHTML = '<div class="card"><h2>🏁 ' + C.right + ' of ' + C.total + '</h2><p>' + (C.right === C.total ? '🎉 A perfect Final Challenge! You know this book.' : C.right >= C.total * 0.8 ? 'Great work! Play the games you missed, then try again for a perfect run.' : 'Keep practicing: play the games one at a time, then come back.') + '</p><div class="row"><a class="btn main" href="#/final?' + now() + '">Try again</a><a class="btn" href="#/games">🎮 Games</a><a class="btn" href="#/">🏠 Course</a></div></div>';
        return;
      }
      var g = list[C.gi]; window[g[0]][g[1]](main);
    }
    start();
  }

  function gameTile(g) {
    var ok = g[5] && S.badge.did[g[5]];
    return '<a class="tool" href="' + g[0] + '" style="text-decoration:none"><b>' + g[1] + ' ' + esc(g[2]) + (ok ? ' <span title="Perfect game">✅</span>' : '') + '</b><span>' + esc(g[3]) + '</span><span class="gfrom">📘 From: ' + esc(g[6]) + '</span></a>';
  }
  function gamesPage() {
    var done = GAMES.filter(function (g) { return g[5] && S.badge.did[g[5]]; }).length, all = GAMES.filter(function (g) { return g[5]; }).length, h = '';
    ['Final', 'Arcade', 'On the road', 'Signs and rules', 'Laws and paperwork'].forEach(function (sec) {
      h += '<h3 style="margin:14px 0 6px">' + (sec === 'Final' ? 'Ready for a challenge?' : sec === 'Arcade' ? '🕹️ Arcade' : sec) + '</h3><div class="tools">' + GAMES.filter(function (g) { return g[4] === sec; }).map(function (g) {
        return gameTile(g);
      }).join('') + '</div>';
    });
    main.innerHTML = '<div class="card"><h2>🎮 Games</h2><p class="small mute" style="margin-top:0">Practice by playing. ✅ = you got a perfect game (' + done + ' of ' + all + '). Every answer comes from the Rules of the Road.</p>' + h + '<div class="row" style="margin-top:12px"><a class="btn" href="#/badges">🎖️ My badges</a><a class="btn" href="#/">🏠 Course</a></div></div>';
  }

  // ---------- home: 2026-12-12 chooser (kit/path.js), one question at a time; the old full home page is #/all ("View everything") ----------
  // Every new line of text here has a Spanish version at the end of ui-es.js.
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
    if (!window.KPATH) return homeAll();
    var es = D.lang === 'es', rc = reviewCount(), st = dailyStreak(), doneToday = S.daily.last === today(), r = readiness();
    function G(href) { var g = GAMES.filter(function (x) { return x[0] === href; })[0]; return g ? { href: g[0], icon: g[1], name: esc(g[2]) + (g[5] && S.badge.did[g[5]] ? ' ✅' : ''), sub: esc(g[3]) } : null; }
    function sec(name) { return GAMES.filter(function (g) { return g[4] === name; }).map(function (g) { return G(g[0]); }); }
    var units = D.units.filter(function (u) { return unitOpen(u.id); }).map(function (u) {
      var b = (S.units[u.id] || {}).best, stt = ustate(u.id);
      return { key: u.id, href: '#/u/' + u.id, icon: esc(u.icon || '📘'), label: esc(u.title), sub: stt === 'done' ? '✅ Mastered' : stt === 'learn' ? 'Started' : 'Not started yet', best: b };
    });
    units.forEach(function (o) { if (o.best != null) o.sub += ' · Best quiz: ' + o.best + '%'; delete o.best; });
    var tree = { q: 'What are you getting ready for?', opts: [
      units.length ? { key: 'unit', icon: '📘', label: 'A unit quiz', sub: 'Pick the unit: lesson, quiz, and games', next: { q: 'Which unit?', opts: units } } : null,
      { key: 'test', icon: '📝', label: 'A big test on all the units', sub: 'Signs, laws, and safe driving', next: { q: 'How do you want to study?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Cheat sheets, signs, and numbers', title: 'Go over what you need to know', items: [
          { href: '#/sheet', icon: '📄', name: 'Cheat sheets', sub: 'One printable page per unit, plus the night before' },
          { href: '#/signs', icon: '🛑', name: 'All the signs', sub: 'Every sign in the handbook, with what it means' },
          { href: '#/shapes', icon: '🔷', name: 'Sign shapes & colors', sub: 'Learn these first: a sign’s shape tells you a lot' },
          { href: '#/numbers', icon: '🔢', name: 'Must-know numbers', sub: 'Feet, ages, hours and limits people forget' },
          { href: '#/words', icon: '📘', name: 'Driving words', sub: 'Plain-word meanings of handbook words, with examples' },
          pods().length ? { href: '#/listen', icon: '💬', name: 'Read Along', sub: 'Two hosts talk through each unit: a conversation to read' } : null].filter(Boolean) },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'See why after every answer', title: 'Practice questions', items: [
          { href: '#/daily', icon: '🔥', name: 'Daily 5', sub: doneToday ? '✅ Done for today' : 'Five quick questions a day, picked from what you need most.' },
          { href: '#/review', icon: '🔁', name: 'Smart review', sub: rc ? rc + ' questions due' : 'Questions you missed come back until you know them' },
          { href: '#/mistake', icon: '🕵️', name: 'Spot the Mistake', sub: 'Find where Jordan breaks the rules on a drive' },
          { href: '#/detective', icon: '🎫', name: 'Ticket Detective', sub: 'Two drivers, one rule: who did it right?' }] },
        { key: 'self', icon: '📝', label: 'Test myself', sub: 'Score at the end, like the real thing', title: 'Test yourself', html: '<p class="small mute" style="margin:-4px 2px 12px">Ready to test: ' + r.pct + '%</p>', items: [
          { href: '#/test', icon: '📝', name: 'Practice test', sub: '35 questions, in the official workbook’s format' },
          { href: '#/final', icon: '🏁', name: 'Final Challenge', sub: '2 rounds from 15 games: 30 in a row' },
          { href: '#/printtest', icon: '🖨️', name: 'Print a practice test', sub: 'Pick units; new questions each time, answer key on its own page' },
          { href: '#/ready', icon: '🏅', name: 'My certificate', sub: r.ready ? 'You earned it!' : 'Unlocks when you’re ready' }] }
      ] } },
      { key: 'drive', icon: '🚗', label: 'Safer driving', sub: 'Apply the rules and make safer driving decisions.', next: { q: 'What do you want to work on?', opts: [
        { key: 'road', icon: '🛣️', label: 'On the road', sub: 'Mirrors, turns, parking, and emergencies', title: 'On the road', items: sec('On the road') },
        { key: 'signs', icon: '🛑', label: 'Signs and rules', sub: 'Signs, right of way, buses, and trucks', title: 'Signs and rules', items: sec('Signs and rules') },
        { key: 'laws', icon: '⚖️', label: 'Laws and paperwork', sub: 'Crashes, tickets, and getting pulled over', title: 'Laws and paperwork', items: sec('Laws and paperwork') }
      ] } },
      { key: 'license', icon: '🪪', label: 'My next license step', sub: 'Teen rules, driving log, and what to bring', title: 'Your next license step', items: [
        { href: '#/teen', icon: '🧑‍🎓', name: 'Teen driver rules', sub: 'What you can and can’t do with a permit' },
        { href: '#/log', icon: '🗒️', name: 'Practice driving log', sub: 'Track your hours and print it for a parent' },
        { href: '#/bring', icon: '🎒', name: 'What to bring', sub: 'Checklist for your Secretary of State visit' },
        G('#/visit'), G('#/tonight'),
        { href: 'rules-of-the-road-2026.pdf', attrs: ' download="Illinois Rules of the Road 2026.pdf" target="_blank" rel="noopener"', icon: '📕', name: 'Rules of the Road book', sub: es ? 'Descarga el manual oficial 2026 (PDF). Solo está en inglés en línea: pregunta en una oficina de la Secretaría de Estado si tienen una copia en español.' : 'Download the official 2026 handbook (PDF)' }].filter(Boolean) },
      { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'Solo, or with your class', next: { q: 'Who is playing?', opts: [
        { key: 'join', href: '#/join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' },
        { key: 'solo', icon: '🎮', label: 'Just me', sub: 'Arcade games and the Final Challenge', title: 'Games to play on your own', items: sec('Arcade').concat([G('#/final'), G('#/mistake'), G('#/who'), { href: '#/games', icon: '🗂️', name: 'All the games by topic', sub: GAMES.length + ' games' }]).filter(Boolean) }
      ] } },
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board or print', title: 'For teachers', items: [
        { href: '#/class', icon: '📽️', name: 'Run a class game', sub: 'Students join on their own devices' },
        G('#/wheel'), G('#/hazard'), G('#/parallel'),
        window.KPRES && GL.length && (!window.ASLF || window.ASLF.show('present')) ? { href: '#/present', icon: '🖥️', name: 'Present the driving words', sub: 'For class: one big card at a time on the board' } : null,
        window.KPRINT && (!window.ASLF || window.ASLF.show('printtest')) ? { href: '#/printtest', icon: '🖨️', name: 'Print a practice test', sub: 'Pick units; new questions each time, answer key on its own page' } : null,
        { href: '#/sheet', icon: '📄', name: 'Cheat sheets', sub: 'One printable page per unit, plus the night before' },
        { href: 'teachers.html', icon: '📄', name: 'Teacher guide', sub: 'One page: what is on this site' }].filter(Boolean) }
    ] };
    var cont = S.lastUnit && U[S.lastUnit] && unitOpen(S.lastUnit) && ustate(S.lastUnit) !== 'done' ? U[S.lastUnit] : null, cu = cont && S.units[cont.id] || {};
    var top = cont ? '<a class="card" href="#/u/' + cont.id + (cu.at > 0 && !cu.read ? '/' + cu.at : '') + '" style="display:flex;gap:14px;align-items:center;text-decoration:none;color:inherit;border:2px solid var(--green,#3ecf8e)"><span style="font-size:34px" aria-hidden="true">' + esc(cont.icon || '📘') + '</span><span style="flex:1"><span class="small mute">▶ Pick up where you left off</span><br><b style="font-size:18px">' + esc(cont.title) + '</b></span><span aria-hidden="true" style="font-weight:800">➜</span></a>' : '';
    main.innerHTML = KPATH.render({ base: '#/go', all: '#/all', key: 'dmv', path: path || [], tree: tree, top: top }) +
      '<p style="text-align:center;margin:4px 0 0"><a class="small" href="#/progress" style="color:inherit">🖨️ My progress report</a> · <a class="small" href="#/badges" style="color:inherit">🎖️ My badges</a>' + (standalone ? '' : ' · <a class="small" href="#/install" style="color:inherit">📲 Put it on your home screen</a>') + '</p>';
  }
  function homeAll() {
    var r = readiness(), rc = reviewCount(), firstOpen = (S.lastUnit && U[S.lastUnit] && ustate(S.lastUnit) !== 'done' ? U[S.lastUnit] : null) || (D.units.filter(function (u) { return ustate(u.id) === 'learn'; })[0] || D.units.filter(function (u) { return ustate(u.id) === 'new'; })[0] || {}).id;      // one recommended unit
    var unitsCard = '<div class="card"><h2>📚 Learn it: one unit at a time</h2><p class="small mute" style="margin-top:0">Each unit is a short lesson (about 5 minutes) with a quick check, then a quiz. Go in any order.</p><div class="grid">' +
      (D.units.length ? D.units.map(function (u, ui) {
        var st = ustate(u.id), b = (S.units[u.id] || {}).best;
        return '<div class="unit"><div class="t"><span class="ic">' + esc(u.icon || '📘') + '</span><a class="ulink" href="#/u/' + u.id + '">' + esc(u.title) + '</a></div><div>' + chip(st) + (b != null ? ' <span class="small mute">Best quiz: ' + b + '%</span>' : '') + '</div>' +
          '<div class="row"><a class="btn sm' + (u.id === firstOpen ? ' main' : '') + '" href="#/u/' + u.id + (S.units[u.id] && S.units[u.id].at > 0 && !S.units[u.id].read ? '/' + S.units[u.id].at : '') + '">📖 ' + (st === 'new' ? 'Start' : S.units[u.id] && S.units[u.id].at > 0 && !S.units[u.id].read ? 'Continue Learning' : 'Open Unit') + '</a><a class="btn sm" href="#/quiz/' + u.id + '">✏️ Quiz</a>' + (pod(u.id) ? '<a class="btn sm" href="#/listen/' + u.id + '" title="Read along">💬</a>' : '') + '</div></div>';
      }).join('') : '<p class="mute">The lessons are being written.</p>') + '</div></div>';
    var h = '<div class="card"><div class="row"><div class="grow"><h2 style="margin:0">' + (r.ready ? '🎉 You’re ready to test!' : '🚦 Ready to test?') + '</h2>' +
      '<div class="small mute">Our practice test: 35 questions (15 about signs), in the official workbook’s format. You need 28 right (80%) to pass it.</div></div><div class="big ' + (r.ready ? 'pass' : '') + '">' + r.pct + '%</div></div>' +
      '<div class="meter" style="margin-top:10px" aria-label="Ready ' + r.pct + '%"><i style="width:' + r.pct + '%"></i></div>' +
      '<ul class="checks small"><li>' + (r.units === r.unitsN && r.unitsN ? '✅' : '⬜') + ' Master every unit (' + r.units + ' of ' + r.unitsN + '): score 80% or better on its quiz</li>' +
      '<li>' + (r.streak >= 3 ? '✅' : '⬜') + ' Pass 3 practice tests in a row (' + Math.min(r.streak, 3) + ' of 3)</li>' +
      '<li>⭐ Questions you know cold: ' + r.qm + ' of ' + D.bank.length + '</li></ul>' +
      '<div class="row" style="margin-top:10px"><a class="btn main" href="#/test">📝 Take a practice test</a><a class="btn" href="#/review">🔁 Smart review' + (rc ? ' (' + rc + ' due)' : '') + '</a>' + (r.ready ? '<a class="btn" href="#/ready">🏅 Get my certificate</a>' : '') + '</div></div>';

    h = unitsCard + h + todayCard();   // Colleen 2026-12-09: the units box is the top box
    h += '<div class="card"><h2>👥 Class games</h2><div class="tools">' +
      '<a class="tool" href="#/join" style="text-decoration:none"><b>🙋 Join a class game</b><span>Your teacher has a game on the board? Type its code here.</span></a>' +
      '<a class="tool" href="#/class" style="text-decoration:none"><b>📽️ Run a class game</b><span>For teachers: Rush Hour, Road Trip Rescue, Weather Window, Light Watch, Ticket or No Ticket?</span></a></div></div>';
    var gd = GAMES.filter(function (g) { return g[5] && S.badge.did[g[5]]; }).length, gn = GAMES.filter(function (g) { return g[5]; }).length;
    h += '<div class="card"><div class="row"><h2 class="grow" style="margin:0">🎮 Games and activities</h2><a class="btn sm" href="#/games">See them by topic</a></div><p class="small mute" style="margin:4px 0 10px">Play any of them, any time: no need to open a unit first. ✅ = perfect game (' + gd + ' of ' + gn + ').</p><div class="tools gtools">' +
      GAMES.map(gameTile).join('') + '</div></div>';


    var T = function (href, icon, t, d) { return '<a class="tool" href="' + href + '" style="text-decoration:none"><b>' + icon + ' ' + t + '</b><span>' + d + '</span></a>'; };
    h += '<div class="card"><h2>🎯 Practice</h2><div class="tools">' +
      (pods().length ? T('#/listen', '💬', 'Read Along', 'Two hosts talk through each unit: a conversation to read') : '') +
      T('#/test', '📝', 'Practice test', '35 questions, in the official workbook’s format') +
      T('#/review', '🔁', 'Smart review', 'Questions you missed come back until you know them') +
      T('#/shapes', '🔷', 'Sign shapes & colors', 'Learn these first: a sign’s shape tells you a lot') +
      T('#/numbers', '🔢', 'Must-know numbers', 'Feet, ages, hours and limits people forget') +
      T('#/badges', '🎖️', 'My badges', BADGES.filter(function (b) { return S.badge.got[b[0]]; }).length + ' of ' + BADGES.length + ' earned') +
      T('#/signs', '🛑', 'All the signs', 'Every sign in the handbook, with what it means') +
      T('#/words', '📘', 'Driving words', 'Plain-word meanings of handbook words, with examples') +
      (window.KPRES && GL.length && (!window.ASLF || window.ASLF.show('present')) ? T('#/present', '🖥️', 'Present the driving words', 'For class: one big card at a time on the board') : '') +
      (window.KPRINT && (!window.ASLF || window.ASLF.show('printtest')) ? T('#/printtest', '🖨️', 'Print a practice test', 'Pick units; new questions each time, answer key on its own page') : '') +
      '</div></div>';
    h += '<div class="card"><h2>🪪 Getting your permit</h2><div class="tools">' +
      T('#/teen', '🧑‍🎓', 'Teen driver rules', 'What you can and can’t do with a permit') +
      T('#/log', '🗒️', 'Practice driving log', 'Track your hours and print it for a parent') +
      T('#/bring', '🎒', 'What to bring', 'Checklist for your Secretary of State visit') +
      '<a class="tool" href="rules-of-the-road-2026.pdf" download="Illinois Rules of the Road 2026.pdf" target="_blank" rel="noopener" style="text-decoration:none"><b>📕 Rules of the Road book</b><span>' + (D.lang === 'es' ? 'Descarga el manual oficial 2026 (PDF). Solo está en inglés en línea: pregunta en una oficina de la Secretaría de Estado si tienen una copia en español.' : 'Download the official 2026 handbook (PDF)') + '</span></a>' +
      (standalone ? '' : T('#/install', '📲', 'Put it on your home screen', 'Use it like an app, even without Wi-Fi')) +
      T('#/sheet', '📄', 'Cheat sheets', 'One printable page per unit, plus the night before') +
      T('#/progress', '🖨️', 'My progress report', 'Print it for your teacher or a parent') +
      T('#/ready', '🏅', 'My certificate', r.ready ? 'You earned it!' : 'Unlocks when you’re ready') +
      '</div></div>';
    // Two doors (Colleen's item 10, 2026-12-10): same course, same progress, same questions; each door just puts its own cards first.
    var door = 'permit'; try { door = localStorage.getItem(KEY + '-door') || 'permit'; } catch (e) {}
    var DOOR = { permit: ['📚', '🚦', '🎉', '🔥', '🎯', '🪪', '🎮', '👥'], driver: ['🎮', '👥', '🔥', '📚', '🎯', '🚦', '🎉', '🪪'] };
    var bar = '<div class="doors" role="tablist">' + [['permit', '📝', 'Permit Practice', 'Learn the rules and prepare for your written test.'], ['driver', '🚗', 'Driver Practice', 'Apply the rules and make safer driving decisions.']].map(function (d) {
      return '<button role="tab" aria-selected="' + (door === d[0]) + '" class="door' + (door === d[0] ? ' on' : '') + '" data-door="' + d[0] + '"><b>' + d[1] + ' ' + d[2] + '</b><span>' + d[3] + '</span></button>'; }).join('') + '</div>';
    main.innerHTML = (window.KPATH ? '<p style="margin:0 0 10px"><a class="btn" href="#/go">🧭 Not sure where to start? Help me choose</a></p>' : '') + bar + h;
    var cards = [].slice.call(main.children).filter(function (c) { return c.classList.contains('card'); }), rank = function (c) { var t = (c.querySelector('h2') || {}).textContent || '', i = DOOR[door].findIndex(function (e) { return t.indexOf(e) === 0; }); return i < 0 ? 99 : i; };
    cards.map(function (c, i) { return [rank(c), i, c]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).forEach(function (x) { main.appendChild(x[2]); });
    main.querySelectorAll('[data-door]').forEach(function (b) { b.onclick = function () { try { localStorage.setItem(KEY + '-door', b.getAttribute('data-door')); } catch (e) {} homeAll(); window.scrollTo(0, 0); }; });
  }

  // ---------- one question (used by checks, quizzes, review and the test) ----------
  // opts: { feedback: true|false, onAnswer(right, pickIndex) }
  // Source labels (Colleen, 2026-12-10): Handbook is the default and shows a page number. Extras are labeled
  // ⚖️ Illinois law or 🏛️ Official Illinois guidance, with the source, section, link and date checked behind a tap.
  function srcBox(x) {
    var es = D.lang === 'es', S = D.sources || {}, cs = [].concat(x.cite || []).map(function (k) { return S[k]; }).filter(Boolean), law = x.source === 'law';
    var lab = law ? (es ? '⚖️ Ley de Illinois' : '⚖️ Illinois law') : (es ? '🏛️ Guía oficial de Illinois' : '🏛️ Official Illinois guidance');
    return '<details class="srcx ' + (law ? 'law' : 'gd') + '"><summary>' + lab + ' <span class="mute">' + (es ? '(no está en el manual de 2026)' : '(beyond the 2026 handbook)') + '</span></summary>' +
      cs.map(function (c) { return '<div>' + esc(es && c.es_title ? c.es_title : c.title) + (c.section ? ' · <b>' + esc(c.section) + '</b>' : '') + ' · <a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + (es ? 'Ver la fuente' : 'See the source') + '</a> <span class="mute">(' + (es ? 'revisado ' : 'checked ') + esc(c.verified) + ')</span></div>'; }).join('') + '</details>';
  }
  // 2026-12-10 Stage 1 (shared kit /kit/): the question, its answers and the feedback panel use the kit's parts.
  function kitSpk(id) { return '<button class="k-spk noprint" aria-label="Read aloud" data-say="' + id + '">🔊 <span>Read Aloud</span></button>'; }
  function qHtml(q, pick, show, opts, num, total) {
    var order = q._order || (q._order = (q.choices.length === 2 && /^(true|verdadero)$/i.test(q.choices[0])) ? [0, 1] : shuffle(q.choices.map(function (c, i) { return i; })));
    var h = (q.sign ? '<div class="qsign" aria-label="' + esc(signName(q.sign)) + '">' + signHtml(q.sign) + '</div>' : '') + '<div id="qtext"><div class="k-q">' + esc(q.q) + '</div>' + qBtn(q);
    h += '<div role="group" aria-label="Answers">' + order.map(function (ci, k) {
      var cls = show ? (ci === q.answer ? ' k-right' : ci === pick ? ' k-wrong' : '') : (ci === pick ? ' k-pick' : '');
      var mark = show ? (ci === q.answer ? '<span class="k-mark">✓ Right answer</span>' : ci === pick ? '<span class="k-mark">✗ Your answer</span>' : '') : '';
      return '<button class="k-opt' + cls + '" data-ci="' + ci + '"' + (show ? ' disabled' : '') + '><span class="k-l" aria-hidden="true">' + 'ABCD'[k] + '</span><span>' + esc(q.choices[ci]) + '</span>' + mark + '</button>';
    }).join('') + '</div></div>';
    if (show) {
      var ok = pick === q.answer;
      h += '<div class="k-fb ' + (ok ? 'k-ok' : 'k-no') + '"><div class="k-head">' + (ok ? '✅ Right!' : '❌ Not quite.') + '</div>' +
        (ok ? '' : (pick != null ? '<div class="k-line">You picked: ' + esc(q.choices[pick]) + '</div>' : '') + '<div class="k-line"><b>The answer is: ' + esc(q.choices[q.answer]) + '</b></div>') +
        (q.why ? '<div class="k-line">' + esc(q.why) + '</div>' : '') + (!ok && window.PMIST ? window.PMIST.html(q, pick) : '') + qAnim(q, ok) +
        (q.source && q.source !== 'handbook' ? srcBox(q) : q.quote ? '<div class="src">📖 ' + pageRef(q) + ': ' + quoteHtml(q) + '</div>' : q.page ? '<div class="src">📖 ' + pageRef(q) + '</div>' : '') + '</div>';
    }
    return h;
  }

  // 2026-12-12 (Colleen: explanations as visual and animated as possible): a question whose lesson has an animation shows it with the answer.
  // Missed: it plays right away. Right: one tap opens it. The list of questions is ANIM.forQ in anim.js.
  function qAnim(q, ok) {
    var m = window.ANIM && window.ANIM.forQ && window.ANIM.forQ[q.id]; if (!m) return '';
    var p = m.split(':'); if (!window.ANIM.has(p[0])) return '';
    var box = '<div class="anim" data-' + (ok ? 'later' : 'anim') + '="' + p[0] + '" data-part="' + (p[1] || 0) + '"></div>';
    return ok ? '<details class="qanim" style="margin-top:8px"><summary style="cursor:pointer;font-weight:700">▶ <span>See it animated</span></summary>' + box + '</details>'
      : '<div class="k-line" style="margin-top:8px"><b>▶ <span>Watch how it works</span></b></div>' + box;
  }
  function qAnimMount(root) {
    if (!window.ANIM || !root) return;
    window.ANIM.mount(root);
    [].forEach.call(root.querySelectorAll('details.qanim'), function (d) { d.addEventListener('toggle', function () { var b = d.querySelector('[data-later]'); if (d.open && b) { b.setAttribute('data-anim', b.getAttribute('data-later')); b.removeAttribute('data-later'); window.ANIM.mount(d); } }); });
  }

  // A run of questions. mode: 'check' | 'quiz' | 'review' | 'test'
  function run(ids, mode, title, done) {
    var qs = ids.map(function (id) { var q = Q[id]; delete q._order; return q; }).filter(Boolean), i = 0, picks = [], shown = false;
    // 2026-12-10 Save and Exit: the place in this run is kept on this device; coming back to the same page picks up there.
    var spotKey = String(location.hash || '#/').split('?')[0], sp = SPOT.get();
    if (sp && sp.kind === 'run' && sp.key === spotKey && sp.mode === mode && Date.now() - (sp.at || 0) < 14 * 864e5) {
      var back = (sp.ids || []).map(function (id) { return Q[id]; });
      if (back.length && back.every(function (q) { return q && qOpen(q.id); })) { qs = back; qs.forEach(function (q) { delete q._order; }); i = Math.min(sp.i || 0, qs.length - 1); picks = sp.picks || []; shown = !!sp.shown; }
    }
    if (!qs.length) { main.innerHTML = '<div class="card"><h2>' + esc(title) + '</h2><p>No questions here yet.</p><a class="btn" href="#/">Back</a></div>'; return; }
    var feedback = mode !== 'test';
    function draw() {
      var q = qs[i], last = i + 1 >= qs.length;
      if (spotKey) SPOT.save({ kind: 'run', key: spotKey, mode: mode, title: title, ids: qs.map(function (x) { return x.id; }), i: i, picks: picks, shown: shown });
      main.innerHTML = '<div class="card screen">' +
        '<div class="k-bar"><a class="k-btn k-tertiary" href="#/" id="kexit">⬅ Save and Exit</a><div class="k-name"><b>' + esc(title) + '</b></div><span class="k-prog">Question ' + (i + 1) + ' of ' + qs.length + '</span>' + kitSpk('qtext') + '</div>' +
        '<div class="k-track" aria-hidden="true"><i style="width:' + Math.round(i / qs.length * 100) + '%"></i></div>' +
        (mode === 'test' && !i ? '<p class="small mute" style="margin-top:0">This practice test has no time limit. Take your time.</p>' : '') +
        qHtml(q, picks[i], shown, {}, i + 1, qs.length) +
        '<div class="k-actions"><span class="k-grow"></span>' +
        (feedback ? (shown ? '<button class="k-btn k-primary" id="next">' + (last ? 'Review Answers' : 'Next Question') + ' <span aria-hidden="true">➜</span></button>' : '') :
          '<button class="k-btn k-primary" id="next"' + (picks[i] == null ? ' disabled' : '') + '>' + (last ? 'Finish Test' : 'Next Question') + ' <span aria-hidden="true">➜</span></button>') + '</div></div>';
      if (shown) qAnimMount(main.querySelector('.k-fb'));
      main.querySelectorAll('.k-opt').forEach(function (b) {
        b.onclick = function () {
          var ci = +b.getAttribute('data-ci'); picks[i] = ci;
          if (feedback) { shown = true; mark(q.id, ci === q.answer); }
          draw(); var n = document.getElementById('next'); if (n) n.focus();
        };
      });
      var nx = document.getElementById('next'); if (nx) nx.onclick = function () {
        if (!feedback) mark(q.id, picks[i] === q.answer);
        shown = false; i++; if (i < qs.length) draw(); else finish();
      };
      window.scrollTo(0, 0);
    }
    function finish() {
      var right = qs.filter(function (q, k) { return picks[k] === q.answer; }).length;
      if (spotKey) SPOT.clear();
      done(right, qs, picks);
    }
    draw();
  }

  function results(title, right, qs, picks, extraTop, again) {
    var wrong = qs.map(function (q, k) { return { q: q, p: picks[k] }; }).filter(function (x) { return x.p !== x.q.answer; });
    // 2026-12-10 Stage 1: one results screen with ONE recommended next step (kit: .k-next); the other choices are secondary.
    var acts = String(again || '').replace(/class="btn main\s*"/g, 'class="k-btn k-primary"').replace(/class="btn\s*"/g, 'class="k-btn k-secondary"').replace(/<a [^>]*href="#\/"[^>]*>[^<]*<\/a>/g, ''), nextBtn = '';
    if (wrong.length) {
      try { localStorage.setItem(KEY + '-missed', JSON.stringify(wrong.map(function (x) { return x.q.id; }))); } catch (e) {}
      nextBtn = '<a class="k-btn k-primary" href="#/missed?' + now() + '">🎯 Practice Missed Questions</a>'; acts = acts.replace(/k-primary/g, 'k-secondary');
    } else {
      var m = /<a class="k-btn k-primary"[^>]*>[\s\S]*?<\/a>/.exec(acts); if (m) { nextBtn = m[0]; acts = acts.replace(m[0], ''); }
    }
    var h = '<div class="card k-results">' + extraTop + (nextBtn ? '<div class="k-next noprint"><div class="k-why">Next step</div>' + nextBtn + '</div>' : '') +
      '<div class="k-more noprint">' + acts + '<a class="k-btn k-tertiary" href="#/">All Units</a></div></div>';
    if (wrong.length) {
      h += '<div class="card" data-k-quiet><h2>📖 Review what you missed (' + wrong.length + ')</h2><p class="small mute" style="margin-top:0">These will come back in Smart review until you know them.</p>' +
        wrong.map(function (x) {
          var q = x.q;
          return '<div style="border-top:1px solid var(--line);padding:12px 0">' + (q.sign ? '<div class="qsign" style="justify-content:flex-start">' + signHtml(q.sign).replace('<svg', '<svg style="width:90px;height:90px"') + '</div>' : '') +
            '<b>' + esc(q.q) + '</b><div class="fb no" style="margin-top:6px">' + (x.p != null ? 'You picked: ' + esc(q.choices[x.p]) + '<br>' : '') + '<b>Answer: ' + esc(q.choices[q.answer]) + '</b>' + (q.why ? '<div>' + esc(q.why) + '</div>' : '') +
            (window.PMIST ? window.PMIST.html(q, x.p) : '') + qAnim(q, true) + (q.page ? '<div class="src">📖 ' + pageRef(q) + (q.quote ? ': ' + quoteHtml(q) : '') + '</div>' : '') + '</div></div>';
        }).join('') + '</div>';
    }
    main.innerHTML = h; qAnimMount(main); window.scrollTo(0, 0);   // review list: animations open with a tap (qAnim)
  }

  // ---------- lessons ----------
  function visual(v, alt) {
    if (!v) return '';
    if (v.indexOf(' + ') > 0) return v.split(' + ').map(function (x) { return visual(x, alt); }).join('');
    var an = /^anim:([a-z0-9-]+)$/.exec(v);
    if (an) return window.ANIM && window.ANIM.has(an[1]) ? '<div class="vis anim" data-anim="' + an[1] + '"></div>' : '';
    var im = /^img:([a-z0-9-]+)(\.jpg)?$/.exec(v);
    if (im) return '<div class="vis pic"><img src="img/' + im[1] + (im[2] || '.png') + '" alt="' + esc(alt || '') + '" loading="lazy"></div>';
    var ga = /^gallery:(.+)$/.exec(v);      // several pictures in a grid: gallery:speed-15-alley.jpg,speed-30-city-town.jpg
    if (ga) return '<div class="vis gal">' + ga[1].split(',').map(function (f) { f = f.trim(); return /^[a-z0-9-]+\.(jpg|png)$/.test(f) ? '<img src="img/' + f + '" alt="' + esc(alt || '') + '" loading="lazy">' : ''; }).join('') + '</div>';
    var m = /^signs?:(.+)$/.exec(v);
    if (m) return '<div class="vis">' + m[1].split(',').map(function (id) { id = id.trim().replace(/^NEW-/, ''); var s = signHtml(id); return s ? '<div class="sg">' + s + '<div>' + esc(signName(id)) + '</div></div>' : ''; }).join('') + '</div>';
    var d = /^diagram:(.+)$/.exec(v); if (d && window.DIAGRAMS && window.DIAGRAMS[d[1]]) return '<div class="vis who">' + window.DIAGRAMS[d[1]]() + '</div>';
    return '';
  }
  function lesson(uid, n) {
    var u = U[uid]; if (!u) return home();
    var scr = u.screens || [], last = scr.length;
    n = Math.max(0, Math.min(n || 0, last));
    S.units[uid] = S.units[uid] || {};
    if (n === last) {      // quick check: 5 of the unit's own questions
      S.units[uid].read = true; save();
      var pool = shuffle(((u.questions || []).length ? u.questions : unitQs(uid)).filter(function (id) { return !Q[id] || !qHid(Q[id]); })).slice(0, 5);
      return run(pool, 'check', u.icon + ' ' + u.title + (D.lang === 'es' ? ': repaso rápido' : ': quick check'), function (right, qs, picks) {
        results('', right, qs, picks, '<h2>' + (right >= qs.length - 1 ? '🌟' : '👍') + ' Quick check: ' + right + ' of ' + qs.length + '</h2><p>' + (right >= qs.length - 1 ? 'Great! Now take the unit quiz to master it.' : 'Look back at the lesson, or take the quiz: the questions you missed will come back in Smart review.') + '</p>',
          '<a class="btn main" href="#/quiz/' + uid + '">✏️ Unit quiz</a><a class="btn" href="#/u/' + uid + '/0">📖 Lesson again</a>');
      });
    }
    var s = scr[n];
    S.units[uid].at = n; S.lastUnit = uid; save();      // 2026-12-10: remember the screen (Continue Learning)
    main.innerHTML = '<div class="card screen"><div class="k-bar"><a class="k-btn k-tertiary" href="#/u/' + uid + '">⬅ Save and Exit</a><div class="k-name"><b>' + esc(u.icon || '') + ' ' + esc(u.title) + '</b></div><span class="k-prog">Screen ' + (n + 1) + ' of ' + last + '</span>' + kitSpk('lsn') + '</div>' +
      (n === 0 && pod(uid) ? '<a class="btn sm noprint" style="float:right;margin:0 0 6px 8px" href="#/listen/' + uid + '">💬 Read along with this unit</a>' : '') +
      '<div id="lsn">' + (n === 0 && u.cover ? '<div class="cover"><img src="img/' + esc(u.cover) + '.jpg" alt=""></div>' : '') + (n === 0 && u.intro ? '<p class="mute">' + esc(u.intro) + '</p>' : '') + '<h2>' + esc(s.title) + '</h2>' + (s.source && s.source !== 'handbook' ? srcBox(s) : '') + visual(s.visual, s.title) + '<div class="body">' + md(s.body) + '</div>' +
      (s.notes || []).map(function (nt) { return '<div class="supp">' + srcBox(nt) + (nt.title ? '<b>' + esc(nt.title) + '</b>' : '') + '<div class="body">' + md(nt.body) + '</div></div>'; }).join('') +
      (s.remember ? '<div class="remember">🧠 Remember: ' + esc(s.remember) + '</div>' : '') + '</div>' +
      (s.play && /^#\/[a-z]+$/.test(s.play[0]) ? '<div class="row noprint" style="margin:4px 0 10px"><a class="btn main" href="' + s.play[0] + '">' + esc(s.play[1]) + '</a></div>' : '') +
      (s.page && (!s.source || s.source === 'handbook') ? '<div class="src">📖 Rules of the Road, page ' + esc(s.page) + '</div>' : '') +
      '<div class="dots" aria-hidden="true">' + scr.map(function (x, k) { return '<i class="' + (k <= n ? 'on' : '') + '"></i>'; }).join('') + '<i></i></div>' +
      '<div class="k-actions">' + (n ? '<a class="k-btn k-secondary" href="#/u/' + uid + '/' + (n - 1) + '">⬅ Back</a>' : '') + '<span class="k-grow"></span><a class="k-btn k-primary" href="#/u/' + uid + '/' + (n + 1) + '">' + (n + 1 < last ? 'Next' : '✅ Quick check') + ' <span aria-hidden="true">➜</span></a></div></div>';
    if (window.ANIM) window.ANIM.mount(main);
    main.querySelectorAll('#lsn .body').forEach(glossify);      // vocabulary taps (lessons only)
    window.scrollTo(0, 0);
  }
  function quiz(uid) {
    var u = U[uid]; if (!u) return home();
    var all = unitQs(uid), pool = shuffle(all.filter(function (id) { return !mastered(id); })).concat(shuffle(all.filter(mastered))).slice(0, 15);
    S.lastUnit = uid;
    run(shuffle(pool), 'quiz', u.icon + ' ' + u.title + (D.lang === 'es' ? ': prueba' : ': quiz'), function (right, qs, picks) {
      var pct = Math.round(right / qs.length * 100), su = S.units[uid] = S.units[uid] || {};
      var first = !(su.best >= 80); su.best = Math.max(su.best || 0, pct); save();
      results('', right, qs, picks, '<h2>' + (pct >= 80 ? '🏆 ' : '') + right + ' of ' + qs.length + ' (' + pct + '%)</h2><p>' + (pct >= 80 ? (first ? '<b>Unit mastered!</b> ' : '') + 'Nice work.' : 'You need 80% to master this unit. Review the lesson and try again: the quiz picks the questions you don’t know yet.') + '</p>',
        '<a class="btn ' + (pct >= 80 ? '' : 'main') + '" href="#/quiz/' + uid + '?' + now() + '">🔄 Quiz again</a><a class="btn" href="#/u/' + uid + '/0">📖 Lesson</a>');
    });
  }

  // ---------- unit hub (2026-12-11 unit hub (kit/hub.js)) ----------
  // Colleen: "i want people to first choose if they want to learn and it takes them to lessons or practice or quiz or games or simulators ...
  // simulators that a teacher might choose to use during class ... at the top". #/u/<unit> = the chooser; #/u/<unit>/learn|practice|quiz|games|sim = one part;
  // #/u/<unit>/<number> is still a lesson screen (every old link and Continue Learning keep working).
  // Driving simulators ("On the road" games) + class games go in "For class"; the other games that come from this unit go in Games.
  // Teacher Portal switches: links whose route is closed are left out here, the same way the shared layer hides them everywhere else.
  var UNIT_GAMES = { license: ['#/visit', '#/moves', '#/reverse'], 'teen-drivers': ['#/tonight'], 'right-of-way': ['#/round', '#/hand', '#/who', '#/turns'], 'speed-passing-lanes': ['#/mirror', '#/limit', '#/limit?lv=2'],
    'special-stops': ['#/bus'], 'parking-safety-laws': ['#/park', '#/parallel', '#/pulled'], 'sharing-the-road': ['#/hazard', '#/truck'], dui: ['#/next'], 'crashes-violations': ['#/crash'], 'losing-your-license': ['#/next'],
    signs: ['#/spot', '#/match', '#/limit?lv=2'], 'signals-markings': ['#/road'], 'safe-driving': ['#/wheel', '#/follow', '#/night', '#/control', '#/size', '#/sos'], equipment: ['#/car'], 'owning-a-vehicle': ['#/buy'] };
  function linkOpen(href) { var F = window.ASLF; if (!F || !F.hit || (F.teacher && !F.preview)) return true; return !F.hit(href); }
  function unitHub(uid, sec) {
    var u = U[uid]; if (!u) return home();
    if (!window.KHUB) return lesson(uid, 0);
    var su = S.units[uid] || {}, scr = u.screens || [], last = scr.length, at = su.at > 0 && !su.read ? Math.min(su.at, last - 1) : 0, best = su.best;
    var games = UNIT_GAMES[uid] || [], gTile = function (g) { return { href: g[0], icon: g[1], name: esc(g[2]), sub: esc(g[3]), done: !!(g[5] && S.badge.did[g[5]]) }; };
    var mine = GAMES.filter(function (g) { return games.indexOf(g[0]) >= 0 && linkOpen(g[0]); });
    var forClass = function (g) { return g[4] === 'On the road' || g[0] === '#/who'; };      // Colleen 2026-12-11: "move who goes first to for class"
    var miss = (weakSpots().filter(function (w) { return w.unit === uid; })[0] || { ids: [] }).ids.length;
    var keep = function (list) { return list.filter(function (it) { return it && linkOpen(it.href); }); };
    var hub = { base: '#/u/' + uid, sections: [
      { key: 'sim', title: 'For class', blurb: 'Put one on the board: class games and driving simulators.',
        items: keep([{ href: '#/class', icon: '📽️', name: 'Run a class game', sub: 'For teachers: Rush Hour, Road Trip Rescue, Weather Window, Light Watch, Ticket or No Ticket?' },
          { href: '#/join', icon: '🙋', name: 'Join a class game', sub: 'Your teacher has a game on the board? Type its code here.' }].concat(mine.filter(forClass).map(gTile))) },
      { key: 'learn', blurb: 'Short lesson screens with pictures, plus a conversation and a cheat sheet.', done: !!su.read,
        items: keep([{ href: '#/u/' + uid + '/' + at, icon: '📖', name: 'Lesson', sub: su.read ? 'Read it again' : at ? 'Continue Learning' : last + ' short screens', done: !!su.read },
          pod(uid) ? { href: '#/listen/' + uid, icon: '💬', name: 'Read Along', sub: 'Two hosts talk through each unit: a conversation to read' } : null,
          { href: '#/sheet/' + uid, icon: '📄', name: 'Cheat sheet', sub: 'One printable page with this unit’s numbers and key points' }]),
        html: '<h3 style="margin:16px 0 6px">Jump to a screen</h3><ol class="uscr">' + scr.map(function (s, k) { return '<li><a href="#/u/' + uid + '/' + k + '">' + esc(s.title) + '</a></li>'; }).join('') + '</ol>' },
      { key: 'practice', blurb: 'Quick checks and the questions you missed.', done: best != null,
        items: keep([{ href: '#/u/' + uid + '/' + last, icon: '✅', name: 'Quick check', sub: '5 questions from this unit' },
          miss ? { href: '#/fix/' + uid, icon: '🎯', name: 'Practice the ones you missed', sub: miss + ' question' + (miss > 1 ? 's' : '') + ' to fix' } : null].concat(uid === 'signs' ? [
          { href: '#/shapes', icon: '🔷', name: 'Sign shapes & colors', sub: 'Learn these first: a sign’s shape tells you a lot' },
          { href: '#/signs', icon: '🛑', name: 'All the signs', sub: 'Every sign in the handbook, with what it means' }] : [])) },
      { key: 'quiz', done: best >= 80,
        items: keep([{ href: '#/quiz/' + uid, icon: '✏️', name: 'Unit quiz', sub: '15 questions. Get 80% to master the unit.', best: best != null ? best : null }]) },
      { key: 'games', blurb: 'Learn by playing. Every answer comes from the Rules of the Road.', items: mine.filter(function (g) { return !forClass(g); }).map(gTile) }
    ] };
    if (sec && !KHUB.has(hub, sec)) sec = '';
    var st = ustate(uid);
    main.innerHTML = '<div class="card uhead' + (sec ? ' kh-compact' : '') + '">' + (!sec && u.cover ? '<img class="uhimg" src="img/' + esc(u.cover) + '.jpg" alt="">' : '') +
      '<div class="uhtx"><div class="row"><h2 class="grow" style="margin:0">' + esc(u.icon || '📘') + ' ' + esc(u.title) + '</h2>' + chip(st) + '</div>' + (!sec && u.intro ? '<p class="mute" style="margin:8px 0 0">' + esc(u.intro) + '</p>' : '') + '</div></div>' +
      (sec ? KHUB.section(hub, sec) : KHUB.chooser(hub)) +
      '<div class="row" style="margin-top:12px"><a class="btn" href="#/">🏠 Course</a></div>';
  }

  // ---------- practice test: 35 = 15 signs + 20 rules, 28 to pass ----------
  function test() {
    var pickSome = function (list, n) {      // missed and unseen questions first, then the rest
      var a = shuffle(list.filter(function (q) { var r = rec(q.id); return !r || r.s < 3; })), b = shuffle(list.filter(function (q) { return mastered(q.id); }));
      return a.concat(b).slice(0, n);
    };
    var EX = D.bank.filter(function (q) { return q.exam !== false && qOpen(q.id); });      // handbook questions only (Illinois-law extras stay out of the simulated test)
    var signs = pickSome(EX.filter(function (q) { return q.kind === 'sign'; }), TEST_SIGNS);
    var rules = pickSome(EX.filter(function (q) { return q.kind !== 'sign'; }), TEST_N - signs.length);
    if (!signs.length && !rules.length) { main.innerHTML = '<div class="card"><h2>📝 Practice test</h2><p>Your teacher hasn’t opened any units for this yet.</p><a class="btn" href="#/">🏠 Course</a></div>'; return; }
    main.innerHTML = '<div class="card"><h2>📝 Practice test</h2><ul><li><b>' + (signs.length + rules.length) + ' questions:</b> ' + signs.length + ' about signs, ' + rules.length + ' about the rules of the road.</li></ul><p>Our practice test contains 35 questions, including 15 traffic sign questions, based on the format described in the official Illinois Rules of the Road Workbook. You need at least 28 correct answers (80%) to pass this practice test. Illinois requires a passing score of 80% on its Class D written examination.</p>' + srcBox({ source: 'law', cite: ['sos-workbook', 'iac-1030-80'] }) + '<ul><li>On this practice test, you won’t see right or wrong until the end.</li><li>This practice test has no time limit.</li><li>🔊 Tap the speaker to hear a question. On the real test, you can ask for the test to be read to you.</li></ul>' +
      '<div class="row"><button class="btn main" id="go">Start the test</button><a class="btn quiet" href="#/">Not now</a></div></div>';
    document.getElementById('go').onclick = function () {
      run(signs.concat(rules).map(function (q) { return q.id; }), 'test', 'Practice test', function (right, qs, picks) {
        var need = qs.length >= TEST_N ? PASS : Math.ceil(qs.length * PASS / TEST_N), pass = right >= need; S.tests.push({ d: today(), r: right, n: qs.length, pass: pass }); save();
        var r = readiness(), su = {};
        qs.forEach(function (q, k) { if (q.kind !== 'sign' && picks[k] !== q.answer && q.unit) su[q.unit] = (su[q.unit] || 0) + 1; });
        var weak = Object.keys(su).sort(function (a, b) { return su[b] - su[a]; }).slice(0, 3).filter(function (id) { return U[id]; });
        var sr = qs.filter(function (q, k) { return q.kind === 'sign' && picks[k] === q.answer; }).length;
        results('', right, qs, picks, '<div class="row"><div class="grow"><h2 class="' + (pass ? 'pass' : 'fail') + '">' + (pass ? '✅ PASS' : '❌ Not yet') + '</h2><div>You got <b>' + right + ' of ' + qs.length + '</b> right. You need ' + need + ' to pass.</div>' +
          '<div class="small mute">Signs: ' + sr + ' of ' + signs.length + ' · Rules: ' + (right - sr) + ' of ' + (qs.length - signs.length) + '</div></div><div class="big ' + (pass ? 'pass' : 'fail') + '">' + Math.round(right / qs.length * 100) + '%</div></div>' +
          '<p>' + (pass ? (r.streak >= 3 ? '🎉 That’s 3 passes in a row!' : 'Passes in a row: <b>' + r.streak + ' of 3</b>.') : 'Keep going: every practice test makes the official one easier.') + '</p>' +
          (weak.length ? '<p>📚 Study these units next: ' + weak.map(function (id) { return '<a href="#/u/' + id + '">' + esc(U[id].title) + '</a>'; }).join(', ') + '</p>' : ''),
          '<a class="btn main" href="#/test?' + now() + '">📝 Another test</a><a class="btn" href="#/review">🔁 Smart review</a>');
      });
    };
  }

  // ---------- smart review ----------
  // 2026-12-10: Practice Missed Questions = exactly the questions just missed (saved on this device).
  function missed() {
    var ids = []; try { ids = JSON.parse(localStorage.getItem(KEY + '-missed') || '[]'); } catch (e) {}
    ids = ids.filter(function (id) { return Q[id] && qOpen(id); });
    if (!ids.length) return review();
    run(shuffle(ids), 'review', '🎯 Practice Missed Questions', function (right, qs, picks) {
      results('', right, qs, picks, '<h2>🎯 ' + right + ' of ' + qs.length + ' correct</h2><p>' + (right === qs.length ? 'You got every one this time.' : 'The ones you missed come back in Smart review until you know them.') + '</p>',
        '<a class="btn main" href="#/review?' + now() + '">🔁 Smart review</a>');
    });
  }
  function review() {
    var p = reviewPool(), ids = p.missed.concat(p.due).slice(0, 10), extra = 0;
    if (ids.length < 10) { extra = 10 - ids.length; ids = ids.concat(p.fresh.slice(0, extra)); }
    if (!ids.length) { main.innerHTML = '<div class="card"><h2>🔁 Smart review</h2><p>🎉 Nothing is due right now. You know every question you’ve seen. Come back tomorrow, or take a practice test.</p><a class="btn main" href="#/test">📝 Practice test</a> <a class="btn" href="#/">🏠 Course</a></div>'; return; }
    run(ids, 'review', '🔁 Smart review', function (right, qs, picks) {
      var left = reviewCount();
      results('', right, qs, picks, '<h2>🔁 ' + right + ' of ' + qs.length + '</h2><p>' + (left ? left + ' question' + (left > 1 ? 's are' : ' is') + ' still due.' : 'All caught up for now!') + ' A question you get right comes back later (1 day, then 3, then a week) so you remember it on test day.</p>',
        left ? '<a class="btn main" href="#/review?' + now() + '">🔁 Keep going</a>' : '<a class="btn main" href="#/test">📝 Practice test</a>');
    });
  }

  // ---------- 🔥 Daily 5 + 🎯 Weak spots (2026-12-09) ----------
  // S.daily = { last: 'YYYY-MM-DD', streak, best, n }. A day counts once all 5 are answered.
  S.daily = S.daily || { last: '', streak: 0, best: 0, n: 0 };
  function dayStr(off) { var d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dailyStreak() { var L = S.daily.last; return (L === today() || L === dayStr(-1)) ? S.daily.streak : 0; }
  function weakSpots() {      // units where the most questions are missed and not yet re-learned
    var c = {};
    D.bank.forEach(function (q) { var r = rec(q.id); if (r && r.w > 0 && r.s < 3 && q.unit && U[q.unit] && unitOpen(q.unit) && !qHid(q)) (c[q.unit] = c[q.unit] || []).push(q.id); });
    return Object.keys(c).filter(function (u) { return c[u].length >= 2; }).sort(function (a, b) { return c[b].length - c[a].length; }).slice(0, 3).map(function (u) { return { unit: u, ids: c[u] }; });
  }
  function daily() {
    var p = reviewPool(), ids = p.missed.concat(p.due), ws = weakSpots().map(function (w) { return w.unit; });
    if (ids.length < 5) ids = ids.concat(p.fresh.filter(function (id) { return ws.indexOf(Q[id].unit) >= 0; }));
    if (ids.length < 5) ids = ids.concat(p.fresh);
    if (ids.length < 5) ids = ids.concat(shuffle(D.bank.map(function (q) { return q.id; }).filter(qOpen)));
    ids = ids.filter(function (id, k) { return ids.indexOf(id) === k; }).slice(0, 5);
    var already = S.daily.last === today();
    run(ids, 'daily', '🔥 Daily 5', function (right, qs, picks) {
      if (!already) { S.daily.streak = S.daily.last === dayStr(-1) ? S.daily.streak + 1 : 1; S.daily.last = today(); S.daily.best = Math.max(S.daily.best || 0, S.daily.streak); S.daily.n = (S.daily.n || 0) + 1; save(); }
      var st = S.daily.streak;
      results('', right, qs, picks, '<h2>🔥 ' + right + ' of ' + qs.length + '</h2><p>' + (already ? 'Extra practice today: nice! Your streak is still <b>' + st + ' day' + (st > 1 ? 's' : '') + '</b>.' :
        'Day streak: <b>' + st + '</b>' + (st > 1 ? ' 🔥 in a row!' : '. Come back tomorrow to keep it going.') + (S.daily.best > st ? ' (Your best: ' + S.daily.best + '.)' : '')) + '</p>',
        '<a class="btn" href="#/daily?' + now() + '">🔥 5 more</a><a class="btn main" href="#/">🏠 Course</a>');
    });
  }
  function fixUnit(uid) {      // the questions you’ve missed in one unit
    var w = weakSpots().filter(function (x) { return x.unit === uid; })[0], ids = w ? shuffle(w.ids).slice(0, 10) : [];
    if (!ids.length) { location.hash = '#/quiz/' + uid; return; }
    run(ids, 'review', '🎯 ' + U[uid].title + ': the ones you missed', function (right, qs, picks) {
      results('', right, qs, picks, '<h2>🎯 ' + right + ' of ' + qs.length + '</h2><p>Get a question right 3 times in a row and it leaves your weak spots.</p>', '<a class="btn main" href="#/u/' + uid + '/0">📖 Lesson</a><a class="btn" href="#/">🏠 Course</a>');
    });
  }
  function todayCard() {
    var st = dailyStreak(), doneToday = S.daily.last === today(), ws = weakSpots();
    var h = '<div class="card"><div class="row"><div class="grow"><h2 style="margin:0">🔥 Daily 5</h2><div class="small mute">' + (doneToday ? '✅ Done for today. Streak: <b>' + st + ' day' + (st > 1 ? 's' : '') + '</b>. See you tomorrow!' :
      st ? 'Five quick questions keep your <b>' + st + '-day streak</b> going.' : 'Five quick questions a day, picked from what you need most. Start a streak!') + '</div></div>' +
      '<div class="big" aria-label="Streak ' + st + ' days">' + (st ? '🔥' + st : '🔥') + '</div></div><div class="row" style="margin-top:8px"><a class="btn ' + (doneToday ? '' : 'main') + '" href="#/daily">' + (doneToday ? '🔥 5 more' : '🔥 Do today’s 5') + '</a></div>';
    if (ws.length) h += '<h3 style="margin:16px 0 4px">🎯 Your weak spots</h3><p class="small mute" style="margin:0 0 8px">The units where you’ve missed the most questions (and haven’t gotten them right since).</p>' +
      ws.map(function (w) {
        var u = U[w.unit], g = GAMES.filter(function (x) { return x[6] === u.title; })[0];
        return '<div class="unit" style="margin-bottom:8px"><div class="t"><span class="ic">' + esc(u.icon || '📘') + '</span><span>' + esc(u.title) + '</span></div><div class="small mute">' + w.ids.length + ' question' + (w.ids.length > 1 ? 's' : '') + ' to fix</div>' +
          '<div class="row"><a class="btn sm main" href="#/fix/' + w.unit + '">🎯 Practice these</a><a class="btn sm" href="#/u/' + w.unit + '/0">📖 Lesson</a>' + (g ? '<a class="btn sm" href="' + g[0] + '">' + g[1] + ' ' + esc(g[2]) + '</a>' : '') + '</div></div>';
      }).join('');
    return h + '</div>';
  }

  // ---------- must-know numbers (flash cards, you grade yourself) ----------
  function numbers() {
    var cards = []; D.units.filter(function (u) { return unitOpen(u.id); }).forEach(function (u) { (u.numbers || []).forEach(function (c, k) { cards.push({ id: 'num-' + u.id + '-' + k, q: c.q, a: c.a, page: c.page, unit: u.title }); }); });
    if (!cards.length) { main.innerHTML = '<div class="card"><h2>🔢 Must-know numbers</h2><p>The numbers come with the lessons. Check back soon.</p><a class="btn" href="#/">🏠 Course</a></div>'; return; }
    var t = now(), deck = shuffle(cards.filter(function (c) { var r = rec(c.id); return !r || r.due <= t; })).slice(0, 12), i = 0, open = false, got = 0;
    if (!deck.length) deck = shuffle(cards).slice(0, 12);
    function draw() {
      if (i >= deck.length) { main.innerHTML = '<div class="card"><h2>🔢 Done: ' + got + ' of ' + deck.length + '</h2><p>The ones you didn’t know will come back sooner.</p><a class="btn main" href="#/numbers?' + now() + '">Another round</a> <a class="btn" href="#/">🏠 Course</a></div>'; return; }
      var c = deck[i];
      main.innerHTML = '<div class="card"><div class="top"><span>🔢 Must-know numbers · ' + (i + 1) + ' of ' + deck.length + ' · ' + esc(c.unit) + '</span>' + spk('card') + '</div>' +
        '<div class="flip" id="card"><div>' + esc(c.q) + '</div>' + (open ? '<div class="a">' + esc(c.a) + '</div>' : '') + '</div>' +
        (open ? '<div class="src" style="text-align:center">📖 Rules of the Road, page ' + esc(c.page) + '</div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="no">🤔 Didn’t know it</button><button class="btn main" id="yes">✅ Knew it</button></div>' :
          '<div class="row" style="justify-content:center"><button class="btn main" id="show">Show the answer</button></div>') + '</div>';
      var b = function (id, f) { var e = document.getElementById(id); if (e) { e.onclick = f; } };
      b('show', function () { open = true; draw(); document.getElementById('yes').focus(); });
      b('yes', function () { mark(c.id, true); got++; i++; open = false; draw(); });
      b('no', function () { mark(c.id, false); i++; open = false; draw(); });
    }
    draw();
  }

  // ---------- sign shapes and colors ----------
  function shapes() {
    var items = Object.keys(D.signs).filter(function (id) { var g = D.signs[id].group; return (g === 'shapes' || g === 'colors') && window.SIGNS[id]; }).map(function (id) { return { id: id, name: D.signs[id].name, meaning: D.signs[id].meaning, g: D.signs[id].group, page: D.signs[id].page }; });
    if (items.length < 3) { main.innerHTML = '<div class="card"><h2>🔷 Shapes & colors</h2><p>Coming soon.</p><a class="btn" href="#/">🏠 Course</a></div>'; return; }
    var learn = function () {
      main.innerHTML = '<div class="card" id="shp"><div class="row"><h2 class="grow" style="margin:0 0 8px">🔷 Sign shapes & colors</h2>' + kitSpk('shp') + '</div><p>Before you learn single signs, learn these. A sign’s <b>shape</b> and <b>color</b> tell you what kind of sign it is, even from far away.</p>' +
        ['shapes', 'colors'].map(function (g) { return '<h3 style="margin-top:14px">' + (g === 'shapes' ? 'Shapes' : 'Colors') + '</h3><div class="signlib">' + items.filter(function (x) { return x.g === g; }).map(function (x) { return '<div class="s">' + signHtml(x.id) + '<b style="display:block">' + esc(x.name) + '</b>' + esc(x.meaning) + '</div>'; }).join('') + '</div>'; }).join('') +
        '<div class="src">📖 Rules of the Road, pages 63-64</div><div class="row" style="margin-top:12px"><button class="btn main" id="play">🎮 Play the matching game</button><a class="btn" href="#/">🏠 Course</a></div></div>';
      document.getElementById('play').onclick = game;
    };
    var game = function () {
      var deck = shuffle(items), i = 0, right = 0, picked = null;
      var draw = function () {
        if (i >= deck.length) { main.innerHTML = '<div class="card"><h2>🔷 ' + right + ' of ' + deck.length + '</h2><p>' + (right === deck.length ? '🎉 Perfect! You know your shapes and colors.' : 'Play again until you get them all.') + '</p><button class="btn main" id="again">Play again</button> <a class="btn" href="#/">🏠 Course</a></div>'; document.getElementById('again').onclick = game; return; }
        var x = deck[i], opts = shuffle([x].concat(shuffle(items.filter(function (y) { return y.id !== x.id && y.meaning !== x.meaning; })).slice(0, 2)));
        main.innerHTML = '<div class="card"><div class="top"><span>🔷 ' + (i + 1) + ' of ' + deck.length + '</span><span>⭐ ' + right + '</span></div><div class="qsign">' + signHtml(x.id) + '</div><div class="q">What does a sign ' + (x.g === 'shapes' ? 'shaped like this' : 'in this color') + ' mean?</div>' +
          opts.map(function (o, k) { var cls = picked == null ? '' : o.id === x.id ? ' right' : o.id === picked ? ' wrong' : ''; return '<button class="opt' + cls + '" data-id="' + o.id + '"' + (picked != null ? ' disabled' : '') + '><span class="l">' + 'ABC'[k] + '</span><span>' + esc(o.meaning) + '</span></button>'; }).join('') +
          (picked != null ? '<div class="fb ' + (picked === x.id ? 'ok' : 'no') + '"><b>' + esc(x.name) + ':</b> ' + esc(x.meaning) + '</div><button class="btn main" id="nx">Next ➜</button>' : '') + '</div>';
        main.querySelectorAll('.opt').forEach(function (b) { b.onclick = function () { picked = b.getAttribute('data-id'); if (picked === x.id) right++; draw(); document.getElementById('nx').focus(); }; });
        var n = document.getElementById('nx'); if (n) n.onclick = function () { picked = null; i++; draw(); };
      };
      draw();
    };
    learn();
  }

  // ---------- all the signs ----------
  function signLib() {
    var cats = {}, order = ['regulatory', 'warning', 'school', 'work zone', 'railroad', 'guide', 'service', 'signal', 'marking'];
    Object.keys(D.signs).forEach(function (id) { var s = D.signs[id]; if (s.group || !window.SIGNS[id]) return; (cats[s.category] = cats[s.category] || []).push(id); });
    var names = { regulatory: 'Regulatory signs: rules you must obey', warning: 'Warning signs: what’s ahead', school: 'School signs', 'work zone': 'Work zone signs and devices', railroad: 'Railroad crossings', guide: 'Guide signs', service: 'Service signs', signal: 'Traffic signals', marking: 'Pavement markings' };
    var keys = Object.keys(cats).sort(function (a, b) { return (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99; });
    main.innerHTML = '<div class="card"><h2>🛑 All the signs</h2><p class="small mute" style="margin-top:0">Every sign, signal and marking pictured in the handbook (our own drawings). <a href="#/shapes">Learn the shapes and colors first.</a></p>' +
      keys.map(function (c) { return '<h3 style="margin-top:16px">' + esc(names[c] || c) + '</h3><div class="signlib">' + cats[c].map(function (id) { var s = D.signs[id]; return '<div class="s">' + signHtml(id) + '<b style="display:block">' + esc(s.name) + '</b>' + esc(s.meaning || '') + '</div>'; }).join('') + '</div>'; }).join('') +
      '<div class="row" style="margin-top:14px"><a class="btn main" href="#/quiz/signs">✏️ Signs quiz</a><a class="btn" href="#/">🏠 Course</a></div></div>';
  }

  // ---------- 🛑 sign games (2026-12-09): Match it + Sign Spotter ----------
  function signPool(maxLen) { return Object.keys(D.signs).filter(function (id) { var s = D.signs[id]; return !s.group && window.SIGNS[id] && s.meaning && s.category !== 'marking' && (!maxLen || s.meaning.length <= maxLen); }); }
  function signMatch() {
    var ids = shuffle(signPool(95)).slice(0, 6), left = shuffle(ids), right = shuffle(ids), pick = null, miss = 0, got = {};
    function draw() {
      main.innerHTML = '<div class="card"><div class="top"><span>🧩 Match it · ' + Object.keys(got).length + ' of 6 matched · ' + miss + ' mistake' + (miss === 1 ? '' : 's') + '</span>' + kitSpk('mmeans') + '</div><div class="tapnow">👆 Tap a sign, then tap what it means.</div>' +
        '<div class="mgrid"><div class="mcol">' + left.map(function (id) { return '<button class="mcard ms' + (got[id] ? ' done' : '') + (pick === id ? ' on' : '') + '" data-s="' + id + '" aria-label="' + esc(signName(id)) + '"' + (got[id] ? ' disabled' : '') + '>' + signHtml(id) + '</button>'; }).join('') + '</div>' +
        '<div class="mcol" id="mmeans">' + right.map(function (id) { return '<button class="mcard mm' + (got[id] ? ' done' : '') + '" data-m="' + id + '"' + (got[id] ? ' disabled' : '') + '>' + (got[id] ? '<b>' + esc(D.signs[id].name) + '</b><br>' : '') + esc(D.signs[id].meaning) + '</button>'; }).join('') + '</div></div><div id="mfb"></div></div>';
      main.querySelectorAll('.ms').forEach(function (b) { b.onclick = function () { pick = b.getAttribute('data-s'); draw(); }; });
      main.querySelectorAll('.mm').forEach(function (b) { b.onclick = function () {
        if (!pick) return toast('Tap a sign first.');
        var m = b.getAttribute('data-m');
        if (m === pick) { got[m] = 1; pick = null; draw(); if (Object.keys(got).length === 6) finish(); }
        else { miss++; b.classList.add('wrong'); var p0 = pick; setTimeout(function () { pick = p0; draw(); }, 700); }
      }; });
    }
    function finish() {
      if (!miss) did('match:perfect');
      main.querySelector('#mfb').innerHTML = '<div class="fb ' + (miss ? 'no' : 'ok') + '"><b>' + (miss ? '🧩 All 6 matched, with ' + miss + ' mistake' + (miss === 1 ? '' : 's') + '. Try for zero!' : '🎉 All 6 matched with no mistakes!') + '</b></div><div class="row" style="margin-top:10px"><a class="btn main" href="#/match?' + now() + '">New signs</a><a class="btn" href="#/signs">🛑 All the signs</a><a class="btn" href="#/">🏠 Course</a></div>';
    }
    draw();
  }
  function signSpot() {
    var pool = signPool(), deck = shuffle(pool).slice(0, 8), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('spot:perfect'); main.innerHTML = '<div class="card"><h2>👀 ' + right + ' of ' + deck.length + '</h2><p>' + (right === deck.length ? '🎉 You can spot any sign!' : 'Play again until you get them all. The signs change every time.') + '</p><div class="row"><a class="btn main" href="#/spot?' + now() + '">Play again</a><a class="btn" href="#/signs">🛑 All the signs</a><a class="btn" href="#/">🏠 Course</a></div></div>'; return; }
      var id = deck[i], s = D.signs[id], same = shuffle(pool.filter(function (x) { return x !== id && D.signs[x].category === s.category; })), other = shuffle(pool.filter(function (x) { return x !== id; }));
      var opts = shuffle([id].concat(same.concat(other).filter(function (x, k, a) { return a.indexOf(x) === k; }).slice(0, 3)));
      main.innerHTML = '<div class="card"><div class="top"><span>👀 Sign Spotter · ' + (i + 1) + ' of ' + deck.length + '</span>' + spk('spq') + '</div><div id="spq"><p class="q" style="font-size:1.15em"><b>Which sign means:</b> ' + esc(s.meaning) + '</p></div>' +
        '<div class="spgrid">' + opts.map(function (x) { return '<button class="mcard sp" data-x="' + x + '">' + signHtml(x) + '</button>'; }).join('') + '</div><div id="spfb"></div></div>';
      main.querySelectorAll('.sp').forEach(function (b) { b.onclick = function () {
        var x = b.getAttribute('data-x'), ok = x === id; if (ok) right++;
        main.querySelectorAll('.sp').forEach(function (c) { c.disabled = true; var cx = c.getAttribute('data-x'); if (cx === id) c.classList.add('right'); else if (c === b) c.classList.add('wrong'); c.insertAdjacentHTML('beforeend', '<span class="small" style="display:block">' + esc(D.signs[cx].name) + '</span>'); });
        var rv = !ok && missSign(id);
        main.querySelector('#spfb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✅ Right! ' : '❌ That one is “' + esc(D.signs[x].name) + '.” ') + 'The answer is ' + esc(s.name) + '.</b>' + (rv ? '<div class="small">🔁 A question about this sign is now in your Smart review.</div>' : '') + (s.page ? '<div class="src">📖 Rules of the Road, page ' + esc(s.page) + '</div>' : '') + '</div><div class="row" style="margin-top:10px"><span class="grow"></span><button class="btn main" id="spn">' + (i + 1 >= deck.length ? 'See my score' : 'Next ➜') + '</button></div>';
        main.querySelector('#spn').onclick = function () { i++; round(); window.scrollTo(0, 0); };
      }; });
    }
    round();
  }
  // a missed sign or game fact puts the closest course question into Smart review
  function bestQ(pool, text) {
    var stop = ' what your with that this from they have when must will which there their into about would only also than then them more drive driver drivers driving vehicle vehicles ', words = (String(text).toLowerCase().match(/[a-z0-9$,]{4,}/g) || []).filter(function (w, k, a) { return stop.indexOf(' ' + w + ' ') < 0 && a.indexOf(w) === k; }), best = null, bs = 2;
    pool.forEach(function (q) { var h = (q.q + ' ' + q.why).toLowerCase(), sc = 0; words.forEach(function (w) { if (h.indexOf(w) >= 0) sc++; }); if (sc > bs) { bs = sc; best = q; } });
    return best;
  }
  function missSign(id) { var nm = signName(id).toLowerCase(), sp = D.bank.filter(function (x) { return x.unit === 'signs' || x.unit === 'signals-markings'; }), q = sp.filter(function (x) { return (x.q + ' ' + x.why).toLowerCase().indexOf(nm) >= 0; })[0] || bestQ(sp, signName(id) + ' ' + (D.signs[id].meaning || '')); if (q) mark(q.id, false); return !!q; }
  window.PERMIT_MISS = function (ref, text) {
    if (!ref) return false;
    var U = D.units.filter(function (u) { return u.id === ref[0]; })[0], sc = U && U.screens[ref[1]], pages = [];
    if (sc && sc.page) String(sc.page).split(/[^0-9-]+/).forEach(function (r) { var m = r.split('-'); for (var p = +m[0]; p <= +(m[1] || m[0]); p++) pages.push(String(p)); });
    var pool = D.bank.filter(function (q) { return q.unit === ref[0] && (!pages.length || pages.indexOf(String(q.page).split(/[^0-9]/)[0]) >= 0); });
    var q = bestQ(pool, text) || bestQ(D.bank.filter(function (q) { return q.unit === ref[0]; }), text);
    if (!q) return false;
    mark(q.id, false); return true;
  };

  // ---------- 🖨️ my progress report (printable; nothing is sent anywhere) ----------
  // ---------- 🔎 Look It Up (2026-12-09): search lessons, must-know numbers and signs (this language; no internet, no AI) ----------
  var SIDX = null;
  var STOP_W = ' a an the of to in on at for and or is are be do i my me you your it what when where how can if with by from does should must about that this many much have get drive de la el los las un una y o en es se que como cuando donde para por con del al mi tu puedo debo ';
  var SYN = { friends: 'passengers passenger', friend: 'passenger', amigos: 'pasajeros', night: 'nighttime curfew', noche: 'nocturnos', bluetooth: 'hands-free phone', handsfree: 'hands-free phone', long: 'months consecutive', papers: 'documents identification', documents: 'identification', bring: 'documents', id: 'identification documents', curfew: 'nighttime', phone: 'cellphone cell celular teléfono', cellphone: 'phone', bus: 'autobús', hydrant: 'hidrante', speed: 'mph velocidad límite', limit: 'mph', drunk: 'alcohol dui bac', alcohol: 'dui bac', weed: 'cannabis', ticket: 'multa citation', crash: 'choque accident', accident: 'crash choque', train: 'railroad ferrocarril', railroad: 'train', lights: 'headlights faros', headlights: 'lights', park: 'parking estacionar', parking: 'park', passenger: 'passengers pasajeros', curfew: 'nighttime limits nocturnos límites', 'toque': 'nighttime nocturnos', seatbelt: 'belt cinturón', belt: 'seat', license: 'licencia', permit: 'permiso' };
  function stem(w) { return w.length > 4 ? w.replace(/(ing|es|s)$/, '') : w; }
  function words(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\*\*/g, '').split(/[^a-z0-9.%$]+/).filter(Boolean); }
  function buildIdx() {
    var a = [];
    D.units.filter(function (u) { return unitOpen(u.id); }).forEach(function (u) {
      (u.screens || []).forEach(function (sc, i) { a.push({ kind: 'lesson', u: u, i: i, title: sc.title, text: (sc.body || '') + ' ' + (sc.remember || ''), page: sc.page }); });
      (u.numbers || []).forEach(function (n) { a.push({ kind: 'number', u: u, title: n.q, text: n.a, page: n.page }); });
    });
    var X = D.extras || {};      // the Teen rules and What to bring pages are searchable too (audit 2026-12-10)
    var ES_ = D.lang === 'es';
    if ((X.bring || []).length) a.push({ kind: 'page', href: '#/bring', where: ES_ ? '🎒 Qué llevar' : '🎒 What to bring', title: ES_ ? 'Qué llevar a la oficina (lista)' : 'What to bring to the DMV (checklist)', text: ES_ ? 'Documentos, papeles y lo que necesitas para tu visita.' : 'Documents, papers and everything you need for your Secretary of State visit.', kw: 'bring papers documents id' });
    if ((X.teenRules || []).length) a.push({ kind: 'page', href: '#/teen', where: ES_ ? '🧑‍🎓 Reglas para conductores jóvenes' : '🧑‍🎓 Teen driver rules', title: ES_ ? 'Reglas para conductores jóvenes (todas)' : 'Teen driver rules (all in one place)', text: ES_ ? 'Permiso, horas de práctica, noche, pasajeros y teléfono.' : 'Permit, practice hours, night limits, passengers and phones.', kw: 'teen permit night passengers friends' });
    (X.teenRules || []).forEach(function (r) { a.push({ kind: 'page', href: '#/teen', where: D.lang === 'es' ? '🧑‍🎓 Reglas para conductores jóvenes' : '🧑‍🎓 Teen driver rules', title: r.rule, text: r.detail || '', kw: 'teen rules', page: r.page }); });
    (X.bring || []).forEach(function (r) { a.push({ kind: 'page', href: '#/bring', where: D.lang === 'es' ? '🎒 Qué llevar' : '🎒 What to bring', title: r.item, text: r.detail || '', kw: 'what to bring checklist', page: r.page }); });
    Object.keys(D.signs).forEach(function (id) { var g = D.signs[id]; a.push({ kind: 'sign', id: id, title: g.name, text: g.meaning || '', page: g.page }); });
    a.forEach(function (x) { x.tw = words(x.title).map(stem); x.bw = words(x.text + ' ' + (x.kw || '')).map(stem); });
    return a;
  }
  function searchQ(q) {
    SIDX = SIDX || buildIdx();
    var terms = words(q).filter(function (w) { return STOP_W.indexOf(' ' + w + ' ') < 0; });
    if (!terms.length) return [];
    var groups = terms.map(function (w) { return [stem(w)].concat(words(SYN[w] || '').map(stem)); });
    return SIDX.map(function (x) {
      var sc = 0, hit = 0;
      groups.forEach(function (g) { var t = 0; g.forEach(function (w, k) { var m = k ? 0.6 : 1;
        if (x.tw.indexOf(w) >= 0) t = Math.max(t, 4 * m); else if (x.bw.indexOf(w) >= 0) t = Math.max(t, (1 + Math.min(2, x.bw.filter(function (v) { return v === w; }).length * 0.3)) * m);
        else if (w.length > 3 && x.tw.concat(x.bw).some(function (v) { return v.indexOf(w) === 0; })) t = Math.max(t, 0.7 * m); }); if (t) hit++; sc += t; });
      if (hit < Math.min(groups.length, 2)) return null;
      return { x: x, s: sc * (hit / groups.length) + (x.kind === 'page' ? 0.8 : x.kind === 'number' ? 0.5 : 0) };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 12).map(function (r) { return r.x; });
  }
  function snippet(text, q) {
    var plain = String(text || '').replace(/\*\*/g, '').replace(/\n+/g, ' ').replace(/^- /g, ''), ws = words(q).filter(function (w) { return w.length > 2 && STOP_W.indexOf(' ' + w + ' ') < 0; });
    var low = plain.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), at = -1;
    ws.some(function (w) { at = low.indexOf(stem(w)); return at >= 0; });
    var st = Math.max(0, at - 60), out = (st ? '…' : '') + plain.slice(st, st + 200) + (plain.length > st + 200 ? '…' : '');
    out = esc(out); ws.forEach(function (w) { out = out.replace(new RegExp('(' + stem(w).replace(/[.%$]/g, '\\$&') + '[a-záéíóúñ]*)', 'gi'), '<mark>$1</mark>'); });
    return out;
  }
  function pdfLink(page) { var n = parseInt(page, 10); return n ? '<a href="rules-of-the-road-2026.pdf#page=' + (n + 3) + '" target="_blank" rel="noopener">📕 ' + (D.lang === 'es' ? 'Manual, pág. ' : 'Handbook p. ') + esc(page) + '</a>' : ''; }
  function lookup(q) {
    var es = D.lang === 'es';
    main.innerHTML = '<div class="card"><h2>🔎 ' + (es ? 'Búscalo' : 'Look It Up') + '</h2><form id="sf" class="row" role="search"><input id="sq" type="search" class="grow" style="padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card2);font-size:18px" placeholder="' + (es ? 'Ej.: autobús escolar, hidrante, toque de queda' : 'e.g. school bus, hydrant, curfew') + '" aria-label="' + (es ? 'Buscar' : 'Search') + '" data-noes><button class="btn main" type="submit">🔎 ' + (es ? 'Buscar' : 'Search') + '</button></form><div id="sr" aria-live="polite"></div></div>';
    var inp = main.querySelector('#sq'), box = main.querySelector('#sr');
    function show(v) {
      if (!v.trim()) { box.innerHTML = '<p class="small mute">' + (es ? 'Escribe una palabra o una pregunta. Busca en todas las lecciones, los números y las señales.' : 'Type a word or a question. It searches every lesson, number and sign.') + '</p>'; return; }
      var r = searchQ(v);
      box.innerHTML = r.length ? '<p class="small mute">' + r.length + (es ? ' resultados' : ' results') + '</p>' + r.map(function (x) {
        var head = x.kind === 'sign' ? '<span class="srsign">' + signHtml(x.id) + '</span>' : '', where = x.kind === 'sign' ? (es ? '🛑 Señal' : '🛑 Sign') : x.kind === 'page' ? esc(x.where) : esc((x.u.icon || '📘') + ' ' + x.u.title) + (x.kind === 'number' ? (es ? ' · 🔢 Número' : ' · 🔢 Number') : '');
        var go = x.kind === 'lesson' ? '<a href="#/u/' + x.u.id + '/' + x.i + '">📖 ' + (es ? 'Abrir la lección' : 'Open the lesson') + '</a>' : x.kind === 'number' ? '<a href="#/u/' + x.u.id + '/0">📖 ' + (es ? 'Lección' : 'Lesson') + '</a>' : x.kind === 'page' ? '<a href="' + x.href + '">📄 ' + (es ? 'Abrir la página' : 'Open the page') + '</a>' : '<a href="#/signs">🛑 ' + (es ? 'Todas las señales' : 'All signs') + '</a>';
        return '<div class="sres">' + head + '<div class="grow"><div class="small mute">' + where + '</div><b>' + snippet(x.title, v) + '</b>' + (x.kind === 'number' ? ' <span class="na">→ ' + esc(x.text) + '</span>' : '<div class="small">' + snippet(x.text, v) + '</div>') + '<div class="row small" style="gap:14px;margin-top:4px">' + go + pdfLink(x.page) + '</div></div></div>';
      }).join('') : '<p>' + (es ? 'No encontré nada. Prueba con otra palabra (por ejemplo “estacionar” o “alcohol”).' : 'Nothing found. Try a different word (like “parking” or “alcohol”).') + '</p>';
    }
    main.querySelector('#sf').onsubmit = function (e) { e.preventDefault(); history.replaceState(null, '', '#/search?' + encodeURIComponent(inp.value)); show(inp.value); };
    var t; inp.oninput = function () { clearTimeout(t); t = setTimeout(function () { show(inp.value); }, 200); };
    inp.value = q || ''; show(inp.value); inp.focus();
  }

  // ---------- 🖨️ cheat sheets (2026-12-09): one page per unit + "the night before" (everything) ----------
  function sheetUnit(u, compact) {
    var es = D.lang === 'es', rem = (u.screens || []).filter(function (x) { return x.remember; }), nums = u.numbers || [];
    var h = '<div class="sheet"><h2>' + esc(u.icon || '📘') + ' ' + esc(u.title) + '</h2>';
    if (nums.length && !compact) h += '<h3>' + (es ? '🔢 Números que debes saber' : '🔢 Must-know numbers') + '</h3><table class="sh"><tbody>' +
      nums.map(function (n) { return '<tr><td>' + esc(n.q) + '</td><td class="na">' + esc(n.a) + '</td>' + (compact ? '' : '<td class="pg">' + esc(n.page) + '</td>') + '</tr>'; }).join('') + '</tbody></table>';
    if (rem.length) h += (compact ? '' : '<h3>' + (es ? '🧠 Lo más importante' : '🧠 Key points') + '</h3>') + '<ul class="shl">' + rem.map(function (x) { return '<li>' + md(x.remember).replace(/^<p>|<\/p>$/g, '') + (compact || !x.page ? '' : ' <span class="pg">p. ' + esc(x.page) + '</span>') + '</li>'; }).join('') + '</ul>';
    if (u.id === 'signs' && D.extras.shapes && !compact) h += '<h3>' + (es ? '🔷 Formas y colores' : '🔷 Shapes and colors') + '</h3><table class="sh"><tbody>' + D.extras.shapes.map(function (x) { return '<tr><td><b>' + esc(x.shape || x.color) + '</b>' + (x.shape && x.color ? ' · ' + esc(x.color) : '') + '</td><td>' + esc(x.means) + '</td></tr>'; }).join('') + '</tbody></table>';
    return h + '</div>';
  }
  function sheets(which) {
    var es = D.lang === 'es', u = U[which], all = which === 'all';
    var top = '<div class="row noprint" style="margin-bottom:10px"><a class="btn" href="#/sheet">' + (es ? '⬅ Todas las hojas' : '⬅ All sheets') + '</a><span class="grow"></span><button class="btn main" onclick="window.print()">🖨️ ' + (es ? 'Imprimir' : 'Print') + '</button></div>';
    var foot = '<p class="small mute shfoot">' + (es ? 'De Reglas de la Carretera de Illinois (Rules of the Road) 2026 · asl.cool/dmv. Los números de página son del manual.' : 'From the Illinois Rules of the Road 2026 · asl.cool/dmv. Page numbers are from the handbook.') + '</p>';
    if (u) { main.innerHTML = '<div class="card">' + top + sheetUnit(u) + foot + '</div>'; return; }
    if (all) { main.innerHTML = '<div class="card">' + top + '<h1 class="shtitle">' + (es ? '🌙 La noche antes del examen' : '🌙 The night before the test') + '</h1><p class="small">' + (es ? 'Nuestro examen de práctica: 35 preguntas (15 de señales), con el formato del cuaderno oficial. Necesitas 28 correctas (80%). Lleva tus documentos (mira “Qué llevar”). Los números de cada unidad están en su hoja.' : 'Our practice test: 35 questions (15 about signs), in the official workbook’s format. You need 28 right (80%). Bring your documents (see “What to bring”). Each unit’s numbers are on its own sheet.') + '</p><div class="shall">' +
      D.units.filter(function (x) { return unitOpen(x.id); }).map(function (x) { return sheetUnit(x, true); }).join('') + '</div>' + foot + '</div>'; return; }
    main.innerHTML = '<div class="card"><h2>🖨️ ' + (es ? 'Hojas de repaso' : 'Cheat sheets') + '</h2><p>' + (es ? 'Una página por unidad con los números y las reglas que más necesitas. Imprímela o guárdala en tu teléfono (Imprimir › Guardar como PDF).' : 'One page per unit with the numbers and rules you need most. Print it, or save it to your phone (Print › Save as PDF).') + '</p>' +
      '<div class="tools"><a class="tool" href="#/sheet/all" style="text-decoration:none"><b>🌙 ' + (es ? 'La noche antes del examen' : 'The night before the test') + '</b><span>' + (es ? 'Lo más importante de cada unidad, en pocas páginas' : 'The key points of every unit, on a few pages') + '</span></a>' +
      D.units.map(function (x) { return '<a class="tool" href="#/sheet/' + x.id + '" style="text-decoration:none"><b>' + esc(x.icon || '📘') + ' ' + esc(x.title) + '</b><span>' + (x.numbers || []).length + (es ? ' números · ' : ' numbers · ') + (x.screens || []).filter(function (y) { return y.remember; }).length + (es ? ' puntos clave' : ' key points') + '</span></a>'; }).join('') + '</div><div class="row" style="margin-top:12px"><a class="btn" href="#/">🏠 ' + (es ? 'Curso' : 'Course') + '</a></div></div>';
  }

  function progressPage() {
    var r = readiness(), nm = localStorage.getItem(KEY + '-name') || '', tests = S.tests || [], best = tests.reduce(function (m, x) { return Math.max(m, x.r); }, 0);
    var perfect = GAMES.filter(function (g) { return g[5] && S.badge.did[g[5]]; }), badges = BADGES.filter(function (b) { return S.badge.got[b[0]]; });
    main.innerHTML = '<div class="card report"><h2>🖨️ My progress report</h2>' +
      '<p><label>Name: <input id="pnm" value="' + esc(nm) + '" placeholder="Type your name" style="font:inherit;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--card2);color:var(--ink);min-width:220px"></label> <span class="small mute">Date: ' + esc(new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })) + '</span></p>' +
      '<p class="small mute noprint">Your name stays in this browser only. Print it, or save it as a PDF, to show your teacher or a parent.</p>' +
      '<h3>🚦 Ready to test: ' + r.pct + '%' + (r.ready ? ' 🎉' : '') + '</h3><ul><li>Units mastered: ' + r.units + ' of ' + r.unitsN + '</li><li>Practice tests passed in a row: ' + Math.min(r.streak, 3) + ' of 3</li><li>Questions known cold: ' + r.qm + ' of ' + D.bank.length + '</li></ul>' +
      '<h3>📚 Units</h3><table class="rtab"><tr><th>Unit</th><th>Status</th><th>Best quiz</th></tr>' + D.units.map(function (u) { var st = ustate(u.id), b = (S.units[u.id] || {}).best; return '<tr><td>' + esc(u.title) + '</td><td>' + { new: 'Not started', learn: 'Learning', done: '✓ Mastered' }[st] + '</td><td>' + (b != null ? b + '%' : '–') + '</td></tr>'; }).join('') + '</table>' +
      '<h3>📝 Practice tests (' + tests.length + ')</h3>' + (tests.length ? '<p>Best: ' + best + ' of ' + TEST_N + ' · Last ' + Math.min(5, tests.length) + ': ' + tests.slice(-5).map(function (x) { return x.r + (x.pass ? ' ✓' : ''); }).join(', ') + ' <span class="small mute">(28 right passes)</span></p>' : '<p class="mute">None yet.</p>') +
      '<h3>🎮 Perfect games (' + perfect.length + ' of ' + GAMES.filter(function (g) { return g[5]; }).length + ')</h3><p>' + (perfect.length ? perfect.map(function (g) { return g[1] + ' ' + esc(g[2]); }).join(' · ') : '<span class="mute">None yet.</span>') + '</p>' +
      '<h3>🎖️ Badges (' + badges.length + ' of ' + BADGES.length + ')</h3><p>' + (badges.length ? badges.map(function (b) { return esc(b[1]); }).join(' · ') : '<span class="mute">None yet.</span>') + '</p>' +
      '<p class="small mute">Illinois Permit Practice (asl.cool/dmv). Practice only: not an official test, permit or license.</p>' +
      '<div class="row noprint" style="margin-top:12px"><button class="btn main" onclick="window.print()">🖨️ Print or save as PDF</button><a class="btn" href="#/">🏠 Course</a></div></div>';
    main.querySelector('#pnm').oninput = function () { try { localStorage.setItem(KEY + '-name', this.value.slice(0, 60)); } catch (e) {} };
  }

  // ---------- who goes first? (top-down pictures) ----------
  var DIR = { north: [150, 30, 180], south: [150, 270, 0], east: [270, 150, 270], west: [30, 150, 90] };      // where a car coming FROM that side sits, and its heading (deg, 0 = driving north)
  function scene(sc) {
    var g = '<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Intersection picture">' + '<rect width="300" height="300" fill="#3b6b3a"/>';
    var tee = sc.setup === 't-intersection', round = sc.setup === 'roundabout';
    g += '<rect x="110" y="' + (tee ? 110 : 0) + '" width="80" height="' + (tee ? 190 : 300) + '" fill="#4a4d57"/><rect x="0" y="110" width="300" height="80" fill="#4a4d57"/>';
    if (round) g += '<circle cx="150" cy="150" r="62" fill="#4a4d57"/><circle cx="150" cy="150" r="26" fill="#3b6b3a" stroke="#ddd" stroke-width="2"/>';
    else {
      g += '<line x1="150" y1="' + (tee ? 190 : 0) + '" x2="150" y2="110" stroke="#f5c537" stroke-width="3" stroke-dasharray="' + (tee ? '0' : '12 9') + '"/><line x1="150" y1="190" x2="150" y2="300" stroke="#f5c537" stroke-width="3" stroke-dasharray="12 9"/>';
      g += '<line x1="0" y1="150" x2="110" y2="150" stroke="#f5c537" stroke-width="3" stroke-dasharray="12 9"/><line x1="190" y1="150" x2="300" y2="150" stroke="#f5c537" stroke-width="3" stroke-dasharray="12 9"/>';
    }
    if (sc.setup === 'four-way-stop') [[96, 206], [204, 96], [96, 96], [204, 206]].forEach(function (p) { g += '<polygon points="' + oct(p[0], p[1], 11) + '" fill="#c8102e" stroke="#fff" stroke-width="1.5"/>'; });
    if (sc.setup === 'pedestrian-crosswalk' || (sc.pedestrians || []).length) [[110, 92, 80, 14], [110, 194, 80, 14], [92, 110, 14, 80], [194, 110, 14, 80]].forEach(function (r) { for (var k = 0; k < 5; k++) g += r[2] > r[3] ? '<rect x="' + (r[0] + 4 + k * 16) + '" y="' + r[1] + '" width="8" height="' + r[3] + '" fill="#eee"/>' : '<rect x="' + r[0] + '" y="' + (r[1] + 4 + k * 16) + '" width="' + r[2] + '" height="8" fill="#eee"/>'; });
    var colors = ['#4ab0f5', '#f2668b', '#f5c537', '#a685f2', '#3ecf8e'];
    (sc.cars || []).forEach(function (c, k) {
      var d = DIR[c.from] || DIR.south, x = d[0], y = d[1], rot = d[2];
      if (c.from === 'south') x += 20; if (c.from === 'north') x -= 20; if (c.from === 'east') y -= 20; if (c.from === 'west') y += 20;      // drive on the right
      if (round) { x = 150 + (x - 150) * 1.15; y = 150 + (y - 150) * 1.15; }
      var big = /bus|truck|ambulance|fire|police|emergency/i.test(c.note || ''), w = 22, h = big ? 50 : 36, col = /bus/i.test(c.note || '') ? '#f5c537' : /ambulance|fire|police|emergency/i.test(c.note || '') ? '#fff' : colors[k % colors.length];
      var turn = c.to === 'turn-left' ? 'M0,-' + (h / 2 + 4) + ' q0,-20 -20,-20' : c.to === 'turn-right' ? 'M0,-' + (h / 2 + 4) + ' q0,-20 20,-20' : 'M0,-' + (h / 2 + 4) + ' l0,-26';
      g += '<g data-who="' + esc(c.id) + '" transform="translate(' + x + ',' + y + ') rotate(' + rot + ')"><path class="warr" d="' + turn + '" fill="none" stroke="#fff" stroke-width="3" marker-end="url(#ah)"/>' +
        '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="5" fill="' + col + '" stroke="#111" stroke-width="1.5"/>' +
        (/ambulance|fire|police|emergency/i.test(c.note || '') ? '<rect x="-8" y="' + (-h / 2 + 4) + '" width="7" height="5" fill="#e00"/><rect x="1" y="' + (-h / 2 + 4) + '" width="7" height="5" fill="#06f"/>' : '') +
        '<text x="0" y="5" text-anchor="middle" font-family="Arial" font-weight="900" font-size="15" fill="#111" transform="rotate(' + (-rot) + ')">' + esc(c.id) + '</text></g>';
    });
    (sc.pedestrians || []).forEach(function (p) {
      var pos = { north: [150, 99], south: [150, 201], east: [201, 150], west: [99, 150] }[(String(p.at).match(/north|south|east|west/) || ['south'])[0]];
      g += '<g data-who="P" transform="translate(' + pos[0] + ',' + pos[1] + ')"><circle r="8" fill="#ffb347" stroke="#111"/><text y="4" text-anchor="middle" font-size="10">🚶</text></g>';
    });
    g += '<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs>';
    g += '<text x="150" y="14" text-anchor="middle" font-family="Arial" font-size="11" fill="#fff" font-weight="700">N</text></svg>';
    return uniq(g);
  }
  function oct(cx, cy, r) { var a = []; for (var i = 0; i < 8; i++) { var t = Math.PI / 8 + i * Math.PI / 4; a.push((cx + r * Math.cos(t)).toFixed(1) + ',' + (cy + r * Math.sin(t)).toFixed(1)); } return a.join(' '); }
  // Who goes first (Round 4, 2026-12-09): tap the cars (or the person walking) in the order they go.
  // Then the picture plays the student's order; a wrong order shows the near miss, and "Watch the right way" plays the answer.
  function whoPaths(sc) {                                    // world-space paths (300x300) for every car and person
    var round = sc.setup === 'roundabout', P = {};
    function dense(pts) { var out = [pts[0]]; for (var k = 1; k < pts.length; k++) { var a = pts[k - 1], b = pts[k], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (var j = 1; j <= n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return out; }
    function arc(cx, cy, r, a0, a1) { var o = [], n = Math.max(2, Math.round(Math.abs(a1 - a0) * r / 2)); for (var j = 0; j <= n; j++) { var a = a0 + (a1 - a0) * j / n; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
    (sc.cars || []).forEach(function (c) {
      var d = DIR[c.from] || DIR.south, x = d[0], y = d[1], rot = d[2] * Math.PI / 180;
      if (c.from === 'south') x += 20; if (c.from === 'north') x -= 20; if (c.from === 'east') y -= 20; if (c.from === 'west') y += 20;
      if (round) {
        x = 150 + (x - 150) * 1.15; y = 150 + (y - 150) * 1.15;
        var a0 = { south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2, east: 0 }[c.from] || Math.PI / 2, sw = c.to === 'turn-right' ? Math.PI / 2 : c.to === 'turn-left' ? Math.PI * 1.5 : Math.PI, a1 = a0 - sw;
        if (/already/.test(c.note || '')) { a0 = Math.PI * 215 / 180; a1 = 0; P[c.id] = dense(arc(150, 150, 44, a0, a1).concat([[350, 150]])); return; }      // already on the ring, reaching the entrance just as the other car would
        P[c.id] = dense([[x, y]].concat(arc(150, 150, 44, a0, a1)).concat([[150 + 200 * Math.cos(a1), 150 + 200 * Math.sin(a1)]]));
        return;
      }
      var loc = c.to === 'turn-right' ? [[0, 0], [0, -70]].concat(arc(30, -70, 30, Math.PI, Math.PI * 1.5)).concat([[380, -100]]) :
        c.to === 'turn-left' ? [[0, 0], [0, -100]].concat(arc(-40, -100, 40, 0, -Math.PI / 2)).concat([[-380, -140]]) : [[0, 0], [0, -380]];
      if (/school bus/i.test(c.note || '') && !c.moves) loc = [[0, 0], [0, -380]];
      P[c.id] = dense(loc.map(function (p) { return [x + p[0] * Math.cos(rot) - p[1] * Math.sin(rot), y + p[0] * Math.sin(rot) + p[1] * Math.cos(rot)]; }));
    });
    (sc.pedestrians || []).forEach(function (p) {
      var side = (String(p.at).match(/north|south|east|west/) || ['south'])[0], pos = { north: [150, 99], south: [150, 201], east: [201, 150], west: [99, 150] }[side];
      var v = side === 'east' || side === 'west', a = v ? [pos[0], pos[1] - 38] : [pos[0] - 38, pos[1]], end = v ? [pos[0], pos[1] + 90] : [pos[0] + 90, pos[1]];
      P.P = []; dense([a, end]).forEach(function (q) { P.P.push(q, q); });     // people walk at half speed, starting at the top of the crosswalk
    });
    return P;
  }
  function who() {
    var list = shuffle(D.scenarios || []), i = 0, right = 0;
    if (!list.length) { main.innerHTML = '<div class="card"><h2>🚗 Who goes first?</h2><p>Coming soon.</p><a class="btn" href="#/">🏠 Course</a></div>'; return; }
    var only = /[?&]w=(wgf-\d+)/.exec(location.hash); if (only) list = list.filter(function (s) { return s.id === only[1]; });
    function name(id) { return D.lang === 'es' ? (id === 'P' ? 'La persona que camina' : 'El auto ' + id) : id === 'P' ? 'The person walking' : 'Car ' + id; }
    function draw() {
      if (i >= list.length) { main.innerHTML = '<div class="card"><h2>🚗 ' + right + ' of ' + list.length + '</h2><p>Right-of-way is one of the hardest parts of the test. Play again until you get them all.</p><a class="btn main" href="#/who?' + now() + '">Play again</a> <a class="btn" href="#/u/right-of-way">📖 Right-of-way lesson</a></div>'; return; }
      var sc = list[i], picked = [], done = false, items = (sc.cars || []).map(function (c) { return c.id; }).concat((sc.pedestrians || []).length ? ['P'] : []), order = sc.order || [], anim = null;
      var arr = (sc.cars || []).map(function (c) { return c.arrived; }).filter(function (v, k, a) { return v && a.indexOf(v) === k; }).length > 1, tie = !arr && (sc.cars || []).length > 1 && (sc.cars || []).every(function (c) { return c.arrived && c.arrived === sc.cars[0].arrived; }) && /stop|uncontrolled/.test(sc.setup), notes = (sc.cars || []).map(function (c) { return '<li><b>Car ' + esc(c.id) + '</b>' + (arr && c.arrived ? ' got there ' + ['', 'first', 'second', 'third', 'fourth'][c.arrived] : '') + (c.note ? (arr && c.arrived ? ', ' : ' ') + esc(c.note) : '') + (c.to ? ' · wants to ' + esc(String(c.to).replace('turn-', 'turn ').replace(/^(north|south|east|west)$/, 'go $1')) : '') + '</li>'; }).join('');
      var ask = sc.tapq || (items.length > 2 ? String(sc.q).replace(/Which car goes first\??/, '') + ' Tap them in the order they go.' : String(sc.q).replace(/(Which car|Which|Who) goes first\??/, 'Tap who goes first.'));
      main.innerHTML = '<div class="card who"><div class="top"><span>🚗 Who goes first? · ' + (i + 1) + ' of ' + list.length + '</span>' + spk('wq') + '</div><div id="wsv">' + scene(sc) + '</div>' +
        '<div id="wq">' + (notes ? '<ul class="small">' + notes + (tie ? '<li>They got there <b>at the same time</b>.</li>' : '') + '</ul>' : '') + '<div class="q">' + esc(ask) + '</div></div>' +
        '<div id="wbt">' + items.map(function (id) { return '<button class="opt" data-id="' + id + '"><span class="l" data-n="' + id + '">' + (id === 'P' ? '🚶' : id) + '</span><span>' + esc(name(id)) + '</span></button>'; }).join('') + '</div><div id="wfb"></div></div>';
      var svg = main.querySelector('#wsv svg'), paths = whoPaths(sc);
      svg.style.cursor = 'pointer'; items.forEach(function (id) { put(id, 0); });
      function badge() {                                       // 1st / 2nd / 3rd marks on the picture and the buttons
        svg.querySelectorAll('.wnum').forEach(function (n) { n.remove(); });
        picked.forEach(function (id, k) {
          var p = paths[id][0], t = document.createElementNS('http:' + '/' + '/www.w3.org/2000/svg', 'g'); t.setAttribute('class', 'wnum');
          t.innerHTML = '<circle cx="' + (p[0] + 16) + '" cy="' + (p[1] - 16) + '" r="11" fill="#a685f2" stroke="#fff" stroke-width="2"/><text x="' + (p[0] + 16) + '" y="' + (p[1] - 12) + '" text-anchor="middle" font-family="Arial" font-weight="900" font-size="12" fill="#140c2e">' + (k + 1) + '</text>';
          svg.appendChild(t);
        });
        main.querySelectorAll('#wbt .opt').forEach(function (b) { var k = picked.indexOf(b.getAttribute('data-id')); b.querySelector('.l').textContent = k >= 0 ? ['1st', '2nd', '3rd', '4th'][k] : (b.getAttribute('data-id') === 'P' ? '🚶' : b.getAttribute('data-id')); b.disabled = k >= 0 || done; });
      }
      function tap(id) {
        if (done || picked.indexOf(id) >= 0) return;
        picked.push(id);
        var left = items.filter(function (x) { return picked.indexOf(x) < 0; });
        if (left.length === 1) picked.push(left[0]);
        badge();
        if (picked.length === items.length) finish();
      }
      svg.addEventListener('click', function (e) {
        var g = e.target.closest('[data-who]'); if (g) return tap(g.getAttribute('data-who'));
        var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var q = pt.matrixTransform(svg.getScreenCTM().inverse()), best = null, bd = 40;
        items.forEach(function (id) { var p = paths[id][0], dd = Math.hypot(p[0] - q.x, p[1] - q.y); if (dd < bd) { bd = dd; best = id; } });
        if (best) tap(best);
      });
      main.querySelectorAll('#wbt .opt').forEach(function (b) { b.onclick = function () { tap(b.getAttribute('data-id')); }; });
      function el(id) { return svg.querySelector('[data-who="' + id + '"]'); }
      function put(id, k) {                                    // move a car/person to step k of its path
        var p = paths[id], e = el(id); if (!e) return; k = Math.max(0, Math.min(p.length - 1, k));
        var a = p[Math.min(p.length - 1, k + 1)], b = p[Math.max(0, k - 1)], hd = Math.atan2(a[0] - b[0], b[1] - a[1]) * 180 / Math.PI;
        e.setAttribute('transform', 'translate(' + p[k][0] + ',' + p[k][1] + ')' + (id === 'P' ? '' : ' rotate(' + hd + ')'));
      }
      function reset() { if (anim) cancelAnimationFrame(anim); svg.querySelectorAll('.wboom').forEach(function (n) { n.remove(); }); items.forEach(function (id) { put(id, 0); }); }
      function run(groups, onEnd) {                            // groups: [[ids moving together], ...] one after another; stops at a near miss
        reset(); svg.querySelectorAll('.wnum,.warr').forEach(function (n) { n.style.display = 'none'; });
        var g = 0, k = 0, last = performance.now();
        function frame(t) {
          var step = Math.round((t - last) / 16.7 * 2.2); if (step < 1) { anim = requestAnimationFrame(frame); return; } last = t; k += step;
          var ids = groups[g], allOut = true;
          ids.forEach(function (id) { put(id, k); if (k < paths[id].length - 1 && inBox(paths[id][Math.min(k, paths[id].length - 1)])) allOut = false; });
          if (ids.length > 1) for (var kk = k - step + 1; kk <= k; kk++) { var a = paths[ids[0]][Math.min(kk, paths[ids[0]].length - 1)], b = paths[ids[1]][Math.min(kk, paths[ids[1]].length - 1)]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < (ids.indexOf('P') >= 0 ? 34 : 56)) { ids.forEach(function (id) { put(id, kk); }); boom((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); onEnd(true); return; } }
          if (allOut) { g++; k = 0; if (g >= groups.length) { onEnd(false); return; } }
          anim = requestAnimationFrame(frame);
        }
        anim = requestAnimationFrame(frame);
      }
      function inBox(p) { return p[0] > -30 && p[0] < 330 && p[1] > -30 && p[1] < 330; }
      function boom(x, y, icon) { var t = document.createElementNS('http:' + '/' + '/www.w3.org/2000/svg', 'g'); t.setAttribute('class', 'wboom'); t.innerHTML = '<circle cx="' + x + '" cy="' + y + '" r="22" fill="#f2668b" fill-opacity=".85" stroke="#fff" stroke-width="3"/><text x="' + x + '" y="' + (y + 7) + '" text-anchor="middle" font-size="20">' + (icon || '💥') + '</text>'; svg.appendChild(t); }
      function playRight(cb) { run(order.map(function (id) { return [id]; }), function () { if (cb) cb(); }); }
      function finish() {
        done = true; badge();
        var ok = picked.join() === order.join(); if (ok) { right++; did('who:' + sc.id); } mark(sc.id, ok);
        var fb = main.querySelector('#wfb'), wrongFirst = picked[0] !== order[0];
        fb.innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (D.lang === 'es' ? (ok ? '✅ ¡Correcto! Mira cómo pasan.' : '❌ ' + (wrongFirst ? esc(name(picked[0])) + ' debió esperar a ' + esc(name(order[0]).replace(/^El /, 'el ').replace(/^La /, 'la ')) + '.' : 'Casi: el orden correcto es ' + order.map(name).join(', luego ') + '.')) :
          (ok ? '✅ Right! Watch it play.' : '❌ ' + (wrongFirst ? esc(name(picked[0])) + ' should have waited for ' + esc(name(order[0]).replace(/^The/, 'the')) + '.' : 'Close: the right order is ' + order.map(name).join(', then ') + '.'))) + '</b><div>' + esc(sc.why) + '</div>' + (sc.page ? '<div class="src">📖 ' + pageRef(sc) + (sc.quote ? ': ' + quoteHtml(sc) : '') + '</div>' : '') + '</div>' +
          '<div class="row" style="margin-top:10px"><button class="btn" id="wre">' + (ok ? '↺ Watch again' : '▶ Watch the right way') + '</button><span class="grow"></span><button class="btn main" id="nx">Next ➜</button></div>';
        main.querySelector('#nx').onclick = function () { if (anim) cancelAnimationFrame(anim); i++; draw(); };
        main.querySelector('#wre').onclick = function () { playRight(); };
        if (ok) playRight();
        else if (wrongFirst && sc.setup === 'school-bus') run([[picked[0]]], function () {}), setTimeout(function () { var b = paths[order[0]][0]; boom(b[0] + 26, b[1] + 30, '✋'); }, 700);
        else if (wrongFirst) run([[picked[0], order[0]]], function (hit) { if (!hit) { var p = paths[picked[0]][Math.round(paths[picked[0]].length / 3)]; boom(p[0], p[1]); } });
        else playRight();
      }
      var auto = /[?&]tap=(\w+)/.exec(location.hash); if (auto && i === 0) auto[1].split('').forEach(tap);      // test switch: #/who?w=wgf-6&tap=AB
      window.scrollTo(0, 0);
    }
    draw();
  }

  // ---------- what's the limit? (2026-12-09): name the speed limit from the road, Colleen's batch 17/18 pictures ----------
  // Each question: [picture, situation, choices, right choice, rule, lesson [unit, screen], picture after answering]
  var MPH = ['15 mph', '20 mph', '30 mph', '55 mph', '65 mph', '70 mph'], SP = ['speed-passing-lanes', 0], SV = 'anim/view/speed/';
  var LIMITS = [
    [SV + 'quiz-70-interstate', 'An interstate. No speed limit sign is posted.', MPH, 5, 'Interstates and tollways: 70 mph.', SP, 'img/speed-70-interstate'],
    [SV + 'quiz-65-divided-four-lane-highway', 'A divided four-lane highway, outside a city or town. No speed limit sign is posted.', MPH, 4, 'Highways with four lanes: 65 mph.', SP, 'img/speed-65-divided-four-lane-highway'],
    [SV + 'quiz-55-rural-road', 'A two-lane road in the country. No speed limit sign is posted.', MPH, 3, 'Other highways and rural areas: 55 mph.', SP, 'img/speed-55-rural-road'],
    [SV + 'quiz-30-city-town', 'A street in town. No speed limit sign is posted.', MPH, 2, 'City and town areas: 30 mph.', SP, 'img/speed-30-city-town'],
    [SV + 'quiz-15-alley', 'An alley. No speed limit sign is posted.', MPH, 0, 'Alleys: 15 mph.', SP, 'img/speed-15-alley'],
    [SV + 'quiz-20-school-zone', 'A school zone in town on a school day at 8 a.m. Children are present and the school zone signs are posted.', MPH, 1, 'School zones: 20 mph on school days, 6:30 a.m. to 4 p.m., when children are present and signs are posted.', SP, 'img/speed-20-school-zone'],
    ['img/speed-20-school-zone', 'The same school zone in town, but it is 6 p.m. on a school day. The sign has no special hours and no flashing light.', MPH, 2, 'Illinois law sets the school day for the 20 mph limit as 6:30 a.m. to 4 p.m., when children are present. At 6 p.m., the normal limit for the road applies: city and town areas, 30 mph. Still watch for children. (The handbook says hours may vary, which doesn’t match the law: always obey posted hours and flashing lights.)', SP]];
  var LIMITS2 = [
    [SV + 'adv-town-posted-25', 'A street in town. The usual town limit is 30 mph, but this sign says 25.', ['20 mph', '25 mph', '30 mph', '35 mph'], 1, 'A posted sign wins. Towns may post different limits.', SP],
    [SV + 'adv-rural-posted-45', 'A road in the country. The usual rural limit is 55 mph, but this sign says 45.', ['45 mph', '55 mph', '65 mph'], 0, 'A posted sign wins over the usual limit.', SP],
    [SV + 'adv-school-zone-children-present', 'It is 8 a.m. on a school day. Children are present and the school speed sign is posted.', ['20 mph', '25 mph', '30 mph'], 0, 'All the school zone conditions are met: 20 mph.', ['special-stops', 3]],
    [SV + 'adv-school-zone-no-children', 'It is 1 p.m. on a school day, but no children are anywhere near the road, and no light is flashing. The road’s normal limit is 30 mph.', ['20 mph', '30 mph'], 1, 'The 20 mph school limit applies on school days when children are present close enough to the road to be at risk. With none around, the normal 30 mph applies, but keep watching for children.', ['special-stops', 3]],
    [SV + 'adv-work-zone-no-workers-45', 'A work zone posted at 45 mph. No workers are there right now.', ['45 mph', '55 mph', '65 mph', '70 mph'], 0, 'Obey the work zone speed limit 24 hours a day, 7 days a week, even if no workers are there.', ['special-stops', 0]],
    [SV + 'adv-rural-fog-posted-55', 'Thick fog. The sign says 55 mph. How fast should you go?', ['55 mph: that’s the limit', 'Slower than 55: slow enough to see and stop in time'], 1, 'A speed limit is the most you may drive in good conditions. In fog, slow down and leave more space.', ['safe-driving', 2]]];
  function limitGame() {
    var lv2 = /[?&]lv=2/.test(location.hash), deck = shuffle(lv2 ? LIMITS2 : LIMITS), i = 0, right = 0;
    function page(r) { var s = ((U[r[0]] || { screens: [] }).screens || [])[r[1]] || {}; return s.page ? '<div class="src">📖 Rules of the Road, page ' + esc(s.page) + ' · <a href="#/u/' + r[0] + '/' + r[1] + '">' + esc(s.title) + '</a></div>' : ''; }
    function draw(pick) {
      if (i >= deck.length) { if (right === deck.length) did('limit:' + (lv2 ? 2 : 1)); main.innerHTML = '<div class="card"><h2>🎯 ' + (lv2 ? 'Level 2: ' : '') + right + ' of ' + deck.length + '</h2><p>' + (right === deck.length ? (lv2 ? '🎉 You can read the road AND the signs!' : '🎉 You know every Illinois speed limit!') : 'Play again until you get them all. The order changes every time.') + '</p><div class="row">' +
        (lv2 ? '<a class="btn main" href="#/limit?lv=2&' + now() + '">Play again</a><a class="btn" href="#/limit?' + now() + '">Level 1</a>' : '<a class="btn main" href="#/limit?lv=2&' + now() + '">Level 2: signs and conditions ➜</a><a class="btn" href="#/limit?' + now() + '">Play again</a>') +
        '<a class="btn" href="#/u/speed-passing-lanes/0">📖 Speed lesson</a><a class="btn" href="#/">🏠 Course</a></div></div>'; return; }
      var L = deck[i], done = pick != null, src = (done && L[6] ? L[6] : L[0]);
      main.innerHTML = '<div class="card"><div class="top"><span>🎯 What’s the limit?' + (lv2 ? ' Level 2' : '') + ' · ' + (i + 1) + ' of ' + deck.length + '</span>' + spk('lq') + '</div>' +
        '<div class="vis pic"><img src="' + src + '.jpg" alt="' + esc(L[1]) + '"></div>' +
        '<div id="lq"><p><b>' + esc(L[1]) + '</b></p><div class="q">' + (L[2] === MPH ? 'What is the speed limit?' : 'What do you do?') + '</div></div>' +
        '<div class="row" style="flex-wrap:wrap">' + L[2].map(function (c, k) { var cl = !done ? '' : k === L[3] ? ' right' : k === pick ? ' wrong' : ''; return '<button class="opt' + cl + '" data-k="' + k + '" style="width:auto;flex:1 1 ' + (c.length > 8 ? '220px' : '90px') + ';justify-content:center;font-weight:800"' + (done ? ' disabled' : '') + '>' + esc(c) + '</button>'; }).join('') + '</div>' +
        (done ? '<div class="fb ' + (pick === L[3] ? 'ok' : 'no') + '"><b>' + (pick === L[3] ? '✅ Right!' : '❌ The answer is ' + esc(L[2][L[3]]) + '.') + '</b><div>' + esc(L[4]) + (L[5] === SP && !lv2 ? ' Towns may post different limits: a posted sign always wins.' : '') + '</div>' + page(L[5]) + '</div><div class="row"><span class="grow"></span><button class="btn main" id="lnx">' + (i + 1 < deck.length ? 'Next ➜' : 'See my score') + '</button></div>' : '') + '</div>';
      main.querySelectorAll('.opt').forEach(function (b) { b.onclick = function () { var k = +b.getAttribute('data-k'); if (k === L[3]) right++; draw(k); }; });
      var nx = document.getElementById('lnx'); if (nx) nx.onclick = function () { i++; draw(); };
    }
    draw();
  }

  // ---------- read the road (2026-12-10): what may the blue car do? Colleen's batch 19 overhead diagrams ----------
  // [diagram, situation, question, choices, right choice, rule, lesson [unit, screen], labeled picture shown after answering]
  var ROAD = [
    [
    "01-broken-yellow",
    "A two-way road. The center line is one broken yellow line.",
    "May you pass the car ahead of you?",
    [
    "Yes, if it is safe and the way is clear",
    "No, never"
    ],
    0,
    "Broken yellow: passing is allowed. Only pass when it is safe.",
    [
    "signals-markings",
    8
    ],
    "learn-01-broken-yellow"
    ],
    [
    "02-double-solid-yellow",
    "A two-way road with two solid yellow lines in the center.",
    "What may you do?",
    [
    "Pass, if the way is clear",
    "No passing, but you may cross to turn left into a driveway, alley or street",
    "Never cross these lines for any reason"
    ],
    1,
    "Double solid yellow: no passing. You may cross only to turn left into or out of an alley, driveway, private road, or street.",
    [
    "signals-markings",
    8
    ],
    "learn-02-double-solid-yellow"
    ],
    [
    "03-broken-yellow-nearest",
    "A solid and a broken yellow line. The BROKEN line is on your side.",
    "May you pass the car ahead of you?",
    [
    "Yes, if it is safe",
    "No"
    ],
    0,
    "Solid and broken yellow together: you may pass only if the broken line is on your side.",
    [
    "signals-markings",
    8
    ],
    "learn-03-broken-yellow-nearest"
    ],
    [
    "04-solid-yellow-nearest",
    "A solid and a broken yellow line. The SOLID line is on your side.",
    "May you pass the car ahead of you?",
    [
    "Yes, if it is safe",
    "No"
    ],
    1,
    "Solid yellow on your side: no passing.",
    [
    "signals-markings",
    8
    ],
    "learn-04-solid-yellow-nearest"
    ],
    [
    "05-broken-white",
    "Both lanes go the same way. A broken white line is between them.",
    "May you move into the other lane?",
    [
    "Yes, when it is safe (check, signal, then move)",
    "No, never"
    ],
    0,
    "Broken white: you may cross to change lanes or turn.",
    [
    "signals-markings",
    7
    ],
    "learn-05-broken-white"
    ],
    [
    "06-solid-white",
    "Both lanes go the same way. A solid white line is between them.",
    "What does the solid white line mean?",
    [
    "Crossing is discouraged: use special care",
    "Cross it any time you like",
    "The other lane goes the opposite way"
    ],
    0,
    "Solid white: crossing is discouraged; use special care.",
    [
    "signals-markings",
    7
    ],
    null
    ],
    [
    "07-double-solid-white",
    "Both lanes go the same way. Two solid white lines are between them.",
    "May you cross the lines?",
    [
    "No, do not cross",
    "Yes, with special care",
    "Only to pass a slow car"
    ],
    0,
    "Double solid white: do not cross.",
    [
    "signals-markings",
    7
    ],
    "learn-07-double-solid-white"
    ],
    [
    "08-center-left-turn-lane",
    "A center lane with yellow lines and white turn arrows.",
    "What is the center lane for?",
    [
    "Only turning left (or a legal U-turn)",
    "Passing slow cars",
    "Driving straight when traffic is heavy"
    ],
    0,
    "Two-way left turn lane: use it only to turn left (or make a legal U-turn).",
    [
    "signals-markings",
    9
    ],
    null
    ],
    [
    "09-stop-line",
    "A stop sign with a white stop line.",
    "Where do you stop?",
    [
    "Before any part of your car crosses the stop line",
    "With your front wheels on the stop line",
    "In the crosswalk, so you can see"
    ],
    0,
    "White stop line: stop before any part of your car crosses it.",
    [
    "signals-markings",
    9
    ],
    "learn-09-stop-line"
    ],
    [
    "10-edge-lines",
    "You are on one side of a divided road. Look at the lines along the edges.",
    "What color is the edge line on your LEFT?",
    [
    "Yellow",
    "White"
    ],
    0,
    "A solid white edge line marks the right edge of the road. A solid yellow edge line marks the left edge of a divided road.",
    [
    "signals-markings",
    8
    ],
    null
    ],
    [
    "11-bike-lanes",
    "The lanes at the edges are bike lanes. No bikes are in them right now.",
    "May you drive or park in a bike lane?",
    [
    "No, never, even when it is empty",
    "Yes, if no bikes are there"
    ],
    0,
    "Never drive, park, idle, or pick up riders in a bike lane, even if no bikes are there.",
    [
    "sharing-the-road",
    4
    ],
    "learn-11-bike-lanes"
    ],
    [
    "12-reversible-lane",
    "Lights hang over the lanes. A red X is lit over one lane.",
    "What does the red X mean?",
    [
    "Never drive in this lane",
    "This lane is about to close",
    "Use this lane to turn left"
    ],
    0,
    "Lane signals: a red X means never drive in this lane. A yellow X means it is about to close; a green arrow means you may use it.",
    [
    "signals-markings",
    6
    ],
    null
    ],
    [
    "13-painted-island",
    "White diagonal stripes are painted between the lanes ahead.",
    "What do the stripes mean?",
    [
    "They mark something fixed in the road: stay off them and drive around",
    "An extra lane you may use to pass",
    "A place to stop if your car breaks down"
    ],
    0,
    "Yellow or white diagonal stripes mark fixed obstructions. Stay off them and keep to your lane.",
    [
    "signals-markings",
    9
    ],
    null
    ],
    [
    "15-crosswalk",
    "Someone is walking in the crosswalk ahead of you.",
    "What do you do?",
    [
    "Stop and let them cross: they have the right-of-way",
    "Go first if you can get through quickly",
    "Honk so they hurry"
    ],
    0,
    "Crosswalk: people walking in it have the right-of-way.",
    [
    "signals-markings",
    9
    ],
    null
    ]
    ];
  function roadGame() {
    var deck = shuffle(ROAD).map(function (q) { var ord = shuffle(q[3].map(function (c, k) { return k; })); q = q.slice(); q[4] = ord.indexOf(q[4]); q[3] = ord.map(function (k) { return q[3][k]; }); return q; }), i = 0, right = 0;      // answer order changes every time
    function page(r) { var s = ((U[r[0]] || { screens: [] }).screens || [])[r[1]] || {}; return s.page ? '<div class="src">📖 Rules of the Road, page ' + esc(s.page) + ' · <a href="#/u/' + r[0] + '/' + r[1] + '">' + esc(s.title) + '</a></div>' : ''; }
    function draw(pick) {
      if (i >= deck.length) { if (right === deck.length) did('road:perfect'); main.innerHTML = '<div class="card"><h2>🛣️ ' + right + ' of ' + deck.length + '</h2><p>' + (right === deck.length ? '🎉 You can read every line on the road!' : 'Play again until you get them all. The order changes every time.') + '</p><div class="row"><a class="btn main" href="#/road?' + now() + '">Play again</a><a class="btn" href="#/u/signals-markings/7">📖 Road markings lesson</a><a class="btn" href="#/">🏠 Course</a></div></div>'; return; }
      var L = deck[i], done = pick != null, pic = done && L[7] ? 'anim/markings/' + L[7] + '.jpg' : 'anim/markings/' + L[0] + '.png';
      main.innerHTML = '<div class="card"><div class="top"><span>🛣️ Read the Road · ' + (i + 1) + ' of ' + deck.length + '</span>' + spk('rq') + '</div>' +
        '<div class="vis pic"><img src="' + pic + '" alt="' + esc(L[1]) + '" style="max-width:' + (done && L[7] ? '560' : '380') + 'px;width:100%;border-radius:12px"></div>' +
        '<div id="rq"><p class="small mute" style="margin:0">🔵 You are the blue car, driving toward the top.</p><p><b>' + esc(L[1]) + '</b></p><div class="q">' + esc(L[2]) + '</div></div>' +
        L[3].map(function (c, k) { var cl = !done ? '' : k === L[4] ? ' right' : k === pick ? ' wrong' : ''; return '<button class="opt' + cl + '" data-k="' + k + '"' + (done ? ' disabled' : '') + '><span class="l">' + 'ABC'[k] + '</span><span>' + esc(c) + '</span></button>'; }).join('') +
        (done ? '<div class="fb ' + (pick === L[4] ? 'ok' : 'no') + '"><b>' + (pick === L[4] ? '✅ Right!' : '❌ The answer is: ' + esc(L[3][L[4]])) + '</b><div>' + esc(L[5]) + '</div>' + page(L[6]) + '</div><div class="row"><span class="grow"></span><button class="btn main" id="rnx">' + (i + 1 < deck.length ? 'Next ➜' : 'See my score') + '</button></div>' : '') + '</div>';
      main.querySelectorAll('.opt').forEach(function (b) { b.onclick = function () { var k = +b.getAttribute('data-k'); if (k === L[4]) right++; draw(k); }; });
      var nx = document.getElementById('rnx'); if (nx) nx.onclick = function () { i++; draw(); };
    }
    draw();
  }

  // ---------- teen driver rules, practice log, what to bring ----------
  function teen() {
    var t = (D.extras || {}).teenRules || [];
    main.innerHTML = '<div class="card"><div class="top"><h2 style="margin:0">🧑‍🎓 Teen driver rules</h2>' + spk('tr') + '</div><p class="small mute">Illinois uses <b>graduated licensing</b>: you earn more freedom step by step. These are the rules from the handbook.</p><div id="tr">' +
      (t.length ? t.map(function (r) { return '<div style="border-top:1px solid var(--line);padding:10px 0"><b>' + esc(r.rule) + '</b>' + (r.detail ? '<div>' + esc(r.detail) + '</div>' : '') + (r.page ? '<div class="src">📖 page ' + esc(r.page) + '</div>' : '') + '</div>'; }).join('') : '<p>Coming soon.</p>') +
      '</div><div class="row" style="margin-top:12px"><a class="btn main" href="#/u/teen-drivers/0">📖 Teen drivers lesson</a><a class="btn" href="#/log">🗒️ Practice log</a><a class="btn" href="#/">🏠 Course</a></div></div>';
  }
  function logPage() {
    var pl = (D.extras || {}).practiceLog || {}, goal = +pl.totalHours || 50, nightGoal = +pl.nightHours || 10;
    var tot = S.log.reduce(function (a, e) { return a + (+e.min || 0); }, 0) / 60, night = S.log.filter(function (e) { return e.night; }).reduce(function (a, e) { return a + (+e.min || 0); }, 0) / 60;
    var f1 = function (n) { return (Math.round(n * 10) / 10).toString(); };
    main.innerHTML = '<div class="card"><h2>🗒️ Practice driving log</h2><p class="small mute" style="margin-top:0">' + (pl.totalHours ? 'You need <b>' + goal + ' hours</b> of practice with a supervising adult, and <b>' + nightGoal + '</b> of them at night (Rules of the Road, page ' + esc(pl.page || '') + ').' : '') +
      (pl.otherRequirements && pl.otherRequirements.length ? ' ' + pl.otherRequirements.map(esc).join(' ') : '') + ' Your parent or guardian has to certify your hours, so print this for them.</p>' +
      '<p class="small" style="margin:6px 0 10px;padding:8px 10px;border-radius:10px;background:var(--card2)">📝 This is your personal practice tracker, not the official signed log. It is saved only in this browser.</p>' +
      '<div class="row small" style="gap:16px;margin-bottom:8px"><span>☀️ Day: <b>' + f1(tot - night) + '</b> h</span><span>🌙 Night: <b>' + f1(night) + '</b> h</span><span>Σ Total: <b>' + f1(tot) + '</b> h</span><span>⏳ Hours left: <b>' + f1(Math.max(0, goal - tot)) + '</b> (night: <b>' + f1(Math.max(0, nightGoal - night)) + '</b>)</span></div>' +
      '<div class="row"><div class="grow"><b>' + f1(tot) + ' of ' + goal + ' hours</b><div class="meter"><i style="width:' + Math.min(100, tot / goal * 100) + '%"></i></div></div><div class="grow"><b>🌙 ' + f1(night) + ' of ' + nightGoal + ' night hours</b><div class="meter"><i style="width:' + Math.min(100, night / nightGoal * 100) + '%"></i></div></div></div>' +
      '<div class="row noprint" style="margin-top:14px"><input type="date" class="in" id="ld" value="' + today() + '" max="' + today() + '"><input type="number" class="in" id="lm" min="5" max="600" step="5" placeholder="Minutes" style="width:110px"><label class="row small" style="gap:4px"><input type="checkbox" id="ln"> 🌙 Night</label><input type="text" class="in grow" id="lw" maxlength="60" placeholder="What you practiced (parking, highway, rain…)"><input type="text" class="in" id="ls" maxlength="30" placeholder="Adult’s first name" style="width:160px"><button class="btn main" id="ladd">Add drive</button></div>' +
      '<table class="log" style="margin-top:12px"><thead><tr><th>Date</th><th>Time</th><th>Night</th><th>What you practiced</th><th>Supervising adult</th><th class="noprint"></th></tr></thead><tbody>' +
      S.log.map(function (e, k) { return '<tr><td>' + esc(e.d) + '</td><td>' + esc(e.min) + ' min</td><td>' + (e.night ? '🌙' : '') + '</td><td>' + esc(e.what) + '</td><td>' + esc(e.who) + '</td><td class="noprint"><button class="btn quiet sm" data-del="' + k + '" aria-label="Delete this drive">✕</button></td></tr>'; }).reverse().join('') + '</tbody></table>' +
      '<p style="margin-top:24px">Parent or guardian signature: ________________________________ Date: ____________</p>' +
      '<div class="row noprint"><button class="btn" onclick="window.print()">🖨️ Print the log</button><a class="btn" href="#/">🏠 Course</a></div></div>';
    document.getElementById('ladd').onclick = function () {
      var m = Math.round(+document.getElementById('lm').value); if (!(m > 0)) return alert('How many minutes did you drive?');
      S.log.push({ d: document.getElementById('ld').value, min: m, night: document.getElementById('ln').checked, what: document.getElementById('lw').value.trim(), who: document.getElementById('ls').value.trim() });
      S.log.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); save(); logPage(); toast('Drive added.');
    };
    main.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { if (confirm('Delete this drive?')) { S.log.splice(+b.getAttribute('data-del'), 1); save(); logPage(); } }; });
  }
  function bring() {
    var b = (D.extras || {}).bring || [], k = 'bring-checks', ck = {}; try { ck = JSON.parse(localStorage.getItem(KEY + '-bring') || '{}'); } catch (e) {}
    // 2026-12-10: checks are saved by item, not by position, so adding an item never moves anyone's checks (old saves are moved over once)
    if (Object.keys(ck).some(function (x) { return /^\d+$/.test(x); })) { var old = b.filter(function (x) { return !x.source; }), nk = {}; Object.keys(ck).forEach(function (x) { if (/^\d+$/.test(x)) { if (old[+x]) nk[old[+x].item] = ck[x]; } else nk[x] = ck[x]; }); ck = nk; localStorage.setItem(KEY + '-bring', JSON.stringify(ck)); }
    main.innerHTML = '<div class="card"><h2>🎒 What to bring</h2><p class="small mute" style="margin-top:0">From the handbook, plus one official Secretary of State requirement (labeled). Check your Secretary of State facility’s website before you go, in case anything has changed.</p>' +
      (b.length ? b.map(function (x, i) { return '<label style="display:flex;gap:10px;border-top:1px solid var(--line);padding:10px 0;cursor:pointer"><input type="checkbox" data-i="' + i + '" style="width:22px;height:22px"' + (ck[x.item] ? ' checked' : '') + '><span><b>' + esc(x.item) + '</b>' + (x.detail ? '<br><span class="small">' + esc(x.detail) + '</span>' : '') + (x.source ? srcBox(x) : '') + (x.page ? '<br><span class="src">📖 page ' + esc(x.page) + '</span>' : '') + '</span></label>'; }).join('') : '<p>Coming soon.</p>') +
      (window.PERMIT_BCLINKS || '') + '<div class="row" style="margin-top:12px"><button class="btn noprint" onclick="window.print()">🖨️ Print</button><a class="btn" href="#/">🏠 Course</a></div></div>';
    main.querySelectorAll('[data-i]').forEach(function (c) { c.onchange = function () { ck[b[+c.getAttribute('data-i')].item] = c.checked; localStorage.setItem(KEY + '-bring', JSON.stringify(ck)); }; });
    void k;
  }

  // ---------- certificate ----------
  function ready() {
    var r = readiness();
    if (!r.ready) {
      main.innerHTML = '<div class="card"><h2>🏅 Your “I’m ready” certificate</h2><p>It unlocks when you:</p><ul class="checks"><li>' + (r.units === r.unitsN && r.unitsN ? '✅' : '⬜') + ' Master every unit (' + r.units + ' of ' + r.unitsN + ')</li><li>' + (r.streak >= 3 ? '✅' : '⬜') + ' Pass 3 practice tests in a row (' + Math.min(r.streak, 3) + ' of 3)</li></ul><a class="btn main" href="#/">🏠 Keep going</a></div>';
      return;
    }
    var best = S.tests.slice(-3).map(function (t) { return t.r; });
    main.innerHTML = '<div class="card noprint"><div class="row"><input type="text" class="in grow" id="nm" maxlength="40" placeholder="Your name for the certificate" value="' + esc(S.name) + '"><button class="btn main" onclick="window.print()">🖨️ Print</button><a class="btn" href="#/">🏠 Course</a></div></div>' +
      '<div class="cert"><div style="font-size:40px">🏅</div><h2>Ready for the Road</h2><div>This certifies that</div><div class="nm" id="cn">' + esc(S.name || ' ') + '</div>' +
      '<div>mastered all ' + r.unitsN + ' units of the <i>Illinois Rules of the Road</i> course<br>and passed 3 practice tests in a row (' + best.join(', ') + ' out of 35).</div><div style="margin-top:18px;font-size:14px">' + new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + ' · asl.cool</div>' +
      '<div style="margin-top:10px;font-size:12px;color:#666">Unofficial study award. This is not a permit, a license, or a government document, and it does not mean you are qualified to drive. The official test is given by the Illinois Secretary of State.</div></div>';
    document.getElementById('nm').oninput = function () { S.name = this.value; save(); document.getElementById('cn').textContent = this.value || ' '; };
  }

  // ---------- podcast (shared player ../podcast/player.js; episodes in podcast.js; approved ones only, ?preview=1 shows drafts) ----------
  // speed (audit 2026-12-10): the podcast files and the class games load only when needed, so the first visit is lighter
  var LZ = {};
  function lazy(srcs, cb) { var left = srcs.length; srcs.forEach(function (src) { var L = LZ[src]; if (!L) { L = LZ[src] = { done: false, cbs: [] }; var sc = document.createElement('script'); sc.src = src; sc.onload = sc.onerror = function () { L.done = true; L.cbs.splice(0).forEach(function (f) { f(); }); }; document.head.appendChild(sc); }
    var one = function () { if (--left === 0) cb(); }; if (L.done) one(); else L.cbs.push(one); }); }
  var POD_JS = ['../podcast/player.js', 'podcast.js'];
  function podLoad(cb) { lazy(POD_JS, function () { POD = window.PERMIT_POD || POD; cb(); }); }
  setTimeout(function () { podLoad(function () { if (pods().length && /^#?\/?$/.test(location.hash)) home(); }); }, 2500);
  var POD = window.PERMIT_POD || { episodes: [] }, PREVIEW = /[?&]preview=1/.test(location.search), podNow = null;
  function pods() { return (POD.episodes || []).filter(function (e) { return (e.status === 'approved' && e.audio) || PREVIEW; }); }      // 2026-12-12 Colleen: no podcast or Read Along until she finishes editing the scripts (?preview=1 still shows drafts)
  function podLines(e) { var x = D.lang === 'es' && (D.pod_es || {})[e.unit]; return x && x.lines && x.lines.length === e.lines.length ? x : { title: e.title, summary: e.summary, lines: e.lines }; }
  function pod(uid) { return pods().filter(function (e) { return e.unit === uid; })[0]; }
  function podEp(e) { return { id: e.unit, title: 'Episode ' + e.episode + ': ' + e.title, sub: e.summary, audio: e.audio, minutes: e.minutes, draft: e.status !== 'approved', hosts: POD.hosts, lines: e.lines }; }
  function listen(uid) {
    var e = uid && pod(uid);
    if (!e) {
      main.innerHTML = '<div class="card"><h2>💬 Read Along: Permit Ready conversations</h2><p>Two hosts, Ms. Lane and Miles, talk through each unit of the course: what the rules are, why they matter, and a say-it-out-loud quiz at the end. Read along at your own speed. Audio versions are coming later.</p>' +
        '<p class="remember" style="background:var(--badbg);color:var(--badink)">🚫 Never listen while you’re the one driving, even with your permit. Listen at home, on the bus, or as a passenger.</p></div>' +
        '<div class="card"><div class="grid">' + pods().filter(function (x) { return unitOpen(x.unit); }).map(function (x) {
          var pr = window.Podcast && Podcast.progress('aslcool-permit-pod', x.unit), u = U[x.unit] || {};
          var tl = podLines(x);
          return '<div class="unit"><div class="t"><span class="ic">' + esc(u.icon || '💬') + '</span><span>' + x.episode + '. ' + esc(tl.title) + '</span></div><div class="small mute">' + esc(tl.summary || '') + '</div>' +
            '<div>' + (x.status !== 'approved' ? '<span class="chip learn">Draft</span> ' : '') + (pr && pr.done ? '<span class="chip done">✓ Listened</span>' : pr && pr.at ? '<span class="chip learn">Started</span>' : '') + (x.minutes ? ' <span class="small mute">' + x.minutes + ' min</span>' : '') + '</div>' +
            '<div class="row"><a class="btn sm main" href="#/listen/' + x.unit + '">' + (x.audio && x.status === 'approved' ? '🎧 Listen' : '💬 Read along') + '</a></div></div>';
        }).join('') + '</div></div>';
      return;
    }
    var u = U[uid] || {};
    main.innerHTML = '<div id="podbox"></div><div class="card"><div class="row"><a class="btn" href="#/listen">💬 All conversations</a><span class="grow"></span><a class="btn" href="#/u/' + uid + '/0">📖 Read the lesson</a><a class="btn main" href="#/quiz/' + uid + '">✏️ ' + esc(u.title || '') + ' quiz</a></div></div>';
    if (e.audio && e.status === 'approved' && window.Podcast) podNow = Podcast.mount(document.getElementById('podbox'), podEp(e), { key: 'aslcool-permit-pod', safety: 'drive' });
    else document.getElementById('podbox').innerHTML = readAlong(e, u);
  }
  // Read Along (Colleen's item 12, 2026-12-10): the episode as a conversation to read. Two speaker looks, short paragraphs,
  // comfortable width, the unit's pictures along the way. When audio is added later, approved episodes use the player (which keeps its transcript).
  function readAlong(e, u) {
    var es = D.lang === 'es', tl = podLines(e), H = POD.hosts || {}, pics = [];
    (u.screens || []).forEach(function (sc) { var m = /img:([a-z0-9-]+)(\.jpg)?/.exec(sc.visual || ''); if (m) pics.push({ src: 'img/' + m[1] + (m[2] || '.png'), title: sc.title, words: (sc.title || '').toLowerCase().split(/\W+/).filter(function (w) { return w.length > 4; }) }); });
    var at = {}, from = 0; pics.forEach(function (p) { for (var i = from; i < e.lines.length; i++) { var t = (e.lines[i].text || '').toLowerCase(); if (p.words.some(function (w) { return t.indexOf(w) >= 0; })) { if (!at[i]) { at[i] = p; from = i + 3; } return; } } });
    var para = function (t) { var ss = String(t || '').match(/[^.!?]+[.!?…]*["”’)]*\s*/g) || [t], out = [], cur = ''; ss.forEach(function (x) { if ((cur + x).length > 220 && cur) { out.push(cur); cur = ''; } cur += x; }); if (cur) out.push(cur); return out.map(function (p) { return '<p>' + esc(p.trim()) + '</p>'; }).join(''); };
    var h = '<div class="card ra"><div class="top"><span>💬 ' + (es ? 'Para leer: Permit Ready' : 'Read Along: Permit Ready') + '</span></div><h2>' + esc((es ? 'Episodio ' : 'Episode ') + e.episode + ': ' + tl.title) + '</h2><p class="mute">' + esc(tl.summary || '') + '</p>' +
      '<div class="ra-who">' + ['lane', 'miles'].map(function (k) { var x = H[k] || {}; return '<span class="ra-tag ' + k + '"><i>' + (k === 'lane' ? 'AL' : 'MP') + '</i> ' + esc(x.full || x.name || k) + '</span>'; }).join('') + '</div>' +
      (u.cover ? '<div class="cover"><img src="img/' + esc(u.cover) + '.jpg" alt=""></div>' : '') + '<div class="ra-talk">';
    tl.lines.forEach(function (l, i) {
      if (at[i]) h += '<figure class="ra-pic"><img src="' + at[i].src + '" alt="' + esc(at[i].title) + '" loading="lazy"><figcaption>' + esc(at[i].title) + '</figcaption></figure>';
      if (l.who === 'pause') { h += '<div class="ra-pause">⏸️ ' + esc(l.text || (es ? 'Piensa…' : 'Think…')) + '</div>'; return; }
      var k = l.who === 'miles' ? 'miles' : 'lane', x = H[k] || {};
      h += '<div class="ra-line ' + k + '"><div class="ra-av" aria-hidden="true">' + (k === 'lane' ? 'AL' : 'MP') + '</div><div class="ra-b"><b>' + esc(x.name || k) + '</b>' + para(l.text) + '</div></div>';
    });
    return h + '</div><p class="small mute">' + (es ? 'Un guion escrito con el contenido del curso. Siempre revisa las reglas en la lección y el manual.' : 'A written script based on this course’s lessons. Always check the rules in the lesson and the handbook.') + '</p></div>';
  }

  // ---------- 2026-12-11 shared study tools (kit/present.js, kit/printtest.js); the Arcade here is solo.js ----------
  var KIT_ES = {      // 2026-12-11 Colleen: the kit tools in Spanish when the course is in Spanish (plain Spanish for teens)
    present: { title: 'Presentar las tarjetas', none: 'Todavía no hay tarjetas aquí.', ret: 'Volver a', prev: '‹ Atrás', prevL: 'Tarjeta anterior', flip: 'Voltear ↻', next: 'Siguiente ›', nextL: 'Tarjeta siguiente', shuffle: '🔀 Mezclar',
      first: 'Mostrar primero el {side}', read: '🔊 Leer en voz alta', readL: 'Leer en voz alta', full: '⛶ Pantalla completa', move: 'moverse', flipK: 'voltear', fullK: 'pantalla completa', space: 'Espacio', card: 'Tarjeta {n} de {t}',
      hint: 'Haz clic o presiona Espacio para voltearla', hintBack: 'Haz clic o presiona Espacio para voltearla otra vez', aria: '{side}: {text}. Tarjeta {n} de {t}. Presiona para voltearla.', front: 'Frente', back: 'Reverso' },
    print: { head: '🖨️ Imprimir un examen de práctica', none: 'Todavía no hay preguntas para imprimir aquí', noneT: ' (o tu maestro todavía no las abrió)', ret: 'Volver a', intro: 'Elige qué poner en el examen. Cada vez salen <b>preguntas nuevas</b>, con las respuestas en una hoja aparte al final.',
      which: '¿Qué {ws}?', all: 'Elegir todas', clear: 'Borrar', nq: '{n} preguntas', howMany: '¿Cuántas preguntas?', keyH: 'Respuestas', keyOn: 'Poner las respuestas en una hoja aparte', whyOn: 'Explicar cada respuesta', make: 'Hacer el examen',
      fewer: 'Estas {ws} tienen {t} preguntas, así que el examen tendrá {t}.', from: '{n} preguntas de {t} en total.', pickOne: 'Elige al menos una {w}.', every: 'Todas las {ws}', name: 'Nombre:', date: 'Fecha:', score: 'Puntos:',
      inst: '{n} preguntas. Rellena el círculo junto a la mejor respuesta.', keyLast: ' Las respuestas están en la última hoja.', keyLasts: ' Las respuestas están en las últimas hojas.', keyTitle: 'Respuestas: {title}',
      ready: 'Tus {n} preguntas están listas. Revísalas abajo y luego imprime. Para guardarlo como PDF, elige <b>Guardar como PDF</b> en la ventana de impresión.', print: '🖨️ Imprimir', fresh: '🔀 Preguntas nuevas', edit: 'Cambiar lo que elegiste' }
  };
  function kitTool(which) {
    var es = D.lang === 'es', back = ['#/', es ? 'Curso' : 'Course'];
    if (which === 'present') return KPRES.mount(main, { title: es ? 'Palabras de manejo' : 'Driving words', back: back, readAloud: true, labels: es ? ['Palabra', 'Significado'] : ['Word', 'Meaning'], lang: es ? 'es-US' : 'en-US', strings: es ? KIT_ES.present : null,
      cards: GL.map(function (g) { return [esc((es ? g.es : g.en)[0]), esc(es ? g.def_es : g.def) + (g.ex ? '<br><br><i>' + (es ? 'Ejemplo: ' : 'Example: ') + esc(es ? g.ex_es : g.ex) + '</i>' : '')]; }) });
    KPRINT.mount(main, { title: es ? 'Examen de práctica del permiso de Illinois' : 'Illinois permit practice test', back: back, count: 35, counts: [10, 20, 35, 50], strings: es ? KIT_ES.print : null, unitWord: es ? 'Unidad' : 'Unit', unitWords: es ? 'Unidades' : 'Units',
      units: D.units.filter(function (u) { return unitOpen(u.id); }).map(function (u) { return { id: u.id, name: u.icon + ' ' + u.title,
        items: D.bank.filter(function (q) { return q.unit === u.id && qOpen(q.id); }).map(function (q) { return { q: esc(q.q), c: q.choices.map(esc), a: q.answer, why: esc(q.why || '') + (q.page ? ' (' + (es ? 'pág. ' : 'page ') + esc(q.page) + ')' : ''), pic: q.sign ? signHtml(q.sign) : '', keep: q.choices.length === 2 && /^(true|verdadero)$/i.test(q.choices[0]) }; }) }; }) });
  }
  // ---------- router ----------
  function route() {
    var h = location.hash.replace(/\?.*$/, ''), m;
    if (podNow) { podNow.stop(); podNow = null; }
    if (h !== '#/final') window.CHAL.on = false;
    document.getElementById('homeBtn').style.visibility = (h === '' || h === '#/' || h === '#') ? 'hidden' : 'visible';
    if ((m = /^#\/go(?:\/(.*))?$/.exec(h))) { home((m[1] || '').split('/')); window.scrollTo(0, 0); return; }      // 2026-12-12 home chooser steps
    if (h === '#/all') { homeAll(); window.scrollTo(0, 0); return; }
    if ((m = /^#\/u\/([\w-]+)\/(\d+)$/.exec(h))) return lesson(m[1], +m[2]);
    if ((m = /^#\/u\/([\w-]+)(?:\/([a-z]+))?\/?$/.exec(h))) { unitHub(m[1], m[2] || ''); var uh = h, hadPod = !!pod(m[1]); if (!hadPod) podLoad(function () { if (location.hash.replace(/\?.*$/, '') === uh && pod(m[1])) unitHub(m[1], m[2] || ''); }); return; }      // 2026-12-11 unit hub (kit/hub.js)
    if ((m = /^#\/listen(?:\/([\w-]+))?/.exec(h))) return podLoad(function () { if (location.hash.replace(/\?.*$/, '') === h) listen(m[1]); });
    if ((m = /^#\/quiz\/([\w-]+)/.exec(h))) return quiz(m[1]);
    if ((m = /^#\/fix\/([\w-]+)/.exec(h))) return U[m[1]] ? fixUnit(m[1]) : home();
    if ((m = /^#\/sheet(?:\/([\w-]+))?$/.exec(h))) return sheets(m[1]);
    if ((h === '#/present' && window.KPRES) || (h === '#/printtest' && window.KPRINT)) { kitTool(h.slice(2)); window.scrollTo(0, 0); return; }
    var pages = { '#/words': wordList, '#/test': test, '#/review': review, '#/missed': missed, '#/daily': daily, '#/numbers': numbers, '#/shapes': shapes, '#/who': who, '#/limit': limitGame, '#/road': roadGame, '#/range': function () { if (window.RANGE) window.RANGE.play(main); else home(); }, '#/mirror': function () { if (window.MIRROR) window.MIRROR.play(main); else home(); }, '#/wheel': function () { if (window.WHEEL) window.WHEEL.play(main); else home(); }, '#/signs': signLib, '#/teen': teen, '#/log': logPage, '#/bring': bring, '#/ready': ready, '#/badges': badgesPage, '#/games': gamesPage, '#/search': function () { lookup(decodeURIComponent((location.hash.split('?')[1] || '').replace(/\+/g, ' '))); }, '#/install': function () { installPage(); }, '#/class': function () { lazy(['class.js'], function () { if (location.hash.indexOf('#/class') === 0) window.CLASSGAMES ? window.CLASSGAMES.host(main) : home(); }); }, '#/join': function () { lazy(['class.js'], function () { if (location.hash.indexOf('#/join') === 0) window.CLASSGAMES ? window.CLASSGAMES.join(main) : home(); }); }, '#/drag': function () { window.SOLO ? window.SOLO.drag(main) : home(); }, '#/cones': function () { window.SOLO ? window.SOLO.cones(main) : home(); }, '#/mistake': function () { window.DRILLS3 ? window.DRILLS3.mistake(main) : home(); }, '#/reverse': function () { window.DRILLS3 ? window.DRILLS3.reverse(main) : home(); }, '#/turns': function () { window.DRILLS3 ? window.DRILLS3.turns(main) : home(); }, '#/control': function () { window.DRILLS3 ? window.DRILLS3.control(main) : home(); }, '#/size': function () { window.DRILLS3 ? window.DRILLS3.size(main) : home(); }, '#/sos': function () { window.DRILLS3 ? window.DRILLS3.sos(main) : home(); }, '#/safe55': function () { window.DRILLS3 ? window.DRILLS3.safe55(main) : home(); }, '#/ahead': function () { window.DRILLS3 ? window.DRILLS3.ahead(main) : home(); }, '#/cam': function () { window.DRILLS3 ? window.DRILLS3.cam(main) : home(); }, '#/drive': function () { lazy(['park.js'], function () { if (location.hash.indexOf('#/drive') === 0) window.PARK ? window.PARK.play(main) : home(); }); }, '#/moves': function () { window.DRILLS3 ? window.DRILLS3.moves(main) : home(); }, '#/parallel': function () { window.DRILLS3 ? window.DRILLS3.parallel(main) : home(); }, '#/detective': function () { window.DRILLS3 ? window.DRILLS3.detective(main) : home(); }, '#/pulled': function () { window.DRILLS3 ? window.DRILLS3.pulled(main) : home(); }, '#/match': signMatch, '#/spot': signSpot, '#/progress': progressPage, '#/tonight': function () { window.DRILLS3 ? window.DRILLS3.tonight(main) : home(); }, '#/final': finalGame, '#/visit': function () { window.DRILLS3 ? window.DRILLS3.visit(main) : home(); }, '#/buy': function () { window.DRILLS3 ? window.DRILLS3.buy(main) : home(); }, '#/hazard': function () { window.DRILLS ? window.DRILLS.hunt(main) : home(); }, '#/follow': function () { window.DRILLS ? window.DRILLS.follow(main) : home(); }, '#/hand': function () { window.DRILLS ? window.DRILLS.hand(main) : home(); }, '#/park': function () { window.DRILLS2 ? window.DRILLS2.park(main) : home(); }, '#/round': function () { window.DRILLS2 ? window.DRILLS2.round(main) : home(); }, '#/crash': function () { window.DRILLS2 ? window.DRILLS2.crash(main) : home(); }, '#/night': function () { window.DRILLS2 ? window.DRILLS2.night(main) : home(); }, '#/bus': function () { window.DRILLS3 ? window.DRILLS3.bus(main) : home(); }, '#/truck': function () { window.DRILLS3 ? window.DRILLS3.truck(main) : home(); }, '#/next': function () { window.DRILLS3 ? window.DRILLS3.next(main) : home(); }, '#/car': function () { window.DRILLS3 ? window.DRILLS3.car(main) : home(); } };
    (pages[h] || home)(); window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  // ---------- install as an app (2026-12-09) ----------
  var instEvt = null, standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); instEvt = e; if (/^#?\/?$/.test(location.hash)) home(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
  function installPage() {
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    main.innerHTML = '<div class="card"><h2>📲 Put it on your home screen</h2>' + (standalone ? '<p>✅ You’re already using it as an app.</p>' :
      (instEvt ? '<p>Tap the button, then <b>Install</b>.</p><button class="btn main" id="instb">📲 Install Illinois Permit Practice</button>' :
       ios ? '<ol><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (the square with an arrow up).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>' :
       '<ol><li>In <b>Chrome</b> (on a Chromebook, computer or Android phone), open the <b>⋮</b> menu at the top right.</li><li>Choose <b>Cast, save, and share</b> › <b>Install page as app</b> (or <b>Add to Home screen</b> on a phone).</li></ol>')) +
      '<p class="small mute">Once it’s installed and you’ve opened it on Wi-Fi, the lessons and games work without internet too (pictures you’ve already seen are saved). Your progress stays on this device, just like now.</p><div class="row"><a class="btn" href="#/">🏠 Course</a></div></div>';
    var b = main.querySelector('#instb'); if (b) b.onclick = function () { instEvt.prompt(); instEvt.userChoice.then(function () { instEvt = null; installPage(); }); };
  }
  window.WHO_KIT = { scene: scene, paths: whoPaths };      // class games (class.js): Rush Hour draws and drives these intersections
  window.PERMIT_KIT = { qHtml: qHtml, mark: mark, reviewPool: reviewPool, Q: Q, qOpen: qOpen, S: S, save: save, toast: toast, did: did };      // solo.js: Drag Strip, Mystery Cones, the Garage
  window.permitBadges(); route();
  window.permitTest = { S: S, badges: BADGES, did: did, D: D, readiness: readiness, mark: mark, reviewPool: reviewPool, scene: scene };
})();
