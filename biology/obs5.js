/* Biology Study Lab: Observation Lab (Unit 4), graphics batch 05. Three untimed parts:
   Evidence from pictures (qualitative, quantitative, prediction, explanation), Data lab (graphs and tables drawn in code), Extra: transport.
   All data are fictional practice data, and the pictures are illustrations. */
(function () {
  'use strict';
  var D = window.OBS5_DATA, st = { tab: 'pic', r: {}, ds: 0, dq: null };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function img(id, w) { var a = D.assets[id]; return '<img src="assets/obs-05/' + a.file + '" alt="' + a.alt.replace(/"/g, '&quot;') + '" style="width:100%;max-width:' + w + 'px;aspect-ratio:1/1;object-fit:cover;border-radius:12px;background:#12142a">'; }
  function render(ctx) {
    var esc = ctx.esc, course = ctx.course();
    var TABS = [['pic', 'Evidence from pictures'], ['data', 'Data lab'], ['ext', 'Extra: transport']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Observation Lab', 'Practice telling apart what you can see (qualitative), what was measured (quantitative), predictions and explanations. The pictures are illustrations, and the numbers are made up for practice. Untimed, with feedback after every answer.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); go(); }; });
    }
    function done(r, again) {
      shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + '<button class="primary" id="o-new">New round</button></section>');
      document.getElementById('o-new').onclick = again;
    }
    function ask(r, key, q, opts, ans, withPic) {
      var body = (withPic ? '<figure style="margin:0 0 12px;text-align:center">' + img(q.asset, 360) + '<figcaption class="small muted">Illustrative image; data supplied separately. ' + esc(D.assets[q.asset].limit) + '</figcaption></figure>' : '') + '<h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + opts.map(function (o, k) { return '<button class="option" data-id="' + o.id + '"><span class="letter">' + 'ABCD'[k] + '</span>' + esc(o.t) + '</button>'; }).join('') + '</div>';
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' + body + '<div id="o-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-id') === String(ans), rt = opts.filter(function (o) { return String(o.id) === String(ans); })[0].t;
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-id') === String(ans)) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: rt, e: q.feedback });
          ctx.record({ id: 'obs5-' + q.id, objective: 'data', difficulty: 'analyze' }, ok);
          if (r.i + 1 === r.list.length) ctx.complete('obs5');
          document.getElementById('o-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong>' + esc(q.feedback) + '</div><button class="primary" id="o-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('o-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
        };
      });
    }
    function pics(ext) {
      var key = (ext ? 'ext' : 'pic') + course, r = st.r[key];
      if (!r) r = st.r[key] = { list: shuffled(D.questions.filter(function (q) { return ext ? q.course.indexOf('extension') >= 0 : (q.course.indexOf(course) >= 0 && q.course.indexOf('extension') < 0); })), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) { done(r, function () { st.r[key] = null; go(); }); return; }
      var q = r.list[r.i], opts = shuffled(q.choices.map(function (t, i) { return { t: t, id: i }; }));
      var note = ext ? '<div class="callout info"><strong>Extra practice.</strong>These transport ideas may go beyond what is on your final. Check with your teacher.</div>' : '';
      ask(r, key, q, opts, q.correctIndex, true);
      if (note) document.querySelector('main .card').insertAdjacentHTML('afterbegin', note);
    }
    /* ---- data lab ---- */
    function lineChart(s) {
      var W = 520, H = 260, L = 50, R = 14, T = 16, B = 44, v = s.series[0].values, xs = v.length - 1, mx = Math.ceil(Math.max.apply(null, v) / 20) * 20, mn = 0, step = mx / 5;
      function X(i) { return L + (W - L - R) * i / xs; } function Y(a) { return T + (H - T - B) * (1 - (a - mn) / (mx - mn)); }
      var g = '', k;
      for (k = 0; k <= 5; k++) { var a = Math.round(step * k * 10) / 10; g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(a) + '" y2="' + Y(a) + '" stroke="#35406a"/><text x="' + (L - 6) + '" y="' + (Y(a) + 4) + '" text-anchor="end" font-size="12" fill="#c8d8e2">' + a + '</text>'; }
      s.x.forEach(function (x, i) { g += '<text x="' + X(i) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="11" fill="#c8d8e2">' + esc(String(x)) + '</text>'; });
      g += '<polyline points="' + v.map(function (a, i) { return X(i) + ',' + Y(a); }).join(' ') + '" fill="none" stroke="#3ecf8e" stroke-width="3"/>' + v.map(function (a, i) { return '<circle cx="' + X(i) + '" cy="' + Y(a) + '" r="5" fill="#3ecf8e"/><text x="' + X(i) + '" y="' + (Y(a) - 10) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#e8f0f6">' + a + '</text>'; }).join('');
      g += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="13" fill="#e8f0f6">' + esc(s.xName + (s.xUnit ? ' (' + s.xUnit + ')' : '')) + '</text><text transform="translate(13 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="13" fill="#e8f0f6">' + esc(s.yName + ' (' + s.yUnit + ')') + '</text>';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:560px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="' + esc(s.title) + '. Line graph. See the table for every value.">' + g + '</svg>';
    }
    function barChart(s) {
      var W = 520, H = 260, L = 50, R = 14, T = 16, B = 44, mx = 6, cols = ['#8d96c4', '#3ecf8e'];
      function Y(a) { return T + (H - T - B) * (1 - a / mx); }
      var g = '', k, gw = (W - L - R) / s.x.length;
      for (k = 0; k <= 6; k++) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(k) + '" y2="' + Y(k) + '" stroke="#35406a"/><text x="' + (L - 6) + '" y="' + (Y(k) + 4) + '" text-anchor="end" font-size="12" fill="#c8d8e2">' + k + '</text>';
      s.x.forEach(function (x, i) { g += '<text x="' + (L + gw * (i + 0.5)) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="12" fill="#c8d8e2">' + esc(x) + '</text>'; s.series.forEach(function (se, j) { var bx = L + gw * i + gw * (0.15 + 0.35 * j), bh = (H - T - B) * se.values[i] / mx; g += '<rect x="' + bx + '" y="' + (Y(se.values[i])) + '" width="' + gw * 0.3 + '" height="' + bh + '" fill="' + cols[j] + '"/><text x="' + (bx + gw * 0.15) + '" y="' + (Y(se.values[i]) - 4) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#e8f0f6">' + se.values[i] + '</text>'; }); });
      g += '<text transform="translate(13 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="13" fill="#e8f0f6">' + esc(s.yName + ' (' + s.yUnit + ')') + '</text>';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:560px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="' + esc(s.title) + '. Bar graph. See the table for every value.">' + g + '</svg><p class="small" style="margin:6px 0 0"><span style="color:#8d96c4;font-weight:800">■ grey: before</span> &nbsp; <span style="color:#3ecf8e;font-weight:800">■ green: after</span></p>';
    }
    function table(s) {
      var bar = s.chartType === 'bar';
      return '<div class="chart-table"><table><caption class="small muted" style="text-align:left;padding:8px 12px">' + esc(s.title) + '. ' + esc(s.yName) + ' in ' + esc(s.yUnit) + '.</caption><thead><tr><th scope="col">' + esc(s.xName) + '</th>' + s.series.map(function (se) { return '<th scope="col">' + esc(se.label) + '</th>'; }).join('') + '</tr></thead><tbody>' + s.x.map(function (x, i) { return '<tr><td>' + esc(String(x)) + (!bar && s.xUnit ? ' ' + esc(s.xUnit) : '') + '</td>' + s.series.map(function (se) { return '<td>' + se.values[i] + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    function dataQs(s) {
      var v = s.series[0].values, n = v.length, out = [], xl = function (i) { return String(s.x[i]) + (s.xUnit ? ' ' + s.xUnit : ''); };
      if (s.chartType === 'bar') {
        var b = s.series[0].values, a = s.series[1].values;
        out.push({ kind: 'num', prompt: 'What was the change in mass of the strip in ' + s.x[0] + '? (Use a minus sign for a decrease.)', answer: Math.round((a[0] - b[0]) * 10) / 10, unit: s.yUnit, why: 'After minus before: ' + a[0] + ' − ' + b[0] + ' = ' + (Math.round((a[0] - b[0]) * 10) / 10) + ' ' + s.yUnit + '.' });
        out.push({ kind: 'num', prompt: 'What was the change in mass of the strip in ' + s.x[1] + '? (Use a minus sign for a decrease.)', answer: Math.round((a[1] - b[1]) * 10) / 10, unit: s.yUnit, why: 'After minus before: ' + a[1] + ' − ' + b[1] + ' = ' + (Math.round((a[1] - b[1]) * 10) / 10) + ' ' + s.yUnit + '.' });
        out.push({ kind: 'mc', prompt: 'Which strip gained mass?', opts: [s.x[0], s.x[1], 'Both gained mass', 'Neither changed'], answer: 0, why: 'The strip in ' + s.x[0] + ' went from ' + b[0] + ' to ' + a[0] + ' ' + s.yUnit + '. This is a measured (quantitative) result.' });
        return out;
      }
      var hi = v.indexOf(Math.max.apply(null, v)), ch = Math.round((v[n - 1] - v[0]) * 10) / 10;
      var labs = []; s.x.forEach(function (x, i) { labs.push(i); });
      var wrong = shuffled(labs.filter(function (i) { return i !== hi; })).slice(0, 3);
      out.push({ kind: 'mc', prompt: 'When was the ' + s.yName.toLowerCase() + ' the highest?', opts: [xl(hi)].concat(wrong.map(xl)), answer: 0, why: 'The highest value is ' + v[hi] + ' ' + s.yUnit + ' at ' + xl(hi) + '.' });
      out.push({ kind: 'num', prompt: 'What was the change in ' + s.yName.toLowerCase() + ' from ' + xl(0) + ' to ' + xl(n - 1) + '? (Use a minus sign for a decrease.)', answer: ch, unit: s.yUnit, why: 'Last value minus first value: ' + v[n - 1] + ' − ' + v[0] + ' = ' + ch + ' ' + s.yUnit + '.' });
      var shapes = ['It rises, then falls back close to where it started.', 'It falls at every step, by smaller amounts each time.', 'It rises at every step.', 'It stays the same.'], dec = true, k;
      for (k = 1; k < n; k++) if (!(v[k] < v[k - 1])) dec = false;
      var sh = (hi > 0 && hi < n - 1 && Math.abs(v[n - 1] - v[0]) <= 0.15 * (v[hi] - v[0])) ? 0 : (dec ? 1 : 0);
      out.push({ kind: 'mc', prompt: 'Which sentence best describes the pattern in the graph?', opts: [shapes[sh]].concat(shapes.filter(function (_, i) { return i !== sh; })), answer: 0, why: 'Look at the whole graph. ' + (sh === 0 ? 'The values go up to a peak and then come back down near the start.' : 'Each value is lower than the one before, and the drops get smaller.') });
      return out;
    }
    function data() {
      var ds = D.datasets.filter(function (s) { return s.course.indexOf(course) >= 0 || s.course.indexOf('extension') >= 0; }), s = ds[Math.min(st.ds, ds.length - 1)];
      var key = 'dq-' + s.id, qs = st.r[key] || (st.r[key] = dataQs(s).map(function (q) { if (q.kind === 'mc') q.ord = shuffled(q.opts.map(function (_, i) { return i; })); return { q: q, res: null }; }));
      var picker = '<div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap">' + ds.map(function (x, i) { return '<button data-ds="' + i + '" class="' + (x === s ? 'primary' : '') + '">' + esc(x.title) + (x.course.indexOf('extension') >= 0 ? ' (extra)' : '') + '</button>'; }).join('') + '</div>';
      var qh = qs.map(function (it, n) {
        var q = it.q, res = it.res, fb = res ? '<div role="status" class="callout ' + (res.ok ? '' : 'err') + '"><strong>' + (res.ok ? 'Correct.' : 'Not quite.') + '</strong>' + esc(q.why) + '</div>' : '', body;
        if (q.kind === 'num') body = '<div class="row"><label class="sr-only" for="dq' + n + '">Answer in ' + esc(q.unit) + '</label><input id="dq' + n + '" type="number" step="any" inputmode="decimal" style="max-width:140px"' + (res ? ' disabled' : '') + '><span class="muted small">' + esc(q.unit) + '</span><button data-n="' + n + '"' + (res ? ' disabled' : '') + '>Check</button></div>';
        else body = '<div class="quiz-options" role="group">' + q.ord.map(function (k) { return { t: q.opts[k], k: k }; }).map(function (o, idx) { return '<button class="option' + (res ? (o.k === q.answer ? ' correct' : (o.k === res.pick ? ' wrong' : '')) : '') + '" data-c="' + n + '" data-k="' + o.k + '"' + (res ? ' disabled' : '') + '><span class="letter">' + 'ABCD'[idx] + '</span>' + esc(o.t) + '</button>'; }).join('') + '</div>';
        return '<div class="card"><h3>' + (n + 1) + '. ' + esc(q.prompt) + '</h3>' + body + fb + '</div>';
      }).join('');
      shell(picker + '<section class="card"><h2>' + esc(s.title) + '</h2><p class="small muted">' + esc(D.notice) + ' ' + esc(s.note || '') + '</p><div class="row" style="align-items:flex-start;gap:16px"><div style="flex:1 1 320px">' + (s.chartType === 'bar' ? barChart(s) : lineChart(s)) + '</div><div style="flex:1 1 280px">' + table(s) + '</div></div>' + (s.asset ? '<div style="margin-top:10px;text-align:center">' + img(s.asset, 240) + '<p class="small muted">Illustrative image; data supplied separately.</p></div>' : '') + '</section>' + qh);
      function rec(q, ok) { ctx.record({ id: 'obs5-data-' + s.id + '-' + q.prompt.slice(0, 20), objective: 'data', difficulty: 'analyze' }, ok); if (qs.every(function (x) { return x.res; })) ctx.complete('obs5data'); }
      Array.prototype.forEach.call(document.querySelectorAll('[data-ds]'), function (b) { b.onclick = function () { st.ds = +b.getAttribute('data-ds'); data(); }; });
      Array.prototype.forEach.call(document.querySelectorAll('[data-n]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-n'), it = qs[n], v = document.getElementById('dq' + n).value; if (v === '') return; var ok = Math.abs(+v - it.q.answer) < 0.01; it.res = { ok: ok }; rec(it.q, ok); data(); }; });
      Array.prototype.forEach.call(document.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { var n = +b.getAttribute('data-c'), it = qs[n], k = +b.getAttribute('data-k'), ok = k === it.q.answer; it.res = { ok: ok, pick: k }; rec(it.q, ok); data(); }; });
    }
    function go() { if (st.tab === 'data') data(); else pics(st.tab === 'ext'); }
    go();
  }
  window.Obs5 = { render: render, _t: { D: D, st: st } };
})();
