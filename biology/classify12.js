/* Biology Study Lab: Classification Lab (Unit 3, optional extension), graphics batch 12.
   Pictures are illustrations of representative organisms; keys, trees and DNA are made up and drawn in code. */
(function () {
  'use strict';
  var D = window.CLS12_DATA, st = { tab: 'key', r: {}, key: null, rank: null, rev: false, ci: 0 };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function img(id, w, reveal) { var a = (D.alts[id] || '').replace(/"/g, '&quot;'); return '<img src="assets/classification-12/' + id + '.jpg" alt="' + (reveal ? a : 'Illustrative image.') + '" style="width:100%;max-width:' + w + 'px;aspect-ratio:1/1;object-fit:contain;border-radius:12px;background:#12142a;display:block;margin:0 auto">'; }
  function render(ctx) {
    var esc = ctx.esc, AN = {}; D.animals.forEach(function (a) { AN[a.id] = a; });
    var TABS = [['key', 'Dichotomous key'], ['rank', 'Rank ordering'], ['tree', 'Cladogram lab'], ['dom', 'Domain detective'], ['dna', 'DNA evidence'], ['pic', 'Evidence from pictures']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Classification Lab (optional)', 'Optional extra practice on keys, taxonomy ranks, evolutionary trees and DNA evidence. Check with your teacher whether classification is on your final. The pictures are illustrations of representative organisms, the keys, trees and DNA are made up for practice, and the trees are drawn in code. Untimed, with feedback after every answer.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); st.key = null; st.rank = null; go(); }; });
    }
    function finishScreen(key, r, extra) {
      shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + (extra || '') + '<button class="primary" id="g-new">New round</button></section>');
      document.getElementById('g-new').onclick = function () { st.r[key] = null; st.key = null; st.rank = null; go(); };
    }
    function record(id, ok, key, r) { ctx.record({ id: 'cls12-' + id, objective: 'classification', difficulty: 'apply' }, ok); if (r.i + 1 === r.list.length) ctx.complete('cls12'); }
    function run(key, items, extra) {
      var r = st.r[key];
      if (!r) r = st.r[key] = { list: shuffled(items), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) { finishScreen(key, r, extra && extra()); return; }
      var q = r.list[r.i], order = shuffled(q.opts.map(function (_, i) { return i; }));
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' + (q.ctx ? q.ctx() : '') + '<h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + order.map(function (k, n) { return '<button class="option" data-id="' + k + '"><span class="letter">' + 'ABCDE'[n] + '</span>' + esc(q.opts[k]) + '</button>'; }).join('') + '</div><div id="g-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = +b.getAttribute('data-id') === q.answer, rt = q.opts[q.answer];
          btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === q.answer) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: rt, e: q.why });
          record(q.id, ok, key, r);
          document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong> ' + esc(q.why) + '</div><div id="g-extra"></div><button class="primary" id="g-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          if (q.after) q.after();
          var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
        };
      });
    }
    /* ---- dichotomous key ---- */
    function keyTab() {
      var r = st.r.key;
      if (!r) r = st.r.key = { list: shuffled(D.animals), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) { finishScreen('key', r); return; }
      var a = r.list[r.i], k = st.key;
      if (!k || k.id !== a.id) k = st.key = { id: a.id, node: D.key.root, clean: true, done: false, trail: [] };
      var n = D.key.nodes[k.node];
      var trail = k.trail.length ? '<ol class="teach">' + k.trail.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' : '';
      shell('<section class="card"><p class="counter">Specimen ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div><p class="small muted">' + esc(D.key.intro) + '</p><div class="row" style="gap:16px;flex-wrap:wrap;align-items:flex-start"><div style="flex:0 1 220px">' + img(a.asset, 220, false) + '</div><div style="flex:1 1 260px"><h3>Traits of this specimen</h3><ul class="teach">' + a.traits.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div></div>' +
        (k.done ? '' : '<h2>' + esc(n.question) + '</h2><div class="quiz-options" role="group">' + n.choices.map(function (c, i) { return '<button class="option" data-c="' + i + '"><span class="letter">' + 'AB'[i] + '</span>' + esc(c.text) + '</button>'; }).join('') + '</div>') + '<div id="g-fb" aria-live="polite"></div>' + (trail ? '<h3>Your path so far</h3>' + trail : '') + '</section>');
      if (k.done) { finKey(a, r); return; }
      Array.prototype.forEach.call(document.querySelectorAll('[data-c]'), function (b) {
        b.onclick = function () {
          var c = n.choices[+b.getAttribute('data-c')], right = D.key.paths[a.id][k.trail.length] === +b.getAttribute('data-c');
          if (!right) { k.clean = false; b.disabled = true; b.classList.add('wrong'); document.getElementById('g-fb').innerHTML = '<div role="status" class="callout err"><strong>Not that branch.</strong> Reread the traits and try the other choice.</div>'; ctx.announce.textContent = 'Incorrect, try the other choice'; return; }
          k.trail.push(n.question + ' ' + c.text);
          if (c.result) { k.done = true; keyTab(); } else { k.node = c.next; keyTab(); }
        };
      });
    }
    function finKey(a, r) {
      var ok = st.key.clean; if (ok) r.score++; else r.missed.push({ a: a.name + ' (' + a.category + ')', e: 'You needed a second try at one branch. Match each trait in the list to the choice.' });
      ctx.record({ id: 'cls12-key-' + a.id, objective: 'classification', difficulty: 'apply' }, ok);
      if (r.i + 1 === r.list.length) ctx.complete('cls12');
      document.querySelector('.card').insertAdjacentHTML('beforeend', '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct, every branch on the first try.' : 'You reached the answer, but not every branch was right the first time.') + '</strong> This is a ' + esc(a.name) + ' (' + esc(a.category) + '). ' + esc(D.alts[a.asset] || '') + '</div><button class="primary" id="k-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next specimen') + '</button>');
      ctx.announce.textContent = ok ? 'Correct' : 'Finished with a retry';
      var nb = document.getElementById('k-next'); nb.focus(); nb.onclick = function () { r.i++; st.key = null; go(); };
    }
    /* ---- rank ordering ---- */
    function rankTab() {
      var r = st.r.rank;
      if (!r) r = st.r.rank = { list: shuffled(D.hierarchy.challenges), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) { finishScreen('rank', r, '<p class="small muted">' + esc(D.hierarchy.intro) + '</p>'); return; }
      var q = r.list[r.i], p = st.rank;
      if (!p || p.id !== q.id) p = st.rank = { id: q.id, tiles: shuffled(q.answer), pick: [], done: false };
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><h2>' + esc(q.prompt) + '</h2><p class="small muted">Tap the ranks in order. Tap Undo to remove the last one.</p>' +
        '<div class="quiz-options" role="group" aria-label="Ranks">' + p.tiles.map(function (t) { var i = p.pick.indexOf(t); return '<button class="option" data-r="' + esc(t) + '"' + (i >= 0 || p.done ? ' disabled' : '') + '>' + (i >= 0 ? '<span class="letter">' + (i + 1) + '</span>' : '') + esc(t) + '</button>'; }).join('') + '</div>' +
        '<p id="r-sel" aria-live="polite"><strong>Your order:</strong> ' + (p.pick.length ? esc(p.pick.join(' → ')) : 'nothing yet') + '</p>' +
        '<div class="row" style="gap:10px"><button id="r-undo"' + (p.pick.length && !p.done ? '' : ' disabled') + '>Undo</button><button id="r-clr"' + (p.pick.length && !p.done ? '' : ' disabled') + '>Clear</button><button class="primary" id="r-chk"' + (p.pick.length === q.answer.length && !p.done ? '' : ' disabled') + '>Check order</button></div><div id="g-fb" aria-live="polite"></div></section>');
      Array.prototype.forEach.call(document.querySelectorAll('[data-r]'), function (b) { b.onclick = function () { p.pick.push(b.getAttribute('data-r')); rankTab(); var f = document.getElementById('r-chk'); if (f && !f.disabled) f.focus(); }; });
      document.getElementById('r-undo').onclick = function () { p.pick.pop(); rankTab(); };
      document.getElementById('r-clr').onclick = function () { p.pick = []; rankTab(); };
      document.getElementById('r-chk').onclick = function () {
        var ok = p.pick.join() === q.answer.join(); p.done = true; if (ok) r.score++; else r.missed.push({ a: q.answer.join(' → '), e: q.prompt });
        ctx.record({ id: 'cls12-rank-' + q.id, objective: 'classification', difficulty: 'apply' }, ok); if (r.i + 1 === r.list.length) ctx.complete('cls12');
        rankTab(); document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The order is: ' + esc(q.answer.join(' → '))) + '</strong> Each rank holds the next one. A memory trick can help, but the order is what matters.</div><button class="primary" id="g-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
        ctx.announce.textContent = ok ? 'Correct' : 'Incorrect'; var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { r.i++; st.rank = null; go(); };
      };
    }
    /* ---- cladogram ---- */
    function layoutTree(rev) {
      var N = D.tree.nodes, out = {}, edges = [], row = 0;
      function walk(id, dep) { var n = N[id]; if (!n.children) { out[id] = { x: 400, y: 30 + row++ * 52 }; return out[id]; } var ch = rev ? n.children.slice().reverse() : n.children, pts = ch.map(function (c) { return walk(c, dep + 1); }); out[id] = { x: 30 + dep * 95, y: pts.reduce(function (s, p) { return s + p.y; }, 0) / pts.length }; ch.forEach(function (c) { edges.push([id, c]); }); return out[id]; }
      walk('root', 0); return { pos: out, edges: edges };
    }
    function treeSvg(hi, rev) {
      var L = layoutTree(rev), N = D.tree.nodes, g = '';
      L.edges.forEach(function (e) { var a = L.pos[e[0]], b = L.pos[e[1]], hl = hi && (hi.indexOf(e[0]) >= 0 && hi.indexOf(e[1]) >= 0); g += '<path d="M' + a.x + ' ' + a.y + ' V' + b.y + ' H' + b.x + '" fill="none" stroke="' + (hl ? '#f9dfa0' : '#8b94b8') + '" stroke-width="' + (hl ? 3.5 : 2) + '"/>'; });
      Object.keys(L.pos).forEach(function (id) {
        var p = L.pos[id], n = N[id], h = hi && hi.indexOf(id) >= 0;
        g += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (n.children ? (h ? 9 : 6) : 5) + '" fill="' + (h ? '#f9dfa0' : n.children ? '#c8a9ff' : '#7fd6a2') + '" stroke="#15182e" stroke-width="1.5"/>';
        if (!n.children) g += '<text x="' + (p.x + 12) + '" y="' + (p.y + 4) + '" font-size="13" fill="' + (h ? '#f9dfa0' : '#e8f0f6') + '">' + esc(n.label) + '</text>';
      });
      return '<svg viewBox="0 0 570 ' + (30 + 4 * 52 + 20) + '" style="width:100%;max-width:600px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="Simplified cladogram of ray-finned fish, frog, rabbit, lizard and hawk. The text list below gives every relationship.">' + g + '</svg>';
    }
    function treeText() {
      var N = D.tree.nodes;
      function lv(id) { var n = N[id]; return n.children ? n.children.reduce(function (a, c) { return a.concat(lv(c)); }, []) : [n.label]; }
      return '<ul class="teach">' + Object.keys(N).filter(function (id) { return N[id].children; }).map(function (id) { return '<li><strong>' + esc(N[id].label) + '</strong> → ' + esc(lv(id).join(', ')) + '</li>'; }).join('') + '</ul><div style="overflow-x:auto"><table class="chart-table"><thead><tr><th scope="col">Trait</th><th scope="col">Appears at</th><th scope="col">Shared by</th></tr></thead><tbody>' + D.tree.traits.map(function (t) { return '<tr><td>' + esc(t.name) + '</td><td>' + esc(N[t.node].label) + '</td><td>' + esc(t.present.map(function (a) { return AN[a].name; }).join(', ')) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    function treeTab() {
      var items = D.tree.questions.map(function (q, i) { return { id: 'tree' + i, prompt: q.prompt, opts: q.choices, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<div id="t-svg">' + treeSvg(null, st.rev) + '</div><div class="row" style="gap:10px;margin:8px 0"><button id="t-flip">' + (st.rev ? 'Flip branches back' : 'Flip the branch order') + '</button><span class="small muted">The picture changes, the relationships do not.</span></div><details style="margin:6px 0"><summary>Text version: relationships and traits</summary>' + treeText() + '</details>'; }, after: function () { document.getElementById('t-svg').innerHTML = treeSvg(q.highlight, st.rev); } }; });
      run('tree', items, function () { return '<p class="small muted">' + esc(D.tree.intro) + '</p>'; });
      var f = document.getElementById('t-flip'); if (f) f.onclick = function () { st.rev = !st.rev; var h = null; document.getElementById('t-svg').innerHTML = treeSvg(h, st.rev); f.textContent = st.rev ? 'Flip branches back' : 'Flip the branch order'; };
    }
    function domTab() {
      run('dom', D.domains.challenges.map(function (c, i) { return { id: 'dom' + i, prompt: c.prompt, opts: c.choices, answer: c.correctIndex, why: c.explanation, ctx: c.asset ? function () { return '<figure style="margin:0 0 12px;text-align:center">' + img(c.asset, 220) + '</figure>'; } : null, after: c.asset ? function () { document.getElementById('g-extra').innerHTML = '<p class="small muted">' + esc(D.alts[c.asset] || '') + '</p>'; } : null }; }), function () { return '<p class="small muted">' + esc(D.domains.intro) + '</p>'; });
      var c = document.querySelector('.card'); if (c && !document.getElementById('d-intro')) c.insertAdjacentHTML('afterbegin', '<p id="d-intro" class="small muted">' + esc(D.domains.intro) + '</p>');
    }
    /* ---- DNA ---- */
    function seqHtml(seq, ref, show) { return '<span style="font-family:monospace;font-size:1.2em;letter-spacing:.15em">' + seq.split('').map(function (c, i) { var mm = show && ref && c !== ref[i]; return mm ? '<span style="background:#f9dfa0;color:#12142a;padding:0 2px;border-radius:3px;font-weight:800">' + c + '</span>' : c; }).join('') + '</span>'; }
    function dnaTab() {
      var S = D.evidence.sequences, A = S[0].sequence;
      run('dna', D.evidence.questions.map(function (q, i) { return { id: 'dna' + i, prompt: q.prompt, opts: q.choices, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<p class="small muted">' + esc(D.evidence.description) + '</p><div id="d-seq">' + S.map(function (s) { return '<div><strong>' + s.id + (s.id === 'A' ? ' (reference)' : '') + ':</strong> ' + seqHtml(s.sequence, A, false) + '</div>'; }).join('') + '</div>'; }, after: function () { document.getElementById('d-seq').innerHTML = S.map(function (s) { var m = 0; s.sequence.split('').forEach(function (c, k) { if (c !== A[k]) m++; }); return '<div><strong>' + s.id + (s.id === 'A' ? ' (reference)' : '') + ':</strong> ' + seqHtml(s.sequence, A, true) + (s.id === 'A' ? '' : ' &nbsp;<span class="small">differs from A at ' + m + ' position' + (m === 1 ? '' : 's') + '</span>') + '</div>'; }).join('') + '<p class="small muted">Highlighted letters differ from A. A mismatch count is a number, so it is quantitative.</p>'; } }; }));
    }
    function picTab() {
      run('pic', D.questions.map(function (q) { return { id: q.id, prompt: q.prompt, opts: q.choices, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<figure style="margin:0 0 12px;text-align:center">' + img(q.asset, 240) + '<figcaption class="small muted">Illustrative image of a representative organism. Not a species plate.</figcaption></figure>'; }, after: function () { document.getElementById('g-extra').innerHTML = '<p class="small muted">' + esc(D.alts[q.asset] || '') + '</p>'; } }; }));
    }
    function go() { if (st.tab === 'key') keyTab(); else if (st.tab === 'rank') rankTab(); else if (st.tab === 'tree') treeTab(); else if (st.tab === 'dom') domTab(); else if (st.tab === 'dna') dnaTab(); else picTab(); }
    go();
  }
  window.Cls12 = { render: render };
})();
