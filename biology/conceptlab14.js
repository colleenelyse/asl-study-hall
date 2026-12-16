/* Biology Study Lab: Concept Link Lab (optional extra), batch 14. Concept maps are drawn in code from CLM14_DATA. */
(function () {
  'use strict';
  var D = window.CLM14_DATA, st = { tab: 'build', topic: null, i: 0, score: 0, missed: [], fl: null };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cap(s) { return /^[mt]RNA/.test(s) ? s : s.charAt(0).toUpperCase() + s.slice(1); }
  function sent(from, ph, to) { return cap(from + ' ' + ph + ' ' + to + '.'); }
  function render(ctx) {
    var esc = ctx.esc, TABS = [['build', 'Build a map'], ['false', 'Spot the false link'], ['study', 'Study the maps']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Concept Link Lab (optional)', 'A concept map connects ideas with linking words. Choose the linking words that make each connection true, find the false link, and study the finished maps. The maps are simplified for practice. Untimed, with a reason after every answer.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); st.topic = null; st.fl = null; go(); }; });
    }
    function rec(id, ok) { ctx.record({ id: 'clm14-' + id, objective: 'concept-links', difficulty: 'apply' }, ok); }
    /* ---- drawing ---- */
    /* place the nodes around a ring so linked nodes are not neighbors and the lines cross as little as possible (stable for each map) */
    function ringOrder(t) {
      var names = t.nodes, n = names.length, seed = 7; t.id.split('').forEach(function (c) { seed = (seed * 31 + c.charCodeAt(0)) % 2147483647; });
      function rnd() { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }
      var L = t.links.map(function (l) { return [l[0], l[2]]; }), best = names.slice(), bs = 1e9;
      for (var it = 0; it < 600; it++) {
        var o = names.slice(); for (var i = n - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = o[i]; o[i] = o[j]; o[j] = x; }
        var pos = {}; o.forEach(function (nm, k) { pos[nm] = k; });
        var sc = 0, k1, k2;
        L.forEach(function (e) { var d = Math.abs(pos[e[0]] - pos[e[1]]); d = Math.min(d, n - d); if (d < 2) sc += 50; });
        for (k1 = 0; k1 < L.length; k1++) for (k2 = k1 + 1; k2 < L.length; k2++) {
          var a = pos[L[k1][0]], b = pos[L[k1][1]], c = pos[L[k2][0]], d2 = pos[L[k2][1]];
          if (a === c || a === d2 || b === c || b === d2) continue;
          var lo = Math.min(a, b), hi = Math.max(a, b), ci = c > lo && c < hi, di = d2 > lo && d2 < hi;
          if (ci !== di) sc += 1;
        }
        if (sc < bs) { bs = sc; best = o; }
      }
      return best;
    }
    function mapSvg(t, upTo) {
      var n = t.nodes.length, cx = 210, cy = 160, rx = 150, ry = 112, P = {}, W = {}, out = '', ord = ringOrder(t);
      ord.forEach(function (name, i) { var a = -Math.PI / 2 + 2 * Math.PI * i / n; W[name] = Math.min(150, name.length * 6.4 + 16); P[name] = [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
      function edge(a, b) {
        var A = P[a], B = P[b], dx = B[0] - A[0], dy = B[1] - A[1];
        function ex(name) { return Math.min((W[name] / 2 + 3) / Math.max(1e-6, Math.abs(dx)), 15 / Math.max(1e-6, Math.abs(dy))); }
        return [A[0] + dx * ex(a), A[1] + dy * ex(a), B[0] - dx * ex(b), B[1] - dy * ex(b)];
      }
      var edges = '', badges = '';
      t.links.forEach(function (l, i) {
        if (i >= upTo) return; var e = edge(l[0], l[2]);
        edges += '<line x1="' + e[0].toFixed(1) + '" y1="' + e[1].toFixed(1) + '" x2="' + e[2].toFixed(1) + '" y2="' + e[3].toFixed(1) + '" stroke="#8d96c4" stroke-width="2" marker-end="url(#clm-ar)"/>';
        badges += '<circle cx="' + ((e[0] + e[2]) / 2).toFixed(1) + '" cy="' + ((e[1] + e[3]) / 2).toFixed(1) + '" r="9" fill="#ffd166"/><text x="' + ((e[0] + e[2]) / 2).toFixed(1) + '" y="' + ((e[1] + e[3]) / 2 + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#12142a">' + (i + 1) + '</text>';
      });
      ord.forEach(function (name) { var p = P[name]; out += '<rect x="' + (p[0] - W[name] / 2).toFixed(1) + '" y="' + (p[1] - 13).toFixed(1) + '" width="' + W[name].toFixed(1) + '" height="26" rx="8" fill="#3a3f63" stroke="#8d96c4" stroke-width="1.5"/><text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#f2f6ff">' + esc(name) + '</text>'; });
      var alt = 'Concept map: ' + t.title + '. ' + t.links.slice(0, upTo).map(function (l, i) { return (i + 1) + '. ' + sent(l[0], l[1], l[2]); }).join(' ');
      return '<svg viewBox="0 0 420 320" role="img" aria-label="' + esc(alt) + '" style="width:100%;max-width:560px;height:auto;display:block;margin:0 auto;background:#12142a;border-radius:12px"><defs><marker id="clm-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8d96c4"/></marker></defs>' + edges + out + badges + '</svg>';
    }
    function linkList(t, upTo) { return '<ol class="teach">' + t.links.slice(0, upTo).map(function (l) { return '<li>' + esc(sent(l[0], l[1], l[2])) + '</li>'; }).join('') + '</ol>'; }
    function finish(title, extra) {
      if (ctx.complete) ctx.complete('clm14');
      var total = st.total;
      shell('<section class="card"><h2>' + esc(title) + '</h2><div class="statbig">' + st.score + ' / ' + total + '</div>' + (st.missed.length ? '<p>Review these:</p><ul class="teach">' + st.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong> ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every link right. Nice work.</p>') + (extra || '') + '<button class="primary" id="g-new">' + (st.tab === 'build' ? 'Choose another map' : 'New round') + '</button></section>');
      document.getElementById('g-new').onclick = function () { st.topic = null; st.fl = null; go(); };
    }
    /* ---- build a map ---- */
    function buildTab() {
      if (!st.topic) {
        shell('<section class="card"><h2>Choose a map to build</h2><p class="small muted">You will pick the linking words for each connection, and the map grows as you go.</p><div class="quiz-options" role="group">' + D.topics.map(function (t, i) { return '<button class="option" data-top="' + i + '">' + esc(t.title) + ' <span class="small muted">(' + t.links.length + ' links)</span></button>'; }).join('') + '</div></section>');
        Array.prototype.forEach.call(document.querySelectorAll('[data-top]'), function (b) { b.onclick = function () { var t = D.topics[+b.getAttribute('data-top')]; st.topic = { t: t, order: shuffled(t.links.map(function (_, i) { return i; })) }; st.i = 0; st.score = 0; st.missed = []; st.total = t.links.length; st.done = []; buildTab(); }; });
        return;
      }
      var T = st.topic.t;
      if (st.i >= T.links.length) { finish(T.title + ': map finished', '<h3>Your finished map</h3>' + mapSvg(T, T.links.length) + linkList(T, T.links.length)); return; }
      var l = T.links[st.topic.order[st.i]], opts = [l[1]].concat(l[3]), order = shuffled([0, 1, 2]);
      var built = st.done.map(function (ix) { return ix; });
      shell('<section class="card"><p class="counter">' + esc(T.title) + ' · Link ' + (st.i + 1) + ' of ' + T.links.length + ' · Score ' + st.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * st.i / T.links.length) + '%"></i></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0"><span class="chip">' + esc(l[0]) + '</span><span aria-hidden="true">→ ? →</span><span class="chip">' + esc(l[2]) + '</span></div>' +
        '<p><strong>Which linking words make this true?</strong></p><div class="quiz-options" role="group">' + order.map(function (j, n) { return '<button class="option" data-id="' + j + '"><span class="letter">' + 'ABC'[n] + '</span>' + esc(l[0] + ' ' + (j === 0 ? '' : '') + opts[j] + ' ' + l[2]) + '</button>'; }).join('') + '</div><div id="g-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = +b.getAttribute('data-id') === 0;
          btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === 0) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) st.score++; else st.missed.push({ a: sent(l[0], l[1], l[2]), e: l[4] });
          rec(T.id + st.topic.order[st.i], ok);
          document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. It is: ' + esc(sent(l[0], l[1], l[2]))) + '</strong> ' + esc(l[4]) + '</div><button class="primary" id="g-next">' + (st.i + 1 < T.links.length ? 'Next link' : 'See my map') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { st.i++; buildTab(); };
        };
      });
    }
    /* ---- spot the false link ---- */
    function falseTab() {
      if (!st.fl) {
        var qs = D.topics.map(function (t) {
          var ix = shuffled(t.links.map(function (_, i) { return i; })).slice(0, 4), bad = ix[0], l = t.links[bad], wp = l[3][Math.floor(Math.random() * 2)];
          var items = ix.map(function (i) { var k = t.links[i]; return i === bad ? { s: sent(k[0], wp, k[2]), bad: true, real: sent(k[0], k[1], k[2]), why: k[4] } : { s: sent(k[0], k[1], k[2]), bad: false }; });
          return { id: t.id, title: t.title, items: shuffled(items) };
        });
        st.fl = { list: shuffled(qs), i: 0 }; st.i = 0; st.score = 0; st.missed = []; st.total = qs.length;
      }
      var f = st.fl;
      if (f.i >= f.list.length) { finish('Round finished'); return; }
      var q = f.list[f.i];
      shell('<section class="card"><p class="counter">Question ' + (f.i + 1) + ' of ' + f.list.length + ' · Score ' + st.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * f.i / f.list.length) + '%"></i></div><h2>' + esc(q.title) + '</h2><p><strong>Three of these links are true and one is false. Which one is false?</strong></p><div class="quiz-options" role="group">' + q.items.map(function (it, n) { return '<button class="option" data-id="' + n + '"><span class="letter">' + 'ABCD'[n] + '</span>' + esc(it.s) + '</button>'; }).join('') + '</div><div id="g-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var pick = q.items[+b.getAttribute('data-id')], ok = pick.bad, bad = q.items.filter(function (x) { return x.bad; })[0];
          btns.forEach(function (x) { x.disabled = true; var it = q.items[+x.getAttribute('data-id')]; if (it.bad) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) st.score++; else st.missed.push({ a: bad.s + ' is false.', e: 'It should be: ' + bad.real + ' ' + bad.why });
          rec('f-' + q.id, ok);
          document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct, that link is false.' : 'Not quite. The false link is: ' + esc(bad.s)) + '</strong> The true version is: ' + esc(bad.real) + ' ' + esc(bad.why) + (ok ? '' : ' Your pick is a true link.') + '</div><button class="primary" id="g-next">' + (f.i + 1 < f.list.length ? 'Next' : 'See results') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { f.i++; falseTab(); };
        };
      });
    }
    /* ---- study the maps ---- */
    function studyTab() {
      var k = st.studyIdx || 0, T = D.topics[k];
      shell('<section class="card"><label for="s-sel"><strong>Choose a map</strong></label> <select id="s-sel" style="max-width:100%">' + D.topics.map(function (t, i) { return '<option value="' + i + '"' + (i === k ? ' selected' : '') + '>' + esc(t.title) + '</option>'; }).join('') + '</select><h2>' + esc(T.title) + '</h2>' + mapSvg(T, T.links.length) + '<p class="small muted">The yellow numbers match the list below.</p>' + linkList(T, T.links.length) + '</section>');
      document.getElementById('s-sel').onchange = function (e) { st.studyIdx = +e.target.value; studyTab(); };
    }
    function go() { if (st.tab === 'build') buildTab(); else if (st.tab === 'false') falseTab(); else studyTab(); }
    go();
  }
  window.Clm14 = { render: render };
})();
