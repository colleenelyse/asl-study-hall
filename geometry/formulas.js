/* asl.cool/geometry: formula animations, the first five formulas (2026-12-14, Colleen's plan: geometry-materials/formula-animations-plan.html).
   Each definition plays in the shared player kit/formula.js (window.KFORM); the format is in that file's header comment.
   GEO.formulas[id] = definition.   GEO.formulaList = the ids in page order.
   Every number is computed from the given numbers, and every picture is drawn to true scale and angle.
   Each definition also has build(n) (and why.build(n)), which return { svg, boxes, geo } so dev checkers can test labels and scale.
   Plain ES5. Nothing is saved or sent anywhere. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  if (!window.KFORM) return;
  var K = KFORM.K, C = KFORM.C, num = KFORM.num, frac = K.frac, sqrt = K.sqrt, par = K.par;
  var F = GEO.formulas = GEO.formulas || {};
  var NAMES = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 11: 'hendecagon', 12: 'dodecagon' };
  var SQ = '<sup>2</sup>';
  function I(s) { return '<i>' + s + '</i>'; }
  function r10(x) { return Math.round(x * 10) / 10; }
  function sgn(x) { return x < 0 ? -1 : x > 0 ? 1 : 0; }

  /* ---------- label placement: picks the spot farthest from lines and other labels ---------- */
  function tw(s, size) { return String(s).replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, 'x').length * size * 0.6; }
  function Placer(W, H) { this.W = W; this.H = H; this.segs = []; this.boxes = []; }
  function ptSeg(px, py, s) {
    var dx = s[2] - s[0], dy = s[3] - s[1], L = dx * dx + dy * dy, t = L ? ((px - s[0]) * dx + (py - s[1]) * dy) / L : 0;
    t = Math.max(0, Math.min(1, t)); var x = s[0] + t * dx - px, y = s[1] + t * dy - py; return Math.sqrt(x * x + y * y);
  }
  function inBox(x, y, b) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }
  function cross(a, b, c, d) {
    function o(p, q, r) { return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); }
    var d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
    return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
  }
  function boxSeg(b, s) {
    var cs = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
    if (inBox(s[0], s[1], b) || inBox(s[2], s[3], b)) return 0;
    for (var i = 0; i < 4; i++) if (cross([s[0], s[1]], [s[2], s[3]], cs[i], cs[(i + 1) % 4])) return 0;
    var m = 1e9; cs.forEach(function (c) { m = Math.min(m, ptSeg(c[0], c[1], s)); });
    return m;
  }
  function boxBox(a, b) {
    var dx = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w)), dy = Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h));
    return Math.sqrt(dx * dx + dy * dy);
  }
  function tbox(x, y, w, h, anchor) { return { x: anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2, y: y - h / 2, w: w, h: h }; }
  Placer.prototype.seg = function (x1, y1, x2, y2) { this.segs.push([x1, y1, x2, y2]); return this; };
  Placer.prototype.add = function (b, name) { b.name = name || ''; this.boxes.push(b); return b; };
  Placer.prototype.score = function (b) {
    var m = 40, pen = 0, i, d;
    if (b.x < 3 || b.y < 3 || b.x + b.w > this.W - 3 || b.y + b.h > this.H - 3) return -1000;
    for (i = 0; i < this.segs.length; i++) { d = boxSeg(b, this.segs[i]); if (d < 0.5) pen -= 25; else m = Math.min(m, d); }
    for (i = 0; i < this.boxes.length; i++) {
      var o = this.boxes[i], ox = Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x), oy = Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y);
      if (ox > 0 && oy > 0) pen -= 60 + ox * oy / 10; else m = Math.min(m, boxBox(b, o) * 1.2);
    }
    return m + pen;
  };
  /* cands: [{ x, y, anchor }]; w, h: the text size. Returns the best { x, y, anchor } and keeps its box */
  Placer.prototype.put = function (cands, w, h, name) {
    var best = null, bs = -1e9, self = this;
    cands.forEach(function (c, i) { var b = tbox(c.x, c.y, w, h, c.anchor || 'middle'), s = self.score(b) - i * 0.4; if (s > bs) { bs = s; best = c; } });
    this.add(tbox(best.x, best.y, w, h, best.anchor || 'middle'), name);
    return best;
  };
  function around(x, y, d) {
    var out = [], dirs = [[0.75, -0.75], [-0.75, -0.75], [0.75, 0.75], [-0.75, 0.75], [0, -1], [0, 1], [1, 0], [-1, 0]];
    dirs.forEach(function (v) { out.push({ x: x + v[0] * d, y: y + v[1] * d * 0.9, anchor: v[0] > 0.3 ? 'start' : v[0] < -0.3 ? 'end' : 'middle' }); });
    [1.6, 2.3].forEach(function (k) { dirs.forEach(function (v) { out.push({ x: x + v[0] * d * k, y: y + v[1] * d * k * 0.9, anchor: v[0] > 0.3 ? 'start' : v[0] < -0.3 ? 'end' : 'middle' }); }); });
    return out;
  }
  function ptLabel(name, xs, ys, xv, yv) {
    return K.ts(name, { italic: 1 }) + '(' + K.ts(num(xs), { v: xv, src: xv }) + ', ' + K.ts(num(ys), { v: yv, src: yv }) + ')';
  }
  function ptLen(name, x, y) { return name.length + 4 + num(x).length + num(y).length; }
  /* the part of the line through p with direction d that is inside the box */
  function clip(p, d, x0, x1, y0, y1) {
    var lo = -1e9, hi = 1e9;
    if (d[0]) { var a = (x0 - p[0]) / d[0], b = (x1 - p[0]) / d[0]; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); }
    if (d[1]) { var c = (y0 - p[1]) / d[1], e = (y1 - p[1]) / d[1]; lo = Math.max(lo, Math.min(c, e)); hi = Math.min(hi, Math.max(c, e)); }
    return [[p[0] + lo * d[0], p[1] + lo * d[1]], [p[0] + hi * d[0], p[1] + hi * d[1]]];
  }
  function bounds(xs, ys, minSpan) {
    var x0 = Math.min.apply(null, xs.concat([0])) - 1, x1 = Math.max.apply(null, xs.concat([0])) + 1, y0 = Math.min.apply(null, ys.concat([0])) - 1, y1 = Math.max.apply(null, ys.concat([0])) + 1;
    while (x1 - x0 < minSpan) { x1++; if (x1 - x0 < minSpan) x0--; }
    while (y1 - y0 < minSpan) { y1++; if (y1 - y0 < minSpan) y0--; }
    return { x0: x0, x1: x1, y0: y0, y1: y1 };
  }
  function vlist(o) { var out = [], k; for (k in o) if (o.hasOwnProperty(k)) out.push(k); return out; }

  /* =====================================================================================
     1. PYTHAGOREAN THEOREM (find the long side, and find a leg)
     ===================================================================================== */
  var TRIPLES = [[3, 4], [6, 8], [5, 12], [8, 15], [9, 12], [12, 16], [7, 24], [20, 21], [15, 20], [12, 5], [4, 3], [8, 6], [15, 8], [24, 7]];
  function pythTri(n, unk) {
    var W = 360, H = 290, a = n.a, b = n.b, s = Math.min((W - 100 - 22) / a, (H - 24 - 44) / b);
    var x0 = 100 + ((W - 122) - a * s) / 2, y0 = 24 + b * s + ((H - 68) - b * s) / 2;
    var Rr = [x0, y0], A = [x0 + a * s, y0], B = [x0, y0 - b * s], P = new Placer(W, H);
    P.seg(Rr[0], Rr[1], A[0], A[1]).seg(Rr[0], Rr[1], B[0], B[1]).seg(A[0], A[1], B[0], B[1]);
    var svg = K.line(Rr[0], Rr[1], A[0], A[1], { v: 'a', w: 4, d: 1 }) + K.line(Rr[0], Rr[1], B[0], B[1], { v: 'b', w: 4, d: 1 }) + K.line(A[0], A[1], B[0], B[1], { v: 'c', w: 4, d: 1 }) +
      K.right(Rr, [1, 0], [0, -1], 14, { stroke: K.MUTE });
    function lab(v, x, y, anchor) {
      var known = v !== unk, val = known ? num(n[v]) : '', ans = (n.exact ? '= ' : '≈ ') + num(v === 'b' && n.bShow != null ? n.bShow : n[v]);
      P.add(tbox(x, y, tw(v + ' ' + (known ? '= ' + val : ans), 17), 21, anchor), v);
      return known ? K.label(x, y, v, val, { v: v, anchor: anchor }) : K.label(x, y, v, '', { v: v, anchor: anchor, ans: ans });
    }
    var cl = Math.sqrt(a * a + b * b), nx = b / cl, ny = -a / cl, mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    svg += lab('a', (Rr[0] + A[0]) / 2, y0 + 22, 'middle') + lab('b', x0 - 12, (Rr[1] + B[1]) / 2, 'end') + lab('c', mid[0] + nx * 14, mid[1] + ny * 14 - (nx < 0.35 ? 4 : 0), 'start');
    var alt = 'A right triangle. The leg along the bottom is a = ' + (unk === 'a' ? 'unknown' : num(a)) + ', the leg up the left side is b = ' + (unk === 'b' ? 'unknown' : num(b)) + ', and the long slanted side across from the right angle is c = ' + (unk === 'c' ? 'unknown' : num(n.c)) + '.';
    return { svg: K.svg(W, H, svg, alt), boxes: P.boxes, W: W, H: H, geo: { R: Rr, A: A, B: B, s: s }, alt: alt };
  }
  /* Why: four copies of the triangle in a big square, slid to new spots (the classic rearrangement proof) */
  function pythWhy(n) {
    var W = 360, H = 316, a = n.a, b = n.b, s = a + b, side = 236, k = side / s, ox = (W - side) / 2, oy = 12;
    function P(x, y) { return [ox + x * k, oy + y * k]; }
    var T = [[[0, 0], [a, 0], [0, b]], [[s, 0], [a, 0], [s, a]], [[s, s], [s, a], [b, s]], [[0, s], [b, s], [0, b]]], MV = [[0, a], [0, 0], [-b, 0], [a, -b]];
    var svg = '', boxes = [];
    var hole = [P(a, 0), P(s, a), P(b, s), P(0, b)], cx = ox + side / 2, cy = oy + side / 2;
    svg += K.poly(hole, { fill: C.pink, fop: 0.35, stroke: C.pink, w: 2, wh: 1 });
    svg += K.text(cx, cy - 10, I('c') + '<tspan>²</tspan>', { size: 18, fill: C.pink, wh: 1 }) + K.text(cx, cy + 12, '= ' + num(n.c2), { size: 17, fill: C.pink, wh: 1 });
    boxes.push(tbox(cx, cy, tw('= ' + num(n.c2), 17), 44, 'middle')); boxes[boxes.length - 1].name = 'c2';
    function sqLabel(x, y, px, sym, val, col) {
      var big = px >= 84, sz = big ? 16 : px >= 46 ? 14 : 12;
      var bx; if (big) { bx = tbox(x, y, tw(sym + '2 = ' + val, sz), sz * 1.25, 'middle'); bx.name = sym + '2'; boxes.push(bx); return K.text(x, y, I(sym) + '<tspan>²</tspan> = ' + val, { size: sz, fill: col, ws: 1, style: 'transition-delay:1s' }); }
      bx = tbox(x, y, Math.max(tw(sym + '2', sz), tw('= ' + val, sz)), sz * 2.3, 'middle'); bx.name = sym + '2'; boxes.push(bx);
      return K.text(x, y - sz * 0.6, I(sym) + '<tspan>²</tspan>', { size: sz, fill: col, ws: 1, style: 'transition-delay:1s' }) + K.text(x, y + sz * 0.6, '= ' + val, { size: sz, fill: col, ws: 1, style: 'transition-delay:1s' });
    }
    svg += K.poly([P(0, 0), P(a, 0), P(a, a), P(0, a)], { fill: C.blue, fop: 0.35, stroke: C.blue, w: 2, ws: 1, style: 'transition-delay:1s' });
    svg += K.poly([P(a, a), P(s, a), P(s, s), P(a, s)], { fill: C.yellow, fop: 0.3, stroke: C.yellow, w: 2, ws: 1, style: 'transition-delay:1s' });
    svg += sqLabel(ox + a * k / 2, oy + a * k / 2, a * k, 'a', num(n.a2), C.blue) + sqLabel(ox + (a + s) * k / 2, oy + (a + s) * k / 2, b * k, 'b', num(n.b2), C.yellow);
    T.forEach(function (t, i) {
      var pts = t.map(function (p) { return P(p[0], p[1]); });
      svg += K.poly(pts, { fill: '#3a4078', stroke: K.NEUT, w: 2, wt: [[0, 'translate(0px,0px)'], [1, 'translate(' + r10(MV[i][0] * k) + 'px,' + r10(MV[i][1] * k) + 'px)']] });
    });
    svg += K.poly([P(0, 0), P(s, 0), P(s, s), P(0, s)], { stroke: K.INK, w: 3 });
    var eq = '<tspan fill="' + C.blue + '">' + num(n.a2) + '</tspan> + <tspan fill="' + C.yellow + '">' + num(n.b2) + '</tspan> = <tspan fill="' + C.pink + '">' + num(n.c2) + '</tspan>';
    svg += K.text(W / 2, oy + side + 22, I('a') + '² + ' + I('b') + '² = ' + I('c') + '²', { size: 18, ws: 2 }) + K.text(W / 2, oy + side + 46, eq, { size: 18, ws: 2 });
    boxes.push(tbox(W / 2, oy + side + 22, tw('a2 + b2 = c2', 18), 22, 'middle'), tbox(W / 2, oy + side + 46, tw(n.a2 + ' + ' + n.b2 + ' = ' + n.c2, 18), 22, 'middle'));
    var alt0 = 'A big square holds four copies of the right triangle, one in each corner. The space left in the middle is a tilted square with side c and area ' + n.c2 + '.';
    return { svg: K.svg(W, H, svg, alt0), boxes: boxes, W: W, H: H, geo: { k: k } };
  }
  function pythScenes(n) {
    return [
      { say: 'Make 4 copies of the right triangle and fit them into a big square, one in each corner. The space left in the middle is a tilted square. Each of its sides is ' + I('c') + ', so its area is ' + I('c') + SQ + ' = ' + num(n.c2) + '.', alt: 'Four triangles in the corners of a big square. The pink tilted square in the middle has area c squared, ' + n.c2 + '.' },
      { say: 'Slide the same 4 triangles to new spots in the same big square. Nothing is added and nothing is cut. Now the space left over is two squares: ' + I('a') + SQ + ' = ' + num(n.a2) + ' and ' + I('b') + SQ + ' = ' + num(n.b2) + '.', alt: 'The four triangles now pair up into two rectangles. The space left over is a blue square, area ' + n.a2 + ', and a yellow square, area ' + n.b2 + '.' },
      { say: 'Same big square, same 4 triangles, so the space left over did not change. The two small squares together equal the big tilted one: ' + I('a') + SQ + ' + ' + I('b') + SQ + ' = ' + I('c') + SQ + '. Here ' + num(n.a2) + ' + ' + num(n.b2) + ' = ' + num(n.c2) + '.', alt: 'a squared plus b squared equals c squared: ' + n.a2 + ' plus ' + n.b2 + ' equals ' + n.c2 + '.' }
    ];
  }
  var PYV = { a: { sym: I('a'), color: C.blue }, b: { sym: I('b'), color: C.yellow }, c: { sym: I('c'), color: C.pink } };
  var PYF = { L: [{ v: 'a' }, SQ + ' + ', { v: 'b' }, SQ], R: [{ v: 'c' }, SQ] };

  F['pyth-hyp'] = {
    id: 'pyth-hyp', title: 'Pythagorean Theorem: Find the Long Side', unit: 6, lessons: [],
    analogy: 'Think of a ladder leaning on a wall: the ground and the wall make a square corner, and the ladder is the long side.',
    vars: PYV, unknown: 'c', formula: PYF,
    gen: function (R) {
      if (R.chance(0.7)) { var t = R.pick(TRIPLES); return { a: t[0], b: t[1] }; }
      for (var i = 0; i < 50; i++) { var a = R.int(2, 9), b = R.int(2, 9), c = Math.sqrt(a * a + b * b); if (a !== b && c !== Math.round(c)) return { a: a, b: b }; }
      return { a: 5, b: 7 };
    },
    calc: function (n) { n.a2 = n.a * n.a; n.b2 = n.b * n.b; n.c2 = n.a2 + n.b2; var c = Math.sqrt(n.c2); n.exact = Math.abs(c - Math.round(c)) < 1e-9; n.c = n.exact ? Math.round(c) : r10(c); n.cTrue = c; return n; },
    ok: function (n) { return n.a > 0 && n.b > 0 && n.a <= 40 && n.b <= 40 && n.a / n.b < 6 && n.b / n.a < 6; },
    build: function (n) { return pythTri({ a: n.a, b: n.b, c: n.c, exact: n.exact }, 'c'); },
    pic: function (n) { return this.build(n).svg; },
    alt: function (n) { return this.build(n).alt; },
    see: function (n) { return 'A right triangle has one square corner (the box). The two sides that make the square corner are the <b>legs</b>: ' + num(n.a) + ' and ' + num(n.b) + '. The long side across from the square corner is the <b>hypotenuse</b>, ' + I('c') + '. We want ' + I('c') + '.'; },
    key: function () { return [{ v: ['a'], t: I('a') + ' is one <b>leg</b>, a side of the right angle.' }, { v: ['b'], t: I('b') + ' is the other <b>leg</b>.' }, { v: ['c'], t: I('c') + ' is the <b>hypotenuse</b>, the longest side, across from the right angle.' }]; },
    solve: function (n) {
      var st = [
        { say: 'Square each leg', tell: 'Square each leg: ' + num(n.a) + SQ + ' = ' + num(n.a) + ' · ' + num(n.a) + ' = ' + num(n.a2) + ', and ' + num(n.b) + SQ + ' = ' + num(n.b2) + '.', L: num(n.a2) + ' + ' + num(n.b2), R: I('c') + SQ },
        { say: 'Add', L: num(n.c2), R: I('c') + SQ },
        { say: 'Undo the square: take the square root of both sides', L: sqrt(num(n.c2)), R: I('c') }
      ];
      if (n.exact) st.push({ say: 'Find the square root', tell: num(n.c) + ' · ' + num(n.c) + ' = ' + num(n.c2) + ', so √' + num(n.c2) + ' = ' + num(n.c) + '.', L: num(n.c), R: I('c') });
      else st.push({ say: 'Use a calculator, then round to the nearest tenth', tell: '√' + num(n.c2) + ' is not a whole number. A calculator shows ' + n.cTrue.toFixed(3) + '…, which rounds to ' + num(n.c) + '.', L: num(n.c), E: '≈', R: I('c') });
      return st;
    },
    answer: function (n) { return I('c') + (n.exact ? ' = ' : ' ≈ ') + num(n.c); },
    check: function (n) { return { say: 'The hypotenuse should be the longest side, but shorter than the two legs put together. ' + num(n.c) + ' is longer than ' + num(n.a) + ' and ' + num(n.b) + ', and shorter than ' + num(n.a) + ' + ' + num(n.b) + ' = ' + num(n.a + n.b) + '. ✓', fly: num(n.c) }; },
    why: { build: pythWhy, pic: function (n) { return pythWhy(n).svg; }, scenes: pythScenes }
  };

  F['pyth-leg'] = {
    id: 'pyth-leg', title: 'Pythagorean Theorem: Find a Leg', unit: 6, lessons: [],
    analogy: 'Same ladder: this time you know how long the ladder is and how far its foot is from the wall. How high up the wall does it reach?',
    vars: PYV, unknown: 'b', formula: PYF,
    gen: function (R) {
      if (R.chance(0.7)) { var t = R.pick(TRIPLES); return { a: t[0], c: Math.round(Math.sqrt(t[0] * t[0] + t[1] * t[1])) }; }
      for (var i = 0; i < 50; i++) { var a = R.int(2, 9), c = R.int(a + 2, 13), b = Math.sqrt(c * c - a * a); if (b !== Math.round(b) && b / a < 5) return { a: a, c: c }; }
      return { a: 4, c: 9 };
    },
    calc: function (n) { n.a2 = n.a * n.a; n.c2 = n.c * n.c; n.b2 = n.c2 - n.a2; var b = Math.sqrt(n.b2); n.exact = Math.abs(b - Math.round(b)) < 1e-9; n.b = n.exact ? Math.round(b) : r10(b); n.bTrue = b; return n; },
    ok: function (n) { return n.a > 0 && n.c > n.a && n.c <= 50 && n.bTrue / n.a < 6 && n.a / n.bTrue < 6; },
    build: function (n) { return pythTri({ a: n.a, b: n.bTrue, c: n.c, exact: n.exact, bShow: n.b }, 'b'); },
    pic: function (n) { return this.build(n).svg; },
    alt: function (n) { return this.build(n).alt; },
    see: function (n) { return 'This right triangle has one leg of ' + num(n.a) + ' and a hypotenuse (the long side, across from the square corner) of ' + num(n.c) + '. We want the other leg, ' + I('b') + '.'; },
    key: function () { return [{ v: ['a'], t: I('a') + ' is the <b>leg</b> we know.' }, { v: ['b'], t: I('b') + ' is the <b>leg</b> we want.' }, { v: ['c'], t: I('c') + ' is the <b>hypotenuse</b>, the longest side, across from the right angle.' }]; },
    solve: function (n) {
      var st = [
        { say: 'Square the numbers', tell: 'Square the numbers you know: ' + num(n.a) + SQ + ' = ' + num(n.a2) + ' and ' + num(n.c) + SQ + ' = ' + num(n.c2) + '.', L: num(n.a2) + ' + ' + I('b') + SQ, R: num(n.c2) },
        { say: 'Subtract ' + num(n.a2) + ' from both sides', L: I('b') + SQ, R: num(n.c2) + ' − ' + num(n.a2) },
        { say: 'Subtract', L: I('b') + SQ, R: num(n.b2) },
        { say: 'Undo the square: take the square root of both sides', L: I('b'), R: sqrt(num(n.b2)) }
      ];
      if (n.exact) st.push({ say: 'Find the square root', tell: num(n.b) + ' · ' + num(n.b) + ' = ' + num(n.b2) + ', so √' + num(n.b2) + ' = ' + num(n.b) + '.', L: I('b'), R: num(n.b) });
      else st.push({ say: 'Use a calculator, then round to the nearest tenth', tell: '√' + num(n.b2) + ' is not a whole number. A calculator shows ' + n.bTrue.toFixed(3) + '…, which rounds to ' + num(n.b) + '.', L: I('b'), E: '≈', R: num(n.b) });
      return st;
    },
    answer: function (n) { return I('b') + (n.exact ? ' = ' : ' ≈ ') + num(n.b); },
    check: function (n) {
      var t = n.exact ? num(n.a) + SQ + ' + ' + num(n.b) + SQ + ' = ' + num(n.a2) + ' + ' + num(n.b2) + ' = ' + num(n.c2) + ' = ' + num(n.c) + SQ + '. ✓'
        : num(n.a) + SQ + ' + ' + num(n.b) + SQ + ' ≈ ' + num(n.a2) + ' + ' + num(n.b * n.b, 2) + ' = ' + num(n.a2 + n.b * n.b, 2) + ', very close to ' + num(n.c) + SQ + ' = ' + num(n.c2) + ' (it is off a little because we rounded). ✓';
      return { say: 'A leg must be shorter than the hypotenuse: ' + num(n.b) + ' is shorter than ' + num(n.c) + '. ✓ Test it: ' + t, fly: num(n.b) };
    },
    why: { build: function (n) { return pythWhy({ a: n.a, b: n.bTrue, a2: n.a2, b2: n.b2, c2: n.c2 }); }, pic: function (n) { return this.build(n).svg; }, scenes: function (n) { return pythScenes({ a2: n.a2, b2: n.b2, c2: n.c2 }); } }
  };

  /* =====================================================================================
     2. TRIANGLE SUM (180°): find the third angle
     ===================================================================================== */
  function triPts(A, B, w, h, m) {
    var ra = A * Math.PI / 180, rb = B * Math.PI / 180, rc = Math.PI - ra - rb, ac = Math.sin(rb) / Math.sin(rc);
    var pa = [0, 0], pb = [1, 0], pc = [ac * Math.cos(ra), ac * Math.sin(ra)];
    var xs = [0, 1, pc[0]], x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y1 = pc[1];
    var sc = Math.min((w - 2 * m) / (x1 - x0), (h - 2 * m) / y1), ox = (w - sc * (x1 - x0)) / 2, oy = (h - sc * y1) / 2;
    function P(p) { return [ox + (p[0] - x0) * sc, oy + (y1 - p[1]) * sc]; }
    return { A: P(pa), B: P(pb), C: P(pc), sc: sc };
  }
  function dist(p, q) { return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])); }
  function triCorners(n, t) {
    var g = n.C, short = Math.min(dist(t.A, t.B), dist(t.B, t.C), dist(t.A, t.C));
    return { r: Math.min(36, short * 0.3), sp: { A: [0, n.A], B: [180 - n.B, 180], C: [180 + n.A, 360 - n.B] }, bis: { A: n.A / 2, B: 180 - n.B / 2, C: 270 + (n.A - n.B) / 2 }, short: short, g: g };
  }
  function triBuild(n) {
    var W = 360, H = 280, t = triPts(n.A, n.B, W, H, 34), cr = triCorners(n, t), P = new Placer(W, H), svg = '';
    svg += K.poly([t.A, t.B, t.C], { w: 3, d: 1 });
    P.seg(t.A[0], t.A[1], t.B[0], t.B[1]).seg(t.B[0], t.B[1], t.C[0], t.C[1]).seg(t.C[0], t.C[1], t.A[0], t.A[1]);
    ['A', 'B', 'C'].forEach(function (v) {
      var p = t[v], sp = cr.sp[v], ang = n[v], bis = cr.bis[v];
      svg += K.wedge(p[0], p[1], cr.r, sp[0], sp[1], { v: v, fop: 0.5 });
      var dl = Math.max(cr.r + 15, 16 / Math.sin(ang * Math.PI / 360)), q = K.at(p[0], p[1], dl, bis), txt = num(ang) + '°';
      P.add(tbox(q[0], q[1], tw(txt, 16), 20, 'middle'), v + '-ang');
      svg += K.text(q[0], q[1], v === 'C' ? K.ts('', { ans: num(n.C) + '°', v: 'C' }) : K.ts(txt, { v: v, src: v }), { size: 16 });
      var o = K.at(p[0], p[1], -17, bis);
      P.add(tbox(o[0], o[1], 14, 20, 'middle'), v);
      svg += K.text(o[0], o[1], K.ts(v, { v: v }), { size: 18, italic: 1 });
    });
    var alt = 'Triangle ABC. Angle A measures ' + num(n.A) + ' degrees and angle B measures ' + num(n.B) + ' degrees. Angle C is marked with a question mark.';
    return { svg: K.svg(W, H, svg, alt), boxes: P.boxes, W: W, H: H, geo: t, alt: alt, r: cr.r };
  }
  function triWhy(n) {
    var W = 360, t = triPts(n.A, n.B, 330, 190, 16), cr = triCorners(n, t), svg = '', boxes = [], r = cr.r;
    var Px = W / 2, Py = 190 + r + 46, H = Py + 78, cols = { A: C.blue, B: C.yellow, C: C.pink }, rot = { A: 0, B: 0, C: 180 };
    t = { A: [t.A[0] + 15, t.A[1]], B: [t.B[0] + 15, t.B[1]], C: [t.C[0] + 15, t.C[1]] };
    svg += K.poly([t.A, t.B, t.C], { w: 3, stroke: K.NEUT, d: 1 });
    svg += K.line(Px - 160, Py, Px + 160, Py, { stroke: K.INK, w: 3, ws: 2 }) + K.dot(Px, Py, { r: 4, ws: 2 });
    ['A', 'B', 'C'].forEach(function (v) {
      var p = t[v], sp = cr.sp[v], out = K.at(0, 0, -16, cr.bis[v]);
      svg += K.wedge(p[0], p[1], r, sp[0], sp[1], { fill: cols[v], fop: 0.75, stroke: cols[v], w: 1.5, wt: [[0, K.still(p[0], p[1])], [1, K.move(p[0], p[1], p[0] + out[0], p[1] + out[1], 0)], [2, K.move(p[0], p[1], Px, Py, rot[v])]] });
      var dl = Math.max(r + 14, 16 / Math.sin(n[v] * Math.PI / 360)), q = K.at(p[0], p[1], dl, cr.bis[v]);
      svg += K.text(q[0], q[1], num(n[v]) + '°', { size: 15, fill: cols[v], wh: 1 });
      var lv = v === 'A' ? n.A / 2 : v === 'B' ? 180 - n.B / 2 : n.A + n.C / 2, lq = K.at(Px, Py, r + 24, lv);
      boxes.push(tbox(lq[0], lq[1], tw(num(n[v]) + '°', 15), 19, 'middle'));
      svg += K.text(lq[0], lq[1], num(n[v]) + '°', { size: 15, fill: cols[v], ws: 2, style: 'transition-delay:1.1s' });
    });
    svg += K.text(Px, Py + 26, 'A straight line is 180°', { size: 16, ws: 3 });
    var eq = '<tspan fill="' + C.blue + '">' + num(n.A) + '°</tspan> + <tspan fill="' + C.yellow + '">' + num(n.B) + '°</tspan> + <tspan fill="' + C.pink + '">' + num(n.C) + '°</tspan> = 180°';
    svg += K.text(Px, Py + 52, eq, { size: 18, ws: 3 });
    boxes.push(tbox(Px, Py + 26, tw('A straight line is 180°', 16), 20, 'middle'), tbox(Px, Py + 52, tw('50° + 60° + 70° = 180°', 18), 22, 'middle'));
    var alt = 'Triangle ABC with its three corners colored: blue at A, yellow at B, and pink at C.';
    return { svg: K.svg(W, H, svg, alt), boxes: boxes, W: W, H: H, geo: { P: [Px, Py], r: r, t: t } };
  }
  F['tri-sum'] = {
    id: 'tri-sum', title: 'Triangle Sum Theorem: Find the Third Angle', unit: 5, lessons: ['5.1'],
    analogy: 'A triangle’s three corners always fit together into a straight line, like three pizza slices that make half a pizza.',
    vars: { A: { sym: 'm∠' + I('A'), color: C.blue, unit: '°' }, B: { sym: 'm∠' + I('B'), color: C.yellow, unit: '°' }, C: { sym: 'm∠' + I('C'), color: C.pink, unit: '°' } },
    unknown: 'C',
    formula: { L: [{ v: 'A' }, ' + ', { v: 'B' }, ' + ', { v: 'C' }], R: ['180°'] },
    gen: function (R) { var A = R.int(30, 95), B = R.int(30, 150 - A); return { A: A, B: B }; },
    calc: function (n) { n.C = 180 - n.A - n.B; return n; },
    ok: function (n) { return n.A >= 15 && n.B >= 15 && n.C >= 15; },
    build: triBuild,
    pic: function (n) { return triBuild(n).svg; },
    alt: function (n) { return triBuild(n).alt; },
    see: function (n) { return 'Triangle ' + I('ABC') + ' has two angles we know: m∠' + I('A') + ' = ' + num(n.A) + '° and m∠' + I('B') + ' = ' + num(n.B) + '°. We want m∠' + I('C') + ', the third angle.'; },
    key: function () { return [{ v: ['A'], t: 'm∠' + I('A') + ' is the angle at corner ' + I('A') + '.' }, { v: ['B'], t: 'm∠' + I('B') + ' is the angle at corner ' + I('B') + '.' }, { v: ['C'], t: 'm∠' + I('C') + ' is the angle at corner ' + I('C') + ', the one we want. All three add up to 180°.' }]; },
    solve: function (n) {
      var s = n.A + n.B;
      return [
        { say: 'Add the two angles you know', tell: 'Add the two angles you know: ' + num(n.A) + '° + ' + num(n.B) + '° = ' + num(s) + '°.', L: num(s) + '° + m∠' + I('C'), R: '180°' },
        { say: 'Subtract ' + num(s) + '° from both sides', L: 'm∠' + I('C'), R: '180° − ' + num(s) + '°' },
        { say: 'Subtract', L: 'm∠' + I('C'), R: num(n.C) + '°' }
      ];
    },
    answer: function (n) { return 'm∠' + I('C') + ' = ' + num(n.C) + '°'; },
    check: function (n) {
      var big = Math.max(n.A, n.B, n.C), cnt = [n.A, n.B, n.C].filter(function (x) { return x === big; }).length, who = n.A === big ? 'A' : n.B === big ? 'B' : 'C';
      var opp = { A: 'BC', B: 'AC', C: 'AB' }[who];
      return { say: num(n.A) + '° + ' + num(n.B) + '° + ' + num(n.C) + '° = 180°. ✓' + (cnt === 1 ? ' And the biggest angle, ∠' + I(who) + ' (' + num(big) + '°), is across from the longest side, <span class="ov">' + opp + '</span>, just like in the picture.' : ''), fly: num(n.C) + '°' };
    },
    why: {
      build: triWhy, pic: function (n) { return triWhy(n).svg; },
      scenes: function (n) {
        return [
          { say: 'Color the three corners of the triangle: ' + num(n.A) + '°, ' + num(n.B) + '°, and ' + num(n.C) + '°.', alt: 'The triangle with its three corners colored blue, yellow, and pink.' },
          { say: 'Tear the three corners off the triangle.', alt: 'The three colored corners pull away from the triangle.' },
          { say: 'Put the corners side by side at one point on a straight line. Corner ' + I('C') + ' turns upside down to fit.', alt: 'The three corners sit side by side on a straight line, meeting at one point.' },
          { say: 'They fill the straight line exactly: no gaps and no overlaps. A straight line is 180°, so the three angles of ANY triangle add up to 180°.', alt: 'The three corners fill a straight line: ' + n.A + ' plus ' + n.B + ' plus ' + n.C + ' equals 180 degrees.' }
        ];
      }
    }
  };

  /* =====================================================================================
     3. POLYGON ANGLES: the sum (n − 2) · 180°, and each angle of a regular polygon
     ===================================================================================== */
  function polyPts(n, cx, cy, r) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(K.at(cx, cy, r, 270 - 180 / n + i * 360 / n));
    return out;
  }
  function dirDeg(p, q) { return Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI; }
  function polyBase(n, o) {
    var W = 360, H = 300, cx = 180, cy = 128, r = 106, V = polyPts(n, cx, cy, r), svg = '', P = new Placer(W, H), sides = n;
    svg += K.poly(V, { v: o.sideVar, w: 3.5, d: 1 });
    V.forEach(function (p, i) { var q = V[(i + 1) % n]; P.seg(p[0], p[1], q[0], q[1]); });
    V.forEach(function (p, i) {
      var nx = V[(i + 1) % n], pv = V[(i + n - 1) % n], a1 = dirDeg(p, nx), a2 = dirDeg(p, pv);
      while (a2 < a1) a2 += 360;
      if (o.corner === 'all') svg += K.wedge(p[0], p[1], 17, a1, a2, { v: o.cornerVar, fop: 0.6 });
      else if (o.corner === i) svg += K.wedge(p[0], p[1], 24, a1, a2, { v: o.cornerVar, fop: 0.65 });
      else svg += K.arc(p[0], p[1], 14, a1, a2, { stroke: K.MUTE, w: 1.5 });
      if (o.corner === i) {
        var bis = (a1 + a2) / 2, q = K.at(p[0], p[1], 46, bis), ans = (o.exact ? '' : '≈ ') + o.ans;
        P.add(tbox(q[0], q[1], tw(ans, 16), 20, 'middle'), 'corner');
        svg += K.text(q[0], q[1], K.ts('', { ans: ans, v: o.cornerVar }), { size: 16 });
      }
    });
    V.forEach(function (p, i) {
      var q = V[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ux = m[0] - cx, uy = m[1] - cy, L = Math.sqrt(ux * ux + uy * uy);
      ux /= L; uy /= L;
      if (o.ticks) svg += K.line(m[0] - ux * 6, m[1] - uy * 6, m[0] + ux * 6, m[1] + uy * 6, { v: o.sideVar, w: 2.5 });
      var t = [m[0] + ux * 17, m[1] + uy * 17];
      P.add(tbox(t[0], t[1], tw(String(i + 1), 13), 15, 'middle'), 'side');
      svg += K.text(t[0], t[1], K.ts(String(i + 1), { v: o.sideVar }), { size: 13 });
    });
    return { W: W, H: H, V: V, svg: svg, P: P, cx: cx, cy: cy, r: r };
  }
  function polyWhy(n, extra) {
    var b = polyBase(n.n, { sideVar: '', corner: -1 }), V = b.V, svg = '', N = n.n, fills = [C.teal, C.purple, C.orange, C.yellow, C.green, C.blue, C.pink], boxes = [];
    svg += K.poly(V, { stroke: K.NEUT, w: 3.5, d: 1 });
    V.forEach(function (p, i) { var nx = V[(i + 1) % N], pv = V[(i + N - 1) % N], a1 = dirDeg(p, nx), a2 = dirDeg(p, pv); while (a2 < a1) a2 += 360; if (extra) svg += K.wedge(p[0], p[1], 17, a1, a2, { fill: C.pink, fop: 0.75, ws: 4 }); });
    for (var i = 0; i < N - 2; i++) {
      var t = [V[0], V[i + 1], V[i + 2]], cxx = (t[0][0] + t[1][0] + t[2][0]) / 3, cyy = (t[0][1] + t[1][1] + t[2][1]) / 3;
      svg += K.poly(t, { fill: fills[i % fills.length], fop: 0.32, stroke: 'none', ws: 2, style: 'transition-delay:' + (i * 0.15) + 's' });
      boxes.push(tbox(cxx, cyy, tw(String(i + 1), 15), 18, 'middle'));
      svg += K.text(cxx, cyy, String(i + 1), { size: 15, ws: 2, style: 'transition-delay:' + (i * 0.15) + 's' });
    }
    for (var j = 2; j <= N - 2; j++) svg += K.line(V[0][0], V[0][1], V[j][0], V[j][1], { stroke: K.INK, w: 2.5, ws: 1 });
    svg += K.dot(V[0][0], V[0][1], { r: 6, fill: C.pink, ws: 1 });
    var y = 272, s1 = num(N - 2) + ' triangles · 180° = ' + num(n.S) + '°';
    svg += K.text(180, y, s1, { size: 18, ws: 3, wh: extra ? 4 : null });
    var b1 = tbox(180, y, tw(s1, 18), 22, 'middle'); b1.name = 'alt3'; boxes.push(b1);
    if (extra) { var s2 = num(n.S) + '° ÷ ' + N + (n.exact ? ' = ' : ' ≈ ') + num(n.E) + '° each'; svg += K.text(180, y, s2, { size: 18, ws: 4 }); var b2 = tbox(180, y, tw(s2, 18), 22, 'middle'); b2.name = 'alt4'; boxes.push(b2); }
    var alt = 'A ' + NAMES[N] + ' with ' + N + ' sides.';
    return { svg: K.svg(b.W, b.H, svg, alt), boxes: boxes, W: b.W, H: b.H };
  }
  function polyScenes(n) {
    var nm = NAMES[n.n];
    return [
      { say: 'Here is the ' + nm + '. It has ' + n.n + ' sides and ' + n.n + ' corners.', alt: 'A ' + nm + ' with ' + n.n + ' sides.' },
      { say: 'Pick one corner. From that corner, draw every diagonal you can (a diagonal joins two corners that are not next to each other).', alt: 'Diagonals drawn from one corner to every corner that is not next to it.' },
      { say: 'The diagonals cut the ' + nm + ' into ' + (n.n - 2) + ' triangles. That is always 2 fewer triangles than sides: ' + I('n') + ' − 2.', alt: 'The ' + nm + ' is cut into ' + (n.n - 2) + ' numbered triangles.' },
      { say: 'Each triangle has 180°, and together the triangles’ corners fill the ' + nm + '’s corners exactly. So the sum is (' + n.n + ' − 2) · 180° = ' + (n.n - 2) + ' · 180° = ' + num(n.S) + '°.', alt: (n.n - 2) + ' triangles times 180 degrees equals ' + n.S + ' degrees.' }
    ];
  }
  var POLYV = { n: { sym: I('n'), color: C.blue }, S: { sym: I('S'), color: C.pink, unit: '°' } };
  F['poly-sum'] = {
    id: 'poly-sum', title: 'Polygon Angle Sum: (n − 2) · 180°', unit: 7, lessons: ['7.8'],
    analogy: 'Every polygon can be cut into triangles, like slicing a sheet pizza from one corner. Count the triangles and you know the angles.',
    vars: POLYV, unknown: 'S',
    formula: { L: [{ v: 'S' }], R: ['(', { v: 'n' }, ' − 2) · 180°'] },
    gen: function (R) { return { n: R.pick([5, 6, 7, 8, 9, 10]) }; },
    calc: function (n) { n.S = (n.n - 2) * 180; return n; },
    ok: function (n) { return n.n >= 5 && n.n <= 12 && n.n === Math.round(n.n); },
    build: function (n) {
      var b = polyBase(n.n, { sideVar: 'n', cornerVar: 'S', corner: 'all' }), svg = b.svg;
      var t1 = 'n = ' + n.n, t2 = 'S = ' + num(n.S) + '°';
      b.P.add(tbox(100, 276, tw(t1, 17), 21, 'middle'), 'n'); b.P.add(tbox(258, 276, tw(t2, 17), 21, 'middle'), 'S');
      svg += K.label(100, 276, 'n', String(n.n), { v: 'n' }) + K.label(258, 276, 'S', '', { v: 'S', ans: '= ' + num(n.S) + '°' });
      var alt = 'A ' + NAMES[n.n] + ' with its ' + n.n + ' sides numbered 1 to ' + n.n + ' and its ' + n.n + ' inside corners shaded. Below it: n = ' + n.n + ' and S = unknown.';
      return { svg: K.svg(b.W, b.H, svg, alt), boxes: b.P.boxes, W: b.W, H: b.H, geo: { V: b.V }, alt: alt };
    },
    pic: function (n) { return this.build(n).svg; },
    alt: function (n) { return this.build(n).alt; },
    see: function (n) { return 'This is a <b>' + NAMES[n.n] + '</b>. It has ' + n.n + ' sides and ' + n.n + ' inside (interior) angles. We want the sum of all ' + n.n + ' angles added together.'; },
    key: function (n) { return [{ v: ['n'], t: I('n') + ' is the number of sides. Count them: ' + n.n + '.' }, { v: ['S'], t: I('S') + ' is the <b>sum</b>: all ' + n.n + ' inside angles added together.' }]; },
    solve: function (n) {
      return [
        { say: 'Parentheses first: subtract', L: I('S'), R: num(n.n - 2) + ' · 180°' },
        { say: 'Multiply', L: I('S'), R: num(n.S) + '°' }
      ];
    },
    answer: function (n) { return I('S') + ' = ' + num(n.S) + '°'; },
    check: function (n) { var avg = r10(n.S / n.n); return { say: num(n.S) + '° ÷ ' + n.n + ' ' + (avg === n.S / n.n ? '=' : '≈') + ' ' + num(avg) + '°, so each corner is about ' + num(avg) + '° on average. That is more than a square corner (90°) and less than a straight line (180°), just like the corners in the picture. ✓', fly: num(n.S) + '°' }; },
    why: { build: function (n) { return polyWhy(n, false); }, pic: function (n) { return polyWhy(n, false).svg; }, scenes: polyScenes }
  };

  F['poly-each'] = {
    id: 'poly-each', title: 'Each Angle of a Regular Polygon', unit: 7, lessons: ['7.8'],
    analogy: 'A regular polygon shares its angle total equally, like cutting a cake into same-size pieces.',
    vars: { n: { sym: I('n'), color: C.blue }, E: { sym: 'each angle', color: C.pink, unit: '°' } }, unknown: 'E',
    formula: { L: [{ v: 'E' }], R: ['(', { v: 'n' }, ' − 2) · 180° ÷ ', { v: 'n' }] },
    gen: function (R) { return { n: R.pick([5, 6, 8, 9, 10, 12, 5, 6, 8, 10, 7]) }; },
    calc: function (n) { n.S = (n.n - 2) * 180; n.exact = n.S % n.n === 0; n.E = n.exact ? n.S / n.n : r10(n.S / n.n); n.Etrue = n.S / n.n; return n; },
    ok: function (n) { return n.n >= 3 && n.n <= 12 && n.n === Math.round(n.n); },
    build: function (n) {
      var b = polyBase(n.n, { sideVar: 'n', cornerVar: 'E', corner: 1, ticks: true, ans: num(n.E) + '°', exact: n.exact }), svg = b.svg, t1 = 'n = ' + n.n;
      b.P.add(tbox(180, 276, tw(t1, 17), 21, 'middle'), 'n');
      svg += K.label(180, 276, 'n', String(n.n), { v: 'n' });
      var alt = 'A regular ' + NAMES[n.n] + ' with ' + n.n + ' congruent sides (tick marks) and ' + n.n + ' congruent angles. One angle is shaded and marked with a question mark. Below it: n = ' + n.n + '.';
      return { svg: K.svg(b.W, b.H, svg, alt), boxes: b.P.boxes, W: b.W, H: b.H, geo: { V: b.V }, alt: alt };
    },
    pic: function (n) { return this.build(n).svg; },
    alt: function (n) { return this.build(n).alt; },
    see: function (n) { return 'This is a <b>regular ' + NAMES[n.n] + '</b>: ' + n.n + ' sides, all ≅ (see the tick marks), and ' + n.n + ' angles, all ≅. We want the size of each angle.'; },
    key: function (n) { return [{ v: ['n'], t: I('n') + ' is the number of sides: ' + n.n + '.' }, { v: ['E'], t: '<b>each angle</b> is the size of ONE inside angle. They are all ≅, so they are all the same size.' }]; },
    solve: function (n) {
      return [
        { say: 'Parentheses first: subtract', L: 'each angle', R: num(n.n - 2) + ' · 180° ÷ ' + n.n },
        { say: 'Multiply', tell: 'Multiply: ' + num(n.n - 2) + ' · 180° = ' + num(n.S) + '°. That is the sum of all ' + n.n + ' angles.', L: '', R: num(n.S) + '° ÷ ' + n.n },
        n.exact ? { say: 'Divide', L: '', R: num(n.E) + '°' } : { say: 'Divide, then round to the nearest tenth', tell: num(n.S) + ' ÷ ' + n.n + ' = ' + n.Etrue.toFixed(3) + '…, which rounds to ' + num(n.E) + '°.', L: '', E: '≈', R: num(n.E) + '°' }
      ];
    },
    answer: function (n) { return 'Each angle ' + (n.exact ? '= ' : '≈ ') + num(n.E) + '°'; },
    check: function (n) {
      return { say: n.n + ' angles of ' + num(n.E) + '° make ' + n.n + ' · ' + num(n.E) + '° ' + (n.exact ? '= ' : '≈ ') + num(n.exact ? n.S : r10(n.n * n.E)) + '°, ' + (n.exact ? 'the same as' : 'very close to') + ' the sum (' + n.n + ' − 2) · 180° = ' + num(n.S) + '°' + (n.exact ? '' : ' (off a little because we rounded)') + '. ✓', fly: (n.exact ? '' : '≈ ') + num(n.E) + '°' };
    },
    why: {
      build: function (n) { return polyWhy(n, true); }, pic: function (n) { return polyWhy(n, true).svg; },
      scenes: function (n) {
        var s = polyScenes(n);
        s.push({ say: 'Regular means all ' + n.n + ' angles are ≅. Share the ' + num(n.S) + '° equally: ' + num(n.S) + '° ÷ ' + n.n + (n.exact ? ' = ' : ' ≈ ') + num(n.E) + '° for each angle.', alt: 'All ' + n.n + ' corners are shaded the same. ' + n.S + ' divided by ' + n.n + ' is ' + (n.exact ? '' : 'about ') + n.E + ' degrees each.' });
        return s;
      }
    }
  };

  /* =====================================================================================
     4. SLOPE m = (y₂ − y₁) ÷ (x₂ − x₁)
     5. DISTANCE and MIDPOINT on the coordinate plane
     ===================================================================================== */
  var XYV = {
    x1: { sym: I('x') + '<sub>1</sub>', color: C.blue }, y1: { sym: I('y') + '<sub>1</sub>', color: C.green },
    x2: { sym: I('x') + '<sub>2</sub>', color: C.blue }, y2: { sym: I('y') + '<sub>2</sub>', color: C.green }
  };
  function xyv(extra, col, sym, unit) { var o = {}, k; for (k in XYV) o[k] = XYV[k]; o[extra] = { sym: sym, color: col, unit: unit || '' }; return o; }
  function twoPts(R, minRun) {
    for (var i = 0; i < 200; i++) {
      var x1 = R.int(-5, 5), x2 = R.int(-5, 5), y1 = R.int(-5, 5), y2 = R.int(-5, 5);
      if (Math.abs(x2 - x1) >= (minRun || 1) && Math.abs(y2 - y1) >= 1 && Math.abs(x2 - x1) <= 8 && Math.abs(y2 - y1) <= 8) return { x1: x1, y1: y1, x2: x2, y2: y2 };
    }
    return { x1: 1, y1: 2, x2: 4, y2: 4 };
  }
  /* the grid with two points, the run and rise legs, and the point labels */
  function gridBase(n, o) {
    var W = 360, H = 320, bd = bounds([n.x1, n.x2], [n.y1, n.y2], 6), G = K.plane({ x0: bd.x0, x1: bd.x1, y0: bd.y0, y1: bd.y1, w: W, h: H, pad: 16, sepNums: true });
    var A = [G.X(n.x1), G.Y(n.y1)], B = [G.X(n.x2), G.Y(n.y2)], Q = [G.X(n.x2), G.Y(n.y1)], P = new Placer(W, H), svg = G.svg;
    if (bd.y0 <= 0 && bd.y1 >= 0) P.seg(G.X(bd.x0), G.Y(0), G.X(bd.x1), G.Y(0));
    if (bd.x0 <= 0 && bd.x1 >= 0) P.seg(G.X(0), G.Y(bd.y0), G.X(0), G.Y(bd.y1));
    return { W: W, H: H, G: G, A: A, B: B, Q: Q, P: P, svg: svg, bd: bd, ticks: function () { return tickSvg(G, P); } };
  }
  /* the axis numbers, minus any that a label covers (call after every label is placed) */
  function tickSvg(G, P) {
    var out = '';
    G.nums.forEach(function (t) {
      var b = tbox(t[0], t[1], tw(t[2], 11) + 2, 13, t[3]);
      if (P.boxes.some(function (o) { return o.name !== 'tick' && boxBox(b, o) < 2; })) return;
      P.add(b, 'tick'); out += t[4];
    });
    return out;
  }
  function legs(g, n, o) {
    var svg = '', A = g.A, B = g.B, Q = g.Q, P = g.P, run = n.x2 - n.x1, rise = n.y2 - n.y1;
    svg += K.line(A[0], A[1], Q[0], Q[1], { v: 'x1 x2', w: 4, d: 1, op: o.op }) + K.line(Q[0], Q[1], B[0], B[1], { v: 'y1 y2', w: 4, d: 1, op: o.op });
    P.seg(A[0], A[1], Q[0], Q[1]).seg(Q[0], Q[1], B[0], B[1]);
    if (o.right) svg += K.right(Q, [sgn(A[0] - Q[0]), 0], [0, sgn(B[1] - Q[1])], 11, { stroke: K.MUTE });
    if (o.words) {
      var ry = Q[1] + (rise > 0 ? 15 : -15), rx = (A[0] + Q[0]) / 2, c1 = P.put([{ x: rx, y: ry }, { x: rx, y: ry + (rise > 0 ? 12 : -12) }], tw('run', 15), 18, 'run');
      svg += K.text(c1.x, c1.y, K.ts('run', { v: 'x1 x2' }), { size: 15 });
      var sx = Q[0] + (run > 0 ? 9 : -9), sy = (Q[1] + B[1]) / 2, c2 = P.put([{ x: sx, y: sy, anchor: run > 0 ? 'start' : 'end' }, { x: sx, y: sy + 14, anchor: run > 0 ? 'start' : 'end' }], tw('rise', 15), 18, 'rise');
      svg += K.text(c2.x, c2.y, K.ts('rise', { v: 'y1 y2' }), { size: 15 });
    }
    return svg;
  }
  function ptLabels(g, n) {
    var svg = '', P = g.P;
    [['A', g.A, n.x1, n.y1, 'x1', 'y1'], ['B', g.B, n.x2, n.y2, 'x2', 'y2']].forEach(function (p) {
      var w = tw('A(' + num(p[2]) + ', ' + num(p[3]) + ')', 15), c = P.put(around(p[1][0], p[1][1], 12), w, 19, p[0]);
      svg += K.text(c.x, c.y, ptLabel(p[0], p[2], p[3], p[4], p[5]), { size: 15, anchor: c.anchor });
    });
    svg += K.dot(g.A[0], g.A[1]) + K.dot(g.B[0], g.B[1]);
    return svg;
  }
  function slopeText(n) {
    var rise = n.y2 - n.y1, run = n.x2 - n.x1, g = KFORM.K.gcd(rise, run), s = sgn(rise) * sgn(run), a = Math.abs(rise) / g, b = Math.abs(run) / g;
    return { html: (s < 0 ? '−' : '') + (b === 1 ? a : frac(a, b)), txt: (s < 0 ? '−' : '') + (b === 1 ? a : a + '/' + b), g: g, a: a, b: b, s: s };
  }
  F['slope'] = {
    id: 'slope', title: 'Slope of a Line', unit: 3, lessons: ['3.5'],
    analogy: 'Slope is how steep a ramp is: how far it goes up (the rise) for each step across (the run).',
    vars: xyv('m', C.pink, I('m')), unknown: 'm',
    formula: { L: [{ v: 'm' }], R: [{ fr: [[{ v: 'y2' }, ' − ', { v: 'y1', p: 1 }], [{ v: 'x2' }, ' − ', { v: 'x1', p: 1 }]] }] },
    gen: function (R) { return twoPts(R, 1); },
    calc: function (n) { n.rise = n.y2 - n.y1; n.run = n.x2 - n.x1; n.m = n.rise / n.run; n.mt = slopeText(n); return n; },
    ok: function (n) { return n.x1 !== n.x2 && n.y1 !== n.y2 && Math.abs(n.x1) <= 9 && Math.abs(n.x2) <= 9 && Math.abs(n.y1) <= 9 && Math.abs(n.y2) <= 9; },
    build: function (n, why) {
      var g = gridBase(n), P = g.P, svg = g.svg, bd = g.bd, G = g.G;
      var ends = clip([n.x1, n.y1], [n.run, n.rise], bd.x0, bd.x1, bd.y0, bd.y1), E0 = [G.X(ends[0][0]), G.Y(ends[0][1])], E1 = [G.X(ends[1][0]), G.Y(ends[1][1])];
      svg += K.line(E0[0], E0[1], E1[0], E1[1], { v: why ? '' : 'm', stroke: why ? C.pink : null, w: 3.5, d: 1 });
      P.seg(E0[0], E0[1], E1[0], E1[1]);
      if (why) return { g: g, svg: svg + g.ticks(), E0: E0, E1: E1 };
      svg += legs(g, n, { words: true });
      svg += ptLabels(g, n);
      var lab = 'm = ' + n.mt.txt, w = tw(lab, 17), ux = E1[0] - E0[0], uy = E1[1] - E0[1], L = Math.sqrt(ux * ux + uy * uy), nx = -uy / L, ny = ux / L, cands = [];
      [0.12, 0.88, 0.2, 0.8, 0.06, 0.94, 0.3, 0.7, 0.5].forEach(function (t) { [1, -1, 1.8, -1.8].forEach(function (sd) { var x = E0[0] + ux * t + nx * 16 * sd, y = E0[1] + uy * t + ny * 16 * sd; cands.push({ x: x, y: y, anchor: nx * sd > 0.3 ? 'start' : nx * sd < -0.3 ? 'end' : 'middle' }); }); });
      var c = P.put(cands, w, 21, 'm');
      svg += K.label(c.x, c.y, 'm', '', { v: 'm', anchor: c.anchor, ans: '= ' + n.mt.txt }) + g.ticks();
      var alt = 'A coordinate grid. A line goes through A(' + num(n.x1) + ', ' + num(n.y1) + ') and B(' + num(n.x2) + ', ' + num(n.y2) + '). From A, a run goes ' + (n.run > 0 ? 'right ' : 'left ') + Math.abs(n.run) + ', then a rise goes ' + (n.rise > 0 ? 'up ' : 'down ') + Math.abs(n.rise) + ' to B. The slope m is unknown.';
      return { svg: K.svg(g.W, g.H, svg, alt), boxes: P.boxes, W: g.W, H: g.H, geo: { A: g.A, B: g.B, E0: E0, E1: E1, u: G.u }, alt: alt };
    },
    pic: function (n) { return this.build(n).svg; },
    alt: function (n) { return this.build(n).alt; },
    see: function (n) { return 'A line goes through A(' + num(n.x1) + ', ' + num(n.y1) + ') and B(' + num(n.x2) + ', ' + num(n.y2) + '). How steep is it? From A, go ' + (n.run > 0 ? 'right' : 'left') + ' (the <b>run</b>), then ' + (n.rise > 0 ? 'up' : 'down') + ' (the <b>rise</b>) to reach B.'; },
    key: function () { return [{ v: ['y2', 'y1'], t: I('y') + '<sub>2</sub> and ' + I('y') + '<sub>1</sub> are the y-coordinates (up and down). Subtract them to get the <b>rise</b>.' }, { v: ['x2', 'x1'], t: I('x') + '<sub>2</sub> and ' + I('x') + '<sub>1</sub> are the x-coordinates (left and right). Subtract them to get the <b>run</b>.' }, { v: ['m'], t: I('m') + ' is the <b>slope</b> of the line.' }]; },
    plug: function (n) { return 'A is point 1 and B is point 2. Each coordinate slides into its spot: the y’s go on top, and the x’s go on the bottom, in the same order.'; },
    solve: function (n) {
      var t = n.mt, st = [{ say: 'Subtract: rise on top, run on the bottom', tell: 'Rise: ' + num(n.y2) + ' − ' + par(n.y1) + ' = ' + num(n.rise) + '. Run: ' + num(n.x2) + ' − ' + par(n.x1) + ' = ' + num(n.run) + '.', L: I('m'), R: frac(num(n.rise), num(n.run)) }];
      var why = [];
      if (t.g > 1) why.push('divide the top and the bottom by ' + t.g);
      if (n.run < 0 && n.rise < 0) why.push('a negative divided by a negative is positive');
      else if (n.run < 0) why.push('a positive divided by a negative is negative');
      if (t.b === 1 && t.g === 1 && Math.abs(n.run) === 1) why.push('a number divided by 1 is just that number');
      if (why.length) st.push({ say: 'Simplify', tell: 'Simplify: ' + why.join(', and ') + '.', L: I('m'), R: t.html });
      return st;
    },
    answer: function (n) { return I('m') + ' = ' + n.mt.html; },
    check: function (n) {
      var up = n.m > 0, t = n.mt;
      return { say: 'The line goes ' + (up ? 'up' : 'down') + ' from left to right, so the slope should be ' + (up ? 'positive' : 'negative') + '. ' + I('m') + ' = ' + t.html + ' is ' + (up ? 'positive' : 'negative') + '. ✓ For every ' + t.b + ' step' + (t.b === 1 ? '' : 's') + ' right, the line goes ' + (up ? 'up ' : 'down ') + t.a + '.', fly: t.txt };
    },
    why: {
      build: function (n) {
        var self = F.slope, b = self.build(n, true), g = b.g, G = g.G, svg = b.svg, bd = g.bd, boxes = [];
        var run = n.run, rise = n.rise;
        function inside(t) { var xa = n.x1 + t * run, ya = n.y1 + t * rise, xb = xa + run, yb = ya + rise; return Math.min(xa, xb) >= bd.x0 && Math.max(xa, xb) <= bd.x1 && Math.min(ya, yb) >= bd.y0 && Math.max(ya, yb) <= bd.y1; }
        var ts = [1, -1, 0.5, -0.5, 1.5, -1.5].filter(inside), t1 = ts.length ? ts[0] : 0;
        var ghosts = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2].filter(function (t) { return inside(t) && t !== t1; });
        var A = g.A, Q = g.Q, B = g.B;
        function tri(op, col) {
          var s = K.line(A[0], A[1], Q[0], Q[1], { stroke: C.blue, w: 4, op: op }) + K.line(Q[0], Q[1], B[0], B[1], { stroke: C.green, w: 4, op: op });
          return s;
        }
        ghosts.forEach(function (t) { svg += K.g(tri(0.45), { ws: 2, wt: [[0, 'translate(' + r10(t * run * G.u) + 'px,' + r10(-t * rise * G.u) + 'px)']] }); });
        var ry = Q[1] + (rise > 0 ? 15 : -15), sx = Q[0] + (run > 0 ? 9 : -9);
        var lab = K.text((A[0] + Q[0]) / 2, ry, 'run ' + num(run), { size: 15, fill: C.blue }) + K.text(sx, (Q[1] + B[1]) / 2, 'rise ' + num(rise), { size: 15, fill: C.green, anchor: run > 0 ? 'start' : 'end' });
        svg += K.g(tri(1) + lab, { wt: [[0, 'translate(0px,0px)'], [1, 'translate(' + r10(t1 * run * G.u) + 'px,' + r10(-t1 * rise * G.u) + 'px)']] });
        svg += K.dot(A[0], A[1]) + K.dot(B[0], B[1]);
        var alt = 'The line with its rise and run triangle between A and B.';
        return { svg: K.svg(g.W, g.H, svg, alt), boxes: boxes, W: g.W, H: g.H, t1: t1, ghosts: ghosts };
      },
      pic: function (n) { return this.build(n).svg; },
      scenes: function (n) {
        var t = n.mt;
        return [
          { say: 'The rise-and-run triangle sits between A and B: run ' + num(n.run) + ', rise ' + num(n.rise) + '. Slope = rise ÷ run = ' + t.html + '.', alt: 'A right triangle under the line: a run of ' + n.run + ' and a rise of ' + n.rise + '.' },
          { say: 'Slide the same triangle along the line. It still fits the line exactly: run ' + num(n.run) + ', rise ' + num(n.rise) + '.', alt: 'The same triangle has slid to a new spot on the line and still fits it.' },
          { say: 'Anywhere you put it, the same triangle fits. A straight line is equally steep everywhere, so any two points on it give the same slope, ' + t.html + '.', alt: 'Copies of the triangle fit all along the line.' }
        ];
      }
    }
  };

  F['distance'] = {
    id: 'distance', title: 'Distance Formula', unit: 1, lessons: ['1.3'],
    analogy: 'The distance is how far a bird flies straight from one point to the other, instead of walking across and then up.',
    vars: xyv('d', C.pink, I('d')), unknown: 'd',
    formula: { L: [{ v: 'd' }], R: [{ rt: ['(', { v: 'x2' }, ' − ', { v: 'x1', p: 1 }, ')' + SQ + ' + (', { v: 'y2' }, ' − ', { v: 'y1', p: 1 }, ')' + SQ] }] },
    gen: function (R) {
      var dx, dy;
      if (R.chance(0.6)) { var t = R.pick([[3, 4], [4, 3], [6, 8], [8, 6]]); dx = t[0]; dy = t[1]; }
      else { for (var i = 0; i < 50; i++) { dx = R.int(1, 7); dy = R.int(1, 7); var d = Math.sqrt(dx * dx + dy * dy); if (d !== Math.round(d)) break; } }
      dx *= R.chance(0.5) ? -1 : 1; dy *= R.chance(0.5) ? -1 : 1;
      var x1 = R.int(Math.max(-6, -6 - dx), Math.min(6, 6 - dx)), y1 = R.int(Math.max(-6, -6 - dy), Math.min(6, 6 - dy));
      return { x1: x1, y1: y1, x2: x1 + dx, y2: y1 + dy };
    },
    calc: function (n) { n.run = n.x2 - n.x1; n.rise = n.y2 - n.y1; n.d2 = n.run * n.run + n.rise * n.rise; var d = Math.sqrt(n.d2); n.exact = Math.abs(d - Math.round(d)) < 1e-9; n.d = n.exact ? Math.round(d) : r10(d); n.dTrue = d; return n; },
    ok: function (n) { return n.x1 !== n.x2 && n.y1 !== n.y2 && Math.abs(n.x1) <= 9 && Math.abs(n.x2) <= 9 && Math.abs(n.y1) <= 9 && Math.abs(n.y2) <= 9; },
    build: function (n) {
      var g = gridBase(n), P = g.P, svg = g.svg, A = g.A, B = g.B, Q = g.Q;
      svg += legs(g, n, { right: true, words: true });
      svg += K.line(A[0], A[1], B[0], B[1], { v: 'd', w: 4.5, d: 1 }); P.seg(A[0], A[1], B[0], B[1]);
      svg += ptLabels(g, n);
      var ans = (n.exact ? '= ' : '≈ ') + num(n.d), w = tw('d ' + ans, 17), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, ux = B[0] - A[0], uy = B[1] - A[1], L = Math.sqrt(ux * ux + uy * uy), nx = -uy / L, ny = ux / L;
      if (nx * (Q[0] - mx) + ny * (Q[1] - my) > 0) { nx = -nx; ny = -ny; }
      var cands = [];
      [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8].forEach(function (t) { [14, 24, 36].forEach(function (d) { cands.push({ x: A[0] + ux * t + nx * d, y: A[1] + uy * t + ny * d, anchor: nx > 0.3 ? 'start' : nx < -0.3 ? 'end' : 'middle' }); }); });
      var c = P.put(cands, w, 21, 'd');
      svg += K.label(c.x, c.y, 'd', '', { v: 'd', anchor: c.anchor, ans: ans }) + g.ticks();
      var alt = 'A coordinate grid with A(' + num(n.x1) + ', ' + num(n.y1) + ') and B(' + num(n.x2) + ', ' + num(n.y2) + ') joined by a slanted segment d. A run of ' + Math.abs(n.run) + ' and a rise of ' + Math.abs(n.rise) + ' make a right triangle with it.';
      return { svg: K.svg(g.W, g.H, svg, alt), boxes: P.boxes, W: g.W, H: g.H, geo: { A: A, B: B, Q: Q, u: g.G.u }, alt: alt };
    },
    pic: function (n) { return this.build(n).svg; },
    alt: function (n) { return this.build(n).alt; },
    see: function (n) { return 'Two points on a grid: A(' + num(n.x1) + ', ' + num(n.y1) + ') and B(' + num(n.x2) + ', ' + num(n.y2) + '). How far apart are they? We want the distance ' + I('d') + ', the length of the slanted segment <span class="ov">AB</span>.'; },
    key: function () { return [{ v: ['x2', 'x1'], t: I('x') + '<sub>2</sub> and ' + I('x') + '<sub>1</sub>: subtract them to get the <b>run</b> (how far across).' }, { v: ['y2', 'y1'], t: I('y') + '<sub>2</sub> and ' + I('y') + '<sub>1</sub>: subtract them to get the <b>rise</b> (how far up or down).' }, { v: ['d'], t: I('d') + ' is the <b>distance</b>: the slanted side, AB.' }]; },
    plug: function () { return 'A is point 1 and B is point 2. Each coordinate slides into its spot. Put negative numbers in parentheses.'; },
    solve: function (n) {
      var st = [
        { say: 'Subtract inside each set of parentheses', tell: 'Run: ' + num(n.x2) + ' − ' + par(n.x1) + ' = ' + num(n.run) + '. Rise: ' + num(n.y2) + ' − ' + par(n.y1) + ' = ' + num(n.rise) + '.', L: I('d'), R: sqrt(par(n.run) + SQ + ' + ' + par(n.rise) + SQ) },
        { say: 'Square each one', tell: 'Square each one: ' + par(n.run) + SQ + ' = ' + num(n.run * n.run) + ' and ' + par(n.rise) + SQ + ' = ' + num(n.rise * n.rise) + '. A square is never negative.', L: I('d'), R: sqrt(num(n.run * n.run) + ' + ' + num(n.rise * n.rise)) },
        { say: 'Add', L: I('d'), R: sqrt(num(n.d2)) }
      ];
      if (n.exact) st.push({ say: 'Take the square root', tell: num(n.d) + ' · ' + num(n.d) + ' = ' + num(n.d2) + ', so √' + num(n.d2) + ' = ' + num(n.d) + '.', L: I('d'), R: num(n.d) });
      else st.push({ say: 'Use a calculator, then round to the nearest tenth', tell: '√' + num(n.d2) + ' is not a whole number. A calculator shows ' + n.dTrue.toFixed(3) + '…, which rounds to ' + num(n.d) + '.', L: I('d'), E: '≈', R: num(n.d) });
      return st;
    },
    answer: function (n) { return I('d') + (n.exact ? ' = ' : ' ≈ ') + num(n.d) + ' units'; },
    check: function (n) { var a = Math.abs(n.run), b = Math.abs(n.rise); return { say: 'The slanted side should be longer than the run (' + a + ') and the rise (' + b + '), but shorter than the two together (' + a + ' + ' + b + ' = ' + (a + b) + '). ' + num(n.d) + ' is. ✓', fly: num(n.d) }; },
    why: {
      build: function (n) {
        var r = Math.abs(n.run), h = Math.abs(n.rise), W = 360, H = 330, boxes = [];
        var pts = [[-r, 0], [0, 0], [0, h], [-r, -r], [0, -r], [h, 0], [h, h], [-h, r], [-r - h, r]];
        var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
        var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
        var sc = Math.min((W - 30) / (x1 - x0), (H - 64) / (y1 - y0)), ox = (W - sc * (x1 - x0)) / 2, oy = 8 + ((H - 64) - sc * (y1 - y0)) / 2;
        function P(p) { return [ox + (p[0] - x0) * sc, oy + (y1 - p[1]) * sc]; }
        var A = P([-r, 0]), Q = P([0, 0]), B = P([0, h]), svg = '';
        function sq(c, col, lab, ws) {
          var pp = c.map(P), cx = (pp[0][0] + pp[2][0]) / 2, cy = (pp[0][1] + pp[2][1]) / 2, side = dist(pp[0], pp[1]), sz = side > 70 ? 16 : 13;
          boxes.push(tbox(cx, cy, tw(lab, sz), sz * 1.2, 'middle'));
          return K.poly(pp, { fill: col, fop: 0.3, stroke: col, w: 2, ws: ws }) + K.text(cx, cy, lab, { size: sz, fill: col, ws: ws });
        }
        svg += sq([[-r, 0], [0, 0], [0, -r], [-r, -r]], C.blue, num(r * r), 1) + sq([[0, 0], [h, 0], [h, h], [0, h]], C.green, num(h * h), 1);
        svg += sq([[-r, 0], [0, h], [-h, r + h], [-r - h, r]], C.pink, num(n.d2), 2);
        svg += K.poly([A, Q, B], { stroke: K.INK, w: 3.5, d: 1 }) + K.right(Q, [-1, 0], [0, -1], 11, { stroke: K.MUTE });
        var mR = [(A[0] + Q[0]) / 2, Q[1] - 12], mH = [Q[0] - 8, (Q[1] + B[1]) / 2];
        svg += K.text(mR[0], mR[1], 'run ' + r, { size: 14, fill: C.blue, wh: 1 }) + K.text(mH[0], mH[1], 'rise ' + h, { size: 14, fill: C.green, anchor: 'end', wh: 1 });
        var mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
        svg += K.text(mid[0] + 10, mid[1] + 12, I('d'), { size: 17, fill: C.pink, anchor: 'start', wh: 2 });
        var eq = '<tspan fill="' + C.blue + '">' + num(r * r) + '</tspan> + <tspan fill="' + C.green + '">' + num(h * h) + '</tspan> = <tspan fill="' + C.pink + '">' + num(n.d2) + '</tspan>, so ' + I('d') + (n.exact ? ' = ' : ' ≈ ') + num(n.d);
        svg += K.text(W / 2, H - 20, eq, { size: 18, ws: 2 });
        boxes.push(tbox(W / 2, H - 20, tw(r * r + ' + ' + h * h + ' = ' + n.d2 + ', so d = ' + num(n.d), 18), 22, 'middle'));
        var alt = 'The right triangle from the grid: legs ' + r + ' and ' + h + ', with the distance d as its hypotenuse.';
        return { svg: K.svg(W, H, svg, alt), boxes: boxes, W: W, H: H, geo: { A: A, B: B, Q: Q, sc: sc } };
      },
      pic: function (n) { return this.build(n).svg; },
      scenes: function (n) {
        var r = Math.abs(n.run), h = Math.abs(n.rise);
        return [
          { say: 'Lift the right triangle off the grid. The run (' + r + ') and the rise (' + h + ') are its legs, and the distance ' + I('d') + ' is its hypotenuse.', alt: 'A right triangle with legs ' + r + ' and ' + h + ' and hypotenuse d.' },
          { say: 'Draw a square on each leg. Their areas are ' + r + SQ + ' = ' + (r * r) + ' and ' + h + SQ + ' = ' + (h * h) + '. (Squaring is why a negative run or rise does not matter.)', alt: 'A blue square of area ' + r * r + ' on the run and a green square of area ' + h * h + ' on the rise.' },
          { say: 'By the Pythagorean Theorem, the square on the slanted side equals the two together: ' + (r * r) + ' + ' + (h * h) + ' = ' + n.d2 + ' = ' + I('d') + SQ + '. Take the square root to get ' + I('d') + '. The distance formula is the Pythagorean Theorem on a grid.', alt: 'A pink square of area ' + n.d2 + ' on the slanted side. ' + r * r + ' plus ' + h * h + ' equals ' + n.d2 + '.' }
        ];
      }
    }
  };

  F['midpoint'] = {
    id: 'midpoint', title: 'Midpoint Formula', unit: 1, lessons: ['1.3'],
    analogy: 'The midpoint is where two friends meet if they walk toward each other at the same speed: exactly halfway.',
    vars: xyv('M', C.pink, I('M')), unknown: 'M',
    formula: { L: [{ v: 'M' }], R: ['(', { fr: [[{ v: 'x1' }, ' + ', { v: 'x2', p: 1 }], ['2']] }, ', ', { fr: [[{ v: 'y1' }, ' + ', { v: 'y2', p: 1 }], ['2']] }, ')'] },
    gen: function (R) {
      for (var i = 0; i < 200; i++) {
        var p = twoPts(R, 2), even = R.chance(0.8);
        if (Math.abs(p.y2 - p.y1) < 2) continue;
        if (even && ((p.x1 + p.x2) % 2 !== 0 || (p.y1 + p.y2) % 2 !== 0)) continue;
        return p;
      }
      return { x1: 1, y1: 1, x2: 7, y2: 5 };
    },
    calc: function (n) { n.sx = n.x1 + n.x2; n.sy = n.y1 + n.y2; n.mx = n.sx / 2; n.my = n.sy / 2; n.run = n.x2 - n.x1; n.rise = n.y2 - n.y1; return n; },
    ok: function (n) { return n.x1 !== n.x2 && n.y1 !== n.y2 && Math.abs(n.x1) <= 9 && Math.abs(n.x2) <= 9 && Math.abs(n.y1) <= 9 && Math.abs(n.y2) <= 9; },
    build: function (n) {
      var g = gridBase(n), P = g.P, svg = g.svg, A = g.A, B = g.B, G = g.G, Mp = [G.X(n.mx), G.Y(n.my)];
      svg += K.line(A[0], A[1], B[0], B[1], { stroke: K.INK, w: 4, d: 1 }); P.seg(A[0], A[1], B[0], B[1]);
      svg += ptLabels(g, n);
      var ans = '= (' + num(n.mx) + ', ' + num(n.my) + ')', w = tw('M ' + ans, 17);
      P.add(tbox(Mp[0], Mp[1], 12, 12, 'middle'), 'Mdot');
      var c = P.put(around(Mp[0], Mp[1], 13), w, 21, 'M');
      svg += K.label(c.x, c.y, 'M', '', { v: 'M', anchor: c.anchor, ans: ans });
      svg += '<g data-kshow="check">' + K.dot(Mp[0], Mp[1], { r: 7, fill: C.pink }) + '</g>' + g.ticks();
      var alt = 'A coordinate grid with segment AB from A(' + num(n.x1) + ', ' + num(n.y1) + ') to B(' + num(n.x2) + ', ' + num(n.y2) + '). The midpoint M is unknown.';
      return { svg: K.svg(g.W, g.H, svg, alt), boxes: P.boxes, W: g.W, H: g.H, geo: { A: A, B: B, M: Mp, u: G.u }, alt: alt };
    },
    pic: function (n) { return this.build(n).svg; },
    alt: function (n) { return this.build(n).alt; },
    see: function (n) { return 'Segment <span class="ov">AB</span> goes from A(' + num(n.x1) + ', ' + num(n.y1) + ') to B(' + num(n.x2) + ', ' + num(n.y2) + '). The <b>midpoint</b> ' + I('M') + ' is the point exactly halfway, so <i>AM</i> = <i>MB</i>. Midpoint = average.'; },
    key: function () { return [{ v: ['x1', 'x2'], t: I('x') + '<sub>1</sub> and ' + I('x') + '<sub>2</sub> are the x-coordinates of the endpoints.' }, { v: ['y1', 'y2'], t: I('y') + '<sub>1</sub> and ' + I('y') + '<sub>2</sub> are the y-coordinates of the endpoints.' }, { v: ['M'], t: I('M') + ' is the <b>midpoint</b>, the point exactly halfway.' }]; },
    plug: function () { return 'A is point 1 and B is point 2. The x’s go in the first spot, and the y’s go in the second spot.'; },
    solve: function (n) {
      var half = (n.sx % 2 !== 0 || n.sy % 2 !== 0);
      return [
        { say: 'Add the x’s, and add the y’s', tell: 'Add the x’s: ' + num(n.x1) + ' + ' + par(n.x2) + ' = ' + num(n.sx) + '. Add the y’s: ' + num(n.y1) + ' + ' + par(n.y2) + ' = ' + num(n.sy) + '.', L: I('M'), R: '(' + frac(num(n.sx), '2') + ', ' + frac(num(n.sy), '2') + ')' },
        { say: 'Divide each by 2', tell: 'Divide each by 2: ' + num(n.sx) + ' ÷ 2 = ' + num(n.mx) + ' and ' + num(n.sy) + ' ÷ 2 = ' + num(n.my) + '.' + (half ? ' An odd number divided by 2 ends in .5, and that is fine: a midpoint can be between grid lines.' : ''), L: I('M'), R: '(' + num(n.mx) + ', ' + num(n.my) + ')' }
      ];
    },
    answer: function (n) { return I('M') + '(' + num(n.mx) + ', ' + num(n.my) + ')'; },
    check: function (n) {
      var hx = n.run / 2, hy = n.rise / 2;
      function step(x, y) { return num(Math.abs(x)) + (x > 0 ? ' right' : ' left') + ' and ' + num(Math.abs(y)) + (y > 0 ? ' up' : ' down'); }
      return { say: 'From A to M is ' + step(hx, hy) + '. From M to B is also ' + step(hx, hy) + '. Same step both times, so M is exactly halfway. ✓', fly: '(' + num(n.mx) + ', ' + num(n.my) + ')' };
    },
    why: {
      build: function (n) {
        var g = gridBase(n), G = g.G, A = g.A, B = g.B, Q = g.Q, Mp = [G.X(n.mx), G.Y(n.my)], svg = g.svg, boxes = [], bd = g.bd;
        var Mq = [Mp[0], A[1]], Bq = [B[0], Mp[1]];
        svg += g.ticks();
        svg += K.line(A[0], A[1], B[0], B[1], { stroke: K.INK, w: 3, op: 0.7 });
        svg += K.line(A[0], A[1], Q[0], Q[1], { stroke: C.blue, w: 4, wh: 1 }) + K.line(Q[0], Q[1], B[0], B[1], { stroke: C.green, w: 4, wh: 1 });
        var ry = Q[1] + (n.rise > 0 ? 15 : -15), sx = Q[0] + (n.run > 0 ? 9 : -9);
        svg += K.text((A[0] + Q[0]) / 2, ry, 'run ' + num(n.run), { size: 15, fill: C.blue, wh: 1 }) + K.text(sx, (Q[1] + B[1]) / 2, 'rise ' + num(n.rise), { size: 15, fill: C.green, anchor: n.run > 0 ? 'start' : 'end', wh: 1 });
        svg += K.path('M' + A[0] + ' ' + A[1] + 'L' + Mq[0] + ' ' + Mq[1] + 'L' + Mp[0] + ' ' + Mp[1], { stroke: C.yellow, w: 4, ws: 1 }) + K.path('M' + Mp[0] + ' ' + Mp[1] + 'L' + Bq[0] + ' ' + Bq[1] + 'L' + B[0] + ' ' + B[1], { stroke: C.orange, w: 4, ws: 1 });
        var axY = G.Y(bd.y0 <= 0 && bd.y1 >= 0 ? 0 : bd.y0);
        [[A, n.x1], [Mp, n.mx], [B, n.x2]].forEach(function (p, i) { svg += K.line(p[0][0], p[0][1], p[0][0], axY, { stroke: i === 1 ? C.pink : K.MUTE, w: 2, dash: '5 5', ws: 2 }) + K.dot(p[0][0], axY, { r: 4.5, fill: i === 1 ? C.pink : C.blue, ws: 2 }); });
        svg += K.dot(A[0], A[1]) + K.dot(B[0], B[1]) + K.dot(Mp[0], Mp[1], { r: 7, fill: C.pink, ws: 1 });
        var alt = 'Segment AB on the grid with its run and rise.';
        return { svg: K.svg(g.W, g.H, svg, alt), boxes: boxes, W: g.W, H: g.H };
      },
      pic: function (n) { return this.build(n).svg; },
      scenes: function (n) {
        function dir(x, a, b) { return num(Math.abs(x)) + ' ' + (x > 0 ? a : b); }
        return [
          { say: 'Walk from A to B: ' + dir(n.run, 'right', 'left') + ', then ' + dir(n.rise, 'up', 'down') + '.', alt: 'From A, the run goes ' + n.run + ' and the rise goes ' + n.rise + ' to reach B.' },
          { say: 'Stop halfway: half the run is ' + dir(n.run / 2, 'right', 'left') + ', and half the rise is ' + dir(n.rise / 2, 'up', 'down') + '. That point is M. The rest of the walk, from M to B, is the same size step.', alt: 'Two same-size steps: A to M in yellow, then M to B in orange.' },
          { say: 'Halfway across means halfway between the x’s: (' + num(n.x1) + ' + ' + par(n.x2) + ') ÷ 2 = ' + num(n.mx) + ', the average. Halfway up or down works the same way for the y’s: (' + num(n.y1) + ' + ' + par(n.y2) + ') ÷ 2 = ' + num(n.my) + '.', alt: 'Dashed lines drop from A, M, and B to the x-axis. M’s x is halfway between the other two.' }
        ];
      }
    }
  };

  GEO.formulaList = ['pyth-hyp', 'pyth-leg', 'tri-sum', 'poly-sum', 'poly-each', 'slope', 'distance', 'midpoint'];
})();
