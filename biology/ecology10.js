/* Biology Study Lab: Meadow Ecology Lab (Unit 4, optional extension), graphics batch 10.
   Pictures are illustrations; every number is invented; webs, charts, pyramids and the sandbox are drawn in code. */
(function () {
  'use strict';
  var D = window.ECO10_DATA, st = { tab: 'pic', r: {}, ds: 0, sb: { r: 0.4, K: 100, step: 0 }, sel: [] };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function img(id, w, reveal) { var a = (D.alts[id] || '').replace(/"/g, '&quot;'); return '<img src="assets/ecology-10/' + id + '.jpg" alt="' + (reveal ? a : 'Illustrative image.') + '" style="width:100%;max-width:' + w + 'px;aspect-ratio:1/1;object-fit:contain;border-radius:12px;background:#12142a;display:block;margin:0 auto">'; }
  function orgs() { var o = {}; D.organisms.forEach(function (x) { o[x.id] = x; }); return o; }
  function popSeries(r, K, steps) { var v = [10], i, n; for (i = 0; i < steps; i++) { n = v[v.length - 1]; v.push(n + r * n * (1 - n / K)); } return v; }
  function render(ctx) {
    var esc = ctx.esc, O = orgs();
    var TABS = [['pic', 'Evidence from pictures'], ['web', 'Food web builder'], ['role', 'Ecosystem roles'], ['graph', 'Population graphs'], ['sand', 'Population sandbox'], ['en', 'Energy pyramid']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Meadow Ecology Lab (optional)', 'Optional extra practice on food webs, populations and energy. Check with your teacher whether ecology is on your final. The organisms are illustrations, the feeding links are a made-up meadow model, every number is invented, and the webs, graphs and pyramids are drawn in code. Untimed, with feedback after every answer.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); st.sel = []; go(); }; });
    }
    /* items: {id,kind:'mc'|'link',prompt,opts,answer,why,ctx,after,review} */
    function run(key, items, extra) {
      var r = st.r[key];
      if (!r) r = st.r[key] = { list: shuffled(items), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) {
        shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + (extra ? extra() : '') + '<button class="primary" id="g-new">New round</button></section>');
        document.getElementById('g-new').onclick = function () { st.r[key] = null; go(); }; return;
      }
      var q = r.list[r.i], input;
      if (q.kind === 'link') {
        var live = D.organisms.filter(function (o) { return o.role !== 'Decomposer'; });
        input = '<p class="small muted">Tap the food first, then the animal that eats it. Arrows point from food to eater, the direction energy moves. Tap a chosen card again to undo.</p><div class="quiz-options" role="group" aria-label="Organisms">' + shuffled(live).map(function (o) { return '<button class="option" data-o="' + o.id + '" aria-pressed="false">' + esc(o.name) + '</button>'; }).join('') + '</div><p id="l-sel" class="small" aria-live="polite">Nothing chosen yet.</p><button class="primary" id="l-chk" disabled>Check the arrow</button>';
      } else {
        var order = shuffled(q.opts.map(function (_, i) { return i; }));
        input = '<div class="quiz-options" role="group">' + order.map(function (k, n) { return '<button class="option" data-id="' + k + '"><span class="letter">' + 'ABCDE'[n] + '</span>' + esc(q.opts[k]) + '</button>'; }).join('') + '</div>';
      }
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' + (q.ctx ? q.ctx() : '') + '<h2>' + esc(q.prompt) + '</h2>' + input + '<div id="g-fb" aria-live="polite"></div></section>');
      function fin(ok, rt) {
        if (ok) r.score++; else r.missed.push({ a: rt, e: q.why });
        ctx.record({ id: 'eco10-' + q.id, objective: 'ecology', difficulty: 'apply' }, ok);
        if (r.i + 1 === r.list.length) ctx.complete('eco10');
        document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong> ' + esc(q.why) + '</div><div id="g-extra"></div><button class="primary" id="g-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
        ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
        if (q.after) q.after();
        var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { r.i++; st.sel = []; go(); };
      }
      if (q.kind === 'link') {
        var tiles = Array.prototype.slice.call(document.querySelectorAll('[data-o]')), chk = document.getElementById('l-chk');
        function sync() {
          tiles.forEach(function (t) { var on = st.sel.indexOf(t.getAttribute('data-o')) >= 0; t.classList.toggle('active', on); t.setAttribute('aria-pressed', on); });
          document.getElementById('l-sel').textContent = st.sel.length === 0 ? 'Nothing chosen yet.' : st.sel.length === 1 ? 'Food: ' + O[st.sel[0]].name + '. Now choose the eater.' : O[st.sel[0]].name + ' → ' + O[st.sel[1]].name;
          chk.disabled = st.sel.length !== 2;
        }
        tiles.forEach(function (t) { t.onclick = function () { var id = t.getAttribute('data-o'), k = st.sel.indexOf(id); if (k >= 0) st.sel.splice(k, 1); else if (st.sel.length < 2) st.sel.push(id); sync(); }; });
        chk.onclick = function () {
          var ok = st.sel[0] === q.answer[0] && st.sel[1] === q.answer[1];
          tiles.forEach(function (t) { t.disabled = true; var id = t.getAttribute('data-o'); if (id === q.answer[0] || id === q.answer[1]) t.classList.add('correct'); else if (st.sel.indexOf(id) >= 0) t.classList.add('wrong'); }); chk.disabled = true;
          fin(ok, O[q.answer[0]].name + ' → ' + O[q.answer[1]].name);
        };
      } else {
        var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
        btns.forEach(function (b) { b.onclick = function () { var ok = +b.getAttribute('data-id') === q.answer; btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === q.answer) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); }); fin(ok, q.opts[q.answer]); }; });
      }
    }
    function picItems() {
      return D.questions.map(function (q) { return { id: q.id, kind: 'mc', prompt: q.prompt, opts: q.options, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<figure style="margin:0 0 12px;text-align:center">' + img(q.asset, 280) + '<figcaption class="small muted">Illustrative image. Not a real survey, photo of a measured site or species plate.</figcaption></figure>'; } }; });
    }
    function roleItems() {
      return D.roleChallenges.map(function (q) { return { id: q.id, kind: 'mc', prompt: q.prompt, opts: q.choices, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<figure style="margin:0 0 12px;text-align:center">' + img(q.asset, 240) + '</figure>'; }, after: function () { document.getElementById('g-extra').innerHTML = '<p class="small muted">' + esc(D.alts[q.asset] || '') + '</p>'; } }; });
    }
    /* ---- food web drawn in code ---- */
    function webSvg() {
      var pos = { grass: [90, 40], clover: [90, 120], grasshopper: [250, 30], rabbit: [250, 110], mouse: [250, 190], bird: [410, 40], hawk: [560, 120] }, short = { grass: 'Grass', clover: 'Clover', grasshopper: 'Grasshopper', rabbit: 'Rabbit', mouse: 'Meadow rodent', bird: 'Insect bird', hawk: 'Hawk' }, g = '<defs><marker id="arw" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#c8a9ff"/></marker></defs>';
      D.foodWeb.links.forEach(function (l) { var a = pos[l.from], b = pos[l.to], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy); g += '<line x1="' + (a[0] + dx / d * 48) + '" y1="' + (a[1] + dy / d * 18) + '" x2="' + (b[0] - dx / d * 52) + '" y2="' + (b[1] - dy / d * 22) + '" stroke="#c8a9ff" stroke-width="2" marker-end="url(#arw)"/>'; });
      Object.keys(pos).forEach(function (k) { var p = pos[k]; g += '<rect x="' + (p[0] - 46) + '" y="' + (p[1] - 16) + '" width="92" height="32" rx="8" fill="#1d2a52" stroke="#6fcf97"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-size="12" fill="#e8f0f6">' + short[k] + '</text>'; });
      return '<svg viewBox="0 0 640 230" style="width:100%;max-width:660px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="Meadow food web. Every feeding link is listed in the text below.">' + g + '</svg>';
    }
    function webReview() {
      return '<h3>The whole meadow web</h3>' + webSvg() + '<ul class="teach">' + D.foodWeb.links.map(function (l) { return '<li>' + esc(O[l.from].name) + ' → ' + esc(O[l.to].name) + '. ' + esc(l.why) + '</li>'; }).join('') + '</ul><p class="small muted">' + esc(D.foodWeb.arrowConvention) + ' ' + esc(D.foodWeb.decomposition) + '</p>';
    }
    function webItems() { return D.foodWeb.challenges.map(function (c, i) { return { id: 'web' + i, kind: 'link', prompt: c.prompt, answer: c.answer, why: (D.foodWeb.links.filter(function (l) { return l.from === c.answer[0] && l.to === c.answer[1]; })[0] || {}).why || 'This link is in the model.' }; }); }
    /* ---- charts ---- */
    function chart(ds, hi) {
      var W = 540, H = 300, L = 60, R = 16, T = 18, B = 54, all = [], x0 = Math.min.apply(null, ds.x), x1 = Math.max.apply(null, ds.x), g = '', v, step;
      ds.series.forEach(function (s) { all = all.concat(s.values); });
      var ymax = Math.max.apply(null, all); step = ymax > 60 ? 20 : 10; ymax = Math.ceil(ymax / step) * step;
      function X(a) { return L + (a - x0) / (x1 - x0) * (W - L - R); } function Y(a) { return H - B - a / ymax * (H - T - B); }
      for (v = 0; v <= ymax; v += step) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v === 0 ? '#98a0c5' : '#35406a') + '"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="13" fill="#c8d8e2">' + v + '</text>';
      ds.x.forEach(function (a) { g += '<text x="' + X(a) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="12" fill="#c8d8e2">' + a + '</text>'; });
      var cols = ['#c8a9ff', '#7fd6a2'];
      ds.series.forEach(function (s, k) {
        g += '<polyline fill="none" stroke="' + cols[k] + '" stroke-width="3"' + (k ? ' stroke-dasharray="8 5"' : '') + ' points="' + s.values.map(function (a, i) { return X(ds.x[i]) + ',' + Y(a); }).join(' ') + '"/>';
        s.values.forEach(function (a, i) { var h = hi && hi.indexOf(i) >= 0, cx = X(ds.x[i]), cy = Y(a), rr = h ? 8 : 5; g += k ? '<rect x="' + (cx - rr) + '" y="' + (cy - rr) + '" width="' + rr * 2 + '" height="' + rr * 2 + '" fill="' + (h ? '#f9dfa0' : cols[k]) + '" stroke="#15182e" stroke-width="1.5"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="' + (h ? '#f9dfa0' : cols[k]) + '" stroke="#15182e" stroke-width="1.5"/>'; });
      });
      g += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="13" fill="#e8f0f6">' + esc(ds.xLabel) + '</text><text transform="translate(16 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" fill="#e8f0f6">' + esc(ds.yLabel) + '</text>';
      var leg = ds.series.length > 1 ? '<p class="small" style="margin:6px 0 0">' + ds.series.map(function (s, k) { return '<span style="color:' + cols[k] + ';font-weight:800">' + (k ? '■ dashed square: ' : '● solid circle: ') + esc(s.label) + '</span>'; }).join(' &nbsp; ') + '</p>' : '';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:560px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="' + esc(ds.title) + '. Every plotted value is in the data table.">' + g + '</svg>' + leg;
    }
    function tbl(ds, upto) {
      var n = upto === undefined ? ds.x.length : upto + 1;
      return '<div style="overflow-x:auto"><table class="chart-table"><thead><tr><th scope="col">' + esc(ds.xLabel) + '</th>' + ds.series.map(function (s) { return '<th scope="col">' + esc(s.label) + '</th>'; }).join('') + '</tr></thead><tbody>' + ds.x.slice(0, n).map(function (a, i) { return '<tr><td>' + a + '</td>' + ds.series.map(function (s) { return '<td>' + s.values[i] + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
    function graph() {
      var ds = D.datasets[st.ds], key = 'graph' + st.ds;
      var items = ds.questions.map(function (q, i) { return { id: ds.id + i, kind: 'mc', prompt: q.prompt, opts: q.choices, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<div id="g-ch">' + chart(ds) + '</div><details style="margin:8px 0"><summary>Read the data table</summary>' + tbl(ds) + '</details>'; }, after: function () { document.getElementById('g-ch').innerHTML = chart(ds, q.highlight); } }; });
      run(key, items);
      var pc = document.querySelector('.card');
      if (pc) {
        pc.insertAdjacentHTML('afterbegin', '<label for="g-ds"><strong>Data set</strong></label> <select id="g-ds" style="max-width:100%">' + D.datasets.map(function (d, i) { return '<option value="' + i + '"' + (i === st.ds ? ' selected' : '') + '>' + esc(d.title) + '</option>'; }).join('') + '</select><p class="small muted">' + esc(ds.description) + ' ' + esc(D.disclosure) + '</p>');
        document.getElementById('g-ds').onchange = function () { st.ds = +this.value; go(); };
      }
    }
    /* ---- sandbox ---- */
    function sand() {
      var s = st.sb, sel = popSeries(s.r, s.K, 12), base = popSeries(s.r, 100, 12), x = [], i;
      for (i = 0; i <= s.step; i++) x.push(i);
      var ds = { title: 'Modeled rodent population', xLabel: 'Model time step', yLabel: 'Modeled population (individuals)', x: x, series: [{ label: 'Carrying capacity ' + s.K, values: sel.slice(0, s.step + 1).map(function (v) { return Math.round(v * 10) / 10; }) }].concat(s.K !== 100 ? [{ label: 'Comparison, capacity 100', values: base.slice(0, s.step + 1).map(function (v) { return Math.round(v * 10) / 10; }) }] : []) };
      var rs = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], ks = [40, 60, 80, 100, 120, 140, 160];
      var chartHtml = s.step === 0 ? '<p>Press <strong>Step forward</strong> to see the population change one step at a time. Start: 10 individuals.</p>' : chart(Object.assign({}, ds, { x: x.length > 1 ? x : [0, 1] }));
      shell('<section class="card"><h2>Population sandbox</h2><p class="small muted">A simple made-up model: each step the population grows by (growth rate × population × room left). Real populations also have predators, disease, moving in and out and chance, so they can behave differently. Changing a setting starts over.</p>' +
        '<div class="row" style="gap:14px;flex-wrap:wrap"><label>Growth rate <select id="s-r">' + rs.map(function (v) { return '<option' + (v === s.r ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label><label>Carrying capacity <select id="s-k">' + ks.map(function (v) { return '<option' + (v === s.K ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="row" style="gap:10px;margin:10px 0"><button id="s-back"' + (s.step ? '' : ' disabled') + '>Step back</button><button class="primary" id="s-fwd"' + (s.step >= 12 ? ' disabled' : '') + '>Step forward</button><button id="s-reset">Start over</button><span class="counter">Step ' + s.step + ' of 12</span></div>' +
        '<div id="s-ch">' + chartHtml + '</div>' + (s.step ? '<details open style="margin:8px 0"><summary>Data table (rounded)</summary>' + tbl(ds) + '</details>' : '') +
        '<div role="status" class="callout info" id="s-note">' + (s.step >= 12 ? 'At step 12 the population is about ' + Math.round(sel[12]) + '. ' + (sel[12] >= 0.9 * s.K ? 'It has leveled off near the carrying capacity of ' + s.K + '.' : 'It is still growing toward the carrying capacity of ' + s.K + ', and a higher growth rate would get there sooner.') + (s.K !== 100 ? ' The comparison line keeps capacity 100 so you can see what the capacity changes.' : '') : 'Try predicting the next step before you press the button. Growth is fastest in the middle and slows as the population gets near the carrying capacity.') + '</div></section>');
      document.getElementById('s-r').onchange = function () { s.r = +this.value; s.step = 0; sand(); };
      document.getElementById('s-k').onchange = function () { s.K = +this.value; s.step = 0; sand(); };
      document.getElementById('s-fwd').onclick = function () { s.step++; if (s.step === 12) ctx.complete('eco10sand'); sand(); document.getElementById('s-fwd').focus(); };
      document.getElementById('s-back').onclick = function () { s.step--; sand(); };
      document.getElementById('s-reset').onclick = function () { s.step = 0; sand(); };
    }
    /* ---- energy pyramid ---- */
    function pyramid() {
      var L = D.energyModel.levels, g = '', n = L.length;
      L.forEach(function (lv, i) { var w = 380 - i * 85, y = 12 + (n - 1 - i) * 0 + (n - 1 - i) * 0; y = 12 + (n - 1 - i) * 52; g += '<rect x="' + (210 - w / 2) + '" y="' + y + '" width="' + w + '" height="44" rx="6" fill="' + ['#2f7d4f', '#4f9d62', '#8cb860', '#c9b44a'][i] + '"/><text x="210" y="' + (y + 19) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#0d1224">' + esc(lv.name) + '</text><text x="210" y="' + (y + 36) + '" text-anchor="middle" font-size="13" fill="#0d1224">' + esc(lv.example) + ': ' + lv.energyKJ.toLocaleString('en-US') + ' kJ</text>'; });
      return '<svg viewBox="0 0 420 ' + (n * 52 + 16) + '" style="width:100%;max-width:440px;height:auto;display:block;margin:0 auto;background:#12142a;border-radius:10px" role="img" aria-label="Simplified energy pyramid: ' + L.map(function (l) { return l.name + ' ' + l.energyKJ + ' kilojoules'; }).join(', ') + '. Bar widths are not to scale.">' + g + '</svg><p class="small muted">Simplified model: 10% passes to the next level. Bar widths are only a sketch, so use the numbers.</p>';
    }
    function enItems() { return D.energyModel.questions.map(function (q, i) { return { id: 'en' + i, kind: 'mc', prompt: q.prompt, opts: q.choices, answer: q.correctIndex, why: q.explanation, ctx: function () { return pyramid(); } }; }); }
    function go() {
      if (st.tab === 'pic') run('pic', picItems());
      else if (st.tab === 'web') run('web', webItems(), webReview);
      else if (st.tab === 'role') run('role', roleItems());
      else if (st.tab === 'graph') graph();
      else if (st.tab === 'sand') sand();
      else run('en', enItems());
    }
    go();
  }
  window.Eco10 = { render: render };
})();
