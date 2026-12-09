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
      '<div class="utiles">' + tiles + '</div>');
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
      return '<a class="act" href="#a/' + s.id + '/' + a.id + '"><span class="ai">' + a.icon + '</span><span><span class="an">' + esc(a.title) + '</span><br><span class="ap">' + esc(a.desc) + '</span></span>' + (b !== undefined ? '<span class="lt">' + b + '%</span>' : '') + '</a>';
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

  function renderMC(Q, box, done) {
    var it = Q.item, choices = shuffle([{ t: it[1], ok: true, why: it[2] }].concat(it[3].map(function (w) { return { t: w[0], why: w[1] }; })));
    var ctx = it[4] ? '<div class="passage">' + sayBtn(it[4], 'Read the story') + '<p>' + esc(it[4]) + '</p></div>' : '';
    var hasBlank = /_{3,}/.test(it[0]);
    box.innerHTML = ctx + '<div class="qq">' + blanked(it[0]) + '</div>' +
      sayBtn(plain(it[0]) + '. ' + choices.map(function (c, k) { return 'Choice ' + 'ABCD'[k] + ': ' + c.t + '.'; }).join(' '), 'Read question') +
      '<div class="choices">' + choices.map(function (c, k) { return '<button class="choice" data-k="' + k + '"><b>' + 'ABCD'[k] + '</b><span>' + esc(c.t) + '</span></button>'; }).join('') + '</div>';
    box.querySelectorAll('.choice').forEach(function (b) {
      b.onclick = function () {
        var k = +b.getAttribute('data-k'), c = choices[k], right = choices.filter(function (x) { return x.ok; })[0];
        box.querySelectorAll('.choice').forEach(function (bb, j) { bb.disabled = true; bb.classList.add(choices[j].ok ? 'right' : j === k ? 'wrong' : 'dim'); });
        if (hasBlank) box.querySelector('.qq').innerHTML = blanked(it[0], right.t);
        if (c.ok) done(true, c.why, right.t);
        else done(false, c.why + '<div class="rightans">✅ Right answer: <b>' + esc(right.t) + '</b>. ' + right.why + '</div>', right.t);
      };
    });
  }

  function renderSort(Q, box, done) {
    var it = Q.item, bins = Q.act.bins, okb = it[1].split(' ');
    function name(id) { for (var i = 0; i < bins.length; i++) if (bins[i][0] === id) return bins[i][1]; return id; }
    box.innerHTML = '<div class="sortitem">' + esc(it[0]) + '</div>' + sayBtn(it[0], 'Say it') +
      '<div class="choices bins' + (bins.length > 4 ? ' many' : '') + '">' + bins.map(function (b) { return '<button class="choice" data-b="' + b[0] + '"><span>' + esc(b[1]) + '</span></button>'; }).join('') + '</div>';
    box.querySelectorAll('.choice').forEach(function (btn) {
      btn.onclick = function () {
        var pick = btn.getAttribute('data-b'), ok = okb.indexOf(pick) >= 0;
        box.querySelectorAll('.choice').forEach(function (bb) { var id = bb.getAttribute('data-b'); bb.disabled = true; bb.classList.add(okb.indexOf(id) >= 0 ? 'right' : bb === btn ? 'wrong' : 'dim'); });
        var right = okb.map(name).join(' or ');
        if (ok) done(true, it[2], right);
        else done(false, '“' + esc(it[0]) + '” is not ' + esc(name(pick)) + '.<div class="rightans">✅ It’s <b>' + esc(right) + '</b>. ' + it[2] + '</div>', right);
      };
    });
  }

  var TYPES = [['simple', 'Simple'], ['compound', 'Compound'], ['complex', 'Complex'], ['cc', 'Compound-complex']];
  var TYPEWHY = { simple: 'Simple = 1 independent clause and no dependent clause.', compound: 'Compound = 2 or more independent clauses and NO dependent clause.', complex: 'Complex = 1 independent clause + at least 1 dependent clause.', cc: 'Compound-complex = 2 or more independent clauses + at least 1 dependent clause.' };
  function typeOf(ic, dc) { return ic >= 2 ? (dc ? 'cc' : 'compound') : (dc ? 'complex' : 'simple'); }
  function typeName(id) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === id) return TYPES[i][1]; return id; }
  function countText(ic, dc) { return ic + ' independent clause' + (ic > 1 ? 's' : '') + ' + ' + (dc ? dc + ' dependent clause' + (dc > 1 ? 's' : '') : 'no dependent clause'); }
  function renderSType(Q, box, done) {
    var it = Q.item, ans = typeOf(it[1], it[2]);
    box.innerHTML = '<div class="qq">' + esc(it[0]) + '</div>' + sayBtn(it[0], 'Read sentence') +
      '<div class="choices">' + TYPES.map(function (t, k) { return '<button class="choice" data-t="' + t[0] + '"><b>' + 'ABCD'[k] + '</b><span>' + t[1] + '</span></button>'; }).join('') + '</div>';
    box.querySelectorAll('.choice').forEach(function (btn) {
      btn.onclick = function () {
        var pick = btn.getAttribute('data-t');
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
  function renderTap(Q, box, done) {
    var it = Q.item, toks = tapTokens(it[0]), target = toks.filter(function (t) { return t.m === 't'; }).map(function (t) { return t.w; }).join(' ').replace(/[,.;]+$/, '');
    box.innerHTML = '<div class="tapline">' + toks.map(function (t, k) {
      return t.m === 'h' ? '<span class="tw hl">' + esc(t.w) + '</span>' : '<button class="tw" data-k="' + k + '">' + esc(t.w) + '</button>';
    }).join(' ') + '</div>' + sayBtn(tapPlain(it[0]), 'Read sentence');
    box.querySelectorAll('button.tw').forEach(function (b) {
      b.onclick = function () {
        var k = +b.getAttribute('data-k'), ok = toks[k].m === 't';
        box.querySelectorAll('button.tw').forEach(function (bb) { bb.disabled = true; var j = +bb.getAttribute('data-k'); if (toks[j].m === 't') bb.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        if (ok) done(true, it[1], target);
        else done(false, 'You tapped “' + esc(toks[k].w.replace(/[,.;]+$/, '')) + '.”<div class="rightans">✅ The answer is <b>' + esc(target) + '</b>. ' + it[1] + '</div>', target);
      };
    });
  }

  function renderClause(Q, box, done) {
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
        b.querySelector('.lab').textContent = p.pick; b.className = 'seg ' + p.pick.toLowerCase();
        chk.disabled = clauses.some(function (c) { return !c.pick; });
      };
    });
    chk.onclick = function () {
      chk.parentNode.remove();
      var ok = true;
      box.querySelectorAll('.seg').forEach(function (b) {
        var p = parts[+b.getAttribute('data-k')]; b.disabled = true;
        if (p.pick === p.lab) b.classList.add('right'); else { ok = false; b.classList.add('wrong'); b.querySelector('.lab').textContent = p.pick + ' → ' + p.lab; }
      });
      var ic = clauses.filter(function (c) { return c.lab === 'IC'; }).length, dc = clauses.length - ic;
      var key = clauses.map(function (c) { return '<li><b>' + c.lab + ':</b> ' + esc(c.t) + (c.lab === 'DC' ? ' <span class="small">(starts with a marker word; can’t stand alone)</span>' : ' <span class="small">(complete thought; can stand alone)</span>') + '</li>'; }).join('');
      var expl = '<ul class="keylist">' + key + '</ul>So this sentence is <b>' + typeName(typeOf(ic, dc)) + '</b> (' + countText(ic, dc) + ').';
      if (ok) done(true, expl, '');
      else done(false, 'Some labels need fixing (shown in red).<div class="rightans">' + expl + '</div>', clauses.map(function (c) { return c.lab; }).join(', '));
    };
  }

  /* gaps: '^' after a word = a mark belongs there; a word ending in ',' before '^' has its comma replaced by the dash */
  function renderGaps(Q, box, done) {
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
      var right = sentence(true);
      box.querySelectorAll('.gap').forEach(function (b) {
        var x = words[+b.getAttribute('data-i')]; b.disabled = true;
        if (x.need && x.on) b.classList.add('right'); else if (x.need) { b.classList.add('missing'); b.textContent = M; } else if (x.on) b.classList.add('wrong');
      });
      box.querySelector('.actions').remove();
      var none = !words.some(function (x) { return x.need; });
      if (ok) done(true, it[1] + '<div class="fixed">' + esc(right) + '</div>', right);
      else done(false, (none ? 'This one needs <b>no</b> ' + (M === ',' ? 'commas' : 'dashes') + '. ' : 'Green = right, red = shouldn’t be there, dashed = you missed one. ') +
        '<div class="rightans">✅ Correct: <b>' + esc(right) + '</b><br>' + it[1] + '</div>', right);
    }
  }

  var R = { mc: renderMC, sort: renderSort, stype: renderSType, tap: renderTap, clause: renderClause, gaps: renderGaps };

  function qLabel(Q) {
    var it = Q.item;
    if (Q.act.type === 'clause') return Q.item.split('|').map(function (p) { return p.replace(/^(IC|DC):/, ''); }).join('');
    if (Q.act.type === 'tap') return tapPlain(it[0]);
    if (Q.act.type === 'gaps') return it[0].replace(/\^/g, '');
    if (Q.act.type === 'mc' && /^Which /.test(it[0])) return it[0] + ' (' + it[1] + ')';
    return it[0];
  }

  /* ---------- the runner ---------- */
  function run(qs, opt) {
    var i = 0, right = 0, missed = [];
    page(opt.back,
      '<div class="card"><div class="qtop"><span>' + esc(opt.title) + '</span><span id="cnt"></span></div><div class="bar"><i id="bar"></i></div><div id="qbox"></div><div id="fb"></div></div>');
    var qbox = document.getElementById('qbox'), fb = document.getElementById('fb');
    function show() {
      stopTalk();
      var Q = qs[i];
      document.getElementById('cnt').textContent = (i + 1) + ' of ' + qs.length + ' · ✅ ' + right;
      document.getElementById('bar').style.width = (100 * i / qs.length) + '%';
      fb.innerHTML = '';
      var tag = opt.mixed ? '<div class="qtag" style="--uc:' + Q.skill.color + '">Skill ' + Q.skill.num + ' · ' + esc(Q.act.title) + '</div>' : '';
      var prompt = Q.act.prompt ? '<div class="prompt">' + esc(Q.act.prompt) + '</div>' : '';
      qbox.innerHTML = tag + prompt + '<div id="qin"></div>';
      R[Q.act.type](Q, document.getElementById('qin'), function (ok, html, rightText) {
        if (ok) right++; else missed.push({ Q: Q, right: rightText, html: html });
        document.getElementById('cnt').textContent = (i + 1) + ' of ' + qs.length + ' · ✅ ' + right;
        fb.innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + sayBtn(plain((ok ? 'Right! ' : 'Not quite. ') + html)) + '<b>' + (ok ? pickCheer() : '❌ Not quite.') + '</b> ' + html + '</div>' +
          '<div class="actions"><button class="btn primary" id="nx">' + (i + 1 < qs.length ? 'Next →' : 'See my score') + '</button></div>';
        var nx = document.getElementById('nx'); nx.focus({ preventScroll: true });
        nx.onclick = function () { i++; if (i < qs.length) show(); else finish(); };
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      document.getElementById('qbox').scrollIntoView({ block: 'nearest' });
    }
    function finish() {
      stopTalk();
      var pct = Math.round(100 * right / qs.length);
      setBest(opt.key, pct);
      var msg = pct >= 90 ? 'Amazing! You’ve got this.' : pct >= 75 ? 'Nice work! Look over the ones you missed.' : pct >= 50 ? 'Getting there. Read the notes again, then try another round.' : 'Keep going! Re-read the notes for this skill, then try again.';
      var miss = missed.length ? '<div class="card inner missed"><h3 class="ch">Look these over</h3>' + missed.map(function (m) {
        return '<div class="mrow"><div><div class="mq">' + esc(qLabel(m.Q)) + '</div>' + (m.right ? '<div class="ma">✅ ' + esc(m.right) + '</div>' : '') + '<div class="mw">' + m.html + '</div></div></div>';
      }).join('') + '</div>' : '';
      var by = '';
      if (opt.mixed && missed.length) {
        var cnt = {}; missed.forEach(function (m) { cnt[m.Q.skill.id] = (cnt[m.Q.skill.id] || 0) + 1; });
        by = '<div class="card inner"><b>Study these next:</b><div class="chips">' + Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).map(function (id) { var s = skill(id); return '<a class="chipbtn" href="#s/' + id + '">' + s.icon + ' Skill ' + s.num + ': ' + esc(s.name) + ' (' + cnt[id] + ' missed)</a>'; }).join('') + '</div></div>';
      }
      page(opt.back, '<div class="card"><div class="score">' + (pct >= 90 ? '<img class="scimg" src="img/great.svg" alt="">' : pct < 50 ? '<img class="scimg" src="img/tryagain.svg" alt="">' : '') + '<div class="big">' + right + ' / ' + qs.length + '</div><div>' + pct + '% · ' + msg + '</div></div>' +
        '<div class="actions" style="justify-content:center"><button class="btn primary" id="again">Another round</button><a class="btn" href="' + opt.back[0] + '">' + esc(opt.back[1]) + '</a></div></div>' + by + miss);
      document.getElementById('again').onclick = function () { opt.again(); };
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
