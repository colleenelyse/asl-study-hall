/* Biology Study Lab: Karyotype Reader (Unit 3). A made-up patient karyotype is drawn in code every round
   (chromosomes sorted by size into numbered groups, sex chromosomes last). Four steps: count, read the sex
   chromosomes, find the group that is different, name what you found. Fictional patients only. */
(function () {
  'use strict';
  var LEN = { 1: 92, 2: 88, 3: 76, 4: 70, 5: 66, 6: 62, 7: 58, 8: 54, 9: 52, 10: 50, 11: 50, 12: 48, 13: 44, 14: 42, 15: 40, 16: 36, 17: 34, 18: 32, 19: 28, 20: 26, 21: 20, 22: 22, X: 56, Y: 28 };
  var ROWS = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11, 12], [13, 14, 15, 16, 17, 18], [19, 20, 21, 22, 'S']];
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(a) { return a[rnd(a.length)]; }
  function seeded(k) { var s = 0; String(k).split('').forEach(function (c) { s = (s * 31 + c.charCodeAt(0)) >>> 0; }); return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* a patient: counts per group (1..22) and the sex chromosomes as a string */
  function patient() {
    var kinds = ['normal', 'normal', 't21', 't18', 't13', 'xxy', 'turner'];
    var kind = pick(kinds), sex = pick(['XX', 'XY']), g = {}, i;
    for (i = 1; i <= 22; i++) g[i] = 2;
    var odd = null;
    if (kind === 't21') { g[21] = 3; odd = '21'; }
    if (kind === 't18') { g[18] = 3; odd = '18'; }
    if (kind === 't13') { g[13] = 3; odd = '13'; }
    if (kind === 'xxy') { sex = 'XXY'; odd = 'S'; }
    if (kind === 'turner') { sex = 'X'; odd = 'S'; }
    var total = 0; for (i = 1; i <= 22; i++) total += g[i]; total += sex.length;
    return { kind: kind, g: g, sex: sex, odd: odd, total: total };
  }

  function chromo(id, x, y0, withLabel) {
    var L = LEN[id], r = seeded('c' + id), cp = 0.35 + r() * 0.3, w = 13, bands = '', n = 3 + Math.floor(L / 20), k;
    for (k = 0; k < n; k++) { var by = 4 + r() * (L - 8); bands += '<rect x="' + x + '" y="' + (y0 + by) + '" width="' + w + '" height="' + (1.5 + r() * 2.5) + '" fill="#2b2f45" opacity="' + (0.35 + r() * 0.45) + '"/>'; }
    var cy = y0 + L * cp;
    return '<rect x="' + x + '" y="' + y0 + '" width="' + w + '" height="' + L + '" rx="6" fill="#c7cde6" stroke="#8d96c4"/>' + bands + '<rect x="' + (x - 1) + '" y="' + (cy - 2) + '" width="' + (w + 2) + '" height="4" fill="#12142a"/>' + '<ellipse cx="' + (x + w / 2) + '" cy="' + cy + '" rx="3" ry="4" fill="#8d96c4"/>';
  }

  function slotHtml(key, count, cx, cy, sw, sexStr, sel, rev) {
    var out = '', ids = [], i;
    if (key === 'S') ids = sexStr.split(''); else for (i = 0; i < count; i++) ids.push(String(key));
    var gap = 19, total = ids.length * gap - 6, x0 = cx - total / 2, base = cy + 98;
    for (i = 0; i < ids.length; i++) out += chromo(ids[i], x0 + i * gap, base - LEN[ids[i]], false);
    var label = key === 'S' ? 'Sex chromosomes' : 'Group ' + key;
    var cls = (sel ? '#ffc83d' : 'transparent'), fill = rev ? 'rgba(123,232,189,.12)' : 'rgba(255,255,255,.03)', stroke = rev ? '#7be8bd' : cls;
    return '<g class="ks" data-k="' + key + '" role="button" tabindex="0" aria-label="' + label + ', select this group" aria-pressed="' + (!!sel) + '" style="cursor:pointer"><rect x="' + (cx - sw / 2 + 2) + '" y="' + cy + '" width="' + (sw - 4) + '" height="130" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' + out + '<text x="' + cx + '" y="' + (cy + 122) + '" text-anchor="middle" font-size="22" fill="#dbeaf2" font-weight="700">' + (key === 'S' ? 'Sex' : key) + '</text></g>';
  }

  function svg(P, sel, rev) {
    var rowH = 138, h = ROWS.length * rowH + 4, out = '';
    ROWS.forEach(function (row, ri) {
      var sw = 740 / row.length;
      row.forEach(function (k, ci) { out += slotHtml(k, k === 'S' ? 0 : P.g[k], 10 + sw * ci + sw / 2, ri * rowH + 2, sw, P.sex, sel === String(k), rev && P.odd === String(k)); });
    });
    return '<svg viewBox="0 0 760 ' + h + '" role="img" aria-label="Karyotype: chromosomes arranged in numbered groups by size, with the sex chromosomes last. Use the counts table to read it without the picture." style="width:100%;height:auto;background:#12142a;border:1px solid #3a4157;border-radius:12px">' + out + '</svg>';
  }

  var st = { P: null, step: 1, sel: null, score: 0 };

  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, head = ctx.pageHead;
    function fresh() { st.P = patient(); st.step = 1; st.sel = null; st.score = 0; st.reveal = false; draw(); }
    function table() {
      var P = st.P, rows = '';
      for (var i = 1; i <= 22; i++) rows += '<tr><th scope="row">' + i + '</th><td>' + P.g[i] + '</td></tr>';
      rows += '<tr><th scope="row">Sex chromosomes</th><td>' + P.sex.length + '</td></tr>';
      return '<details class="card" style="margin-top:12px"><summary><strong>Chromosome counts as a table</strong> (same information as the picture)</summary><div class="chart-table" style="max-height:none"><table><thead><tr><th scope="col">Group</th><th scope="col">Chromosomes</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="small muted">The sex chromosomes are listed by number only here. Read the picture, or use this to count.</p></details>';
    }
    function panel() {
      var P = st.P, s = st.step;
      if (s === 1) return '<h2>Step 1: Count the chromosomes</h2><p>Count every chromosome in the karyotype, including the sex chromosomes. A typical human body cell has 46.</p><div class="field"><label for="k-n">Total chromosomes</label><input id="k-n" type="number" inputmode="numeric" min="0" max="100" style="max-width:140px"></div><button id="k-go" class="primary">Check</button><div id="k-fb" aria-live="polite"></div>';
      if (s === 2) return '<h2>Step 2: Read the sex chromosomes</h2><p>Look at the last group. Which sex chromosomes does this karyotype show?</p><div class="quiz-options" role="group" aria-label="Sex chromosomes">' + ['XX', 'XY', 'X', 'XXY'].map(function (o, k) { return '<button class="option" data-o="' + o + '"><span class="letter">' + 'ABCD'[k] + '</span>' + o + '</button>'; }).join('') + '</div><div id="k-fb" aria-live="polite"></div>';
      if (s === 3) return '<h2>Step 3: Find what is different</h2><p>Each numbered group should have <strong>two</strong> chromosomes (the sex chromosomes are XX or XY). Select the group that has the wrong number, or choose the button if everything looks typical.</p><div class="row"><button id="k-pick" class="primary"' + (st.sel ? '' : ' disabled') + '>Check the group I selected' + (st.sel ? ' (' + (st.sel === 'S' ? 'sex chromosomes' : 'group ' + st.sel) + ')' : '') + '</button><button id="k-none">Nothing is different</button></div><div id="k-fb" aria-live="polite"></div>';
      if (s === 4) return '<h2>Step 4: Name what you found</h2><div class="quiz-options" role="group" aria-label="Result">' + [['normal', 'A typical karyotype (nothing extra or missing)'], ['extra', 'An extra chromosome (three copies instead of two)'], ['missing', 'A missing chromosome (one copy instead of two)']].map(function (o, k) { return '<button class="option" data-o="' + o[0] + '"><span class="letter">' + 'ABC'[k] + '</span>' + o[1] + '</button>'; }).join('') + '</div><div id="k-fb" aria-live="polite"></div>';
      var P2 = P, finding = P2.kind === 'normal' ? 'a typical karyotype with ' + P2.total + ' chromosomes (' + P2.sex + ')' : P2.kind === 't21' ? 'three copies of chromosome 21 (47 chromosomes). An extra copy of a chromosome is called a trisomy; three copies of 21 is the cause of Down syndrome' : P2.kind === 't18' ? 'three copies of chromosome 18 (47 chromosomes), called trisomy 18' : P2.kind === 't13' ? 'three copies of chromosome 13 (47 chromosomes), called trisomy 13' : P2.kind === 'xxy' ? 'an extra X chromosome (XXY, 47 chromosomes)' : 'only one sex chromosome, an X (45 chromosomes)';
      return '<h2>Round complete: ' + st.score + ' of 4</h2><p>This karyotype shows ' + esc(finding) + '.</p><p class="small muted">A karyotype only shows chromosomes. It cannot tell you how a person feels or what they are like.</p><button id="k-new" class="primary">New patient</button>';
    }
    function fb(ok, msg) { var f = document.getElementById('k-fb'); f.innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite.') + '</strong>' + msg + '</div><button id="k-next" class="primary">' + (st.step === 4 ? 'See the result' : 'Next step') + '</button>'; ctx.announce.textContent = ok ? 'Correct' : 'Incorrect'; var b = document.getElementById('k-next'); b.focus(); b.onclick = function () { st.step++; draw(); }; }
    function lock(sel) { Array.prototype.slice.call(document.querySelectorAll(sel)).forEach(function (b) { b.disabled = true; }); }
    function wire() {
      var P = st.P;
      var go = document.getElementById('k-go');
      if (go) go.onclick = function () { var v = +document.getElementById('k-n').value, ok = v === P.total; if (ok) st.score++; lock('#k-go'); fb(ok, ok ? ' There are ' + P.total + ' chromosomes: ' + (P.total === 46 ? 'the typical number (23 pairs).' : P.total === 47 ? 'one more than the typical 46.' : 'one fewer than the typical 46.') : ' Count again: the groups add up to ' + P.total + ' (a typical cell has 46).'); };
      if (st.step === 2) Array.prototype.slice.call(document.querySelectorAll('.option')).forEach(function (b) { b.onclick = function () { var ok = b.getAttribute('data-o') === P.sex; if (ok) st.score++; lock('.option'); fb(ok, ' The sex chromosomes here are ' + P.sex + '. XX is typical for a female and XY for a male.' + (P.sex.length !== 2 ? ' This one does not have the usual two.' : '')); }; });
      var pk = document.getElementById('k-pick'), nn = document.getElementById('k-none');
      if (pk) pk.onclick = function () { var ok = P.odd === st.sel; if (ok) st.score++; lock('#k-pick,#k-none'); st.reveal = true; fbReveal(ok); };
      if (nn) nn.onclick = function () { var ok = P.odd === null; if (ok) st.score++; lock('#k-pick,#k-none'); st.reveal = true; fbReveal(ok); };
      if (st.step === 4) Array.prototype.slice.call(document.querySelectorAll('.option')).forEach(function (b) { b.onclick = function () { var want = P.kind === 'normal' ? 'normal' : P.kind === 'turner' ? 'missing' : 'extra', ok = b.getAttribute('data-o') === want; if (ok) st.score++; lock('.option'); fb(ok, ok ? ' ' + (want === 'normal' ? 'Every group has its pair, so nothing is extra or missing.' : want === 'extra' ? 'Three copies instead of two means an extra chromosome.' : 'Only one X instead of a pair means a chromosome is missing.') : ' The answer is: ' + ({ normal: 'a typical karyotype', extra: 'an extra chromosome', missing: 'a missing chromosome' })[want] + '.'); }; });
      var nw = document.getElementById('k-new'); if (nw) nw.onclick = fresh;
      Array.prototype.slice.call(document.querySelectorAll('.ks')).forEach(function (g) {
        function act() { if (st.step !== 3 || st.reveal) return; st.sel = g.getAttribute('data-k'); draw(true); }
        g.onclick = act; g.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } };
      });
    }
    function fbReveal(ok) {
      var P = st.P, name = P.odd === null ? 'none' : P.odd === 'S' ? 'the sex chromosomes' : 'group ' + P.odd;
      document.getElementById('k-fb').innerHTML = '';
      document.querySelector('#k-svg').innerHTML = svg(P, st.sel, true); wire();
      fb(ok, P.odd === null ? ' Every group has two chromosomes and the sex chromosomes are ' + P.sex + ', so nothing is different.' : ' The difference is in ' + name + ': ' + (P.odd === 'S' ? 'there are ' + P.sex.length + ' instead of two.' : 'there are ' + P.g[P.odd] + ' chromosomes instead of two.'));
    }
    function draw(keepFocus) {
      setMain(head('Earlier units', 'Karyotype Reader', 'A made-up patient’s chromosomes have been sorted into numbered groups. Read the karyotype in four steps. Every round is a new patient.') +
        '<div class="workspace"><section class="card"><div id="k-svg">' + svg(st.P, st.sel, st.step > 3) + '</div>' + (st.step === 3 ? '<p class="small muted">Select a group by tapping it, or by tabbing to it and pressing Enter.</p>' : '') + table() + '</section><section class="card">' + panel() + '</section></div>');
      wire();
      if (keepFocus && st.sel) { var g = document.querySelector('.ks[data-k="' + st.sel + '"]'); if (g) g.focus(); }
    }
    if (!st.P) st.P = patient(), st.step = 1;
    draw();
  }
  window.KaryotypeReader = { render: render, _t: { patient: patient, st: st } };
})();
