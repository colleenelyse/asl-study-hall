/* asl.cool/algebra2 — hands-on labs (2026-12-11). Sliders, menus, and buttons only (no drag-only controls), drawn with GEO.fig.
   Each lab: { u: unit, lesson: 'n.n', name, blurb, render(el) }. Plain ES5, no backticks. */
(function () {
  var GEO = window.GEO;
  GEO.labs = {};
  function $(id) { return document.getElementById(id); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function m(v) { v = r2(v); if (Math.abs(v) < 1e-9) v = 0; return v < 0 ? '−' + (-v) : String(v); }        // number with a real minus sign
  function fr(v) {                                                                                          // ¼, ½, ¾ and friends as fractions
    var s = v < 0 ? '−' : '', a = Math.abs(v), F = { 0.25: '1/4', 0.5: '1/2', 0.75: '3/4', 1.5: '3/2', 2.5: '5/2' };
    return s + (F[a] || String(r2(a)));
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function slider(id, label, min, max, val, step) { return '<label class="lab-sl"><span>' + label + ': <b id="' + id + 'v">' + val + '</b></span><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + val + '"></label>'; }
  function select(id, label, opts) { return '<label class="lab-sl"><span>' + label + '</span><select id="' + id + '">' + opts.map(function (o, i) { return '<option value="' + i + '">' + o + '</option>'; }).join('') + '</select></label>'; }
  function niceStep(span) { var raw = span / 8, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), n = raw / p; return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * p; }
  // "+ 3" / "− 3" for the next term of an expression
  function term(v, x) { if (Math.abs(v) < 1e-9) return ''; var a = Math.abs(v), c = (a === 1 && x) ? '' : fr(a); return (v < 0 ? ' − ' : ' + ') + c + (x || ''); }
  function lead(v, x) { var a = Math.abs(v), c = (a === 1 && x) ? '' : fr(a); return (v < 0 ? '−' : '') + c + (x || ''); }
  function shift(h) { return h === 0 ? 'x' : h > 0 ? 'x − ' + h : 'x + ' + (-h); }

  /* ---------- Unit 1: Transformation Lab (1.8 and 1.9) ---------- */
  var AV = [-3, -2, -1.5, -1, -0.5, -0.25, 0.25, 0.5, 1, 1.5, 2, 3];
  GEO.labs.transform = {
    u: 1, lesson: '1.9', name: 'Transformation Lab', blurb: 'Slide a, h, and k in y = a|x − h| + k and watch the V move, stretch, shrink, and flip.',
    render: function (el) {
      el.innerHTML = '<div class="lab"><div class="labfig" id="xf"></div><div class="labside">' +
        slider('xa', 'a (stretch, shrink, flip)', 0, AV.length - 1, 8) + slider('xh', 'h (left and right)', -5, 5, 0) + slider('xk', 'k (up and down)', -5, 5, 0) +
        '<div class="labout" id="xo" aria-live="polite"></div></div></div>';
      function draw() {
        var a = AV[+$('xa').value], h = +$('xh').value, k = +$('xk').value;
        $('xav').textContent = fr(a); $('xhv').textContent = m(h); $('xkv').textContent = m(k);
        var inside = '|' + shift(h) + '|', eq = 'y = ' + (a === 1 ? '' : a === -1 ? '−' : fr(a)) + inside + term(k);
        var f = function (x) { return a * Math.abs(x - h) + k; };
        $('xf').innerHTML = GEO.fig({ alt: 'The parent graph y = |x| (dashed) and the graph of ' + eq + '.', grid: [-8, 8, -8, 8], step: 2,
          fn: [{ e: 'abs(x)', c: 'e', dash: 1 }, { e: f, c: 'c' }], pt: [[h, k, 'closed', '(' + m(h) + ', ' + m(k) + ')', 'b', a > 0 ? 's' : 'n']] });
        var moves = [];
        if (h) moves.push((h < 0 ? 'Left ' : 'Right ') + Math.abs(h) + ' <small>(the sign inside the bars does the OPPOSITE: ' + shift(h) + ')</small>');
        if (k) moves.push((k > 0 ? 'Up ' : 'Down ') + Math.abs(k));
        if (Math.abs(a) > 1) moves.push('Vertical stretch by ' + fr(Math.abs(a)) + ' <small>(skinnier)</small>');
        if (Math.abs(a) < 1) moves.push('Vertical shrink by ' + fr(Math.abs(a)) + ' <small>(wider)</small>');
        if (a < 0) moves.push('Reflected over the x-axis <small>(opens down)</small>');
        var short = [h ? (h < 0 ? 'L' : 'R') + Math.abs(h) : '', k ? (k > 0 ? 'up ' : 'down ') + Math.abs(k) : ''].filter(Boolean).join(', ');
        $('xo').innerHTML = '<p style="font-size:22px;font-weight:800;margin:0 0 6px">' + eq + '</p>' +
          '<b>What changed from y = |x|</b><ul>' + (moves.length ? moves.map(function (s) { return '<li>' + s + '</li>'; }).join('') : '<li>Nothing yet: this is the parent graph.</li>') + '</ul>' +
          (short ? '<p>In class shorthand: <b>' + short + '</b></p>' : '') +
          '<ul><li>Vertex: (' + m(h) + ', ' + m(k) + ')</li><li>Domain: (−∞, ∞) <small>(it never changes)</small></li><li>Range: ' + (a > 0 ? '[' + m(k) + ', ∞)' : '(−∞, ' + m(k) + ']') + '</li></ul>';
      }
      ['xa', 'xh', 'xk'].forEach(function (id) { $(id).oninput = draw; }); draw();
    }
  };

  /* ---------- Unit 1: Rate of Change Lab (1.7) ---------- */
  var RF = [
    { n: 'f(x) = x² − 2x − 3', f: function (x) { return x * x - 2 * x - 3; }, g: [-3, 5, -5, 13], st: [1, 2] },
    { n: 'f(x) = −|x − 1| + 4', f: function (x) { return -Math.abs(x - 1) + 4; }, g: [-4, 6, -3, 6], st: 1 },
    { n: 'f(x) = 0.5x³ − 2x', f: function (x) { return 0.5 * x * x * x - 2 * x; }, g: [-3, 3, -8, 8], st: [1, 2] }
  ];
  GEO.labs.rate = {
    u: 1, lesson: '1.7', name: 'Rate of Change Lab', blurb: 'Pick two x-values and see the average rate of change: rise over run between the two points.',
    render: function (el) {
      el.innerHTML = '<div class="lab"><div class="labfig" id="rf"></div><div class="labside">' + select('rs', 'Function', RF.map(function (r) { return r.n; })) +
        slider('ra', 'First x (a)', -3, 5, -1) + slider('rb', 'Second x (b)', -3, 5, 3) + '<div class="labout" id="ro" aria-live="polite"></div></div></div>';
      function setRange() { var g = RF[+$('rs').value].g; ['ra', 'rb'].forEach(function (id, i) { var s = $(id); s.min = g[0]; s.max = g[1]; s.value = Math.max(g[0], Math.min(g[1], i ? g[0] + 3 : g[0] + 1)); }); }
      function draw() {
        var R = RF[+$('rs').value], a = +$('ra').value, b = +$('rb').value, fa = R.f(a), fb = R.f(b);
        $('rav').textContent = m(a); $('rbv').textContent = m(b);
        var spec = { alt: 'The graph of ' + R.n + ' with the points at x = ' + m(a) + ' and x = ' + m(b) + ' joined by a line.', grid: R.g, step: R.st, fn: [{ e: R.f, c: 'a' }],
          pt: [[a, fa, 'closed', '(' + m(a) + ', ' + m(fa) + ')', 'b', 'nw'], [b, fb, 'closed', '(' + m(b) + ', ' + m(fb) + ')', 'b', 'ne']] };
        if (a !== b) {
          var sl = (fb - fa) / (b - a), lo = Math.min(a, b), hi = Math.max(a, b);
          spec.fn.push({ e: function (x) { return fa + sl * (x - a); }, d: [lo, hi], c: 'b', l: 'none', r: 'none' });
          spec.fn.push({ e: function () { return fa; }, d: [lo, hi], c: 'c', dash: 1, l: 'none', r: 'none' });
          spec.P = { A: [b, fa], B: [b, fb] }; spec.s = [['AB', 'c']]; spec.hide = 'AB';
        }
        $('rf').innerHTML = GEO.fig(spec);
        if (a === b) { $('ro').innerHTML = '<p class="hint">Pick two DIFFERENT x-values. With the same x twice, the run is 0, and you cannot divide by 0.</p>'; return; }
        var rise = fb - fa, run = b - a, s = rise / run;
        $('ro').innerHTML = '<b>Average rate of change</b><p style="font-size:19px;margin:6px 0">(f(b) − f(a)) / (b − a)</p>' +
          '<p>= (' + m(fb) + ' − ' + (fa < 0 ? '(' + m(fa) + ')' : m(fa)) + ') / (' + m(b) + ' − ' + (a < 0 ? '(' + m(a) + ')' : m(a)) + ')</p>' +
          '<p>= ' + m(rise) + ' / ' + m(run) + ' = <b style="font-size:20px">' + m(s) + '</b></p>' +
          '<ul><li><span style="color:#f2668b">Pink</span>: the run (' + m(run) + ') and the rise (' + m(rise) + ').</li><li>' +
          (s > 0 ? 'Positive: on average the graph goes UP from a to b.' : s < 0 ? 'Negative: on average the graph goes DOWN from a to b.' : 'Zero: the graph ends at the same height it started.') + '</li>' +
          '<li>Subtract in the SAME order on top and bottom (b first both times).</li></ul>';
      }
      $('rs').onchange = function () { setRange(); draw(); }; $('ra').oninput = draw; $('rb').oninput = draw; setRange(); draw();
    }
  };

  /* ---------- Unit 2: Parabola Lab (2.1 to 2.4) ---------- */
  var QA = [-3, -2, -1, -0.5, 0.5, 1, 2, 3];
  GEO.labs.parabola = {
    u: 2, lesson: '2.2', name: 'Parabola Lab', blurb: 'Move the vertex and change a. See the vertex, AOS, symmetric points, intercepts, and standard form update together.',
    render: function (el) {
      el.innerHTML = '<div class="lab"><div class="labfig" id="pf"></div><div class="labside">' +
        slider('pa', 'a', 0, QA.length - 1, 5) + slider('ph', 'h (vertex x)', -4, 4, 1) + slider('pk', 'k (vertex y)', -6, 6, -4) +
        '<div class="labout" id="po" aria-live="polite"></div></div></div>';
      function draw() {
        var a = QA[+$('pa').value], h = +$('ph').value, k = +$('pk').value;
        $('pav').textContent = fr(a); $('phv').textContent = m(h); $('pkv').textContent = m(k);
        var f = function (x) { return a * (x - h) * (x - h) + k; }, b = -2 * a * h, c = a * h * h + k;
        var vf = 'y = ' + (a === 1 ? '' : a === -1 ? '−' : fr(a)) + (h ? '(' + shift(h) + ')²' : 'x²') + term(k);
        var sf = 'y = ' + lead(a, 'x²') + term(b, 'x') + term(c);
        var pts = [[h, k, 'closed', 'vertex', 'b', a > 0 ? 's' : 'n'], [0, c, 'closed', 'y-int', 'e', 'w']];
        if (h !== 0) pts.push([2 * h, c, 'open', 'mirror', 'e', 'e']);
        var D = -k / a, xs = D > 1e-9 ? [h - Math.sqrt(D), h + Math.sqrt(D)] : Math.abs(D) < 1e-9 ? [h] : [];
        xs.forEach(function (x) { pts.push([x, 0, 'closed', '', 'f']); });
        $('pf').innerHTML = GEO.fig({ alt: 'The parabola ' + vf + ' with its vertex, axis of symmetry, y-intercept, and the point symmetric to the y-intercept.', grid: [-8, 8, -10, 10], step: 2,
          fn: [{ e: f, c: 'a' }], vx: [[h, 'AOS x = ' + m(h)]], pt: pts });
        $('po').innerHTML = '<p style="font-size:20px;font-weight:800;margin:0">Vertex form: ' + vf + '</p><p style="font-size:18px;font-weight:700;margin:4px 0 8px">Standard form: ' + sf + '</p><ul>' +
          '<li>Vertex (' + m(h) + ', ' + m(k) + ') is a <b>' + (a > 0 ? 'minimum' : 'maximum') + '</b>: it opens ' + (a > 0 ? 'up' : 'down') + ' because a is ' + (a > 0 ? 'positive' : 'negative') + '.</li>' +
          '<li>AOS: x = ' + m(h) + '. From standard form: x = −b/2a = ' + (b ? '−(' + m(b) + ')/2(' + fr(a) + ')' : '0/2(' + fr(a) + ')') + ' = ' + m(h) + '.</li>' +
          '<li>y-intercept (0, ' + m(c) + ')' + (h ? '; its symmetric point is ' + Math.abs(h) + ' past the AOS: (' + m(2 * h) + ', ' + m(c) + ').' : '; it is the vertex here.') + '</li>' +
          '<li>x-intercepts: ' + (xs.length ? xs.map(function (x) { return '(' + m(x) + ', 0)'; }).join(' and ') + (xs.length === 2 && Math.abs(xs[0] - Math.round(xs[0])) > 0.01 ? ' <small>(rounded)</small>' : '') : 'none: the vertex is ' + (a > 0 ? 'above' : 'below') + ' the x-axis and it opens ' + (a > 0 ? 'up' : 'down') + '.') + '</li>' +
          '<li>' + (a > 0 ? 'Decreasing (−∞, ' + m(h) + '], increasing [' + m(h) + ', ∞)' : 'Increasing (−∞, ' + m(h) + '], decreasing [' + m(h) + ', ∞)') + ' <small>(use the vertex\'s x)</small></li></ul>';
      }
      ['pa', 'ph', 'pk'].forEach(function (id) { $(id).oninput = draw; }); draw();
    }
  };

  /* ---------- Unit 2: Launch Lab (2.5) ---------- */
  GEO.labs.launch = {
    u: 2, lesson: '2.5', name: 'Launch Lab', blurb: 'Launch a ball. Change its starting height and speed, then follow it through time to the maximum and the landing.',
    render: function (el) {
      el.innerHTML = '<div class="lab"><div class="labfig" id="lf"></div><div class="labside">' + select('lu', 'Units', ['feet (h = −16t² + vt + s)', 'meters (h = −4.9t² + vt + s)']) +
        slider('ls', 'Starting height s', 0, 50, 6) + slider('lv', 'Upward speed v', 4, 64, 40) + slider('lt', 'Time t (seconds)', 0, 100, 30) +
        '<div class="labout" id="lo" aria-live="polite"></div></div></div>';
      function draw() {
        var g = +$('lu').value ? 4.9 : 16, u = g === 16 ? 'ft' : 'm', s = +$('ls').value, v = +$('lv').value;
        var tl = (v + Math.sqrt(v * v + 4 * g * s)) / (2 * g), tm = v / (2 * g), hm = s + v * v / (4 * g), t = tl * (+$('lt').value) / 100;
        var f = function (x) { return -g * x * x + v * x + s; }, ht = Math.max(0, f(t));
        $('lsv').textContent = s + ' ' + u; $('lvv').textContent = v + ' ' + u + '/s'; $('ltv').textContent = r2(t).toFixed(2);
        var T = Math.ceil(tl * 1.3 * 2) / 2, ys = niceStep(hm * 1.15), Y = Math.ceil(hm * 1.1 / ys) * ys + ys * 0.6;
        $('lf').innerHTML = GEO.fig({ alt: 'The height of the ball over time: it starts at ' + s + ' ' + u + ', peaks, and lands.', grid: [-T * 0.12, T, -Y * 0.08, Y], step: [niceStep(T), ys], ax: ['t (seconds)', 'h (' + u + ')'],
          fn: [{ e: f, d: [0, tl], c: 'a', l: 'none', r: 'none' }],
          pt: [[tm, hm, 'open', 'max', 'b', 'n'], [tl, 0, 'open', 'lands', 'f', 'nw'], [t, ht, 'closed', 'h = ' + r2(ht).toFixed(2), 'c', t > tm ? 'ne' : 'nw']] });
        $('lo').innerHTML = '<p style="font-size:19px;font-weight:800;margin:0 0 6px">h(t) = −' + g + 't²' + term(v, 't') + term(s) + '</p><ul>' +
          '<li><b>Now:</b> h(' + r2(t).toFixed(2) + ') = ' + r2(ht).toFixed(2) + ' ' + u + '. In words: after ' + r2(t).toFixed(2) + ' seconds the ball is ' + r2(ht).toFixed(2) + ' ' + u + ' high.</li>' +
          '<li><b>Time of the maximum</b> (the vertex x): t = −b/2a = −' + v + '/2(−' + g + ') = ' + r2(tm).toFixed(2) + ' s</li>' +
          '<li><b>Maximum height</b> (the vertex y): h(' + r2(tm).toFixed(2) + ') = ' + r2(hm).toFixed(2) + ' ' + u + '</li>' +
          '<li><b>Time in the air</b> (the positive x-intercept): ' + r2(tl).toFixed(2) + ' s. Find it in Desmos where the graph hits the x-axis.</li>' +
          '<li><b>Starting height</b> (the y-intercept): h(0) = ' + s + ' ' + u + '</li></ul><p class="hint">Round to the hundredth, like the class: two decimal places.</p>';
      }
      $('lu').onchange = function () { var met = +$('lu').value; $('lv').max = met ? 30 : 64; if (+$('lv').value > +$('lv').max) $('lv').value = met ? 15 : 40; draw(); };
      ['ls', 'lv', 'lt'].forEach(function (id) { $(id).oninput = draw; }); draw();
    }
  };

  /* ---------- Unit 3: Quadratic Formula Lab (3.5) ---------- */
  function sqrtParts(n) { var o = 1, f = 2; while (f * f <= n) { if (n % (f * f) === 0) { o *= f; n /= f * f; } else f++; } return [o, n]; } // √(o²·n) = o√n
  function frac(t, d) { if (d < 0) { t = -t; d = -d; } var g = gcd(t, d) || 1; t /= g; d /= g; return d === 1 ? m(t) : m(t) + '/' + d; }
  function exact(a, b, c) {
    var D = b * b - 4 * a * c, den = 2 * a;
    if (D === 0) return 'x = ' + frac(-b, den) + ' <small>(one answer, a double root)</small>';
    var p = sqrtParts(Math.abs(D)), o = p[0], r = p[1], im = D < 0;
    if (r === 1 && !im) return 'x = ' + frac(-b + o, den) + ' and x = ' + frac(-b - o, den);
    var g = gcd(gcd(b, o), den); var B = -b / g, O = o / g, N = den / g;
    if (N < 0) { B = -B; N = -N; }
    var rad = (O === 1 ? '' : O) + (im ? 'i' : '') + (r === 1 ? '' : '√' + r), top = (B ? m(B) + ' ± ' : '±') + rad;
    return 'x = ' + (N === 1 ? top : '(' + top + ')/' + N);
  }
  GEO.labs.formula = {
    u: 3, lesson: '3.5', name: 'Quadratic Formula Lab', blurb: 'Choose a, b, and c. Watch the formula fill in, the discriminant decide how many answers, and the graph agree.',
    render: function (el) {
      el.innerHTML = '<div class="lab"><div class="labfig" id="qf"></div><div class="labside">' + slider('qa', 'a', -3, 3, 1) + slider('qb', 'b', -8, 8, 4) + slider('qc', 'c', -8, 8, 7) +
        '<div class="labout" id="qo" aria-live="polite"></div></div></div>';
      function draw() {
        var a = +$('qa').value, b = +$('qb').value, c = +$('qc').value;
        $('qav').textContent = m(a); $('qbv').textContent = m(b); $('qcv').textContent = m(c);
        if (a === 0) { $('qf').innerHTML = ''; $('qo').innerHTML = '<p class="hint">a cannot be 0: then there is no x², so it is not a quadratic. Move a.</p>'; return; }
        var D = b * b - 4 * a * c, f = function (x) { return a * x * x + b * x + c; }, pts = [];
        if (D >= 0) [(-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)].forEach(function (x, i) { if (i === 0 || D > 0) pts.push([x, 0, 'closed', '', 'f']); });
        $('qf').innerHTML = GEO.fig({ alt: 'The graph of y = ' + lead(a, 'x²') + term(b, 'x') + term(c) + '.', grid: [-8, 8, -10, 10], step: 2, fn: [{ e: f, c: 'a' }], pt: pts });
        var pb = b < 0 ? '(' + m(b) + ')' : m(b);
        $('qo').innerHTML = '<p style="font-size:19px;font-weight:800;margin:0">' + lead(a, 'x²') + term(b, 'x') + term(c) + ' = 0</p>' +
          '<p style="margin:6px 0">x = (−b ± √(b² − 4ac)) / 2a <small>(−b means the OPPOSITE of b)</small></p>' +
          '<p>x = (' + m(-b) + ' ± √(' + pb + '² − 4(' + m(a) + ')(' + m(c) + '))) / 2(' + m(a) + ')</p>' +
          '<p>x = (' + m(-b) + ' ± √' + (D < 0 ? '(' + m(D) + ')' : m(D)) + ') / ' + m(2 * a) + '</p>' +
          '<p style="font-size:19px"><b>' + exact(a, b, c) + '</b></p><ul>' +
          '<li><b>Discriminant</b> b² − 4ac = ' + m(D) + ': ' + (D > 0 ? 'positive, so <b>two real answers</b>. The graph crosses the x-axis twice.' : D === 0 ? 'zero, so <b>one real answer</b>. The vertex sits on the x-axis.' : 'negative, so <b>two imaginary answers</b> (with i). The graph never touches the x-axis.') + '</li>' +
          (D < 0 ? '<li>√(' + m(D) + ') = i√' + (-D) + ': take out the i first, then simplify the root.</li>' : '') +
          (D > 0 ? '<li>Decimals: x ≈ ' + m((-b + Math.sqrt(D)) / (2 * a)) + ' and x ≈ ' + m((-b - Math.sqrt(D)) / (2 * a)) + '</li>' : '') + '</ul>';
      }
      ['qa', 'qb', 'qc'].forEach(function (id) { $(id).oninput = draw; }); draw();
    }
  };

  /* ---------- Unit 4: Synthetic Division Stepper (4.3) ---------- */
  var SP = [[1, 1, -3, 5], [1, -6, 11, -6], [2, -6, -8, 24], [1, 0, -7, -6], [1, -1, 2, -4, -8], [1, 2, -5, -6]];
  function poly(cs, v) { var n = cs.length - 1, s = ''; cs.forEach(function (c, i) { var p = n - i, x = p === 0 ? '' : p === 1 ? (v || 'x') : (v || 'x') + (p === 2 ? '²' : p === 3 ? '³' : '⁴'); if (!c) return; s += s ? term(c, x) : lead(c, x); }); return s || '0'; }
  GEO.labs.synth = {
    u: 4, lesson: '4.3', name: 'Synthetic Division Stepper', blurb: 'Divide one step at a time: bring down, multiply, add. The remainder tells you if (x − k) is a factor.',
    render: function (el) {
      el.innerHTML = '<div class="lab"><div class="labfig" id="sf"></div><div class="labside">' + select('sp', 'Polynomial', SP.map(function (c) { return 'f(x) = ' + poly(c); })) + slider('sk', 'Divide by (x − k). k', -4, 4, 2) +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="k-btn k-primary" type="button" id="sn">Next Step</button><button class="k-btn k-secondary" type="button" id="sa">Show All</button><button class="k-btn k-secondary" type="button" id="sr">Start Over</button></div>' +
        '<div class="labout" id="so" aria-live="polite"></div></div></div>';
      var step = 0;
      function draw() {
        var cs = SP[+$('sp').value], k = +$('sk').value, n = cs.length, mid = [], bot = [];
        $('skv').textContent = m(k);
        bot[0] = cs[0]; for (var i = 1; i < n; i++) { mid[i] = bot[i - 1] * k; bot[i] = cs[i] + mid[i]; }
        var total = 1 + 2 * (n - 1); step = Math.min(step, total);
        // step 1: bring down; then multiply (even), add (odd)
        function show(row, i) { if (row === 'b') return i === 0 ? step >= 1 : step >= 1 + 2 * i; return step >= 2 * i; }
        var cell = function (v, on, hi) { return '<td style="padding:6px 10px;font-size:20px;font-weight:800;text-align:center;min-width:44px' + (hi ? ';color:#f5c537' : '') + '">' + (on ? m(v) : '') + '</td>'; };
        var cur = step === 0 ? -1 : step === 1 ? 0 : Math.floor(step / 2);
        var tbl = '<table style="margin:10px auto;border-collapse:collapse"><tr><td style="padding:6px 10px;font-size:20px;font-weight:800;border:2px solid #4fd1c5">' + m(k) + '</td>' + cs.map(function (c) { return cell(c, true); }).join('') + '</tr>' +
          '<tr><td></td>' + cs.map(function (c, i) { return i === 0 ? cell(0, false) : cell(mid[i], show('m', i), step === 2 * i); }).join('') + '</tr>' +
          '<tr><td></td>' + cs.map(function (c, i) { return cell(bot[i], show('b', i), (i === 0 && step === 1) || step === 1 + 2 * i).replace('<td style="', '<td style="border-top:2px solid #a4aaca;'); }).join('') + '</tr></table>';
        var rem = bot[n - 1], f = function (x) { var y = 0; cs.forEach(function (c) { y = y * x + c; }); return y; };
        var msg;
        if (step === 0) msg = 'Set x − k = 0, so k = ' + m(k) + ' goes in the box. Write the coefficients in order' + (cs.indexOf(0) > 0 ? ' (the 0 holds the place of the missing term!)' : '') + '. Press Next Step.';
        else if (step === 1) msg = '<b>Bring down</b> the first coefficient: ' + m(cs[0]) + '.';
        else if (step % 2 === 0) msg = '<b>Multiply</b>: ' + m(k) + ' × ' + m(bot[cur - 1]) + ' = ' + m(mid[cur]) + '. Write it under the next coefficient.';
        else msg = '<b>Add</b> down the column: ' + m(cs[cur]) + ' + ' + (mid[cur] < 0 ? '(' + m(mid[cur]) + ')' : m(mid[cur])) + ' = ' + m(bot[cur]) + '.';
        if (step === total) msg += '<p style="margin-top:8px">The last number is the <b>remainder: ' + m(rem) + '</b>. ' + (rem === 0 ? '0 means <b>(' + shift(k) + ') IS a factor</b>, and ' + m(k) + ' is a zero.<br>f(x) = (' + shift(k) + ')(' + poly(bot.slice(0, n - 1)) + ')' : 'Not 0, so <b>(' + shift(k) + ') is NOT a factor</b>.') + '</p><p class="hint">The bottom row (without the remainder) is the answer, one degree lower: ' + poly(bot.slice(0, n - 1)) + (rem ? ', with a remainder of ' + m(rem) : '') + '. Also, f(' + m(k) + ') = ' + m(rem) + ': the remainder is the value at k.</p>';
        var ys = [], x; for (x = -5; x <= 5; x += 0.25) ys.push(f(x));
        var lo = Math.max(-30, Math.min.apply(null, ys)), hi = Math.min(30, Math.max.apply(null, ys)), sp = Math.max(4, hi - lo), Y0 = Math.min(-2, lo - sp * 0.1), Y1 = Math.max(2, hi + sp * 0.1);
        $('sf').innerHTML = tbl + GEO.fig({ alt: 'The graph of f(x) = ' + poly(cs) + ' with the point at x = ' + m(k) + '.', grid: [-5, 5, Y0, Y1], step: [1, niceStep(Y1 - Y0)], fn: [{ e: f, c: 'a' }],
          pt: step === total ? [[k, rem, 'closed', '(' + m(k) + ', ' + m(rem) + ')', rem === 0 ? 'f' : 'c', 'ne']] : [] });
        $('so').innerHTML = '<p>' + msg + '</p>';
        $('sn').disabled = step >= total;
      }
      $('sn').onclick = function () { step++; draw(); }; $('sa').onclick = function () { step = 99; draw(); }; $('sr').onclick = function () { step = 0; draw(); };
      $('sp').onchange = function () { step = 0; draw(); }; $('sk').oninput = function () { step = 0; draw(); }; draw();
    }
  };

  /* ---------- Unit 4: Zeros and Multiplicity Lab (4.4 and 4.6) ---------- */
  GEO.labs.multi = {
    u: 4, lesson: '4.6', name: 'Zeros and Multiplicity Lab', blurb: 'Build a polynomial from its zeros. See where it crosses, bounces, or flattens, and how the ends behave.',
    render: function (el) {
      var mopt = ['1 (crosses)', '2 (bounces)', '3 (flattens and crosses)'];
      el.innerHTML = '<div class="lab"><div class="labfig" id="mf"></div><div class="labside">' + select('ml', 'Leading coefficient', ['positive', 'negative']) +
        [1, 2, 3].map(function (i) { return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + slider('mz' + i, 'Zero ' + i, -4, 4, [-3, 0, 2][i - 1]) + select('mm' + i, 'Multiplicity', i === 3 ? ['not used'].concat(mopt) : mopt) + '</div>'; }).join('') +
        '<div class="labout" id="mo" aria-live="polite"></div></div></div>';
      function draw() {
        var sg = +$('ml').value ? -1 : 1, Z = [];
        [1, 2, 3].forEach(function (i) { var z = +$('mz' + i).value, mm = +$('mm' + i).value + (i === 3 ? 0 : 1); $('mz' + i + 'v').textContent = m(z); if (mm) Z.push([z, mm]); });
        var M = {}, CNT = {}; Z.forEach(function (p) { M[p[0]] = (M[p[0]] || 0) + p[1]; CNT[p[0]] = (CNT[p[0]] || 0) + 1; });
        var zs = Object.keys(M).map(Number).sort(function (a, b) { return a - b; }), deg = 0; zs.forEach(function (z) { deg += M[z]; });
        var f = function (x) { var y = sg; zs.forEach(function (z) { y *= Math.pow(x - z, M[z]); }); return y; };
        var lo = Math.max(-5, zs[0] - 1.3), hi = Math.min(5, zs[zs.length - 1] + 1.3), big = 1;
        for (var x = lo; x <= hi; x += 0.05) big = Math.max(big, Math.abs(f(x)));
        big = Math.min(big, 400); var st = niceStep(2.2 * big);
        var eq = 'f(x) = ' + (sg < 0 ? '−' : '') + zs.slice().sort(function (a, b) { return (a !== 0) - (b !== 0) || a - b; }).map(function (z) { return (z === 0 ? 'x' : '(' + shift(z) + ')') + (M[z] > 1 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(M[z]) : ''); }).join('');
        $('mf').innerHTML = GEO.fig({ alt: 'The graph of ' + eq + '.', grid: [-5, 5, -big * 1.1, big * 1.1], step: [1, st], fn: [{ e: f, c: 'a' }], pt: zs.map(function (z) { return [z, 0, 'closed', '', 'b']; }) });
        var even = deg % 2 === 0, L = even ? (sg > 0 ? 'up' : 'down') : (sg > 0 ? 'down' : 'up'), R = sg > 0 ? 'up' : 'down';
        var arrowTxt = function (d) { return d === 'up' ? '↑ up (f(x) → ∞)' : '↓ down (f(x) → −∞)'; };
        $('mo').innerHTML = '<p style="font-size:19px;font-weight:800;margin:0 0 6px">' + eq + '</p><ul>' +
          '<li><b>Degree ' + deg + '</b> (add the multiplicities): ' + (even ? 'even, so both ends go the SAME way' : 'odd, so the ends go OPPOSITE ways') + '.</li>' +
          '<li>Leading coefficient ' + (sg > 0 ? 'positive: the right end goes up.' : 'negative: the right end goes down.') + '</li>' +
          '<li>Left end (x → −∞): ' + arrowTxt(L) + '<br>Right end (x → ∞): ' + arrowTxt(R) + '</li>' +
          zs.map(function (z) { var k = M[z]; return '<li>Zero x = ' + m(z) + ', multiplicity ' + k + ': ' + (k % 2 ? (k === 1 ? 'crosses straight through' : 'flattens out, then crosses') : 'touches and bounces back') + (CNT[z] > 1 ? ' <small>(zeros landed on the same number, so their multiplicities add)</small>' : '') + '.</li>'; }).join('') +
          '<li>At most ' + (deg - 1) + (deg - 1 === 1 ? ' turn' : ' turns') + ' (degree − 1).</li></ul>' +
          (big >= 400 ? '<p class="hint">This one gets very tall, so the graph shows only the middle part.</p>' : '');
      }
      ['ml', 'mm1', 'mm2', 'mm3'].forEach(function (id) { $(id).onchange = draw; }); ['mz1', 'mz2', 'mz3'].forEach(function (id) { $(id).oninput = draw; }); draw();
    }
  };

  /* ---------- Unit 5: Root Simplifier (5.3) ---------- */
  GEO.labs.roots = {
    u: 5, lesson: '5.3', name: 'Root Simplifier', blurb: 'Pick a number and a root. Find the biggest perfect square or cube inside it and pull it out.',
    render: function (el) {
      el.innerHTML = '<div class="lab"><div class="labfig" id="of" style="padding:20px"></div><div class="labside">' + select('oi', 'Root', ['square root (index 2)', 'cube root (index 3)']) +
        slider('on', 'Number under the root (radicand)', 2, 200, 72) + '<div class="labout" id="oo" aria-live="polite"></div></div></div>';
      function draw() {
        var idx = +$('oi').value ? 3 : 2, n = +$('on').value, sym = idx === 3 ? '∛' : '√';
        $('onv').textContent = n;
        var best = 1, out = 1; for (var r = 2; Math.pow(r, idx) <= n; r++) if (n % Math.pow(r, idx) === 0) { best = Math.pow(r, idx); out = r; }
        var rest = n / best, perf = []; for (r = 1; Math.pow(r, idx) <= 200; r++) perf.push(Math.pow(r, idx));
        var ans = rest === 1 ? String(out) : (out === 1 ? sym + n : out + sym + rest);
        $('of').innerHTML = '<div style="font-size:44px;font-weight:800;text-align:center;line-height:1.3">' + sym + n + ' = <span style="color:#f5c537">' + ans + '</span></div>' +
          '<div class="label" style="margin-top:18px">Perfect ' + (idx === 3 ? 'cubes' : 'squares') + ' to look for</div><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">' +
          perf.map(function (p) { var dv = n % p === 0 && p > 1, on = p === best && p > 1; return '<span style="padding:6px 10px;border-radius:8px;font-weight:800;' + (on ? 'background:#f5c537;color:#14162e' : dv ? 'background:#2c3058;color:#eef0fa' : 'color:#6b7194') + '">' + p + '</span>'; }).join('') + '</div>';
        $('oo').innerHTML = best === 1 ? '<p>' + n + ' has no perfect ' + (idx === 3 ? 'cube' : 'square') + ' factor bigger than 1, so ' + sym + n + ' is already simplified.</p>' :
          '<ol><li>Find the BIGGEST perfect ' + (idx === 3 ? 'cube' : 'square') + ' that divides ' + n + ': <b>' + best + '</b>.</li>' +
          '<li>Split it: ' + sym + n + ' = ' + sym + best + ' · ' + sym + rest + '</li>' +
          '<li>' + sym + best + ' = ' + out + ', so the answer is <b>' + ans + '</b>.</li></ol>' +
          '<p class="hint">Highlighted numbers also divide ' + n + ', but using a smaller one leaves a root that still simplifies. Always use the biggest.</p>' +
          (idx === 2 ? '<p class="hint">With a negative under a square root, take out i first: √−' + n + ' = i√' + n + ' = ' + (rest === 1 ? out + 'i' : (out === 1 ? '' : out) + 'i√' + rest) + '.</p>' : '');
      }
      $('oi').onchange = draw; $('on').oninput = draw; draw();
    }
  };
})();
