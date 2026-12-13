/* asl.cool student kit: graphs that move (2026-12-12, Colleen: explanations "as visual and animated as possible", then "Yes, start it"
   for graphs that slide, flip, and stretch into the answer).

   The parent graph (y = |x| or y = x²) stays as a dashed ghost while a copy changes into the answer, one move at a time, in the order
   the class uses: stretch or shrink, then the flip, then left or right, then up or down. Each move gets a caption that says what in the
   equation caused it, and the equation builds itself under the graph. At the end the vertex (and any point the question asks about)
   gets a dot and a label.

   KMOVE.find(text, more) → spec or null      reads an equation out of a question (vertex, intercept, or standard form; |x| or x²)
     spec = { fam: 'abs' | 'sq', a, h, k, pts: ['yint', 'sym', 'xint'] }
   KMOVE.fromFig(fig, text) → spec or null   the same, from a figure's one curve (fig.fn[0].e, like '-(x - 1)*(x - 1) + 9')
   KMOVE.html(spec, o) → html     o.auto: plays when it scrolls into view    o.title    o.mine: the student's wrong graph (a spec): drawn in red at the end, with a move-by-move difference list
   KMOVE.wire(root)               starts every graph inside root
   Nothing is saved or sent anywhere. Reduced motion: the finished graph and the list of moves, nothing moves. */
