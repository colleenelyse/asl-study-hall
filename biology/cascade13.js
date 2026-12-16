/* Biology Study Lab: Cause and Effect Cascade (optional extra), batch 13. Everything is drawn in code from CAS13_DATA. */
(function () {
  'use strict';
  var D = window.CAS13_DATA, st = { tab: 'dom', r: {}, ch: null, rp: null };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function render(ctx) {
    var esc = ctx.esc, accel = (ctx.course && ctx.course() === 'accel');
    function ok4(x) { return !x.accel || accel; }
    var TABS = [['dom', 'Next domino'], ['rip', 'Ripple effect'], ['brk', 'Broken link']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Cause and Effect Cascade (optional)', 'Biology is full of chains: one change causes the next. Pick what happens next, predict what goes up or down, or find what a broken link does to the rest of the chain. Untimed, with a reason after every answer. These are simplified models for practice.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); st.ch = null; st.rp = null; go(); }; });
    }
    function rec(id, ok) { ctx.record({ id: 'cas13-' + id, objective: 'cause-effect', difficulty: 'apply' }, ok); }
    function done(key, r) {
      if (ctx.complete) ctx.complete('cas13');
      shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.total + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong> ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every link right. Nice work.</p>') + '<button class="primary" id="g-new">New round</button></section>');
      document.getElementById('g-new').onclick = function () { st.r[key] = null; st.ch = null; st.rp = null; go(); };
    }
    function chainView(start, links, active) {
      return '<ol class="teach" style="list-style:none;padding-left:0"><li><strong>Start:</strong> ' + esc(start) + '</li>' + links.map(function (l) { return '<li>↓ ' + esc(l) + '</li>'; }).join('') + (active ? '<li class="muted">↓ ?</li>' : '') + '</ol>';
    }
    /* ---- next domino ---- */
    function domTab() {
      var r = st.r.dom; if (r && r.accel !== accel) { r = st.r.dom = null; st.ch = null; st.rp = null; }
      if (!r) { r = st.r.dom = { accel: accel, list: shuffled(D.chains.filter(ok4)), i: 0, score: 0, total: 0, missed: [] }; r.list.forEach(function (c) { r.total += c.steps.length; }); }
      if (r.i >= r.list.length) { done('dom', r); return; }
      var c = r.list[r.i], k = st.ch;
      if (!k || k.id !== c.id) k = st.ch = { id: c.id, s: 0, links: [], order: null };
      if (k.s >= c.steps.length) {
        shell('<section class="card"><p class="counter">Cascade ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><h2>' + esc(c.title) + ': the whole chain</h2>' + chainView(c.start, k.links, false) + '<button class="primary" id="g-next">' + (r.i + 1 < r.list.length ? 'Next cascade' : 'See results') + '</button></section>');
        var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { r.i++; st.ch = null; go(); }; return;
      }
      var s = c.steps[k.s], opts = [s.r].concat(s.w);
      if (!k.order || k.order.s !== k.s) k.order = { s: k.s, o: shuffled([0, 1, 2]) };
      shell('<section class="card"><p class="counter">Cascade ' + (r.i + 1) + ' of ' + r.list.length + ' · Link ' + (k.s + 1) + ' of ' + c.steps.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div><h2>' + esc(c.title) + '</h2>' + chainView(c.start, k.links, true) +
        '<p><strong>What happens next?</strong></p><div class="quiz-options" role="group">' + k.order.o.map(function (j, n) { return '<button class="option" data-id="' + j + '"><span class="letter">' + 'ABC'[n] + '</span>' + esc(opts[j]) + '</button>'; }).join('') + '</div><div id="g-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = +b.getAttribute('data-id') === 0;
          btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === 0) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: s.r, e: s.why });
          rec(c.id + k.s, ok);
          document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. What happens is: ' + esc(s.r)) + '</strong> ' + esc(s.why) + '</div><button class="primary" id="g-link">' + (k.s + 1 < c.steps.length ? 'Add the link' : 'See the whole chain') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('g-link'); nb.focus(); nb.onclick = function () { k.links.push(s.r); k.s++; go(); };
        };
      });
    }
    /* ---- ripple effect ---- */
    var CH = [['up', '↑ Increases'], ['same', '→ Stays about the same'], ['down', '↓ Decreases']];
    function ripTab() {
      var r = st.r.rip; if (r && r.accel !== accel) { r = st.r.rip = null; st.ch = null; st.rp = null; }
      if (!r) { r = st.r.rip = { accel: accel, list: shuffled(D.ripples.filter(ok4)), i: 0, score: 0, total: 0, missed: [] }; r.list.forEach(function (c) { r.total += c.rows.length; }); }
      if (r.i >= r.list.length) { done('rip', r); return; }
      var c = r.list[r.i], p = st.rp;
      if (!p || p.id !== c.id) p = st.rp = { id: c.id, pick: {}, checked: false };
      shell('<section class="card"><p class="counter">Scenario ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div><h2>' + esc(c.title) + '</h2><p>' + esc(c.start) + '</p><p><strong>What happens to each of these?</strong></p>' +
        c.rows.map(function (row, i) {
          var pk = p.pick[i], good = p.checked && pk === row.a;
          return '<fieldset style="border:1px solid var(--line,#3a3f63);border-radius:10px;margin:0 0 10px;padding:10px"><legend><strong>' + esc(row.v) + '</strong></legend><div class="quiz-options" role="radiogroup" aria-label="' + esc(row.v) + '">' + CH.map(function (o) { var cl = 'option' + (p.checked && o[0] === row.a ? ' correct' : (p.checked && pk === o[0] ? ' wrong' : '')); return '<button class="' + cl + '" role="radio" aria-checked="' + (pk === o[0]) + '" data-row="' + i + '" data-v="' + o[0] + '"' + (p.checked ? ' disabled' : '') + (!p.checked && pk === o[0] ? ' style="outline:3px solid #7aa8ff;background:#26335f"' : '') + '>' + o[1] + (pk === o[0] && !p.checked ? ' (your pick)' : '') + '</button>'; }).join('') + '</div>' + (p.checked ? '<div role="status" class="callout ' + (good ? '' : 'err') + '"><strong>' + (good ? 'Correct.' : 'Not quite. The answer is: ' + CH.filter(function (o) { return o[0] === row.a; })[0][1].replace(/^\S+ /, '')) + '.</strong> ' + esc(row.why) + '</div>' : '') + '</fieldset>';
        }).join('') + (p.checked ? '<button class="primary" id="g-next">' + (r.i + 1 < r.list.length ? 'Next scenario' : 'See results') + '</button>' : '<button class="primary" id="g-chk"' + (Object.keys(p.pick).length === c.rows.length ? '' : ' disabled') + '>Check my answers</button><p class="small muted">Choose one answer for each item.</p>') + '</section>');
      Array.prototype.forEach.call(document.querySelectorAll('[data-row]'), function (b) { b.onclick = function () { p.pick[+b.getAttribute('data-row')] = b.getAttribute('data-v'); ripTab(); var nx = document.querySelector('[data-row="' + b.getAttribute('data-row') + '"][data-v="' + b.getAttribute('data-v') + '"]'); if (nx) nx.focus(); }; });
      var chk = document.getElementById('g-chk');
      if (chk) chk.onclick = function () {
        p.checked = true;
        c.rows.forEach(function (row, i) { var ok = p.pick[i] === row.a; if (ok) r.score++; else r.missed.push({ a: c.title + ' – ' + row.v + ': ' + CH.filter(function (o) { return o[0] === row.a; })[0][1].replace(/^\S+ /, '') + '.', e: row.why }); rec(c.id + i, ok); });
        ctx.announce.textContent = 'Answers checked'; ripTab(); var nb = document.getElementById('g-next'); if (nb) { nb.focus(); }
      };
      var nb2 = document.getElementById('g-next'); if (nb2) nb2.onclick = function () { r.i++; st.rp = null; go(); };
    }
    /* ---- broken link ---- */
    function brkTab() {
      var r = st.r.brk;
      if (!r) { r = st.r.brk = { list: shuffled(D.broken), i: 0, score: 0, total: D.broken.length, missed: [] }; }
      if (r.i >= r.list.length) { done('brk', r); return; }
      var q = r.list[r.i], opts = [q.r].concat(q.w), order = shuffled(opts.map(function (_, i) { return i; }));
      var chain = '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0">' + q.chain.map(function (t, i) { return '<span class="chip" style="' + (i === q.broke ? 'border:2px solid #ff6b81;' : '') + '">' + (i === q.broke ? '✕ ' : '') + esc(t) + '</span>' + (i < q.chain.length - 1 ? '<span aria-hidden="true">→</span>' : ''); }).join('') + '</div>';
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div><h2>' + esc(q.title) + '</h2>' + chain + '<p class="callout err" style="margin:0 0 10px"><strong>Broken step (marked ✕):</strong> ' + esc(q.label) + '</p><p><strong>' + esc(q.q) + '</strong></p><div class="quiz-options" role="group">' + order.map(function (k, n) { return '<button class="option" data-id="' + k + '"><span class="letter">' + 'ABCD'[n] + '</span>' + esc(opts[k]) + '</button>'; }).join('') + '</div><div id="g-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = +b.getAttribute('data-id') === 0;
          btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === 0) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: q.r, e: q.why });
          rec(q.id, ok);
          document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(q.r)) + '</strong> ' + esc(q.why) + '</div><button class="primary" id="g-next">' + (r.i + 1 < r.list.length ? 'Next' : 'See results') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
        };
      });
    }
    function go() { if (st.tab === 'dom') domTab(); else if (st.tab === 'rip') ripTab(); else brkTab(); }
    go();
  }
  window.Cas13 = { render: render };
})();
