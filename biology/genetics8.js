/* Biology Study Lab: Genetics Pictures Lab (Unit 3, optional extension), graphics batch 08.
   Pictures are illustrations; data are fictional; Punnett squares and gels are drawn in code. */
(function () {
  'use strict';
  var D = window.GEN8_DATA, st = { tab: 'pic', r: {}, cross: { m: 0, a: 1, b: 1 } };
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function img(id, w, reveal) { var a = D.assets[id]; return '<img src="assets/genetics-08/' + a.file + '" alt="' + (reveal ? a.alt.replace(/"/g, '&quot;') : 'Illustrative image.') + '" style="width:100%;max-width:' + w + 'px;aspect-ratio:1/1;object-fit:contain;border-radius:12px;background:#12142a;display:block;margin:0 auto">'; }
  var MODELS = [
    { name: 'Pea flower color (complete dominance)', asset: 'pea-flower-purple-white', a: 'P', b: 'p', ph: { PP: 'Purple', Pp: 'Purple', pp: 'White' }, note: 'P (purple) is completely dominant to p (white). PP and Pp are purple, pp is white.' },
    { name: 'Pea seed shape (complete dominance)', asset: 'pea-seed-round-wrinkled', a: 'R', b: 'r', ph: { RR: 'Round', Rr: 'Round', rr: 'Wrinkled' }, note: 'R (round) is completely dominant to r (wrinkled). RR and Rr are round, rr is wrinkled.' },
    { name: 'Snapdragon color (incomplete dominance)', asset: 'snapdragon-color-trio', a: 'R', b: 'W', ph: { RR: 'Red', RW: 'Pink', WW: 'White' }, note: 'In this simple model RR is red, RW is pink (in between) and WW is white. The letters R and W belong to this model only.' },
    { name: 'Shorthorn cattle coat (codominance)', asset: 'cattle-roan-phenotypes', a: 'R', b: 'W', ph: { RR: 'Red', RW: 'Roan (red and white hairs both)', WW: 'White' }, note: 'In this simple model RR is red, RW is roan (both red and white hairs show), and WW is white. The letters R and W belong to this model only.' }
  ];
  function render(ctx) {
    var esc = ctx.esc, course = ctx.course();
    var TABS = [['pic', 'Evidence from pictures'], ['cross', 'Cross lab'], ['data', 'Graph the offspring'], ['gel', 'Gel detective'], ['ext', 'Extra: DNA and genes']];
    function shell(body) {
      ctx.setMain(ctx.pageHead('Practice', 'Genetics Pictures Lab', 'Optional extra practice on DNA, traits and crosses. Check with your teacher whether genetics is on your final. The pictures are illustrations, the numbers are made up for practice, and the squares and gels are drawn in code. Untimed, with feedback after every answer.') +
        '<div class="tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="' + (st.tab === t[0] ? 'active' : '') + '" aria-selected="' + (st.tab === t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { st.tab = b.getAttribute('data-t'); go(); }; });
    }
    /* generic runner: items = {id,prompt,kind:'mc'|'num',opts,answer,why,ctx} */
    function run(key, items) {
      var r = st.r[key];
      if (!r) r = st.r[key] = { list: shuffled(items), i: 0, score: 0, missed: [] };
      if (r.i >= r.list.length) {
        shell('<section class="card"><h2>Round finished</h2><div class="statbig">' + r.score + ' / ' + r.list.length + '</div>' + (r.missed.length ? '<p>Review these:</p><ul class="teach">' + r.missed.map(function (m) { return '<li><strong>' + esc(m.a) + '</strong>. ' + esc(m.e) + '</li>'; }).join('') + '</ul>' : '<p>Every answer correct.</p>') + '<button class="primary" id="g-new">New round</button></section>');
        document.getElementById('g-new').onclick = function () { st.r[key] = null; go(); }; return;
      }
      var q = r.list[r.i], order = q.kind === 'mc' ? shuffled(q.opts.map(function (_, i) { return i; })) : [];
      var input = q.kind === 'mc' ? '<div class="quiz-options" role="group">' + order.map(function (k, n) { return '<button class="option" data-id="' + k + '"><span class="letter">' + 'ABCDE'[n] + '</span>' + esc(q.opts[k]) + '</button>'; }).join('') + '</div>' : '<div class="row"><label class="sr-only" for="g-in">Your answer</label><input id="g-in" type="number" step="any" inputmode="decimal" style="max-width:140px"><span class="muted small">' + esc(q.unit || '') + '</span><button class="primary" id="g-chk">Check</button></div>';
      shell('<section class="card"><p class="counter">Question ' + (r.i + 1) + ' of ' + r.list.length + ' · Score ' + r.score + '</p><div class="progressbar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' + (q.ctx ? q.ctx() : '') + '<h2>' + esc(q.prompt) + '</h2>' + input + '<div id="g-fb" aria-live="polite"></div></section>');
      function fin(ok, picked) {
        var rt = q.kind === 'mc' ? q.opts[q.answer] : q.answer + ' ' + (q.unit || '');
        if (ok) r.score++; else r.missed.push({ a: rt, e: q.why });
        ctx.record({ id: 'gen8-' + q.id, objective: 'genetics', difficulty: 'apply' }, ok);
        if (r.i + 1 === r.list.length) ctx.complete('gen8');
        document.getElementById('g-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(rt)) + '</strong>' + esc(q.why) + '</div><button class="primary" id="g-next">' + (r.i + 1 === r.list.length ? 'See results' : 'Next question') + '</button>';
        ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
        var nb = document.getElementById('g-next'); nb.focus(); nb.onclick = function () { r.i++; go(); };
      }
      if (q.kind === 'mc') {
        var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
        btns.forEach(function (b) { b.onclick = function () { var ok = +b.getAttribute('data-id') === q.answer; btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-id') === q.answer) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); }); fin(ok); }; });
      } else document.getElementById('g-chk').onclick = function () { var v = document.getElementById('g-in').value; if (v === '') return; document.getElementById('g-in').disabled = true; document.getElementById('g-chk').disabled = true; fin(Math.abs(+v - q.answer) < 0.01); };
    }
    function bank(tag) {
      return D.questions.filter(function (q) { return q.courseTag === tag; }).map(function (q) {
        return { id: q.id, kind: 'mc', prompt: q.prompt, opts: q.options, answer: q.correctIndex, why: q.explanation, ctx: function () { return '<figure style="margin:0 0 12px;text-align:center">' + img(q.asset, 300) + '<figcaption class="small muted">Illustrative image; data supplied separately. Not a real specimen photo or measurement.</figcaption></figure>'; } };
      });
    }
    /* ---- cross lab ---- */
    function pheno(m, g) { var s = g.split('').sort(function (x, y) { return m.a === x ? -1 : (m.a === y ? 1 : 0); }).join(''); return m.ph[s]; }
    function norm(m, x, y) { return (x === m.a && y === m.b) || (x === m.b && y === m.a) ? m.a + m.b : x + y; }
    function cross() {
      var c = st.cross, m = MODELS[c.m], G = [m.a + m.a, m.a + m.b, m.b + m.b];
      var p1 = G[c.a], p2 = G[c.b], g1 = p1.split(''), g2 = p2.split(''), cells = [], tally = {};
      g1.forEach(function (x) { g2.forEach(function (y) { var g = norm(m, x, y), p = m.ph[g]; cells.push({ x: x, y: y, g: g, p: p }); tally[p] = (tally[p] || 0) + 1; }); });
      var sel = function (id, v) { return '<select id="' + id + '">' + G.map(function (g, i) { return '<option value="' + i + '"' + (i === v ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select>'; };
      var sq = '<table class="punnett" style="border-collapse:collapse;margin:10px 0"><caption class="sr-only">Punnett square for ' + esc(p1) + ' crossed with ' + esc(p2) + '</caption><thead><tr><td></td>' + g2.map(function (y) { return '<th scope="col" style="padding:8px 14px;border:2px solid #3a3f63">' + y + '</th>'; }).join('') + '</tr></thead><tbody>' + g1.map(function (x, i) { return '<tr><th scope="row" style="padding:8px 14px;border:2px solid #3a3f63">' + x + '</th>' + g2.map(function (y, j) { var cl = cells[i * 2 + j]; return '<td style="padding:10px 14px;border:2px solid #3a3f63;text-align:center"><strong>' + cl.g + '</strong><br><span class="small">' + esc(cl.p) + '</span></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      var sum = Object.keys(tally).map(function (k) { return esc(k) + ': ' + tally[k] + ' of 4 (' + (tally[k] * 25) + '%)'; }).join('; ');
      var tgt = Object.keys(tally), qd = tgt[Math.floor(Math.random() * tgt.length)];
      shell('<section class="card"><h2>Cross lab</h2><div class="row" style="align-items:flex-start;gap:16px"><div style="flex:0 1 220px">' + img(m.asset, 220, false) + '<p class="small muted">Illustrative image.</p></div><div style="flex:1 1 280px"><label for="c-m"><strong>Model</strong></label><select id="c-m">' + MODELS.map(function (x, i) { return '<option value="' + i + '"' + (i === c.m ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select><p class="small">' + esc(m.note) + '</p><p><label for="c-a"><strong>Parent 1</strong></label> ' + sel('c-a', c.a) + ' &nbsp; <label for="c-b"><strong>Parent 2</strong></label> ' + sel('c-b', c.b) + '</p></div></div>' + sq +
        '<div role="status" class="callout"><strong>Expected from this cross:</strong> ' + sum + '. These are probabilities for each offspring, not a promise about any real group of offspring. A dominant allele is not stronger or more common, it just shows up when it is present.</div>' +
        '<h3>Your turn</h3><p>What is the probability that one offspring is <strong>' + esc(qd) + '</strong>?</p><div class="quiz-options" role="group">' + [0, 25, 50, 75, 100].map(function (v, k) { return '<button class="option" data-v="' + v + '"><span class="letter">' + 'ABCDE'[k] + '</span>' + v + '%</button>'; }).join('') + '</div><div id="c-fb" aria-live="polite"></div></section>');
      document.getElementById('c-m').onchange = function () { st.cross = { m: +this.value, a: 1, b: 1 }; cross(); };
      document.getElementById('c-a').onchange = function () { c.a = +this.value; cross(); };
      document.getElementById('c-b').onchange = function () { c.b = +this.value; cross(); };
      var btns = Array.prototype.slice.call(document.querySelectorAll('[data-v]')), right = tally[qd] * 25;
      btns.forEach(function (b) { b.onclick = function () { var ok = +b.getAttribute('data-v') === right; btns.forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-v') === right) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); }); ctx.record({ id: 'gen8-cross-' + c.m + '-' + p1 + p2 + qd, objective: 'genetics', difficulty: 'apply' }, ok); ctx.complete('gen8cross'); document.getElementById('c-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is ' + right + '%.') + '</strong>' + tally[qd] + ' of the 4 squares are ' + esc(qd) + ', so ' + tally[qd] + ' ÷ 4 = ' + right + '%.</div><button class="primary" id="c-again">Try another</button>'; document.getElementById('c-again').onclick = cross; }; });
    }
    /* ---- data ---- */
    function barSvg(s) {
      var W = 520, H = 250, L = 46, R = 12, T = 14, B = 40, n = s.categories.length, mx = Math.ceil(Math.max.apply(null, s.observed.concat(s.expectedCount)) / 10) * 10, gw = (W - L - R) / n, g = '', k;
      function Y(a) { return T + (H - T - B) * (1 - a / mx); }
      for (k = 0; k <= 5; k++) { var a = mx / 5 * k; g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(a) + '" y2="' + Y(a) + '" stroke="#35406a"/><text x="' + (L - 6) + '" y="' + (Y(a) + 4) + '" text-anchor="end" font-size="12" fill="#c8d8e2">' + Math.round(a) + '</text>'; }
      s.categories.forEach(function (c, i) { g += '<text x="' + (L + gw * (i + .5)) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="12" fill="#c8d8e2">' + esc(c) + '</text>';[s.observed[i], s.expectedCount[i]].forEach(function (v, j) { var bx = L + gw * i + gw * (0.15 + 0.35 * j); g += '<rect x="' + bx + '" y="' + Y(v) + '" width="' + gw * .3 + '" height="' + (H - B - Y(v)) + '" fill="' + (j ? '#8d96c4' : '#3ecf8e') + '"/><text x="' + (bx + gw * .15) + '" y="' + (Y(v) - 4) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#e8f0f6">' + v + '</text>'; }); });
      g += '<text transform="translate(12 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" fill="#e8f0f6">Number of ' + s.unit + '</text>';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:540px;height:auto;display:block;background:#12142a;border-radius:10px" role="img" aria-label="Bar graph of observed and expected offspring. See the table for every value.">' + g + '</svg><p class="small" style="margin:6px 0 0"><span style="color:#3ecf8e;font-weight:800">■ observed</span> &nbsp; <span style="color:#8d96c4;font-weight:800">■ expected</span></p>';
    }
    function dataItems() {
      var out = [], mcOf = function (o, ans, why, id, prompt, ctxf) { return { id: id, kind: 'mc', prompt: prompt, opts: o, answer: ans, why: why, ctx: ctxf }; };
      D.datasets.filter(function (s) { return s.categories; }).forEach(function (s) {
        var ctxf = function () { return '<p class="small muted">' + esc(D.disclosure) + '</p><p><strong>' + esc(s.scenario) + '</strong></p><div class="row" style="align-items:flex-start;gap:14px"><div style="flex:1 1 300px">' + barSvg(s) + '</div><div style="flex:1 1 240px"><div class="chart-table"><table><caption class="small muted" style="text-align:left;padding:8px 12px">Out of ' + s.total + ' ' + s.unit + '</caption><thead><tr><th scope="col">Type</th><th scope="col">Observed</th><th scope="col">Expected</th></tr></thead><tbody>' + s.categories.map(function (c, i) { return '<tr><td>' + esc(c) + '</td><td>' + s.observed[i] + '</td><td>' + s.expectedCount[i] + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>'; };
        s.questions.forEach(function (q, i) {
          var id = s.id + '-' + i, a = q.answer;
          if (typeof a === 'number') out.push({ id: id, kind: 'num', prompt: q.prompt, answer: a, unit: i === 0 && s.id === 'snapdragon-cross' ? 'flowers' : (s.id === 'pea-cross' && i === 2 ? 'purple offspring' : 'offspring'), why: ({ 'pea-cross-0': 'Observed purple 76 − observed white 24 = 52.', 'pea-cross-2': 'Expected probability 75% × 100 offspring = 75 purple offspring on average.', 'snapdragon-cross-1': 'Observed pink 53 − expected pink 50 = 3.' })[id] || 'Use the table above.', ctx: ctxf });
          else {
            var pool = { 'pea-cross-1': ['24%', '76%', '25%', '52%'], 'snapdragon-cross-0': ['Pink', 'Red', 'White'], 'snapdragon-cross-2': ['25%', '50%', '23%', '75%'], 'cattle-cross-0': ['17/40 (42.5%)', '17/100 (17%)', '12/40 (30%)', '20/40 (50%)'], 'cattle-cross-1': ['50%', '42.5%', '25%', '75%'] }[id];
            if (pool) out.push(mcOf(pool, pool.indexOf(a), (id === 'pea-cross-1' ? '24 of 100 observed offspring were white, which is 24%. The expected value is 25%.' : id === 'snapdragon-cross-0' ? 'Pink has the largest count (53).' : id === 'snapdragon-cross-2' ? 'In RW × RW, 1 of 4 squares is WW, so 25%.' : id === 'cattle-cross-0' ? '17 ÷ 40 = 0.425, or 42.5%.' : 'In RW × RW, 2 of 4 squares are RW, so 50%.'), id, q.prompt, ctxf));
            else out.push(mcOf(shuffled([a, a.charAt(0) === 'N' ? 'Yes; every group of 100 has exactly 75 purple offspring.' : 'Because the model is wrong.', 'Only if the sample is very small.']).concat([]), 0, '', id, q.prompt, ctxf));
          }
        });
      });
      /* fix the two free-text items so the right option index is correct */
      out.forEach(function (it) {
        if (it.kind === 'mc' && it.id === 'pea-cross-3') { it.opts = ['No; chance produces variation.', 'Yes; every group of 100 has exactly 75 purple offspring.', 'Only if the sample is very small.']; it.answer = 0; it.why = 'Expected counts are averages. Each real group varies by chance.'; }
        if (it.kind === 'mc' && it.id === 'cattle-cross-2') { it.opts = ['Random sampling variation.', 'The model is wrong.', 'Roan cattle cannot be counted.']; it.answer = 0; it.why = 'Chance varies which gametes meet, so a real sample rarely matches the expected counts exactly.'; }
      });
      return out;
    }
    /* ---- gel ---- */
    function gelSvg(g) {
      var W = 300, H = 346, top = 40, sc = 5.2, bands = g.rows, g2 = '';
      g2 += '<rect x="20" y="44" width="260" height="276" rx="8" fill="#2b3a5c" stroke="#8d96c4"/>';
      [0, 1].forEach(function (i) { g2 += '<rect x="' + (70 + i * 120) + '" y="48" width="60" height="8" fill="#0d1226"/>'; });
      g2 += '<text x="100" y="40" text-anchor="middle" font-size="12" fill="#e8f0f6">Sample lane</text><text x="220" y="40" text-anchor="middle" font-size="12" fill="#e8f0f6">Blank lane</text>';
      bands.forEach(function (b) { var y = 58 + b.mm * sc; g2 += '<rect x="72" y="' + y + '" width="56" height="7" rx="2" fill="#7fe0ff"/><text x="136" y="' + (y + 7) + '" font-size="11" fill="#e8f0f6">' + b.bp + ' bp</text>'; });
      g2 += '<text x="150" y="14" text-anchor="middle" font-size="12" font-weight="700" fill="#ff9aa8">− negative electrode (wells)</text><text x="150" y="338" text-anchor="middle" font-size="12" font-weight="700" fill="#9ae0b0">+ positive electrode</text>';
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto;background:#12142a;border-radius:10px" role="img" aria-label="Idealized gel. Wells at the top near the negative electrode, bands below, positive electrode at the bottom. See the table for distances.">' + g2 + '</svg>';
    }
    function gelItems() {
      var g = D.datasets.filter(function (s) { return s.id === 'gel-distance'; })[0];
      var ctxf = function () { return '<p class="small muted">' + esc(D.disclosure) + ' ' + esc(g.scenario) + '</p><div class="row" style="align-items:flex-start;gap:14px"><div style="flex:1 1 260px">' + gelSvg(g) + '</div><div style="flex:1 1 240px"><div class="chart-table"><table><caption class="small muted" style="text-align:left;padding:8px 12px">Distance migrated from the well</caption><thead><tr><th scope="col">Fragment length (bp)</th><th scope="col">Distance (mm)</th></tr></thead><tbody>' + g.rows.map(function (r) { return '<tr><td>' + r.bp + '</td><td>' + r.mm + '</td></tr>'; }).join('') + '</tbody></table></div></div></div>'; };
      return [
        { id: 'gel-far', kind: 'mc', prompt: 'Which of these fragments traveled farthest?', opts: ['250 base pairs', '500 base pairs', '1,000 base pairs', '2,000 base pairs'], answer: 0, why: 'It moved 48 mm, the greatest distance. In this model the smallest fragment goes farthest.', ctx: ctxf },
        { id: 'gel-rel', kind: 'mc', prompt: 'Describe the relationship between fragment length and distance traveled.', opts: ['Smaller fragments traveled farther in this model.', 'Larger fragments traveled farther in this model.', 'Length made no difference.'], answer: 0, why: 'As the length falls from 2,000 to 250 bp, the distance rises from 12 to 48 mm. DNA is negatively charged, so it moves toward the positive electrode, and smaller pieces move through the gel more easily.', ctx: ctxf },
        { id: 'gel-diff', kind: 'num', prompt: 'How much farther did the 500 bp fragment travel than the 2,000 bp fragment?', answer: 23, unit: 'mm', why: '35 mm − 12 mm = 23 mm.', ctx: ctxf }
      ];
    }
    function go() {
      if (st.tab === 'cross') cross();
      else if (st.tab === 'data') run('data', dataItems());
      else if (st.tab === 'gel') run('gel', gelItems());
      else if (st.tab === 'ext') run('ext', bank('extension-genetics').concat([]));
      else run('pic', bank('core-cell/observation'));
    }
    go();
  }
  window.Gen8 = { render: render, _t: { D: D, st: st } };
})();
