/* Biology Study Lab: Evolution Lab (Unit 3, optional extension), graphics batch 11.
   Pictures are illustrations; every number is invented; the models and charts are drawn in code. */
(function () {
  'use strict';
  var D = window.EVO11_DATA, st = { tab: 'cam', r: {}, ds: 0, cam: { seed: 1, bg: 'pale', picks: [] }, sel: { p0: 50, envs: [], env: 'pale' }, dr: { size: 20, seed: 1, step: 0, trials: false } };
  function shuffled(a, rnd) { rnd = rnd || Math.random; a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rng(seed) { var s = Number(seed) >>> 0; return function () { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; }; }
  function img(id, w, reveal) { var a = (D.alts[id] || '').replace(/"/g, '&quot;'); return '<img src="assets/evolution-11/' + id + '" alt="' + (reveal ? a : 'Illustrative image.') + '" style="width:100%;max-width:' + w + 'px;aspect-ratio:1/1;object-fit:contain;border-radius:12px;background:#12142a;display:block;margin:0 auto">'; }
  function selStep(p, lf, df) { return p * lf / (p * lf + (1 - p) * df); }
  function driftSeries(size, steps, seed) { var rand = rng(seed), c = [Math.round(size * 0.5)], k, i, p, n; for (k = 0; k < steps; k++) { p = c[c.length - 1] / size; n = 0; for (i = 0; i < size; i++) if (rand() < p) n++; c.push(n); } return c; }
  function layout(seed) {
    var rand = rng(seed), types = shuffled([0, 1, 2, 3, 4, 5].map(function () { return 'light'; }).concat([0, 1, 2, 3, 4, 5].map(function () { return 'dark'; })), rand);
    return types.map(function (t, i) { return { id: i, type: t, x: (i % 4 + .5) * 25 + (rand() - .5) * 8, y: (Math.floor(i / 4) + .5) * 100 / 3 + (rand() - .5) * 10, rot: Math.round((rand() - .5) * 100) }; });
  }
  function render(ctx) {
    var esc = ctx.esc;
    var TABS = [['cam', 'Camouflage lab'], ['sel', 'Natural selection sandbox'], ['drift', 'Genetic drift sandbox'], ['graph', 'Evidence graphs'], ['det', 'Evolution detective']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Evolution Lab (optional)', 'Optional extra practice on variation, natural selection, drift and biodiversity. Check with your teacher whether evolution is on your final. The pictures are illustrations, the populations are made up, every number is invented, and the models are drawn in code. Untimed, with feedback after every answer.') +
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
      var q = r.list[r.i], order = shuffled(q.opts.map(function (_, i) { return i; }));
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' + (q.ctx ? q.ctx() : '') + '<h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + order.map(function (k, n) { return '<button class="option" data-id="' + k + '"><span class="letter">' + 'ABCDE'[n] + '</span>' + esc(q.opts[k]) + '</button>'; }).join('') + '</div><div id="g-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = +b.getAttribute('data-id') === q.answer, rt = q.opts[q.answer];
          btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === q.answer) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: rt, e: q.why });
          ctx.record({ id: 'evo11-' + q.id, objective: 'evolution', difficulty: 'apply' }, ok);
          if (r.i + 1 === r.list.length) ctx.complete('evo11');
          document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong> ' + esc(q.why) + '</div><div id="g-extra"></div><button class="primary" id="g-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          if (q.after) q.after();
          var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
        };
      });
    }
    /* ---- camouflage ---- */
    function cam() {
      var c = st.cam, L = layout(c.seed), bg = c.bg === 'pale' ? 'pale-bark.jpg' : 'dark-bark.jpg', picks = c.picks;
      var sum = { light: 0, dark: 0 };
      L.forEach(function (o) { if (picks.indexOf(o.id) >= 0) sum[o.type]++; });
      var moths = L.map(function (o) {
        var on = picks.indexOf(o.id) >= 0;
        return '<button type="button" data-m="' + o.id + '" aria-pressed="' + on + '" aria-label="Moth ' + (o.id + 1) + (on ? ', chosen' : '') + '" style="position:absolute;left:' + o.x + '%;top:' + o.y + '%;width:17%;transform:translate(-50%,-50%) rotate(' + o.rot + 'deg);padding:0;border:' + (on ? '3px solid #f9dfa0' : '3px solid transparent') + ';border-radius:50%;background:none;cursor:pointer"><img src="assets/evolution-11/light-moth.png" alt="" style="width:100%;display:block;pointer-events:none;filter:' + (o.type === 'dark' ? 'brightness(0.28) contrast(1.1)' : 'none') + '"></button>';
      }).join('');
      var done = picks.length === 4;
      shell('<section class="card"><h2>Camouflage lab</h2><p>' + esc(D.camouflage.instruction) + '</p>' +
        '<div class="row" style="gap:10px;flex-wrap:wrap;margin:8px 0"><button id="c-bg" class="' + '">Switch to ' + (c.bg === 'pale' ? 'dark' : 'pale') + ' bark (same moths)</button><button id="c-new">New arrangement</button><button id="c-clr">Clear my choices</button><span class="counter">Chosen ' + picks.length + ' of 4 · ' + (c.bg === 'pale' ? 'Pale bark' : 'Dark bark') + '</span></div>' +
        '<div style="position:relative;width:100%;max-width:560px;aspect-ratio:4/3;margin:0 auto;border-radius:12px;overflow:hidden;background:#222 url(assets/evolution-11/' + bg + ') center/cover" role="group" aria-label="Twelve moths on ' + (c.bg === 'pale' ? 'pale' : 'dark') + ' bark. Choose the four you notice most easily.">' + moths + '</div>' +
        '<div role="status" class="callout info" id="c-res">' + (done ? 'You chose ' + sum.light + ' light and ' + sum.dark + ' dark moths on ' + (c.bg === 'pale' ? 'pale' : 'dark') + ' bark. Now switch the bark and choose again. The moths stay in the same places, so only the background changes. ' : 'Choose four moths. ') + 'Half of the moths are light and half are dark, all the same shape and size. This is a look-and-compare activity, not a test of you and not proof of what real predators do.</div>' +
        '<details style="margin:10px 0"><summary>Text version of this activity</summary><p>' + esc(D.camouflage.textAlternative) + '</p><table class="chart-table"><thead><tr><th scope="col">Moth color</th><th scope="col">On pale bark</th><th scope="col">On dark bark</th></tr></thead><tbody><tr><th scope="row">Light</th><td>Blends in more</td><td>Stands out more</td></tr><tr><th scope="row">Dark</th><td>Stands out more</td><td>Blends in more</td></tr></tbody></table><p class="small muted">Hypothetical pattern. Real camouflage depends on the predator, the light and many other things.</p></details>' +
        '<div class="row" style="gap:12px;flex-wrap:wrap"><figure style="margin:0;width:130px">' + img('light-moth.png', 130, true) + '<figcaption class="small muted">Light morph (reference)</figcaption></figure><figure style="margin:0;width:130px">' + img('dark-moth.png', 130, true) + '<figcaption class="small muted">Dark morph (reference)</figcaption></figure></div></section>');
      Array.prototype.forEach.call(document.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { var id = +b.getAttribute('data-m'), k = picks.indexOf(id); if (k >= 0) picks.splice(k, 1); else if (picks.length < 4) picks.push(id); if (picks.length === 4) ctx.complete('evo11cam'); cam(); var nb = document.querySelector('[data-m="' + id + '"]'); if (nb) nb.focus(); }; });
      document.getElementById('c-bg').onclick = function () { c.bg = c.bg === 'pale' ? 'dark' : 'pale'; c.picks = []; cam(); };
      document.getElementById('c-new').onclick = function () { c.seed = c.seed + 7; c.picks = []; cam(); };
      document.getElementById('c-clr').onclick = function () { c.picks = []; cam(); };
    }
    /* ---- charts ---- */
    function lineChart(x, series, ymax, xlab, ylab, title) {
      var W = 540, H = 300, Lm = 56, R = 16, T = 18, B = 54, g = '', v, x1 = Math.max(x[x.length - 1], 1), cols = ['#c8a9ff', '#7fd6a2'];
      function X(a) { return Lm + a / x1 * (W - Lm - R); } function Y(a) { return H - B - a / ymax * (H - T - B); }
      for (v = 0; v <= ymax; v += ymax / 5) g += '<line x1="' + Lm + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v === 0 ? '#98a0c5' : '#35406a') + '"/><text x="' + (Lm - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="13" fill="#c8d8e2">' + Math.round(v) + '</text>';
      x.forEach(function (a) { if (x.length <= 14 || a % 5 === 0) g += '<text x="' + X(a) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="12" fill="#c8d8e2">' + a + '</text>'; });
      series.forEach(function (s, k) {
        g += '<polyline fill="none" stroke="' + cols[k] + '" stroke-width="3"' + (k ? ' stroke-dasharray="8 5"' : '') + ' points="' + s.values.map(function (a, i) { return X(x[i]) + ',' + Y(a); }).join(' ') + '"/>';
        if (x.length <= 16) s.values.forEach(function (a, i) { var cx = X(x[i]), cy = Y(a); g += k ? '<rect x="' + (cx - 4.5) + '" y="' + (cy - 4.5) + '" width="9" height="9" fill="' + cols[k] + '"/>' : '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="' + cols[k] + '"/>'; });
      });
      g += '<text x="' + ((Lm + W - R) / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="13" fill="#e8f0f6">' + esc(xlab) + '</text><text transform="translate(14 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" fill="#e8f0f6">' + esc(ylab) + '</text>';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:560px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="' + esc(title) + '. Every value is in the data table.">' + g + '</svg><p class="small" style="margin:6px 0 0">' + series.map(function (s, k) { return '<span style="color:' + cols[k] + ';font-weight:800">' + (k ? '■ dashed square: ' : '● solid circle: ') + esc(s.label) + '</span>'; }).join(' &nbsp; ') + '</p>';
    }
    function table(head, rows) { return '<div style="overflow-x:auto"><table class="chart-table"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
    /* ---- selection sandbox ---- */
    function sel() {
      var s = st.sel, envs = D.selection.environments, p = [s.p0 / 100], i, x = [0];
      s.envs.forEach(function (id, k) { var e = envs.filter(function (z) { return z.id === id; })[0]; p.push(selStep(p[k], e.lightFitness, e.darkFitness)); x.push(k + 1); });
      var light = p.map(function (v) { return Math.round(v * 1000) / 10; }), dark = light.map(function (v) { return Math.round((100 - v) * 10) / 10; });
      var n = s.envs.length;
      shell('<section class="card"><h2>Natural selection sandbox</h2><p class="small muted">' + esc(D.selection.description) + '</p>' +
        '<div class="row" style="gap:14px;flex-wrap:wrap"><label>Starting light morphs <select id="s-p">' + [10, 20, 30, 40, 50, 60, 70, 80, 90].map(function (v) { return '<option' + (v === s.p0 ? ' selected' : '') + ' value="' + v + '">' + v + '%</option>'; }).join('') + '</select></label><label>Environment for the next generation <select id="s-e" style="max-width:100%">' + envs.map(function (e) { return '<option value="' + e.id + '"' + (e.id === s.env ? ' selected' : '') + '>' + esc(e.name) + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="row" style="gap:10px;margin:10px 0"><button class="primary" id="s-fwd"' + (n >= 12 ? ' disabled' : '') + '>Next generation</button><button id="s-back"' + (n ? '' : ' disabled') + '>Step back</button><button id="s-reset">Start over</button><span class="counter">Generation ' + n + ' of 12</span></div>' +
        (n ? lineChart(x, [{ label: 'Light morph (%)', values: light }, { label: 'Dark morph (%)', values: dark }], 100, 'Generation', 'Percent of the population', 'Light and dark morph frequencies') + '<details open style="margin:8px 0"><summary>Data table</summary>' + table(['Generation', 'Environment', 'Light morph (%)', 'Dark morph (%)'], x.map(function (g, k) { var e = k ? envs.filter(function (z) { return z.id === s.envs[k - 1]; })[0].name : 'Start'; return [g, e, light[k], dark[k]]; })) + '</details>' : '<p>Pick a starting mix and an environment, then press <strong>Next generation</strong>. The chart shows the percent of each morph.</p>') +
        '<div role="status" class="callout info">Think: ' + (n < 2 ? 'Before you press the button, predict which morph will increase.' : 'Try switching the environment. Does the other morph start to win? No moth changes color. The mix in the population changes because one morph leaves more offspring in that environment.') + ' Weights here are made-up reproduction weights, not survival chances, and fitness is about leaving offspring, not about being strong.</div></section>');
      document.getElementById('s-e').onchange = function () { s.env = this.value; };
      document.getElementById('s-p').onchange = function () { s.p0 = +this.value; s.envs = []; sel(); };
      document.getElementById('s-fwd').onclick = function () { var e = document.getElementById('s-e').value; s.env = e; s.envs.push(e); if (s.envs.length === 6) ctx.complete('evo11sel'); sel(); document.getElementById('s-fwd').focus(); };
      document.getElementById('s-back').onclick = function () { s.envs.pop(); sel(); };
      document.getElementById('s-reset').onclick = function () { s.envs = []; sel(); };
    }
    /* ---- drift sandbox ---- */
    function drift() {
      var d = st.dr, c = driftSeries(d.size, 30, d.seed), n = d.step, x = [], i;
      for (i = 0; i <= n; i++) x.push(i);
      var a = c.slice(0, n + 1), lf = a.map(function (v) { return Math.round(v / d.size * 1000) / 10; }), df = lf.map(function (v) { return Math.round((100 - v) * 10) / 10; });
      var last = a[n], status = last === 0 ? 'The light morph has been lost (0%). With no selection, chance alone did that.' : last === d.size ? 'The light morph has taken over (100%, fixation). With no selection, chance alone did that.' : '';
      var tr = '';
      if (d.trials) {
        var rows = [20, 100].map(function (sz) { var fin = []; for (var sd = 1; sd <= 10; sd++) fin.push(Math.round(driftSeries(sz, 30, sd)[30] / sz * 100)); return [sz + ' individuals'].concat(fin); });
        tr = '<h3>Ten repeat trials</h3><p class="small muted">Light morph percent after 30 generations, starting at 50%, with ten different random seeds.</p>' + table(['Population size', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10'], rows) + '<div class="callout info">Small populations tend to wander further from 50% by chance, and some trials end at 0% or 100%. Larger populations usually change less. Not every trial follows that pattern.</div>';
      }
      shell('<section class="card"><h2>Genetic drift sandbox</h2><p class="small muted">' + esc(D.drift.description) + '</p>' +
        '<div class="row" style="gap:14px;flex-wrap:wrap"><label>Population size <select id="d-s"><option value="20"' + (d.size === 20 ? ' selected' : '') + '>20 individuals</option><option value="100"' + (d.size === 100 ? ' selected' : '') + '>100 individuals</option></select></label><label>Random seed <select id="d-seed">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (v) { return '<option' + (v === d.seed ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="row" style="gap:10px;margin:10px 0;flex-wrap:wrap"><button class="primary" id="d-fwd"' + (n >= 30 ? ' disabled' : '') + '>Next generation</button><button id="d-5"' + (n >= 30 ? ' disabled' : '') + '>Skip 5 generations</button><button id="d-back"' + (n ? '' : ' disabled') + '>Step back</button><button id="d-reset">Replay this seed</button><span class="counter">Generation ' + n + ' of 30 · ' + a[n] + ' light, ' + (d.size - a[n]) + ' dark</span></div>' +
        (n ? lineChart(x, [{ label: 'Light morph (%)', values: lf }, { label: 'Dark morph (%)', values: df }], 100, 'Generation', 'Percent of the population', 'Light and dark morph frequencies in the drift model') + '<details style="margin:8px 0"><summary>Data table</summary>' + table(['Generation', 'Light (count)', 'Light (%)', 'Dark (%)'], x.map(function (g, k) { return [g, a[k], lf[k], df[k]]; })) + '</details>' : '<p>The population starts half light and half dark. Press <strong>Next generation</strong>.</p>') +
        (status ? '<div role="status" class="callout">' + esc(status) + '</div>' : '') +
        '<button id="d-tr">' + (d.trials ? 'Hide' : 'Show') + ' ten repeat trials</button>' + tr + '<div role="status" class="callout info">Here both morphs have the same chance to reproduce, so there is no natural selection. The changes are only random sampling. Same seed means the same replay. Not every small population changes a lot.</div></section>');
      document.getElementById('d-s').onchange = function () { d.size = +this.value; d.step = 0; drift(); };
      document.getElementById('d-seed').onchange = function () { d.seed = +this.value; d.step = 0; drift(); };
      document.getElementById('d-fwd').onclick = function () { d.step++; if (d.step === 10) ctx.complete('evo11drift'); drift(); document.getElementById('d-fwd').focus(); };
      document.getElementById('d-5').onclick = function () { d.step = Math.min(30, d.step + 5); drift(); };
      document.getElementById('d-back').onclick = function () { d.step--; drift(); };
      document.getElementById('d-reset').onclick = function () { d.step = 0; drift(); };
      document.getElementById('d-tr').onclick = function () { d.trials = !d.trials; drift(); };
    }
    /* ---- bar charts ---- */
    function bars(ds, hi) {
      var W = 540, H = 300, Lm = 60, R = 16, T = 18, B = 62, n = ds.categories.length, all = [], g = '', v, step, cols = ['#c8a9ff', '#7fd6a2'];
      ds.series.forEach(function (s) { all = all.concat(s.values); });
      var ymax = Math.max.apply(null, all); step = ymax > 60 ? 20 : 10; ymax = Math.ceil(ymax / step) * step;
      function Y(a) { return H - B - a / ymax * (H - T - B); }
      var gw = (W - Lm - R) / n;
      g += '<defs><pattern id="stripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#7fd6a2"/><rect width="4" height="8" fill="#12142a"/></pattern></defs>';
      for (v = 0; v <= ymax; v += step) g += '<line x1="' + Lm + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + (v === 0 ? '#98a0c5' : '#35406a') + '"/><text x="' + (Lm - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="13" fill="#c8d8e2">' + v + '</text>';
      ds.categories.forEach(function (c, i) {
        var h = hi && hi.indexOf(i) >= 0;
        if (h) g += '<rect x="' + (Lm + gw * i + 2) + '" y="' + T + '" width="' + (gw - 4) + '" height="' + (H - B - T) + '" fill="none" stroke="#f9dfa0" stroke-width="2.5" stroke-dasharray="4 3" rx="6"/>';
        g += '<text x="' + (Lm + gw * (i + .5)) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="12" fill="#c8d8e2">' + esc(c) + '</text>';
        ds.series.forEach(function (s, k) { var bw = Math.min(gw * .36, 46), bx = Lm + gw * (i + .5) + (k ? 2 : -bw - 2), val = s.values[i]; g += '<rect x="' + bx + '" y="' + Y(val) + '" width="' + bw + '" height="' + (H - B - Y(val)) + '" fill="' + (k ? 'url(#stripe)' : cols[0]) + '" stroke="' + cols[k] + '"/><text x="' + (bx + bw / 2) + '" y="' + (Y(val) - 4) + '" text-anchor="middle" font-size="11" fill="#e8f0f6">' + val + '</text>'; });
      });
      g += '<text x="' + ((Lm + W - R) / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="13" fill="#e8f0f6">' + esc(ds.xLabel) + '</text><text transform="translate(14 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" fill="#e8f0f6">' + esc(ds.yLabel) + '</text>';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:560px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="' + esc(ds.title) + '. Every value is in the data table.">' + g + '</svg><p class="small" style="margin:6px 0 0"><span style="color:' + cols[0] + ';font-weight:800">■ solid, left: ' + esc(ds.series[0].label) + '</span> &nbsp; <span style="color:' + cols[1] + ';font-weight:800">▨ striped, right: ' + esc(ds.series[1].label) + '</span></p>';
    }
    function dtab(ds) { return table([ds.xLabel].concat(ds.series.map(function (s) { return s.label; })), ds.categories.map(function (c, i) { return [c].concat(ds.series.map(function (s) { return s.values[i]; })); })); }
    function graph() {
      var ds = D.datasets[st.ds], key = 'graph' + st.ds;
      var items = ds.questions.map(function (q, i) { return { id: ds.id + i, prompt: q.prompt, opts: q.choices, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<div id="g-ch">' + bars(ds) + '</div><details style="margin:8px 0"><summary>Read the data table</summary>' + dtab(ds) + '</details>'; }, after: function () { document.getElementById('g-ch').innerHTML = bars(ds, q.highlight); } }; });
      run(key, items);
      var pc = document.querySelector('.card');
      if (pc) {
        pc.insertAdjacentHTML('afterbegin', '<label for="g-ds"><strong>Data set</strong></label> <select id="g-ds" style="max-width:100%">' + D.datasets.map(function (d, i) { return '<option value="' + i + '"' + (i === st.ds ? ' selected' : '') + '>' + esc(d.title) + '</option>'; }).join('') + '</select><p class="small muted">' + esc(ds.description) + ' ' + esc(D.disclosure) + '</p>');
        document.getElementById('g-ds').onchange = function () { st.ds = +this.value; go(); };
      }
    }
    function det() {
      run('det', D.conceptQuestions.map(function (q) { return { id: q.id, prompt: q.prompt, opts: q.options, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<figure style="margin:0 0 12px;text-align:center">' + img(q.asset, 260) + '<figcaption class="small muted">Illustrative image. Not a real specimen, fossil or measurement.</figcaption></figure>'; }, after: function () { document.getElementById('g-extra').innerHTML = '<p class="small muted">' + esc(D.alts[q.asset] || '') + '</p>'; } }; }));
    }
    function go() { if (st.tab === 'cam') cam(); else if (st.tab === 'sel') sel(); else if (st.tab === 'drift') drift(); else if (st.tab === 'graph') graph(); else det(); }
    go();
  }
  window.Evo11 = { render: render };
})();
