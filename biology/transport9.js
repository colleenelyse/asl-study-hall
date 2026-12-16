/* Biology Study Lab: Transport and Enzymes Lab (Unit 4), graphics batch 09.
   Pictures are illustrations; every number is invented; charts and models are drawn in code. */
(function () {
  'use strict';
  var D = window.TRANS9_DATA, st = { tab: 'pic', r: {}, ds: 0, sim: { t: 3, p: 3 } };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function img(id, w, reveal) { var a = (D.alts[id] || '').replace(/"/g, '&quot;'); return '<img src="assets/transport-09/' + id + '.jpg" alt="' + (reveal ? a : 'Illustrative image.') + '" style="width:100%;max-width:' + w + 'px;aspect-ratio:1/1;object-fit:contain;border-radius:12px;background:#12142a;display:block;margin:0 auto">'; }
  function render(ctx) {
    var esc = ctx.esc, course = ctx.course();
    var TABS = [['pic', 'Evidence from pictures'], ['graph', 'Graph detective'], ['osm', 'Osmosis challenge'], ['ind', 'Indicator detective'], ['enz', 'Enzyme explorer'], ['ext', 'Extra: transport, enzymes, molecules']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Transport and Enzymes Lab', 'Practice with cell membranes, osmosis, enzymes and food tests. The pictures are illustrations, every number is made up for practice, and the charts and models are drawn in code. Some tabs go beyond the required Prep study path, so check with your teacher. Untimed, with feedback after every answer.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); go(); }; });
    }
    function run(key, items) {
      var r = st.r[key];
      if (!r) r = st.r[key] = { list: shuffled(items), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) {
        shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + '<button class="primary" id="g-new">New round</button></section>');
        document.getElementById('g-new').onclick = function () { st.r[key] = null; go(); }; return;
      }
      var q = r.list[r.i], order = shuffled(q.opts.map(function (_, i) { return i; })), multi = q.kind === 'multi';
      var input = multi
        ? '<fieldset style="border:0;padding:0;margin:0"><legend class="small muted">Select every class the results support, or none.</legend>' + order.map(function (k) { return '<label class="option" style="display:flex;gap:10px;align-items:center;cursor:pointer"><input type="checkbox" value="' + k + '"> ' + esc(q.opts[k]) + '</label>'; }).join('') + '</fieldset><button class="primary" id="g-chk" style="margin-top:10px">Check results</button>'
        : '<div class="quiz-options" role="group">' + order.map(function (k, n) { return '<button class="option" data-id="' + k + '"><span class="letter">' + 'ABCDE'[n] + '</span>' + esc(q.opts[k]) + '</button>'; }).join('') + '</div>';
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' + (q.ctx ? q.ctx() : '') + '<h2>' + esc(q.prompt) + '</h2>' + input + '<div id="g-fb" aria-live="polite"></div></section>');
      function fin(ok, rt) {
        if (ok) r.score++; else r.missed.push({ a: rt, e: q.why });
        ctx.record({ id: 'trans9-' + q.id, objective: 'transport', difficulty: 'apply' }, ok);
        if (r.i + 1 === r.list.length) ctx.complete('trans9');
        document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong> ' + esc(q.why) + '</div><button class="primary" id="g-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
        ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
        if (q.after) q.after();
        var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
      }
      if (multi) {
        document.getElementById('g-chk').onclick = function () {
          var boxes = Array.prototype.slice.call(document.querySelectorAll('input[type=checkbox]')), sel = boxes.filter(function (b) { return b.checked; }).map(function (b) { return +b.value; }).sort(), ans = q.answer.slice().sort();
          boxes.forEach(function (b) { b.disabled = true; }); this.disabled = true;
          fin(sel.join() === ans.join(), ans.length ? ans.map(function (i) { return q.opts[i]; }).join(', ') : 'None of these classes is supported');
        };
      } else {
        var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
        btns.forEach(function (b) { b.onclick = function () { var ok = +b.getAttribute('data-id') === q.answer; btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === q.answer) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); }); fin(ok, q.opts[q.answer]); }; });
      }
    }
    function bank(tag) {
      return D.questions.filter(function (q) { return tag === 'core' ? q.courseTag === 'core-cell/observation' : q.courseTag !== 'core-cell/observation'; }).map(function (q) {
        return { id: q.id, kind: 'mc', prompt: q.prompt, opts: q.options, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<figure style="margin:0 0 12px;text-align:center">' + img(q.asset, 280) + '<figcaption class="small muted">Illustrative image. Not a real specimen photo, measurement or lab procedure.</figcaption></figure>'; } };
      });
    }
    /* ---- line chart with numeric x spacing ---- */
    function chart(ds, hi) {
      var W = 540, H = 300, L = 60, R = 16, T = 18, B = 54, xs = ds.rows.map(function (r) { return r.x; }), ys = ds.rows.map(function (r) { return r.y; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min(0, Math.floor(Math.min.apply(null, ys) / 5) * 5), y1 = Math.max(5, Math.ceil(Math.max.apply(null, ys) / 5) * 5), g = '', v;
      function X(a) { return L + (a - x0) / (x1 - x0) * (W - L - R); } function Y(a) { return H - B - (a - y0) / (y1 - y0) * (H - T - B); }
      for (v = y0; v <= y1; v += 5) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v === 0 ? '#98a0c5' : '#35406a') + '"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="13" fill="#c8d8e2">' + v + '</text>';
      ds.rows.forEach(function (r) { g += '<text x="' + X(r.x) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="13" fill="#c8d8e2">' + r.x + '</text>'; });
      g += '<polyline fill="none" stroke="#c8a9ff" stroke-width="3" points="' + ds.rows.map(function (r) { return X(r.x) + ',' + Y(r.y); }).join(' ') + '"/>';
      ds.rows.forEach(function (r, i) { var h = hi && hi.indexOf(i) >= 0; g += '<circle cx="' + X(r.x) + '" cy="' + Y(r.y) + '" r="' + (h ? 8 : 4.5) + '" fill="' + (h ? '#f9dfa0' : '#c8a9ff') + '" stroke="#15182e" stroke-width="1.5"/>'; });
      g += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="13" fill="#e8f0f6">' + esc(ds.xLabel) + '</text><text transform="translate(16 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" fill="#e8f0f6">' + esc(ds.yLabel) + '</text>';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:560px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="' + esc(ds.title) + '. Every plotted value is in the data table.">' + g + '</svg>';
    }
    function tbl(ds) { return '<table class="chart-table"><thead><tr><th scope="col">' + esc(ds.xLabel) + '</th><th scope="col">' + esc(ds.yLabel) + '</th></tr></thead><tbody>' + ds.rows.map(function (r) { return '<tr><td>' + r.x + '</td><td>' + r.y + '</td></tr>'; }).join('') + '</tbody></table>'; }
    function graph() {
      var ds = D.datasets[st.ds], key = 'graph' + st.ds;
      var items = ds.questions.map(function (q, i) { return { id: ds.id + i, kind: 'mc', prompt: q.prompt, opts: q.choices, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<div id="g-ch">' + chart(ds) + '</div><details style="margin:8px 0"><summary>Read the data table</summary>' + tbl(ds) + '</details>'; }, after: function () { document.getElementById('g-ch').innerHTML = chart(ds, q.highlight); } }; });
      run(key, items);
      var pc = document.querySelector('.card');
      if (pc) {
        pc.insertAdjacentHTML('afterbegin', '<label for="g-ds"><strong>Data set</strong></label> <select id="g-ds" style="max-width:100%">' + D.datasets.map(function (d, i) { return '<option value="' + i + '"' + (i === st.ds ? ' selected' : '') + '>' + esc(d.title) + '</option>'; }).join('') + '</select><p class="small muted">' + esc(ds.intro) + ' ' + esc(D.disclosure) + '</p>');
        document.getElementById('g-ds').onchange = function () { st.ds = +this.value; go(); };
      }
    }
    /* ---- osmosis model, drawn in code ---- */
    function model(s) {
      var W = 320, H = 180, g = '', i, seed = 7, out = s.outside, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      g += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#12142a" stroke="#35406a"/>';
      g += '<rect x="90" y="30" width="140" height="120" rx="' + (s.cellType === 'plant' ? 8 : 55) + '" fill="#1d2a52" stroke="' + (s.cellType === 'plant' ? '#6fcf97' : '#ff8a80') + '" stroke-width="' + (s.cellType === 'plant' ? 5 : 3) + '"/>';
      var inside = 8, outside = out === 'hypotonic' ? 3 : out === 'hypertonic' ? 14 : 8;
      for (i = 0; i < inside; i++) g += '<circle cx="' + (106 + rnd() * 108) + '" cy="' + (46 + rnd() * 88) + '" r="5" fill="#f9c74f"/>';
      for (i = 0; i < outside; i++) { var x = rnd() * 280 + 20, y = rnd() * 150 + 15; if (x > 82 && x < 238 && y > 22 && y < 158) x = x < 160 ? 40 + rnd() * 30 : 250 + rnd() * 50; g += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#f9c74f"/>'; }
      g += '<text x="10" y="18" font-size="12" fill="#c8d8e2">Yellow dots: solute that cannot cross</text>';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:340px;height:auto" role="img" aria-label="Model: ' + inside + ' solute particles inside the cell and ' + outside + ' outside. The solute cannot cross. Water can.">' + g + '</svg><p class="small muted">Model: ' + inside + ' solute dots inside, ' + outside + ' outside. Water crosses freely, the dots cannot. Not to scale.</p>';
    }
    function osm() {
      var items = D.osmosis.map(function (s) {
        return { id: s.id, kind: 'mc', prompt: 'Predict the net movement of water.', opts: ['Net water movement into the cell', 'Net water movement out of the cell', 'No net water movement'], answer: { 'in': 0, 'out': 1, 'no-net': 2 }[s.answer], why: s.explanation, ctx: function () { return '<h3>' + (s.cellType === 'plant' ? 'Plant cell' : 'Animal cell') + '</h3><p>' + esc(s.description) + '</p>' + model(s); }, after: function () { document.getElementById('g-fb').insertAdjacentHTML('afterbegin', '<figure style="margin:0 0 10px;text-align:center">' + img(s.image, 240, true) + '<figcaption class="small muted">Illustration of cell states, not a measured result.</figcaption></figure>'); } };
      });
      run('osm', items);
    }
    function ind() {
      var items = D.samples.map(function (s) {
        return { id: s.id, kind: 'multi', prompt: s.name + ': which classes do the results support?', opts: D.indicators.map(function (x) { return x.detects; }), answer: s.present.map(function (p) { return D.indicators.findIndex(function (x) { return x.id === p; }); }), why: 'A positive result supports that class under these simulated conditions. A negative result means "not detected here", not proof it is absent, and foods are mixtures.',
          ctx: function () { return '<p class="small muted">Simulated results; colors are given in words too.</p><table class="chart-table"><thead><tr><th scope="col">Test</th><th scope="col">Color seen</th></tr></thead><tbody>' + D.indicators.map(function (x) { return '<tr><th scope="row">' + esc(x.name) + '</th><td>' + esc(s.results[x.id] === 'positive' ? x.positive : x.negative) + '</td></tr>'; }).join('') + '</tbody></table><details style="margin:8px 0"><summary>Reference: what each color means</summary><ul class="teach">' + D.indicators.map(function (x) { return '<li><strong>' + esc(x.name) + '</strong>: ' + esc(x.negative) + ' = not detected; ' + esc(x.positive) + ' = ' + esc(x.detects) + ' detected.</li>'; }).join('') + '</ul></details>'; } };
      });
      run('ind', items);
    }
    function enz() {
      var T = D.datasets[1], P = D.datasets[2], s = st.sim;
      function line(ds, idx) { return '<p><strong>' + esc(ds.xLabel) + ':</strong> ' + ds.rows[idx].x + ' &nbsp; <strong>Rate:</strong> ' + ds.rows[idx].y + ' ' + esc(ds.yUnit) + '</p>' + chart(ds, [idx]); }
      shell('<section class="card"><h2>Enzyme explorer</h2><p class="small muted">A simulated enzyme. Move the slider to a tested value and watch the rate. These model numbers are invented, not lab findings, and other enzymes have different optimums. Temperature and pH are tested one at a time, with everything else held constant.</p>' +
        '<h3>Temperature model</h3><label for="e-t">Tested temperature</label><input id="e-t" type="range" min="0" max="' + (T.rows.length - 1) + '" value="' + s.t + '" step="1" style="width:100%">' + '<div id="e-tc">' + line(T, s.t) + '</div>' +
        '<h3>pH model</h3><label for="e-p">Tested pH</label><input id="e-p" type="range" min="0" max="' + (P.rows.length - 1) + '" value="' + s.p + '" step="1" style="width:100%">' + '<div id="e-pc">' + line(P, s.p) + '</div>' +
        '<div class="callout info"><strong>Think:</strong> The graph shows what happened to the rate. Saying the enzyme changed shape is an explanation, which the graph does not prove. Predicting a value you did not test is a prediction.</div></section>');
      document.getElementById('e-t').oninput = function () { s.t = +this.value; document.getElementById('e-tc').innerHTML = line(T, s.t); };
      document.getElementById('e-p').oninput = function () { s.p = +this.value; document.getElementById('e-pc').innerHTML = line(P, s.p); };
    }
    function go() {
      if (st.tab === 'pic') run('pic', bank('core'));
      else if (st.tab === 'graph') graph();
      else if (st.tab === 'osm') osm();
      else if (st.tab === 'ind') ind();
      else if (st.tab === 'enz') enz();
      else run('ext', bank('ext'));
    }
    go();
  }
  window.Trans9 = { render: render };
})();
