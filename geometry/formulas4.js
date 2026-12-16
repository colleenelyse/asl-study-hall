/* asl.cool/geometry: formula animations, the fourth batch (2026-12-16): triangle area, y-intercept from a point and slope, angle bisector, centroid,
   consecutive angles of a parallelogram, rectangle diagonal, trapezoid midsegment, exterior angle of a regular polygon.
   Same format as formulas.js (see kit/formula.js). Pictures are drawn to true scale and angle. build(n) returns { svg, geo } so a node script can test them.
   Plain ES5. Nothing is saved or sent anywhere. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  if (!window.KFORM || !GEO.formulas) return;
  var K = KFORM.K, C = KFORM.C, num = KFORM.num, par = K.par, frac = K.frac, sqrt = K.sqrt, F = GEO.formulas, D = Math.PI / 180, SQ = '<sup>2</sup>';
  function I(s) { return '<i>' + s + '</i>'; }
  function aLab(cx, cy, r, a1, a2, cap) { var ang = a2 - a1, dl = Math.min(cap || 999, Math.max(r + 14, 22 / Math.sin(ang * D / 2))); return K.at(cx, cy, dl, (a1 + a2) / 2); }
  function tick(svg, a, b) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * 7, ny = dx / l * 7; return svg + K.line(m[0] - nx, m[1] - ny, m[0] + nx, m[1] + ny, { stroke: K.INK, w: 2.5 }); }
  function planeBox(W, H, xs, ys, minSpan) {
    var x0 = Math.min.apply(null, xs.concat([0])) - 1, x1 = Math.max.apply(null, xs.concat([0])) + 1, y0 = Math.min.apply(null, ys.concat([0])) - 1, y1 = Math.max.apply(null, ys.concat([0])) + 1;
    while (x1 - x0 < minSpan) { x1++; if (x1 - x0 < minSpan) x0--; } while (y1 - y0 < minSpan) { y1++; if (y1 - y0 < minSpan) y0--; }
    return K.plane({ x0: x0, x1: x1, y0: y0, y1: y1, w: W, h: H, pad: 18 });
  }
  function clipLine(p, d, bx0, bx1, by0, by1) {
    var lo = -1e9, hi = 1e9;
    if (d[0]) { var a = (bx0 - p[0]) / d[0], b = (bx1 - p[0]) / d[0]; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); }
    if (d[1]) { var c = (by0 - p[1]) / d[1], e = (by1 - p[1]) / d[1]; lo = Math.max(lo, Math.min(c, e)); hi = Math.min(hi, Math.max(c, e)); }
    return [[p[0] + lo * d[0], p[1] + lo * d[1]], [p[0] + hi * d[0], p[1] + hi * d[1]]];
  }
  function anchorFor(px, W) { return px > W * 0.6 ? 'end' : 'start'; }
  function sideY(m, an) { return (m > 0) === (an === 'start') ? 18 : -10; }
  function fit(pts, W, H, pad) {      // scale and center math-coordinate points (y up) into the picture
    var x0 = Math.min.apply(null, pts.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, pts.map(function (p) { return p[0]; })), y0 = Math.min.apply(null, pts.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
    var s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1));
    return { s: s, P: function (p) { return [(W - (x1 - x0) * s) / 2 + (p[0] - x0) * s, (H - (y1 - y0) * s) / 2 + (y1 - p[1]) * s]; } };
  }

  /* ---------- Area of a triangle ---------- */
  function areaBuild(n) {
    var W = 360, H = 250, ap = [n.b * 0.32, n.h], f = fit([[0, 0], [n.b, 0], ap], W, H - 20, 34), A = f.P([0, 0]), B = f.P([n.b, 0]), T = f.P(ap), Hf = [T[0], A[1]], svg = '';
    svg += K.poly([A, B, T], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.08 }) + K.line(A[0], A[1], B[0], B[1], { v: 'b', w: 5, d: 1 }) + K.line(T[0], T[1], Hf[0], Hf[1], { v: 'h', w: 4, dash: '7 5', d: 1 }) + K.right(Hf, [-1, 0], [0, -1], 13, { stroke: K.MUTE });
    svg += K.label((A[0] + B[0]) / 2, A[1] + 26, 'b', num(n.b), { v: 'b', anchor: 'middle' }) + K.label(T[0] + 10, (T[1] + Hf[1]) / 2 + 6, 'h', num(n.h), { v: 'h', anchor: 'start' });
    svg += K.label(16, 28, 'A', '', { v: 'A', anchor: 'start', ans: '= ' + num(n.A), size: 18 });
    var alt = 'A triangle with a base of ' + num(n.b) + ' and a height of ' + num(n.h) + ', drawn with a dashed line straight down from the top corner to the base. The area is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, T: T, Hf: Hf, s: f.s }, alt: alt };
  }
  F['tri-area'] = {
    id: 'tri-area', title: 'Area of a Triangle', unit: 1, lessons: ['1.4'],
    analogy: 'A triangle is exactly half of the rectangle around it. Find the rectangle, base times height, and take half.',
    vars: { b: { sym: I('b'), color: C.blue }, h: { sym: I('h'), color: C.yellow }, A: { sym: I('A'), color: C.pink } }, unknown: 'A',
    formula: { L: [{ v: 'A' }], R: [{ fr: [['1'], ['2']] }, ' · ', { v: 'b' }, ' · ', { v: 'h' }] },
    gen: function (R) { return { b: R.int(4, 16), h: R.int(3, 12) }; }, calc: function (n) { n.A = n.b * n.h / 2; return n; }, ok: function (n) { return (n.b * n.h) % 2 === 0 && n.b / n.h <= 4 && n.h / n.b <= 3; },
    build: areaBuild, pic: function (n) { return areaBuild(n).svg; }, alt: function (n) { return areaBuild(n).alt; },
    see: function (n) { return 'This triangle has a <b>base</b> <i>b</i> = ' + num(n.b) + '. The <b>height</b> <i>h</i> = ' + num(n.h) + ' is the straight-up-and-down distance from the top corner to the base (the dashed line with the square corner). We want the area.'; },
    key: function () { return [{ v: ['b'], t: '<i>b</i> is the base, the side the height stands on.' }, { v: ['h'], t: '<i>h</i> is the height, measured at a right angle to the base, not along a slanted side.' }, { v: ['A'], t: '<i>A</i> is the area, half of base times height.' }]; },
    solve: function (n) { return [{ say: 'Multiply the base and the height', tell: num(n.b) + ' · ' + num(n.h) + ' = ' + num(n.b * n.h) + '.', L: I('A'), R: frac('1', '2') + ' · ' + num(n.b * n.h) }, { say: 'Take half', tell: 'Half of ' + num(n.b * n.h) + ' is ' + num(n.A) + '.', L: I('A'), R: num(n.A) }]; },
    answer: function (n) { return I('A') + ' = ' + num(n.A) + ' square units'; },
    check: function (n) { return { say: 'The rectangle around the triangle would be ' + num(n.b) + ' by ' + num(n.h) + ' = ' + num(n.b * n.h) + ', and the triangle is half of it: ' + num(n.A) + '. In the picture the triangle clearly fills about half of that rectangle. ✓', fly: num(n.A) }; }
  };

  /* ---------- y-intercept from a point and a slope ---------- */
  function fbBuild(n) {
    var W = 360, PH = 270, H = PH + 34, G = planeBox(W, PH, [0, n.x1], [n.b, n.y1], 8), svg = G.svg, Bp = [G.X(0), G.Y(n.b)], Pp = [G.X(n.x1), G.Y(n.y1)];
    var e = clipLine(Bp, [1, -n.m], 18, W - 18, 18, PH - 18);
    svg += K.line(e[0][0], e[0][1], e[1][0], e[1][1], { v: 'm', w: 4, d: 1 }) + K.dot(Bp[0], Bp[1], { r: 6, v: 'b' }) + K.dot(Pp[0], Pp[1], { r: 6, v: 'y1' });
    var anP = anchorFor(Pp[0], W), anB = Pp[0] > Bp[0] ? 'end' : 'start';
    svg += K.text(Pp[0] + (anP === 'end' ? -11 : 11), Math.max(16, Math.min(PH - 6, Pp[1] + sideY(n.m, anP))), K.ts('(', {}) + K.ts(num(n.x1), { v: 'x1', src: 'x1' }) + K.ts(', ', {}) + K.ts(num(n.y1), { v: 'y1', src: 'y1' }) + K.ts(')', {}), { size: 16, anchor: anP });
    svg += K.text(Bp[0] + (anB === 'end' ? -11 : 11), Math.max(16, Math.min(PH - 6, Bp[1] + sideY(n.m, anB))), K.ts('(0, ', {}) + K.ts('', { ans: num(n.b), v: 'b' }) + K.ts(')', {}), { size: 16, anchor: anB });
    svg += K.label(16, PH + 22, 'm', num(n.m), { v: 'm', anchor: 'start' });
    var alt = 'A coordinate grid with a line of slope ' + num(n.m) + ' passing through the point (' + num(n.x1) + ', ' + num(n.y1) + '). The point where it crosses the y-axis is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, B: Bp, P: Pp, ends: e }, alt: alt };
  }
  F['find-b'] = {
    id: 'find-b', title: 'Find the y-intercept from a Point and the Slope', unit: 3, lessons: ['3.6'],
    analogy: 'Walk back along the line to the y-axis. For every step you take backward, the height changes by the slope, so subtract that change from where you stood.',
    vars: { m: { sym: I('m'), color: C.blue }, x1: { sym: I('x') + '<sub>1</sub>', color: C.green }, y1: { sym: I('y') + '<sub>1</sub>', color: C.teal }, b: { sym: I('b'), color: C.yellow } }, unknown: 'b',
    formula: { L: [{ v: 'b' }], R: [{ v: 'y1' }, ' − ', { v: 'm', p: 1 }, ' · ', { v: 'x1', p: 1 }] },
    gen: function (R) { return { m: R.pick([-3, -2, -1, 1, 2, 3]), x1: R.int(1, 4) * (R.chance(0.5) ? 1 : -1), b: R.int(-6, 6) }; },
    calc: function (n) { n.y1 = n.m * n.x1 + n.b; return n; }, ok: function (n) { return Math.abs(n.y1) <= 11 && Math.abs(n.b) <= 8 && n.x1 !== 0; },
    build: fbBuild, pic: function (n) { return fbBuild(n).svg; }, alt: function (n) { return fbBuild(n).alt; },
    see: function (n) { return 'A line has slope <i>m</i> = ' + num(n.m) + ' and passes through (' + num(n.x1) + ', ' + num(n.y1) + '). We want <i>b</i>, the height where it crosses the y-axis.'; },
    key: function () { return [{ v: ['m'], t: '<i>m</i> is the slope of the line.' }, { v: ['x1', 'y1'], t: '(<i>x</i><sub>1</sub>, <i>y</i><sub>1</sub>) is the point we know is on the line.' }, { v: ['b'], t: '<i>b</i> is the y-intercept. It comes from <i>y</i> = <i>mx</i> + <i>b</i> solved for <i>b</i>: <i>b</i> = <i>y</i> − <i>mx</i>.' }]; },
    solve: function (n) { var t = n.m * n.x1; return [{ say: 'Multiply ' + num(n.m) + ' times ' + par(n.x1), tell: num(n.m) + ' · ' + par(n.x1) + ' = ' + num(t) + '.', L: I('b'), R: num(n.y1) + ' − ' + par(n.m) + ' · ' + par(n.x1) }, { say: 'Multiply', L: I('b'), R: num(n.y1) + ' − ' + par(t) }, { say: 'Subtract', L: I('b'), R: num(n.b) }]; },
    answer: function (n) { return I('b') + ' = ' + num(n.b); },
    check: function (n) { return { say: 'Start at (0, ' + num(n.b) + ') and use the slope ' + num(n.m) + ': going ' + num(Math.abs(n.x1)) + ' ' + (n.x1 > 0 ? 'right' : 'left') + ' changes the height by ' + num(n.m * n.x1) + ', and you land on (' + num(n.x1) + ', ' + num(n.y1) + '). ✓', fly: num(n.b) }; }
  };

  /* ---------- Angle bisector ---------- */
  function bisBuild(n) {
    var W = 360, H = 290, svg = '', r = 34, h = n.T / 2, f = fit([[0, 0], [1, 0], [Math.cos(h * D), Math.sin(h * D)], [Math.cos(n.T * D), Math.sin(n.T * D)]], W, H, 40), O = f.P([0, 0]), L = f.s;
    [0, h, n.T].forEach(function (a) { var q = K.at(O[0], O[1], L, a); svg += K.line(O[0], O[1], q[0], q[1], { stroke: K.INK, w: 3, d: 1 }); });
    svg += K.wedge(O[0], O[1], r, 0, h, { v: 'H', fop: 0.5 }) + K.wedge(O[0], O[1], r, h, n.T, { v: 'H', fop: 0.5 });
    var q1 = aLab(O[0], O[1], r, 0, h, L * 0.7), q2 = aLab(O[0], O[1], r, h, n.T, L * 0.7), R2 = Math.min(L * 0.78, Math.max(Math.hypot(q1[0] - O[0], q1[1] - O[1]), Math.hypot(q2[0] - O[0], q2[1] - O[1])) + 20), qt = K.at(O[0], O[1], R2 + 22, n.T / 2);
    svg += K.arc(O[0], O[1], R2, 0, n.T, { v: 'T', w: 3, d: 1 });
    svg += K.text(q1[0], q1[1], K.ts('', { ans: num(h) + '°', v: 'H' }), { size: 16, anchor: 'middle' }) + K.text(q2[0], q2[1], K.ts('', { ans: num(h) + '°', v: 'H' }), { size: 16, anchor: 'middle' });
    svg += K.text(qt[0] + 6, qt[1], K.ts(num(n.T) + '°', { v: 'T', src: 'T' }), { size: 17, anchor: 'start' });
    [['A', n.T], ['D', h], ['C', 0]].forEach(function (p) { var q = K.at(O[0], O[1], L + 14, p[1]); svg += K.text(q[0] + 2, q[1] + 5, p[0], { size: 18, italic: 1, anchor: 'middle' }); });
    svg += K.text(O[0] - 14, O[1] + 18, 'B', { size: 18, italic: 1, anchor: 'middle' }) + K.dot(O[0], O[1], { r: 4 });
    var alt = 'Angle ABC measures ' + num(n.T) + ' degrees. Ray BD is its bisector, cutting it into two equal angles whose size is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { O: O, T: n.T, h: h }, alt: alt };
  }
  F['ang-bisect'] = {
    id: 'ang-bisect', title: 'Angle Bisector: Find Each Half', unit: 6, lessons: ['6.1'],
    analogy: 'Fold a corner of paper exactly onto itself: the fold line is the bisector, and it cuts the corner into two matching halves.',
    vars: { T: { sym: 'm∠' + I('ABC'), color: C.blue, unit: '°' }, H: { sym: 'm∠' + I('ABD'), color: C.pink, unit: '°' } }, unknown: 'H',
    formula: { L: [{ v: 'H' }], R: [{ fr: [[{ v: 'T' }], ['2']] }] },
    gen: function (R) { return { T: R.int(20, 80) * 2 }; }, calc: function (n) { n.H = n.T / 2; return n; }, ok: function (n) { return n.T >= 40 && n.T <= 170 && n.T % 2 === 0; },
    build: bisBuild, pic: function (n) { return bisBuild(n).svg; }, alt: function (n) { return bisBuild(n).alt; },
    see: function (n) { return 'Ray <span class="ov">BD</span> is the <b>bisector</b> of ∠<i>ABC</i>: it cuts the angle into two <b>equal</b> angles (the matching colors). m∠<i>ABC</i> = ' + num(n.T) + '°. We want m∠<i>ABD</i>.'; },
    key: function () { return [{ v: ['T'], t: 'm∠<i>ABC</i> is the whole angle.' }, { v: ['H'], t: 'm∠<i>ABD</i> is one of the two equal halves.' }]; },
    solve: function (n) { return [{ say: 'Divide the whole angle by 2', tell: num(n.T) + '° ÷ 2 = ' + num(n.H) + '°.', L: 'm∠' + I('ABD'), R: frac(num(n.T) + '°', '2') }, { say: 'Divide', L: 'm∠' + I('ABD'), R: num(n.H) + '°' }]; },
    answer: function (n) { return 'm∠' + I('ABD') + ' = ' + num(n.H) + '°'; },
    check: function (n) { return { say: 'Two halves of ' + num(n.H) + '° make ' + num(n.H) + '° + ' + num(n.H) + '° = ' + num(n.T) + '°, the whole angle, and the two halves look equal in the picture. ✓', fly: num(n.H) + '°' }; }
  };

  /* ---------- Centroid ---------- */
  function cenBuild(n) {
    var W = 360, H = 250, A0 = [1.2, 5.2], B0 = [0, 0], C0 = [6.8, 0.7], f = fit([A0, B0, C0], W, H, 34), A = f.P(A0), B = f.P(B0), Cc = f.P(C0), M = [(B[0] + Cc[0]) / 2, (B[1] + Cc[1]) / 2], N = [(A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2], Q = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], G = [(A[0] + B[0] + Cc[0]) / 3, (A[1] + B[1] + Cc[1]) / 3], svg = '';
    svg += K.poly([A, B, Cc], { stroke: K.INK, w: 3, d: 1 }) + K.line(B[0], B[1], N[0], N[1], { stroke: K.MUTE, w: 2, dash: '6 5' }) + K.line(Cc[0], Cc[1], Q[0], Q[1], { stroke: K.MUTE, w: 2, dash: '6 5' });
    svg += K.line(A[0], A[1], M[0], M[1], { v: 'AM', w: 5, d: 1 }) + K.line(A[0], A[1], G[0], G[1], { v: 'AG', w: 5 });
    [A, B, Cc, M, G].forEach(function (p) { svg += K.dot(p[0], p[1], { r: 5 }); });
    svg += K.text(A[0], A[1] - 11, 'A', { size: 18, italic: 1, anchor: 'middle' }) + K.text(B[0] - 10, B[1] + 6, 'B', { size: 18, italic: 1, anchor: 'end' }) + K.text(Cc[0] + 10, Cc[1] + 6, 'C', { size: 18, italic: 1, anchor: 'start' }) + K.text(M[0], M[1] + 22, 'M', { size: 18, italic: 1, anchor: 'middle' }) + K.text(G[0] + 10, G[1] + 18, 'G', { size: 18, italic: 1, anchor: 'start' });
    var mid = [(A[0] + G[0]) / 2, (A[1] + G[1]) / 2];
    svg += K.label(mid[0] - 10, mid[1], 'AG', '', { v: 'AG', anchor: 'end', italic: false, ans: '= ' + num(n.AG), size: 16 }) + K.label((G[0] + M[0]) / 2 + 12, (G[1] + M[1]) / 2 + 6, 'AM', num(n.AM), { v: 'AM', anchor: 'start', italic: false, size: 16 });
    var alt = 'Triangle ABC with the three medians drawn. They cross at the centroid G. The median from A to M is ' + num(n.AM) + ' long in all, and the part from A to G is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, C: Cc, M: M, G: G }, alt: alt };
  }
  F['centroid'] = {
    id: 'centroid', title: 'Centroid: Two-Thirds of the Median', unit: 6, lessons: ['6.3'],
    analogy: 'Balance a triangle on a pencil tip: the balance point, the centroid, sits two-thirds of the way down each median, measured from the corner.',
    vars: { AM: { sym: 'AM', color: C.blue }, AG: { sym: 'AG', color: C.pink } }, unknown: 'AG',
    formula: { L: [{ v: 'AG' }], R: [{ fr: [['2'], ['3']] }, ' · ', { v: 'AM' }] },
    gen: function (R) { return { AM: R.int(3, 15) * 3 }; }, calc: function (n) { n.AG = n.AM * 2 / 3; n.GM = n.AM / 3; return n; }, ok: function (n) { return n.AM % 3 === 0; },
    build: cenBuild, pic: function (n) { return cenBuild(n).svg; }, alt: function (n) { return cenBuild(n).alt; },
    see: function (n) { return 'Segment <span class="ov">AM</span> is a <b>median</b>: it goes from corner <i>A</i> to the midpoint <i>M</i> of the opposite side. The whole median is ' + num(n.AM) + ' long. The three medians cross at the <b>centroid</b>, <i>G</i>. We want <span class="ov">AG</span>, the part from the corner to <i>G</i>.'; },
    key: function () { return [{ v: ['AM'], t: '<span class="ov">AM</span> is the whole median, corner to midpoint.' }, { v: ['AG'], t: '<span class="ov">AG</span> is the part from the corner to the centroid: two-thirds of the median.' }]; },
    solve: function (n) { return [{ say: 'Multiply two-thirds by ' + num(n.AM), tell: 'One third of ' + num(n.AM) + ' is ' + num(n.GM) + ', so two-thirds is ' + num(n.AG) + '.', L: 'AG', R: frac('2', '3') + ' · ' + num(n.AM) }, { say: 'Multiply', L: 'AG', R: num(n.AG) }]; },
    answer: function (n) { return 'AG = ' + num(n.AG); },
    check: function (n) { return { say: '<span class="ov">AG</span> = ' + num(n.AG) + ' and <span class="ov">GM</span> = ' + num(n.GM) + ' add to ' + num(n.AM) + ', and <span class="ov">AG</span> is twice <span class="ov">GM</span>, just like the picture. ✓', fly: num(n.AG) }; }
  };

  /* ---------- Parallelogram: consecutive angles ---------- */
  function pgBuild(n) {
    var W = 360, H = 230, a = n.A, A0 = [0, 0], B0 = [2, 0], D0 = [1.1 * Math.cos(a * D), 1.1 * Math.sin(a * D)], C0 = [B0[0] + D0[0], D0[1]], f = fit([A0, B0, C0, D0], W, H, 40), A = f.P(A0), B = f.P(B0), Cc = f.P(C0), Dd = f.P(D0), svg = '', r = 30;
    svg += K.poly([A, B, Cc, Dd], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.06 });
    svg = tick(svg, A, B); svg = tick(svg, Dd, Cc); svg = tick(tick(svg, B, Cc), B, Cc); svg = tick(tick(svg, A, Dd), A, Dd);
    svg += K.wedge(A[0], A[1], r, 0, a, { v: 'A', fop: 0.5 }) + K.wedge(B[0], B[1], r, a, 180, { v: 'B', fop: 0.5 });
    var q1 = aLab(A[0], A[1], r, 0, a, 80), q2 = aLab(B[0], B[1], r, a, 180, 80);
    svg += K.text(q1[0], q1[1] + 4, K.ts(num(n.A) + '°', { v: 'A', src: 'A' }), { size: 16, anchor: 'middle' }) + K.text(q2[0], q2[1] + 4, K.ts('', { ans: num(n.B) + '°', v: 'B' }), { size: 16, anchor: 'middle' });
    svg += K.text(A[0] - 12, A[1] + 18, 'A', { size: 18, italic: 1, anchor: 'end' }) + K.text(B[0] + 12, B[1] + 18, 'B', { size: 18, italic: 1, anchor: 'start' }) + K.text(Cc[0] + 12, Cc[1] - 6, 'C', { size: 18, italic: 1, anchor: 'start' }) + K.text(Dd[0] - 12, Dd[1] - 6, 'D', { size: 18, italic: 1, anchor: 'end' });
    var alt = 'Parallelogram ABCD. Angle A measures ' + num(n.A) + ' degrees. The angle next to it, angle B, is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, C: Cc, D: Dd }, alt: alt };
  }
  F['pgram-consec'] = {
    id: 'pgram-consec', title: 'Parallelogram: Consecutive Angles', unit: 7, lessons: ['7.1'],
    analogy: 'Push on a folding gate: as one corner gets wider, the corner next to it gets narrower by exactly the same amount, so the pair always makes a straight line.',
    vars: { A: { sym: 'm∠' + I('A'), color: C.blue, unit: '°' }, B: { sym: 'm∠' + I('B'), color: C.pink, unit: '°' } }, unknown: 'B',
    formula: { L: [{ v: 'A' }, ' + ', { v: 'B' }], R: ['180°'] },
    gen: function (R) { return { A: R.int(40, 140) }; }, calc: function (n) { n.B = 180 - n.A; return n; }, ok: function (n) { return n.A >= 40 && n.A <= 140 && Math.abs(n.A - 90) > 6; },
    build: pgBuild, pic: function (n) { return pgBuild(n).svg; }, alt: function (n) { return pgBuild(n).alt; },
    see: function (n) { return 'In parallelogram <i>ABCD</i>, m∠<i>A</i> = ' + num(n.A) + '°. Angle <i>B</i> is right next to it (a <b>consecutive</b> angle, sharing the side <span class="ov">AB</span>). We want m∠<i>B</i>.'; },
    key: function () { return [{ v: ['A'], t: 'm∠<i>A</i> is the blue angle we know.' }, { v: ['B'], t: 'm∠<i>B</i> is the pink angle next to it. Because <span class="ov">AD</span> ∥ <span class="ov">BC</span>, they are same-side interior angles and add to 180°.' }]; },
    solve: function (n) { return [{ say: 'Subtract ' + num(n.A) + '° from both sides', L: 'm∠' + I('B'), R: '180° − ' + num(n.A) + '°' }, { say: 'Subtract', L: 'm∠' + I('B'), R: num(n.B) + '°' }]; },
    answer: function (n) { return 'm∠' + I('B') + ' = ' + num(n.B) + '°'; },
    check: function (n) { return { say: num(n.A) + '° + ' + num(n.B) + '° = 180°. ✓ ' + (n.A < 90 ? 'Angle A is narrow and angle B is wide, like the picture.' : 'Angle A is wide and angle B is narrow, like the picture.'), fly: num(n.B) + '°' }; }
  };

  /* ---------- Rectangle diagonal ---------- */
  var TRIP = [[3, 4], [6, 8], [5, 12], [8, 15], [9, 12], [12, 16], [4, 3], [8, 6], [12, 5], [15, 8], [12, 9], [16, 12], [15, 20], [20, 15], [10, 24], [7, 24]];
  function rdBuild(n) {
    var W = 360, H = 230, f = fit([[0, 0], [n.l, 0], [n.l, n.w], [0, n.w]], W, H, 40), A = f.P([0, n.w]), B = f.P([n.l, n.w]), Cc = f.P([n.l, 0]), Dd = f.P([0, 0]), svg = '';
    svg += K.poly([A, B, Cc, Dd], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.06 });
    svg += K.line(A[0], A[1], Cc[0], Cc[1], { v: 'd', w: 5, d: 1 }) + K.line(B[0], B[1], Dd[0], Dd[1], { stroke: K.MUTE, w: 3 });
    [A, B, Cc, Dd].forEach(function (p, i) { svg += K.dot(p[0], p[1], { r: 4 }); });
    svg = tick(svg, A, Cc); svg = tick(svg, B, Dd);
    [[A, [0, -1]], [B, [1, -1]], [Cc, [1, 1]], [Dd, [-1, 1]]].forEach(function (p, i) { svg += K.text(p[0][0] + p[1][0] * 12, p[0][1] + p[1][1] * 12 + 5, 'ABCD'.charAt(i), { size: 18, italic: 1, anchor: 'middle' }); });
    svg += K.label((A[0] + B[0]) / 2, A[1] - 12, 'l', num(n.l), { v: 'l', anchor: 'middle' }) + K.label(B[0] + 14, (B[1] + Cc[1]) / 2 + 5, 'w', num(n.w), { v: 'w', anchor: 'start' });
    var mid = [(A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2];
    svg += K.label(mid[0] - 8, mid[1] - 10, 'd', '', { v: 'd', anchor: 'end', ans: '= ' + num(n.d), size: 17 });
    var alt = 'Rectangle ABCD with a length of ' + num(n.l) + ' and a width of ' + num(n.w) + '. Both diagonals are drawn and marked equal. The length of the diagonal d is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, C: Cc, D: Dd, s: f.s }, alt: alt };
  }
  F['rect-diag'] = {
    id: 'rect-diag', title: 'Rectangle: Length of a Diagonal', unit: 7, lessons: ['7.2'],
    analogy: 'The diagonal is the shortcut across a field instead of walking along two sides. A rectangle has a square corner, so the shortcut follows the Pythagorean Theorem.',
    vars: { l: { sym: I('l'), color: C.blue }, w: { sym: I('w'), color: C.yellow }, d: { sym: I('d'), color: C.pink } }, unknown: 'd',
    formula: { L: [{ v: 'd' }], R: [{ rt: [{ v: 'l' }, SQ + ' + ', { v: 'w' }, SQ] }] },
    gen: function (R) { var t = R.pick(TRIP); return { l: t[0], w: t[1] }; }, calc: function (n) { n.d = Math.round(Math.sqrt(n.l * n.l + n.w * n.w)); n.s2 = n.l * n.l + n.w * n.w; return n; }, ok: function (n) { return n.l > 0 && n.w > 0 && n.d * n.d === n.s2; },
    build: rdBuild, pic: function (n) { return rdBuild(n).svg; }, alt: function (n) { return rdBuild(n).alt; },
    see: function (n) { return 'Rectangle <i>ABCD</i> is ' + num(n.l) + ' long and ' + num(n.w) + ' wide. Its two diagonals are equal in length (the tick marks). We want the length of a diagonal, <i>d</i>.'; },
    key: function () { return [{ v: ['l', 'w'], t: 'The length <i>l</i> and width <i>w</i> are the two legs of a right triangle, because each corner of a rectangle is a right angle.' }, { v: ['d'], t: 'The diagonal <i>d</i> is the hypotenuse of that right triangle.' }]; },
    solve: function (n) { return [{ say: 'Square the length and the width', tell: num(n.l) + SQ + ' = ' + num(n.l * n.l) + ' and ' + num(n.w) + SQ + ' = ' + num(n.w * n.w) + '.', L: I('d'), R: sqrt(num(n.l) + SQ + ' + ' + num(n.w) + SQ) }, { say: 'Square', L: I('d'), R: sqrt(num(n.l * n.l) + ' + ' + num(n.w * n.w)) }, { say: 'Add', L: I('d'), R: sqrt(num(n.s2)) }, { say: 'Take the square root', tell: 'The square root of ' + num(n.s2) + ' is ' + num(n.d) + ', because ' + num(n.d) + SQ + ' = ' + num(n.s2) + '.', L: I('d'), R: num(n.d) }]; },
    answer: function (n) { return I('d') + ' = ' + num(n.d); },
    check: function (n) { return { say: 'The diagonal, ' + num(n.d) + ', is longer than either side (' + num(n.l) + ' and ' + num(n.w) + ') but shorter than walking along both sides (' + num(n.l + n.w) + '). In the picture the diagonal is the long slanted side of the right triangle. ✓', fly: num(n.d) }; }
  };

  /* ---------- Trapezoid midsegment ---------- */
  function tmBuild(n) {
    var W = 360, H = 240, off = (n.b2 - n.b1) * 0.35, f = fit([[0, 0], [n.b2, 0], [off + n.b1, 1], [off, 1]].map(function (p) { return [p[0], p[1] * Math.max(3, n.b2 * 0.45)]; }), W, H, 42), hh = Math.max(3, n.b2 * 0.45);
    var BL = f.P([0, 0]), BR = f.P([n.b2, 0]), TR = f.P([off + n.b1, hh]), TL = f.P([off, hh]), ML = [(BL[0] + TL[0]) / 2, (BL[1] + TL[1]) / 2], MR = [(BR[0] + TR[0]) / 2, (BR[1] + TR[1]) / 2], svg = '';
    svg += K.poly([BL, BR, TR, TL], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.06 }) + K.line(TL[0], TL[1], TR[0], TR[1], { v: 'b1', w: 5, d: 1 }) + K.line(BL[0], BL[1], BR[0], BR[1], { v: 'b2', w: 5, d: 1 }) + K.line(ML[0], ML[1], MR[0], MR[1], { v: 'm', w: 5, d: 1 });
    svg = tick(svg, BL, ML); svg = tick(svg, ML, TL); svg = tick(svg, BR, MR); svg = tick(svg, MR, TR);
    [BL, BR, TL, TR, ML, MR].forEach(function (p) { svg += K.dot(p[0], p[1], { r: 4 }); });
    svg += K.label((TL[0] + TR[0]) / 2, TL[1] - 12, 'b₁', num(n.b1), { v: 'b1', anchor: 'middle', italic: true }) + K.label((BL[0] + BR[0]) / 2, BL[1] + 26, 'b₂', num(n.b2), { v: 'b2', anchor: 'middle', italic: true });
    svg += K.label((ML[0] + MR[0]) / 2, (ML[1] + MR[1]) / 2 + 24, 'm', '', { v: 'm', anchor: 'middle', ans: '= ' + num(n.m) });
    var alt = 'A trapezoid with a top base of ' + num(n.b1) + ' and a bottom base of ' + num(n.b2) + '. The midsegment joins the midpoints of the two legs. Its length is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { BL: BL, BR: BR, TL: TL, TR: TR, ML: ML, MR: MR, s: f.s }, alt: alt };
  }
  F['trap-midseg'] = {
    id: 'trap-midseg', title: 'Trapezoid Midsegment', unit: 7, lessons: ['7.5'],
    analogy: 'Cut a trapezoid halfway up: the cut is exactly halfway between the top and the bottom in length, the average of the two bases.',
    vars: { b1: { sym: I('b') + '<sub>1</sub>', color: C.blue }, b2: { sym: I('b') + '<sub>2</sub>', color: C.yellow }, m: { sym: I('m'), color: C.pink } }, unknown: 'm',
    formula: { L: [{ v: 'm' }], R: [{ fr: [[{ v: 'b1' }, ' + ', { v: 'b2' }], ['2']] }] },
    gen: function (R) { var b1 = R.int(4, 12); return { b1: b1, b2: b1 + R.int(2, 12) }; }, calc: function (n) { n.m = (n.b1 + n.b2) / 2; return n; }, ok: function (n) { return n.b2 > n.b1 && n.b2 <= 26 && n.b1 >= 3; },
    build: tmBuild, pic: function (n) { return tmBuild(n).svg; }, alt: function (n) { return tmBuild(n).alt; },
    see: function (n) { return 'The two parallel sides, the <b>bases</b>, are <i>b</i><sub>1</sub> = ' + num(n.b1) + ' and <i>b</i><sub>2</sub> = ' + num(n.b2) + '. The <b>midsegment</b> <i>m</i> joins the midpoints of the two legs (the tick marks). We want its length.'; },
    key: function () { return [{ v: ['b1', 'b2'], t: '<i>b</i><sub>1</sub> and <i>b</i><sub>2</sub> are the lengths of the two bases, the parallel sides.' }, { v: ['m'], t: '<i>m</i> is the midsegment. It is parallel to the bases, and its length is the average of theirs.' }]; },
    solve: function (n) { var s = n.b1 + n.b2; return [{ say: 'Add the two bases', tell: num(n.b1) + ' + ' + num(n.b2) + ' = ' + num(s) + '.', L: I('m'), R: frac(num(n.b1) + ' + ' + num(n.b2), '2') }, { say: 'Add', L: I('m'), R: frac(num(s), '2') }, { say: 'Divide by 2', L: I('m'), R: num(n.m) }]; },
    answer: function (n) { return I('m') + ' = ' + num(n.m); },
    check: function (n) { return { say: 'The midsegment, ' + num(n.m) + ', is between the short base (' + num(n.b1) + ') and the long base (' + num(n.b2) + '), exactly halfway, just like in the picture. ✓', fly: num(n.m) }; }
  };

  /* ---------- Exterior angle of a regular polygon ---------- */
  var NM = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
  function peBuild(n) {
    var W = 360, H = 270, C0 = [180, 120], R = 92, k = 360 / n.n, V = [], svg = '', i, r = 28;
    for (i = 0; i < n.n; i++) V.push(K.at(C0[0], C0[1], R, 270 - k / 2 + i * k));
    svg += K.poly(V, { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.06 });
    var V1 = V[1], V2 = V[2 % n.n], ext = [V1[0] + 78, V1[1]];
    svg += K.line(V1[0], V1[1], ext[0], ext[1], { stroke: K.MUTE, w: 3, dash: '7 5', d: 1 }) + K.wedge(V1[0], V1[1], r, 0, k, { v: 'E', fop: 0.5 }) + K.dot(V1[0], V1[1], { r: 4 });
    var q = aLab(V1[0], V1[1], r, 0, k, 70);
    svg += K.text(q[0] + 4, q[1] + 4, K.ts('', { ans: num(n.E) + '°', v: 'E' }), { size: 16, anchor: 'start' });
    svg += K.label(120, H - 14, 'n', num(n.n), { v: 'n', anchor: 'middle', size: 18 }) + K.text(138, H - 14, 'sides (a ' + NM[n.n] + ')', { size: 15, fill: K.MUTE, anchor: 'start', weight: 600 });
    var alt = 'A regular ' + NM[n.n] + ' with ' + n.n + ' equal sides. One side is extended past a corner, and the exterior angle between the extension and the next side is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { V: V, ext: ext, k: k }, alt: alt };
  }
  F['poly-ext'] = {
    id: 'poly-ext', title: 'Each Exterior Angle of a Regular Polygon', unit: 7, lessons: ['7.8'],
    analogy: 'Walk once around the outside of the shape, turning a little at every corner. In the end you have turned one full circle, 360°, so each equal turn is 360° split by the number of corners.',
    vars: { n: { sym: I('n'), color: C.blue }, E: { sym: I('E'), color: C.pink, unit: '°' } }, unknown: 'E',
    formula: { L: [{ v: 'E' }], R: [{ fr: [['360°'], [{ v: 'n' }]] }] },
    gen: function (R) { return { n: R.pick([3, 4, 5, 6, 8, 9, 10, 12]) }; }, calc: function (n) { n.E = 360 / n.n; return n; }, ok: function (n) { return 360 % n.n === 0 && NM[n.n]; },
    build: peBuild, pic: function (n) { return peBuild(n).svg; }, alt: function (n) { return peBuild(n).alt; },
    see: function (n) { return 'This is a <b>regular</b> ' + NM[n.n] + ': ' + num(n.n) + ' equal sides and ' + num(n.n) + ' equal angles. Extend one side past a corner (the dashed line). The angle between the extension and the next side is an <b>exterior angle</b>, <i>E</i>. We want its size.'; },
    key: function () { return [{ v: ['n'], t: '<i>n</i> is the number of sides, which is also the number of corners.' }, { v: ['E'], t: '<i>E</i> is each exterior angle. All the exterior angles of a polygon add to 360°, and in a regular polygon they are all equal.' }]; },
    solve: function (n) { return [{ say: 'Divide 360° by the number of sides', tell: '360° ÷ ' + num(n.n) + ' = ' + num(n.E) + '°.', L: I('E'), R: frac('360°', num(n.n)) }, { say: 'Divide', L: I('E'), R: num(n.E) + '°' }]; },
    answer: function (n) { return I('E') + ' = ' + num(n.E) + '°'; },
    check: function (n) { return { say: num(n.n) + ' turns of ' + num(n.E) + '° make ' + num(n.n) + ' · ' + num(n.E) + '° = 360°, one full trip around. ✓ ' + (n.n <= 4 ? 'With few sides, each turn is big.' : n.n >= 9 ? 'With many sides, each turn is small and the shape is nearly a circle.' : 'More sides would mean smaller turns.'), fly: num(n.E) + '°' }; }
  };

  GEO.formulaList = ['ang-add', 'seg-add', 'lin-pair', 'comp', 'vert-ang', 'tri-area', 'pyth-hyp', 'pyth-leg', 'distance', 'midpoint', 'alt-int', 'same-side', 'slope', 'slope-int', 'find-b', 'perp-slope', 'translate', 'reflect-x', 'reflect-y', 'rotate90', 'dilate', 'tri-sum', 'ext-angle', 'iso-base', 'ang-bisect', 'midseg', 'centroid', 'pgram-consec', 'rect-diag', 'trap-midseg', 'poly-sum', 'poly-each', 'poly-ext'];
})();
