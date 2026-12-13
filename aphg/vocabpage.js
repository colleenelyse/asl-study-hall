/* asl.cool/aphg — 2026-12-12: the class vocabulary lists (vocab.js) with Definition / Significance / Example (vdefs.js),
   the class guide's Vocabulary Strategy. #vlist/<u> list, #vcards/<u> flashcards, #vmatch/<u> Prep Quiz matching, #vquiz/<u> quiz, #vlink/<u|0> connect three.
   Uses HG.core (app.js) at page time. */
(function () {
  HG.VDEF = { u: {}, add: function (n, a) { this.u[n] = a; } };
  function C() { return HG.core; }
  function st() { var s = C().store(); s.vknown = s.vknown || {}; return s; }
  function units() { return [1, 2, 3, 4, 5, 6, 7].filter(function (u) { return HG.VDEF.u[u] && C().unitOpen('u' + u); }); }
  function list(u) { return (HG.VDEF.u[u] || []).map(function (x, i) { return { u: u, i: i, t: x.t, d: x.d, s: x.s, e: x.e, k: u + ':' + i }; }); }
  function short(t) { return t.replace(/\s*\(.*?\)\s*/g, ' ').trim(); }
  function back(u) { return ['#vlist/' + u, 'Unit ' + u + ' vocabulary']; }
  var STRAT = 'Your class Vocabulary Strategy: for each term, can you give a <b>Definition</b> (one specific sentence), its <b>Significance</b> (why it matters), and a real-world <b>Example</b> (and explain why it is an example)?';

  function chips(u, base) { return '<div class="chips">' + units().map(function (k) { return '<a class="chipbtn' + (k === u ? ' on' : '') + '" href="#' + base + '/' + k + '">Unit ' + k + '</a>'; }).join('') + '</div>'; }
  function listPage(u) {
    var c = C(); if (!units().length) return c.page(['#', 'Home'], '<div class="card">' + c.CLOSED_MSG + '</div>');
    if (units().indexOf(u) < 0) u = units()[0];
    var L = list(u), s = st(), known = L.filter(function (x) { return s.vknown[x.k]; }).length, sec = (HG.VOCAB_SECTIONS || {})[u] || [];
    c.page(['#', 'Home'], '<div class="card guide"><h2>📒 Class vocabulary: Unit ' + u + '</h2><p class="lead">Every term on your class vocabulary list, in the same order. ' + STRAT + ' ' + c.sayBtn(STRAT.replace(/<[^>]+>/g, '')) + '</p>' + chips(u, 'vlist') +
      '<div class="actions"><a class="btn primary" href="#vmatch/' + u + '">🔗 Prep Quiz matching</a><a class="btn" href="#vcards/' + u + '">🃏 Flashcards</a><a class="btn" href="#vquiz/' + u + '">❓ Quiz me</a><a class="btn" href="#vlink/' + u + '">🧩 Connect three</a><button class="btn noprint" onclick="print()">🖨️ Print</button></div>' +
      '<p class="small">' + known + ' of ' + L.length + ' marked “Got it” in flashcards. <input id="vf" type="search" placeholder="Find a term" style="margin-left:8px;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card2);color:var(--ink)"></p><div id="vl">' +
      L.map(function (x, i) {
        var h = sec.filter(function (z) { return z.at === i; })[0];
        return (h ? '<h3 class="gh">' + h.name + '</h3>' : '') + '<details class="nsec vrow" data-t="' + c.esc(x.t.toLowerCase()) + '"><summary>' + (s.vknown[x.k] ? '✅ ' : '') + c.esc(x.t) + '</summary><div class="nbody">' + c.sayBtn(x.t + '. ' + x.d + ' ' + x.s + ' Example: ' + x.e, 'Read it to me') +
          '<table class="sheet gtab"><tr><th>Definition</th><td>' + x.d + '</td></tr><tr><th>Significance</th><td>' + x.s + '</td></tr><tr><th>Example</th><td>' + x.e + '</td></tr></table></div></details>';
      }).join('') + '</div></div>');
    var vf = document.getElementById('vf');
    vf.oninput = function () { var q = vf.value.trim().toLowerCase(); [].forEach.call(document.querySelectorAll('.vrow'), function (r) { r.style.display = !q || r.dataset.t.indexOf(q) >= 0 ? '' : 'none'; }); };
  }
  function cardsPage(u) {
    var c = C(), s = st(), all = list(u), deck = c.shuffle(all.filter(function (x) { return !s.vknown[x.k]; })), i = 0, flipped = false;
    if (!all.length) return listPage(u);
    if (!deck.length) deck = c.shuffle(all);
    function show() {
      if (i >= deck.length) return c.page(back(u), '<div class="card score"><div class="big">🃏</div><h2>Deck done!</h2><p>' + all.filter(function (x) { return s.vknown[x.k]; }).length + ' of ' + all.length + ' terms marked “Got it.”</p><div class="actions" style="justify-content:center"><a class="btn primary" href="#vcards/' + u + '/' + Date.now() + '">Go again</a><a class="btn" href="#vmatch/' + u + '">🔗 Prep Quiz matching</a><a class="btn" href="#vlist/' + u + '">The list</a></div></div>');
      var x = deck[i], b = '<b>Definition:</b> ' + x.d + '<br><b>Significance:</b> ' + x.s + '<br><b>Example:</b> ' + x.e;
      c.page(back(u), '<div class="card"><div class="qtop"><span>Class vocabulary flashcards · Unit ' + u + '</span><span>' + (i + 1) + ' / ' + deck.length + '</span></div><div class="bar"><i style="width:' + (i / deck.length * 100) + '%"></i></div>' +
        '<button class="flash' + (flipped ? ' flipped' : '') + '" id="fc"><span class="small">' + (flipped ? 'Unit ' + u : 'Say the definition, why it matters, and an example. Then tap.') + '</span><span class="ftxt">' + (flipped ? b : c.esc(x.t)) + '</span></button>' +
        '<div class="actions" style="justify-content:center">' + c.sayBtn(flipped ? b : x.t) + (flipped ? '<button class="btn" id="again">🔁 Study again</button><button class="btn primary" id="got">✅ Got it</button>' : '<button class="btn primary" id="flip">Flip</button>') + '</div></div>');
      document.getElementById('fc').onclick = function () { flipped = !flipped; show(); };
      var f = document.getElementById('flip'); if (f) f.onclick = function () { flipped = true; show(); };
      var a = document.getElementById('again'); if (a) a.onclick = function () { deck.push(x); i++; flipped = false; show(); };
      var g = document.getElementById('got'); if (g) g.onclick = function () { s.vknown[x.k] = 1; c.save(); i++; flipped = false; show(); };
    }
    show();
  }
  /* Prep Quiz practice: match 6 terms to their definitions, 3 rounds */
  function matchPage(u) {
    var c = C(), s = st(), all = list(u), round = 0, R = 3, miss = 0, done = 0;
    if (all.length < 6) return listPage(u);
    var pool = c.shuffle(all);
    function show() {
      if (round >= R) {
        var sc = Math.round(done / (done + miss) * 100); if (s.best['vm' + u] == null || sc > s.best['vm' + u]) s.best['vm' + u] = sc; c.save();
        return c.page(back(u), '<div class="card score"><div class="big">' + sc + '%</div><h2>' + done + ' matches, ' + miss + ' wrong tries</h2><p>' + (sc >= 90 ? '🌟 Ready for the matching part of your Prep Quiz.' : '💪 Read the list for the ones you missed, then match again.') + '</p><div class="actions" style="justify-content:center"><a class="btn primary" href="#vmatch/' + u + '/' + Date.now() + '">Match again</a><a class="btn" href="#vlist/' + u + '">The list</a></div></div>');
      }
      var set = pool.slice(round * 6, round * 6 + 6); if (set.length < 6) set = c.shuffle(all).slice(0, 6);
      var defs = c.shuffle(set), pick = null, left = set.length;
      c.page(back(u), '<div class="card"><div class="qtop"><span>🔗 Prep Quiz matching · Unit ' + u + '</span><span>Round ' + (round + 1) + ' of ' + R + '</span></div><p class="small">Tap a term, then tap its definition.</p><div class="vmatch"><div>' +
        set.map(function (x) { return '<button class="vm-t" data-k="' + x.k + '">' + c.esc(short(x.t)) + '</button>'; }).join('') + '</div><div>' +
        defs.map(function (x) { return '<button class="vm-d" data-k="' + x.k + '">' + x.d + '</button>'; }).join('') + '</div></div><div id="vmsg" class="small"></div></div>');
      [].forEach.call(document.querySelectorAll('.vm-t'), function (b) { b.onclick = function () { if (b.disabled) return; [].forEach.call(document.querySelectorAll('.vm-t'), function (x) { x.classList.remove('on'); }); b.classList.add('on'); pick = b; }; });
      [].forEach.call(document.querySelectorAll('.vm-d'), function (b) {
        b.onclick = function () {
          if (b.disabled) return;
          if (!pick) { document.getElementById('vmsg').textContent = 'Tap a term first.'; return; }
          if (pick.dataset.k === b.dataset.k) { pick.disabled = b.disabled = true; pick.classList.remove('on'); pick.classList.add('ok'); b.classList.add('ok'); pick = null; done++; left--; if (!left) { round++; setTimeout(show, 500); } }
          else { miss++; b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 450); document.getElementById('vmsg').textContent = 'Not that one. Read the definition again.'; }
        };
      });
    }
    show();
  }
  function quizItems(u, n) {
    var c = C(), all = list(u);
    return c.shuffle(all).slice(0, n).map(function (x) {
      var others = c.shuffle(all.filter(function (y) { return y.k !== x.k; })).slice(0, 3), ex = Math.random() < 0.4;
      return { u: u, t: 'Class vocabulary', q: ex ? 'Which term does this example show?<br><i>' + x.e + '</i>' : 'Which term matches this definition?<br><i>' + x.d + '</i>',
        ch: [{ t: c.esc(short(x.t)), ok: true, why: x.d }].concat(others.map(function (y) { return { t: c.esc(short(y.t)), ok: false, why: '<b>' + c.esc(short(y.t)) + '</b> means: ' + y.d }; })) };
    });
  }
  /* Connect three: the class guide's tip. Pick three terms and explain how they connect. */
  function linkPage(u) {
    var c = C(), us = units(), pool = [];
    (u ? [u] : us).forEach(function (k) { pool = pool.concat(list(k)); });
    if (pool.length < 3) return listPage(us[0]);
    var three = c.shuffle(pool).slice(0, 3);
    c.page(u ? back(u) : ['#', 'Home'], '<div class="card"><h2>🧩 Connect three</h2><p class="lead">A tip from your class guide: pick three terms at random and explain how they are connected. ' + (u ? '' : 'These come from different units, which is the harder version. ') + 'Write or say your connection, then check the definitions.</p>' +
      '<div class="vthree">' + three.map(function (x) { return '<div class="v3">' + c.esc(short(x.t)) + '<span class="small">Unit ' + x.u + '</span></div>'; }).join('') + '</div>' +
      '<textarea class="frqta" rows="4" placeholder="These connect because…"></textarea><div class="actions"><button class="btn primary" id="rv">Show the definitions</button><a class="btn" href="#vlink/' + (u || 0) + '/' + Date.now() + '">New three</a>' + (u ? '<a class="btn" href="#vlink/0">Mix all units (harder)</a>' : '') + '</div><div id="rd"></div></div>');
    document.getElementById('rv').onclick = function () {
      document.getElementById('rd').innerHTML = three.map(function (x) { return '<div class="model"><b>' + c.esc(x.t) + ':</b> ' + x.d + ' <span class="small">' + x.s + '</span></div>'; }).join('') +
        '<p class="small">A strong connection uses a cause and effect (“because,” “which leads to”) and one real example that fits all three.</p>';
    };
  }
  HG.vocabRoute = function (p) {
    var c = C(), u = +p[1] || 0;
    if (!units().length) return c.page(['#', 'Home'], '<div class="card">' + c.CLOSED_MSG + '</div>');
    if (p[0] === 'vlink') return linkPage(u && units().indexOf(u) >= 0 ? u : 0);
    if (units().indexOf(u) < 0) u = units()[0];
    if (p[0] === 'vcards') return cardsPage(u);
    if (p[0] === 'vmatch') return matchPage(u);
    if (p[0] === 'vquiz') return c.runQuiz({ title: 'Class vocabulary: Unit ' + u, key: 'vq' + u, back: back(u), items: quizItems(u, 10), remake: function () { return quizItems(u, 10); } });
    listPage(u);
  };
})();
