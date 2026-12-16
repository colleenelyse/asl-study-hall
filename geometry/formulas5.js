/* asl.cool/geometry: formula animations, the fifth batch (2026-12-16): rotations by 180° and 270°, reflection over y = x, point-slope form,
   parallel slopes, and the triangle inequality (largest and smallest third side). Same format as formulas.js (see kit/formula.js).
   Pictures are drawn to true scale. build(n) returns { svg, geo } so a node script can test them. Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  if (!window.KFORM || !GEO.formulas) return;
  var K = KFORM.K, C = KFORM.C, num = KFORM.num, par = K.par, frac = K.frac, F = GEO.formulas, D = Math.PI / 180;
  function I(s) { return '<i>' + s + '</i>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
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
  function ptName(name, xs, ys) { return K.ts(name, { italic: 1 }) + '(' + K.ts(xs, { v: 'x', src: 'x' }) + ', ' + K.ts(ys, { v: 'y', src: 'y' }) + ')'; }
  function clampX(x, W) { return Math.max(60, Math.min(W - 60, x)); }
  var XY = { x: { sym: I('x'), color: C.green }, y: { sym: I('y'), color: C.teal } };
  function pt(n) { return function (R) { return { x: R.int(1, 5) * (R.chance(0.5) ? 1 : -1), y: R.int(1, 5) * (R.chance(0.5) ? 1 : -1) }; }; }
  function slopeTxt(dy, dx) { var g = gcd(dy, dx), p = dy / g, q = dx / g; if (q < 0) { p = -p; q = -q; } return q === 1 ? num(p) : (p < 0 ? '−' : '') + frac(num(Math.abs(p)), num(q)); }

  /* ---------- rotations by 180° and 270° ---------- */
  function rotAnyBuild(n, deg) {
    var W = 360, H = 300, G = planeBox(W, H, [n.x, n.xp], [n.y, n.yp], 6), svg = G.svg, O = [G.X(0), G.Y(0)], P = [G.X(n.x), G.Y(n.y)], P2 = [G.X(n.xp), G.Y(n.yp)], rr = Math.hypot(P[0] - O[0], P[1] - O[1]), a0 = Math.atan2(n.y, n.x) / D;
    svg += K.arc(O[0], O[1], rr, a0, a0 + deg, { stroke: C.yellow, w: 3, d: 1 }) + K.line(O[0], O[1], P[0], P[1], { stroke: K.MUTE, w: 2, dash: '6 5' }) + K.line(O[0], O[1], P2[0], P2[1], { stroke: K.MUTE, w: 2, dash: '6 5' });
    svg += K.dot(O[0], O[1], { r: 4 }) + K.dot(P[0], P[1], { r: 6, v: 'x' }) + K.dot(P2[0], P2[1], { r: 6, v: 'Pp' });
    function rl(p) { var dx = (p[0] - O[0]) / rr, dy = (p[1] - O[1]) / rr, an = dx > 0.35 ? 'start' : dx < -0.35 ? 'end' : 'middle'; return [p[0] + dx * 14 + (an === 'start' ? 2 : an === 'end' ? -2 : 0), Math.max(18, Math.min(H - 6, p[1] + dy * 16 + 5)), an]; }
    var l1 = rl(P), l2 = rl(P2);
    svg += K.text(l1[0], l1[1], ptName('P', num(n.x), num(n.y)), { size: 16, anchor: l1[2] }) + K.label(l2[0], l2[1], 'P′', '', { v: 'Pp', anchor: l2[2], ans: '= (' + num(n.xp) + ', ' + num(n.yp) + ')', q: '= ?', size: 16 });
    svg += K.text(W - 14, 16, 'turn ' + deg + '° counterclockwise', { size: 14, fill: C.yellow, anchor: 'end', weight: 600 });
    var alt = 'A coordinate grid. Point P is at (' + num(n.x) + ', ' + num(n.y) + '). A curved arrow turns it ' + deg + ' degrees counterclockwise around the origin to the unknown point P prime.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, O: O, P: P, P2: P2, deg: deg }, alt: alt };
  }
  function rotDef(deg) {
    var r180 = deg === 180;
    return {
      id: 'rotate' + deg, title: 'Rotation ' + deg + '° Counterclockwise About the Origin', unit: 4, lessons: ['4.3'],
      analogy: r180 ? 'Spin the point half way around the center, like turning a pancake over on a plate: it lands straight across from where it started.' : 'Three quarter turns the long way around: it is the same as one quarter turn clockwise.',
      vars: { x: XY.x, y: XY.y, Pp: { sym: I('P′'), color: C.pink } }, unknown: 'Pp',
      formula: { L: [{ v: 'Pp' }], R: r180 ? ['(−', { v: 'x', p: 1 }, ', −', { v: 'y', p: 1 }, ')'] : ['(', { v: 'y', p: 1 }, ', −', { v: 'x', p: 1 }, ')'] },
      gen: pt(), calc: function (n) { n.xp = r180 ? -n.x : n.y; n.yp = r180 ? -n.y : -n.x; return n; }, ok: function (n) { return n.x !== 0 && n.y !== 0; },
      build: function (n) { return rotAnyBuild(n, deg); }, pic: function (n) { return rotAnyBuild(n, deg).svg; }, alt: function (n) { return rotAnyBuild(n, deg).alt; },
      see: function (n) { return 'Point <i>P</i> is at (' + num(n.x) + ', ' + num(n.y) + '). Turn it ' + deg + '° counterclockwise around the origin (the yellow arc). We want where it lands, <i>P′</i>.'; },
      key: function () { return [{ v: ['x', 'y'], t: '(<i>x</i>, <i>y</i>) is where the point starts.' }, { v: ['Pp'], t: r180 ? '<i>P′</i> is where it lands. Both coordinates change sign.' : '<i>P′</i> is where it lands. The old <i>y</i> becomes the new <i>x</i>, and the old <i>x</i> becomes the new <i>y</i> with its sign flipped.' }]; },
      solve: function (n) { return r180 ? [{ say: 'Change the sign of both coordinates', tell: 'The opposite of ' + par(n.x) + ' is ' + num(-n.x) + ', and the opposite of ' + par(n.y) + ' is ' + num(-n.y) + '.', L: I('P′'), R: '(−' + par(n.x) + ', −' + par(n.y) + ')' }, { say: 'Simplify', L: I('P′'), R: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }] : [{ say: 'The new first number is the old ' + I('y') + '; the new second number is the opposite of the old ' + I('x'), tell: 'New x = ' + num(n.y) + '. New y is the opposite of ' + par(n.x) + ', which is ' + num(-n.x) + '.', L: I('P′'), R: '(' + num(n.y) + ', −' + par(n.x) + ')' }, { say: 'Simplify', L: I('P′'), R: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }]; },
      answer: function (n) { return I('P′') + ' = (' + num(n.xp) + ', ' + num(n.yp) + ')'; },
      check: function (n) { return { say: r180 ? '<i>P</i> and <i>P′</i> are the same distance from the origin and the origin sits exactly halfway between them, on one straight line, just like the picture. ✓' : '<i>P</i> and <i>P′</i> are the same distance from the origin. The turn is 270°, three quarters of the way around, so the dashed lines make a right angle (measured the short way, clockwise). ✓', fly: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }; }
    };
  }
  F['rotate180'] = rotDef(180); F['rotate270'] = rotDef(270);

  /* ---------- reflection over y = x ---------- */
  function ryxBuild(n) {
    var W = 360, H = 300, G = planeBox(W, H, [n.x, n.xp, n.y], [n.y, n.yp, n.x], 6), svg = G.svg, P = [G.X(n.x), G.Y(n.y)], P2 = [G.X(n.xp), G.Y(n.yp)], O = [G.X(0), G.Y(0)];
    var e = clipLine(O, [1, -1], 18, W - 18, 18, H - 18);
    svg += K.line(e[0][0], e[0][1], e[1][0], e[1][1], { stroke: C.yellow, w: 3.5, d: 1 }) + K.line(P[0], P[1], P2[0], P2[1], { stroke: K.MUTE, w: 2, dash: '6 5' }) + K.dot(P[0], P[1], { r: 6, v: 'x' }) + K.dot(P2[0], P2[1], { r: 6, v: 'Pp' });
    var below = n.y < n.x;
    svg += K.text(clampX(P[0], W), P[1] + (below ? 22 : -11), ptName('P', num(n.x), num(n.y)), { size: 16, anchor: 'middle' });
    svg += K.label(clampX(P2[0], W), P2[1] + (below ? -11 : 22), 'P′', '', { v: 'Pp', anchor: 'middle', ans: '= (' + num(n.xp) + ', ' + num(n.yp) + ')', q: '= ?', size: 16 });
    svg += K.text(W - 14, H - 10, 'mirror: y = x', { size: 14, fill: C.yellow, anchor: 'end', weight: 600 });
    var alt = 'A coordinate grid. Point P is at (' + num(n.x) + ', ' + num(n.y) + '). The mirror is the slanted line y equals x. Its mirror image P prime is at an unknown spot.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, O: O, P: P, P2: P2 }, alt: alt };
  }
  F['reflect-yx'] = {
    id: 'reflect-yx', title: 'Reflection over the Line y = x', unit: 4, lessons: ['4.2'],
    analogy: 'Fold the paper along the slanted line y = x. Every point lands on its partner, and the two coordinates swap places.',
    vars: { x: XY.x, y: XY.y, Pp: { sym: I('P′'), color: C.pink } }, unknown: 'Pp',
    formula: { L: [{ v: 'Pp' }], R: ['(', { v: 'y', p: 1 }, ', ', { v: 'x', p: 1 }, ')'] },
    gen: pt(), calc: function (n) { n.xp = n.y; n.yp = n.x; return n; }, ok: function (n) { return n.x !== 0 && n.y !== 0 && n.x !== n.y; },
    build: ryxBuild, pic: function (n) { return ryxBuild(n).svg; }, alt: function (n) { return ryxBuild(n).alt; },
    see: function (n) { return 'Point <i>P</i> is at (' + num(n.x) + ', ' + num(n.y) + '). The yellow slanted line is the mirror, <i>y</i> = <i>x</i>. We want <i>P′</i>, the reflection of <i>P</i>.'; },
    key: function () { return [{ v: ['x', 'y'], t: '(<i>x</i>, <i>y</i>) is where the point starts.' }, { v: ['Pp'], t: '<i>P′</i> is the mirror image. Over the line <i>y</i> = <i>x</i>, the two coordinates swap places. No signs change.' }]; },
    solve: function (n) { return [{ say: 'Swap the two coordinates', tell: 'The first number is now ' + num(n.y) + ', the second is ' + num(n.x) + '.', L: I('P′'), R: '(' + par(n.y) + ', ' + par(n.x) + ')' }, { say: 'Simplify', L: I('P′'), R: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }]; },
    answer: function (n) { return I('P′') + ' = (' + num(n.xp) + ', ' + num(n.yp) + ')'; },
    check: function (n) { return { say: '<i>P</i> and <i>P′</i> are the same distance from the mirror, on opposite sides, and the dashed line between them crosses the mirror at a right angle, just like the picture. ✓', fly: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }; }
  };

  /* ---------- point-slope form: find y at a given x ---------- */
  function sideY(m, an) { return (m > 0) === (an === 'start') ? 18 : -10; }
  function psBuild(n) {
    var W = 360, PH = 270, H = PH + 34, G = planeBox(W, PH, [n.x1, n.x], [n.y1, n.y], 8), svg = G.svg, P1 = [G.X(n.x1), G.Y(n.y1)], Q = [G.X(n.x), G.Y(n.y)];
    var e = clipLine(P1, [1, -n.m], 18, W - 18, 18, PH - 18);
    svg += K.line(e[0][0], e[0][1], e[1][0], e[1][1], { v: 'm', w: 4, d: 1 }) + K.line(Q[0], Q[1], Q[0], G.Y(0), { stroke: K.MUTE, w: 2, dash: '6 5' }) + K.dot(P1[0], P1[1], { r: 6, v: 'y1' }) + K.dot(Q[0], Q[1], { r: 6, v: 'y' });
    var a1 = P1[0] > W * 0.6 ? 'end' : 'start', a2 = Q[0] > W * 0.6 ? 'end' : 'start';
    svg += K.text(P1[0] + (a1 === 'end' ? -11 : 11), Math.max(16, Math.min(PH - 6, P1[1] + sideY(n.m, a1))), K.ts('(', {}) + K.ts(num(n.x1), { v: 'x1', src: 'x1' }) + K.ts(', ', {}) + K.ts(num(n.y1), { v: 'y1', src: 'y1' }) + K.ts(')', {}), { size: 16, anchor: a1 });
    svg += K.text(Q[0] + (a2 === 'end' ? -11 : 11), Math.max(16, Math.min(PH - 6, Q[1] + sideY(n.m, a2))), K.ts('(', {}) + K.ts(num(n.x), { v: 'x', src: 'x' }) + K.ts(', ', {}) + K.ts('', { ans: num(n.y), v: 'y' }) + K.ts(')', {}), { size: 16, anchor: a2 });
    svg += K.label(16, PH + 22, 'm', num(n.m), { v: 'm', anchor: 'start' });
    var alt = 'A coordinate grid with a line of slope ' + num(n.m) + ' through the point (' + num(n.x1) + ', ' + num(n.y1) + '). A second point on the line has an x-value of ' + num(n.x) + ' and an unknown y-value.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, P1: P1, Q: Q }, alt: alt };
  }
  F['point-slope'] = {
    id: 'point-slope', title: 'Point-Slope Form: Find y at a Given x', unit: 3, lessons: ['3.6'],
    analogy: 'Stand on the line at the point you know, then walk to the new x. Each step sideways changes your height by the slope, so the total change in height is the slope times the steps.',
    vars: { m: { sym: I('m'), color: C.blue }, x1: { sym: I('x') + '<sub>1</sub>', color: C.green }, y1: { sym: I('y') + '<sub>1</sub>', color: C.teal }, x: XY.x, y: XY.y }, unknown: 'y',
    formula: { L: [{ v: 'y' }, ' − ', { v: 'y1' }], R: [{ v: 'm' }, '(', { v: 'x' }, ' − ', { v: 'x1' }, ')'] },
    gen: function (R) { var m = R.pick([-3, -2, -1, 1, 2, 3, 0.5, -0.5]), step = Math.abs(m) < 1 ? 2 : 1, dx = R.int(1, 3) * step * (R.chance(0.5) ? 1 : -1), x1 = R.int(-4, 4), y1 = R.int(-4, 4); return { m: m, x1: x1, y1: y1, x: x1 + dx }; },
    calc: function (n) { n.y = n.y1 + n.m * (n.x - n.x1); return n; }, ok: function (n) { return n.x !== n.x1 && Math.abs(n.y) <= 9 && Math.abs(n.x) <= 9 && n.y === Math.round(n.y); },
    build: psBuild, pic: function (n) { return psBuild(n).svg; }, alt: function (n) { return psBuild(n).alt; },
    see: function (n) { return 'A line has slope <i>m</i> = ' + num(n.m) + ' and passes through (' + num(n.x1) + ', ' + num(n.y1) + '). Another point on the line has <i>x</i> = ' + num(n.x) + '. We want its <i>y</i>.'; },
    key: function () { return [{ v: ['m'], t: '<i>m</i> is the slope.' }, { v: ['x1', 'y1'], t: '(<i>x</i><sub>1</sub>, <i>y</i><sub>1</sub>) is the point we know is on the line.' }, { v: ['x', 'y'], t: '(<i>x</i>, <i>y</i>) is the other point on the line. We know its <i>x</i> and want its <i>y</i>. This is point-slope form: <i>y</i> − <i>y</i><sub>1</sub> = <i>m</i>(<i>x</i> − <i>x</i><sub>1</sub>).' }]; },
    solve: function (n) { var dx = n.x - n.x1, ch = n.m * dx; return [{ say: 'Subtract inside the parentheses', tell: num(n.x) + ' − ' + par(n.x1) + ' = ' + num(dx) + '.', L: I('y') + ' − ' + par(n.y1), R: num(n.m) + '(' + num(n.x) + ' − ' + par(n.x1) + ')' }, { say: 'Subtract', L: I('y') + ' − ' + par(n.y1), R: num(n.m) + '(' + num(dx) + ')' }, { say: 'Multiply', tell: num(n.m) + ' · ' + par(dx) + ' = ' + num(ch) + '.', L: I('y') + ' − ' + par(n.y1), R: num(ch) }, { say: 'Add ' + num(n.y1) + ' to both sides', L: I('y'), R: num(ch) + ' + ' + par(n.y1) }, { say: 'Add', L: I('y'), R: num(n.y) }]; },
    answer: function (n) { return I('y') + ' = ' + num(n.y); },
    check: function (n) { var dx = n.x - n.x1; return { say: 'From (' + num(n.x1) + ', ' + num(n.y1) + ') go ' + num(Math.abs(dx)) + ' ' + (dx > 0 ? 'right' : 'left') + ' and the height changes by ' + num(n.m * dx) + ', landing at (' + num(n.x) + ', ' + num(n.y) + '). ✓ The point is on the line in the picture.', fly: num(n.y) }; }
  };

  /* ---------- parallel lines: the same slope ---------- */
  function paBuild(n) {
    var W = 360, PH = 270, H = PH + 34, G = planeBox(W, PH, [n.x1, n.x2, n.x1], [n.y1, n.y2, n.y1 + n.k], 8), svg = G.svg, A = [G.X(n.x1), G.Y(n.y1)], B = [G.X(n.x2), G.Y(n.y2)], Cc = [G.X(n.x1), G.Y(n.y1 + n.k)], m = n.dy / n.dx, d = [1, -m], b = [18, W - 18, 18, PH - 18];
    var e1 = clipLine(A, d, b[0], b[1], b[2], b[3]), e2 = clipLine(Cc, d, b[0], b[1], b[2], b[3]);
    svg += K.line(e1[0][0], e1[0][1], e1[1][0], e1[1][1], { stroke: C.blue, w: 4, d: 1 }) + K.line(e2[0][0], e2[0][1], e2[1][0], e2[1][1], { v: 'm2', w: 4, d: 1 }) + K.dot(A[0], A[1], { r: 6, v: 'y1' }) + K.dot(B[0], B[1], { r: 6, v: 'y2' });
    var aA = A[0] > B[0] ? 'start' : 'end', aB = aA === 'start' ? 'end' : 'start', yA = A[1] + (n.k > 0 ? 22 : -11), yB = B[1] + (n.k > 0 ? 22 : -11);
    function lab(P, xs, ys, an, y, vx, vy) { return K.text(P[0] + (an === 'start' ? 11 : -11), Math.max(16, Math.min(PH - 6, y)), K.ts('(', {}) + K.ts(num(xs), { v: vx, src: vx }) + K.ts(', ', {}) + K.ts(num(ys), { v: vy, src: vy }) + K.ts(')', {}), { size: 16, anchor: an }); }
    svg += lab(A, n.x1, n.y1, aA, yA, 'x1', 'y1') + lab(B, n.x2, n.y2, aB, yB, 'x2', 'y2');
    svg += K.text(16, PH + 22, K.ts('blue line: parallel to the pink line', {}), { size: 14, fill: K.MUTE, anchor: 'start', weight: 600 }) + K.label(250, PH + 22, 'm₂', '', { v: 'm2', anchor: 'start', italic: true, ans: '= ' + slopeTxt(n.dy, n.dx), q: '= ?' });
    var alt = 'A coordinate grid with two parallel lines. The blue line passes through (' + num(n.x1) + ', ' + num(n.y1) + ') and (' + num(n.x2) + ', ' + num(n.y2) + '). The pink line is parallel to it. The slope of the pink line is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, A: A, B: B, C: Cc, d: d }, alt: alt };
  }
  F['par-slope'] = {
    id: 'par-slope', title: 'Parallel Lines: Find the Slope', unit: 3, lessons: ['3.6'],
    analogy: 'Parallel lines are like the two rails of a train track: they tilt exactly the same amount, so they have the same slope.',
    vars: { x1: { sym: I('x') + '<sub>1</sub>', color: C.green }, y1: { sym: I('y') + '<sub>1</sub>', color: C.teal }, x2: { sym: I('x') + '<sub>2</sub>', color: C.yellow }, y2: { sym: I('y') + '<sub>2</sub>', color: C.blue }, m2: { sym: I('m') + '<sub>2</sub>', color: C.pink } }, unknown: 'm2',
    formula: { L: [{ v: 'm2' }], R: [{ fr: [[{ v: 'y2' }, ' − ', { v: 'y1', p: 1 }], [{ v: 'x2' }, ' − ', { v: 'x1', p: 1 }]] }] },
    gen: function (R) { var dx = R.int(1, 4), dy = R.pick([-4, -3, -2, -1, 1, 2, 3, 4]), x1 = R.int(-4, 0), y1 = R.int(-3, 3), k = R.pick([-3, -2, 2, 3]); return { x1: x1, y1: y1, dx: dx, dy: dy, k: k, x2: x1 + dx, y2: y1 + dy }; },
    calc: function (n) { n.m = n.dy / n.dx; return n; }, ok: function (n) { return Math.abs(n.y2) <= 8 && Math.abs(n.y1 + n.k) <= 8 && Math.abs(n.m) <= 4 && Math.abs(n.m) >= 0.25; },
    build: paBuild, pic: function (n) { return paBuild(n).svg; }, alt: function (n) { return paBuild(n).alt; },
    see: function (n) { return 'The blue line passes through (' + num(n.x1) + ', ' + num(n.y1) + ') and (' + num(n.x2) + ', ' + num(n.y2) + '). The pink line is <b>parallel</b> to it. We want the pink line’s slope, <i>m</i><sub>2</sub>.'; },
    key: function () { return [{ v: ['x1', 'y1', 'x2', 'y2'], t: 'These are the coordinates of two points on the blue line. We use them to find the blue line’s slope.' }, { v: ['m2'], t: '<i>m</i><sub>2</sub> is the pink line’s slope. Parallel lines have <b>equal slopes</b>, so it is the same as the blue line’s: rise over run.' }]; },
    solve: function (n) { var g = gcd(n.dy, n.dx); var st = [{ say: 'Subtract the y-values and the x-values', tell: num(n.y2) + ' − ' + par(n.y1) + ' = ' + num(n.dy) + ' and ' + num(n.x2) + ' − ' + par(n.x1) + ' = ' + num(n.dx) + '.', L: I('m') + '<sub>2</sub>', R: frac(num(n.y2) + ' − ' + par(n.y1), num(n.x2) + ' − ' + par(n.x1)) }, { say: 'Subtract', L: I('m') + '<sub>2</sub>', R: frac(num(n.dy), num(n.dx)) }]; if (g > 1) st.push({ say: 'Simplify', tell: 'Divide the top and bottom by ' + g + '.', L: I('m') + '<sub>2</sub>', R: slopeTxt(n.dy, n.dx) }); return st; },
    answer: function (n) { return I('m') + '<sub>2</sub> = ' + slopeTxt(n.dy, n.dx); },
    check: function (n) { return { say: 'The blue line goes ' + (n.dy > 0 ? 'up' : 'down') + ' ' + num(Math.abs(n.dy)) + ' for every ' + num(n.dx) + ' to the right, and the pink line, being parallel, tilts exactly the same way. ✓ Equal slopes, never meeting, just like the picture.', fly: slopeTxt(n.dy, n.dx) }; }
  };

  /* ---------- triangle inequality: the third side must fit between |a − b| and a + b ---------- */
  function tiBuild(n, which) {
    var W = 360, H = 300, pad = 24, s = (W - 2 * pad) / (n.a + n.b + 1), x0 = pad, svg = '', y1 = 36, y2 = 84, yn = 200, lo = Math.abs(n.a - n.b), hi = n.a + n.b, i;
    function X(v) { return x0 + v * s; }
    svg += K.line(X(0), y1, X(n.a), y1, { v: 'a', w: 8, d: 1 }) + K.line(X(n.a), y1, X(hi), y1, { v: 'b', w: 8, d: 1 });
    svg += K.line(X(0), y2, X(n.b), y2, { v: 'b', w: 8, d: 1 }) + K.line(X(n.b - n.a), y2 + 18, X(n.b), y2 + 18, { v: 'a', w: 8, d: 1 });
    svg += K.text(X(n.a / 2), y1 - 12, K.ts('a = ', {}) + K.ts(num(n.a), { v: 'a', src: 'a' }), { size: 15, anchor: 'middle' }) + K.text(X(n.a + n.b / 2), y1 - 12, K.ts('b = ', {}) + K.ts(num(n.b), { v: 'b', src: 'b' }), { size: 15, anchor: 'middle' });
    svg += K.text(X(hi) + 0, y1 + 24, 'laid end to end: a + b', { size: 13, fill: K.MUTE, anchor: 'end', weight: 600 }) + K.text(X(n.b) + 0, y2 + 44, 'laid back to back: the gap is |a − b|', { size: 13, fill: K.MUTE, anchor: 'end', weight: 600 });
    svg += K.line(X(0), yn, X(hi + 1), yn, { stroke: K.MUTE, w: 2 });
    for (i = 0; i <= hi + 1; i++) { svg += K.line(X(i), yn - 5, X(i), yn + 5, { stroke: K.MUTE, w: 1.5 }); if (i % 2 === 0) svg += K.text(X(i), yn + 22, num(i), { size: 13, fill: K.MUTE, anchor: 'middle' }); }
    svg += K.line(X(lo), yn, X(hi), yn, { stroke: C.green, w: 8, d: 1 }) + K.dot(X(lo), yn, { r: 6, v: 'lo' }) + K.dot(X(hi), yn, { r: 6, v: 'hi' });
    var tl = which === 'lo' ? K.ts('', { ans: num(lo), v: 'lo' }) : K.ts(num(lo), {}), th = which === 'hi' ? K.ts('', { ans: num(hi), v: 'hi' }) : K.ts(num(hi), {});
    svg += K.text(X(lo), yn - 14, tl, { size: 16, anchor: 'middle' }) + K.text(X(hi), yn - 14, th, { size: 16, anchor: 'middle' });
    svg += K.text(X((lo + hi) / 2), yn + 54, 'c can be anywhere in the green part', { size: 14, fill: C.green, anchor: 'middle', weight: 600 });
    var alt = 'Two sides of a triangle measure ' + num(n.a) + ' and ' + num(n.b) + '. A number line shows the possible lengths of the third side, from the difference of the two sides to their sum. The ' + (which === 'hi' ? 'largest' : 'smallest') + ' limit is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { s: s, X0: x0, lo: X(lo), hi: X(hi), a: [X(0), X(n.a)], b1: [X(n.a), X(hi)], b2: [X(0), X(n.b)], a2: [X(n.b - n.a), X(n.b)] }, alt: alt };
  }
  function tiDef(which) {
    var hi = which === 'hi';
    return {
      id: 'tri-ineq-' + which, title: hi ? 'Triangle Inequality: The Third Side Must Be Shorter Than…' : 'Triangle Inequality: The Third Side Must Be Longer Than…', unit: 6, lessons: ['6.5'],
      analogy: hi ? 'Two sticks laid end to end reach exactly a + b. If the third side were that long or longer, the triangle would be flat or would not close.' : 'Fold the shorter stick back along the longer one. The leftover gap is the shortest the third side could be, and it has to be longer than that gap.',
      vars: { a: { sym: I('a'), color: C.blue }, b: { sym: I('b'), color: C.yellow }, hi: { sym: 'upper limit', color: C.pink }, lo: { sym: 'lower limit', color: C.pink } }, unknown: which,
      formula: hi ? { L: [I('c'), ' < ', { v: 'hi' }], R: [{ v: 'a' }, ' + ', { v: 'b' }] } : { L: [I('c'), ' > ', { v: 'lo' }], R: ['|', { v: 'a' }, ' − ', { v: 'b' }, '|'] },
      gen: function (R) { return { a: R.int(2, 9), b: R.int(2, 9) }; }, calc: function (n) { n.lo = Math.abs(n.a - n.b); n.hi = n.a + n.b; return n; }, ok: function (n) { return n.a !== n.b && n.a + n.b <= 16; },
      build: function (n) { return tiBuild(n, which); }, pic: function (n) { return tiBuild(n, which).svg; }, alt: function (n) { return tiBuild(n, which).alt; },
      see: function (n) { return 'Two sides of a triangle are <i>a</i> = ' + num(n.a) + ' and <i>b</i> = ' + num(n.b) + '. The third side, <i>c</i>, has to fit between two limits. We want the ' + (hi ? '<b>upper</b>' : '<b>lower</b>') + ' limit.'; },
      key: function () { return [{ v: ['a', 'b'], t: '<i>a</i> and <i>b</i> are the two sides we know.' }, hi ? { v: ['hi'], t: 'The third side must be <b>shorter</b> than the two known sides added together.' } : { v: ['lo'], t: 'The third side must be <b>longer</b> than the difference of the two known sides (the bigger minus the smaller).' }]; },
      solve: function (n) { return hi ? [{ say: 'Add the two sides', tell: num(n.a) + ' + ' + num(n.b) + ' = ' + num(n.hi) + '. So the third side must be less than ' + num(n.hi) + '.', L: 'upper limit', R: num(n.a) + ' + ' + num(n.b) }, { say: 'Add', L: 'upper limit', R: num(n.hi) }] : [{ say: 'Subtract the two sides', tell: 'The bigger minus the smaller: ' + num(Math.max(n.a, n.b)) + ' − ' + num(Math.min(n.a, n.b)) + ' = ' + num(n.lo) + '. So the third side must be more than ' + num(n.lo) + '.', L: 'lower limit', R: '|' + num(n.a) + ' − ' + num(n.b) + '|' }, { say: 'Subtract', L: 'lower limit', R: num(n.lo) }]; },
      answer: function (n) { return I('c') + (hi ? ' &lt; ' + num(n.hi) : ' &gt; ' + num(n.lo)); },
      check: function (n) { return { say: hi ? 'In the picture, the two sides laid end to end reach ' + num(n.hi) + '. A third side of ' + num(n.hi) + ' or more would be too long to close up into a triangle, so <i>c</i> must be less than ' + num(n.hi) + '. ✓' : 'In the picture, folding the short side back leaves a gap of ' + num(n.lo) + '. A third side of ' + num(n.lo) + ' or less could not reach, so <i>c</i> must be greater than ' + num(n.lo) + '. ✓', fly: hi ? num(n.hi) : num(n.lo) }; }
    };
  }
  F['tri-ineq-hi'] = tiDef('hi'); F['tri-ineq-lo'] = tiDef('lo');

  GEO.formulaList = ['ang-add', 'seg-add', 'lin-pair', 'comp', 'vert-ang', 'tri-area', 'pyth-hyp', 'pyth-leg', 'distance', 'midpoint', 'alt-int', 'same-side', 'slope', 'slope-int', 'find-b', 'point-slope', 'par-slope', 'perp-slope', 'translate', 'reflect-x', 'reflect-y', 'reflect-yx', 'rotate90', 'rotate180', 'rotate270', 'dilate', 'tri-sum', 'ext-angle', 'iso-base', 'ang-bisect', 'tri-ineq-hi', 'tri-ineq-lo', 'midseg', 'centroid', 'pgram-consec', 'rect-diag', 'trap-midseg', 'poly-sum', 'poly-each', 'poly-ext'];
})();
