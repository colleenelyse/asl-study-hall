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
    var u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.rate = 0.95;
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

  /* ---------- home ---------- */
  function home() {
    var tiles = GR.skills.map(function (s) {
      var bs = s.acts.map(function (a) { return best(s.id + ':' + a.id); }).filter(function (v) { return v !== undefined; });
      return '<a class="utile" style="--uc:' + s.color + '" href="#s/' + s.id + '"><div class="uicon"><span class="un">' + s.num + '</span><img src="img/s' + s.num + '.svg" alt=""></div>' +
        '<h3>Skill ' + s.num + ': ' + esc(s.name) + '</h3><div class="ut">' + esc(s.blurb) + '</div>' +
        '<div class="best">' + bs.length + ' of ' + s.acts.length + ' practiced' + (best('mix:' + s.id) !== undefined ? ' · mixed best ' + best('mix:' + s.id) + '%' : '') + '</div></a>';
    }).join('');
    page(null,
      '<div class="card hero"><h2>English 3 Grammar Practice</h2><p class="lead">Skills 5–8: transitions, pronouns, sentence structure, appositives and dashes. Read the notes for a skill, then practice. Every wrong answer tells you why. Tap 🔊 to hear anything read aloud.</p>' +
      '<a class="review" href="#mix"><img class="rimg" src="img/test.svg" alt=""><span><b>Skills 5–8 Test Practice</b>20 mixed questions from all four skills' + (best('mix:all') !== undefined ? ' · best ' + best('mix:all') + '%' : '') + '</span></a></div>' +
      trickCard() + '<div class="utiles">' + tiles + '</div>' +
      '<a class="review r4" href="#pos"><span class="big">' + ico('pos-noun', 'rvimg') + '</span><span><b>Parts of speech refresher</b>Noun, verb, adjective, adverb, pronoun, preposition, conjunction, interjection + a quick quiz</span></a>' +
      '<a class="review r3" href="#traps"><span class="big">' + ico('pg-traps', 'rvimg') + '</span><span><b>Grammar Traps</b>The ' + TRAPS.length + ' most common mistakes, by name, with practice for each</span></a>');
  }

  function trickCard() {
    var tk = trickiest(3); if (!tk.length) return '';
    return '<div class="card trick"><h3 class="ch">' + ico('pg-trick', 'h2img') + 'Your trickiest rules</h3><p class="small" style="margin:0 0 6px">The traps you’ve fallen into most. Practice one until it stops getting you.</p>' + tk.map(function (id) { return trapRow(id, true); }).join('') + '</div>';
  }
  /* ---------- skill page ---------- */
  function skillPage(id) {
    var s = skill(id); if (!s) return home();
    var notes = s.notes.map(function (sec, i) {
      var txt = sec[0] + '. ' + sec[1].map(plain).join(' ');
      return '<details class="nsec"' + (i === 0 ? ' open' : '') + '><summary>' + esc(sec[0]) + '</summary><div class="nbody">' + sayBtn(txt, 'Read this part') + '<ul>' + sec[1].map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div></details>';
    }).join('');
    var acts = s.acts.map(function (a) {
      var b = best(s.id + ':' + a.id);
      return '<a class="act" href="#a/' + s.id + '/' + a.id + '"><span class="ai">' + (a.img ? ico(a.img, 'aiimg') : a.icon) + '</span><span><span class="an">' + esc(a.title) + '</span><br><span class="ap">' + esc(a.desc) + '</span></span>' + (b !== undefined ? '<span class="lt">' + b + '%</span>' : '') + '</a>';
    }).join('');
    var mb = best('mix:' + s.id);
    acts += '<a class="act mixact" href="#mix/' + s.id + '"><span class="ai">🎲</span><span><span class="an">Mixed practice: Skill ' + s.num + '</span><br><span class="ap">15 questions from every activity above</span></span>' + (mb !== undefined ? '<span class="lt">' + mb + '%</span>' : '') + '</a>';
    page(['#', 'All skills'],
      '<div class="ptitle"><span class="unum" style="background:' + s.color + '">' + s.num + '</span> <h2 style="display:inline;vertical-align:middle">' + esc(s.full) + '</h2></div>' +
      '<div class="ucols"><div class="card"><h3 class="ch">📘 Learn it</h3>' + notes + '</div><div class="card"><h3 class="ch">🎯 Practice</h3>' + acts + '</div></div>');
  }

  /* ---------- building questions ---------- */
  var ROUND = { mc: 12, sort: 12, tap: 12, clause: 8, stype: 12, gaps: 10 };
  function q(s, a, item) { return { skill: s, act: a, item: item }; }
  function actQuestions(s, a, n) { return shuffle(a.items).slice(0, n || ROUND[a.type] || 12).map(function (it) { return q(s, a, it); }); }
  function mixQuestions(skills, n) {
    var pool = [];
    skills.forEach(function (s) { s.acts.forEach(function (a) { shuffle(a.items).slice(0, 4).forEach(function (it) { pool.push(q(s, a, it)); }); }); });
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
        if (hasBlank) box.querySelector('.qq').innerHTML = blanked(it[0], right.t);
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
  function ico(name, cls) { return '<img class="' + (cls || 'ico') + '" src="img/' + name + '.webp" alt="">'; }      /* Colleen's pictures, 2026-12-09 */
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
    for (k = 0; k < SUBS.length; k++) { var x = low.indexOf(' ' + SUBS[k] + ' '); if (x > 0) return sk([blk('ic', s.slice(0, x), 'complete sentence'), blk('dc', s.slice(x + 1), 'can’t stand alone')], '<b>Independent clause first → no comma</b> needed.'); }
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
    var x1 = a.left + a.width / 2 - box.left, y1 = a.top - box.top, x2 = b.left + b.width / 2 - box.left, y2 = b.top - box.top;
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
  var R = { mc: renderMC, sort: renderSort, stype: renderSType, tap: renderTap, clause: renderClause, gaps: renderGaps };

  function qLabel(Q) {
    var it = Q.item;
    if (Q.act.type === 'clause') return Q.item.split('|').map(function (p) { return p.replace(/^(IC|DC):/, ''); }).join('');
    if (Q.act.type === 'tap') return tapPlain(it[0]);
    if (Q.act.type === 'gaps') return it[0].replace(/\^/g, '');
    if (Q.act.hl) return it[0].replace(/\[([^\]]+)\]/, '“$1”');
    if (Q.act.type === 'mc' && /^Which /.test(it[0])) return it[0] + ' (' + it[1] + ')';
    return it[0];
  }

  /* same-idea follow-up (Colleen 2026-12-09): after a miss, one more question from the same activity, as alike as we can find */
  function skelKind(s) { var low = String(s).toLowerCase(); if (low.indexOf(';') >= 0) return 'semi'; if (/\. [A-Z][a-z]+( [a-z]+)?,/.test(s)) return 'tstart'; for (var k = 0; k < SUBS.length; k++) if (low.indexOf(SUBS[k] + ' ') === 0) return 'dc'; for (k = 0; k < FANB.length; k++) if (low.indexOf(', ' + FANB[k] + ' ') > 0) return 'fan'; return 'ic'; }
  function simKey(act, item) {
    var aid = act.id, t = act.type;
    if (t === 'sort') return item[1];
    if (t === 'stype') return typeOf(item[1], item[2]);
    if (t === 'gaps') return (item[0].match(/\^/g) || []).length;
    if (t === 'clause') { var ic = (item.match(/IC:/g) || []).length, dc = (item.match(/DC:/g) || []).length; return typeOf(ic, dc); }
    if (t === 'mc') {
      if (aid === 'agree' || aid === 'fix') return GR.ante[item[0]] ? GR.ante[item[0]][1] : null;
      if (aid === 'pick') return TMAP[String(item[1]).toLowerCase()] || null;
      if (aid === 'punct' || aid === 'comma' || aid === 'combine') return skelKind(item[1]);
      if (aid === 'ess') return item[5] ? item[5].ess : null;
      if (aid === 'pos' || aid === 'runon') return item[1];
    }
    return null;
  }
  function followUp(Q, used) {
    var pool = Q.act.items.filter(function (x) { return used.indexOf(x) < 0; });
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
    ['dcfirst', '🚦', 'DC-First Comma', 'sent', 'Dependent clause first → comma. Independent clause first → no comma.', 'Because it was late, we left. / We left because it was late.'],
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
    GR.skills.forEach(function (s) { s.acts.forEach(function (a) { a.items.forEach(function (it) { if (trapsOf(a, it).indexOf(id) >= 0) pool.push({ skill: s, act: a, item: it }); }); }); });
    return pool;
  }
  function trapRow(id, compact) {
    var t = TRAP[id], s = trapStats()[id], n = trapPool(id).length;
    return '<div class="trow">' + tIcon(t) + '<div class="tbody"><b>' + esc(t.name) + '</b>' + (s && (s.m || s.r) ? ' <span class="tcount">' + (s.m ? 'missed ' + s.m : '') + (s.m && s.r ? ' · ' : '') + (s.r ? 'right ' + s.r : '') + '</span>' : '') +
      '<div class="tr">' + esc(t.rule) + '</div>' + (compact ? '' : '<div class="tex">Example: ' + esc(t.ex) + '</div>') + '</div>' +
      (n ? '<a class="btn small" href="#trap/' + id + '">Practice (' + Math.min(n, 8) + ')</a>' : '') + '</div>';
  }
  function trapsPage() {
    var bySkill = GR.skills.map(function (sk) {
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
    ['adverb', 'Adverb', 'describes a verb, an adjective, or another adverb: how, when, where, how much', 'She ran <b>quickly</b>. The movie was <b>very</b> long.', 'However, therefore and friends are <b>transitional adverbs</b> (Skill 5).'],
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
    ['[They] left early.', 'pronoun'], ['Maya forgot [her] backpack.', 'pronoun', 'It replaces “Maya’s.”'], ['The team won [its] last game.', 'pronoun'], ['Can [you] help me?', 'pronoun'],
    ['The cat hid [under] the bed.', 'preposition', 'It tells where the cat hid.'], ['We walked [to] the park.', 'preposition'], ['Put the book [on] the shelf.', 'preposition'], ['We ate lunch [after] the assembly.', 'preposition', 'Here “after” is followed by a noun (the assembly), not a clause.'],
    ['I was tired, [but] I finished.', 'conjunction', 'It’s a FANBOYS word joining two sentences.'], ['We stayed inside [because] it rained.', 'conjunction', 'It’s a subordinating conjunction: it starts a dependent clause.'], ['Do you want pizza [or] tacos?', 'conjunction'], ['[Although] it was late, we kept playing.', 'conjunction'],
    ['[Wow], that was a great show!', 'interjection'], ['[Oops], I dropped my phone.', 'interjection'], ['[Hey], wait for me!', 'interjection'], ['[Ouch]! That stung.', 'interjection']
  ];
  var POSACT = { id: 'pos', type: 'mc', hl: true, icon: '🧩', title: 'Parts of speech', prompt: 'What part of speech is the highlighted word?', cimg: {}, items: POSQ.map(function (q) {
    var w = (/\[([^\]]+)\]/.exec(q[0]) || [])[1], r = POSN[q[1]];
    var others = shuffle(POS.filter(function (p) { return p[0] !== q[1]; })).slice(0, 3);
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

  /* ---------- the runner ---------- */
  function run(qs, opt) {
    var i = 0, right = 0, fixed = 0, fT = 0, fR = 0, missed = [], roundTraps = {}, total = qs.length, used = qs.map(function (q) { return q.item; });
    page(opt.back,
      '<div class="card"><div class="qtop"><span>' + esc(opt.title) + '</span><span id="cnt"></span></div><div class="bar"><i id="bar"></i></div><div id="qbox"></div><div id="fb"></div></div>');
    var qbox = document.getElementById('qbox'), fb = document.getElementById('fb');
    function mainNo() { var n = 0; for (var k = 0; k <= i; k++) if (!qs[k].follow) n++; return n; }
    function count() { document.getElementById('cnt').textContent = (qs[i].follow ? '🔁 bonus · ' : '') + mainNo() + ' of ' + total + ' · ✅ ' + right; }
    function show() {
      stopTalk();
      var Q = qs[i];
      count();
      document.getElementById('bar').style.width = (100 * (mainNo() - 1) / total) + '%';
      fb.innerHTML = '';
      var tag = (Q.follow ? '<div class="qtag follow">🔁 Same idea, one more time</div> ' : '') + (opt.mixed ? '<div class="qtag" style="--uc:' + Q.skill.color + '">Skill ' + Q.skill.num + ' · ' + esc(Q.act.title) + '</div>' : '');
      var prompt = Q.act.prompt ? '<div class="prompt">' + esc(Q.act.prompt) + '</div>' : '';
      qbox.innerHTML = tag + prompt + '<div id="qin"></div>';
      var ctl = { first: true, retry: function (hint) {
        ctl.first = false; stopTalk();
        fb.innerHTML = '<div class="msg hint">' + sayBtn(plain('Not quite. Try again. ' + hint)) + ico('s-puzzled', 'himg') + '<b>Not quite. Try again!</b> ' + hint + '</div>';
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } };
      R[Q.act.type](Q, document.getElementById('qin'), function (ok, html, rightText, pick) {
        var first = ctl.first, pic = ''; try { pic = visual(Q, ok, pick); } catch (e) { pic = ''; }
        var hitTrap = ok && first ? null : trapHit(Q, pick), mainTrap = trapsOf(Q.act, Q.item)[0];
        if (hitTrap) { trapNote(hitTrap, true); roundTraps[hitTrap] = (roundTraps[hitTrap] || 0) + 1; } else if (mainTrap) trapNote(mainTrap, false);
        if (Q.follow) { fT++; if (ok) fR++; }
        else if (ok && first) right++;
        else { if (ok) fixed++; missed.push({ Q: Q, right: rightText, html: html + pic, fixed: ok }); }
        var follow = '';
        if (!(ok && first) && !Q.follow && !opt.noFollow) { var f = followUp(Q, used); if (f) { used.push(f.item); qs.splice(i + 1, 0, f); follow = '<div class="nextup">🔁 Next: one more question on the same idea.</div>'; } }
        count();
        var head = ok ? (first ? pickCheer() : '✅ Got it on the second try!') : '❌ Not quite.';
        fb.innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + sayBtn(plain((ok ? 'Right! ' : 'Not quite. ') + html)) + '<b>' + head + '</b> ' + html + '</div>' + (hitTrap ? trapBadge(hitTrap) : '') + pic + follow +
          '<div class="actions"><button class="btn primary" id="nx">' + (i + 1 < qs.length ? 'Next →' : 'See my score') + '</button></div>';
        var nx = document.getElementById('nx'); nx.focus({ preventScroll: true });
        nx.onclick = function () { i++; if (i < qs.length) show(); else finish(); };
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, ctl);
      document.getElementById('qbox').scrollIntoView({ block: 'nearest' });
    }
    function finish() {
      stopTalk();
      var pct = Math.round(100 * right / total);
      if (opt.key) setBest(opt.key, pct);
      var msg = pct >= 90 ? 'Amazing! You’ve got this.' : pct >= 75 ? 'Nice work! Look over the ones you missed.' : pct >= 50 ? 'Getting there. Read the notes again, then try another round.' : 'Keep going! Re-read the notes for this skill, then try again.';
      var extra = [fixed ? '✅ ' + fixed + ' more fixed on the second try' : '', fT ? '🔁 same-idea questions: ' + fR + ' of ' + fT + ' right' : ''].filter(Boolean).join(' · ');
      var miss = missed.length ? '<div class="card inner missed"><h3 class="ch">Look these over</h3>' + missed.map(function (m) {
        return '<div class="mrow"><div><div class="mq">' + (m.fixed ? '<span class="fixtag">fixed on try 2</span> ' : '') + esc(qLabel(m.Q)) + '</div>' + (m.right ? '<div class="ma">✅ ' + esc(m.right) + '</div>' : '') + '<div class="mw">' + m.html + '</div></div></div>';
      }).join('') + '</div>' : '';
      var rt = Object.keys(roundTraps).sort(function (a, b) { return roundTraps[b] - roundTraps[a]; });
      var by = rt.length ? '<div class="card inner"><b>' + ico('pg-traps', 'himg') + 'Traps you fell into this round</b>' + rt.map(function (id) { return trapRow(id, true).replace('<b>' + esc(TRAP[id].name) + '</b>', '<b>' + esc(TRAP[id].name) + '</b> <span class="tcount">×' + roundTraps[id] + ' this round</span>'); }).join('') + '</div>' : '';
      if (opt.mixed && missed.length) {
        var cnt = {}; missed.forEach(function (m) { cnt[m.Q.skill.id] = (cnt[m.Q.skill.id] || 0) + 1; });
        by += '<div class="card inner"><b>Study these next:</b><div class="chips">' + Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (id) { var s = skill(id); return '<a class="chipbtn" href="#s/' + id + '">' + s.icon + ' Skill ' + s.num + ': ' + esc(s.name) + ' (' + cnt[id] + ' missed)</a>'; }).join('') + '</div></div>';
      }
      page(opt.back, '<div class="card"><div class="score">' + (pct >= 90 ? '<img class="scimg" src="img/great.svg" alt="">' : pct < 50 ? '<img class="scimg" src="img/tryagain.svg" alt="">' : '') + '<div class="big">' + right + ' / ' + total + '</div><div>' + pct + '% on the first try · ' + msg + '</div>' + (extra ? '<div class="small" style="margin-top:4px">' + extra + '</div>' : '') + '</div>' +
        '<div class="actions" style="justify-content:center">' + (missed.length ? '<button class="btn primary" id="redo">🔁 Practice the ' + missed.length + ' I missed</button>' : '') + '<button class="btn' + (missed.length ? '' : ' primary') + '" id="again">Another round</button><a class="btn" href="' + opt.back[0] + '">' + esc(opt.back[1]) + '</a></div></div>' + by + miss);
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
  function route() {
    stopTalk();
    var h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 's' && skill(h[1])) return skillPage(h[1]);
    if (h[0] === 'a') {
      var s = skill(h[1]), a = s && act(s, h[2]);
      if (a) { var go = function () { run(actQuestions(s, a), { title: 'Skill ' + s.num + ' · ' + a.title, key: s.id + ':' + a.id, back: ['#s/' + s.id, 'Skill ' + s.num + ': ' + s.name], again: go }); }; return go(); }
    }
    if (h[0] === 'traps') return trapsPage();
    if (h[0] === 'pos') return posPage();
    if (h[0] === 'posquiz') { var goP = function () { run(shuffle(POSACT.items).slice(0, 10).map(function (it) { return q(POSSKILL, POSACT, it); }), { title: '🧩 Parts of speech', key: 'pos', back: ['#pos', 'Parts of speech'], again: goP }); }; return goP(); }
    if (h[0] === 'trap' && TRAP[h[1]]) {
      var T = TRAP[h[1]];
      var go3 = function () { var pool = shuffle(trapPool(T.id)).slice(0, 8); run(pool, { mixed: pool.some(function (q) { return q.act !== pool[0].act; }), title: T.icon + ' ' + T.name, key: 'trap:' + T.id, back: ['#traps', 'Grammar Traps'], again: go3 }); };
      return go3();
    }
    if (h[0] === 'mix') {
      var one = h[1] && skill(h[1]);
      var go2 = function () {
        run(mixQuestions(one ? [one] : GR.skills, one ? 15 : 20), { mixed: true, title: one ? 'Skill ' + one.num + ' mixed practice' : 'Skills 5–8 Test Practice', key: 'mix:' + (one ? one.id : 'all'), back: one ? ['#s/' + one.id, 'Skill ' + one.num + ': ' + one.name] : ['#', 'All skills'], again: go2 });
      };
      return go2();
    }
    home();
  }
  window.addEventListener('hashchange', route);
  route();
})();
