/* asl.cool/algebra1 — hands-on labs (2026-12-12; engine copied from /algebra2). Sliders, menus, and buttons only (no drag-only controls),
   graphs drawn with GEO.fig; the balance scale, number lines, and area model are their own small SVGs. Colleen's top priority: explanations
   "as visual and animated as possible", so several labs move (the balance tips, dots slide, steps walk, points appear one at a time).
   Every animation is skipped when the reader asks for reduced motion. Readouts are plain words in aria-live boxes.
   Each lab: { u: unit, lesson: 'n.n', name, blurb, render(el) }. Plain ES5, no backticks. */
(function () {
  var GEO = window.GEO;
  GEO.labs = {};
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function $(id) { return document.getElementById(id); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function m(v) { v = r2(v); if (Math.abs(v) < 1e-9) v = 0; return v < 0 ? '−' + (-v) : String(v); }        // number with a real minus sign
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function frac(t, d) { if (d < 0) { t = -t; d = -d; } var g = gcd(t, d) || 1; t /= g; d /= g; return d === 1 ? m(t) : m(t) + '/' + d; }
  function fr(v) { var F = { 0.25: '1/4', 0.5: '1/2', 0.75: '3/4', 1.5: '3/2', 2.5: '5/2', 0.2: '1/5' }, a = Math.abs(v); return (v < 0 ? '−' : '') + (F[a] || String(r2(a))); }
  function slider(id, label, min, max, val, step) { return '<label class="lab-sl"><span>' + label + ': <b id="' + id + 'v">' + val + '</b></span><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + val + '"></label>'; }
  function select(id, label, opts, sel) { return '<label class="lab-sl"><span>' + label + '</span><select id="' + id + '">' + opts.map(function (o, i) { return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>'; }
  function btn(id, label, kind) { return '<button class="k-btn k-' + (kind || 'secondary') + '" type="button" id="' + id + '">' + label + '</button>'; }
  function niceStep(span) { var raw = span / 8, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), n = raw / p; return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * p; }
  function term(v, x) { if (Math.abs(v) < 1e-9) return ''; var a = Math.abs(v), c = (a === 1 && x) ? '' : fr(a); return (v < 0 ? ' − ' : ' + ') + c + (x || ''); }
  function lead(v, x) { var a = Math.abs(v), c = (a === 1 && x) ? '' : fr(a); return (v < 0 ? '−' : '') + c + (x || ''); }
  function line(mv, b) { return 'y = ' + (mv ? lead(mv, 'x') + term(b) : m(b)); }
  function on(ids, ev, f) { ids.forEach(function (id) { $(id)[ev] = f; }); }
  /* a little "play" helper: calls step(i) for i = 1..n, one every ms; with reduced motion it jumps to the end */
  function play(n, ms, step, done) { var i = 0, t;
    if (RM) { step(n); if (done) done(); return function () {}; }
    function go() { i++; step(i); if (i < n) t = setTimeout(go, ms); else if (done) done(); } go();
    return function () { clearTimeout(t); }; }
  var CSS = '.a1-svg{display:block;width:100%;height:auto;max-width:620px;margin:0 auto}.a1-big{font-size:21px;font-weight:800;margin:0 0 6px}.a1-row{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}' +
    '.a1-beam,.a1-pan{transition:transform .7s cubic-bezier(.3,1.4,.5,1)}.a1-dot{transition:transform .8s ease}.a1-gone{opacity:.25;transition:opacity .3s}.a1-pop{animation:a1pop .45s ease both}' +
    '.a1-work{display:grid;grid-template-columns:auto auto auto;justify-content:start;column-gap:8px;font-size:18px;font-weight:700;background:var(--k-surface2);border-radius:10px;padding:8px 14px;margin:8px 0}.a1-work .L{text-align:right}.a1-work .o{color:#ff8fb1;font-size:15px;border-bottom:2px solid var(--k-mute)}' +
    '.a1-ok{color:#9ff0c9;font-weight:800}.a1-no{color:#ffc2d2;font-weight:800}.a1-tbl{border-collapse:collapse;margin:6px 0;font-size:16px}.a1-tbl td,.a1-tbl th{border:1px solid var(--k-line);padding:4px 8px;text-align:center}.a1-tbl .ar{color:#ffe49a;font-size:13px;border:0}' +
    '.a1-badge{display:inline-block;border-radius:999px;padding:4px 12px;font-weight:800}@keyframes a1pop{from{opacity:0;transform:scale(.6)}}' +
    '@media (prefers-reduced-motion:reduce){.a1-beam,.a1-pan,.a1-dot,.a1-gone{transition:none!important}.a1-pop{animation:none!important}}';
  function css() { if ($('a1labcss')) return; var s = document.createElement('style'); s.id = 'a1labcss'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- Unit 1: Balance Scale (1.3 to 1.5) ---------- */
  var BAL = [[3, 2, 1, 8, 3], [2, 5, 0, 11, 3], [4, 1, 2, 7, 3], [5, 0, 2, 9, 3], [3, 4, 0, 16, 4], [2, 0, 5, 6, 2]];   // a, b, c, d, x: ax + b = cx + d
  function balEq(L, R) { function sd(s) { var t = []; if (s.x) t.push((s.x === 1 ? '' : s.x) + 'x'); if (s.n || !s.x) t.push(String(s.n)); return t.join(' + '); } return sd(L) + ' = ' + sd(R); }
  GEO.labs.balance = {
    u: 1, lesson: '1.5', name: 'Balance Scale', blurb: 'An equation is a balance. Take the same thing off both sides and it stays level, until x is alone.',
    render: function (el) {
      css();
      el.innerHTML = '<div class="lab"><div class="labfig"><svg class="a1-svg" id="bs" viewBox="0 0 600 340" role="img" aria-labelledby="bst"><title id="bst">A balance scale</title></svg></div><div class="labside">' +
        select('bp', 'Equation', BAL.map(function (p) { return balEq({ x: p[0], n: p[1] }, { x: p[2], n: p[3] }); }).concat(['A new random one'])) +
        '<p style="margin:0 0 4px;font-weight:700">Do the same thing to BOTH sides:</p><div class="a1-row">' + btn('bx', 'Take 1 x off both sides') + btn('b1', 'Take 1 off both sides') + btn('ba', 'Add 1 to both sides') + btn('bd', 'Split into equal groups') + '</div>' +
        '<p style="margin:0 0 4px;font-weight:700">Or see what goes wrong:</p><div class="a1-row">' + btn('bo', 'Take 1 off the left side only', 'tertiary') + btn('bu', '↩ Undo', 'tertiary') + '</div>' +
        '<div class="labout" id="bo2" aria-live="polite"></div><div id="bw"></div></div></div>';
      var L, R, X0, hist, log, broken, pend = null, start;
      function newProb() {
        if (pend) { clearTimeout(pend.t); pend = null; }
        var k = +$('bp').value, p;
        if (k < BAL.length) p = BAL[k];
        else for (;;) { var x0 = 1 + Math.floor(Math.random() * 4), a = 1 + Math.floor(Math.random() * 5), c = Math.floor(Math.random() * a), b = Math.floor(Math.random() * 6), d = (a - c) * x0 + b; if (a + b <= 10 && c + d <= 12 && (a > 1 || c > 0)) { p = Math.random() < 0.3 ? [c, d, a, b, x0] : [a, b, c, d, x0]; break; } }
        L = { x: p[0], n: p[1] }; R = { x: p[2], n: p[3] }; X0 = p[4]; hist = []; log = [{ row: balEq(L, R) }]; broken = false; start = balEq(L, R); draw(true);
      }
      function wt(s) { return s.x * X0 + s.n; }
      function pieces(s, side) {      // x-blocks in the bottom rows, ones stacked above them; 5 to a row
        var out = '', cx = side === 'L' ? 90 : 510, per = 5, yb = 244, i;
        function xAt(i, w) { return cx - per * 17 + (i % per) * 34 + (34 - w) / 2; }
        for (i = 0; i < s.x; i++) { var x = xAt(i, 30), y = yb - 42 - Math.floor(i / per) * 46; out += '<g data-k="x"><rect x="' + x + '" y="' + y + '" width="30" height="42" rx="6" fill="#4fd1c5" stroke="#12142a" stroke-width="2"/><text x="' + (x + 15) + '" y="' + (y + 28) + '" font-size="20" font-weight="800" text-anchor="middle" fill="#12142a" font-style="italic">x</text></g>'; }
        yb -= Math.ceil(s.x / per) * 46;
        for (i = 0; i < s.n; i++) { var u = xAt(i, 28), v = yb - 28 - Math.floor(i / per) * 32; out += '<g data-k="n"><rect x="' + u + '" y="' + v + '" width="28" height="28" rx="4" fill="#f5c537" stroke="#12142a" stroke-width="2"/><text x="' + (u + 14) + '" y="' + (v + 20) + '" font-size="16" font-weight="800" text-anchor="middle" fill="#12142a">1</text></g>'; }
        return out;
      }
      function draw(first) {
        var lw = wt(L), rw = wt(R), ang = Math.max(-14, Math.min(14, (rw - lw) * 3)), dy = Math.sin(ang * Math.PI / 180) * 210;
        var svg = $('bs');
        if (first || !svg.querySelector('.a1-beam')) svg.innerHTML = '<title id="bst">A balance scale</title><polygon points="300,92 262,310 338,310" fill="#353a62"/><rect x="220" y="308" width="160" height="14" rx="6" fill="#353a62"/>' +
          '<g class="a1-beam" style="transform-origin:300px 90px"><rect x="86" y="84" width="428" height="12" rx="6" fill="#a4aaca"/><circle cx="300" cy="90" r="9" fill="#eef0fa"/></g>' +
          ['L', 'R'].map(function (sd) { var cx = sd === 'L' ? 90 : 510; return '<g class="a1-pan" id="pan' + sd + '"><line x1="' + cx + '" y1="92" x2="' + (cx - 80) + '" y2="250" stroke="#a4aaca" stroke-width="2"/><line x1="' + cx + '" y1="92" x2="' + (cx + 80) + '" y2="250" stroke="#a4aaca" stroke-width="2"/><path d="M' + (cx - 92) + ' 250 L' + (cx + 92) + ' 250 L' + (cx + 70) + ' 266 L' + (cx - 70) + ' 266 Z" fill="#7a809f"/><g class="pcs"></g></g>'; }).join('') +
          '<text id="bsl" x="300" y="34" font-size="28" font-weight="800" text-anchor="middle" fill="#eef0fa"></text>';
        svg.querySelector('.a1-beam').style.transform = 'rotate(' + ang + 'deg)';
        $('panL').style.transform = 'translateY(' + (-dy) + 'px)'; $('panR').style.transform = 'translateY(' + dy + 'px)';
        $('panL').querySelector('.pcs').innerHTML = pieces(L, 'L'); $('panR').querySelector('.pcs').innerHTML = pieces(R, 'R');
        $('bsl').textContent = broken ? balEq(L, R).replace(' = ', ' ≠ ') : balEq(L, R);
        svg.setAttribute('aria-label', 'Balance scale. Left pan: ' + L.x + ' x-blocks and ' + L.n + ' ones. Right pan: ' + R.x + ' x-blocks and ' + R.n + ' ones. ' + (lw === rw ? 'It is level.' : (lw > rw ? 'The left side is lower.' : 'The right side is lower.')));
        var solved = !broken && ((L.x === 1 && !L.n && !R.x) || (R.x === 1 && !R.n && !L.x));
        var xs = Math.min(L.x, R.x), ns = Math.min(L.n, R.n), divOK = !broken && ((L.x > 1 && !L.n && !R.x && R.n % L.x === 0) || (R.x > 1 && !R.n && !L.x && L.n % R.x === 0));
        $('bx').disabled = broken || !xs; $('b1').disabled = broken || !ns; $('ba').disabled = broken || L.n >= 14 || R.n >= 14; $('bd').disabled = !divOK; $('bo').disabled = broken || !L.n || solved; $('bu').disabled = !hist.length;
        var k = L.x ? L.x : R.x;
        $('bd').textContent = divOK ? 'Split both sides into ' + k + ' equal groups' : 'Split into equal groups';
        var msg;
        if (broken) msg = '<p class="a1-no">Not balanced!</p><p>You took 1 off the left side only. The left side got lighter, so it went UP. The two sides are not equal anymore: ' + balEq(L, R) + ' is not true. Press <b>Undo</b> and do it to both sides.</p>';
        else if (solved) msg = '<p class="a1-ok">Solved: x = ' + (L.x ? R.n : L.n) + '</p><p>One x balances ' + (L.x ? R.n : L.n) + ' ones, so each x weighs ' + X0 + '. Check in the first equation: ' + start.replace(/(\d*)x/g, function (s0, c) { return c ? c + '(' + X0 + ')' : String(X0); }) + ' → ' + (BALv(start, X0)) + ' ✓</p>';
        else msg = '<p class="a1-big">' + balEq(L, R) + '</p><p><b>Level.</b> Both sides weigh the same. ' + (xs ? 'There are x-blocks on both sides: take x’s off both sides.' : ns ? 'There are ones on both sides: take ones off both sides.' : divOK ? 'Only x’s on one side and only ones on the other: split both sides into ' + k + ' equal groups.' : 'Keep going: get x alone.') + '</p>';
        $('bo2').innerHTML = msg;
        $('bw').innerHTML = '<div class="a1-work" aria-label="Your steps">' + log.map(function (r) { var p = r.row.split(' = '); return (r.op ? '<div class="L o">' + r.op + '</div><div></div><div class="o">' + r.op + '</div>' : '') + '<div class="L">' + p[0] + '</div><div>=</div><div>' + p[1] + '</div>'; }).join('') + '</div>';
      }
      function BALv(eq, x) { var p = eq.split(' = '); function ev(s) { return s.split(' + ').reduce(function (t, u) { return t + (u.indexOf('x') >= 0 ? (+u.replace('x', '') || 1) * x : +u); }, 0); } return ev(p[0]) + ' = ' + ev(p[1]); }
      function act(f, op, kind) {
        if (pend) { clearTimeout(pend.t); pend.f(); }      // a quick second click finishes the first move at once
        hist.push({ L: { x: L.x, n: L.n }, R: { x: R.x, n: R.n }, log: log.slice(), broken: broken });
        var mark = kind ? [].slice.call($('bs').querySelectorAll('g[data-k="' + kind + '"]')) : [];
        function apply() { pend = null; f(); var last = log[log.length - 1];
          if (op) { if (last.op && last.kind === op.kind && op.merge) { last.cnt += 1; last.op = op.sym(last.cnt); last.row = balEq(L, R); } else log.push({ op: op.sym(1), kind: op.kind, cnt: 1, row: balEq(L, R) }); }
          draw(); }
        if (RM || !mark.length) { apply(); return; }
        mark.forEach(function (g) { g.classList.add('a1-gone'); }); pend = { f: apply, t: setTimeout(apply, 320) };
      }
      $('bp').onchange = newProb;
      $('bx').onclick = function () { act(function () { L.x--; R.x--; }, { kind: 'x', merge: true, sym: function (c) { return '−' + (c === 1 ? '' : c) + 'x'; } }); };
      $('b1').onclick = function () { act(function () { L.n--; R.n--; }, { kind: 'n', merge: true, sym: function (c) { return '−' + c; } }); };
      $('ba').onclick = function () { act(function () { L.n++; R.n++; }, { kind: 'a', merge: true, sym: function (c) { return '+' + c; } }); };
      $('bd').onclick = function () { var k = L.x || R.x; act(function () { if (L.x) { R.n /= L.x; L.x = 1; } else { L.n /= R.x; R.x = 1; } }, { kind: 'd', sym: function () { return '÷ ' + k; } }); };
      $('bo').onclick = function () { act(function () { L.n--; broken = true; }, null); };
      $('bu').onclick = function () { if (pend) { clearTimeout(pend.t); pend.f(); } var h = hist.pop(); if (!h) return; L = h.L; R = h.R; log = h.log; broken = h.broken; draw(); };
      newProb();
    }
  };

  /* ---------- Unit 2: Inequality Flip (2.2) ---------- */
  var IQ = [{ a: -2, c: 6, r: '<' }, { a: -3, c: 9, r: '≥' }, { a: -1, c: 2, r: '>' }, { a: -4, c: -8, r: '≤' }, { a: 2, c: -6, r: '<' }];
  var RS = { '<': '&lt;', '>': '&gt;', '≤': '≤', '≥': '≥', '=': '=' }, FL = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  function relOf(p, q) { return p < q - 1e-9 ? '<' : p > q + 1e-9 ? '>' : '='; }
  function holds(r, a, b) { return r === '<' ? a < b : r === '>' ? a > b : r === '≤' ? a <= b : a >= b; }
  GEO.labs.flip = {
    u: 2, lesson: '2.2', name: 'Inequality Flip', blurb: 'Multiply both sides by a negative and watch the two numbers trade places on the number line. That is why the sign flips.',
    render: function (el) {
      css();
      el.innerHTML = '<h3 style="margin:0 0 8px">Part 1: two numbers</h3><div class="lab"><div class="labfig"><svg class="a1-svg" id="fn" viewBox="0 0 600 150" role="img" aria-label="A number line with two dots"></svg></div><div class="labside">' +
        slider('fp', 'First number', -5, 5, 2) + slider('fq', 'Second number', -5, 5, 5) +
        select('fo', 'Do this to both', ['add', 'subtract', 'multiply by', 'divide by'], 2) + slider('fk', 'by this number', -4, 4, -2) +
        '<div class="a1-row">' + btn('fgo', 'Do it to both numbers', 'primary') + btn('frs', 'Start over') + '</div><div class="labout" id="fo1" aria-live="polite"></div></div></div>' +
        '<h3 style="margin:18px 0 8px;padding-top:14px;border-top:1px solid var(--k-line)">Part 2: solve and test</h3><div class="lab"><div class="labfig" id="fn2"></div><div class="labside">' +
        select('fi', 'Inequality', IQ.map(function (q) { return (q.a === -1 ? '−' : m(q.a)) + 'x ' + RS[q.r] + ' ' + m(q.c); })) +
        '<div class="a1-row">' + btn('fkeep', 'Divide and KEEP the sign') + btn('fflip', 'Divide and FLIP the sign') + '</div>' + slider('ft', 'Test a number: x', -8, 8, 0) +
        '<div class="labout" id="fo2" aria-live="polite"></div></div></div>';
      var X = function (v) { return 30 + (v + 20) * 13.5; }, done = false, pick2 = -1;
      function base() {
        var s = '<line x1="10" y1="100" x2="590" y2="100" stroke="#eef0fa" stroke-width="2.5"/>';
        for (var v = -20; v <= 20; v++) s += '<line x1="' + X(v) + '" y1="' + (v % 5 ? 95 : 90) + '" x2="' + X(v) + '" y2="' + (v % 5 ? 105 : 110) + '" stroke="#a4aaca" stroke-width="' + (v % 5 ? 1 : 2) + '"/>' + (v % 5 ? '' : '<text x="' + X(v) + '" y="134" font-size="20" fill="#a4aaca" text-anchor="middle">' + m(v) + '</text>');
        return s + '<line x1="' + X(0) + '" y1="80" x2="' + X(0) + '" y2="120" stroke="#a685f2" stroke-width="2" stroke-dasharray="4 3"/>';
      }
      function calc(v) { var o = +$('fo').value, k = +$('fk').value; return o === 0 ? v + k : o === 1 ? v - k : o === 2 ? v * k : v / k; }
      function opTxt() { var o = +$('fo').value, k = +$('fk').value; return ['add ', 'subtract ', 'multiply by ', 'divide by '][o] + m(k); }
      function draw1() {
        var p = +$('fp').value, q = +$('fq').value, o = +$('fo').value, k = +$('fk').value;
        $('fpv').textContent = m(p); $('fqv').textContent = m(q); $('fkv').textContent = m(k);
        var bad = o >= 2 && k === 0; $('fgo').disabled = bad;
        var P = done ? calc(p) : p, Q = done ? calc(q) : q;
        var svg = $('fn');
        if (!svg.querySelector('#dP')) svg.innerHTML = base() + '<g id="gh"></g><g class="a1-dot" id="dP"><circle cx="0" cy="100" r="12" fill="#4fd1c5" stroke="#12142a" stroke-width="2"/><text x="0" y="78" font-size="20" font-weight="800" text-anchor="middle" fill="#4fd1c5">1st</text></g>' +
          '<g class="a1-dot" id="dQ"><circle cx="0" cy="100" r="12" fill="#f5c537" stroke="#12142a" stroke-width="2"/><text x="0" y="78" font-size="20" font-weight="800" text-anchor="middle" fill="#f5c537">2nd</text></g><text id="frl" x="300" y="34" font-size="28" font-weight="800" text-anchor="middle" fill="#eef0fa"></text>';
        $('gh').innerHTML = done ? '<circle cx="' + X(p) + '" cy="100" r="8" fill="none" stroke="#4fd1c5" stroke-width="2" stroke-dasharray="3 3"/><circle cx="' + X(q) + '" cy="100" r="8" fill="none" stroke="#f5c537" stroke-width="2" stroke-dasharray="3 3"/>' : '';
        $('dP').style.transform = 'translateX(' + X(Math.max(-20, Math.min(20, P))) + 'px)'; $('dQ').style.transform = 'translateX(' + X(Math.max(-20, Math.min(20, Q))) + 'px)';
        var r0 = relOf(p, q), r1 = relOf(P, Q);
        $('frl').innerHTML = m(P) + ' ' + RS[r1] + ' ' + m(Q);
        svg.setAttribute('aria-label', 'Number line: the first number is at ' + m(P) + ' and the second number is at ' + m(Q) + '.');
        var h = '<p class="a1-big">Start: ' + m(p) + ' ' + RS[r0] + ' ' + m(q) + '</p>';
        if (bad) h += '<p class="hint">You cannot ' + (o === 2 ? 'multiply by 0 here (both become 0)' : 'divide by 0') + '. Pick another number.</p>';
        else if (!done) h += '<p>Press <b>Do it to both numbers</b> to ' + opTxt() + ' on both sides and watch the dots move.</p>';
        else {
          h += '<p class="a1-big">After you ' + opTxt() + ': ' + m(P) + ' ' + RS[r1] + ' ' + m(Q) + '</p>';
          if (r0 === '=') h += '<p>Equal numbers stay equal, whatever you do to both.</p>';
          else if (r0 !== r1) h += '<p class="a1-no">The sign flipped!</p><p>Multiplying or dividing by a NEGATIVE number flips every number to the other side of 0, like a mirror. The number that was on the left ends up on the right. So the inequality sign has to turn around.</p>';
          else h += '<p class="a1-ok">The sign stays the same.</p><p>' + (o < 2 ? 'Adding or subtracting slides both numbers the same distance, so their order never changes.' : 'Multiplying or dividing by a POSITIVE number stretches or shrinks the number line, but the order stays the same.') + '</p>';
        }
        $('fo1').innerHTML = h;
      }
      function draw2() {
        var Q = IQ[+$('fi').value], t = +$('ft').value, cut = Q.c / Q.a, need = Q.a < 0;
        $('ftv').textContent = m(t);
        var orig = holds(Q.r, Q.a * t, Q.c), lhs = (Q.a === -1 ? '−' : m(Q.a)) + 'x';
        var h = '<p class="a1-big">' + lhs + ' ' + RS[Q.r] + ' ' + m(Q.c) + '</p>';
        var spec = { alt: 'Number line', nl: [-8, 8], dots: [[t, 'closed', 'c']] };
        if (pick2 >= 0) {
          var r = pick2 === 1 ? FL[Q.r] : Q.r, right = (pick2 === 1) === need;
          var lo = r === '>' || r === '≥' ? cut : -Infinity, hi = r === '<' || r === '≤' ? cut : Infinity, cl = r === '≤' || r === '≥';
          spec.iv = [{ lo: lo, hi: hi, lc: cl, hc: cl, c: right ? 'a' : 'b' }];
          spec.alt = 'Number line showing x ' + r + ' ' + m(cut) + ' and a pink test dot at ' + m(t) + '.';
          var inGraph = holds(r, t, cut);
          h += '<p>Divide both sides by ' + m(Q.a) + (pick2 ? ' and flip' : ' and keep') + ' the sign: <b>x ' + RS[r] + ' ' + m(cut) + '</b></p>' +
            '<p>Test x = ' + m(t) + ' in the ORIGINAL: ' + (Q.a === -1 ? '−' : m(Q.a)) + '(' + m(t) + ') = ' + m(Q.a * t) + '. Is ' + m(Q.a * t) + ' ' + RS[Q.r] + ' ' + m(Q.c) + '? <b>' + (orig ? 'Yes' : 'No') + '.</b></p>' +
            '<p>Is ' + m(t) + ' on the shaded part of the graph? <b>' + (inGraph ? 'Yes' : 'No') + '.</b> ' + (orig === inGraph ? '<span class="a1-ok">They agree.</span>' : '<span class="a1-no">They disagree!</span>') + '</p>' +
            (right ? '<p class="a1-ok">This answer is right' + (need ? ': you divided by a negative, so the sign flips.' : ': you divided by a positive, so the sign stays.') + ' Move the test number: every test agrees.</p>' : '<p class="a1-no">This answer is wrong.</p><p>Slide the test number around: some numbers disagree. ' + (need ? 'Dividing by a NEGATIVE flips the sign.' : 'Dividing by a POSITIVE keeps the sign.') + '</p>');
        } else h += '<p>Pick one: keep the sign or flip it. Then slide the test number and see whether the graph tells the truth.</p>';
        $('fn2').innerHTML = GEO.fig(spec);
        $('fo2').innerHTML = h;
      }
      on(['fp', 'fq', 'fk'], 'oninput', function () { done = false; draw1(); }); $('fo').onchange = function () { done = false; draw1(); };
      $('fgo').onclick = function () { done = true; draw1(); }; $('frs').onclick = function () { done = false; draw1(); };
      $('fi').onchange = function () { pick2 = -1; draw2(); }; $('ft').oninput = draw2;
      $('fkeep').onclick = function () { pick2 = 0; draw2(); }; $('fflip').onclick = function () { pick2 = 1; draw2(); };
      draw1(); draw2();
    }
  };

  /* ---------- Unit 3: Arithmetic Sequence Builder (3.5) ---------- */
  GEO.labs.sequence = {
    u: 3, lesson: '3.5', name: 'Arithmetic Sequence Builder', blurb: 'Pick a first term and a common difference. Build the sequence one term at a time and find any term with the formula.',
    render: function (el) {
      css();
      el.innerHTML = '<div class="lab"><div class="labfig" id="sqf"></div><div class="labside">' + slider('sa', 'First term a₁', -10, 10, 3) + slider('sd', 'Common difference d', -5, 5, 2) + slider('sn', 'Find term number n', 1, 30, 8) +
        '<div class="a1-row">' + btn('sgo', '▶ Build it one term at a time', 'primary') + '</div><div class="labout" id="sqo" aria-live="polite"></div></div></div>';
      var shown = 10, stop = function () {};
      function draw() {
        var a = +$('sa').value, d = +$('sd').value, n = +$('sn').value, T = [], i;
        $('sav').textContent = m(a); $('sdv').textContent = m(d); $('snv').textContent = n;
        for (i = 1; i <= 10; i++) T.push(a + (i - 1) * d);
        var lo = Math.min(0, Math.min.apply(null, T)), hi = Math.max(0, Math.max.apply(null, T)), sp = Math.max(6, hi - lo), st = niceStep(sp * 1.2);
        var pts = [], txt = [];
        for (i = 1; i <= shown; i++) pts.push([i, T[i - 1], 'closed', i === n ? '(' + n + ', ' + m(T[i - 1]) + ')' : '', i === n ? 'c' : 'a', d >= 0 ? 'se' : 'ne']);
        for (i = 1; i < shown && i < 10; i++) txt.push([i + 0.5, (T[i - 1] + T[i]) / 2 + st * 0.35, (d >= 0 ? '+' : '−') + Math.abs(d), 12, 'b']);
        $('sqf').innerHTML = GEO.fig({ alt: 'The first ' + shown + ' terms of the sequence plotted as points: term number across, value up.', grid: [0, 10.8, lo - st * 0.6, hi + st * 0.7], step: [1, st], ax: ['n', 'aₙ'], pt: pts, txt: txt });
        var an = a + (n - 1) * d, k = a - d;
        $('sqo').innerHTML = '<p class="a1-big">' + T.slice(0, 6).map(m).join(', ') + ', …</p>' +
          '<table class="a1-tbl"><tr><th>n</th>' + [1, 2, 3, 4, 5, 6].map(function (j) { return '<td>' + j + '</td>'; }).join('') + '</tr><tr><th>aₙ</th>' + T.slice(0, 6).map(function (v) { return '<td>' + m(v) + '</td>'; }).join('') + '</tr>' +
          '<tr><td class="ar"></td>' + [1, 2, 3, 4, 5].map(function () { return '<td class="ar" colspan="1">' + (d >= 0 ? '+' : '−') + Math.abs(d) + ' →</td>'; }).join('') + '<td class="ar"></td></tr></table>' +
          '<ul><li><b>Common difference</b> d = ' + m(d) + ': ' + (d > 0 ? 'add ' + d + ' every time, so it goes UP.' : d < 0 ? 'add ' + m(d) + ' every time, so it goes DOWN.' : 'add 0: every term is the same.') + '</li>' +
          '<li><b>Formula:</b> aₙ = a₁ + (n − 1)d</li><li>a<sub>' + n + '</sub> = ' + m(a) + ' + (' + n + ' − 1)(' + m(d) + ') = ' + m(a) + ' + ' + (n - 1) + '(' + m(d) + ') = ' + m(a) + (((n - 1) * d) < 0 ? ' − ' + Math.abs((n - 1) * d) : ' + ' + (n - 1) * d) + ' = <b>' + m(an) + '</b></li>' +
          '<li>The points line up: it is a linear function. aₙ = ' + (d ? lead(d, 'n') + term(k) : m(a)) + ' (slope = d = ' + m(d) + ').</li>' + (n > 10 ? '<li>Term ' + n + ' is off the graph, but the formula still finds it.</li>' : '') + '</ul>';
      }
      on(['sa', 'sd', 'sn'], 'oninput', function () { stop(); shown = 10; draw(); });
      $('sgo').onclick = function () { stop(); stop = play(10, 450, function (i) { shown = i; draw(); }); };
      draw();
    }
  };

  /* ---------- Unit 4: Slope Explorer (4.1) ---------- */
  GEO.labs.slope = {
    u: 4, lesson: '4.1', name: 'Slope Explorer', blurb: 'Move two points. See the rise and the run as a triangle, and the slope as rise over run.',
    render: function (el) {
      css();
      el.innerHTML = '<div class="lab"><div class="labfig" id="slf"></div><div class="labside">' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px">' + slider('x1', 'Point 1: x₁', -6, 6, -3) + slider('y1', 'y₁', -6, 6, -2) + slider('x2', 'Point 2: x₂', -6, 6, 3) + slider('y2', 'y₂', -6, 6, 2) + '</div>' +
        '<div class="labout" id="slo" aria-live="polite"></div></div></div>';
      function draw() {
        var x1 = +$('x1').value, y1 = +$('y1').value, x2 = +$('x2').value, y2 = +$('y2').value, run = x2 - x1, rise = y2 - y1;
        ['x1', 'y1', 'x2', 'y2'].forEach(function (id) { $(id + 'v').textContent = m(+$(id).value); });
        var spec = { alt: 'The points (' + m(x1) + ', ' + m(y1) + ') and (' + m(x2) + ', ' + m(y2) + ') with the run and rise drawn as a right triangle.', grid: [-7, 7, -7, 7], fn: [], txt: [], P: {}, s: [] };
        if (run) { var sl = rise / run; spec.fn.push({ e: function (x) { return y1 + sl * (x - x1); }, c: 'a' }); } else if (rise) spec.vx = [[x1, '', 'a']];
        spec.P = { _a: [x1, y1], _c: [x2, y1], _b: [x2, y2] };
        if (run) { spec.s.push(['_a_c', 'e']); spec.txt.push([(x1 + x2) / 2, y1 + (rise >= 0 ? -0.6 : 0.6), 'run ' + m(run), 14, 'e']); }
        if (rise) { spec.s.push(['_c_b', 'c']); spec.txt.push([x2 + (run >= 0 ? 1 : -1), (y1 + y2) / 2 + 0.35, 'rise ' + m(rise), 14, 'c']); }
        spec.pt = [[x1, y1, 'closed', 'P1', 'b', 'w'], [x2, y2, 'closed', 'P2', 'b', 'e']];
        $('slf').innerHTML = GEO.fig(spec);
        var h = '<p class="a1-big">m = (y₂ − y₁) / (x₂ − x₁)</p>';
        if (!run && !rise) h += '<p class="hint">The two points are the same point. Move one of them: a line needs two different points.</p>';
        else {
          h += '<p>= (' + m(y2) + ' − ' + (y1 < 0 ? '(' + m(y1) + ')' : m(y1)) + ') / (' + m(x2) + ' − ' + (x1 < 0 ? '(' + m(x1) + ')' : m(x1)) + ') = ' + m(rise) + ' / ' + m(run) + '</p>';
          if (!run) h += '<p class="a1-big">Slope is undefined</p><p>The run is 0, and you cannot divide by 0. The line goes straight up and down (vertical).</p>';
          else { var mm = frac(rise, run);
            h += '<p class="a1-big">m = ' + mm + '</p><ul><li><span style="color:#4ab0f5;font-weight:800">Run</span> (across): ' + m(run) + '. <span style="color:#f2668b;font-weight:800">Rise</span> (up or down): ' + m(rise) + '.</li>' +
              '<li>' + (rise === 0 ? 'Slope 0: a flat (horizontal) line.' : rise / run > 0 ? 'Positive: the line goes UP from left to right.' : 'Negative: the line goes DOWN from left to right.') + '</li>' +
              (rise ? '<li>' + (Math.abs(rise / run) > 1 ? 'Steep: it rises more than it runs.' : Math.abs(rise / run) < 1 ? 'Gentle: it runs more than it rises.' : 'Rise and run are the same size: a 45° line.') + '</li>' : '') +
              '<li>Swap the two points: rise and run both change sign, so the slope stays ' + mm + '.</li></ul>'; }
        }
        $('slo').innerHTML = h;
      }
      on(['x1', 'y1', 'x2', 'y2'], 'oninput', draw); draw();
    }
  };

  /* ---------- Unit 4: Slope-Intercept Lab (4.2) ---------- */
  var MF = [[-3, 1], [-2, 1], [-3, 2], [-1, 1], [-2, 3], [-1, 2], [0, 1], [1, 2], [2, 3], [1, 1], [3, 2], [2, 1], [3, 1]];
  function rhs(M, b, h) { if (!M[0]) return m(b); var a = Math.abs(M[0]); return (M[1] === 1 ? lead(M[0], 'x') : (M[0] < 0 ? '−' : '') + (h ? '<sup>' + a + '</sup>&frasl;<sub>' + M[1] + '</sub>' : '(' + a + '/' + M[1] + ')') + 'x') + term(b); }      // mx + b; h: HTML fraction
  function mc(p) { return p[1] === 1 ? m(p[0]) : '(' + mtxt(p) + ')'; }      // a slope written before (x): 2(3) or (2/3)(3)
  function mtxt(p) { return p[1] === 1 ? m(p[0]) : (p[0] < 0 ? '−' : '') + Math.abs(p[0]) + '/' + p[1]; }
  GEO.labs.slopeint = {
    u: 4, lesson: '4.2', name: 'Slope-Intercept Lab', blurb: 'Change m and b in y = mx + b. Start at b on the y-axis, then walk the slope: rise, then run.',
    render: function (el) {
      css();
      el.innerHTML = '<div class="lab"><div class="labfig" id="sif"></div><div class="labside">' + select('sim', 'Slope m', MF.map(mtxt), 11) + slider('sib', 'y-intercept b', -6, 6, -3) +
        '<div class="a1-row">' + btn('sigo', '▶ Walk the slope', 'primary') + '</div><div class="labout" id="sio" aria-live="polite"></div></div></div>';
      var steps = 0, stop = function () {};
      function draw() {
        var M = MF[+$('sim').value], b = +$('sib').value, mv = M[0] / M[1];
        $('sibv').textContent = m(b);
        var eq = 'y = ' + rhs(M, b, 1);
        var spec = { alt: 'The line y = ' + rhs(M, b) + ' with its y-intercept and slope steps.', grid: [-8, 8, -8, 8], step: 2, fn: [{ e: function (x) { return mv * x + b; }, c: 'a' }], pt: [[0, b, 'closed', '(0, ' + m(b) + ')', 'b', 'w']], P: {}, s: [], txt: [] };
        var x = 0, y = b;
        for (var i = 1; i <= steps; i++) {
          var nx = x + M[1], ny = y + M[0]; if (nx > 8 || ny > 8 || ny < -8) break;
          spec.P['_r' + i] = [x, y]; spec.P['_c' + i] = [x, ny]; spec.P['_u' + i] = [nx, ny];      // rise first (up or down), then run (right)
          if (M[0]) spec.s.push(['_r' + i + '_c' + i, 'c']); spec.s.push(['_c' + i + '_u' + i, 'e']);
          spec.pt.push([nx, ny, 'closed', '', 'c']);
          if (i === 1) { if (M[0]) spec.txt.push([x - 1.2, y + M[0] / 2, 'rise ' + m(M[0]), 13, 'c']); spec.txt.push([x + M[1] / 2, ny + (M[0] < 0 ? -0.7 : 0.6), 'run ' + M[1], 13, 'e']); }
          x = nx; y = ny;
        }
        $('sif').innerHTML = GEO.fig(spec);
        $('sio').innerHTML = '<p class="a1-big">' + eq + '</p><ul>' +
          '<li><b>b = ' + m(b) + '</b>: the line crosses the y-axis at (0, ' + m(b) + '). Start there.</li>' +
          '<li><b>m = ' + mtxt(M) + '</b> = rise / run = ' + m(M[0]) + ' / ' + M[1] + ': ' + (M[0] > 0 ? 'go UP ' + M[0] : M[0] < 0 ? 'go DOWN ' + (-M[0]) : 'go up 0 (flat)') + ', then RIGHT ' + M[1] + '.</li>' +
          '<li>' + (M[0] > 0 ? 'Positive slope: uphill from left to right.' : M[0] < 0 ? 'Negative slope: downhill from left to right.' : 'Slope 0: a horizontal line, y = ' + m(b) + '.') + '</li>' +
          '<li>Change b: the line slides up or down but keeps its steepness. Change m: it turns around (0, ' + m(b) + ').</li></ul>';
      }
      $('sim').onchange = function () { stop(); steps = 0; draw(); }; $('sib').oninput = function () { stop(); steps = 0; draw(); };
      $('sigo').onclick = function () { stop(); stop = play(4, 650, function (i) { steps = i; draw(); }); };
      draw();
    }
  };

  /* ---------- Unit 5: Systems Lab (5.1) ---------- */
  GEO.labs.systems = {
    u: 5, lesson: '5.1', name: 'Systems of Equations Lab', blurb: 'Two lines, one picture. Find where they cross. Make them parallel (no solution) or the same line (infinitely many).',
    render: function (el) {
      css();
      var opts = MF.map(mtxt);
      el.innerHTML = '<div class="lab"><div class="labfig" id="syf"></div><div class="labside">' +
        '<p style="margin:0 0 4px;color:#4fd1c5;font-weight:800">Line 1 (teal)</p>' + select('m1', 'Slope', opts, 11) + slider('b1', 'y-intercept', -6, 6, -3) +
        '<p style="margin:8px 0 4px;color:#f5c537;font-weight:800">Line 2 (gold)</p>' + select('m2', 'Slope', opts, 3) + slider('b2', 'y-intercept', -6, 6, 3) +
        '<div class="labout" id="syo" aria-live="polite"></div></div></div>';
      function eqS(M, b, h) { return 'y = ' + rhs(M, b, h); }
      function draw() {
        var A = MF[+$('m1').value], B = MF[+$('m2').value], b1 = +$('b1').value, b2 = +$('b2').value, m1 = A[0] / A[1], m2 = B[0] / B[1];
        $('b1v').textContent = m(b1); $('b2v').textContent = m(b2);
        var spec = { alt: 'The lines ' + eqS(A, b1) + ' and ' + eqS(B, b2) + '.', grid: [-8, 8, -8, 8], step: 2, fn: [{ e: function (x) { return m1 * x + b1; }, c: 'a' }, { e: function (x) { return m2 * x + b2; }, c: 'b', dash: m1 === m2 && b1 === b2 }] };
        var h = '<p style="margin:0;font-weight:800;color:#4fd1c5">' + eqS(A, b1, 1) + '</p><p style="margin:0 0 8px;font-weight:800;color:#f5c537">' + eqS(B, b2, 1) + '</p>';
        if (m1 === m2 && b1 === b2) h += '<p class="a1-big">Infinitely many solutions</p><p>Same slope AND same y-intercept: it is the same line twice. Every point on it works in both equations.</p>';
        else if (m1 === m2) h += '<p class="a1-big">No solution</p><p>Same slope (' + mtxt(A) + ') but different y-intercepts: the lines are parallel. They never cross, so no point works in both.</p>';
        else {
          var x = (b2 - b1) / (m1 - m2), y = m1 * x + b1, whole = Math.abs(x - Math.round(x)) < 1e-9 && Math.abs(y - Math.round(y)) < 1e-9;
          if (Math.abs(x) <= 8 && Math.abs(y) <= 8) spec.pt = [[x, y, 'closed', '(' + m(x) + ', ' + m(y) + ')', 'c', 'ne']];
          h += '<p class="a1-big">One solution: (' + m(x) + ', ' + m(y) + ')' + (whole ? '' : ' <small>(rounded)</small>') + '</p><p>Different slopes, so the lines cross exactly once. The crossing point works in BOTH equations:</p><ul>' +
            '<li>' + mc(A) + '(' + m(x) + ')' + term(b1) + ' = ' + m(y) + ' ✓</li><li>' + mc(B) + '(' + m(x) + ')' + term(b2) + ' = ' + m(y) + ' ✓</li></ul>' +
            (Math.abs(x) > 8 || Math.abs(y) > 8 ? '<p class="hint">The crossing point is off this graph. Graphs are great for seeing, but substitution or elimination finds it exactly.</p>' : whole ? '' : '<p class="hint">The crossing is not on whole numbers, so reading it off a graph is hard. Algebra (substitution or elimination) gives the exact answer.</p>');
        }
        $('syf').innerHTML = GEO.fig(spec); $('syo').innerHTML = h;
      }
      on(['m1', 'm2'], 'onchange', draw); on(['b1', 'b2'], 'oninput', draw); draw();
    }
  };

  /* ---------- Unit 5: Inequality Shading Lab (5.6) ---------- */
  var RL = ['>', '≥', '<', '≤'];
  GEO.labs.shade = {
    u: 5, lesson: '5.6', name: 'Inequality Shading Lab', blurb: 'Solid or dashed? Shade above or below? Move a test point and check it in the inequality.',
    render: function (el) {
      css();
      el.innerHTML = '<div class="lab"><div class="labfig" id="shf"></div><div class="labside">' + select('shr', 'Sign', RL.map(function (r) { return 'y ' + RS[r]; }), 0) + select('shm', 'Slope m', MF.map(mtxt), 7) + slider('shb', 'y-intercept b', -6, 6, 1) +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px">' + slider('tx', 'Test point x', -8, 8, 3) + slider('ty', 'Test point y', -8, 8, 5) + '</div>' +
        '<div class="a1-row">' + btn('sh0', 'Test (0, 0)') + '</div><div class="labout" id="sho" aria-live="polite"></div></div></div>';
      function draw() {
        var r = RL[+$('shr').value], M = MF[+$('shm').value], b = +$('shb').value, tx = +$('tx').value, ty = +$('ty').value, mv = M[0] / M[1], f = function (x) { return mv * x + b; };
        $('shbv').textContent = m(b); $('txv').textContent = m(tx); $('tyv').textContent = m(ty);
        var strict = r === '>' || r === '<', above = r === '>' || r === '≥', val = f(tx), yes = holds(r, ty, val);
        var eq = 'y ' + RS[r] + ' ' + rhs(M, b, 1), eqT = 'y ' + r + ' ' + rhs(M, b);
        $('shf').innerHTML = GEO.fig({ alt: 'The graph of ' + eqT + ' with a test point at (' + m(tx) + ', ' + m(ty) + ').', grid: [-8, 8, -8, 8], step: 2,
          sh: [{ e: f, side: above ? 'above' : 'below', c: 'a', o: 0.22 }], fn: [{ e: f, c: 'a', dash: strict }], pt: [[tx, ty, 'closed', '(' + m(tx) + ', ' + m(ty) + ')', yes ? 'f' : 'c', 'ne']] });
        $('sho').innerHTML = '<p class="a1-big">' + eq + '</p><ul>' +
          '<li><b>' + (strict ? 'Dashed' : 'Solid') + ' line:</b> ' + (strict ? 'the sign is ' + RS[r] + ' (no “or equal”), so points ON the line do not count.' : 'the sign is ' + r + ' (“or equal”), so points on the line count too.') + '</li>' +
          '<li><b>Shade ' + (above ? 'above' : 'below') + ':</b> y ' + (above ? 'greater' : 'less') + ' than the line means ' + (above ? 'higher' : 'lower') + ' points.</li>' +
          '<li><b>Test (' + m(tx) + ', ' + m(ty) + '):</b> put x = ' + m(tx) + ' in the right side: ' + (M[0] ? mc(M) + '(' + m(tx) + ')' + term(b) + ' = ' : '') + m(val) + '. Is ' + m(ty) + ' ' + RS[r] + ' ' + m(val) + '? ' +
          (yes ? '<span class="a1-ok">Yes: it is a solution, and it sits in the shaded part.</span>' : '<span class="a1-no">No: it is not a solution' + (Math.abs(ty - val) < 1e-9 ? ' (it is on a dashed line).' : ', and it is outside the shading.') + '</span>') + '</li></ul>' +
          '<p class="hint">Not sure which side to shade? Test a point that is not on the line, like (0, 0). If it works, shade its side.</p>';
      }
      on(['shr', 'shm'], 'onchange', draw); on(['shb', 'tx', 'ty'], 'oninput', draw);
      $('sh0').onclick = function () { $('tx').value = 0; $('ty').value = 0; draw(); };
      draw();
    }
  };

  /* ---------- Unit 6: Growth and Decay Lab (6.4 and 6.5) ---------- */
  GEO.labs.growth = {
    u: 6, lesson: '6.5', name: 'Growth and Decay Lab', blurb: 'Start with an amount and a percent. Watch it multiply by the same number every year, then compare growth with decay.',
    render: function (el) {
      css();
      el.innerHTML = '<div class="lab"><div class="labfig" id="gf"></div><div class="labside">' + select('gk', 'Type', ['Growth (it gets bigger)', 'Decay (it gets smaller)']) +
        slider('gwa', 'Starting amount a', 10, 200, 100, 10) + slider('gr', 'Rate r (percent per year)', 5, 50, 10, 5) + slider('gt', 'Years t', 0, 10, 3) +
        '<div class="a1-row">' + btn('ggo', '▶ Play 10 years', 'primary') + '</div><div class="labout" id="gwo" aria-live="polite"></div></div></div>';
      var stop = function () {};
      function draw() {
        var dec = +$('gk').value === 1, a = +$('gwa').value, r = +$('gr').value / 100, t = +$('gt').value, b = dec ? 1 - r : 1 + r, f = function (x) { return a * Math.pow(b, x); };
        $('gwav').textContent = a; $('grv').textContent = Math.round(r * 100) + '%'; $('gtv').textContent = t;
        var top = Math.max(a, f(10)) * 1.12, st = niceStep(top), pts = [];
        for (var i = 0; i <= t; i++) pts.push([i, f(i), 'closed', i === t ? m(f(i)) : '', i === t ? 'c' : 'b', 'n']);
        $('gf').innerHTML = GEO.fig({ alt: 'Exponential ' + (dec ? 'decay' : 'growth') + ' starting at ' + a + ', multiplied by ' + r2(b) + ' each year, with points for years 0 to ' + t + '.', grid: [0, 10.5, 0, top], step: [1, st], ax: ['t (years)', 'amount'],
          fn: [{ e: f, d: [0, 10], c: 'a', l: 'none', r: 'none', dash: true }], pt: pts });
        var row = '', arr = '', dbl = null;
        for (i = 0; i <= 5; i++) { row += '<td>' + m(f(i)) + '</td>'; if (i < 5) arr += '<td class="ar">× ' + r2(b) + ' →</td>'; }
        for (i = 1; i <= 30; i++) if (dec ? f(i) <= a / 2 : f(i) >= 2 * a) { dbl = i; break; }
        $('gwo').innerHTML = '<p class="a1-big">y = ' + a + '(' + r2(b) + ')<sup>t</sup></p>' +
          '<table class="a1-tbl"><tr><th>t</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr><tr><th>y</th>' + row + '</tr><tr><td class="ar"></td>' + arr + '</tr></table><ul>' +
          '<li><b>Growth factor</b> b = 1 ' + (dec ? '− ' : '+ ') + r2(r) + ' = ' + r2(b) + ': each year you ' + (dec ? 'lose' : 'add') + ' ' + Math.round(r * 100) + '% of what you have, which is the same as multiplying by ' + r2(b) + '.</li>' +
          '<li>After ' + t + (t === 1 ? ' year' : ' years') + ': ' + a + '(' + r2(b) + ')<sup>' + t + '</sup> = <b>' + m(f(t)) + '</b></li>' +
          '<li>The jumps are not the same size: ' + (dec ? 'they get smaller, because ' + Math.round(r * 100) + '% of a smaller amount is less.' : 'they get bigger, because ' + Math.round(r * 100) + '% of a bigger amount is more.') + ' A linear function would add the same amount every time.</li>' +
          (dbl ? '<li>It ' + (dec ? 'drops to half' : 'doubles') + ' in about ' + dbl + (dbl === 1 ? ' year' : ' years') + '.</li>' : '') + (dec ? '<li>It never reaches 0: each year it keeps ' + Math.round(b * 100) + '% of what is left.</li>' : '') + '</ul>';
      }
      $('gk').onchange = function () { stop(); draw(); }; on(['gwa', 'gr', 'gt'], 'oninput', function () { stop(); draw(); });
      $('ggo').onclick = function () { stop(); $('gt').value = 0; draw(); stop = play(10, 500, function (i) { $('gt').value = i; draw(); }); };
      draw();
    }
  };

  /* ---------- Unit 7: Area Model (7.2) ---------- */
  GEO.labs.area = {
    u: 7, lesson: '7.2', name: 'Area Model for (x + a)(x + b)', blurb: 'A rectangle with sides (x + a) and (x + b). The four boxes are the four products. Add them up to multiply.',
    render: function (el) {
      css();
      el.innerHTML = '<div class="lab"><div class="labfig"><svg class="a1-svg" id="amf" style="max-width:470px" viewBox="0 0 560 470" role="img"></svg></div><div class="labside">' + slider('aa', 'a (down the side)', -6, 6, 3) + slider('ab', 'b (across the top)', -6, 6, 2) +
        slider('ax', 'Check with x', 1, 10, 5) + '<div class="labout" id="amo" aria-live="polite"></div></div></div>';
      function sg(v) { return v < 0 ? '− ' + (-v) : '+ ' + v; }
      function draw() {
        var a = +$('aa').value, b = +$('ab').value, xv = +$('ax').value, U = 24, XL = 210, ox = 90, oy = 70;
        $('aav').textContent = m(a); $('abv').textContent = m(b); $('axv').textContent = xv;
        var cols = [['x', XL, 1]], rows = [['x', XL, 1]];
        if (b) cols.push([sg(b), Math.abs(b) * U, b]); if (a) rows.push([sg(a), Math.abs(a) * U, a]);
        var s = '<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#12142a" stroke-width="3" opacity=".35"/></pattern></defs>', x = ox, y;
        cols.forEach(function (c) { s += '<text x="' + (x + c[1] / 2) + '" y="' + (oy - 14) + '" font-size="20" font-weight="800" fill="#ffe49a" text-anchor="middle">' + c[0] + '</text>'; x += c[1]; });
        y = oy;
        rows.forEach(function (rw, ri) {
          s += '<text x="' + (ox - 14) + '" y="' + (y + rw[1] / 2 + 7) + '" font-size="20" font-weight="800" fill="#ffe49a" text-anchor="end">' + rw[0] + '</text>';
          x = ox;
          cols.forEach(function (c, ci) {
            var isX2 = !ri && !ci, num = (ri ? rw[2] : 1) * (ci ? c[2] : 1), lab, col;
            if (isX2) { lab = 'x²'; col = '#4fd1c5'; } else if (!ri || !ci) { var k = ri ? rw[2] : c[2]; lab = (k < 0 ? '−' : '') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'x'; col = k < 0 ? '#f2668b' : '#f5c537'; } else { lab = m(num); col = num < 0 ? '#f2668b' : '#a685f2'; }
            var neg = !isX2 && (ri && ci ? num < 0 : (ri ? rw[2] : c[2]) < 0);
            s += '<g class="a1-pop" style="animation-delay:' + (ri * 2 + ci) * 0.08 + 's"><rect x="' + x + '" y="' + y + '" width="' + c[1] + '" height="' + rw[1] + '" fill="' + col + '" stroke="#12142a" stroke-width="3"/>' + (neg ? '<rect x="' + x + '" y="' + y + '" width="' + c[1] + '" height="' + rw[1] + '" fill="url(#hatch)"/>' : '') +
              '<text x="' + (x + c[1] / 2) + '" y="' + (y + rw[1] / 2 + 7) + '" font-size="' + (Math.min(c[1], rw[1]) < 40 ? 15 : 22) + '" font-weight="800" fill="#12142a" text-anchor="middle">' + lab + '</text></g>';
            x += c[1];
          });
          y += rw[1];
        });
        $('amf').innerHTML = s; $('amf').setAttribute('viewBox', '0 20 ' + (x + 30) + ' ' + (y + 10));
        var mid = a + b, prod = a * b, ans = 'x²' + (mid ? term(mid, 'x') : '') + (prod ? term(prod) : '');
        $('amf').setAttribute('aria-label', 'Area model for (x ' + sg(b) + ')(x ' + sg(a) + '): boxes x squared, ' + b + 'x, ' + a + 'x, and ' + prod + '.');
        var bx = function (v) { return (v < 0 ? '−' : '+ ') + (Math.abs(v) === 1 ? '' : Math.abs(v)) + 'x'; };
        $('amo').innerHTML = '<p class="a1-big">(x ' + sg(a) + ')(x ' + sg(b) + ')</p><ul>' +
          '<li>Four boxes: <b>x²</b>' + (b ? ', <b>' + bx(b).replace('+ ', '') + '</b>' : '') + (a ? ', <b>' + bx(a).replace('+ ', '') + '</b>' : '') + (a && b ? ', and <b>' + m(prod) + '</b>' : '') + '.</li>' +
          (a && b ? '<li>The two x boxes are like terms: ' + (b < 0 ? '−' : '') + Math.abs(b) + 'x ' + (a < 0 ? '− ' : '+ ') + Math.abs(a) + 'x = ' + (mid ? (mid < 0 ? '−' : '') + (Math.abs(mid) === 1 ? '' : Math.abs(mid)) + 'x' : '0x (they cancel!)') + '.</li>' : '') +
          '<li>Answer: <b>' + ans + '</b></li>' +
          '<li>Pattern: the middle number is a + b = ' + m(mid) + ' and the last number is a × b = ' + m(prod) + '. Factoring runs this backward.</li>' +
          (a === -b && a ? '<li>a and b are opposites, so the x terms cancel: a difference of squares.</li>' : '') +
          (a < 0 || b < 0 ? '<li><span style="color:#f2668b;font-weight:800">Pink striped</span> boxes are negative: they take away area.</li>' : '') +
          '<li>Check with x = ' + xv + ': (' + xv + ' ' + sg(a) + ')(' + xv + ' ' + sg(b) + ') = ' + (xv + a) * (xv + b) + ', and ' + xv + '²' + (mid ? ' ' + sg(mid) + '(' + xv + ')' : '') + (prod ? ' ' + sg(prod) : '') + ' = ' + xv * xv + (mid ? ' ' + sg(mid * xv) : '') + (prod ? ' ' + sg(prod) : '') + ' = ' + (xv * xv + mid * xv + prod) + ' ✓</li></ul>';
      }
      on(['aa', 'ab', 'ax'], 'oninput', draw); draw();
    }
  };

  /* ---------- Unit 8: Parabola Lab (8.1 and 8.2) ---------- */
  var QA = [-2, -1, -0.5, 0.5, 1, 2];
  GEO.labs.parabola = {
    u: 8, lesson: '8.2', name: 'Parabola Lab', blurb: 'Change a, b, and c in y = ax² + bx + c. See the vertex, the axis of symmetry, the y-intercept, and the zeros move together.',
    render: function (el) {
      css();
      el.innerHTML = '<div class="lab"><div class="labfig" id="pbf"></div><div class="labside">' + select('pa', 'a', QA.map(fr), 4) + slider('pb', 'b', -6, 6, -2) + slider('pc', 'c', -6, 6, -3) +
        '<div class="labout" id="po" aria-live="polite"></div></div></div>';
      function draw() {
        var a = QA[+$('pa').value], b = +$('pb').value, c = +$('pc').value, h = -b / (2 * a), k = a * h * h + b * h + c, f = function (x) { return a * x * x + b * x + c; };
        $('pbv').textContent = m(b); $('pcv').textContent = m(c);
        var eq = 'y = ' + lead(a, 'x²') + term(b, 'x') + term(c), D = b * b - 4 * a * c, xs = D > 1e-9 ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)] : Math.abs(D) < 1e-9 ? [h] : [];
        var pts = [[h, k, 'closed', 'vertex', 'b', a > 0 ? 's' : 'n'], [0, c, 'closed', 'y-int', 'e', 'w']];
        if (Math.abs(h) > 1e-9) pts.push([2 * h, c, 'open', 'mirror', 'e', 'e']);
        xs.forEach(function (x) { pts.push([x, 0, 'closed', '', 'f']); });
        $('pbf').innerHTML = GEO.fig({ alt: 'The parabola ' + eq + ' with its vertex, axis of symmetry, y-intercept, and zeros.', grid: [-8, 8, -10, 10], step: 2, fn: [{ e: f, c: 'a' }], vx: [[h, 'x = ' + m(h)]], pt: pts });
        $('po').innerHTML = '<p class="a1-big">' + eq + '</p><ul>' +
          '<li>a = ' + fr(a) + ' is ' + (a > 0 ? 'positive: it opens UP, so the vertex is a <b>minimum</b>.' : 'negative: it opens DOWN, so the vertex is a <b>maximum</b>.') + ' ' + (Math.abs(a) > 1 ? 'Bigger |a| makes it narrower.' : Math.abs(a) < 1 ? 'Smaller |a| makes it wider.' : '') + '</li>' +
          '<li><b>Axis of symmetry:</b> x = −b / 2a = −(' + m(b) + ') / (2 × ' + fr(a) + ') = ' + m(h) + '</li>' +
          '<li><b>Vertex:</b> plug in x = ' + m(h) + ': y = ' + m(k) + ', so (' + m(h) + ', ' + m(k) + ')</li>' +
          '<li><b>y-intercept:</b> c = ' + m(c) + ', the point (0, ' + m(c) + ')' + (Math.abs(h) > 1e-9 ? '. Its mirror point across the axis is (' + m(2 * h) + ', ' + m(c) + ').' : '.') + '</li>' +
          '<li><b>Zeros</b> (x-intercepts): ' + (xs.length ? xs.map(function (x) { return 'x = ' + m(x); }).join(' and ') + (xs.some(function (x) { return Math.abs(x - Math.round(x)) > 0.01; }) ? ' <small>(rounded)</small>' : '') : 'none: the vertex is ' + (a > 0 ? 'above' : 'below') + ' the x-axis and it opens ' + (a > 0 ? 'up' : 'down') + '.') + '</li>' +
          '<li><b>Range:</b> y ' + (a > 0 ? '≥ ' : '≤ ') + m(k) + '. <b>Domain:</b> all real numbers.</li></ul>';
      }
      $('pa').onchange = draw; on(['pb', 'pc'], 'oninput', draw); draw();
    }
  };

  /* ---------- Unit 8: Discriminant and Quadratic Formula Lab (8.5) ---------- */
  function sqrtParts(n) { var o = 1, f = 2; while (f * f <= n) { if (n % (f * f) === 0) { o *= f; n /= f * f; } else f++; } return [o, n]; }
  function exact(a, b, c) {
    var D = b * b - 4 * a * c, den = 2 * a;
    if (D < 0) return 'No real solutions';
    if (D === 0) return 'x = ' + frac(-b, den);
    var p = sqrtParts(D), o = p[0], r = p[1];
    if (r === 1) return 'x = ' + frac(-b + o, den) + ' or x = ' + frac(-b - o, den);
    var g = gcd(gcd(b, o), den), B = -b / g, O = o / g, N = den / g;
    if (N < 0) { B = -B; N = -N; }
    var top = (B ? m(B) + ' ± ' : '±') + (O === 1 ? '' : O) + '√' + r;
    return 'x = ' + (N === 1 ? top : '(' + top + ')/' + N);
  }
  GEO.labs.formula = {
    u: 8, lesson: '8.5', name: 'Discriminant and Quadratic Formula Lab', blurb: 'Choose a, b, and c. The discriminant b² − 4ac tells how many real solutions there are, and the graph agrees.',
    render: function (el) {
      css();
      el.innerHTML = '<div class="lab"><div class="labfig" id="qf"></div><div class="labside">' + slider('qa', 'a', -3, 3, 1) + slider('qb', 'b', -8, 8, 4) + slider('qc', 'c', -8, 8, 3) +
        '<div class="labout" id="qo" aria-live="polite"></div></div></div>';
      function draw() {
        var a = +$('qa').value, b = +$('qb').value, c = +$('qc').value;
        $('qav').textContent = m(a); $('qbv').textContent = m(b); $('qcv').textContent = m(c);
        if (a === 0) { $('qf').innerHTML = ''; $('qo').innerHTML = '<p class="hint">a cannot be 0: then there is no x², so it is not a quadratic. Move a.</p>'; return; }
        var D = b * b - 4 * a * c, f = function (x) { return a * x * x + b * x + c; }, pts = [];
        if (D >= 0) [(-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)].forEach(function (x, i) { if (i === 0 || D > 0) pts.push([x, 0, 'closed', '', 'f']); });
        $('qf').innerHTML = GEO.fig({ alt: 'The graph of y = ' + lead(a, 'x²') + term(b, 'x') + term(c) + '.', grid: [-8, 8, -10, 10], step: 2, fn: [{ e: f, c: 'a' }], pt: pts });
        var pb = b < 0 ? '(' + m(b) + ')' : m(b), n = D > 0 ? 2 : D === 0 ? 1 : 0, col = n === 2 ? '#3ecf8e' : n === 1 ? '#f5c537' : '#f2668b';
        $('qo').innerHTML = '<p class="a1-big">' + lead(a, 'x²') + term(b, 'x') + term(c) + ' = 0</p>' +
          '<p><b>Discriminant:</b> b² − 4ac = ' + pb + '² − 4(' + m(a) + ')(' + m(c) + ') = <b>' + m(D) + '</b></p>' +
          '<p><span class="a1-badge" style="background:' + col + ';color:#12142a">' + (n === 2 ? 'Positive: 2 real solutions' : n === 1 ? 'Zero: 1 real solution' : 'Negative: no real solutions') + '</span></p>' +
          '<p>' + (n === 2 ? 'The graph crosses the x-axis twice.' : n === 1 ? 'The vertex sits right on the x-axis: it touches once.' : 'The graph never touches the x-axis. You can’t take the square root of a negative number (with real numbers).') + '</p>' +
          '<p style="margin:6px 0">x = (−b ± √(b² − 4ac)) / 2a <small>(−b means the OPPOSITE of b)</small></p>' +
          (n ? '<p>x = (' + m(-b) + ' ± √' + m(D) + ') / ' + m(2 * a) + '</p>' : '') +
          '<p style="font-size:19px"><b>' + exact(a, b, c) + '</b></p>' +
          (n === 2 && Math.sqrt(D) % 1 ? '<p>Decimals: x ≈ ' + m((-b + Math.sqrt(D)) / (2 * a)) + ' and x ≈ ' + m((-b - Math.sqrt(D)) / (2 * a)) + '</p>' : '') +
          (n === 2 && Math.sqrt(D) % 1 === 0 ? '<p class="hint">The discriminant is a perfect square, so this one also factors.</p>' : '');
      }
      on(['qa', 'qb', 'qc'], 'oninput', draw); draw();
    }
  };
})();
