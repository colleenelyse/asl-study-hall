/* Biology Study Lab: Cell Division in Pictures (Unit 3), graphics batch 04. Five untimed activities:
   Name the stage, Find the picture, Put in order, Count the chromosomes, Concept check. Pictures are simplified, not literal microscopy. */
(function () {
  'use strict';
  var D = window.DIV4_DATA, st = { tab: 'name', r: {}, ord: null, cnt: null }, ORDER = ['interphase', 'prophase', 'metaphase', 'anaphase', 'telophase', 'cytokinesis'];
  var NICE = { interphase: 'Interphase', prophase: 'Prophase', metaphase: 'Metaphase', anaphase: 'Anaphase', telophase: 'Telophase', cytokinesis: 'Cytokinesis' };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function img(id, w, extra) { var a = D.assets[id]; return '<img src="assets/division-04/' + a.file + '" alt="' + a.alt.replace(/"/g, '&quot;') + '" style="width:100%;max-width:' + w + 'px;aspect-ratio:3/2;object-fit:contain;border-radius:12px;background:#12142a;' + (extra || '') + '">'; }
  function render(ctx) {
    var esc = ctx.esc;
    var TABS = [['name', 'Name the stage'], ['find', 'Find the picture'], ['ord', 'Put in order'], ['cnt', 'Count the chromosomes'], ['con', 'Concept check']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Cell Division in Pictures', 'Match pictures to the stages of the cell cycle and mitosis, put them in order, and count chromosomes. The pictures are simplified models, not real microscope photos. Untimed, with every answer explained.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); go(); }; });
    }
    function finish(r, again) {
      shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + '<button class="primary" id="d-new">New round</button></section>');
      document.getElementById('d-new').onclick = again;
    }
    function quiz(modes, bodyFn, optFn) {
      var r = st.r[st.tab];
      if (!r) r = st.r[st.tab] = { list: shuffled(D.questions.filter(function (q) { return modes.indexOf(q.mode) >= 0; })), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) { finish(r, function () { st.r[st.tab] = null; go(); }); return; }
      var q = r.list[r.i], opts = optFn(q), body = bodyFn(q, opts);
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' + body + '<div id="d-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option, .pic-option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ans = String(opts.answer), ok = b.getAttribute('data-id') === ans, rt = opts.text(ans);
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-id') === ans) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: rt, e: q.explanation });
          ctx.record({ id: 'div4-' + q.id, objective: 'cellcycle', difficulty: 'apply' }, ok);
          if (r.i + 1 === r.list.length) ctx.complete('div4');
          document.getElementById('d-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong>' + esc(q.explanation) + '</div><button class="primary" id="d-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('d-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
        };
      });
    }
    function name() {
      quiz(['picture-to-stage'], function (q, o) {
        return '<figure style="margin:0 0 12px;text-align:center">' + img(q.assetId, 460) + '<figcaption class="small muted">A simplified model, not a real photo.</figcaption></figure><h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + o.list.map(function (x, k) { return '<button class="option" data-id="' + x.id + '"><span class="letter">' + 'ABCD'[k] + '</span>' + esc(NICE[x.id] || x.id) + '</button>'; }).join('') + '</div>';
      }, function (q) { var l = shuffled(q.options.map(function (o) { return { id: o }; })); return { list: l, answer: q.answerId, text: function (id) { return NICE[id] || id; } }; });
    }
    function find() {
      quiz(['stage-to-picture'], function (q, o) {
        return '<h2>' + esc(q.prompt) + '</h2><div class="grid two" role="group" style="gap:10px">' + o.list.map(function (x, k) { return '<button class="pic-option" data-id="' + x.id + '" style="padding:6px;border-radius:12px;border:2px solid #3a3f63;background:#1b1f3b;cursor:pointer;text-align:center"><span class="letter" style="display:block;font-weight:800">' + 'ABCD'[k] + '</span>' + img(x.id, 300) + '</button>'; }).join('') + '</div>';
      }, function (q) { var l = shuffled(q.options.map(function (o) { return { id: o }; })); return { list: l, answer: q.answerId, text: function (id) { return NICE[id] || id; } }; });
    }
    function order() {
      var o = st.ord || (st.ord = { pool: shuffled(ORDER), seq: [], checked: false });
      var ok = o.checked && o.seq.every(function (id, i) { return id === ORDER[i]; });
      shell('<section class="card"><h2>Put the six pictures in order</h2><p class="small muted">Tap a picture to place it in the next empty slot. Tap a placed picture to take it back. Interphase is part of the cell cycle but is not a stage of mitosis. Cytokinesis overlaps with the end of mitosis.</p>' +
        '<h3>Your order</h3><ol class="route-track" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;list-style:none;padding:0">' + ORDER.map(function (x, i) { var id = o.seq[i]; return '<li style="text-align:center">' + (id ? '<button data-take="' + id + '" style="padding:4px;width:100%;border:2px solid ' + (o.checked ? (id === ORDER[i] ? '#3ecf8e' : '#f2668b') : '#3a3f63') + ';border-radius:10px;background:#1b1f3b">' + img(id, 140) + '</button>' : '<div style="aspect-ratio:3/2;border:3px dashed #3a3f63;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.4rem">' + (i + 1) + '</div>') + '<div class="small">' + (i + 1) + (o.checked && id ? (id === ORDER[i] ? ' ✓ ' + esc(NICE[id]) : ' ✗ should be ' + esc(NICE[ORDER[i]])) : '') + '</div></li>'; }).join('') + '</ol>' +
        '<h3>Pictures to place</h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px">' + o.pool.filter(function (id) { return o.seq.indexOf(id) < 0; }).map(function (id) { return '<button data-put="' + id + '" style="padding:4px;border:2px solid #3a3f63;border-radius:10px;background:#1b1f3b">' + img(id, 140) + '</button>'; }).join('') + '</div>' +
        '<div class="row" style="gap:8px;margin-top:12px"><button class="primary" id="o-check"' + (o.seq.length < 6 ? ' disabled' : '') + '>Check order</button><button id="o-reset">Start over</button></div>' +
        (o.checked ? '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct order.' : 'Not quite.') + '</strong>' + 'Interphase (the cell grows and copies its DNA), prophase (chromosomes condense), metaphase (they line up), anaphase (sister chromatids separate), telophase (two nuclei form), cytokinesis (the cell splits in two).</div>' : '') + '</section>');
      Array.prototype.forEach.call(document.querySelectorAll('[data-put]'), function (b) { b.onclick = function () { if (o.checked) return; o.seq.push(b.getAttribute('data-put')); order(); }; });
      Array.prototype.forEach.call(document.querySelectorAll('[data-take]'), function (b) { b.onclick = function () { if (o.checked) return; o.seq.splice(o.seq.indexOf(b.getAttribute('data-take')), 1); order(); }; });
      document.getElementById('o-reset').onclick = function () { st.ord = null; order(); };
      document.getElementById('o-check').onclick = function () { o.checked = true; var good = o.seq.every(function (id, i) { return id === ORDER[i]; }); ctx.record({ id: 'div4-order', objective: 'cellcycle', difficulty: 'apply' }, good); if (good) ctx.complete('div4order'); order(); };
    }
    function counts() {
      var c = st.cnt;
      if (!c) { var mode = (st.cntMode || 'mitosis'); c = st.cnt = { mode: mode, list: shuffled(D.model[mode]), i: 0, score: 0, missed: [] }; }
      var modeBar = '<div class="row" style="gap:8px;margin-bottom:8px"><button data-m="mitosis" class="' + (c.mode === 'mitosis' ? 'primary' : '') + '">Mitosis</button><button data-m="meiosis" class="' + (c.mode === 'meiosis' ? 'primary' : '') + '">Meiosis</button></div>';
      if (c.i >= c.list.length) { shell('<section class="card">' + modeBar + '<h2>Round finished</h2><div class="statbig">' + c.score + ' / ' + c.list.length + '</div>' + (c.missed.length ? '<ul class="teach">' + c.missed.map(function (m) { return '<li><strong>' + esc(m.t) + '</strong>: ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every count correct.</p>') + '<button class="primary" id="c-new">New round</button></section>'); bindMode(); document.getElementById('c-new').onclick = function () { st.cnt = null; counts(); }; return; }
      var s = c.list[c.i], cell = s.cells[0], ans = cell.chromosomes, each = s.cells.length > 1;
      var vals = shuffled([2, 4, 8, 16].filter(function (v) { return true; }));
      shell('<section class="card">' + modeBar + '<p class="counter">Snapshot ' + (c.i + 1) + ' of ' + c.list.length + ' · Score ' + c.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * c.i / c.list.length) + '%"></i></div>' +
        '<p class="small muted">A model cell that starts with 4 chromosomes: a long pair and a short pair. Count each chromosome once, even when it is copied into two sister chromatids (an X counts as ONE chromosome).</p>' +
        (s.assetId && D.assets[s.assetId] ? '<figure style="margin:0 0 10px;text-align:center">' + img(s.assetId, 420) + '</figure>' : '') +
        '<h2>' + esc(s.title) + '</h2><p>How many chromosomes are in ' + (each ? 'each cell' : 'the cell') + (s.id === 'telophase' ? ' (count both nuclei)' : '') + '?</p><div class="quiz-options" role="group">' + vals.map(function (v, k) { return '<button class="option" data-id="' + v + '"><span class="letter">' + 'ABCD'[k] + '</span>' + v + '</button>'; }).join('') + '</div><div id="c-fb" aria-live="polite"></div></section>');
      bindMode();
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = +b.getAttribute('data-id') === ans;
          btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === ans) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) c.score++; else c.missed.push({ t: s.title + ' (' + ans + ')', e: s.description });
          ctx.record({ id: 'div4-count-' + c.mode + '-' + s.id, objective: 'cellcycle', difficulty: 'analyze' }, ok);
          if (c.i + 1 === c.list.length) ctx.complete('div4count');
          var tokens = s.cells.map(function (cl) { return '<div style="margin:6px 0"><strong class="small">' + esc(cl.label) + ': ' + cl.chromosomes + ' chromosome' + (cl.chromosomes === 1 ? '' : 's') + (cl.chromatids !== cl.chromosomes ? ', ' + cl.chromatids + ' chromatids' : '') + '</strong><div style="display:flex;flex-wrap:wrap;gap:4px;align-items:flex-end">' + cl.groups.map(function (g) { return g.chroms.map(function (x) { var h = x.pair === 'long' ? 52 : 36; return '<img src="assets/division-04/' + (x.n > 1 ? 'chromosome-replicated.png' : 'chromosome-single.png') + '" alt="' + (x.pair === 'long' ? 'long' : 'short') + ' chromosome, ' + (x.origin === 'M' ? 'from the mother' : 'from the father') + (x.n > 1 ? ', copied (2 chromatids)' : '') + '" style="height:' + h + 'px;width:auto;' + (x.origin === 'P' ? 'filter:hue-rotate(-100deg);' : '') + '" title="' + (x.origin === 'M' ? 'M' : 'P') + ' ' + x.pair + '">'; }).join(''); }).join('') + '</div></div>'; }).join('');
          document.getElementById('c-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is ' + ans + '.') + '</strong>' + esc(s.description) + tokens + '<p class="small muted">Pink: from the mother (M). Blue: from the father (P). Taller: the long pair. Shorter: the short pair.</p></div><button class="primary" id="c-next">' + (c.i + 1 === c.list.length ? 'See results' : 'Next') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('c-next'); nb.focus(); nb.onclick = function () { c.i++; counts(); };
        };
      });
    }
    function bindMode() { Array.prototype.forEach.call(document.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { st.cntMode = b.getAttribute('data-m'); st.cnt = null; counts(); }; }); }
    function concept() {
      quiz(['concept'], function (q, o) {
        return '<h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + o.list.map(function (x, k) { return '<button class="option" data-id="' + x.id + '"><span class="letter">' + 'ABCD'[k] + '</span>' + esc(x.t) + '</button>'; }).join('') + '</div>';
      }, function (q) { var l = shuffled(q.options.map(function (t, i) { return { t: t, id: String(i) }; })); return { list: l, answer: q.correctIndex, text: function (id) { return q.options[+id]; } }; });
    }
    function go() { ({ name: name, find: find, ord: order, cnt: counts, con: concept })[st.tab](); }
    go();
  }
  window.Div4 = { render: render, _t: { D: D, st: st } };
})();
