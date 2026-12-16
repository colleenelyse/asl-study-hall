/* Biology Study Lab: Homeostasis Pictures and Models (Unit 4). Two untimed activities:
   1) Picture questions: 12 questions about the pancreas, insulin signal, glucose carrier, intestine, capillary and muscle pictures.
   2) Compare two models: a table and a line graph of a conserved 32-unit glucose model, then four questions. Model units, not medical data. */
(function () {
  'use strict';
  var D = window.HOMEO2_DATA, st = { tab: 'pics', pic: null, mod: null };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, head = ctx.pageHead;
    function shell(body) {
      setMain(head('Practice', 'Homeostasis Pictures and Models', 'Use the pictures and the model data to answer questions about glucose, insulin and body systems working together. Untimed, and every answer is explained.') +
        '<div class="tabs" role="tablist"><button role="tab" class="' + (st.tab === 'pics' ? 'active' : '') + '" aria-selected="' + (st.tab === 'pics') + '" data-t="pics">Picture questions</button><button role="tab" class="' + (st.tab === 'mod' ? 'active' : '') + '" aria-selected="' + (st.tab === 'mod') + '" data-t="mod">Compare two models</button></div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); go(); }; });
    }
    /* ---- picture questions ---- */
    function pics() {
      var r = st.pic;
      if (!r) r = st.pic = { list: shuffled(D.questions), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) {
        shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + '<button class="primary" id="p-new">New round</button></section>');
        document.getElementById('p-new').onclick = function () { st.pic = null; pics(); };
        return;
      }
      var q = r.list[r.i], a = D.assets[q.assetId], opts = shuffled(q.options);
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' +
        '<figure style="margin:0 0 12px;text-align:center"><img src="assets/homeo-02/' + a.file + '" alt="' + esc(a.alt) + '" style="width:100%;max-width:340px;border-radius:12px"><figcaption class="small muted">' + esc(a.name) + '. A simplified model picture, not to scale.</figcaption></figure>' +
        '<h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + opts.map(function (o, k) { return '<button class="option" data-id="' + o.id + '"><span class="letter">' + 'ABCD'[k] + '</span>' + esc(o.text) + '</button>'; }).join('') + '</div><div id="p-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-id') === q.correctOptionId, right = q.options.filter(function (o) { return o.id === q.correctOptionId; })[0].text;
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-id') === q.correctOptionId) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: right, e: q.explanation });
          ctx.record({ id: q.id, objective: 'homeostasis', difficulty: 'apply' }, ok);
          if (r.i + 1 === r.list.length) ctx.complete('homeo2');
          document.getElementById('p-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(right)) + '</strong>' + esc(q.explanation) + '</div><button class="primary" id="p-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('p-next'); nb.focus(); nb.onclick = function () { r.i++; pics(); };
        };
      });
    }
    /* ---- compare two models ---- */
    function chart(rows) {
      var W = 520, Hh = 260, L = 46, R = 14, T = 16, B = 40, mx = 30, xs = rows.length - 1;
      function X(i) { return L + (W - L - R) * i / xs; } function Y(v) { return T + (Hh - T - B) * (1 - v / mx); }
      var g = '';
      for (var v = 0; v <= mx; v += 5) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#35406a" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="12" fill="#c8d8e2">' + v + '</text>';
      rows.forEach(function (r, i) { g += '<text x="' + X(i) + '" y="' + (Hh - B + 18) + '" text-anchor="middle" font-size="12" fill="#c8d8e2">' + r.step + '</text>'; });
      function line(k, col, dash, mark) {
        var p = rows.map(function (r, i) { return X(i) + ',' + Y(r[k].blood); }).join(' ');
        return '<polyline points="' + p + '" fill="none" stroke="' + col + '" stroke-width="3"' + (dash ? ' stroke-dasharray="8 5"' : '') + '/>' + rows.map(function (r, i) { var x = X(i), y = Y(r[k].blood); return mark === 'c' ? '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + col + '"/>' : '<rect x="' + (x - 5) + '" y="' + (y - 5) + '" width="10" height="10" fill="' + col + '"/>'; }).join('');
      }
      g += line('a', '#3ecf8e', false, 'c') + line('b', '#f5c537', true, 's');
      g += '<text x="' + ((L + W - R) / 2) + '" y="' + (Hh - 6) + '" text-anchor="middle" font-size="13" fill="#e8f0f6">Model step</text><text transform="translate(14 ' + ((T + Hh - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="13" fill="#e8f0f6">Blood pool (model glucose units)</text>';
      return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" style="width:100%;max-width:560px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="Line graph of the blood pool by step. Model A rises from 8 to 14 then falls back to 8. Model B rises every step from 8 to 25.">' + g + '</svg>' +
        '<p class="small" style="margin:6px 0 0"><span style="color:#3ecf8e;font-weight:800">● solid green line: Model A</span> &nbsp; <span style="color:#f5c537;font-weight:800">■ dashed yellow line: Model B</span></p>';
    }
    function models() {
      var M = D.model, r = st.mod || (st.mod = { ans: {}, qs: M.questions.slice() });
      var done = Object.keys(r.ans).length;
      var rows = M.rows;
      var table = '<div class="chart-table"><table><caption class="small muted" style="text-align:left;padding:8px 12px">Model glucose units in each pool. Every row adds up to ' + M.initialTotal + '.</caption><thead><tr><th scope="col">Step</th><th scope="col">A digestive</th><th scope="col">A blood</th><th scope="col">A cell</th><th scope="col">B digestive</th><th scope="col">B blood</th><th scope="col">B cell</th></tr></thead><tbody>' +
        rows.map(function (x) { return '<tr><td>' + x.step + '</td><td>' + x.a.digestive + '</td><td>' + x.a.blood + '</td><td>' + x.a.cell + '</td><td>' + x.b.digestive + '</td><td>' + x.b.blood + '</td><td>' + x.b.cell + '</td></tr>'; }).join('') + '</tbody></table></div>';
      var qh = M.questions.map(function (q, n) {
        var a = r.ans[q.id], fb = '';
        if (a) fb = '<div role="status" class="callout ' + (a.ok ? '' : 'err') + '"><strong>' + (a.ok ? 'Correct.' : 'Not quite.') + '</strong>' + esc(a.msg) + '</div>';
        var body;
        if (q.kind === 'number') body = '<div class="row"><label class="sr-only" for="q-' + q.id + '">Answer in ' + esc(q.unit) + '</label><input id="q-' + q.id + '" type="number" inputmode="numeric" style="max-width:140px"' + (a ? ' disabled' : '') + '><span class="muted small">' + esc(q.unit) + '</span><button data-n="' + q.id + '"' + (a ? ' disabled' : '') + '>Check</button></div>';
        else body = '<div class="quiz-options" role="group">' + q.options.map(function (o, k) { return '<button class="option' + (a ? (k === q.answer ? ' correct' : (k === a.pick ? ' wrong' : '')) : '') + '" data-c="' + q.id + '" data-k="' + k + '"' + (a ? ' disabled' : '') + '><span class="letter">' + 'ABCD'[k] + '</span>' + esc(o) + '</button>'; }).join('') + '</div>';
        return '<div class="card"><h3>' + (n + 1) + '. ' + esc(q.prompt) + '</h3>' + body + fb + '</div>';
      }).join('');
      shell('<section class="card"><h2>' + esc(M.title) + '</h2><p class="small muted">' + esc(M.disclaimer) + ' The line graph shows only the blood pool. The table has all three pools.</p><div class="row" style="align-items:flex-start;gap:16px"><div style="flex:1 1 320px">' + chart(rows) + '</div><div style="flex:1 1 320px">' + table + '</div></div></section>' + qh + (done === M.questions.length ? '<div class="callout" role="status"><strong>All four answered.</strong><button id="m-new" class="primary" style="margin-top:8px">Start over</button></div>' : ''));
      function rec(q, ok) { ctx.record({ id: 'homeo2-model-' + q.id, objective: 'data', difficulty: 'analyze' }, ok); if (Object.keys(r.ans).length === M.questions.length) ctx.complete('homeo2model'); }
      Array.prototype.forEach.call(document.querySelectorAll('[data-n]'), function (b) { b.onclick = function () { var q = M.questions.filter(function (x) { return x.id === b.getAttribute('data-n'); })[0], v = document.getElementById('q-' + q.id).value; if (v === '') return; var ok = +v === q.answer; r.ans[q.id] = { ok: ok, msg: (ok ? '' : 'The answer is ' + q.answer + ' ' + q.unit + '. ') + q.solution }; rec(q, ok); models(); }; });
      Array.prototype.forEach.call(document.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { var q = M.questions.filter(function (x) { return x.id === b.getAttribute('data-c'); })[0], k = +b.getAttribute('data-k'), ok = k === q.answer; r.ans[q.id] = { ok: ok, pick: k, msg: ok ? 'That matches the table and the graph.' : 'The answer is: ' + q.options[q.answer] }; rec(q, ok); models(); }; });
      var nb = document.getElementById('m-new'); if (nb) nb.onclick = function () { st.mod = null; models(); };
    }
    function go() { (st.tab === 'mod' ? models : pics)(); }
    go();
  }
  window.Homeo2 = { render: render, _t: { D: D, st: st } };
})();
