/* asl.cool/algebra1 (copied from algebra2 2026-12-12; adds sh: half-plane shading and nl iv: inequality intervals) — figure drawer (copied from geometry 2026-12-11; adds function graphs fn, plotted points pt, guide lines vx/hy, axis steps and labels).
   GEO.fig(spec) returns an SVG string for one labeled geometry figure. Coordinates are math-style (y goes UP).
   The spec format is documented in ASL port/geometry-materials/FORMAT.md. Plain ES5, no backticks. */
(function (root) {
  var GEO = root.GEO = root.GEO || {};
  var S = 40;                 // pixels per unit
  var COL = { a: '#4fd1c5', b: '#f5c537', c: '#f2668b', d: '#a685f2', e: '#4ab0f5', f: '#3ecf8e' };
  var INK = '#eef0fa', MUTE = '#a4aaca', GRID = '#2c3058', AXIS = '#7a809f';
  var ARC = ['#f5c537', '#4fd1c5', '#f2668b', '#a685f2', '#4ab0f5', '#3ecf8e'];

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function n2(v) { return Math.round(v * 10) / 10; }
  function arr(x) { return x == null ? [] : (Object.prototype.toString.call(x) === '[object Array]' ? x : [x]); }
  function norm(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1; return [v[0] / l, v[1] / l]; }

  /* split a name like "AB" or "A'B'" or "P1Q" into point names that exist in P */
  function names(str, P) {
    var out = [], s = String(str), i = 0;
    while (i < s.length) {
      var best = null;
      for (var k in P) if (s.substr(i, k.length) === k && (!best || k.length > best.length)) best = k;
      if (!best) throw new Error('figure: no point named "' + s.substr(i) + '" in "' + s + '"');
      out.push(best); i += best.length;
    }
    return out;
  }

  var FNC = {}, FIGN = 0;
  GEO.fnOf = function (e) {
    if (typeof e === 'function') return e;
    if (FNC[e]) return FNC[e];
    var body = 'var abs=Math.abs,sqrt=Math.sqrt,pow=Math.pow,cbrt=function(v){return v<0?-Math.pow(-v,1/3):Math.pow(v,1/3);},root=function(v,n){return (n%2&&v<0)?-Math.pow(-v,1/n):Math.pow(v,1/n);};return (' + e + ');';
    return (FNC[e] = new Function('x', body));
  };
  GEO.fig = function (spec) {
    if (!spec) return '';
    if (spec.nl) return numberLine(spec);
    var P = spec.P || {};
    var pts = {}, k;
    for (k in P) pts[k] = P[k];
    // view box (math units)
    var x0, x1, y0, y1;
    if (spec.grid) {
      x0 = spec.grid[0]; x1 = spec.grid[1]; y0 = spec.grid[2]; y1 = spec.grid[3];
      // a grid that starts at 0 gets a little room so dots on the axis are not cut in half
      if (x0 === 0) x0 = -(x1 - x0) * 0.04; if (y0 === 0) y0 = -(y1 - y0) * 0.08;
    }
    else {
      x0 = 1e9; x1 = -1e9; y0 = 1e9; y1 = -1e9;
      var grow = function (x, y) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
      for (k in pts) grow(pts[k][0], pts[k][1]);
      arr(spec.c).forEach(function (c) { var o = pts[c[0]], r = rad(c); grow(o[0] - r, o[1] - r); grow(o[0] + r, o[1] + r); });
      arr(spec.txt).forEach(function (t) { grow(t[0], t[1]); });
      var pad = spec.pad != null ? spec.pad : 1;
      x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
    }
    var sc = spec.scale ? S * spec.scale : S;
    var W = (x1 - x0) * sc, H = (y1 - y0) * sc;
    // keep figures a sensible size: grow tiny ones, shrink huge ones
    var big = Math.max(W, H);
    if (!spec.scale && big < 260) { sc *= 260 / big; W = (x1 - x0) * sc; H = (y1 - y0) * sc; }
    if (!spec.scale && big > 560) { sc *= 560 / big; W = (x1 - x0) * sc; H = (y1 - y0) * sc; }
    // very tall or very wide grids (a rocket's height 0–160 over 0–6 seconds) get their own y scale
    var scY = sc;
    if (spec.grid && !spec.scale) {
      var ratio = (y1 - y0) / (x1 - x0);
      if (ratio > 1.6 || ratio < 0.55) { sc = 440 / (x1 - x0); scY = 340 / (y1 - y0); W = 440; H = 340; }
    }
    function X(x) { return (x - x0) * sc; }
    function Y(y) { return (y1 - y) * scY; }
    function px(n) { var p = pts[n]; return [X(p[0]), Y(p[1])]; }
    function rad(c) { return typeof c[1] === 'number' ? c[1] : Math.sqrt(Math.pow(pts[c[1]][0] - pts[c[0]][0], 2) + Math.pow(pts[c[1]][1] - pts[c[0]][1], 2)); }

    var out = [], over = [], labels = [], fdefs = [];
    var nbr = {}; // for point label placement: px directions of things touching each point
    function touch(a, b) { (nbr[a] = nbr[a] || []).push(b); (nbr[b] = nbr[b] || []).push(a); }
    var cx = 0, cy = 0, cn = 0; for (k in pts) { var q = px(k); cx += q[0]; cy += q[1]; cn++; } if (cn) { cx /= cn; cy /= cn; } else { cx = W / 2; cy = H / 2; }

    // grid and axes. step: one number or [xstep, ystep] (grid lines AND axis numbers); ax: ['x label', 'y label']
    if (spec.grid) {
      var stp = spec.step, xs, ys;
      if (Object.prototype.toString.call(stp) === '[object Array]') { xs = stp[0]; ys = stp[1]; }
      else { xs = ys = stp || 0; }
      var xl = xs || 1, yl = ys || 1;                       // grid line spacing
      var xn = xs || ((x1 - x0) > 14 ? 2 : 1), yn = ys || ((y1 - y0) > 14 ? 2 : 1); // number spacing
      var gx, gy;
      for (gx = Math.ceil(x0 / xl) * xl; gx <= x1 + 1e-9; gx += xl) out.push('<line x1="' + n2(X(gx)) + '" y1="0" x2="' + n2(X(gx)) + '" y2="' + n2(H) + '" stroke="' + GRID + '" stroke-width="1"/>');
      for (gy = Math.ceil(y0 / yl) * yl; gy <= y1 + 1e-9; gy += yl) out.push('<line x1="0" y1="' + n2(Y(gy)) + '" x2="' + n2(W) + '" y2="' + n2(Y(gy)) + '" stroke="' + GRID + '" stroke-width="1"/>');
      if (x0 <= 0 && x1 >= 0) out.push('<line x1="' + n2(X(0)) + '" y1="2" x2="' + n2(X(0)) + '" y2="' + n2(H - 2) + '" stroke="' + AXIS + '" stroke-width="2" marker-start="url(#ga)" marker-end="url(#ga)"/>');
      if (y0 <= 0 && y1 >= 0) out.push('<line x1="2" y1="' + n2(Y(0)) + '" x2="' + n2(W - 2) + '" y2="' + n2(Y(0)) + '" stroke="' + AXIS + '" stroke-width="2" marker-start="url(#ga)" marker-end="url(#ga)"/>');
      if (spec.nums !== false) {
        var ay = (y0 <= 0 && y1 >= 0) ? Y(0) : H - 4, ax = (x0 <= 0 && x1 >= 0) ? X(0) : 4;
        var fmt = function (v) { v = Math.round(v * 100) / 100; return v < 0 ? '−' + (-v) : String(v); };
        for (gx = Math.ceil(x0 / xn) * xn; gx <= x1; gx += xn) if (Math.abs(gx) > 1e-9 && gx > x0 && gx < x1) out.push('<text x="' + n2(X(gx)) + '" y="' + n2(Math.min(ay + 15, H - 3)) + '" font-size="12" fill="' + MUTE + '" text-anchor="middle">' + fmt(gx) + '</text>');
        for (gy = Math.ceil(y0 / yn) * yn; gy <= y1; gy += yn) if (Math.abs(gy) > 1e-9 && gy > y0 && gy < y1) out.push('<text x="' + n2(ax > 30 ? ax - 6 : ax + 6) + '" y="' + n2(Y(gy) + 4) + '" font-size="12" fill="' + MUTE + '" text-anchor="' + (ax > 30 ? 'end' : 'start') + '">' + fmt(gy) + '</text>');
        if (x0 < 0 && y0 < 0) out.push('<text x="' + n2(X(0) - 6) + '" y="' + n2(Y(0) + 15) + '" font-size="12" fill="' + MUTE + '" text-anchor="end">0</text>');
      }
      var axl = spec.ax || ['x', 'y'];
      if (y0 <= 0 && y1 >= 0) out.push('<text x="' + n2(W - 6) + '" y="' + n2(Y(0) - 8) + '" font-size="14" font-style="italic" fill="' + MUTE + '" text-anchor="end">' + esc(axl[0]) + '</text>');
      if (x0 <= 0 && x1 >= 0) out.push('<text x="' + n2(X(0) + 8) + '" y="14" font-size="14" font-style="italic" fill="' + MUTE + '">' + esc(axl[1]) + '</text>');
      // dashed guide lines: vx: [[x, 'label'], ...] vertical; hy: [[y, 'label'], ...] horizontal
      arr(spec.vx).forEach(function (v) { v = arr(v); out.push('<line x1="' + n2(X(v[0])) + '" y1="0" x2="' + n2(X(v[0])) + '" y2="' + n2(H) + '" stroke="' + (COL[v[2]] || COL.b) + '" stroke-width="2" stroke-dasharray="7 5"/>'); if (v[1]) labels.push(txt(X(v[0]) + 6, 30, v[1], COL[v[2]] || COL.b, 14, 'start', true)); });
      arr(spec.hy).forEach(function (v) { v = arr(v); out.push('<line x1="0" y1="' + n2(Y(v[0])) + '" x2="' + n2(W) + '" y2="' + n2(Y(v[0])) + '" stroke="' + (COL[v[2]] || COL.b) + '" stroke-width="2" stroke-dasharray="7 5"/>'); if (v[1]) labels.push(txt(W - 8, Y(v[0]) - 6, v[1], COL[v[2]] || COL.b, 14, 'end', true)); });
    }

    // polygons (filled shapes)
    arr(spec.poly).forEach(function (p) {
      p = arr(p); var ns = names(p[0], pts), col = COL[p[1]] || COL.a;
      out.push('<polygon points="' + ns.map(function (n) { var q = px(n); return n2(q[0]) + ',' + n2(q[1]); }).join(' ') + '" fill="' + col + '" fill-opacity="' + (p[2] != null ? p[2] : 0.18) + '" stroke="' + (p[3] === 'dash' ? col : INK) + '" stroke-width="2.5"' + (p[3] === 'dash' ? ' stroke-dasharray="7 5"' : '') + ' stroke-linejoin="round"/>');
      for (var i = 0; i < ns.length; i++) touch(ns[i], ns[(i + 1) % ns.length]);
    });

    // circles
    arr(spec.c).forEach(function (c) {
      var o = px(c[0]), r = rad(c) * sc;
      out.push('<circle cx="' + n2(o[0]) + '" cy="' + n2(o[1]) + '" r="' + n2(r) + '" fill="none" stroke="' + (COL[c[2]] || INK) + '" stroke-width="2.5"/>');
    });

    // lines (both ways), rays (one way), segments
    function clipT(a, d) { // largest t >= 0 so a + t d stays in the box (pixels)
      var t = 1e9;
      if (d[0] > 1e-9) t = Math.min(t, (W - 4 - a[0]) / d[0]); if (d[0] < -1e-9) t = Math.min(t, (4 - a[0]) / d[0]);
      if (d[1] > 1e-9) t = Math.min(t, (H - 4 - a[1]) / d[1]); if (d[1] < -1e-9) t = Math.min(t, (4 - a[1]) / d[1]);
      return Math.max(t, 0);
    }
    function lineStyle(o) { o = o || ''; var col = COL[o.charAt(0)] || INK; return ' stroke="' + col + '" stroke-width="2.5"' + (o.indexOf('dash') >= 0 ? ' stroke-dasharray="7 5"' : ''); }
    arr(spec.l).forEach(function (l) {
      l = arr(l); var ns = names(l[0], pts), a = px(ns[0]), b = px(ns[ns.length - 1]), d = norm([b[0] - a[0], b[1] - a[1]]);
      var t1 = clipT(a, d), t2 = clipT(a, [-d[0], -d[1]]);
      out.push('<line x1="' + n2(a[0] - d[0] * t2) + '" y1="' + n2(a[1] - d[1] * t2) + '" x2="' + n2(a[0] + d[0] * t1) + '" y2="' + n2(a[1] + d[1] * t1) + '"' + lineStyle(l[1]) + ' marker-start="url(#ar)" marker-end="url(#ar)"/>');
      for (var i = 0; i < ns.length - 1; i++) touch(ns[i], ns[i + 1]);
      if (ns.length) { nbr[ns[0]] = nbr[ns[0]] || []; nbr[ns[0]].push('@' + n2(a[0] - d[0] * 40) + ',' + n2(a[1] - d[1] * 40)); var e = ns[ns.length - 1]; nbr[e] = nbr[e] || []; nbr[e].push('@' + n2(b[0] + d[0] * 40) + ',' + n2(b[1] + d[1] * 40)); }
    });
    arr(spec.r).forEach(function (l) {
      l = arr(l); var ns = names(l[0], pts), a = px(ns[0]), b = px(ns[1]), d = norm([b[0] - a[0], b[1] - a[1]]), t1 = clipT(a, d);
      out.push('<line x1="' + n2(a[0]) + '" y1="' + n2(a[1]) + '" x2="' + n2(a[0] + d[0] * t1) + '" y2="' + n2(a[1] + d[1] * t1) + '"' + lineStyle(l[1]) + ' marker-end="url(#ar)"/>');
      touch(ns[0], ns[1]); nbr[ns[1]].push('@' + n2(b[0] + d[0] * 40) + ',' + n2(b[1] + d[1] * 40));
    });
    arr(spec.s).forEach(function (l) {
      l = arr(l); var ns = names(l[0], pts);
      for (var i = 0; i < ns.length - 1; i++) {
        var a = px(ns[i]), b = px(ns[i + 1]);
        out.push('<line x1="' + n2(a[0]) + '" y1="' + n2(a[1]) + '" x2="' + n2(b[0]) + '" y2="' + n2(b[1]) + '"' + lineStyle(l[1]) + ' stroke-linecap="round"/>');
        touch(ns[i], ns[i + 1]);
      }
    });

    // 2026-12-12 Algebra 1: shaded half-planes for inequalities. sh: [{ e: '2*x + 1', side: 'above'|'below', c: 'a', o: 0.2 }] or { x: 3, side: 'left'|'right' }
    arr(spec.sh).forEach(function (S2, si) {
      var col = COL[S2.c] || ARC[si % ARC.length], o = S2.o != null ? S2.o : 0.2, pts2 = [];
      if (S2.x != null) { var xa = S2.side === 'left' ? x0 : Math.max(x0, Math.min(x1, S2.x)), xb = S2.side === 'left' ? Math.max(x0, Math.min(x1, S2.x)) : x1; pts2 = [[xa, y0], [xb, y0], [xb, y1], [xa, y1]]; }
      else { var fs = GEO.fnOf(S2.e), NN = 200, edge = S2.side === 'below' ? y0 : y1;
        for (var ii = 0; ii <= NN; ii++) { var xx = x0 + (x1 - x0) * ii / NN, yy = fs(xx); if (!isFinite(yy)) continue; pts2.push([xx, Math.max(y0, Math.min(y1, yy))]); }
        pts2.push([x1, edge]); pts2.push([x0, edge]); }
      out.push('<polygon points="' + pts2.map(function (q) { return n2(X(q[0])) + ',' + n2(Y(q[1])); }).join(' ') + '" fill="' + col + '" fill-opacity="' + o + '" stroke="none"/>');
    });
    // function curves: fn: [{ e: 'x*x - 4', d: [-3, 3], c: 'a', l: 'arrow'|'open'|'closed'|'none', r: same, dash: true, lab: 'f(x)', lx: 2 }]
    // e is a JavaScript expression in x; abs, sqrt, cbrt, pow, root(x, n) are available. Without d the curve fills the grid with arrows at both ends.
    arr(spec.fn).forEach(function (F, fi) {
      var mid = 'fa' + (++FIGN) + '_' + fi, f = GEO.fnOf(F.e), col = COL[F.c] || ARC[fi % ARC.length];
      var a = F.d ? F.d[0] : x0, b = F.d ? F.d[1] : x1, lo = Math.max(a, x0), hi = Math.min(b, x1);
      var N = 400, segs = [], cur = [], ymin = y0 - (y1 - y0) * 0.02, ymax = y1 + (y1 - y0) * 0.02;
      for (var i = 0; i <= N; i++) {
        var x = lo + (hi - lo) * i / N, y = f(x);
        if (isFinite(y) && y >= ymin && y <= ymax) cur.push([X(x), Y(y)]);
        else if (isFinite(y) && cur.length) { // finish at the edge
          var xp = lo + (hi - lo) * (i - 0.5) / N, yp = f(xp); if (isFinite(yp)) cur.push([X(xp), Y(Math.max(ymin, Math.min(ymax, yp)))]);
          segs.push(cur); cur = [];
        } else if (cur.length) { segs.push(cur); cur = []; }
      }
      if (cur.length) segs.push(cur);
      var la = F.l || (F.d && a > x0 ? 'none' : 'arrow'), ra = F.r || (F.d && b < x1 ? 'none' : 'arrow');
      segs.forEach(function (sg, si) {
        if (sg.length < 2) return;
        var ms = (si === 0 && la === 'arrow') || (si > 0) ? ' marker-start="url(#' + mid + ')"' : '';
        var me = (si === segs.length - 1 && ra === 'arrow') || (si < segs.length - 1) ? ' marker-end="url(#' + mid + ')"' : '';
        if (si === 0 && la !== 'arrow') ms = ''; if (si === segs.length - 1 && ra !== 'arrow') me = '';
        out.push('<polyline points="' + sg.map(function (p) { return n2(p[0]) + ',' + n2(p[1]); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"' + (F.dash ? ' stroke-dasharray="8 6"' : '') + ms + me + '/>');
      });
      fdefs.push('<marker id="' + mid + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + col + '"/></marker>');
      [[a, la], [b, ra]].forEach(function (e) {
        if (e[1] !== 'open' && e[1] !== 'closed') return; var y = f(e[0]); if (!isFinite(y)) return;
        over.push('<circle cx="' + n2(X(e[0])) + '" cy="' + n2(Y(y)) + '" r="5.5" fill="' + (e[1] === 'open' ? '#12142a' : col) + '" stroke="' + col + '" stroke-width="2.5"/>');
      });
      if (F.lab) { var lx = F.lx != null ? F.lx : lo + (hi - lo) * 0.82, ly = f(lx); if (isFinite(ly)) labels.push(txt(X(lx) + 8, Y(ly) - 10, F.lab, col, 15, 'start', true)); }
    });
    // plotted points: pt: [[x, y, 'closed'|'open', 'label', color, dir]]   (dir like 'ne' for the label)
    arr(spec.pt).forEach(function (p, pi) {
      var col = COL[p[4]] || INK, q = [X(p[0]), Y(p[1])];
      over.push('<circle cx="' + n2(q[0]) + '" cy="' + n2(q[1]) + '" r="5.5" fill="' + (p[2] === 'open' ? '#12142a' : col) + '" stroke="' + col + '" stroke-width="2.5"/>');
      if (p[3]) {
        var dm = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [.75, -.75], nw: [-.75, -.75], se: [.75, .75], sw: [-.75, .75] }, dv = dm[p[5] || 'ne'];
        var lw = String(p[3]).length * 3.9, lx = q[0] + dv[0] * (12 + lw), ly = q[1] + dv[1] * 14 + 5;
        lx = Math.max(lw + 4, Math.min(W - lw - 4, lx)); ly = Math.max(14, Math.min(H - 4, ly));
        labels.push(txt(lx, ly, p[3], col === INK ? INK : col, 14, 'middle', true));
      }
    });

    // angle arcs: ['ABC', label, arcs, color]
    arr(spec.ang).forEach(function (g, gi) {
      g = arr(g); var ns = names(g[0], pts), A = px(ns[0]), B = px(ns[1]), C = px(ns[2]);
      var a1 = Math.atan2(A[1] - B[1], A[0] - B[0]), a2 = Math.atan2(C[1] - B[1], C[0] - B[0]);
      var d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI;
      var n = g[2] == null ? 1 : g[2], col = COL[g[3]] || ARC[gi % ARC.length], baseR = g[4] || 28;
      for (var j = 0; j < n; j++) {
        var r = baseR + j * 6;
        // leave a small gap at each end so two angles side by side read as two arcs
        var tr = Math.min(0.06, Math.abs(d) * 0.08) * (d > 0 ? 1 : -1), s1 = a1 + tr, s2 = a1 + d - tr;
        var p1 = [B[0] + r * Math.cos(s1), B[1] + r * Math.sin(s1)], p2 = [B[0] + r * Math.cos(s2), B[1] + r * Math.sin(s2)];
        over.push('<path d="M' + n2(p1[0]) + ' ' + n2(p1[1]) + ' A' + r + ' ' + r + ' 0 0 ' + (d > 0 ? 1 : 0) + ' ' + n2(p2[0]) + ' ' + n2(p2[1]) + '" fill="none" stroke="' + col + '" stroke-width="2.5" stroke-linecap="round"/>');
      }
      if (g[1]) {
        var mid = a1 + d / 2, lr = baseR + Math.max(n - 1, 0) * 6 + (n ? 14 : 0) + Math.min(String(g[1]).length, 8) * 2.6;
        labels.push(txt(B[0] + lr * Math.cos(mid), B[1] + lr * Math.sin(mid) + 5, g[1], col, 15, 'middle', true));
      }
    });
    // right-angle marks: 'ABC' = right angle at B
    arr(spec.rt).forEach(function (g) {
      var ns = names(arr(g)[0], pts), A = px(ns[0]), B = px(ns[1]), C = px(ns[2]);
      var u = norm([A[0] - B[0], A[1] - B[1]]), v = norm([C[0] - B[0], C[1] - B[1]]), z = 13;
      over.push('<path d="M' + n2(B[0] + u[0] * z) + ' ' + n2(B[1] + u[1] * z) + ' L' + n2(B[0] + u[0] * z + v[0] * z) + ' ' + n2(B[1] + u[1] * z + v[1] * z) + ' L' + n2(B[0] + v[0] * z) + ' ' + n2(B[1] + v[1] * z) + '" fill="none" stroke="' + INK + '" stroke-width="2"/>');
    });
    // congruence ticks: ['AB', count]
    arr(spec.tick).forEach(function (t) {
      t = arr(t); var ns = names(t[0], pts), a = px(ns[0]), b = px(ns[1]), n = t[1] || 1;
      var d = norm([b[0] - a[0], b[1] - a[1]]), p = [-d[1], d[0]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      for (var j = 0; j < n; j++) {
        var o = (j - (n - 1) / 2) * 6, c = [m[0] + d[0] * o, m[1] + d[1] * o];
        over.push('<line x1="' + n2(c[0] - p[0] * 8) + '" y1="' + n2(c[1] - p[1] * 8) + '" x2="' + n2(c[0] + p[0] * 8) + '" y2="' + n2(c[1] + p[1] * 8) + '" stroke="' + (COL[t[2]] || INK) + '" stroke-width="2.5"/>');
      }
    });
    // parallel arrows: ['AB', count]  (they point from A toward B)
    arr(spec.par).forEach(function (t) {
      t = arr(t); var ns = names(t[0], pts), a = px(ns[0]), b = px(ns[1]), n = t[1] || 1;
      var d = norm([b[0] - a[0], b[1] - a[1]]), p = [-d[1], d[0]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (t[2] != null) m = [a[0] + (b[0] - a[0]) * t[2], a[1] + (b[1] - a[1]) * t[2]];
      for (var j = 0; j < n; j++) {
        var o = (j - (n - 1) / 2) * 8, c = [m[0] + d[0] * (o + 4), m[1] + d[1] * (o + 4)];
        over.push('<path d="M' + n2(c[0] - d[0] * 8 + p[0] * 6) + ' ' + n2(c[1] - d[1] * 8 + p[1] * 6) + ' L' + n2(c[0]) + ' ' + n2(c[1]) + ' L' + n2(c[0] - d[0] * 8 - p[0] * 6) + ' ' + n2(c[1] - d[1] * 8 - p[1] * 6) + '" fill="none" stroke="' + (COL[t[3]] || '#f2668b') + '" stroke-width="2.5" stroke-linejoin="round"/>');
      }
    });
    // segment labels: ['AB', 'text', side(+1/-1 optional), color]
    arr(spec.sl).forEach(function (t) {
      t = arr(t); var ns = names(t[0], pts), a = px(ns[0]), b = px(ns[1]);
      var d = norm([b[0] - a[0], b[1] - a[1]]), p = [-d[1], d[0]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      var side = t[2];
      var lc = [cx, cy];
      arr(spec.poly).forEach(function (pp) { pp = arr(pp); var pn = names(pp[0], pts); if (pn.indexOf(ns[0]) >= 0 && pn.indexOf(ns[1]) >= 0) { var sx = 0, sy = 0; pn.forEach(function (q) { var v = px(q); sx += v[0]; sy += v[1]; }); lc = [sx / pn.length, sy / pn.length]; } });
      if (!side) { var toC = [lc[0] - m[0], lc[1] - m[1]]; side = (toC[0] * p[0] + toC[1] * p[1]) > 0 ? -1 : 1; if (Math.abs(toC[0]) + Math.abs(toC[1]) < 1) side = 1; }
      var off = 14 + Math.abs(p[0]) * Math.min(String(t[1]).length, 10) * 3.2;
      labels.push(txt(m[0] + p[0] * off * side, m[1] + p[1] * off * side + 5, t[1], COL[t[3]] || INK, 15, 'middle', true));
    });
    // free text: [x, y, 'text', size, color]
    arr(spec.txt).forEach(function (t) { labels.push(txt(X(t[0]), Y(t[1]), t[2], COL[t[4]] || INK, t[3] || 15, t[5] || 'middle', true)); });

    // points: dot + label
    var hide = spec.hide || '';
    var nod = names(hide === true ? '' : hide, pts);
    var allHidden = hide === true;
    for (k in pts) {
      if (k.charAt(0) === '_') continue;
      var q = px(k), skip = allHidden || nod.indexOf(k) >= 0;
      if (!skip && !(spec.nodot && names(spec.nodot, pts).indexOf(k) >= 0)) over.push('<circle cx="' + n2(q[0]) + '" cy="' + n2(q[1]) + '" r="4" fill="' + INK + '"/>');
      if (skip) continue;
      var lab = spec.L && spec.L[k] != null ? spec.L[k] : k.replace(/_/g, '');
      if (lab === '') continue;
      var dir = labelDir(k, q);
      var lw = String(lab).length * 4.2;
      var lx = q[0] + dir[0] * (16 + lw * Math.abs(dir[0])), ly = q[1] + dir[1] * 16 + 6;
      lx = Math.max(lw + 4, Math.min(W - lw - 4, lx)); ly = Math.max(16, Math.min(H - 4, ly));
      labels.push(txt(lx, ly, lab, INK, 17, 'middle', true, true));
    }
    function labelDir(k, q) {
      var o = spec.at && spec.at[k];
      if (o) { var m = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0], ne: [.75, -.75], nw: [-.75, -.75], se: [.75, .75], sw: [-.75, .75] }; if (m[o]) return m[o]; }
      var vs = (nbr[k] || []).map(function (o) {
        var t = o.charAt(0) === '@' ? o.slice(1).split(',').map(Number) : px(o);
        return norm([t[0] - q[0], t[1] - q[1]]);
      });
      // try 16 directions; pick the one farthest (in angle) from every touching line and away from the middle
      var best = null, bs = -1e9;
      for (var i = 0; i < 16; i++) {
        var an = i * Math.PI / 8, dv = [Math.cos(an), Math.sin(an)], sc2 = 0, worst = 1e9;
        vs.forEach(function (v) { var c = v[0] * dv[0] + v[1] * dv[1]; worst = Math.min(worst, 1 - c); });
        sc2 = (vs.length ? worst * 3 : 0);
        var toC = norm([q[0] - cx, q[1] - cy]); sc2 += 0.6 * (toC[0] * dv[0] + toC[1] * dv[1]);
        if (Math.abs(dv[1]) > 0.92) sc2 += 0.1; // small preference for straight up/down
        // stay inside the picture
        var tx = q[0] + dv[0] * 22, ty = q[1] + dv[1] * 22;
        if (tx < 8 || tx > W - 8 || ty < 12 || ty > H - 4) sc2 -= 2;
        if (sc2 > bs) { bs = sc2; best = dv; }
      }
      return best || [0, -1];
    }

    // 2026-12-12 mistake replays: interval bands along an axis. band: [{ ax: 'x'|'y', lo, hi, lc, hc, col, off }] (lo/hi may be ±Infinity; lc/hc = closed ends)
    arr(spec.band).forEach(function (b, bi) {
      var isX = b.ax !== 'y', col = b.col || '#6fdc8c', off = b.off || 0;
      var base = isX ? ((y0 <= 0 && y1 >= 0) ? Y(0) : H - 6) : ((x0 <= 0 && x1 >= 0) ? X(0) : 6);
      var lo = Math.max(b.lo, isX ? x0 : y0), hi = Math.min(b.hi, isX ? x1 : y1);
      if (!(hi >= lo)) return;
      var P = function (v) { return isX ? [X(v), base + off] : [base + off, Y(v)]; }, a1 = P(lo), a2 = P(hi), d = 'animation:kbandin .7s ease-out ' + (0.2 + bi * 0.6) + 's both';
      over.push('<g style="' + d + '"><line x1="' + n2(a1[0]) + '" y1="' + n2(a1[1]) + '" x2="' + n2(a2[0]) + '" y2="' + n2(a2[1]) + '" stroke="' + col + '" stroke-width="7" stroke-linecap="round" opacity=".9"/>');
      [[b.lo, b.lc, a1, -1], [b.hi, b.hc, a2, 1]].forEach(function (e) {
        if (!isFinite(e[0])) { var t = e[2]; over.push('<polygon points="' + (isX ? n2(t[0] + 12 * e[3]) + ',' + n2(t[1]) + ' ' + n2(t[0]) + ',' + n2(t[1] - 7) + ' ' + n2(t[0]) + ',' + n2(t[1] + 7) : n2(t[0]) + ',' + n2(t[1] - 12 * e[3]) + ' ' + n2(t[0] - 7) + ',' + n2(t[1]) + ' ' + n2(t[0] + 7) + ',' + n2(t[1])) + '" fill="' + col + '"/>'); return; }
        if (b.guide) over.push(isX ? '<line x1="' + n2(e[2][0]) + '" y1="0" x2="' + n2(e[2][0]) + '" y2="' + n2(H) + '" stroke="' + col + '" stroke-width="1.5" stroke-dasharray="5 5" opacity=".55"/>' : '<line x1="0" y1="' + n2(e[2][1]) + '" x2="' + n2(W) + '" y2="' + n2(e[2][1]) + '" stroke="' + col + '" stroke-width="1.5" stroke-dasharray="5 5" opacity=".55"/>');
        over.push('<circle cx="' + n2(e[2][0]) + '" cy="' + n2(e[2][1]) + '" r="6.5" fill="' + (e[1] ? col : '#12142a') + '" stroke="' + col + '" stroke-width="3"/>');
      });
      over.push('</g>');
    });
    // 2026-12-12 mistake replays: marker lines. mk: [{ ax: 'x'|'y', v, col, lbl, e: curve expr, d: [lo, hi] curve domain, n: order }]
    arr(spec.mk).forEach(function (m, mi) {
      var col = m.col || '#6fdc8c', f = m.e ? GEO.fnOf(m.e) : null, dl = 'animation:kbandin .7s ease-out ' + (0.2 + (m.n == null ? mi : m.n) * 0.6) + 's both', g = [];
      var base = (y0 <= 0 && y1 >= 0) ? Y(0) : H;
      if (m.ax === 'x') {
        if (m.v < x0 || m.v > x1) return;
        var xx = X(m.v), yv = f ? f(m.v) : null, top = (yv != null && isFinite(yv) && yv >= y0 && yv <= y1) ? Y(yv) : 0;
        g.push('<line x1="' + n2(xx) + '" y1="' + n2(base) + '" x2="' + n2(xx) + '" y2="' + n2(top) + '" stroke="' + col + '" stroke-width="2.5" stroke-dasharray="6 4"/>');
        g.push('<circle cx="' + n2(xx) + '" cy="' + n2(base) + '" r="5" fill="' + col + '"/>');
        if (top) g.push('<circle cx="' + n2(xx) + '" cy="' + n2(top) + '" r="7" fill="' + col + '" stroke="#12142a" stroke-width="2"/>');
        if (m.lbl) g.push(txt(Math.max(30, Math.min(W - 30, xx)), top ? (m.right ? (top > 26 ? top - 13 : top + 24) : (top < H - 30 && base - top > 34 ? top + 25 : top - 13)) : 16, m.lbl, col, 13, 'middle', true));
      } else {
        if (m.v < y0 || m.v > y1) return;
        var yy = Y(m.v);
        g.push('<line x1="0" y1="' + n2(yy) + '" x2="' + n2(W) + '" y2="' + n2(yy) + '" stroke="' + col + '" stroke-width="2.5" stroke-dasharray="6 4"/>');
        if (f) { var dd = m.d || [x0, x1], st = (dd[1] - dd[0]) / 400, pv = f(dd[0]) - m.v;
          for (var t = dd[0] + st; t <= dd[1] + 1e-9; t += st) { var cv = f(t) - m.v; if (Math.abs(cv) < 1e-9 || pv * cv < 0) g.push('<circle cx="' + n2(X(t)) + '" cy="' + n2(yy) + '" r="7" fill="' + col + '" stroke="#12142a" stroke-width="2"/>'); pv = cv; }
          if (Math.abs(f(dd[0]) - m.v) < 1e-9) g.push('<circle cx="' + n2(X(dd[0])) + '" cy="' + n2(yy) + '" r="7" fill="' + col + '" stroke="#12142a" stroke-width="2"/>'); }
        if (m.lbl) g.push(txt(m.right ? W - 6 : 6, yy > 22 ? yy - 7 : yy + 18, m.lbl, col, 13, m.right ? 'end' : 'start', true));
      }
      over.push('<g style="' + dl + '">' + g.join('') + '</g>');
    });
    if (spec.band || spec.mk) fdefs.push('<style>@keyframes kbandin{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){g{animation:none!important}}</style>');
    var alt = spec.alt ? esc(spec.alt) : 'Graph';
    var defs = '<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + INK + '"/></marker>' +
      '<marker id="ga" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + AXIS + '"/></marker>' + fdefs.join('') + '</defs>';
    var cap = spec.nts ? '<text x="' + n2(W - 4) + '" y="' + n2(H - 4) + '" font-size="12" fill="' + MUTE + '" text-anchor="end" font-style="italic">Not drawn to scale</text>' : '';
    return '<svg class="gfig"' + (spec.grid ? ' data-m="' + [x0, y1, sc, scY].join(',') + '"' : '') + ' viewBox="0 0 ' + n2(W) + ' ' + n2(H) + '" width="' + n2(W) + '" height="' + n2(H) + '" role="img" aria-label="' + alt + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">' +
      defs + out.join('') + over.join('') + labels.join('') + cap + '</svg>';
  };

  function txt(x, y, s, col, size, anchor, halo, bold) {
    var t = esc(s);
    var base = ' x="' + n2(x) + '" y="' + n2(y) + '" font-size="' + size + '" text-anchor="' + anchor + '"' + (bold ? ' font-weight="800"' : ' font-weight="700"');
    return (halo ? '<text' + base + ' fill="none" stroke="#12142a" stroke-width="5" stroke-linejoin="round">' + t + '</text>' : '') + '<text' + base + ' fill="' + col + '">' + t + '</text>';
  }

  /* number line: { nl:[min,max], P:{A:-3, B:2}, s:['AB'], sl:[['AB','5']] } */
  function numberLine(spec) {
    var mn = spec.nl[0], mx = spec.nl[1], step = spec.nl[2] || 1, W = 520, pad = 26, H = 92;
    var sc = (W - 2 * pad) / (mx - mn);
    function X(v) { return pad + (v - mn) * sc; }
    var y = 52, out = [];
    out.push('<line x1="6" y1="' + y + '" x2="' + (W - 6) + '" y2="' + y + '" stroke="' + INK + '" stroke-width="2.5" marker-start="url(#ar)" marker-end="url(#ar)"/>');
    for (var v = mn; v <= mx + 1e-9; v += step) {
      out.push('<line x1="' + n2(X(v)) + '" y1="' + (y - 6) + '" x2="' + n2(X(v)) + '" y2="' + (y + 6) + '" stroke="' + INK + '" stroke-width="2"/>');
      out.push('<text x="' + n2(X(v)) + '" y="' + (y + 24) + '" font-size="13" fill="' + MUTE + '" text-anchor="middle">' + (v < 0 ? '−' + (-v) : n2(v)) + '</text>');
    }
    // 2026-12-12 Algebra 1: inequality graphs. iv: [{ lo: -2, hi: Infinity, lc: false, hc: true, c: 'a' }] (lo/hi may be ±Infinity: drawn as an arrow; lc/hc = closed dot)
    arr(spec.iv).forEach(function (q, qi) {
      var col = COL[q.c] || COL.a, lo = q.lo == null ? -Infinity : q.lo, hi = q.hi == null ? Infinity : q.hi;
      var xa = isFinite(lo) ? X(lo) : 8, xb = isFinite(hi) ? X(hi) : W - 8;
      out.push('<line x1="' + n2(xa) + '" y1="' + y + '" x2="' + n2(xb) + '" y2="' + y + '" stroke="' + col + '" stroke-width="7" stroke-linecap="butt"/>');
      if (!isFinite(lo)) out.push('<polygon points="' + n2(xa - 6) + ',' + y + ' ' + n2(xa + 8) + ',' + (y - 9) + ' ' + n2(xa + 8) + ',' + (y + 9) + '" fill="' + col + '"/>');
      if (!isFinite(hi)) out.push('<polygon points="' + n2(xb + 6) + ',' + y + ' ' + n2(xb - 8) + ',' + (y - 9) + ' ' + n2(xb - 8) + ',' + (y + 9) + '" fill="' + col + '"/>');
      [[lo, q.lc], [hi, q.hc]].forEach(function (e) { if (!isFinite(e[0])) return; out.push('<circle cx="' + n2(X(e[0])) + '" cy="' + y + '" r="7.5" fill="' + (e[1] ? col : '#12142a') + '" stroke="' + col + '" stroke-width="3"/>'); });
    });
    // dots: [[value, 'open'|'closed', color]] (single points, like the answers to |x| = 3)
    arr(spec.dots).forEach(function (d) { var col = COL[d[2]] || COL.a; out.push('<circle cx="' + n2(X(d[0])) + '" cy="' + y + '" r="7.5" fill="' + (d[1] === 'open' ? '#12142a' : col) + '" stroke="' + col + '" stroke-width="3"/>'); });
    var P = spec.P || {};
    arr(spec.s).forEach(function (l) { l = arr(l); var ns = names(l[0], P); out.push('<line x1="' + n2(X(P[ns[0]])) + '" y1="' + y + '" x2="' + n2(X(P[ns[1]])) + '" y2="' + y + '" stroke="' + (COL[l[1]] || COL.a) + '" stroke-width="6" stroke-linecap="round"/>'); });
    arr(spec.sl).forEach(function (l) { l = arr(l); var ns = names(l[0], P); out.push(txt((X(P[ns[0]]) + X(P[ns[1]])) / 2, y - 26, l[1], COL[l[3]] || COL.a, 14, 'middle', true)); });
    for (var k in P) {
      out.push('<circle cx="' + n2(X(P[k])) + '" cy="' + y + '" r="5" fill="' + INK + '"/>');
      out.push(txt(X(P[k]), y - 12, k, INK, 17, 'middle', true, true));
    }
    var defs = '<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="' + INK + '"/></marker></defs>';
    return '<svg class="gfig" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(spec.alt || 'Number line') + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">' + defs + out.join('') + '</svg>';
  }

  /* checks used by the content checker (dev only): measured angle at B in degrees, segment length, slope */
  GEO.figMath = {
    angle: function (P, a, b, c) { var u = [P[a][0] - P[b][0], P[a][1] - P[b][1]], v = [P[c][0] - P[b][0], P[c][1] - P[b][1]]; var d = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1])); return Math.acos(Math.max(-1, Math.min(1, d))) * 180 / Math.PI; },
    len: function (P, a, b) { return Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); },
    names: names
  };
})(typeof window !== 'undefined' ? window : this);
