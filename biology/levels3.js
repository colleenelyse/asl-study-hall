/* Biology Study Lab: Levels in Pictures (Unit 4). Three untimed rounds from graphics batch 03:
   Identify the level (15), Missing link (12), Look closely (4). Pictures are independent zoom levels, NOT TO SCALE. */
(function () {
  'use strict';
  var D = window.LEVELS3_DATA, st = { tab: 'lvl', r: {} };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function img(id, w) { var a = D.assets[id]; return '<img src="assets/levels-03/' + a.file + '" alt="' + a.alt.replace(/"/g, '&quot;') + '" style="width:100%;max-width:' + w + 'px;aspect-ratio:1/1;object-fit:contain;border-radius:12px;background:#12142a">'; }
  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain;
    var TABS = [['lvl', 'Identify the level', 'choose-level'], ['mis', 'Missing link', 'fill-chain'], ['ev', 'Look closely', 'visual-evidence']];
    function shell(body) {
      setMain(ctx.pageHead('Practice', 'Levels in Pictures', 'Zoom through the levels of organization: organelle, cell, tissue, organ, organ system and organism. The pictures are separate zoom levels and are not to scale. Untimed, with every answer explained.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); go(); }; });
    }
    function round() {
      var t = TABS.filter(function (x) { return x[0] === st.tab; })[0], r = st.r[st.tab];
      if (!r) r = st.r[st.tab] = { list: shuffled(D.questions.filter(function (q) { return q.mode === t[2]; })), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) {
        shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + '<button class="primary" id="l-new">New round</button></section>');
        document.getElementById('l-new').onclick = function () { st.r[st.tab] = null; go(); };
        return;
      }
      var q = r.list[r.i], opts, ans, body;
      if (q.mode === 'fill-chain') {
        var ch = D.chains.filter(function (c) { return c.id === q.chainId; })[0];
        opts = shuffled(q.optionCardIds.map(function (id) { return ch.cards.filter(function (c) { return c.id === id; })[0]; }));
        ans = q.answerCardId;
        body = '<p class="small muted">' + esc(ch.function) + '. Small to large:</p><ol class="route-track" style="display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0">' + ch.cards.map(function (c) {
          return '<li style="flex:1 1 120px;max-width:150px;text-align:center">' + (c.id === q.missingCardId ? '<div style="aspect-ratio:1/1;border:3px dashed #3ecf8e;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:2rem" aria-label="Missing card">?</div><strong class="small">' + esc(c.level) + '?</strong>' : img(c.assetId, 150) + '<strong class="small" style="display:block">' + esc(c.label) + '</strong><span class="small muted">' + esc(c.level) + '</span>') + '</li>';
        }).join('') + '</ol><h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + opts.map(function (c, k) { return '<button class="option" data-id="' + c.id + '"><span class="letter">' + 'ABCD'[k] + '</span><span style="display:inline-flex;align-items:center;gap:10px"><span style="width:54px;flex:none">' + img(c.assetId, 54) + '</span><span>' + esc(c.label) + ' <small class="muted">(' + esc(c.level) + ')</small></span></span></button>'; }).join('') + '</div>';
      } else {
        var order = shuffled(q.options.map(function (o, i) { return { t: o, id: String(i) }; }));
        opts = order; ans = String(q.correctIndex);
        body = '<figure style="margin:0 0 12px;text-align:center">' + img(q.assetId, 340) + '<figcaption class="small muted">Not to scale. One zoom level of a simplified model.</figcaption></figure><h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + opts.map(function (o, k) { return '<button class="option" data-id="' + o.id + '"><span class="letter">' + 'ABCD'[k] + '</span>' + esc(o.t) + '</button>'; }).join('') + '</div>';
      }
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' + body + '<div id="l-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-id') === ans, right = opts.filter(function (o) { return o.id === ans; })[0], rt = right.t || right.label;
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-id') === ans) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: rt, e: q.explanation });
          ctx.record({ id: q.id, objective: 'organization', difficulty: 'apply' }, ok);
          if (r.i + 1 === r.list.length) ctx.complete('levels3');
          document.getElementById('l-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong>' + esc(q.explanation) + '</div><button class="primary" id="l-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('l-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
        };
      });
    }
    function go() { round(); }
    go();
  }
  window.Levels3 = { render: render, _t: { D: D, st: st } };
})();
