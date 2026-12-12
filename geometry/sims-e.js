/* asl.cool/geometry — more drag-and-explore simulators (2026-12-11), built on sim.js.
   Equation of a Line Builder (3.6), Slide It (4.1), Spin Around a Point (4.3), and Dilation Lab (4.5).
   Plain ES5, no backticks, no slash-star inside strings. Coordinates are math-style (y goes UP).
   These labs draw their own axes (not def.axes), so the turn dial and the scale-factor slider
   do not get coordinates printed next to them. */
(function () {
  var GEO = window.GEO, M = GEO.m;
  GEO.labs = GEO.labs || {};
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function isInt(v) { return Math.abs(v - Math.round(v)) < 1e-9; }
  function minus(s) { return String(s).replace(/-/g, '−'); }
  function dec(v, places) { var f = Math.pow(10, places == null ? 2 : places), r = Math.round(v * f) / f; if (r === 0) r = 0; return minus(r); }
  function same(p, q, t) { return M.d(p, q) < (t || 1e-6); }
  function wrap360(a) { a = a % 360; if (a < 0) a += 360; if (a > 360 - 1e-9) a = 0; return a; }
  function copyPts(S, o) { for (var k in o) { S.P[k][0] = o[k][0]; S.P[k][1] = o[k][1]; } }
  function cen3(a, b, c) { return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; }

  /* ---------- exact fractions: {n, d} is exact, {f} is a decimal (when Snap is off) ---------- */
  function Q(n, d) { if (d == null) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g + 0, d: d / g }; }
  function QF(v) { return { f: v }; }
  function qx(a) { return a.f == null; }
  function qv(a) { return qx(a) ? a.n / a.d : a.f; }
  function qn(v) { return isInt(v) ? Q(Math.round(v), 1) : QF(v); }
  function qadd(a, b) { return qx(a) && qx(b) ? Q(a.n * b.d + b.n * a.d, a.d * b.d) : QF(qv(a) + qv(b)); }
  function qneg(a) { return qx(a) ? Q(-a.n, a.d) : QF(-a.f); }
  function qsub(a, b) { return qadd(a, qneg(b)); }
  function qmul(a, b) { return qx(a) && qx(b) ? Q(a.n * b.n, a.d * b.d) : QF(qv(a) * qv(b)); }
  function qdiv(a, b) { return qx(a) && qx(b) ? Q(a.n * b.d, a.d * b.n) : QF(qv(a) / qv(b)); }
  function qabs(a) { return qv(a) < 0 ? qneg(a) : a; }
  function qzero(a) { return Math.abs(qv(a)) < 1e-9; }
  function qis(a, n, d) { return qx(a) && Math.abs(qv(a) - n / (d || 1)) < 1e-12; }
  function fracTxt(f) { return f.d === 1 ? minus(f.n) : minus(f.n) + '/' + f.d; }
  function fracHtml(f) {
    if (f.d === 1) return minus(f.n);
    return (f.n < 0 ? '−' : '') + '<span style="display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.82em;line-height:1.1;margin:0 2px"><span style="border-bottom:2px solid currentColor;padding:0 3px">' + Math.abs(f.n) + '</span><span>' + f.d + '</span></span>';
  }
  function qTxt(a) { return qx(a) ? fracTxt(a) : dec(a.f); }
  function qHtml(a) { return qx(a) ? fracHtml(a) : dec(a.f); }
  function qPar(a) { return qv(a) < 0 ? '(' + qHtml(a) + ')' : qHtml(a); }
  /* a decimal that is really a simple fraction (like 0.333... = 1/3), or null */
  function toFrac(v, maxD) { for (var d = 1; d <= (maxD || 12); d++) { var n = Math.round(v * d); if (Math.abs(n / d - v) < 1e-9) return Q(n, d); } return null; }

  /* numbers for coordinates: whole numbers and simple fractions exactly, anything else rounded with ≈ */
  function shown(S, v) { return parseFloat(S.fmt(v).replace('−', '-')); }
  function isNice(v) { return !!toFrac(v, 12); }
  function nTxt(S, v) { var f = toFrac(v, 12); return f ? fracTxt(f) : S.fmt(v); }
  function nHtml(S, v) { var f = toFrac(v, 12); return f ? fracHtml(f) : S.fmt(v); }
  function approx(S, v) { return !isNice(v) && Math.abs(shown(S, v) - v) > 1e-9; }
  function lenTxt(S, v) { return isNice(v) ? nTxt(S, v) : 'about ' + S.fmt(v); }
  function angTxt(S, v) { return isInt(v) ? minus(Math.round(v)) + '°' : S.deg(v); }
  function ptTxt(S, p) { return (approx(S, p[0]) || approx(S, p[1]) ? '≈ ' : '') + '(' + nTxt(S, p[0]) + ', ' + nTxt(S, p[1]) + ')'; }
  function ptHtml(S, p) { return (approx(S, p[0]) || approx(S, p[1]) ? '≈ ' : '') + '(' + nHtml(S, p[0]) + ', ' + nHtml(S, p[1]) + ')'; }
  function ptSay(S, p) { return nTxt(S, p[0]).replace('/', ' over ') + ', ' + nTxt(S, p[1]).replace('/', ' over '); }
  /* "+ 3" or "− 3" for a rule like (x, y) → (x + 3, y − 2) */
  function plusTxt(S, v) { if (Math.abs(v) < 1e-9) return ''; return (v > 0 ? ' + ' : ' − ') + nTxt(S, Math.abs(v)); }

  /* whole-number snapping that keeps a point a full unit inside the box [x0, x1, y0, y1] */
  function gridMove(q, snap, B) {
    var x = q[0], y = q[1];
    if (snap) { x = Math.round(x); y = Math.round(y); }
    return [clamp(x, Math.ceil(B[0] + 0.5), Math.floor(B[1] - 0.5)), clamp(y, Math.ceil(B[2] + 0.5), Math.floor(B[3] - 0.5))];
  }
  /* move one corner of triangle ABC, but keep it a real triangle */
  function triMove(S, n, r) {
    var tri = ['A', 'B', 'C'].map(function (k) { return k === n ? r : S.P[k]; });
    if (Math.abs(M.area(tri)) < 0.05) return S.P[n].slice();
    return r;
  }

  /* our own x- and y-axes (always drawn), with numbers when Coordinates is on; yLo stops the y-axis above a control strip */
  function axes(S, V, yLo) {
    var lo = yLo == null ? V[2] : yLo, ax = S.C.axis;
    S.seg([V[0], 0], [V[1], 0], ax, { w: 2 });
    S.seg([0, lo], [0, V[3]], ax, { w: 2 });
    if (!S.opts.coords) return;
    var sc = S.sc(), x, y;
    for (x = Math.ceil(V[0]); x <= V[1]; x++) if (x && x % 2 === 0 && x > V[0] + 0.6 && x < V[1] - 0.6) S.text([x, 0], minus(x), 'mute', { size: 11, bold: false, dy: 12 });
    for (y = Math.ceil(lo); y <= V[3]; y++) if (y && y % 2 === 0 && y > lo + 0.4 && y < V[3] - 0.4) S.text([0, y], minus(y), 'mute', { size: 11, bold: false, dx: -6, anchor: 'end' });
    return sc;
  }
  /* (x, y) printed under a point when Coordinates is on */
  function coordAt(S, p, col) { if (!S.opts.coords || S.hidden() || S.sc() < 26) return; // on a phone the table shows them instead
    S.text(M.add(p, [0, -26 / S.sc()]), S.num(ptTxt(S, p)), col || 'mute', { size: 13, bold: false }); }
  /* a label pushed away from a point (like the triangle's center) */
  function labelAway(S, p, away, s, col) { var d = M.unit(M.sub(p, away)); if (!d[0] && !d[1]) d = [0, 1]; S.text(M.add(p, M.mul(d, 22 / S.sc())), s, col || 'ink'); }
  /* a filled arrowhead at tip, pointing away from from */
  function arrowHead(S, tip, from, col, size) {
    var sc = S.sc(), d = M.unit(M.sub(tip, from)), n = [-d[1], d[0]], k = (size || 14) / sc, b = M.sub(tip, M.mul(d, k));
    S.poly([tip, M.add(b, M.mul(n, k * 0.55)), M.sub(b, M.mul(n, k * 0.55))], col, { fill: col, fop: 1, w: 1.5 });
  }
  /* an arc of any size (even past 180°) around c, starting at angle a0 and turning sweep degrees (counterclockwise = positive) */
  function arcPath(S, c, r, a0, sweep, col, o) {
    o = o || {}; var n = Math.max(2, Math.ceil(Math.abs(sweep) / 3)), pts = [];
    for (var i = 0; i <= n; i++) pts.push(M.polar(c, r, a0 + sweep * i / n));
    S.raw('<polyline points="' + pts.map(function (p) { var q = S.px(p); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="none" stroke="' + S.color(col) + '" stroke-width="' + (o.w || 2.5) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + ' stroke-linecap="round" opacity="' + (o.op || 1) + '"/>');
    return pts;
  }
  function offGrid(img, V, yLo) { return img.some(function (p) { return p[0] < V[0] || p[0] > V[1] || p[1] < (yLo == null ? V[2] : yLo) || p[1] > V[3]; }) ? '<p class="mute">Part of the image is off the grid. Use the table, or move things closer.</p>' : ''; }
  function target(S, p, label) { S.circle(p, 0.35, 'f', { w: 3 }); if (label !== false) S.text(M.add(p, [0, p[1] > 4.6 ? -0.75 : 0.72]), label || 'Target', 'f', { size: 14 }); }
  function chips(list) { return '<div class="chips" style="margin:6px 0">' + list.join('') + '</div>'; }
  function btn(a, label, on, aria) { return '<button class="k-btn ' + (on ? 'k-primary' : 'k-secondary') + '" type="button" data-a="' + a + '"' + (on != null ? ' aria-pressed="' + !!on + '"' : '') + (aria ? ' aria-label="' + aria + '"' : '') + '>' + label + '</button>'; }

  /* =====================================================================
     1. Equation of a Line Builder (Unit 3, lesson 3.6)
     Slope-and-intercept mode: handle Y sits on the y-axis at (0, b); handle R sets the slope.
     Two-point mode: handles A and B. Point P gets a parallel and a perpendicular line.
     ===================================================================== */
  var LV = [-8, 8, -6, 6], curL = null;
  function lineThrough(p1, p2) {
    var x1 = qn(p1[0]), y1 = qn(p1[1]), run = qsub(qn(p2[0]), x1), rise = qsub(qn(p2[1]), y1);
    if (qzero(run)) return { vert: true, x: x1, rise: rise, run: run };
    var m = qdiv(rise, run);
    return { m: m, b: qsub(y1, qmul(m, x1)), rise: rise, run: run };
  }
  function parThrough(li, P) { var px = qn(P[0]), py = qn(P[1]); if (li.vert) return { vert: true, x: px }; return { m: li.m, b: qsub(py, qmul(li.m, px)) }; }
  function perpThrough(li, P) {
    var px = qn(P[0]), py = qn(P[1]);
    if (li.vert) return { m: Q(0), b: py };
    if (qzero(li.m)) return { vert: true, x: px };
    var m = qneg(qdiv(Q(1), li.m)); return { m: m, b: qsub(py, qmul(m, px)) };
  }
  function onLine(li, p) { return li.vert ? Math.abs(p[0] - qv(li.x)) < 1e-9 : Math.abs(p[1] - (qv(li.m) * p[0] + qv(li.b))) < 1e-9; }
  function lineIs(li, mn, md, bn, bd) { return !li.vert && qis(li.m, mn, md) && qis(li.b, bn, bd); }
  function twoPts(li) { if (li.vert) return [[qv(li.x), 0], [qv(li.x), 1]]; var m = qv(li.m), b = qv(li.b); return [[0, b], [1, m + b]]; }
  /* the "mx" part of y = mx + b ('' when m = 0) */
  function coefTxt(m, html) {
    if (qzero(m)) return '';
    var X = html ? '<i>x</i>' : 'x';
    if (qx(m) && m.d === 1) return m.n === 1 ? X : m.n === -1 ? '−' + X : minus(m.n) + X;
    if (qx(m)) return html ? fracHtml(m) + X : '(' + fracTxt(m) + ')' + X;
    return dec(m.f) + X;
  }
  function eqSI(m, b, html) {
    var Y = html ? '<i>y</i>' : 'y', xs = coefTxt(m, html), T = html ? qHtml : qTxt;
    if (!xs) return Y + ' = ' + T(b);
    return Y + ' = ' + xs + (qzero(b) ? '' : (qv(b) < 0 ? ' − ' : ' + ') + T(qabs(b)));
  }
  function eqPS(m, x1, y1, html) {
    var Y = html ? '<i>y</i>' : 'y', X = html ? '<i>x</i>' : 'x', T = html ? qHtml : qTxt;
    var left = qzero(y1) ? Y : Y + (qv(y1) > 0 ? ' − ' : ' + ') + T(qabs(y1));
    var inner = qzero(x1) ? X : X + (qv(x1) > 0 ? ' − ' : ' + ') + T(qabs(x1)), par = qzero(x1) ? X : '(' + inner + ')', right;
    if (qx(m) && m.d === 1 && m.n === 1) right = inner;
    else if (qx(m) && m.d === 1 && m.n === -1) right = '−' + par;
    else if (qx(m) && m.d === 1) right = minus(m.n) + par;
    else if (qx(m)) right = (html ? fracHtml(m) : '(' + fracTxt(m) + ')') + par;
    else right = dec(m.f) + par;
    return left + ' = ' + right;
  }
  function eqOf(li, html) { return li.vert ? (html ? '<i>x</i>' : 'x') + ' = ' + (html ? qHtml(li.x) : qTxt(li.x)) : eqSI(li.m, li.b, html); }
  function sayEq(s) { return s.replace(/\//g, ' over ').replace(/−/g, 'minus ').replace(/[()]/g, ''); }
  /* the solving steps for the parallel or perpendicular line through P */
  function stepsHtml(kind, li, nl, P) {
    var px = qn(P[0]), py = qn(P[1]), h = '';
    if (nl.vert) return kind === 'par' ? 'Your line is vertical, so the parallel line is vertical too. It is <b><i>x</i> = ' + qHtml(px) + '</b>. Its slope is undefined.'
      : 'Your line is flat (slope 0). A line perpendicular to a flat line goes straight up and down: <b><i>x</i> = ' + qHtml(px) + '</b>. Its slope is undefined, so there is no <i>y</i> = <i>mx</i> + <i>b</i> form.';
    if (kind === 'par') h += '(1) Parallel means the <b>same slope</b>: <i>m</i> = ' + qHtml(nl.m) + '. ';
    else if (li.vert) h += '(1) Your line is vertical, so the perpendicular line is flat: <i>m</i> = 0. ';
    else h += '(1) Flip ' + qHtml(li.m) + ' and change the sign: <i>m</i> = ' + qHtml(nl.m) + '. ';
    var mx = qmul(nl.m, px);
    h += '(2) Plug in P: ' + qHtml(py) + ' = ' + qPar(nl.m) + '(' + qHtml(px) + ') + <i>b</i>, so ' + qHtml(py) + ' = ' + qHtml(mx) + ' + <i>b</i>. ';
    h += '(3) Solve: <i>b</i> = ' + qHtml(py) + ' − ' + qPar(mx) + ' = ' + qHtml(nl.b) + '.';
    return h;
  }
  function leModeSet(S, two, pts) { S.opts.two = two; S.state.mode = two; copyPts(S, pts); }
  function leSync(S, two) {
    var P = S.P;
    if (two) { P.A[0] = P.Y[0]; P.A[1] = P.Y[1]; P.B[0] = P.R[0]; P.B[1] = P.R[1]; return; }
    var li = lineThrough(P.A, P.B);
    if (li.vert || Math.abs(qv(li.b)) > 5) { copyPts(S, { Y: [0, 1], R: [3, 3] }); return; }
    var src = Math.abs(P.B[0]) > 1e-9 ? P.B : P.A;
    P.Y[0] = 0; P.Y[1] = qv(li.b); P.R[0] = src[0]; P.R[1] = src[1];
  }
  function leMove(S, n, q, snap) {
    var P = S.P, r;
    if (n === 'Y') {
      var y = snap ? Math.round(q[1]) : q[1]; y = clamp(y, -5, 5);
      P.R[1] = clamp(P.R[1] + y - P.Y[1], -5, 5); // the slope handle rides along (it stops at the edge of the grid)
      return [0, y];
    }
    r = gridMove(q, snap, LV);
    if (n === 'R' && Math.abs(r[0]) < (snap ? 0.5 : 0.1)) return P.R.slice(); // the slope handle cannot sit on the y-axis
    if ((n === 'A' || n === 'B') && M.d(r, P[n === 'A' ? 'B' : 'A']) < 0.05) return P[n].slice();
    return r;
  }
  GEO.labs.lineeq = GEO.sim.make({
    id: 'lineeq', u: 3, lesson: '3.6', name: 'Equation of a Line Builder', round: 1, defaults: { coords: true },
    blurb: 'Drag the y-intercept and the slope handle and watch y = mx + b change. Then draw the parallel and perpendicular lines through a point P.',
    view: LV, show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'two', label: 'Drag two points instead', on: false, tip: 'Make the line from any two points A and B' },
      { k: 'eq', label: 'Equations on the graph', on: true, tip: 'Write each line’s equation next to it' },
      { k: 'steps', label: 'Rise and run steps', on: true, tip: 'The dashed right triangle that shows the rise and the run' },
      { k: 'ps', label: 'Point-slope form', on: true, tip: 'Also show y − y₁ = m(x − x₁)' }],
    points: { Y: [0, 1], R: [3, 3], A: [-3, -1], B: [3, 3], P: [4, -3] },
    handles: function (S) { return S.opts.two ? ['A', 'B', 'P'] : ['Y', 'R', 'P']; },
    handleName: function (n) {
      var S = curL, p = S ? S.P[n] : [0, 0], at = S ? ' at ' + ptTxt(S, p) : '';
      return ({ Y: 'Y-intercept handle', R: 'Slope handle R', A: 'Point A', B: 'Point B', P: 'Point P' }[n] || n) + at;
    },
    init: function (S) { S.state.guide = null; S.state.targets = null; S.state.par = !!S.state.par; S.state.perp = !!S.state.perp; S.state.mode = !!S.opts.two; },
    random: function () {
      var b = rnd(-4, 4), run = rnd(1, 4), rise = rnd(-4, 4); if (rise === 0) rise = 1;
      while (Math.abs(b + rise) > 5) rise = rise > 0 ? rise - 1 : rise + 1;
      var R = [run, b + rise], P; do { P = [rnd(-6, 6), rnd(-4, 4)]; } while (Math.abs(P[1] - (b + rise / run * P[0])) < 1);
      return { Y: [0, b], R: R, A: [0, b], B: R.slice(), P: P };
    },
    move: leMove,
    draw: function (S) {
      curL = S;
      var P = S.P, st = S.state, two = !!S.opts.two, sc = S.sc();
      if (st.mode != null && st.mode !== two) leSync(S, two);
      st.mode = two;
      var p1 = two ? P.A : P.Y, p2 = two ? P.B : P.R, li = lineThrough(p1, p2);
      st.li = li; st.parL = parThrough(li, P.P); st.perpL = perpThrough(li, P.P);
      axes(S, LV);
      /* challenge guide line and target points */
      if (st.guide) { var g2 = twoPts(st.guide.li); S.line(g2[0], g2[1], 'f', { w: 2.5, dash: '10 7' }); if (S.opts.labels) S.text(st.guide.at, st.guide.label, 'f', { size: 14 }); }
      if (st.targets) st.targets.forEach(function (t) { target(S, t, '(' + minus(t[0]) + ', ' + minus(t[1]) + ')'); });
      /* rise and run */
      if (S.opts.steps && !li.vert) {
        var L = p1[0] < p2[0] ? p1 : p2, Rr = p1[0] < p2[0] ? p2 : p1, K = [Rr[0], L[1]], rise = Rr[1] - L[1], run = Rr[0] - L[0];
        if (Math.abs(rise) > 1e-9) { S.seg(L, K, 'b', { w: 2, dash: '7 6' }); S.seg(K, Rr, 'b', { w: 2, dash: '7 6' }); }
        if (S.opts.meas && Math.abs(rise) > 1e-9) {
          S.text([(L[0] + K[0]) / 2, L[1] + (rise > 0 ? -16 : 16) / sc], S.num('run ' + nTxt(S, run)), 'b', { size: 14 });
          var edge = Rr[0] > LV[1] - 3; S.text([K[0] + (edge ? -10 : 10) / sc, (K[1] + Rr[1]) / 2], S.num('rise ' + nTxt(S, rise)), 'b', { size: 14, anchor: edge ? 'end' : 'start' });
        }
      }
      /* the parallel and perpendicular lines through P */
      var showPar = st.par && !S.hidden(), showPerp = st.perp && !S.hidden();
      var u = li.vert ? [0, 1] : M.unit([1, qv(li.m)]);
      if (st.par) { var a2 = twoPts(st.parL); S.line(a2[0], a2[1], 'e', { w: 3, dash: onLine(li, P.P) ? '10 8' : null }); }
      if (st.perp) { var b2 = twoPts(st.perpL); S.line(b2[0], b2[1], 'c', { w: 3 }); }
      S.line(p1, p2, 'a', { w: 3.5 });
      if (st.par && S.opts.marks && !onLine(li, P.P)) { var pm = M.add(P.P, M.mul(u, 2.2)), lm = M.add(p1, M.mul(M.sub(p2, p1), 0.5)); S.arrows(M.sub(pm, M.mul(u, 0.4)), M.add(pm, M.mul(u, 0.4)), 1, 'e'); S.arrows(M.sub(lm, M.mul(u, 0.4)), M.add(lm, M.mul(u, 0.4)), 1, 'a'); }
      if (st.perp) {
        var c2 = twoPts(st.perpL), X = M.meet(p1, p2, c2[0], c2[1]);
        if (X && X[0] > LV[0] && X[0] < LV[1] && X[1] > LV[2] && X[1] < LV[3]) S.arc(M.add(X, u), X, M.add(X, M.unit(M.sub(c2[1], c2[0]))), 'ink', false, { r: 18 });
      }
      /* the y-intercept */
      if (!li.vert) {
        var bv = qv(li.b);
        if (bv > LV[2] && bv < LV[3]) {
          if (two) S.circle([0, bv], 0.22, 'b', { w: 3 });
          if (S.opts.meas) S.text([0, bv], S.num('b = ' + qTxt(li.b)), 'b', { size: 14, anchor: 'end', dx: -16, dy: -12 });
        }
      }
      /* equations on the graph */
      if (S.opts.eq && sc >= 26) {
        var avoid = [P.P, p1, p2].concat(st.targets || []), used = [];
        var place = function (l, col) {
          var cands = [], best = null, bs = -1, i, c;
          if (l.vert) { for (i = -4; i <= 4; i += 2) cands.push([qv(l.x), i]); }
          else { var m = qv(l.m), b = qv(l.b); for (i = -5.5; i <= 5.5; i += 1) cands.push([i, m * i + b]); if (Math.abs(m) > 1e-9) for (i = -4.5; i <= 4.5; i += 1) cands.push([(i - b) / m, i]); }
          cands.forEach(function (q) {
            if (q[0] < LV[0] + 2.6 || q[0] > LV[1] - 2.6 || q[1] < LV[2] + 0.8 || q[1] > LV[3] - 0.8) return;
            var sco = 1e9; avoid.concat(used).forEach(function (a) { sco = Math.min(sco, M.d(a, q)); });
            if (sco > bs) { bs = sco; best = q; }
          });
          if (!best) return;
          var dir = l.vert ? [0, 1] : M.unit([1, qv(l.m)]), nn = [-dir[1], dir[0]]; if (nn[1] < 0 || (l.vert && nn[0] < 0)) nn = M.mul(nn, -1);
          if (l.vert) nn = [1, 0];
          var at = M.add(best, M.mul(nn, 22 / sc)); used.push(best);
          S.text(at, S.num(eqOf(l)), col, { size: 15, anchor: l.vert ? 'start' : 'middle' });
        };
        place(li, 'a');
        if (showPar && !onLine(li, P.P)) place(st.parL, 'e');
        if (showPerp) place(st.perpL, 'c');
      }
      if (S.opts.labels) {
        var tag = function (n) { var p = P[n]; var full = S.opts.coords && !S.hidden() && sc >= 26; S.text(M.add(p, [0, 24 / sc]), n + (full ? ptTxt(S, p) : ''), 'ink', { size: full ? 15 : 17 }); };
        (two ? ['A', 'B'] : ['R']).forEach(tag); tag('P');
      }
      var e = eqOf(li);
      return { alt: 'A coordinate grid with the line ' + e + '.' + (st.par ? ' The parallel line through P is ' + eqOf(st.parL) + '.' : '') + (st.perp ? ' The perpendicular line through P is ' + eqOf(st.perpL) + '.' : '') + ' Point P is at ' + ptTxt(S, P.P) + '.',
        say: sayEq(e) + '.' + (st.par ? ' Parallel: ' + sayEq(eqOf(st.parL)) + '.' : '') + (st.perp ? ' Perpendicular: ' + sayEq(eqOf(st.perpL)) + '.' : '') };
    },
    action: function (S, a) {
      if (a === 'le-si') { S.opts.two = false; return true; }
      if (a === 'le-two') { S.opts.two = true; return true; }
      if (a === 'le-par') { S.state.par = !S.state.par; return true; }
      if (a === 'le-perp') { S.state.perp = !S.state.perp; return true; }
      return false;
    },
    side: function (S) {
      var P = S.P, st = S.state, li = st.li, two = !!S.opts.two, h = '';
      h += '<div class="chips" role="group" aria-label="How to make the line">' + btn('le-si', 'Slope + y-intercept', !two) + btn('le-two', 'Two points', two) + '</div>';
      h += '<p class="big" style="color:' + S.C.a + '">' + S.num(eqOf(li, true)) + '</p>';
      if (li.vert) h += '<p>This line is <b>vertical</b>. The run is 0, so the slope is <b>undefined</b> and there is no y-intercept form. Every point on it has <i>x</i> = ' + S.num(qHtml(li.x)) + '.</p>';
      else {
        var m = li.m;
        h += '<p><b>Slope</b> <i>m</i> = rise ÷ run = ' + S.num(qHtml(li.rise)) + ' ÷ ' + S.num(qHtml(li.run)) + ' = <b>' + S.num(qHtml(m)) + '</b>. ' + (qzero(m) ? 'The line is flat.' : qv(m) > 0 ? 'The line goes uphill.' : 'The line goes downhill.') + '</p>';
        h += '<p><b>y-intercept</b> <i>b</i> = <b>' + S.num(qHtml(li.b)) + '</b>. The line crosses the y-axis at (0, ' + S.num(qHtml(li.b)) + ').</p>';
        if (S.opts.ps) { var pp = two ? P.A : P.R, nm = two ? 'A' : 'R'; h += '<p><b>Point-slope form</b> using ' + nm + '(' + S.num(qHtml(qn(pp[0]))) + ', ' + S.num(qHtml(qn(pp[1]))) + '):<br>' + S.num(eqPS(m, qn(pp[0]), qn(pp[1]), true)) + '</p>'; }
      }
      /* P tools */
      h += '<p style="margin-top:12px"><b>Point P</b> (' + S.num(qHtml(qn(P.P[0]))) + ', ' + S.num(qHtml(qn(P.P[1]))) + '): ';
      if (onLine(li, P.P)) h += 'P is <b>on</b> your line. Its numbers make the equation true.</p>';
      else if (li.vert) h += 'P is not on your line.</p>';
      else h += 'P is not on your line. Plug in its x: ' + S.num(qPar(li.m) + '(' + qHtml(qn(P.P[0])) + ') + ' + qPar(li.b) + ' = ' + qHtml(qadd(qmul(li.m, qn(P.P[0])), li.b))) + ', not ' + S.num(qHtml(qn(P.P[1]))) + '.</p>';
      h += chips([btn('le-par', (st.par ? '✓ ' : '') + 'Parallel line through P', st.par), btn('le-perp', (st.perp ? '✓ ' : '') + 'Perpendicular line through P', st.perp)]);
      if (S.hidden() && (st.par || st.perp)) h += '<p><b>Estimate first:</b> what slope will the new line have? Then tap Reveal the Numbers.</p>';
      else {
        if (st.par) h += '<p style="border-left:4px solid ' + S.C.e + ';padding-left:8px"><b>Parallel:</b> <b style="color:' + S.C.e + '">' + eqOf(st.parL, true) + '</b><br>' + stepsHtml('par', li, st.parL, P.P) + (onLine(li, P.P) ? ' (P is on your line, so the parallel line through P is the same line.)' : '') + '</p>';
        if (st.perp) h += '<p style="border-left:4px solid ' + S.C.c + ';padding-left:8px"><b>Perpendicular:</b> <b style="color:' + S.C.c + '">' + eqOf(st.perpL, true) + '</b><br>' + stepsHtml('perp', li, st.perpL, P.P) + '</p>';
      }
      if (S.opts.formula) h += '<p class="rule"><b>Slope-intercept form:</b> <i>y</i> = <i>mx</i> + <i>b</i> (<i>m</i> = slope, <i>b</i> = y-intercept)<br><b>Point-slope form:</b> <i>y</i> − <i>y</i><sub>1</sub> = <i>m</i>(<i>x</i> − <i>x</i><sub>1</sub>)<br>Parallel lines have the <b>same slope</b>. Perpendicular lines have <b>opposite reciprocal</b> slopes: flip the fraction and change the sign. Then always find a new <i>b</i>.</p>';
      return h;
    },
    predict: { q: 'The line y = 2x + 1 slides straight up 3 units. What changes in its equation?', c: ['The slope', 'The y-intercept', 'Both', 'Neither'], a: 1,
      why: 'Sliding straight up does not change how steep the line is, so the slope stays 2. The line now crosses the y-axis 3 higher, at 4. The new line is y = 2x + 4.' },
    challenges: [
      { text: 'Make the line <i>y</i> = 2<i>x</i> − 1.', setup: function (S) { leModeSet(S, false, { Y: [0, 3], R: [3, 2] }); },
        check: function (S) { return lineIs(S.state.li, 2, 1, -1, 1); }, hint: 'Put the y-intercept at (0, −1). From there, go right 1 and up 2 to place the slope handle.', why: 'The slope is 2 (up 2 for every 1 right), and the line crosses the y-axis at −1.' },
      { text: 'Make a line with slope −3/4 that crosses the y-axis at 2.', setup: function (S) { leModeSet(S, false, { Y: [0, -2], R: [2, 2] }); },
        check: function (S) { return lineIs(S.state.li, -3, 4, 2, 1); }, hint: 'Put the y-intercept at (0, 2). Then go right 4 and down 3.', why: 'The line is <i>y</i> = (−3/4)<i>x</i> + 2. A negative slope goes downhill from left to right.' },
      { text: 'Make the line that goes through (−3, −1) and (3, 3). What is its equation?', setup: function (S) { S.state.targets = [[-3, -1], [3, 3]]; leModeSet(S, true, { A: [-4, 3], B: [2, -2] }); },
        check: function (S) { var li = S.state.li; return !li.vert && onLine(li, [-3, -1]) && onLine(li, [3, 3]) && qx(li.m); }, hint: 'Drag A and B onto the two green circles. Then read the slope and the y-intercept.', why: 'Slope = (3 − (−1)) ÷ (3 − (−3)) = 4/6 = 2/3. Plug in (3, 3): 3 = (2/3)(3) + <i>b</i>, so <i>b</i> = 1. The line is <i>y</i> = (2/3)<i>x</i> + 1, or <i>y</i> − 3 = (2/3)(<i>x</i> − 3).' },
      { text: 'Write the line through (2, 5) that is perpendicular to <i>y</i> = 2<i>x</i> − 1 (the green dashed line). Make your line that line.',
        setup: function (S) { S.state.targets = [[2, 5]]; S.state.guide = { li: { m: Q(2), b: Q(-1) }, label: 'y = 2x − 1', at: [0.1, -5.1] }; leModeSet(S, true, { A: [-4, -3], B: [0, -2] }); },
        check: function (S) { return lineIs(S.state.li, -1, 2, 6, 1); }, hint: 'Flip 2 and change the sign: <i>m</i> = −1/2. Put A on (2, 5). From A, go right 2 and down 1 to place B. (The y-intercept is off the top of the grid, so this uses two points.)', why: 'Plug in (2, 5): 5 = (−1/2)(2) + <i>b</i>, so 5 = −1 + <i>b</i> and <i>b</i> = 6. The line is <i>y</i> = (−1/2)<i>x</i> + 6. Check: (−1/2)(2) + 6 = 5. ✓' },
      { text: 'Make the line that is parallel to <i>y</i> = −<i>x</i> + 3 (green dashed) and goes through (−2, 4).',
        setup: function (S) { S.state.targets = [[-2, 4]]; S.state.guide = { li: { m: Q(-1), b: Q(3) }, label: 'y = −x + 3', at: [5.2, -1.2] }; leModeSet(S, false, { Y: [0, -3], R: [3, -1] }); },
        check: function (S) { return lineIs(S.state.li, -1, 1, 2, 1); }, hint: 'Parallel means the same slope, −1. Plug in (−2, 4) to find <i>b</i>.', why: '4 = −1(−2) + <i>b</i>, so 4 = 2 + <i>b</i> and <i>b</i> = 2. The line is <i>y</i> = −<i>x</i> + 2.' },
      { text: 'Make your line flat (horizontal) through (0, −2). Put P at (3, 1) and turn on the perpendicular line through P. What is its equation?',
        setup: function (S) { S.state.perp = false; leModeSet(S, false, { Y: [0, 2], R: [3, 4], P: [-4, -4] }); },
        check: function (S) { return lineIs(S.state.li, 0, 1, -2, 1) && same(S.P.P, [3, 1]) && S.state.perp; }, hint: 'Flat means slope 0: put the slope handle at the same height as the y-intercept.', why: 'A line perpendicular to a flat line goes straight up and down. This one is <i>x</i> = 3. Its slope is undefined, so it has no <i>y</i> = <i>mx</i> + <i>b</i> form.' }
    ]
  });

  /* =====================================================================
     2. Slide It (Translations) (Unit 4, lesson 4.1)
     Triangle ABC, vector arrow from tail T to head H.
     ===================================================================== */
  var TV = [-8, 8, -6, 6], curT = null, TBOX = [-7, 7, -5, 5];
  var T0 = { A: [-6, 1], B: [-3, 1], C: [-5, 4], T: [1, 3], H: [6, 0] };
  function trMove(S, n, q, snap) {
    var r = gridMove(q, snap, TV), P = S.P;
    if (n === 'H') return r;
    if (n === 'T') { var v = M.sub(P.H, P.T); r = [clamp(r[0], Math.max(TBOX[0], TBOX[0] - v[0]), Math.min(TBOX[1], TBOX[1] - v[0])), clamp(r[1], Math.max(TBOX[2], TBOX[2] - v[1]), Math.min(TBOX[3], TBOX[3] - v[1]))]; P.H[0] = r[0] + v[0]; P.H[1] = r[1] + v[1]; return r; }
    return triMove(S, n, r);
  }
  GEO.labs.translate = GEO.sim.make({
    id: 'translate', u: 4, lesson: '4.1', name: 'Slide It (Translations)', round: 1, defaults: { coords: true },
    blurb: 'Drag the arrow (the vector) and triangle ABC slides to A′B′C′. Every point moves the same distance in the same direction.',
    view: TV, show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'img', label: 'Image', on: true, tip: 'Show the slid triangle A′B′C′' },
      { k: 'paths', label: 'Paths', on: true, tip: 'Dotted paths from each corner to its image' },
      { k: 'parts', label: 'Vector parts', on: true, tip: 'The across and up-down parts of the arrow' },
      { k: 'rule', label: 'Show the rule', on: true, tip: 'The rule (x, y) → (x + a, y + b)' }],
    points: T0,
    handleName: function (n) {
      var S = curT, p = S ? S.P[n] : [0, 0], at = S ? ' at ' + ptTxt(S, p) : '';
      return ({ T: 'Tail of the vector arrow', H: 'Head of the vector arrow' }[n] || 'Corner ' + n) + at;
    },
    init: function (S) { S.state.ghost = null; S.state.tgt = null; },
    random: function () {
      var tri, ok; do { tri = [[rnd(-7, -1), rnd(-3, 3)], [rnd(-7, -1), rnd(-3, 3)], [rnd(-7, -1), rnd(-3, 3)]]; ok = Math.abs(M.area(tri)) >= 3; } while (!ok);
      var v = [rnd(2, 7), rnd(-2, 2)], T = [rnd(-7, 7 - v[0]), rnd(Math.max(-5, -5 - v[1]), Math.min(5, 5 - v[1]))]; // the image stays on the grid
      return { A: tri[0], B: tri[1], C: tri[2], T: T, H: [T[0] + v[0], T[1] + v[1]] };
    },
    move: trMove,
    draw: function (S) {
      curT = S;
      var P = S.P, st = S.state, sc = S.sc(), names = ['A', 'B', 'C'], v = M.sub(P.H, P.T);
      var img = names.map(function (k) { return M.add(P[k], v); });
      st.v = v; st.img = img;
      var cen = cen3(P.A, P.B, P.C), icen = cen3(img[0], img[1], img[2]), len = Math.hypot(v[0], v[1]);
      axes(S, TV);
      if (st.ghost) S.poly(st.ghost, 'f', { dash: '8 6', w: 3 });
      if (st.tgt) target(S, st.tgt, '(' + minus(st.tgt[0]) + ', ' + minus(st.tgt[1]) + ')');
      if (S.opts.paths && len > 1e-6) names.forEach(function (k, i) {
        S.seg(P[k], img[i], 'mute', { w: 2, dash: '2 6' });
        if (len * sc > 60) { S.arrows(M.add(P[k], M.mul(v, 0.55)), M.add(P[k], M.mul(v, 0.75)), 1, 'mute'); S.ticks(M.add(P[k], M.mul(v, 0.15)), M.add(P[k], M.mul(v, 0.45)), 1, 'mute'); }
      });
      if (S.opts.paths && S.opts.meas && len > 1e-6 && len * sc > 70) S.seglen(P.A, img[0], S.num((isNice(len) ? '' : '≈ ') + nTxt(S, len)), 'mute', cen);
      S.poly([P.A, P.B, P.C], 'a', { fill: 'a' });
      if (S.opts.img) {
        S.poly(img, 'c', { fill: 'c', dash: '9 6' });
        img.forEach(function (p, i) { S.dot(p, 'c', 4); if (S.opts.labels) labelAway(S, p, icen, names[i] + '′', 'c'); });
      }
      /* the vector arrow */
      if (S.opts.parts && Math.abs(v[0]) > 1e-9 && Math.abs(v[1]) > 1e-9) {
        var K = [P.H[0], P.T[1]];
        if (Math.abs(v[0]) > 1e-9) { S.seg(P.T, K, 'd', { w: 2, dash: '6 5', op: 0.85 }); if (S.opts.meas) S.text([(P.T[0] + K[0]) / 2, K[1] + (v[1] > 0 ? -15 : 15) / sc], S.num((v[0] > 0 ? 'right ' : 'left ') + nTxt(S, Math.abs(v[0]))), 'd', { size: 13 }); }
        if (Math.abs(v[1]) > 1e-9) { S.seg(K, P.H, 'd', { w: 2, dash: '6 5', op: 0.85 }); if (S.opts.meas) S.text([K[0] + (v[0] >= 0 ? 10 : -10) / sc, (K[1] + P.H[1]) / 2], S.num((v[1] > 0 ? 'up ' : 'down ') + nTxt(S, Math.abs(v[1]))), 'd', { size: 13, anchor: v[0] >= 0 ? 'start' : 'end' }); }
      }
      if (len * sc > 16) { var dd = M.unit(v); S.seg(P.T, M.sub(P.H, M.mul(dd, 10 / sc)), 'd', { w: 4.5 }); arrowHead(S, P.H, P.T, 'd', 18); }
      else S.circle(P.T, 0.3, 'd', { w: 3 });
      S.dot(P.T, 'd', 5);
      if (S.opts.labels || S.opts.meas) {
        var mid = M.mid(P.T, P.H), nn = len > 1e-6 ? [-v[1] / len, v[0] / len] : [0, 1]; if (nn[1] < 0) nn = M.mul(nn, -1);
        S.text(M.add(mid, M.mul(nn, 24 / sc)), (S.opts.labels ? 'v ' : '') + (S.opts.meas ? S.num('⟨' + nTxt(S, v[0]) + ', ' + nTxt(S, v[1]) + '⟩') : ''), 'd', { size: 16 });
      }
      names.forEach(function (k) { S.name(k, cen); coordAt(S, P[k]); });
      if (S.opts.img) img.forEach(function (p) { coordAt(S, p, 'c'); });
      var vt = '⟨' + nTxt(S, v[0]) + ', ' + nTxt(S, v[1]) + '⟩';
      return { alt: 'Triangle ABC slides along the vector ' + vt + ' to triangle A prime B prime C prime. A prime is at ' + ptTxt(S, img[0]) + ', B prime at ' + ptTxt(S, img[1]) + ', and C prime at ' + ptTxt(S, img[2]) + '.',
        say: 'Vector ' + nTxt(S, v[0]) + ', ' + nTxt(S, v[1]) + '. A prime is at ' + ptSay(S, img[0]) + '.' };
    },
    side: function (S) {
      var P = S.P, st = S.state, v = st.v, img = st.img, names = ['A', 'B', 'C'], h = '', len = Math.hypot(v[0], v[1]);
      var a = v[0], b = v[1];
      h += '<p class="big">Vector ' + S.num('⟨' + nHtml(S, a) + ', ' + nHtml(S, b) + '⟩') + '</p>';
      if (S.opts.rule) h += '<p class="big" style="font-size:20px">' + S.num('(x, y) → (x' + plusTxt(S, a) + ', y' + plusTxt(S, b) + ')') + '</p>';
      if (S.hidden()) h += '<p><b>Estimate first:</b> how far right or left, and how far up or down, does the arrow go? Where will A′ land? Then tap Reveal the Numbers.</p>';
      else {
        var w = [];
        w.push(Math.abs(a) < 1e-9 ? 'a = 0: no move left or right' : 'a = ' + nTxt(S, a) + ': move ' + nTxt(S, Math.abs(a)) + (a > 0 ? ' right' : ' left'));
        w.push(Math.abs(b) < 1e-9 ? 'b = 0: no move up or down' : 'b = ' + nTxt(S, b) + ': move ' + nTxt(S, Math.abs(b)) + (b > 0 ? ' up' : ' down'));
        h += '<p>' + w.join('. ') + '.' + (len < 1e-9 ? ' This is the <b>zero vector</b>: nothing moves.' : '') + '</p>';
      }
      h += '<table><tr><th>Point</th><th>Before</th><th>Add ⟨a, b⟩</th><th>Image</th></tr>';
      names.forEach(function (k, i) { var p = P[k]; h += '<tr><td>' + k + ' → ' + k + '′</td><td>' + S.num(ptHtml(S, p)) + '</td><td>' + S.num('(' + nTxt(S, p[0]) + plusTxt(S, a) + ', ' + nTxt(S, p[1]) + plusTxt(S, b) + ')') + '</td><td>' + S.num(ptHtml(S, img[i])) + '</td></tr>'; });
      h += '</table>' + offGrid(img, TV);
      if (len > 1e-9) h += '<p><b>Same distance, same direction:</b> AA′, BB′, and CC′ are all ' + S.num(lenTxt(S, len)) + ' units long, and they are all parallel to the arrow.</p>';
      h += '<p><b>Same size, same shape, same way facing:</b> AB = A′B′ = ' + S.num(lenTxt(S, M.d(P.A, P.B))) + '. A slide does not flip or turn the triangle, so A → B → C goes the same way around in both triangles.</p>';
      h += '<p class="mute">The arrow can sit anywhere. Drag its tail: the vector stays ' + S.num('⟨' + nTxt(S, a) + ', ' + nTxt(S, b) + '⟩') + ', so the slide stays the same.</p>';
      if (S.opts.formula) h += '<p class="rule">A <b>translation</b> moves every point the same distance in the same direction. Rule: (<i>x</i>, <i>y</i>) → (<i>x</i> + <i>a</i>, <i>y</i> + <i>b</i>), the same as the vector ⟨<i>a</i>, <i>b</i>⟩. To find the rule from a point and its image, subtract: <i>a</i> = new <i>x</i> − old <i>x</i> and <i>b</i> = new <i>y</i> − old <i>y</i>. A translation is a rigid motion.</p>';
      return h;
    },
    predict: { q: 'The rule is (x, y) → (x − 3, y + 2). Where does A(1, 1) land?', c: ['(−2, 3)', '(4, −1)', '(−3, 2)', '(−2, −1)'], a: 0,
      why: 'Subtract 3 from x and add 2 to y: (1 − 3, 1 + 2) = (−2, 3). That is 3 left and 2 up.' },
    challenges: [
      { text: 'Make the rule (<i>x</i>, <i>y</i>) → (<i>x</i> − 4, <i>y</i> + 2).', setup: function (S) { S.state.ghost = null; S.state.tgt = null; copyPts(S, T0); },
        check: function (S) { return same(S.state.v, [-4, 2]); }, hint: 'Drag the head of the arrow so it ends 4 left and 2 up from the tail.', why: 'The vector is ⟨−4, 2⟩. a = −4 means 4 left. b = 2 means 2 up.' },
      { text: 'Slide the triangle so A′ lands on the green target (−2, 3).', setup: function (S) { S.state.ghost = null; S.state.tgt = [-2, 3]; copyPts(S, T0); },
        check: function (S) { return same(S.state.img[0], [-2, 3]); }, hint: 'Subtract: a = −2 − (A’s x) and b = 3 − (A’s y).', why: 'From A(−6, 1): a = −2 − (−6) = 4 and b = 3 − 1 = 2. The vector is ⟨4, 2⟩ and the rule is (x, y) → (x + 4, y + 2).' },
      { text: 'Undo it! Triangle ABC was slid with the vector ⟨5, −2⟩ to get here. Make a vector that slides it back onto the green outline.',
        setup: function (S) { S.state.tgt = null; S.state.ghost = [[-6, 1], [-3, 1], [-5, 4]]; copyPts(S, { A: [-1, -1], B: [2, -1], C: [0, 2], T: [3, 2], H: [6, 2] }); },
        check: function (S) { var g = S.state.ghost; return !!g && S.state.img.every(function (p, i) { return same(p, g[i]); }); }, hint: 'To undo a slide, go the same distance the opposite way: change both signs.', why: '⟨−5, 2⟩ undoes ⟨5, −2⟩. The rule (x, y) → (x − 5, y + 2) undoes (x, y) → (x + 5, y − 2).' },
      { text: 'Slide the triangle so B′ lands on the origin (0, 0).', setup: function (S) { S.state.ghost = null; S.state.tgt = [0, 0]; copyPts(S, T0); },
        check: function (S) { return same(S.state.img[1], [0, 0]); }, hint: 'Subtract: a = 0 − (B’s x) and b = 0 − (B’s y).', why: 'For B(−3, 1), a = 0 − (−3) = 3 and b = 0 − 1 = −1, so the vector is ⟨3, −1⟩. The vector is just B’s numbers with the signs changed.' },
      { text: 'Make a translation that does not move the triangle at all.', setup: function (S) { S.state.ghost = null; S.state.tgt = null; copyPts(S, T0); },
        check: function (S) { return same(S.state.v, [0, 0]); }, hint: 'Drag the head of the arrow right on top of its tail.', why: 'The zero vector ⟨0, 0⟩ gives (x, y) → (x, y). Every point is its own image.' },
      { text: 'Make a vector that is exactly 5 units long, but not straight across and not straight up and down.', setup: function (S) { S.state.ghost = null; S.state.tgt = null; copyPts(S, T0); },
        check: function (S) { var v = S.state.v; return Math.abs(Math.hypot(v[0], v[1]) - 5) < 1e-6 && Math.abs(v[0]) > 1e-9 && Math.abs(v[1]) > 1e-9; }, hint: 'Think of a right triangle: 3 across and 4 up makes a long side of 5.', why: '√(3² + 4²) = √25 = 5. ⟨3, 4⟩, ⟨−4, 3⟩, and ⟨3, −4⟩ all work.' }
    ]
  });

  /* =====================================================================
     3. Spin Around a Point (Unit 4, lesson 4.3)
     Triangle ABC, center O (anywhere), dial knob R on a circle around O. th = degrees, counterclockwise positive.
     ===================================================================== */
  var RV = [-8, 8, -6, 6], DR = 1.5, curR = null;
  var R0 = { A: [2, 1], B: [5, 1], C: [5, 3], O: [0, 0], R: [0, 1.5] };
  /* rotate p about c by th degrees (counterclockwise); quarter turns are exact */
  function rot(p, c, th) {
    var t = wrap360(th), dx = p[0] - c[0], dy = p[1] - c[1];
    if (Math.abs(t) < 1e-9) return p.slice();
    if (Math.abs(t - 90) < 1e-9) return [c[0] - dy, c[1] + dx];
    if (Math.abs(t - 180) < 1e-9) return [c[0] - dx, c[1] - dy];
    if (Math.abs(t - 270) < 1e-9) return [c[0] + dy, c[1] - dx];
    var r = M.rad(th), co = Math.cos(r), si = Math.sin(r);
    return [c[0] + dx * co - dy * si, c[1] + dx * si + dy * co];
  }
  function dialPos(S) { return M.polar(S.P.O, DR, S.state.th); }
  function setTh(S, v) { if (v > 360) v -= 360; if (v < -360) v += 360; S.state.th = v; var p = dialPos(S); S.P.R[0] = p[0]; S.P.R[1] = p[1]; }
  function roMove(S, n, q, snap) {
    var P = S.P;
    if (n === 'R') {
      if (M.d(q, P.O) < 0.2) return P.R.slice();
      var a = M.deg(M.dir(P.O, q)), th = S.state.th, d = ((a - th) % 360 + 540) % 360 - 180, nt = th + d;
      if (snap) nt = Math.round(nt);
      if (S.opts.quarter) { var m9 = Math.round(nt / 90) * 90; if (Math.abs(nt - m9) <= 8) nt = m9; }
      S.state.th = clamp(nt, -360, 360); return dialPos(S);
    }
    var r = gridMove(q, snap, RV);
    if (n === 'O') { var p = M.polar(r, DR, S.state.th); P.R[0] = p[0]; P.R[1] = p[1]; return r; }
    return triMove(S, n, r);
  }
  function turnWords(th) {
    var a = Math.abs(th);
    if (a < 1e-9) return 'no turn (0°)';
    return th > 0 ? minus(dec(a, 1)) + '° counterclockwise' : minus(dec(a, 1)) + '° clockwise (−' + dec(a, 1) + '°)';
  }
  var ROT_RULES = { 90: ['(x, y) → (−y, x)', 'Swap the numbers, then change the sign of the new first number.'], 180: ['(x, y) → (−x, −y)', 'Do not swap. Change both signs.'],
    270: ['(x, y) → (y, −x)', 'Swap the numbers, then change the sign of the new second number. (Same as 90° clockwise.)'], 0: ['(x, y) → (x, y)', 'A full turn (or no turn) puts every point back where it started.'] };
  function roSet(S, pts, th, tgt) { S.state.tgt = tgt || null; copyPts(S, pts); setTh(S, th); }
  GEO.labs.rotate = GEO.sim.make({
    id: 'rotate', u: 4, lesson: '4.3', name: 'Spin Around a Point', round: 1, defaults: { coords: true },
    blurb: 'Drag the center of rotation anywhere, on or off the triangle, and turn the dial. Arcs show that every point stays the same distance from the center.',
    view: RV, show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'img', label: 'Image', on: true, tip: 'Show the turned triangle A′B′C′' },
      { k: 'paths', label: 'Distance arcs', on: true, tip: 'Dotted arcs and segments from the center to each corner and its image' },
      { k: 'quarter', label: 'Stick to 90°, 180°, 270°', on: true, tip: 'The dial clicks into quarter turns when it gets close' },
      { k: 'rule', label: 'Show the rule', on: true, tip: 'The coordinate rule when the center is the origin' }],
    points: R0,
    handles: function () { return ['A', 'B', 'C', 'O', 'R']; },
    handleName: function (n) {
      var S = curR; if (!S) return n;
      if (n === 'R') return 'Turn dial, ' + turnWords(S.state.th) + '. Arrow keys turn it 1 degree, Shift for 15.';
      var p = S.P[n]; return (n === 'O' ? 'Center of rotation' : 'Corner ' + n) + ' at ' + ptTxt(S, p);
    },
    init: function (S, rand) {
      S.state.tgt = null;
      if (rand) { var c = [[0, 0], [0, 0], [rnd(-2, 2), rnd(-2, 2)]][rnd(0, 2)]; S.P.O[0] = c[0]; S.P.O[1] = c[1]; setTh(S, [90, 180, 270, -90, 45, 120][rnd(0, 5)]); }
      else setTh(S, 90);
    },
    random: function () {
      var tri, ok; do { tri = [[rnd(1, 5), rnd(0, 4)], [rnd(1, 5), rnd(0, 4)], [rnd(1, 5), rnd(0, 4)]]; ok = Math.abs(M.area(tri)) >= 2.5; } while (!ok);
      return { A: tri[0], B: tri[1], C: tri[2], O: [0, 0], R: [DR, 0] };
    },
    move: roMove,
    keyMove: function (S, n, d, sh) {
      if (n === 'R') { var dir = (d[0] || d[1]) > 0 ? 1 : -1, st = sh ? 15 : 1; var nt = clamp(S.state.th + dir * st, -360, 360); if (S.opts.snap) nt = Math.round(nt); S.state.th = nt; return dialPos(S); }
      return roMove(S, n, M.add(S.P[n], d), S.opts.snap);
    },
    draw: function (S) {
      curR = S;
      var P = S.P, st = S.state, sc = S.sc(), names = ['A', 'B', 'C'], O = P.O, th = st.th;
      var dp = dialPos(S); P.R[0] = dp[0]; P.R[1] = dp[1];
      var img = names.map(function (k) { return rot(P[k], O, th); });
      st.img = img; st.atO = same(O, [0, 0]); st.t = wrap360(th);
      var cen = cen3(P.A, P.B, P.C), icen = cen3(img[0], img[1], img[2]);
      axes(S, RV);
      if (st.tgt) target(S, st.tgt, '(' + minus(st.tgt[0]) + ', ' + minus(st.tgt[1]) + ')');
      /* distance arcs */
      if (S.opts.paths && Math.abs(th) > 1e-9) names.forEach(function (k, i) {
        var r = M.d(O, P[k]); if (r < 1e-6) return;
        S.seg(O, P[k], 'mute', { w: 1.5, dash: '3 5' }); S.seg(O, img[i], 'mute', { w: 1.5, dash: '3 5' });
        arcPath(S, O, r, M.deg(M.dir(O, P[k])), th, 'mute', { w: 2, dash: '2 6' });
        if (r * sc > 70) { S.ticks(O, P[k], i + 1, 'mute'); S.ticks(O, img[i], i + 1, 'mute'); }
      });
      S.poly([P.A, P.B, P.C], 'a', { fill: 'a' });
      if (S.opts.img) {
        S.poly(img, 'c', { fill: 'c', dash: '9 6' });
        img.forEach(function (p, i) { S.dot(p, 'c', 4); if (S.opts.labels) labelAway(S, p, icen, names[i] + '′', 'c'); });
      }
      /* the dial: a ring around the center, a 0° mark pointing right, and the turn so far */
      S.circle(O, DR, 'd', { w: 1.5, dash: '3 6' });
      S.seg(O, M.add(O, [DR + 0.5, 0]), 'd', { w: 1.5, op: 0.7 });
      if (Math.abs(th) > 1e-9) {
        var pts = arcPath(S, O, DR * 0.55, 0, th, 'd', { w: 3.5 });
        if (Math.abs(th) * DR * 0.55 * sc / 57.3 > 14) arrowHead(S, pts[pts.length - 1], pts[pts.length - 2], 'd', 12);
      }
      S.seg(O, P.R, 'd', { w: 3 });
      S.circle(P.R, 0.42, 'd', { w: 3, fill: 'd', fop: 0.25 });
      if (S.opts.meas) S.text(M.polar(O, DR + 0.95, th), S.num(minus(dec(th, 1)) + '°'), 'd', { size: 16 });
      S.dot(O, 'd', 6);
      if (S.opts.labels || S.opts.coords) S.text(M.polar(O, 0.85, th + 180), (S.opts.labels ? 'center' : '') + (S.opts.coords && !st.atO && sc >= 26 ? ' ' + S.num(ptTxt(S, O)) : ''), 'd', { size: 13 });
      names.forEach(function (k) { S.name(k, cen); coordAt(S, P[k]); });
      if (S.opts.img) img.forEach(function (p) { coordAt(S, p, 'c'); });
      return { alt: 'Triangle ABC turns ' + turnWords(th) + ' about the center at ' + ptTxt(S, O) + '. A prime is at ' + ptTxt(S, img[0]) + ', B prime at ' + ptTxt(S, img[1]) + ', and C prime at ' + ptTxt(S, img[2]) + '.',
        say: turnWords(th).replace(/\(.*\)/, '') + ' about ' + (st.atO ? 'the origin' : ptSay(S, O)) + '. A prime is at ' + ptSay(S, img[0]) + '.' };
    },
    action: function (S, a) {
      var m = /^ro([+-]?)(\d+)$/.exec(a);
      if (m) { var n = +m[2]; if (m[1] === '+') setTh(S, S.state.th + n); else if (m[1] === '-') setTh(S, S.state.th - n); else setTh(S, n); return true; }
      if (a === 'roO') { S.P.O[0] = 0; S.P.O[1] = 0; setTh(S, S.state.th); return true; }
      return false;
    },
    side: function (S) {
      var P = S.P, st = S.state, img = st.img, names = ['A', 'B', 'C'], h = '', th = st.th, t = st.t, O = P.O, quarter = Math.abs(t % 90) < 1e-9 || Math.abs(t % 90 - 90) < 1e-9;
      h += '<p class="big" style="color:' + S.C.d + '">' + S.num(turnWords(th)) + '</p>';
      if (!S.hidden()) {
        if (th < 0 && t > 1e-9) h += '<p>Clockwise turns are negative. ' + dec(-th, 1) + '° clockwise is the same as <b>' + dec(t, 1) + '° counterclockwise</b>.</p>';
        else if (th > 180 && th < 360) h += '<p>This is the same as <b>' + dec(360 - th, 1) + '° clockwise</b>.</p>';
      }
      h += chips([btn('ro-90', '↻ −90°', null, 'Turn 90 degrees clockwise'), btn('ro-15', '↻ −15°', null, 'Turn 15 degrees clockwise'), btn('ro+15', '↺ +15°', null, 'Turn 15 degrees counterclockwise'), btn('ro+90', '↺ +90°', null, 'Turn 90 degrees counterclockwise')]);
      h += chips([btn('ro90', '90°', null, 'Set the turn to 90 degrees'), btn('ro180', '180°', null, 'Set the turn to 180 degrees'), btn('ro270', '270°', null, 'Set the turn to 270 degrees'), btn('roO', 'Center to (0, 0)')]);
      h += '<p>Center of rotation: <b>' + (st.atO ? 'the origin (0, 0)' : S.num(ptHtml(S, O))) + '</b>' + (names.some(function (k) { return same(P[k], O); }) ? ', on a corner of the triangle. That corner does not move.' : '') + '</p>';
      h += '<table><tr><th>Point</th><th>Before</th><th>Image</th></tr>';
      names.forEach(function (k, i) { h += '<tr><td>' + k + ' → ' + k + '′</td><td>' + S.num(ptHtml(S, P[k])) + '</td><td>' + S.num(ptHtml(S, img[i])) + '</td></tr>'; });
      h += '</table>' + offGrid(img, RV);
      if (S.opts.rule) {
        if (st.atO && quarter) { var rr = ROT_RULES[Math.round(t) % 360]; h += '<p class="big" style="font-size:20px">' + S.num(rr[0]) + '</p><p>' + rr[1] + '</p>'; }
        else if (st.atO) h += '<p><b>No simple rule</b> for a ' + dec(t, 1) + '° turn. The class rules are for 90°, 180°, and 270°. Use the picture: each point turns along its arc.</p>';
        else if (quarter) h += '<p><b>The center is not the origin</b>, so the class rules do not work directly. Trick: slide everything so the center is at (0, 0), use the rule, then slide back. Or tap “Center to (0, 0)”.</p>';
      }
      var dA = M.d(O, P.A);
      h += '<p><b>Same distance:</b> A is ' + S.num(lenTxt(S, dA)) + ' from the center, and so is A′. Each point moves along a circle around the center (the dotted arcs).</p>';
      h += '<p><b>Same size, shape, and way around:</b> a rotation is a rigid motion. It does not flip the triangle, so A → B → C goes the same way around in both.</p>';
      if (S.opts.formula) h += '<p class="rule">A <b>rotation</b> turns a figure around a fixed point, the <b>center of rotation</b>. <b>Counterclockwise</b> is positive; clockwise is negative. About the origin: 90°: (<i>x</i>, <i>y</i>) → (−<i>y</i>, <i>x</i>). 180°: (<i>x</i>, <i>y</i>) → (−<i>x</i>, −<i>y</i>). 270°: (<i>x</i>, <i>y</i>) → (<i>y</i>, −<i>x</i>).</p>';
      return h;
    },
    predict: { q: 'Rotate the point (3, 1) 90° counterclockwise about the origin. Where does it land?', c: ['(−1, 3)', '(1, −3)', '(−3, −1)', '(1, 3)'], a: 0,
      why: 'The 90° rule is (x, y) → (−y, x). Swap to get (1, 3), then change the sign of the new first number: (−1, 3). The point moved from quadrant I to quadrant II.' },
    challenges: [
      { text: 'Rotate the triangle 90° counterclockwise about the origin.', setup: function (S) { roSet(S, { A: [2, 1], B: [5, 1], C: [5, 3], O: [3, -3] }, 0); },
        check: function (S) { return S.state.atO && Math.abs(S.state.t - 90) < 1e-9; }, hint: 'Drag the center to (0, 0). Then turn the dial a quarter turn to the left, or tap ↺ +90°.', why: '(x, y) → (−y, x). A(2, 1) → (−1, 2), B(5, 1) → (−1, 5), and C(5, 3) → (−3, 5).' },
      { text: 'Rotate the triangle 90° <b>clockwise</b> about the origin.', setup: function (S) { roSet(S, { A: [2, 1], B: [5, 1], C: [5, 3], O: [0, 0] }, 0); },
        check: function (S) { return S.state.atO && Math.abs(S.state.t - 270) < 1e-9; }, hint: 'Clockwise is the way a clock’s hands go: turn the dial to the right (down).', why: '90° clockwise is −90°, the same as 270° counterclockwise: (x, y) → (y, −x). A(2, 1) → (1, −2).' },
      { text: 'Turn about the origin until C′ lands on the green target (4, −1). What angle did you use?', setup: function (S) { roSet(S, { A: [1, 1], B: [3, 1], C: [1, 4], O: [0, 0] }, 0, [4, -1]); },
        check: function (S) { return same(S.state.img[2], [4, -1], 0.05); }, hint: 'C is in quadrant I and the target is in quadrant IV. Which quarter turn goes from I to IV?', why: 'C(1, 4) → (4, −1) is the rule (x, y) → (y, −x). That is 270° counterclockwise, the same as 90° clockwise (−90°).' },
      { text: 'Put the center right ON corner B, then turn 180°. Which point does not move?', setup: function (S) { roSet(S, { A: [2, 1], B: [5, 1], C: [5, 3], O: [-3, -2] }, 0); },
        check: function (S) { return same(S.P.O, S.P.B) && Math.abs(S.state.t - 180) < 1e-9; }, hint: 'Drag the center onto B. Then tap 180°.', why: 'The center of rotation is the only point that stays put. B′ = B, and the rest of the triangle swings around it.' },
      { text: 'The turn is 180°. Find the center that sends A to the green target (5, 0).', setup: function (S) { roSet(S, { A: [1, 2], B: [-2, 2], C: [1, 4], O: [-4, -3] }, 180, [5, 0]); },
        check: function (S) { return same(S.state.img[0], [5, 0], 0.05) && Math.abs(S.state.t - 180) < 1e-9; }, hint: 'For a 180° turn, the center is exactly halfway between A and A′. Find the midpoint of (1, 2) and (5, 0).', why: 'The midpoint is ((1 + 5) ÷ 2, (2 + 0) ÷ 2) = (3, 1). A 180° turn about (3, 1) sends A(1, 2) to (5, 0).' },
      { text: 'The turn is 90° counterclockwise. Find the center that sends A to the green target (−3, 2).', setup: function (S) { roSet(S, { A: [1, 2], B: [4, 2], C: [1, 4], O: [4, -3] }, 90, [-3, 2]); },
        check: function (S) { return same(S.state.img[0], [-3, 2], 0.05) && Math.abs(S.state.t - 90) < 1e-9; }, hint: 'The center is the same distance from A and from A′, so it is on the perpendicular bisector of AA′. Here that is the line x = −1. Try points on it.', why: 'The center is (−1, 0). From the center, A is 2 right and 2 up. A 90° counterclockwise turn changes that to 2 left and 2 up, which lands on (−3, 2).' }
    ]
  });

  /* =====================================================================
     4. Dilation Lab (Unit 4, lesson 4.5)
     Triangle ABC, center O, scale-factor slider K in a strip under the grid.
     ===================================================================== */
  var DV = [-8, 8, -8.7, 6], DBOX = [-8, 8, -6, 6], TX0 = -6.5, TX1 = 6.5, TY = -7.45, curD = null;
  var KPOS = [[1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [1, 1], [3, 2], [2, 1], [5, 2], [3, 1]];
  var D0 = { A: [-4, -3], B: [-1, -3], C: [-4, 0], O: [-6, -4], K: [0, TY] };
  function klist(S) { var p = KPOS.map(function (a) { return Q(a[0], a[1]); }); return S.opts.neg ? p.slice().reverse().map(qneg).concat(p) : p; }
  function kIndex(S, v) {
    var vs = klist(S).map(qv), n = vs.length;
    if (v <= vs[0]) return 0;
    for (var i = 0; i < n - 1; i++) if (v <= vs[i + 1] + 1e-12) { if (vs[i] < 0 && vs[i + 1] > 0) return v < 0 ? i : i + 1; return i + (v - vs[i]) / (vs[i + 1] - vs[i]); }
    return n - 1;
  }
  function kX(S, v) { return TX0 + (TX1 - TX0) * kIndex(S, v) / (klist(S).length - 1); }
  function setK(S, q) { S.state.kq = q; S.state.kv = qv(q); }
  function setKv(S, v) { v = Math.round(v * 100) / 100; S.state.kv = v; S.state.kq = toFrac(v, 4); }
  function kTxt(S) { return S.state.kq ? fracTxt(S.state.kq) : dec(S.state.kv); }
  function kHtml(S) { return S.state.kq ? fracHtml(S.state.kq) : dec(S.state.kv); }
  function inside(p, a, b, c) { var d1 = M.area([p, a, b]), d2 = M.area([p, b, c]), d3 = M.area([p, c, a]); return (d1 > 1e-9 && d2 > 1e-9 && d3 > 1e-9) || (d1 < -1e-9 && d2 < -1e-9 && d3 < -1e-9); }
  function kind(k) {
    var a = Math.abs(k);
    var w = Math.abs(a - 1) < 1e-9 ? 'Same size' : a > 1 ? 'Enlargement' : 'Reduction';
    return { w: w, why: Math.abs(a - 1) < 1e-9 ? (k > 0 ? 'k = 1, so every point stays where it is. The image is congruent.' : 'k = −1 keeps the size but sends every point to the other side of the center. That is the same as a 180° turn.') : a > 1 ? (k > 0 ? 'k is greater than 1, so the image is bigger.' : 'The size of k is greater than 1, so the image is bigger.') : (k > 0 ? 'k is between 0 and 1, so the image is smaller.' : 'The size of k is between 0 and 1, so the image is smaller.') };
  }
  function dlMove(S, n, q, snap) {
    var P = S.P;
    if (n === 'K') {
      var L = klist(S), vs = L.map(qv), N = L.length, t = clamp((q[0] - TX0) / (TX1 - TX0) * (N - 1), 0, N - 1);
      if (snap) setK(S, L[Math.round(t)]);
      else { var i = Math.min(N - 2, Math.floor(t)), f = t - i, v = vs[i] + f * (vs[i + 1] - vs[i]); if (vs[i] < 0 && vs[i + 1] > 0) v = f < 0.5 ? vs[i] : vs[i + 1]; setKv(S, v); }
      return [kX(S, S.state.kv), TY];
    }
    var r = gridMove(q, snap, DBOX);
    if (n === 'O') return r;
    return triMove(S, n, r);
  }
  function dlSet(S, pts, k, ghost, tgt) { var st = S.state; st.ghost = ghost || null; st.tgt = tgt || null; st.help = false; st.helpBtn = false; copyPts(S, pts); setK(S, k); }
  GEO.labs.dilate = GEO.sim.make({
    id: 'dilate', u: 4, lesson: '4.5', name: 'Dilation Lab', round: 1, defaults: { coords: true },
    blurb: 'Drag the center and slide the scale factor k. Rays from the center show where each corner goes. Lengths multiply by k, and angles stay the same.',
    view: DV, show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'img', label: 'Image', on: true, tip: 'Show the dilated triangle A′B′C′' },
      { k: 'rays', label: 'Rays from the center', on: true, tip: 'Dashed rays from the center through each corner' },
      { k: 'angles', label: 'Angle sizes', on: true, tip: 'Mark angle A and angle A′' },
      { k: 'rule', label: 'Show the rule', on: true, tip: 'The coordinate rule (x, y) → (kx, ky) when the center is the origin' },
      { k: 'neg', label: 'Negative scale factors', on: false, tip: 'Let k go below 0 (beyond this lesson)' }],
    points: D0,
    handles: function () { return ['A', 'B', 'C', 'O', 'K']; },
    handleName: function (n) {
      var S = curD; if (!S) return n;
      if (n === 'K') return 'Scale factor slider, k = ' + kTxt(S) + '. Arrow keys step through the values.';
      var p = S.P[n]; return (n === 'O' ? 'Center of dilation' : 'Corner ' + n) + ' at ' + ptTxt(S, p);
    },
    init: function (S, rand) {
      var st = S.state; st.ghost = null; st.tgt = null; st.help = false; st.helpBtn = false;
      if (rand) setK(S, [Q(2), Q(1, 2), Q(3), Q(3, 2), Q(1, 3)][rnd(0, 4)]); else setK(S, Q(2));
    },
    random: function () {
      var tri, ok; do { tri = [[rnd(-3, 3), rnd(-2, 2)], [rnd(-3, 3), rnd(-2, 2)], [rnd(-3, 3), rnd(-2, 2)]]; ok = Math.abs(M.area(tri)) >= 2; } while (!ok);
      return { A: tri[0], B: tri[1], C: tri[2], O: [rnd(-1, 1), rnd(-1, 1)], K: [0, TY] };
    },
    move: dlMove,
    keyMove: function (S, n, d, sh) {
      if (n === 'K') {
        var L = klist(S), idx = kIndex(S, S.state.kv), dir = (d[0] || d[1]) > 0 ? 1 : -1, nx = dir > 0 ? Math.floor(idx + 1e-9) + 1 : Math.ceil(idx - 1e-9) - 1;
        setK(S, L[clamp(nx, 0, L.length - 1)]); return [kX(S, S.state.kv), TY];
      }
      return dlMove(S, n, M.add(S.P[n], d), S.opts.snap);
    },
    draw: function (S) {
      curD = S;
      var P = S.P, st = S.state, sc = S.sc(), names = ['A', 'B', 'C'], O = P.O;
      if (!S.opts.neg && st.kv < 0) { if (st.kq) setK(S, qabs(st.kq)); else setKv(S, -st.kv); }
      var k = st.kv;
      P.K[0] = kX(S, k); P.K[1] = TY;
      var img = names.map(function (n) { return M.add(O, M.mul(M.sub(P[n], O), k)); });
      st.img = img; st.atO = same(O, [0, 0]);
      var cen = cen3(P.A, P.B, P.C), icen = cen3(img[0], img[1], img[2]);
      axes(S, DV, DBOX[2]);
      if (st.ghost) S.poly(st.ghost, 'f', { dash: '8 6', w: 3 });
      if (st.tgt) target(S, st.tgt, '(' + minus(st.tgt[0]) + ', ' + minus(st.tgt[1]) + ')');
      if (st.help && st.ghost) names.forEach(function (n, i) { if (M.d(P[n], st.ghost[i]) > 1e-6) S.line(st.ghost[i], P[n], 'f', { w: 1.5, dash: '2 5', op: 0.8 }); });
      if (S.opts.rays) names.forEach(function (n, i) {
        if (M.d(O, P[n]) < 1e-6) return;
        if (k < 0) S.line(O, P[n], 'mute', { w: 1.5, dash: '4 6' }); else S.ray(O, P[n], 'mute', { w: 1.5, dash: '4 6' });
      });
      S.poly([P.A, P.B, P.C], 'a', { fill: 'a' });
      if (S.opts.img) {
        S.poly(img, 'c', { fill: 'c', dash: '9 6' });
        img.forEach(function (p, i) { S.dot(p, 'c', 4); if (S.opts.labels) labelAway(S, p, icen, names[i] + '′', 'c'); });
      }
      if (S.opts.angles) {
        S.arc(P.B, P.A, P.C, 'b', S.num(angTxt(S, M.ang(P.B, P.A, P.C))), { r: 22, lr: 20 });
        if (S.opts.img && M.d(img[0], img[1]) * sc > 30) S.arc(img[1], img[0], img[2], 'b', S.num(angTxt(S, M.ang(img[1], img[0], img[2]))), { r: 22, lr: 20 });
      }
      if (S.opts.meas) { S.seglen(P.A, P.B, S.num((isNice(M.d(P.A, P.B)) ? '' : '≈ ') + nTxt(S, M.d(P.A, P.B))), 'a', P.C); if (S.opts.img) S.seglen(img[0], img[1], S.num((isNice(M.d(img[0], img[1])) ? '' : '≈ ') + nTxt(S, M.d(img[0], img[1]))), 'c', img[2]); }
      S.dot(O, 'd', 6);
      if (S.opts.labels || S.opts.coords) S.text(O, (S.opts.labels ? 'center' : '') + (S.opts.coords && !st.atO && sc >= 26 ? ' ' + S.num(ptTxt(S, O)) : ''), 'd', { size: 13, dy: 20, anchor: O[0] < DV[0] + 2.5 ? 'start' : O[0] > DV[1] - 2.5 ? 'end' : 'middle', dx: O[0] < DV[0] + 2.5 ? -8 : O[0] > DV[1] - 2.5 ? 8 : 0 });
      names.forEach(function (n) { S.name(n, cen); coordAt(S, P[n]); });
      if (S.opts.img) img.forEach(function (p) { coordAt(S, p, 'c'); });
      /* the control strip under the grid: the scale-factor slider */
      var top = S.px([DV[0], DBOX[2] - 0.1]), W = (DV[1] - DV[0]) * sc, bg = S.C.ink === '#ffffff' ? '#000' : '#141631';
      S.raw('<rect x="0" y="' + top[1].toFixed(1) + '" width="' + W.toFixed(1) + '" height="' + (2.8 * sc).toFixed(1) + '" fill="' + bg + '"/>');
      S.seg([DV[0], DBOX[2] - 0.1], [DV[1], DBOX[2] - 0.1], 'grid', { w: 2 });
      S.seg([TX0, TY], [TX1, TY], 'mute', { w: 4 });
      var L = klist(S), N = L.length;
      L.forEach(function (q, i) {
        var x = TX0 + (TX1 - TX0) * i / (N - 1), v = qv(q), big = qx(q) && q.d === 1, show = N <= 10 || big || Math.abs(Math.abs(v) - 0.5) < 1e-9;
        S.seg([x, TY - 0.22], [x, TY + 0.22], 'mute', { w: big ? 2.5 : 1.5 });
        if (show && !S.hidden()) S.text([x, TY], fracTxt(q), Math.abs(v - 1) < 1e-9 ? 'ink' : 'mute', { size: 12, bold: Math.abs(v - 1) < 1e-9, dy: 22 });
      });
      if (!S.opts.neg) S.text([TX0 - 0.35, TY], 'k', 'mute', { size: 15, anchor: 'end' });
      S.text([P.K[0], TY], S.num('k = ' + kTxt(S)), 'b', { size: 15, dy: -24 });
      var kd = kind(k);
      return { alt: 'Triangle ABC is dilated by scale factor ' + kTxt(S) + ' from the center ' + ptTxt(S, O) + '. ' + kd.w + '. A prime is at ' + ptTxt(S, img[0]) + ', B prime at ' + ptTxt(S, img[1]) + ', and C prime at ' + ptTxt(S, img[2]) + '.',
        say: 'k = ' + kTxt(S).replace('/', ' over ').replace('−', 'minus ') + '. ' + kd.w + '. A prime is at ' + ptSay(S, img[0]) + '.' };
    },
    action: function (S, a) {
      if (a.indexOf('dk:') === 0) { var p = a.slice(3).split('/'); setK(S, Q(+p[0], +(p[1] || 1))); return true; }
      if (a === 'dk+' || a === 'dk-') { var L = klist(S), idx = kIndex(S, S.state.kv), nx = a === 'dk+' ? Math.floor(idx + 1e-9) + 1 : Math.ceil(idx - 1e-9) - 1; setK(S, L[clamp(nx, 0, L.length - 1)]); return true; }
      if (a === 'dO') { S.P.O[0] = 0; S.P.O[1] = 0; return true; }
      if (a === 'dhelp') { S.state.help = !S.state.help; return true; }
      return false;
    },
    side: function (S) {
      var P = S.P, st = S.state, img = st.img, names = ['A', 'B', 'C'], k = st.kv, kd = kind(k), h = '';
      h += '<p class="big"><i>k</i> = ' + S.num(kHtml(S)) + (S.hidden() ? '' : ' · ' + kd.w) + '</p>';
      if (!S.hidden()) h += '<p>' + kd.why + '</p>';
      var vals = ['1/3', '1/2', '2/3', '1', '3/2', '2', '3'];
      if (S.opts.neg) vals = vals.concat(['-1/2', '-1', '-2']);
      h += '<div class="chips" role="group" aria-label="Pick a scale factor" style="margin:6px 0">' + btn('dk-', '◀ Smaller', null, 'Smaller scale factor') + vals.map(function (s) { var q = s.split('/'), on = st.kq && st.kq.n === +q[0] && st.kq.d === +(q[1] || 1); return btn('dk:' + s, minus(s), on, 'k = ' + minus(s)); }).join('') + btn('dk+', 'Bigger ▶', null, 'Bigger scale factor') + '</div>';
      h += '<p>Center: <b>' + (st.atO ? 'the origin (0, 0)' : S.num(ptHtml(S, P.O))) + '</b> ' + (st.atO ? '' : btn('dO', 'Center to (0, 0)')) + '</p>';
      if (st.ghost && st.helpBtn) h += btn('dhelp', st.help ? 'Hide the help lines' : 'Show help lines', st.help);
      /* lengths */
      var sides = [['A', 'B', 0, 1], ['B', 'C', 1, 2], ['C', 'A', 2, 0]];
      h += '<table><tr><th>Side</th><th>Original</th><th>Image</th><th>Image ÷ Original</th></tr>';
      sides.forEach(function (s) {
        var o = M.d(P[s[0]], P[s[1]]), i = M.d(img[s[2]], img[s[3]]), r = i / o;
        h += '<tr><td>' + s[0] + s[1] + '</td><td>' + S.num((approx(S, o) ? '≈ ' : '') + nHtml(S, o)) + '</td><td>' + S.num((approx(S, i) ? '≈ ' : '') + nHtml(S, i)) + '</td><td>' + S.num(nHtml(S, r)) + '</td></tr>';
      });
      h += '</table>' + offGrid(img, DV, DBOX[2]);
      if (!S.hidden()) h += '<p>Every ratio is ' + nHtml(S, Math.abs(k)) + (k < 0 ? ', the size of <i>k</i> (lengths are never negative)' : ' = <i>k</i>') + '. <b>New over old</b> gives the scale factor.</p>';
      var aA = M.ang(P.B, P.A, P.C), aB = M.ang(P.A, P.B, P.C), aC = 180 - aA - aB;
      h += '<p><b>Angles stay the same:</b> ∠A = ∠A′ = ' + S.num(angTxt(S, aA)) + ', ∠B = ∠B′ = ' + S.num(angTxt(S, aB)) + ', ∠C = ∠C′ = ' + S.num(angTxt(S, aC)) + '. Same shape, different size: the triangles are <b>similar</b>' + (Math.abs(Math.abs(k) - 1) < 1e-9 ? ' (and congruent, since the size did not change)' : '') + '.</p>';
      if (S.opts.rule) {
        if (st.atO) { var kt = st.kq && st.kq.d !== 1 ? '(' + kTxt(S) + ')' : Math.abs(k - 1) < 1e-12 ? '' : Math.abs(k + 1) < 1e-12 ? '−' : kTxt(S); h += '<p class="big" style="font-size:20px">' + S.num('(x, y) → (' + kt + 'x, ' + kt + 'y)') + '</p><p>Multiply BOTH numbers by <i>k</i>. A' + S.num(ptHtml(S, P.A)) + ' → A′' + S.num(ptHtml(S, img[0])) + '.</p>'; }
        else {
          var d = M.sub(P.A, P.O), w = function (v, pos, neg) { return Math.abs(v) < 1e-9 ? '' : nTxt(S, Math.abs(v)) + ' ' + (v > 0 ? pos : neg); };
          var from = [w(d[0], 'right', 'left'), w(d[1], 'up', 'down')].filter(Boolean).join(' and '), to = [w(d[0] * k, 'right', 'left'), w(d[1] * k, 'up', 'down')].filter(Boolean).join(' and ');
          h += '<p><b>The center is not the origin</b>, so multiply the trip from the center. From the center, A is ' + S.num(from || 'right there') + '. Times ' + S.num(kTxt(S)) + ', A′ is ' + S.num(to || 'right there') + ' from the center.</p>';
        }
      }
      if (S.opts.formula) h += '<p class="rule">A <b>dilation</b> with a center and a scale factor <i>k</i> moves every point along the ray from the center, to <i>k</i> times as far from the center. If <i>k</i> > 1 it is an <b>enlargement</b>. If 0 < <i>k</i> < 1 it is a <b>reduction</b>. Lengths multiply by <i>k</i>; angles do not change. <i>k</i> = image length ÷ original length. A dilation is not a rigid motion.</p>';
      return h;
    },
    predict: { q: 'Triangle ABC is dilated by a scale factor of 2. What happens to its angles?', c: ['They double', 'They stay the same', 'They get cut in half', 'It depends on the center'], a: 1,
      why: 'A dilation changes the size but not the shape. Every side doubles, but every angle stays exactly the same, so the triangles are similar.' },
    challenges: [
      { text: 'Find the scale factor: make the image land on the green outline.', setup: function (S) { dlSet(S, { A: [2, 1], B: [4, 1], C: [2, 3], O: [0, 0] }, Q(1), [[3, 1.5], [6, 1.5], [3, 4.5]]); },
        check: function (S) { var g = S.state.ghost; return !!g && S.state.img.every(function (p, i) { return same(p, g[i], 0.02); }); }, hint: 'Compare one side: the green bottom side is 3 long and AB is 2 long. k = image ÷ original.', why: 'k = 3 ÷ 2 = 3/2 = 1.5. Every side of the image is 1.5 times as long, so it is an enlargement.' },
      { text: 'Make A′B′ exactly half as long as AB.', setup: function (S) { dlSet(S, { A: [1, 1], B: [3, 1], C: [1, 2], O: [0, 0] }, Q(2)); },
        check: function (S) { return S.state.kq && Math.abs(Math.abs(qv(S.state.kq)) - 0.5) < 1e-12; }, hint: 'Half as long means every length is multiplied by 1/2.', why: 'k = 1/2 is between 0 and 1, so the image is a reduction. Every length is cut in half, but every angle stays the same.' },
      { text: 'Find the center! The scale factor is 2. Drag the center so the image lands on the green outline.', setup: function (S) { dlSet(S, { A: [-2, -1], B: [0, -1], C: [-2, 1], O: [2, 2] }, Q(2), [[0, 1], [4, 1], [0, 5]]); S.state.helpBtn = true; },
        check: function (S) { var g = S.state.ghost; return !!g && S.state.img.every(function (p, i) { return same(p, g[i], 0.02); }); }, hint: 'Draw a line from each green corner back through its matching corner of ABC. All three lines meet at the center. (Tap Show help lines.)', why: 'The center is (−4, −3). From there, A is 2 right and 2 up. Times 2 is 4 right and 4 up, which lands on (0, 1).' },
      { text: 'Make an image that is the same size as the original.', setup: function (S) { dlSet(S, { A: [1, 1], B: [3, 1], C: [1, 2], O: [0, 0] }, Q(3)); },
        check: function (S) { return Math.abs(Math.abs(S.state.kv) - 1) < 1e-12; }, hint: 'Which number can you multiply by and get the same number back?', why: 'k = 1 sends every point to itself, so the image is congruent. (With negative factors on, k = −1 also keeps the size: it is the same as a 180° turn about the center.)' },
      { text: 'Put the center INSIDE the triangle, then make an enlargement with k = 2.', setup: function (S) { dlSet(S, { A: [-2, -2], B: [2, -2], C: [-2, 2], O: [4, 3] }, Q(1, 2)); },
        check: function (S) { return inside(S.P.O, S.P.A, S.P.B, S.P.C) && S.state.kq && qis(S.state.kq, 2, 1); }, hint: 'Try the center at (−1, −1). Then set k = 2.', why: 'With the center inside, the image grows out in every direction and surrounds the original.' },
      { text: 'Keep the center at the origin. Pick the scale factor that sends A(3, 3) to the green target (1, 1).', setup: function (S) { dlSet(S, { A: [3, 3], B: [6, 3], C: [6, -3], O: [0, 0] }, Q(1), null, [1, 1]); },
        check: function (S) { return S.state.atO && same(S.state.img[0], [1, 1], 0.02); }, hint: 'What do you multiply 3 by to get 1?', why: '(x, y) → ((1/3)x, (1/3)y), and 3 × 1/3 = 1. k = 1/3 is between 0 and 1, so it is a reduction.' }
    ]
  });
})();
