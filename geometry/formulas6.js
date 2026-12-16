/* asl.cool/geometry: formula animations, the sixth batch (2026-12-16): area and perimeter of a rectangle, area of a parallelogram, a trapezoid, and a
   rhombus or kite, similar triangles (a missing side), and the area of a similar figure. Same format as formulas.js (see kit/formula.js).
   Pictures are drawn to true scale. build(n) returns { svg, geo } so a node script can test them. Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  if (!window.KFORM || !GEO.formulas) return;
  var K = KFORM.K, C = KFORM.C, num = KFORM.num, par = K.par, frac = K.frac, F = GEO.formulas, SQ = '<sup>2</sup>';
  function I(s) { return '<i>' + s + '</i>'; }
  function tick(svg, a, b) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * 7, ny = dx / l * 7; return svg + K.line(m[0] - nx, m[1] - ny, m[0] + nx, m[1] + ny, { stroke: K.INK, w: 2.5 }); }
  function fit(pts, W, H, pad) {
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1));
    return { s: s, P: function (p) { return [(W - (x1 - x0) * s) / 2 + (p[0] - x0) * s, (H - (y1 - y0) * s) / 2 + (y1 - p[1]) * s]; } };
  }
  function ang(P, Q) { return Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]); }

  /* ---------- rectangle: area and perimeter ---------- */
  function rectBuild(n, perim) {
    var W = 360, H = 240, f = fit([[0, 0], [n.l, 0], [n.l, n.w], [0, n.w]], W, H - 10, 56), A = f.P([0, n.w]), B = f.P([n.l, n.w]), Cc = f.P([n.l, 0]), Dd = f.P([0, 0]), svg = '';
    svg += K.poly([A, B, Cc, Dd], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.08 });
    if (perim) svg += K.line(A[0], A[1], B[0], B[1], { v: 'P', w: 5, d: 1 }) + K.line(B[0], B[1], Cc[0], Cc[1], { v: 'P', w: 5, d: 1 }) + K.line(Cc[0], Cc[1], Dd[0], Dd[1], { v: 'P', w: 5, d: 1 }) + K.line(Dd[0], Dd[1], A[0], A[1], { v: 'P', w: 5, d: 1 });
    svg += K.right(Dd, [1, 0], [0, -1], 13, { stroke: K.MUTE });
    svg += K.label((A[0] + B[0]) / 2, A[1] - 14, 'l', num(n.l), { v: 'l', anchor: 'middle' }) + K.label(B[0] + 14, (B[1] + Cc[1]) / 2 + 5, 'w', num(n.w), { v: 'w', anchor: 'start' });
    if (perim) svg += K.label(18, 26, 'P', '', { v: 'P', anchor: 'start', ans: '= ' + num(n.P), q: '= ?', size: 18 }); else svg += K.label((A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2 + 6, 'A', '', { v: 'A', anchor: 'middle', ans: '= ' + num(n.A), q: '= ?', size: 20 });
    var alt = 'A rectangle ' + num(n.l) + ' long and ' + num(n.w) + ' wide. The ' + (perim ? 'distance around it, the perimeter, is' : 'area inside it is') + ' unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, C: Cc, D: Dd, s: f.s }, alt: alt };
  }
  F['rect-area'] = {
    id: 'rect-area', title: 'Area of a Rectangle', unit: 1, lessons: ['1.4'],
    analogy: 'Tile a floor: one row holds as many tiles as the length, and there are as many rows as the width. Rows times tiles per row is the area.',
    vars: { l: { sym: I('l'), color: C.blue }, w: { sym: I('w'), color: C.yellow }, A: { sym: I('A'), color: C.pink } }, unknown: 'A',
    formula: { L: [{ v: 'A' }], R: [{ v: 'l' }, ' · ', { v: 'w' }] },
    gen: function (R) { return { l: R.int(4, 14), w: R.int(3, 9) }; }, calc: function (n) { n.A = n.l * n.w; return n; }, ok: function (n) { return n.l !== n.w && n.l / n.w <= 3.5 && n.w / n.l <= 1; },
    build: function (n) { return rectBuild(n, false); }, pic: function (n) { return rectBuild(n, false).svg; }, alt: function (n) { return rectBuild(n, false).alt; },
    see: function (n) { return 'This rectangle is <i>l</i> = ' + num(n.l) + ' units long and <i>w</i> = ' + num(n.w) + ' units wide. We want the <b>area</b>: how many unit squares fit inside.'; },
    key: function () { return [{ v: ['l', 'w'], t: 'The length <i>l</i> and the width <i>w</i> are two sides that meet at a corner.' }, { v: ['A'], t: 'The area <i>A</i> is the space inside, measured in square units.' }]; },
    solve: function (n) { return [{ say: 'Multiply the length and the width', tell: num(n.l) + ' · ' + num(n.w) + ' = ' + num(n.A) + '.', L: I('A'), R: num(n.l) + ' · ' + num(n.w) }, { say: 'Multiply', L: I('A'), R: num(n.A) }]; },
    answer: function (n) { return I('A') + ' = ' + num(n.A) + ' square units'; },
    check: function (n) { return { say: num(n.w) + ' rows of ' + num(n.l) + ' unit squares is ' + num(n.w) + ' · ' + num(n.l) + ' = ' + num(n.A) + ' squares, and the rectangle in the picture is wider than it is tall, just like ' + num(n.l) + ' by ' + num(n.w) + '. ✓', fly: num(n.A) }; }
  };
  F['rect-perim'] = {
    id: 'rect-perim', title: 'Perimeter of a Rectangle', unit: 1, lessons: ['1.4'],
    analogy: 'Walk all the way around the edge of the rectangle: you walk the length, the width, the length again, and the width again.',
    vars: { l: { sym: I('l'), color: C.blue }, w: { sym: I('w'), color: C.yellow }, P: { sym: I('P'), color: C.pink } }, unknown: 'P',
    formula: { L: [{ v: 'P' }], R: ['2', { v: 'l' }, ' + 2', { v: 'w' }] },
    gen: function (R) { return { l: R.int(4, 14), w: R.int(3, 9) }; }, calc: function (n) { n.P = 2 * n.l + 2 * n.w; return n; }, ok: function (n) { return n.l !== n.w && n.l / n.w <= 3.5 && n.w / n.l <= 1; },
    build: function (n) { return rectBuild(n, true); }, pic: function (n) { return rectBuild(n, true).svg; }, alt: function (n) { return rectBuild(n, true).alt; },
    see: function (n) { return 'This rectangle is <i>l</i> = ' + num(n.l) + ' long and <i>w</i> = ' + num(n.w) + ' wide. We want the <b>perimeter</b>, the total distance around the outside edge.'; },
    key: function () { return [{ v: ['l', 'w'], t: 'A rectangle has two sides of length <i>l</i> and two sides of width <i>w</i>.' }, { v: ['P'], t: 'The perimeter <i>P</i> is all four sides added together.' }]; },
    solve: function (n) { return [{ say: 'Double each side', tell: '2 · ' + num(n.l) + ' = ' + num(2 * n.l) + ' and 2 · ' + num(n.w) + ' = ' + num(2 * n.w) + '.', L: I('P'), R: '2 · ' + num(n.l) + ' + 2 · ' + num(n.w) }, { say: 'Multiply', L: I('P'), R: num(2 * n.l) + ' + ' + num(2 * n.w) }, { say: 'Add', L: I('P'), R: num(n.P) }]; },
    answer: function (n) { return I('P') + ' = ' + num(n.P); },
    check: function (n) { return { say: 'Adding all four sides: ' + num(n.l) + ' + ' + num(n.w) + ' + ' + num(n.l) + ' + ' + num(n.w) + ' = ' + num(n.P) + '. ✓ That is the pink path all the way around in the picture.', fly: num(n.P) }; }
  };

  /* ---------- parallelogram area ---------- */
  function pgBuild(n) {
    var W = 360, H = 240, off = n.off, f = fit([[0, 0], [n.b, 0], [n.b + off, n.h], [off, n.h]], W, H - 14, 46), A = f.P([0, 0]), B = f.P([n.b, 0]), Cc = f.P([n.b + off, n.h]), Dd = f.P([off, n.h]), Ft = [Dd[0], A[1]], svg = '';
    svg += K.poly([A, B, Cc, Dd], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.08 }) + K.line(A[0], A[1], B[0], B[1], { v: 'b', w: 5, d: 1 }) + K.line(Dd[0], Dd[1], Ft[0], Ft[1], { v: 'h', w: 4, dash: '7 5', d: 1 }) + K.right(Ft, [1, 0], [0, -1], 13, { stroke: K.MUTE });
    svg += K.label((A[0] + B[0]) / 2, A[1] + 26, 'b', num(n.b), { v: 'b', anchor: 'middle' }) + K.label(Dd[0] - 10, (Dd[1] + Ft[1]) / 2 + 6, 'h', num(n.h), { v: 'h', anchor: 'end' }) + K.label(18, 26, 'A', '', { v: 'A', anchor: 'start', ans: '= ' + num(n.A), q: '= ?', size: 18 });
    var alt = 'A parallelogram with a base of ' + num(n.b) + ' and a height of ' + num(n.h) + ', shown by a dashed line straight up from the base to the top side. Its area is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, C: Cc, D: Dd, Ft: Ft, s: f.s }, alt: alt };
  }
  F['pgram-area'] = {
    id: 'pgram-area', title: 'Area of a Parallelogram', unit: 7, lessons: ['7.1'],
    analogy: 'Cut off the slanted triangle at one end and slide it to the other end. The slanted shape turns into a rectangle with the same base and height.',
    vars: { b: { sym: I('b'), color: C.blue }, h: { sym: I('h'), color: C.yellow }, A: { sym: I('A'), color: C.pink } }, unknown: 'A',
    formula: { L: [{ v: 'A' }], R: [{ v: 'b' }, ' · ', { v: 'h' }] },
    gen: function (R) { return { b: R.int(5, 14), h: R.int(3, 9), off: R.int(1, 4) }; }, calc: function (n) { n.A = n.b * n.h; return n; }, ok: function (n) { return n.b / n.h <= 3.5 && n.h / n.b <= 1 && n.off < n.b - 1; },
    build: pgBuild, pic: function (n) { return pgBuild(n).svg; }, alt: function (n) { return pgBuild(n).alt; },
    see: function (n) { return 'This parallelogram has a <b>base</b> <i>b</i> = ' + num(n.b) + '. The <b>height</b> <i>h</i> = ' + num(n.h) + ' is the straight up-and-down distance between the top and bottom (the dashed line with the square corner), <b>not</b> the slanted side.'; },
    key: function () { return [{ v: ['b'], t: '<i>b</i> is the base, the side the height stands on.' }, { v: ['h'], t: '<i>h</i> is the height, measured at a right angle to the base.' }, { v: ['A'], t: '<i>A</i> is the area: base times height.' }]; },
    solve: function (n) { return [{ say: 'Multiply the base and the height', tell: num(n.b) + ' · ' + num(n.h) + ' = ' + num(n.A) + '.', L: I('A'), R: num(n.b) + ' · ' + num(n.h) }, { say: 'Multiply', L: I('A'), R: num(n.A) }]; },
    answer: function (n) { return I('A') + ' = ' + num(n.A) + ' square units'; },
    check: function (n) { return { say: 'Sliding the slanted end over makes a ' + num(n.b) + ' by ' + num(n.h) + ' rectangle, and ' + num(n.b) + ' · ' + num(n.h) + ' = ' + num(n.A) + '. ✓', fly: num(n.A) }; }
  };

  /* ---------- trapezoid area ---------- */
  function trBuild(n) {
    var W = 360, H = 240, off = (n.b2 - n.b1) / 2, f = fit([[0, 0], [n.b2, 0], [off + n.b1, n.h], [off, n.h]], W, H - 14, 46), BL = f.P([0, 0]), BR = f.P([n.b2, 0]), TR = f.P([off + n.b1, n.h]), TL = f.P([off, n.h]), Ft = [TL[0], BL[1]], svg = '';
    svg += K.poly([BL, BR, TR, TL], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.08 }) + K.line(TL[0], TL[1], TR[0], TR[1], { v: 'b1', w: 5, d: 1 }) + K.line(BL[0], BL[1], BR[0], BR[1], { v: 'b2', w: 5, d: 1 }) + K.line(TL[0], TL[1], Ft[0], Ft[1], { v: 'h', w: 4, dash: '7 5', d: 1 }) + K.right(Ft, [1, 0], [0, -1], 13, { stroke: K.MUTE });
    svg += K.label((TL[0] + TR[0]) / 2, TL[1] - 12, 'b₁', num(n.b1), { v: 'b1', anchor: 'middle', italic: true }) + K.label((BL[0] + BR[0]) / 2, BL[1] + 26, 'b₂', num(n.b2), { v: 'b2', anchor: 'middle', italic: true }) + K.label(TL[0] + 8, (TL[1] + Ft[1]) / 2 + 6, 'h', num(n.h), { v: 'h', anchor: 'start' }) + K.label(18, 26, 'A', '', { v: 'A', anchor: 'start', ans: '= ' + num(n.A), q: '= ?', size: 18 });
    var alt = 'A trapezoid with a top base of ' + num(n.b1) + ', a bottom base of ' + num(n.b2) + ', and a height of ' + num(n.h) + '. Its area is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { BL: BL, BR: BR, TL: TL, TR: TR, Ft: Ft, s: f.s }, alt: alt };
  }
  F['trap-area'] = {
    id: 'trap-area', title: 'Area of a Trapezoid', unit: 7, lessons: ['7.5'],
    analogy: 'Turn a trapezoid into a rectangle that is as wide as the average of the two bases. Then it is just that average width times the height.',
    vars: { b1: { sym: I('b') + '<sub>1</sub>', color: C.blue }, b2: { sym: I('b') + '<sub>2</sub>', color: C.green }, h: { sym: I('h'), color: C.yellow }, A: { sym: I('A'), color: C.pink } }, unknown: 'A',
    formula: { L: [{ v: 'A' }], R: [{ fr: [['1'], ['2']] }, '(', { v: 'b1' }, ' + ', { v: 'b2' }, ')', { v: 'h' }] },
    gen: function (R) { var b1 = R.int(4, 10); return { b1: b1, b2: b1 + 2 * R.int(1, 4), h: R.int(3, 8) }; }, calc: function (n) { n.A = (n.b1 + n.b2) * n.h / 2; return n; }, ok: function (n) { return n.b2 <= 18 && ((n.b1 + n.b2) * n.h) % 2 === 0 && n.h <= n.b2; },
    build: trBuild, pic: function (n) { return trBuild(n).svg; }, alt: function (n) { return trBuild(n).alt; },
    see: function (n) { return 'The two parallel sides, the <b>bases</b>, are <i>b</i><sub>1</sub> = ' + num(n.b1) + ' and <i>b</i><sub>2</sub> = ' + num(n.b2) + '. The <b>height</b> <i>h</i> = ' + num(n.h) + ' is the straight distance between them (the dashed line with the square corner).'; },
    key: function () { return [{ v: ['b1', 'b2'], t: '<i>b</i><sub>1</sub> and <i>b</i><sub>2</sub> are the two parallel sides.' }, { v: ['h'], t: '<i>h</i> is the height, measured at a right angle to the bases.' }, { v: ['A'], t: '<i>A</i> is the area: half of (the bases added) times the height.' }]; },
    solve: function (n) { var s = n.b1 + n.b2; return [{ say: 'Add the two bases', tell: num(n.b1) + ' + ' + num(n.b2) + ' = ' + num(s) + '.', L: I('A'), R: frac('1', '2') + '(' + num(n.b1) + ' + ' + num(n.b2) + ')' + num(n.h) }, { say: 'Add', L: I('A'), R: frac('1', '2') + '(' + num(s) + ')' + num(n.h) }, { say: 'Multiply the bases total by the height', tell: num(s) + ' · ' + num(n.h) + ' = ' + num(s * n.h) + '.', L: I('A'), R: frac('1', '2') + ' · ' + num(s * n.h) }, { say: 'Take half', L: I('A'), R: num(n.A) }]; },
    answer: function (n) { return I('A') + ' = ' + num(n.A) + ' square units'; },
    check: function (n) { var m = (n.b1 + n.b2) / 2; return { say: 'The average of the bases is ' + num(m) + ', and ' + num(m) + ' · ' + num(n.h) + ' = ' + num(n.A) + '. ✓ The area is between the small rectangle ' + num(n.b1) + ' by ' + num(n.h) + ' and the big one ' + num(n.b2) + ' by ' + num(n.h) + ', just like the picture.', fly: num(n.A) }; }
  };

  /* ---------- rhombus (or kite) area from the diagonals ---------- */
  function rbBuild(n) {
    var W = 360, H = 260, f = fit([[0, 0], [n.d1, 0], [n.d1 / 2, n.d2 / 2], [n.d1 / 2, -n.d2 / 2]], W - 70, H - 14, 52), L = f.P([0, 0]), R = f.P([n.d1, 0]), T = f.P([n.d1 / 2, n.d2 / 2]), Bt = f.P([n.d1 / 2, -n.d2 / 2]), O = f.P([n.d1 / 2, 0]), svg = '';
    svg += K.poly([L, T, R, Bt], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.08 }) + K.line(L[0], L[1], R[0], R[1], { v: 'd1', w: 4, d: 1 }) + K.line(T[0], T[1], Bt[0], Bt[1], { v: 'd2', w: 4, d: 1 }) + K.right(O, [1, 0], [0, -1], 13, { stroke: K.INK }) + K.dot(O[0], O[1], { r: 3 });
    svg += K.label(R[0] + 10, R[1] + 5, 'd₁', num(n.d1), { v: 'd1', anchor: 'start', italic: true }) + K.label(T[0], T[1] - 12, 'd₂', num(n.d2), { v: 'd2', anchor: 'middle', italic: true }) + K.label(18, 26, 'A', '', { v: 'A', anchor: 'start', ans: '= ' + num(n.A), q: '= ?', size: 18 });
    var alt = 'A rhombus with its two diagonals drawn. They cross at a right angle. The horizontal diagonal is ' + num(n.d1) + ' long and the vertical diagonal is ' + num(n.d2) + ' long. The area is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { L: L, R: R, T: T, B: Bt, O: O, s: f.s }, alt: alt };
  }
  F['rhombus-area'] = {
    id: 'rhombus-area', title: 'Area of a Rhombus or a Kite', unit: 7, lessons: ['7.3', '7.4'],
    analogy: 'A rhombus fits snugly inside a rectangle that is as wide as one diagonal and as tall as the other. The rhombus fills exactly half of that rectangle.',
    vars: { d1: { sym: I('d') + '<sub>1</sub>', color: C.blue }, d2: { sym: I('d') + '<sub>2</sub>', color: C.yellow }, A: { sym: I('A'), color: C.pink } }, unknown: 'A',
    formula: { L: [{ v: 'A' }], R: [{ fr: [['1'], ['2']] }, ' · ', { v: 'd1' }, ' · ', { v: 'd2' }] },
    gen: function (R) { return { d1: R.int(4, 16), d2: R.int(4, 12) }; }, calc: function (n) { n.A = n.d1 * n.d2 / 2; return n; }, ok: function (n) { return (n.d1 * n.d2) % 2 === 0 && n.d1 !== n.d2 && n.d1 / n.d2 <= 3 && n.d2 / n.d1 <= 3; },
    build: rbBuild, pic: function (n) { return rbBuild(n).svg; }, alt: function (n) { return rbBuild(n).alt; },
    see: function (n) { return 'The two <b>diagonals</b> of this rhombus cross at a right angle. One is <i>d</i><sub>1</sub> = ' + num(n.d1) + ' and the other is <i>d</i><sub>2</sub> = ' + num(n.d2) + '. We want the area. (A kite has perpendicular diagonals too, so the same formula works.)'; },
    key: function () { return [{ v: ['d1', 'd2'], t: '<i>d</i><sub>1</sub> and <i>d</i><sub>2</sub> are the lengths of the two diagonals, the segments from corner to opposite corner.' }, { v: ['A'], t: '<i>A</i> is the area: half the product of the diagonals.' }]; },
    solve: function (n) { return [{ say: 'Multiply the diagonals', tell: num(n.d1) + ' · ' + num(n.d2) + ' = ' + num(n.d1 * n.d2) + '.', L: I('A'), R: frac('1', '2') + ' · ' + num(n.d1) + ' · ' + num(n.d2) }, { say: 'Multiply', L: I('A'), R: frac('1', '2') + ' · ' + num(n.d1 * n.d2) }, { say: 'Take half', L: I('A'), R: num(n.A) }]; },
    answer: function (n) { return I('A') + ' = ' + num(n.A) + ' square units'; },
    check: function (n) { return { say: 'The rectangle around the rhombus is ' + num(n.d1) + ' by ' + num(n.d2) + ' = ' + num(n.d1 * n.d2) + ', and the rhombus is half of it: ' + num(n.A) + '. ✓ In the picture it fills half of that rectangle.', fly: num(n.A) }; }
  };

  /* ---------- similar triangles: a missing side ---------- */
  var SETS = [[4, 5, 6], [5, 6, 7], [6, 8, 10], [6, 7, 9], [4, 6, 8], [6, 9, 12], [8, 7, 10]];
  function triPts(a, b, c, s, ox) {      // A at (ox, 0), B at (ox + a*s, 0), C above; sides AB = a, BC = b, CA = c (scaled by s)
    var cosA = (a * a + c * c - b * b) / (2 * a * c), sinA = Math.sqrt(1 - cosA * cosA);
    return [[ox, 0], [ox + a * s, 0], [ox + c * cosA * s, c * sinA * s]];
  }
  function smBuild(n) {
    var f0, W = 360, H = 250, t1 = triPts(n.a, n.b, n.c, 1, 0), t2 = triPts(n.a, n.b, n.c, n.k, n.a + 1.5), f0 = fit(t1.concat(t2), W - 64, H - 26, 26), f = f0, P1 = t1.map(f.P), P2 = t2.map(f.P), svg = '';
    svg += K.poly(P1, { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.08 }) + K.poly(P2, { stroke: K.INK, w: 3, d: 1, fill: C.green, fop: 0.08 });
    svg += K.line(P1[0][0], P1[0][1], P1[1][0], P1[1][1], { v: 'AB', w: 5, d: 1 }) + K.line(P1[1][0], P1[1][1], P1[2][0], P1[2][1], { v: 'BC', w: 5, d: 1 }) + K.line(P2[0][0], P2[0][1], P2[1][0], P2[1][1], { v: 'DE', w: 5, d: 1 }) + K.line(P2[1][0], P2[1][1], P2[2][0], P2[2][1], { v: 'EF', w: 5, d: 1 });
    svg = tick(svg, P1[0], P1[2]); svg = tick(svg, P2[0], P2[2]);
    var yb = Math.max(P1[0][1], P2[0][1]) + 24;
    svg += K.label((P1[0][0] + P1[1][0]) / 2, yb, 'AB', num(n.a), { v: 'AB', anchor: 'middle', italic: false, size: 16 }) + K.label((P2[0][0] + P2[1][0]) / 2, yb, 'DE', num(n.DE), { v: 'DE', anchor: 'middle', italic: false, size: 16 });
    svg += K.label((P1[1][0] + P1[2][0]) / 2 + 12, (P1[1][1] + P1[2][1]) / 2 + 5, 'BC', num(n.b), { v: 'BC', anchor: 'start', italic: false, size: 16 }) + K.label((P2[1][0] + P2[2][0]) / 2 + 12, (P2[1][1] + P2[2][1]) / 2 + 5, 'EF', '', { v: 'EF', anchor: 'start', italic: false, size: 16, ans: '= ' + num(n.EF), q: '= ?' });
    svg += K.text(P1[0][0] - 2, P1[0][1] + 17, 'A', { size: 15, italic: 1, anchor: 'end' }) + K.text(P1[1][0] + 4, P1[1][1] + 17, 'B', { size: 15, italic: 1, anchor: 'start' }) + K.text(P1[2][0], P1[2][1] - 9, 'C', { size: 15, italic: 1, anchor: 'middle' }) + K.text(P2[0][0] - 2, P2[0][1] + 17, 'D', { size: 15, italic: 1, anchor: 'end' }) + K.text(P2[1][0] + 4, P2[1][1] + 17, 'E', { size: 15, italic: 1, anchor: 'start' }) + K.text(P2[2][0], P2[2][1] - 9, 'F', { size: 15, italic: 1, anchor: 'middle' });
    var alt = 'Two similar triangles, ABC and DEF. Side AB is ' + num(n.a) + ' and the matching side DE is ' + num(n.DE) + '. Side BC is ' + num(n.b) + '. The matching side EF is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { P1: P1, P2: P2, s: f.s }, alt: alt };
  }
  F['sim-side'] = {
    id: 'sim-side', title: 'Similar Triangles: Find a Missing Side', unit: 4, lessons: ['4.6'],
    analogy: 'A photo and its enlargement: every length grows by the same scale factor. Find the factor from one matching pair of sides, then use it on the side you need.',
    vars: { AB: { sym: 'AB', color: C.blue }, DE: { sym: 'DE', color: C.green }, BC: { sym: 'BC', color: C.yellow }, EF: { sym: 'EF', color: C.pink } }, unknown: 'EF',
    formula: { L: [{ v: 'EF' }], R: [{ v: 'BC' }, ' · ', { fr: [[{ v: 'DE' }], [{ v: 'AB' }]] }] },
    gen: function (R) { var s = R.pick(SETS); return { a: s[0], b: s[1], c: s[2], k: R.pick([1.5, 2, 2.5, 3]) }; },
    calc: function (n) { n.DE = n.a * n.k; n.EF = n.b * n.k; return n; }, ok: function (n) { return n.DE === Math.round(n.DE) && n.EF === Math.round(n.EF); },
    build: smBuild, pic: function (n) { return smBuild(n).svg; }, alt: function (n) { return smBuild(n).alt; },
    see: function (n) { return 'Triangles <i>ABC</i> and <i>DEF</i> are <b>similar</b>: same shape, different size (the tick marks show matching sides). <span class="ov">AB</span> matches <span class="ov">DE</span>, and <span class="ov">BC</span> matches <span class="ov">EF</span>. We want <span class="ov">EF</span>.'; },
    key: function () { return [{ v: ['AB', 'DE'], t: 'This matching pair gives the scale factor: <span class="ov">DE</span> ÷ <span class="ov">AB</span>.' }, { v: ['BC'], t: '<span class="ov">BC</span> is the side in the first triangle that matches the one we want.' }, { v: ['EF'], t: '<span class="ov">EF</span> is the matching side in the second triangle: <span class="ov">BC</span> times the scale factor.' }]; },
    solve: function (n) { return [{ say: 'Find the scale factor from the matching pair', tell: num(n.DE) + ' ÷ ' + num(n.a) + ' = ' + num(n.k) + '.', L: 'EF', R: num(n.b) + ' · ' + frac(num(n.DE), num(n.a)) }, { say: 'Divide', L: 'EF', R: num(n.b) + ' · ' + num(n.k) }, { say: 'Multiply', L: 'EF', R: num(n.EF) }]; },
    answer: function (n) { return 'EF = ' + num(n.EF); },
    check: function (n) { return { say: 'Every side of the big triangle is ' + num(n.k) + ' times its match: ' + num(n.a) + ' · ' + num(n.k) + ' = ' + num(n.DE) + ' and ' + num(n.b) + ' · ' + num(n.k) + ' = ' + num(n.EF) + '. ✓ The second triangle is the bigger copy in the picture.', fly: num(n.EF) }; }
  };

  /* ---------- similar figures: the area grows by the square of the scale factor ---------- */
  function saBuild(n) {
    var W = 360, H = 240, l = n.l, w = n.w, k = n.k, f = fit([[0, 0], [l, 0], [l, w], [0, w], [l + 1.2, 0], [l + 1.2 + k * l, 0], [l + 1.2 + k * l, k * w], [l + 1.2, k * w]], W, H - 28, 26), svg = '';
    var a = [f.P([0, w]), f.P([l, w]), f.P([l, 0]), f.P([0, 0])], b = [f.P([l + 1.2, k * w]), f.P([l + 1.2 + k * l, k * w]), f.P([l + 1.2 + k * l, 0]), f.P([l + 1.2, 0])];
    svg += K.poly(a, { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.14 }) + K.poly(b, { stroke: K.INK, w: 3, d: 1, fill: C.pink, fop: 0.14 });
    svg += K.label((a[0][0] + a[1][0]) / 2, (a[0][1] + a[2][1]) / 2 + 6, 'A₁', num(n.A1), { v: 'A1', anchor: 'middle', size: 16 }) + K.label((b[0][0] + b[1][0]) / 2, (b[0][1] + b[2][1]) / 2 + 6, 'A₂', '', { v: 'A2', anchor: 'middle', size: 20, ans: '= ' + num(n.A2), q: '= ?' });
    svg += K.label(W / 2, H - 10, 'k', num(n.k), { v: 'k', anchor: 'middle', size: 16, italic: true });
    var alt = 'Two similar rectangles side by side. The small one has an area of ' + num(n.A1) + '. The big one is ' + num(n.k) + ' times as long and ' + num(n.k) + ' times as wide. Its area is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { a: a, b: b, s: f.s }, alt: alt };
  }
  F['sim-area'] = {
    id: 'sim-area', title: 'Similar Figures: How the Area Grows', unit: 4, lessons: ['4.6'],
    analogy: 'Double a photo’s length and width and it needs four times as much paper: the length grows 2 times, the width grows 2 times, so the area grows 2 · 2 = 4 times.',
    vars: { k: { sym: I('k'), color: C.blue }, A1: { sym: I('A') + '<sub>1</sub>', color: C.yellow }, A2: { sym: I('A') + '<sub>2</sub>', color: C.pink } }, unknown: 'A2',
    formula: { L: [{ v: 'A2' }], R: [{ v: 'k' }, SQ, ' · ', { v: 'A1' }] },
    gen: function (R) { return { l: R.int(2, 6), w: R.int(2, 5), k: R.pick([2, 3, 1.5]) }; }, calc: function (n) { n.A1 = n.l * n.w; n.A2 = n.k * n.k * n.A1; return n; }, ok: function (n) { return n.l !== n.w && n.A2 === Math.round(n.A2) && n.k * n.l <= 12; },
    build: saBuild, pic: function (n) { return saBuild(n).svg; }, alt: function (n) { return saBuild(n).alt; },
    see: function (n) { return 'The small rectangle has area <i>A</i><sub>1</sub> = ' + num(n.A1) + '. The big one is a <b>similar</b> rectangle: every length is <i>k</i> = ' + num(n.k) + ' times as long. We want the big rectangle’s area, <i>A</i><sub>2</sub>.'; },
    key: function () { return [{ v: ['k'], t: '<i>k</i> is the scale factor for lengths: how many times longer every side is.' }, { v: ['A1'], t: '<i>A</i><sub>1</sub> is the area of the original figure.' }, { v: ['A2'], t: '<i>A</i><sub>2</sub> is the area of the enlarged figure. Area is measured in squares, so it grows by <i>k</i> · <i>k</i>, the scale factor squared.' }]; },
    solve: function (n) { return [{ say: 'Square the scale factor', tell: num(n.k) + SQ + ' = ' + num(n.k) + ' · ' + num(n.k) + ' = ' + num(n.k * n.k) + '.', L: I('A') + '<sub>2</sub>', R: num(n.k) + SQ + ' · ' + num(n.A1) }, { say: 'Square', L: I('A') + '<sub>2</sub>', R: num(n.k * n.k) + ' · ' + num(n.A1) }, { say: 'Multiply', L: I('A') + '<sub>2</sub>', R: num(n.A2) }]; },
    answer: function (n) { return I('A') + '<sub>2</sub> = ' + num(n.A2) + ' square units'; },
    check: function (n) { return { say: 'The big rectangle is ' + num(n.k) + ' times as long and ' + num(n.k) + ' times as wide, so it holds ' + num(n.k * n.k) + ' copies of the small one: ' + num(n.k * n.k) + ' · ' + num(n.A1) + ' = ' + num(n.A2) + '. ✓ (It is not just ' + num(n.k) + ' times as big.)', fly: num(n.A2) }; }
  };

  GEO.formulaList = ['ang-add', 'seg-add', 'lin-pair', 'comp', 'vert-ang', 'rect-area', 'rect-perim', 'tri-area', 'pyth-hyp', 'pyth-leg', 'distance', 'midpoint', 'alt-int', 'same-side', 'slope', 'slope-int', 'find-b', 'point-slope', 'par-slope', 'perp-slope', 'translate', 'reflect-x', 'reflect-y', 'reflect-yx', 'rotate90', 'rotate180', 'rotate270', 'dilate', 'sim-side', 'sim-area', 'tri-sum', 'ext-angle', 'iso-base', 'ang-bisect', 'tri-ineq-hi', 'tri-ineq-lo', 'midseg', 'centroid', 'pgram-consec', 'pgram-area', 'rect-diag', 'rhombus-area', 'trap-midseg', 'trap-area', 'poly-sum', 'poly-each', 'poly-ext'];
})();