(function () {
  if (window.KMOVE) return;
  var CSS = '' +
    '.km{background:var(--k-surface,#1b1e3a);border:1px solid var(--k-line,#353a62);border-radius:14px;padding:12px 14px 14px;margin:12px 0 4px;color:var(--k-ink,#eef0fa)}' +
    '.km-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px}.km-top h4{margin:0 auto 0 0;font-size:17px}' +
    '.km-top button{min-height:40px;padding:6px 14px;border-radius:10px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;border:2px solid var(--k-line,#353a62);background:transparent;color:inherit}' +
    '.km-top button.km-main{background:var(--k-accent,#6fd3c5);border-color:var(--k-accent,#6fd3c5);color:#0d1424}.km-top button:focus-visible{outline:3px solid var(--k-accent,#6fd3c5);outline-offset:2px}' +
    '.km-body{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;align-items:start}.km-fig{max-width:460px}' +
    '.km svg{width:100%;height:auto;display:block;background:var(--k-surface2,#232749);border-radius:10px}' +
    '.km-cap{font-size:clamp(17px,2vw,20px);font-weight:800;min-height:2.6em;line-height:1.35}.km-cap small{display:block;font-weight:600;font-size:15px;color:var(--k-mute,#a4aaca);margin-top:2px}' +
    '.km-eq{font-size:clamp(19px,2.3vw,24px);font-weight:800;margin:10px 0;padding:6px 12px;border-radius:10px;background:rgba(111,211,197,.10);display:inline-block}' +
    '.km-eq .on{color:#ffe49a}' +
    '.km-list{margin:8px 0 0;padding-left:1.3em;line-height:1.7;color:var(--k-mute,#a4aaca)}.km-list li.on{color:var(--k-ink,#eef0fa);font-weight:800}.km-list li.done{color:var(--k-ink,#eef0fa)}' +
    '.km-key{display:flex;flex-wrap:wrap;gap:12px;font-size:14px;color:var(--k-mute,#a4aaca);margin-top:6px}.km-key i{display:inline-block;width:22px;height:0;border-top:3px solid;vertical-align:middle;margin-right:6px}' +
    '.km-diff{margin-top:10px}@keyframes kmfade{from{opacity:0}to{opacity:1}}' +
    '@media (max-width:640px){.km-body{grid-template-columns:1fr}.km-top h4{flex-basis:100%}.km-top button{padding:4px 10px;font-size:14px}}';
  function css() { if (document.getElementById('kmcss')) return; var s = document.createElement('style'); s.id = 'kmcss'; s.textContent = CSS; document.head.appendChild(s); }
  function still() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  var S = [];

  /* ---------- numbers ---------- */
  function frac(v) {
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v)).replace('-', '−');
    for (var d = 2; d <= 12; d++) { var n = v * d; if (Math.abs(n - Math.round(n)) < 1e-9) return (v < 0 ? '−' : '') + Math.abs(Math.round(n)) + '/' + d; }
    return String(Math.round(v * 100) / 100).replace('-', '−');
  }
  function sgnTerm(v) { return v === 0 ? '' : (v > 0 ? ' + ' : ' − ') + frac(Math.abs(v)); }
  function pt(x, y) { return '(' + frac(x) + ', ' + frac(y) + ')'; }

  /* ---------- reading an equation out of a question ---------- */
  function norm(t) {
    return String(t || '').replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ')
      .replace(/[−–]/g, '-').replace(/([A-Za-z])\s+(?=(?:y|[fgh]\(x\))\s*=)/g, '$1;').replace(/\s+/g, '');      // keep a break before "y =" so "to get y =" still reads
  }
  function num(s, dflt) {
    if (s == null || s === '' ) return dflt;
    if (s === '-' ) return -dflt; if (s === '+') return dflt;
    var m = s.match(/^([+-]?)\(?(\d+(?:\.\d+)?)\/(\d+)\)?$/); if (m) return (m[1] === '-' ? -1 : 1) * (+m[2] / +m[3]);
    var v = parseFloat(s); return isNaN(v) ? null : v;
  }
  var CO = '([+-]?(?:\\(\\d+\\/\\d+\\)|\\d+\\/\\d+(?=\\(|\\||x)|\\d+(?:\\.\\d+)?)?)';      // a coefficient: 2, −3, (1/2), 1/3, or nothing
  var SH = '([+-]\\d+(?:\\.\\d+)?)';
  var LHS = '(?:^|[^A-Za-z(])(?:y|[fgh]\\(x\\))=';
  var R_ABS = new RegExp(LHS + CO + '\\|x' + SH + '?\\|' + SH + '?(?![\\dx(|²])', 'g');
  var R_VX = new RegExp(LHS + CO + '\\(x' + SH + '\\)²' + SH + '?(?![\\dx(²])', 'g');
  var R_X2 = new RegExp(LHS + CO + 'x²' + SH + '?(?![\\dx(²])', 'g');
  var R_INT = new RegExp(LHS + CO + '\\(x' + SH + '\\)\\(x' + SH + '\\)(?![\\dx(²])', 'g');
  var R_STD = new RegExp(LHS + CO + 'x²([+-]\\d*(?:\\.\\d+)?)x' + SH + '?(?![\\dx(²])', 'g');
  function all(re, s, fn) { var out = [], m; re.lastIndex = 0; while ((m = re.exec(s))) { var r = fn(m); if (r) out.push(r); re.lastIndex = m.index + 1; } return out; }
  function specsIn(t) {
    var s = norm(t), out = [];
    out = out.concat(all(R_ABS, s, function (m) { var a = num(m[1], 1); return a == null ? null : { fam: 'abs', a: a, h: -(num(m[2], 0) || 0), k: num(m[3], 0) || 0 }; }));
    out = out.concat(all(R_VX, s, function (m) { var a = num(m[1], 1); return a == null ? null : { fam: 'sq', a: a, h: -(num(m[2], 0) || 0), k: num(m[3], 0) || 0 }; }));
    out = out.concat(all(R_INT, s, function (m) { var a = num(m[1], 1), r = -num(m[2], 0), q = -num(m[3], 0); if (a == null) return null; var h = (r + q) / 2; return { fam: 'sq', a: a, h: h, k: a * (h - r) * (h - q), from: 'int', roots: [r, q] }; }));
    out = out.concat(all(R_STD, s, function (m) { var a = num(m[1], 1), b = num(m[2], 1), c = num(m[3], 0) || 0; if (a == null || b == null || !a) return null; var h = -b / (2 * a); return { fam: 'sq', a: a, h: h, k: a * h * h + b * h + c, from: 'std', c: c }; }));
    out = out.concat(all(R_X2, s, function (m) { var a = num(m[1], 1); return a == null ? null : { fam: 'sq', a: a, h: 0, k: num(m[2], 0) || 0 }; }));
    return out.filter(function (p) { return isFinite(p.a) && isFinite(p.h) && isFinite(p.k) && p.a !== 0 && Math.abs(p.h) <= 12 && Math.abs(p.k) <= 40 && Math.abs(p.a) <= 10; });
  }
  function same(p, q) { return p.fam === q.fam && Math.abs(p.a - q.a) < 1e-9 && Math.abs(p.h - q.h) < 1e-9 && Math.abs(p.k - q.k) < 1e-9; }
  function parent(p) { return Math.abs(p.a - 1) < 1e-9 && !p.h && !p.k; }
  /* the question's own function: the one that isn't the parent; more than one different function (a "name each form" question) → none */
  function find(text, more) {
    var list = specsIn(text).filter(function (p) { return !parent(p); });
    if (!list.length && more) list = specsIn(more).filter(function (p) { return !parent(p); });
    if (!list.length) return null;
    var p = list[0]; if (list.some(function (q) { return !same(p, q); })) return null;
    var t = norm(text), pts = [];
    if (/y-int/i.test(t)) pts.push('yint');
    if (/symmetric/i.test(t)) pts.push('yint', 'sym');
    if (/x-int|zeros|roots/i.test(t) || p.from === 'int') pts.push('xint');
    p.pts = pts; return p;
  }

  /* a question whose graph is a picture: read the curve's formula from the figure (one curve, no cut-off domain) and fit a, h, k */
  function fromFig(fig, text) {
    var fn = fig && fig.fn; if (!fn || fn.length !== 1 || fn[0].d || typeof fn[0].e !== 'string') return null;
    var e = fn[0].e, F; if (!/^[\sx\d.+\-*\/()a-z]+$/.test(e) || /[a-wyz]/.test(e.replace(/abs/g, ''))) return null;      // only x, numbers, + − × ÷ and abs()
    try { F = new Function('x', 'var abs = Math.abs; return ' + e + ';'); } catch (er) { return null; }
    function ok(p) { return [-3, -1, 0, 0.5, 2, 4].every(function (x) { var u = x - p.h; return Math.abs(F(x) - (p.a * (p.fam === 'abs' ? Math.abs(u) : u * u) + p.k)) < 1e-9; }) ? p : null; }
    var p = null;
    if (/abs/.test(e)) { for (var h = -12; h <= 12 && !p; h += 0.5) { var k = F(h), a = F(h + 1) - k; if (a) p = ok({ fam: 'abs', a: a, h: h, k: k }); } }
    else { var c = F(0), a2 = (F(1) + F(-1) - 2 * c) / 2, b = (F(1) - F(-1)) / 2; if (a2) { var h2 = -b / (2 * a2); p = ok({ fam: 'sq', a: a2, h: h2, k: a2 * h2 * h2 + b * h2 + c }); } }
    if (!p || Math.abs(p.a) > 10 || Math.abs(p.h) > 12 || Math.abs(p.k) > 40 || parent(p)) return null;
    var t = norm(text), pts = [];
    if (/y-int/i.test(t)) pts.push('yint'); if (/symmetric/i.test(t)) pts.push('yint', 'sym'); if (/x-int|interceptform|zeros|roots/i.test(t)) pts.push('xint');
    p.pts = pts; return p;
  }

  /* ---------- the moves, in class order ---------- */
  function moves(p) {
    var M = [], A = Math.abs(p.a), par = p.fam === 'abs' ? 'y = |x|' : 'y = x²';
    M.push({ key: 'start', cap: 'Start with the parent graph, ' + par + '.', why: 'Its vertex is at (0, 0). The dashed copy stays here so you can compare.' });
    if (Math.abs(A - 1) > 1e-9) M.push({ key: 'a', to: { a: A }, cap: A > 1 ? 'Vertical stretch by ' + frac(A) : 'Vertical shrink by ' + frac(A), why: (A > 1 ? 'The ' + frac(A) + ' in front makes every y-value ' + frac(A) + ' times as big: taller and narrower.' : 'The ' + frac(A) + ' in front makes every y-value smaller: shorter and wider.') });
    if (p.a < 0) M.push({ key: 'r', to: { a: p.a }, cap: 'Reflection: it flips upside down', why: 'The negative in front changes every y-value to its opposite, so it opens down.' });
    if (p.h) M.push({ key: 'h', to: { h: p.h }, cap: (p.h > 0 ? 'Right ' : 'Left ') + frac(Math.abs(p.h)), why: 'Inside, with x: (x ' + (p.h > 0 ? '− ' : '+ ') + frac(Math.abs(p.h)) + ') moves it the opposite way of the sign.' });
    if (p.k) M.push({ key: 'k', to: { k: p.k }, cap: (p.k > 0 ? 'Up ' : 'Down ') + frac(Math.abs(p.k)), why: 'Outside: ' + (p.k > 0 ? '+ ' : '− ') + frac(Math.abs(p.k)) + ' moves it ' + (p.k > 0 ? 'up' : 'down') + ', the same way as the sign.' });
    M.push({ key: 'end', cap: 'Vertex ' + pt(p.h, p.k), why: (p.a > 0 ? 'Opens up, so the vertex is the lowest point.' : 'Opens down, so the vertex is the highest point.') + (p.from === 'std' ? ' From standard form: x = −b ÷ 2a gives the vertex.' : p.from === 'int' ? ' The vertex is halfway between the x-intercepts.' : '') });
    return M;
  }
  function eqHTML(p, cur, hot) {
    var A = cur.a, a = Math.abs(A) === 1 ? (A < 0 ? '−' : '') : frac(A), aw = '<span class="' + (hot === 'a' || hot === 'r' ? 'on' : '') + '">' + a + '</span>';
    var inner = p.fam === 'abs' ? '|x' + (cur.h ? '<span class="' + (hot === 'h' ? 'on' : '') + '">' + sgnTerm(-cur.h) + '</span>' : '') + '|' : (cur.h ? '(x<span class="' + (hot === 'h' ? 'on' : '') + '">' + sgnTerm(-cur.h) + '</span>)²' : 'x²');
    return 'y = ' + aw + inner + (cur.k ? '<span class="' + (hot === 'k' ? 'on' : '') + '">' + sgnTerm(cur.k) + '</span>' : '');
  }

  /* ---------- drawing ---------- */
  var W = 400, H = 340, PAD = 26;
  function view(p) {
    var x0 = Math.min(-5, Math.floor(p.h) - 5), x1 = Math.max(5, Math.ceil(p.h) + 5), lo = Math.min(0, p.k), hi = Math.max(0, p.k);
    var y0 = p.a > 0 ? lo - 2 : lo - 7, y1 = hi + 7;
    (p.extra || []).concat(p.vpts || []).forEach(function (q) { x0 = Math.min(x0, q[0] - 1); x1 = Math.max(x1, q[0] + 1); y0 = Math.min(y0, q[1] - 1); y1 = Math.max(y1, q[1] + 1); });
    return [x0, x1, Math.floor(y0), Math.ceil(y1)];
  }
  function f(fam, c, x) { var u = x - c.h; return c.a * (fam === 'abs' ? Math.abs(u) : u * u) + c.k; }
  function curve(fam, c, V, X, Y) {
    var d = '', n = 160, pen = false;
    for (var i = 0; i <= n; i++) { var x = V[0] + (V[1] - V[0]) * i / n, y = f(fam, c, x);
      if (fam === 'abs' && i > 0) { var xp = V[0] + (V[1] - V[0]) * (i - 1) / n; if ((xp - c.h) * (x - c.h) < 0) { d += (pen ? 'L' : 'M') + X(c.h).toFixed(1) + ' ' + Y(c.k).toFixed(1); pen = true; } }
      var yy = Math.max(V[2] - 50, Math.min(V[3] + 50, y)); d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(yy).toFixed(1); pen = true; }
    return d;
  }
  function svg(p, V, id) {
    var X = function (x) { return PAD + (x - V[0]) / (V[1] - V[0]) * (W - 2 * PAD); }, Y = function (y) { return H - PAD - (y - V[2]) / (V[3] - V[2]) * (H - 2 * PAD); };
    var sx = V[1] - V[0] > 16 ? 2 : 1, sy = V[3] - V[2] > 20 ? (V[3] - V[2] > 40 ? 5 : 2) : 1, g = '';
    for (var x = Math.ceil(V[0] / sx) * sx; x <= V[1]; x += sx) g += '<line x1="' + X(x) + '" y1="' + Y(V[2]) + '" x2="' + X(x) + '" y2="' + Y(V[3]) + '" stroke="#2c3058" stroke-width="1"/>' + (x && x % (sx * 2) === 0 ? '<text x="' + X(x) + '" y="' + (Y(0) + 15) + '" font-size="11" fill="#8b90b3" text-anchor="middle">' + frac(x) + '</text>' : '');
    for (var y = Math.ceil(V[2] / sy) * sy; y <= V[3]; y += sy) g += '<line x1="' + X(V[0]) + '" y1="' + Y(y) + '" x2="' + X(V[1]) + '" y2="' + Y(y) + '" stroke="#2c3058" stroke-width="1"/>' + (y && y % (sy * 2) === 0 ? '<text x="' + (X(0) - 6) + '" y="' + (Y(y) + 4) + '" font-size="11" fill="#8b90b3" text-anchor="end">' + frac(y) + '</text>' : '');
    g += '<line x1="' + X(V[0]) + '" y1="' + Y(0) + '" x2="' + X(V[1]) + '" y2="' + Y(0) + '" stroke="#7a809f" stroke-width="2"/><line x1="' + X(0) + '" y1="' + Y(V[2]) + '" x2="' + X(0) + '" y2="' + Y(V[3]) + '" stroke="#7a809f" stroke-width="2"/>';
    var base = { a: 1, h: 0, k: 0 };
    return { X: X, Y: Y, html: '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Graph: the parent graph changes into ' + plain(eqHTML(p, p, '')) + '"><defs><clipPath id="kmc' + id + '"><rect x="' + PAD + '" y="' + PAD + '" width="' + (W - 2 * PAD) + '" height="' + (H - 2 * PAD) + '"/></clipPath></defs>' + g +
      '<g clip-path="url(#kmc' + id + ')"><path d="' + curve(p.fam, base, V, X, Y) + '" fill="none" stroke="#a4aaca" stroke-width="2.5" stroke-dasharray="7 6" opacity=".75"/>' +
      '<path class="km-c" d="' + curve(p.fam, base, V, X, Y) + '" fill="none" stroke="#4fd1c5" stroke-width="4" stroke-linecap="round"/></g>' +
      '<g class="km-v"><circle r="6.5" fill="#f5c537" stroke="#12142a" stroke-width="2"/></g><g class="km-pts"></g></svg>' };
  }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ''); }

  /* how the student's graph differs from the right one, move by move */
  function diff(p, w) {
    function d(q) { var A = Math.abs(q.a); return { a: Math.abs(A - 1) < 1e-9 ? 'no stretch or shrink' : (A > 1 ? 'stretch by ' : 'shrink by ') + frac(A), r: q.a < 0 ? 'flipped upside down' : 'not flipped', h: q.h ? (q.h > 0 ? 'right ' : 'left ') + frac(Math.abs(q.h)) : 'no left or right move', k: q.k ? (q.k > 0 ? 'up ' : 'down ') + frac(Math.abs(q.k)) : 'no up or down move' }; }
    var R = d(p), Y = d(w), out = [];
    ['a', 'r', 'h', 'k'].forEach(function (key) { if (R[key] !== Y[key]) out.push('<li><span class="y">✗ Yours: ' + Y[key] + '</span> → <span class="r">✓ Right: ' + R[key] + '</span></li>'); });
    if (p.fam !== w.fam) out.unshift('<li><span class="y">✗ Yours is ' + (w.fam === 'abs' ? 'a V (absolute value)' : 'a parabola') + '</span> → <span class="r">✓ Right: ' + (p.fam === 'abs' ? 'a V' : 'a parabola') + '</span></li>');
    return '<ul class="kmx-diff">' + out.join('') + '</ul>';
  }
  function html(p, o) {
    if (!p) return ''; css(); if (window.KMIST) KMIST.css(); o = o || {};
    var M = moves(p), id = S.push({ p: p, o: o, M: M }) - 1;
    return '<div class="km" data-km="' + id + '" role="region" aria-label="' + (o.title || 'Watch the Graph Move') + '"><div class="km-top"><h4>📈 ' + (o.title || 'Watch the Graph Move') + '</h4>' +
      '<button type="button" class="km-main" data-kma="go">▶ Play</button><button type="button" data-kma="again">↺ Replay</button><button type="button" data-kma="end">Show the End</button></div>' +
      '<div class="km-body"><div class="km-fig"></div><div><div class="km-cap" aria-live="polite"></div><div class="km-eq"></div>' +
      '<ol class="km-list">' + M.slice(1, -1).map(function (m) { return '<li>' + m.cap + '</li>'; }).join('') + '</ol>' +
      (o.mine ? '<div class="km-diff" hidden><b>Your answer vs. the right one</b>' + diff(p, o.mine) + '</div>' : '') +
      '<div class="km-key"><span><i style="border-color:#a4aaca;border-top-style:dashed"></i>parent graph</span><span><i style="border-color:#4fd1c5"></i>' + (o.mine ? 'right answer' : 'your graph') + '</span>' + (o.mine ? '<span><i style="border-color:#ff7b8f;border-top-style:dashed"></i>your answer</span>' : '') + '</div></div></div></div>';
  }
  function wire(root) {
    [].forEach.call((root || document).querySelectorAll('.km[data-km]:not([data-on])'), function (box) {
      box.setAttribute('data-on', '1');
      var S0 = S[+box.getAttribute('data-km')], p = S0.p, M = S0.M, o = S0.o;
      var extra = [];
      (p.pts || []).forEach(function (t) {
        var y0 = f(p.fam, p, 0);
        if (t === 'yint') extra.push([0, y0, 'y-int ' + pt(0, y0)]);
        if (t === 'sym' && p.h) extra.push([2 * p.h, y0, pt(2 * p.h, y0)]);
        if (t === 'xint' && p.fam === 'sq' && -p.k / p.a >= 0) { var r = Math.sqrt(-p.k / p.a); if (Math.abs(r * 2 - Math.round(r * 2)) < 1e-9) { extra.push([p.h - r, 0, pt(p.h - r, 0)]); if (r) extra.push([p.h + r, 0, pt(p.h + r, 0)]); } }
      });
      if (o.mine) p.vpts = [[o.mine.h, o.mine.k]];
      p.extra = extra.filter(function (q, i) { return extra.findIndex(function (z) { return z[0] === q[0] && z[1] === q[1]; }) === i; });
      var V = view(p), id = +box.getAttribute('data-km'), G = svg(p, V, id);
      box.querySelector('.km-fig').innerHTML = G.html;
      var diffEl = box.querySelector('.km-diff'), cP = box.querySelector('.km-c'), vG = box.querySelector('.km-v'), ptsG = box.querySelector('.km-pts'), cap = box.querySelector('.km-cap'), eq = box.querySelector('.km-eq'), lis = box.querySelectorAll('.km-list li');
      var bGo = box.querySelector('[data-kma="go"]'), cur = { a: 1, h: 0, k: 0 }, shown = { a: 1, h: 0, k: 0 }, step = 0, playing = false, raf = 0, tmr = 0;
      function draw(hot) {
        cP.setAttribute('d', curve(p.fam, cur, V, G.X, G.Y));
        vG.setAttribute('transform', 'translate(' + G.X(cur.h).toFixed(1) + ' ' + G.Y(cur.k).toFixed(1) + ')');
        eq.innerHTML = eqHTML(p, shown, hot);      // the equation jumps to the move's end value: never a decimal in between
      }
      function label(x, y, t, col, side, low) { var X = G.X(x), Y = G.Y(y), right = side ? side === 'r' : X < W - 120; if (low) Y += 30; return '<circle cx="' + X + '" cy="' + (low ? Y - 30 : Y) + '" r="6" fill="' + col + '" stroke="#12142a" stroke-width="2"/><text x="' + (X + (right ? 10 : -10)) + '" y="' + (Y - 10) + '" font-size="15" font-weight="800" fill="#fff" stroke="#12142a" stroke-width="4" paint-order="stroke" text-anchor="' + (right ? 'start' : 'end') + '">' + t + '</text>'; }
      function finish() {
        var mr = o.mine && o.mine.h >= p.h, near = o.mine && Math.abs(G.Y(o.mine.k) - G.Y(p.k)) < 34;      // the two vertex labels go on opposite sides, one lower if they would touch
        var mine = o.mine ? '<path d="' + curve(o.mine.fam, o.mine, V, G.X, G.Y) + '" fill="none" stroke="#ff7b8f" stroke-width="3.5" stroke-dasharray="10 6" clip-path="url(#kmc' + id + ')" style="animation:kmfade .6s ease-out both"/>' + label(o.mine.h, o.mine.k, '✗ yours ' + pt(o.mine.h, o.mine.k), '#ff7b8f', mr ? 'r' : 'l', near) : '';
        ptsG.innerHTML = mine + label(p.h, p.k, (o.mine ? '✓ ' : '') + pt(p.h, p.k), '#f5c537', o.mine ? (mr ? 'l' : 'r') : null) + p.extra.map(function (q) { return label(q[0], q[1], q[2], '#ff8fb1'); }).join('');
        if (o.mine && diffEl) diffEl.hidden = false;
      }
      function setCap(m) { cap.innerHTML = m.cap + '<small>' + m.why + '</small>'; }
      function marks() { [].forEach.call(lis, function (li, i) { li.classList.toggle('on', i === step - 1); li.classList.toggle('done', i < step - 1); }); }
      function go(i) {      // run move i (tween), then wait, then the next
        step = i; var m = M[i]; setCap(m); marks();
        if (i === M.length - 1) { finish(); draw(''); playing = false; bGo.textContent = '✓ Done'; [].forEach.call(lis, function (li) { li.classList.remove('on'); li.classList.add('done'); }); return; }
        if (!m.to) { draw(''); tmr = setTimeout(function () { if (playing) go(i + 1); }, 1600); return; }
        var from = { a: cur.a, h: cur.h, k: cur.k }, to = { a: m.to.a != null ? m.to.a : cur.a, h: m.to.h != null ? m.to.h : cur.h, k: m.to.k != null ? m.to.k : cur.k }, t0 = null, dur = 1500;
        shown = { a: to.a, h: to.h, k: to.k };
        function frame(ts) { if (!playing) return; if (t0 == null) t0 = ts; var t = Math.min(1, (ts - t0) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          cur = { a: from.a + (to.a - from.a) * e, h: from.h + (to.h - from.h) * e, k: from.k + (to.k - from.k) * e }; draw(m.key);
          if (t < 1) raf = requestAnimationFrame(frame); else { cur = to; draw(m.key); tmr = setTimeout(function () { if (playing) go(i + 1); }, 1500); } }
        raf = requestAnimationFrame(frame);
      }
      function stop() { playing = false; cancelAnimationFrame(raf); clearTimeout(tmr); }
      function reset() { stop(); cur = { a: 1, h: 0, k: 0 }; shown = { a: 1, h: 0, k: 0 }; ptsG.innerHTML = ''; step = 0; setCap(M[0]); marks(); draw(''); bGo.textContent = '▶ Play'; }
      function end() { stop(); cur = { a: p.a, h: p.h, k: p.k }; shown = { a: p.a, h: p.h, k: p.k }; step = M.length - 1; go(M.length - 1); }
      function play() { if (step >= M.length - 1) reset(); playing = true; bGo.textContent = '⏸ Pause'; go(step || 0); }
      bGo.onclick = function () { if (playing) { stop(); bGo.textContent = '▶ Play'; return; } if (step >= M.length - 1) return; play(); };
      box.querySelector('[data-kma="again"]').onclick = function () { reset(); if (!still()) play(); else end(); };
      box.querySelector('[data-kma="end"]').onclick = end;
      reset();
      if (still()) end();
      else if (o.auto) {
        if ('IntersectionObserver' in window) { var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ob.disconnect(); setTimeout(function () { if (!playing && step === 0) play(); }, 400); } }, { threshold: 0.5 }); ob.observe(box); }
        else play();
      }
    });
  }
  /* an answer written in words ('reflection, vertical stretch of 2, left 1, down 4') as a graph of the given family */
  function fromWords(t, fam) {
    var s = norm(t).toLowerCase(); if (!/left|right|up|down|reflect|stretch|shrink/.test(s)) return null;
    if (/[a-z]\(x\)|y=/.test(s)) return null;
    var a = 1, h = 0, k = 0, m;
    if ((m = s.match(/stretch(?:of|by)?\(?(\d+(?:\/\d+)?)/))) a *= num(m[1], 1);
    if ((m = s.match(/shrink(?:of|by)?\(?(\d+(?:\/\d+)?)/))) a *= num(m[1], 1);
    if (/reflect/.test(s)) a = -a;
    if ((m = s.match(/right(\d+)/))) h += +m[1]; if ((m = s.match(/left(\d+)/))) h -= +m[1];
    if ((m = s.match(/up(\d+)/))) k += +m[1]; if ((m = s.match(/down(\d+)/))) k -= +m[1];
    return a ? { fam: fam, a: a, h: h, k: k } : null;
  }
  window.KMOVE = { find: find, fromFig: fromFig, fromWords: fromWords, same: same, html: html, wire: wire };
})();
