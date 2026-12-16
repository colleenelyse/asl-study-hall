/* Biology Study Lab: Cell Energy Lab (Unit 2), graphics batch 07. Pictures are illustrations; data are fictional; equations are drawn in code. */
(function () {
  'use strict';
  var D = window.ENERGY7_DATA, st = { tab: 'pic', r: {} };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function img(id, w, reveal) { var a = D.assets[id]; return '<img src="assets/energy-07/' + a.file + '" alt="' + (reveal ? a.alt.replace(/"/g, '&quot;') : 'Illustrative image.') + '" style="width:100%;max-width:' + w + 'px;aspect-ratio:1/1;object-fit:cover;border-radius:12px;background:#12142a;display:block;margin:0 auto">'; }
  var COLS = ['#3ecf8e', '#f2b84b'];
  function chart(s) {
    var W = 520, H = 260, L = 54, R = 16, T = 16, B = 44, n = s.x.length - 1, all = [], k;
    s.series.forEach(function (se) { all = all.concat(se.values); });
    var mx = Math.max.apply(null, all), top = mx <= 5 ? Math.ceil(mx) : Math.ceil(mx / 5) * 5, step = top / 5;
    function X(i) { return L + (W - L - R) * i / n; } function Y(a) { return T + (H - T - B) * (1 - a / top); }
    var g = '';
    for (k = 0; k <= 5; k++) { var a = Math.round(step * k * 10) / 10; g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(a) + '" y2="' + Y(a) + '" stroke="#35406a"/><text x="' + (L - 6) + '" y="' + (Y(a) + 4) + '" text-anchor="end" font-size="12" fill="#c8d8e2">' + a + '</text>'; }
    s.x.forEach(function (x, i) { g += '<text x="' + X(i) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="12" fill="#c8d8e2">' + x + '</text>'; });
    s.series.forEach(function (se, j) { g += '<polyline points="' + se.values.map(function (v, i) { return X(i) + ',' + Y(v); }).join(' ') + '" fill="none" stroke="' + COLS[j] + '" stroke-width="3"/>' + se.values.map(function (v, i) { return '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="4.5" fill="' + COLS[j] + '"/>'; }).join(''); });
    g += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="13" fill="#e8f0f6">' + s.xName + ' (' + s.xUnit + ')</text><text transform="translate(13 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" fill="#e8f0f6">' + s.yName + '</text>';
    var leg = s.series.length > 1 ? '<p class="small" style="margin:6px 0 0">' + s.series.map(function (se, j) { return '<span style="color:' + COLS[j] + ';font-weight:800">■ ' + se.label + '</span>'; }).join(' &nbsp; ') + '</p>' : '';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:560px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="' + s.title + '. Line graph. See the table for every value.">' + g + '</svg>' + leg;
  }
  function table(s) { return '<div class="chart-table"><table><caption class="small muted" style="text-align:left;padding:8px 12px">' + s.title + ' (' + s.yUnit + ')</caption><thead><tr><th scope="col">' + s.xName + ' (' + s.xUnit + ')</th>' + s.series.map(function (se) { return '<th scope="col">' + se.label + '</th>'; }).join('') + '</tr></thead><tbody>' + s.x.map(function (x, i) { return '<tr><td>' + x + '</td>' + s.series.map(function (se) { return '<td>' + se.values[i] + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  var STM = [
    ['Uses carbon dioxide and water to make sugar.', 'p'], ['Releases energy from sugar to make ATP.', 'r'], ['Takes in light energy.', 'p'], ['Uses oxygen and releases carbon dioxide (aerobic).', 'r'],
    ['Releases oxygen as a product.', 'p'], ['Happens in plant cells in the light.', 'b'], ['Happens in plant cells in the dark.', 'r'], ['Begins with glycolysis in the cytosol.', 'r'],
    ['Light-dependent reactions happen at the thylakoid membranes.', 'p'], ['Happens in animal cells.', 'r'], ['Makes glucose.', 'p'], ['Glucose is a reactant.', 'r']
  ];
  function render(ctx) {
    var esc = ctx.esc, course = ctx.course();
    var TABS = [['pic', 'Evidence from pictures'], ['eq', 'Photosynthesis or respiration?'], ['ext', 'Extra: plants and yeast']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Cell Energy Lab', 'Practice reading pictures and made-up data about plants, seeds and yeast, and sort what happens in photosynthesis and cellular respiration. The pictures are illustrations, and the numbers are fictional. Untimed, with feedback after every answer.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); go(); }; });
    }
    function quiz(key, list, ext) {
      var r = st.r[key + course];
      if (!r) r = st.r[key + course] = { list: shuffled(list), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) {
        shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + '<button class="primary" id="e-new">New round</button></section>');
        document.getElementById('e-new').onclick = function () { st.r[key + course] = null; go(); }; return;
      }
      var q = r.list[r.i], opts = shuffled(q.choices.map(function (t, i) { return { t: t, id: i }; })), ds = q.dataset && D.datasets.filter(function (s) { return s.id === q.dataset; })[0];
      shell('<section class="card">' + (ext ? '<div class="callout info"><strong>Extra practice.</strong>This may go beyond what is on your final. Check with your teacher.</div>' : '') + '<p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' +
        '<figure style="margin:0 0 12px;text-align:center">' + img(q.asset, 340) + '<figcaption class="small muted">Illustrative image; data supplied separately.</figcaption></figure>' + (ds ? '<div class="row" style="align-items:flex-start;gap:14px"><div style="flex:1 1 300px">' + chart(ds) + '</div><div style="flex:1 1 260px">' + table(ds) + '</div></div><p class="small muted">' + esc(ds.context) + '</p>' : '') +
        '<h2>' + esc(q.prompt) + '</h2><div class="quiz-options" role="group">' + opts.map(function (o, k) { return '<button class="option" data-id="' + o.id + '"><span class="letter">' + 'ABC'[k] + '</span>' + esc(o.t) + '</button>'; }).join('') + '</div><div id="e-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = +b.getAttribute('data-id') === q.correctIndex, rt = q.choices[q.correctIndex];
          btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === q.correctIndex) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          if (ok) r.score++; else r.missed.push({ a: rt, e: q.feedback });
          ctx.record({ id: 'energy7-' + q.id, objective: 'cells', difficulty: 'apply' }, ok);
          if (r.i + 1 === r.list.length) ctx.complete('energy7');
          document.getElementById('e-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong>' + esc(q.feedback) + '<p class="small muted">What the picture shows: ' + esc(D.assets[q.asset].alt) + '</p></div><button class="primary" id="e-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          var nb = document.getElementById('e-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
        };
      });
    }
    function eq() {
      var r = st.r.eq;
      var cards = '<div class="grid two" style="gap:10px"><div class="card"><h3>Photosynthesis</h3><p style="font-size:1.1rem;font-weight:700">6 CO₂ + 6 H₂O + light energy → C₆H₁₂O₆ + 6 O₂</p><p class="small muted">Light energy is stored in the chemical energy of sugar. The oxygen comes from water.</p></div><div class="card"><h3>Aerobic cellular respiration</h3><p style="font-size:1.1rem;font-weight:700">C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + energy (ATP and heat)</p><p class="small muted">Glycolysis starts in the cytosol. Plants do respiration in light and in dark.</p></div></div><p class="small muted">The two pathways are related but they are different pathways. These are the simplified classroom equations.</p>';
      if (!r) r = st.r.eq = { list: shuffled(STM), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) { shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<ul class="teach">' + r.missed.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + '<button class="primary" id="e-new">New round</button></section>' + cards); document.getElementById('e-new').onclick = function () { st.r.eq = null; eq(); }; return; }
      var s = r.list[r.i], C = [['p', 'Photosynthesis'], ['r', 'Cellular respiration'], ['b', 'Both']];
      shell(cards + '<section class="card"><p class="counter">Statement ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><h2>' + esc(s[0]) + '</h2><p class="small muted">Which process does this describe?</p><div class="quiz-options" role="group">' + C.map(function (c, k) { return '<button class="option" data-id="' + c[0] + '"><span class="letter">' + 'ABC'[k] + '</span>' + c[1] + '</button>'; }).join('') + '</div><div id="e-fb" aria-live="polite"></div></section>');
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-id') === s[1];
        btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-id') === s[1]) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
        if (ok) r.score++; else r.missed.push(s[0] + ' Answer: ' + C.filter(function (c) { return c[0] === s[1]; })[0][1] + '.');
        ctx.record({ id: 'energy7-eq-' + r.i + s[0].slice(0, 8), objective: 'cells', difficulty: 'apply' }, ok);
        if (r.i + 1 === r.list.length) ctx.complete('energy7eq');
        document.getElementById('e-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + C.filter(function (c) { return c[0] === s[1]; })[0][1]) + '</strong></div><button class="primary" id="e-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next') + '</button>';
        var nb = document.getElementById('e-next'); nb.focus(); nb.onclick = function () { r.i++; eq(); };
      }; });
    }
    function go() {
      if (st.tab === 'eq') eq();
      else if (st.tab === 'ext') quiz('ext', D.questions.filter(function (q) { return q.course.indexOf('extension') >= 0; }), true);
      else quiz('pic', D.questions.filter(function (q) { return q.course.indexOf(course) >= 0 && q.course.indexOf('extension') < 0; }), false);
    }
    go();
  }
  window.Energy7 = { render: render, _t: { D: D, st: st } };
})();
