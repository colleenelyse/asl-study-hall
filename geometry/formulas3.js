/* asl.cool/geometry: formula animations, the third batch (2026-12-15): angle addition, vertical angles, alternate interior and same-side interior
   angles, perpendicular slopes, reflections over the axes, a 90° rotation, and isosceles base angles. Same format as formulas.js (see kit/formula.js).
   Pictures are drawn to true scale and angle. build(n) returns { svg, geo } so a node script can test the scale. Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  if (!window.KFORM || !GEO.formulas) return;
  var K = KFORM.K, C = KFORM.C, num = KFORM.num, par = K.par, frac = K.frac, F = GEO.formulas, D = Math.PI / 180;
  function I(s) { return '<i>' + s + '</i>'; }
  function aLab(cx, cy, r, a1, a2, cap) { var ang = a2 - a1, dl = Math.min(cap || 999, Math.max(r + 14, 22 / Math.sin(ang * D / 2))); return K.at(cx, cy, dl, (a1 + a2) / 2); }
  function fit(pts, W, H, pad) {
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1));
    return { s: s, P: function (p) { return [(W - (x1 - x0) * s) / 2 + (p[0] - x0) * s, (H - (y1 - y0) * s) / 2 + (y1 - p[1]) * s]; } };
  }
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

  /* ---------- Angle Addition ---------- */
  function addBuild(n) {
    var W = 360, H = 300, svg = '', t = n.A1 + n.B1, r = 34, f = fit([[0, 0], [1, 0], [Math.cos(n.B1 * D), Math.sin(n.B1 * D)], [Math.cos(t * D), Math.sin(t * D)]], W, H, 40), O = f.P([0, 0]), L = f.s;
    [0, n.B1, t].forEach(function (a) { var q = K.at(O[0], O[1], L, a); svg += K.line(O[0], O[1], q[0], q[1], { stroke: K.INK, w: 3, d: 1 }); });
    svg += K.wedge(O[0], O[1], r, n.B1, t, { v: 'A1', fop: 0.5 }) + K.wedge(O[0], O[1], r, 0, n.B1, { v: 'B1', fop: 0.5 });
    var q1 = aLab(O[0], O[1], r, n.B1, t, L * 0.7), q2 = aLab(O[0], O[1], r, 0, n.B1, L * 0.7), R2 = Math.min(L * 0.78, Math.max(Math.hypot(q1[0] - O[0], q1[1] - O[1]), Math.hypot(q2[0] - O[0], q2[1] - O[1])) + 20), qt = K.at(O[0], O[1], R2 + 22, t / 2);
    svg += K.arc(O[0], O[1], R2, 0, t, { v: 'T', w: 3, d: 1 });
    svg += K.text(q1[0], q1[1], K.ts(num(n.A1) + '°', { v: 'A1', src: 'A1' }), { size: 16, anchor: 'middle' }) + K.text(q2[0], q2[1], K.ts(num(n.B1) + '°', { v: 'B1', src: 'B1' }), { size: 16, anchor: 'middle' });
    svg += K.text(qt[0] + 6, qt[1], K.ts('', { ans: num(t) + '°', v: 'T', q: '?' }), { size: 17, anchor: 'start' });
    [['A', t], ['D', n.B1], ['C', 0]].forEach(function (p) { var q = K.at(O[0], O[1], L + 14, p[1]); svg += K.text(q[0] + 2, q[1] + 5, p[0], { size: 18, italic: 1, anchor: 'middle' }); });
    svg += K.text(O[0] - 14, O[1] + 18, 'B', { size: 18, italic: 1, anchor: 'middle' }) + K.dot(O[0], O[1], { r: 4 });
    var alt = 'Angle ABC is split by ray BD into angle ABD, ' + num(n.A1) + ' degrees, and angle DBC, ' + num(n.B1) + ' degrees. The whole angle ABC is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { O: O, t: t, B1: n.B1 }, alt: alt };
  }
  F['ang-add'] = {
    id: 'ang-add', title: 'Angle Addition Postulate', unit: 1, lessons: ['1.5'],
    analogy: 'Open a door part of the way, then a bit more. The total swing is the first part plus the second part.',
    vars: { A1: { sym: 'm∠' + I('ABD'), color: C.blue, unit: '°' }, B1: { sym: 'm∠' + I('DBC'), color: C.yellow, unit: '°' }, T: { sym: 'm∠' + I('ABC'), color: C.pink, unit: '°' } }, unknown: 'T',
    formula: { L: [{ v: 'A1' }, ' + ', { v: 'B1' }], R: [{ v: 'T' }] },
    gen: function (R) { return { A1: R.int(20, 80), B1: R.int(20, 80) }; }, calc: function (n) { n.T = n.A1 + n.B1; return n; }, ok: function (n) { return n.A1 >= 15 && n.B1 >= 15 && n.T <= 165; },
    build: addBuild, pic: function (n) { return addBuild(n).svg; }, alt: function (n) { return addBuild(n).alt; },
    see: function (n) { return 'Ray <span class="ov">BD</span> is inside ∠<i>ABC</i>, so it splits it into two smaller angles: m∠<i>ABD</i> = ' + num(n.A1) + '° and m∠<i>DBC</i> = ' + num(n.B1) + '°. We want the whole angle, m∠<i>ABC</i>.'; },
    key: function () { return [{ v: ['A1'], t: 'm∠<i>ABD</i> is the blue piece.' }, { v: ['B1'], t: 'm∠<i>DBC</i> is the yellow piece.' }, { v: ['T'], t: 'm∠<i>ABC</i> is the whole angle, the arc all the way around. The two pieces add up to it.' }]; },
    solve: function (n) { return [{ say: 'Add the two pieces', tell: num(n.A1) + '° + ' + num(n.B1) + '° = ' + num(n.T) + '°.', L: num(n.A1) + '° + ' + num(n.B1) + '°', R: 'm∠' + I('ABC') }, { say: 'Add', L: num(n.T) + '°', R: 'm∠' + I('ABC') }]; },
    answer: function (n) { return 'm∠' + I('ABC') + ' = ' + num(n.T) + '°'; },
    check: function (n) { return { say: 'The whole angle, ' + num(n.T) + '°, is wider than either piece (' + num(n.A1) + '° and ' + num(n.B1) + '°), and the pieces add back to it. ✓', fly: num(n.T) + '°' }; }
  };

  /* ---------- Vertical angles ---------- */
  function vertBuild(n) {
    var W = 360, H = 250, O = [180, 125], L = 140, f = 15, svg = '', r = 34, a2 = f + n.A;
    [f, a2].forEach(function (a) { var p = K.at(O[0], O[1], L, a), q = K.at(O[0], O[1], L, a + 180); svg += K.line(p[0], p[1], q[0], q[1], { stroke: K.INK, w: 3, d: 1 }); });
    svg += K.wedge(O[0], O[1], r, f, a2, { v: 'A', fop: 0.5 }) + K.wedge(O[0], O[1], r, f + 180, a2 + 180, { v: 'B', fop: 0.5 }) + K.dot(O[0], O[1], { r: 4 });
    var q1 = aLab(O[0], O[1], r, f, a2, 105), q2 = aLab(O[0], O[1], r, f + 180, a2 + 180, 105);
    svg += K.text(q1[0], q1[1], K.ts(num(n.A) + '°', { v: 'A', src: 'A' }), { size: 16, anchor: 'middle' }) + K.text(q2[0], q2[1], K.ts('', { ans: num(n.B) + '°', v: 'B' }), { size: 16, anchor: 'middle' });
    var alt = 'Two lines cross. One angle measures ' + num(n.A) + ' degrees. The angle directly across from it, its vertical angle, is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { O: O, f: f, a2: a2 }, alt: alt };
  }
  F['vert-ang'] = {
    id: 'vert-ang', title: 'Vertical Angles Theorem', unit: 1, lessons: ['1.6'],
    analogy: 'Open a pair of scissors: the angle between the blades on one side is exactly the same as the angle on the opposite side.',
    vars: { A: { sym: 'm∠1', color: C.blue, unit: '°' }, B: { sym: 'm∠3', color: C.pink, unit: '°' } }, unknown: 'B',
    formula: { L: [{ v: 'B' }], R: [{ v: 'A' }] },
    gen: function (R) { return { A: R.int(30, 150) }; }, calc: function (n) { n.B = n.A; return n; }, ok: function (n) { return n.A >= 25 && n.A <= 155 && n.A !== 90; },
    build: vertBuild, pic: function (n) { return vertBuild(n).svg; }, alt: function (n) { return vertBuild(n).alt; },
    see: function (n) { return 'Two lines cross. The blue angle, m∠1, is ' + num(n.A) + '°. The angle directly across the crossing, m∠3, is its <b>vertical angle</b>. We want m∠3.'; },
    key: function () { return [{ v: ['A'], t: 'm∠1 is the angle we know.' }, { v: ['B'], t: 'm∠3 is the angle across from it. Vertical angles are congruent, so it has the same measure.' }]; },
    solve: function (n) { return [{ say: 'Vertical angles are equal', tell: 'Vertical angles are congruent, so m∠3 = m∠1 = ' + num(n.A) + '°.', L: 'm∠3', R: num(n.A) + '°' }]; },
    answer: function (n) { return 'm∠3 = ' + num(n.B) + '°'; },
    check: function (n) { var s = 180 - n.A; return { say: 'Check with a linear pair: the angle next to m∠1 is 180° − ' + num(n.A) + '° = ' + num(s) + '°, and ' + num(n.B) + '° + ' + num(s) + '° = 180° too. Both angles look the same size in the picture. ✓', fly: num(n.B) + '°' }; }
  };

  /* ---------- Parallel lines: alternate interior and same-side interior ---------- */
  function parBuild(n, same) {
    var W = 360, H = 240, y1 = 70, y2 = 170, th = n.t, tn = Math.tan(th * D), P1 = [180 + 50 / tn, y1], P2 = [180 - 50 / tn, y2], svg = '', r = 30, u = [Math.cos(th * D), -Math.sin(th * D)];
    [y1, y2].forEach(function (y) { svg += K.line(24, y, W - 24, y, { stroke: K.INK, w: 3, d: 1 }); [0, 1].forEach(function (i) { var x = 52 + i * 9; svg += K.path('M' + (x - 6) + ' ' + (y - 6) + 'L' + x + ' ' + y + 'L' + (x - 6) + ' ' + (y + 6), { stroke: K.MUTE, w: 2 }); }); });
    var t0 = [P1[0] + u[0] * 62, P1[1] + u[1] * 62], t1 = [P2[0] - u[0] * 62, P2[1] - u[1] * 62];
    svg += K.line(t0[0], t0[1], t1[0], t1[1], { stroke: K.NEUT, w: 3, d: 1 });
    var a2 = same ? [th, 180] : [0, th];
    svg += K.wedge(P1[0], P1[1], r, 180, 180 + th, { v: 'A', fop: 0.5 }) + K.wedge(P2[0], P2[1], r, a2[0], a2[1], { v: 'B', fop: 0.5 }) + K.dot(P1[0], P1[1], { r: 4 }) + K.dot(P2[0], P2[1], { r: 4 });
    var q1 = aLab(P1[0], P1[1], r, 180, 180 + th, 70), q2 = aLab(P2[0], P2[1], r, a2[0], a2[1], 70);
    svg += K.text(q1[0], q1[1] + 4, K.ts(num(n.A) + '°', { v: 'A', src: 'A' }), { size: 16, anchor: 'middle' }) + K.text(q2[0], q2[1] + 4, K.ts('', { ans: num(n.B) + '°', v: 'B' }), { size: 16, anchor: 'middle' });
    var alt = 'Two parallel lines cut by a transversal. At the top crossing, the angle below the line on the left measures ' + num(n.A) + ' degrees. At the bottom crossing, the ' + (same ? 'same-side interior angle on the left, above the line,' : 'alternate interior angle on the right, above the line,') + ' is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { P1: P1, P2: P2, y1: y1, y2: y2, th: th }, alt: alt };
  }
  function parDef(o) {
    return {
      id: o.id, title: o.title, unit: 3, lessons: ['3.2'], analogy: o.analogy,
      vars: { A: { sym: 'm∠1', color: C.blue, unit: '°' }, B: { sym: 'm∠2', color: C.pink, unit: '°' } }, unknown: 'B', formula: o.formula,
      gen: function (R) { return { A: R.int(40, 140) }; }, calc: function (n) { n.B = o.same ? 180 - n.A : n.A; n.t = n.A; return n; }, ok: function (n) { return n.A >= 35 && n.A <= 145 && Math.abs(n.A - 90) > 6; },
      build: function (n) { return parBuild(n, o.same); }, pic: function (n) { return parBuild(n, o.same).svg; }, alt: function (n) { return parBuild(n, o.same).alt; },
      see: function (n) { return 'The two horizontal lines are <b>parallel</b> (the little arrows). A slanted line, the <b>transversal</b>, crosses both. m∠1 = ' + num(n.A) + '°. We want m∠2, ' + o.where + '.'; },
      key: function () { return [{ v: ['A'], t: 'm∠1 is the blue angle we know, between the two parallel lines.' }, { v: ['B'], t: 'm∠2 is the pink angle we want, ' + o.rule }]; },
      solve: function (n) { return o.same ? [{ say: 'Subtract ' + num(n.A) + '° from both sides', tell: 'Subtract ' + num(n.A) + '° from both sides.', L: 'm∠2', R: '180° − ' + num(n.A) + '°' }, { say: 'Subtract', L: 'm∠2', R: num(n.B) + '°' }] : [{ say: 'Alternate interior angles are equal', tell: 'Alternate interior angles are congruent when the lines are parallel.', L: 'm∠2', R: num(n.A) + '°' }]; },
      answer: function (n) { return 'm∠2 = ' + num(n.B) + '°'; },
      check: function (n) { return { say: o.same ? num(n.A) + '° + ' + num(n.B) + '° = 180°. ✓ ' + (n.A > 90 ? 'Angle 1 is wide, so angle 2 is narrow, like the picture.' : 'Angle 1 is narrow, so angle 2 is wide, like the picture.') : 'Both angles open the same way in the picture, so ' + num(n.A) + '° and ' + num(n.B) + '° match. ✓', fly: num(n.B) + '°' }; }
    };
  }
  F['alt-int'] = parDef({ id: 'alt-int', title: 'Parallel Lines: Alternate Interior Angles', same: false, formula: { L: [{ v: 'A' }], R: [{ v: 'B' }] }, analogy: 'The letter Z: its two inside corners are the same size. That is what alternate interior angles look like.', where: 'the angle on the other side of the transversal, between the lines', rule: 'on the opposite side of the transversal, also between the lines (alternate interior). They are congruent.' });
  F['same-side'] = parDef({ id: 'same-side', title: 'Parallel Lines: Same-Side Interior Angles', same: true, formula: { L: [{ v: 'A' }, ' + ', { v: 'B' }], R: ['180°'] }, analogy: 'The letter C: its two inside corners are on the same side and lean on each other to make a straight line, 180°.', where: 'the angle on the same side of the transversal, between the lines', rule: 'on the same side of the transversal, also between the lines (same-side interior). Together they make 180°.' });

  /* ---------- Isosceles triangle base angles ---------- */
  function isoBuild(n) {
    var W = 360, H = 270, h = n.V / 2, L = Math.min(150 / Math.sin(h * D), 205 / Math.cos(h * D)), Ap = [180, 30], hb = L * Math.sin(h * D), by = 30 + L * Math.cos(h * D), Bl = [180 - hb, by], Br = [180 + hb, by], svg = '', r = 30;
    var off = (H - 30 - L * Math.cos(h * D)) / 2 - 14; Ap = [180, 30 + off]; Bl = [180 - hb, by + off]; Br = [180 + hb, by + off];
    svg += K.poly([Ap, Bl, Br], { stroke: K.INK, w: 3, d: 1 });
    [[Ap, Bl], [Ap, Br]].forEach(function (s) { var m = [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2], dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1], l = Math.hypot(dx, dy), nx = -dy / l * 7, ny = dx / l * 7; svg += K.line(m[0] - nx, m[1] - ny, m[0] + nx, m[1] + ny, { stroke: K.INK, w: 2.5 }); });
    svg += K.wedge(Ap[0], Ap[1], r, 270 - h, 270 + h, { v: 'V', fop: 0.5 }) + K.wedge(Bl[0], Bl[1], r, 0, n.B, { v: 'B', fop: 0.5 }) + K.wedge(Br[0], Br[1], r, 180 - n.B, 180, { v: 'B', fop: 0.5 });
    var qa = aLab(Ap[0], Ap[1], r, 270 - h, 270 + h, 80), ql = aLab(Bl[0], Bl[1], r, 0, n.B, 80), qr = aLab(Br[0], Br[1], r, 180 - n.B, 180, 80);
    svg += K.text(qa[0], qa[1], K.ts(num(n.V) + '°', { v: 'V', src: 'V' }), { size: 16, anchor: 'middle' }) + K.text(ql[0], ql[1] + 4, K.ts('', { ans: num(n.B) + '°', v: 'B' }), { size: 16, anchor: 'middle' }) + K.text(qr[0], qr[1] + 4, K.ts('', { ans: num(n.B) + '°', v: 'B' }), { size: 16, anchor: 'middle' });
    var alt = 'An isosceles triangle with a ' + num(n.V) + ' degree angle at the top. The two equal sides are marked. The two base angles are unknown, and they are equal.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: Ap, Bl: Bl, Br: Br }, alt: alt };
  }
  F['iso-base'] = {
    id: 'iso-base', title: 'Isosceles Triangle: Find the Base Angles', unit: 5, lessons: ['5.4'],
    analogy: 'A seesaw with equal arms: both ends tilt the same way. The two base angles are twins, so split what is left after the top angle in half.',
    vars: { V: { sym: 'm∠' + I('V'), color: C.blue, unit: '°' }, B: { sym: 'm∠' + I('B'), color: C.pink, unit: '°' } }, unknown: 'B',
    formula: { L: [{ v: 'B' }], R: [{ fr: [['180° − ', { v: 'V' }], ['2']] }] },
    gen: function (R) { return { V: R.int(10, 60) * 2 }; }, calc: function (n) { n.B = (180 - n.V) / 2; return n; }, ok: function (n) { return n.V >= 20 && n.V <= 130 && n.V % 2 === 0; },
    build: isoBuild, pic: function (n) { return isoBuild(n).svg; }, alt: function (n) { return isoBuild(n).alt; },
    see: function (n) { return 'This triangle is <b>isosceles</b>: the two tick-marked sides are equal. The angle at the top, the <b>vertex angle</b>, is ' + num(n.V) + '°. We want each of the two <b>base angles</b>, which are equal to each other.'; },
    key: function () { return [{ v: ['V'], t: 'm∠<i>V</i> is the angle at the top, between the two equal sides.' }, { v: ['B'], t: 'm∠<i>B</i> is each base angle. They are equal, and all three angles add to 180°, so the two base angles share what is left after the top angle.' }]; },
    solve: function (n) { var s = 180 - n.V; return [{ say: 'Subtract the top angle from 180°', tell: 'The three angles add to 180°, so the two base angles share 180° − ' + num(n.V) + '° = ' + num(s) + '°.', L: 'm∠' + I('B'), R: frac('180° − ' + num(n.V) + '°', '2') }, { say: 'Subtract', L: 'm∠' + I('B'), R: frac(num(s) + '°', '2') }, { say: 'Divide by 2', L: 'm∠' + I('B'), R: num(n.B) + '°' }]; },
    answer: function (n) { return 'm∠' + I('B') + ' = ' + num(n.B) + '°'; },
    check: function (n) { return { say: num(n.V) + '° + ' + num(n.B) + '° + ' + num(n.B) + '° = 180°. ✓ ' + (n.V < 60 ? 'A narrow top means wide base angles, like the picture.' : n.V > 60 ? 'A wide top means narrow base angles, like the picture.' : 'All three angles are 60°: an equilateral triangle.'), fly: num(n.B) + '°' }; }
  };

  /* ---------- Reflections over the x-axis and y-axis, and a 90° rotation ---------- */
  function mirrorBuild(n, axis) {
    var W = 360, H = 300, G = planeBox(W, H, [n.x, n.xp], [n.y, n.yp], 6), svg = G.svg, P = [G.X(n.x), G.Y(n.y)], P2 = [G.X(n.xp), G.Y(n.yp)];
    if (axis === 'x') svg += K.line(18, G.Y(0), W - 18, G.Y(0), { stroke: C.yellow, w: 3.5, d: 1 }); else svg += K.line(G.X(0), 18, G.X(0), H - 18, { stroke: C.yellow, w: 3.5, d: 1 });
    svg += K.line(P[0], P[1], P2[0], P2[1], { stroke: K.MUTE, w: 2, dash: '6 5' }) + K.dot(P[0], P[1], { r: 6, v: 'x' }) + K.dot(P2[0], P2[1], { r: 6, v: 'Pp' });
    var up = axis === 'x' ? n.y > 0 : n.y > 0;
    svg += K.text(clampX(P[0], W), P[1] + (up ? -11 : 22), ptName('P', num(n.x), num(n.y)), { size: 16, anchor: 'middle' });
    svg += K.label(clampX(P2[0], W), P2[1] + (axis === 'x' ? (up ? 22 : -11) : (up ? -11 : 22)), 'P′', '', { v: 'Pp', anchor: 'middle', ans: '= (' + num(n.xp) + ', ' + num(n.yp) + ')', q: '= ?', size: 16 });
    svg += K.text(axis === 'x' ? W - 20 : G.X(0) + 8, axis === 'x' ? G.Y(0) - 8 : 28, 'mirror', { size: 14, fill: C.yellow, anchor: axis === 'x' ? 'end' : 'start', weight: 600 });
    var alt = 'A coordinate grid. Point P is at (' + num(n.x) + ', ' + num(n.y) + '). Its mirror image P prime is across the ' + axis + '-axis, at an unknown spot.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, P: P, P2: P2 }, alt: alt };
  }
  function mirrorDef(axis) {
    var X = axis === 'x', nm = X ? 'x-axis' : 'y-axis';
    return {
      id: 'reflect-' + axis, title: 'Reflection over the ' + nm, unit: 4, lessons: ['4.2'],
      analogy: 'Stand a mirror on the ' + nm + '. Your reflection is the same distance behind the mirror as you are in front, ' + (X ? 'upside down.' : 'flipped left to right.'),
      vars: { x: XY.x, y: XY.y, Pp: { sym: I('P′'), color: C.pink } }, unknown: 'Pp',
      formula: { L: [{ v: 'Pp' }], R: X ? ['(', { v: 'x', p: 1 }, ', −', { v: 'y', p: 1 }, ')'] : ['(−', { v: 'x', p: 1 }, ', ', { v: 'y', p: 1 }, ')'] },
      gen: function (R) { return { x: R.int(1, 5) * (R.chance(0.5) ? 1 : -1), y: R.int(1, 5) * (R.chance(0.5) ? 1 : -1) }; },
      calc: function (n) { n.xp = X ? n.x : -n.x; n.yp = X ? -n.y : n.y; return n; }, ok: function (n) { return n.x !== 0 && n.y !== 0; },
      build: function (n) { return mirrorBuild(n, axis); }, pic: function (n) { return mirrorBuild(n, axis).svg; }, alt: function (n) { return mirrorBuild(n, axis).alt; },
      see: function (n) { return 'Point <i>P</i> is at (' + num(n.x) + ', ' + num(n.y) + '). The yellow line is the mirror, the ' + nm + '. We want <i>P′</i>, the reflection of <i>P</i>.'; },
      key: function () { return [{ v: ['x', 'y'], t: '(<i>x</i>, <i>y</i>) is where the point starts.' }, { v: ['Pp'], t: '<i>P′</i> is the mirror image. ' + (X ? 'The <i>x</i> stays the same, and the <i>y</i> changes sign.' : 'The <i>y</i> stays the same, and the <i>x</i> changes sign.') }]; },
      solve: function (n) { return [{ say: X ? 'Keep ' + I('x') + ', change the sign of ' + I('y') : 'Change the sign of ' + I('x') + ', keep ' + I('y'), tell: X ? 'Keep x = ' + num(n.x) + '. The opposite of ' + par(n.y) + ' is ' + num(-n.y) + '.' : 'The opposite of ' + par(n.x) + ' is ' + num(-n.x) + '. Keep y = ' + num(n.y) + '.', L: I('P′'), R: X ? '(' + num(n.x) + ', −' + par(n.y) + ')' : '(−' + par(n.x) + ', ' + num(n.y) + ')' }, { say: 'Simplify', L: I('P′'), R: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }]; },
      answer: function (n) { return I('P′') + ' = (' + num(n.xp) + ', ' + num(n.yp) + ')'; },
      check: function (n) { return { say: '<i>P</i> and <i>P′</i> are the same distance from the ' + nm + ', on opposite sides, and the dashed line between them crosses the mirror at a right angle, just like the picture. ✓', fly: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }; }
    };
  }
  F['reflect-x'] = mirrorDef('x'); F['reflect-y'] = mirrorDef('y');
  function rotBuild(n) {
    var W = 360, H = 300, G = planeBox(W, H, [n.x, n.xp], [n.y, n.yp], 6), svg = G.svg, O = [G.X(0), G.Y(0)], P = [G.X(n.x), G.Y(n.y)], P2 = [G.X(n.xp), G.Y(n.yp)], rr = Math.hypot(P[0] - O[0], P[1] - O[1]), a0 = Math.atan2(n.y, n.x) / D;
    svg += K.arc(O[0], O[1], rr, a0, a0 + 90, { stroke: C.yellow, w: 3, d: 1 }) + K.line(O[0], O[1], P[0], P[1], { stroke: K.MUTE, w: 2, dash: '6 5' }) + K.line(O[0], O[1], P2[0], P2[1], { stroke: K.MUTE, w: 2, dash: '6 5' });
    svg += K.dot(O[0], O[1], { r: 4 }) + K.dot(P[0], P[1], { r: 6, v: 'x' }) + K.dot(P2[0], P2[1], { r: 6, v: 'Pp' });
    function rl(p, content) { var dx = (p[0] - O[0]) / rr, dy = (p[1] - O[1]) / rr, an = dx > 0.35 ? 'start' : dx < -0.35 ? 'end' : 'middle'; return [p[0] + dx * 14 + (an === 'start' ? 2 : an === 'end' ? -2 : 0), Math.max(18, Math.min(H - 6, p[1] + dy * 16 + 5)), an]; }
    var l1 = rl(P), l2 = rl(P2);
    svg += K.text(l1[0], l1[1], ptName('P', num(n.x), num(n.y)), { size: 16, anchor: l1[2] }) + K.label(l2[0], l2[1], 'P′', '', { v: 'Pp', anchor: l2[2], ans: '= (' + num(n.xp) + ', ' + num(n.yp) + ')', q: '= ?', size: 16 });
    svg += K.text(18, H - 10, 'turn 90° counterclockwise', { size: 14, fill: C.yellow, anchor: 'start', weight: 600 });
    var alt = 'A coordinate grid. Point P is at (' + num(n.x) + ', ' + num(n.y) + '). A curved arrow turns it 90 degrees counterclockwise around the origin to the unknown point P prime.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, O: O, P: P, P2: P2 }, alt: alt };
  }
  F['rotate90'] = {
    id: 'rotate90', title: 'Rotation 90° Counterclockwise About the Origin', unit: 4, lessons: ['4.3'],
    analogy: 'The hands of a clock going backward: turn a quarter turn, and the point swings around the center without changing its distance from it.',
    vars: { x: XY.x, y: XY.y, Pp: { sym: I('P′'), color: C.pink } }, unknown: 'Pp',
    formula: { L: [{ v: 'Pp' }], R: ['(−', { v: 'y', p: 1 }, ', ', { v: 'x', p: 1 }, ')'] },
    gen: function (R) { return { x: R.int(1, 5) * (R.chance(0.5) ? 1 : -1), y: R.int(1, 5) * (R.chance(0.5) ? 1 : -1) }; },
    calc: function (n) { n.xp = -n.y; n.yp = n.x; return n; }, ok: function (n) { return n.x !== 0 && n.y !== 0 && Math.abs(n.x) !== Math.abs(n.y) || (n.x !== 0 && n.y !== 0); },
    build: rotBuild, pic: function (n) { return rotBuild(n).svg; }, alt: function (n) { return rotBuild(n).alt; },
    see: function (n) { return 'Point <i>P</i> is at (' + num(n.x) + ', ' + num(n.y) + '). Turn it 90° counterclockwise around the origin (the yellow arc). We want where it lands, <i>P′</i>.'; },
    key: function () { return [{ v: ['x', 'y'], t: '(<i>x</i>, <i>y</i>) is where the point starts.' }, { v: ['Pp'], t: '<i>P′</i> is where it lands. The old <i>y</i> becomes the new <i>x</i> with its sign flipped, and the old <i>x</i> becomes the new <i>y</i>.' }]; },
    solve: function (n) { return [{ say: 'Swap the coordinates and change the new first sign', tell: 'The new x is the opposite of the old y: −' + par(n.y) + ' = ' + num(n.xp) + '. The new y is the old x: ' + num(n.x) + '.', L: I('P′'), R: '(−' + par(n.y) + ', ' + num(n.x) + ')' }, { say: 'Simplify', L: I('P′'), R: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }]; },
    answer: function (n) { return I('P′') + ' = (' + num(n.xp) + ', ' + num(n.yp) + ')'; },
    check: function (n) { return { say: '<i>P</i> and <i>P′</i> are the same distance from the origin, and the two dashed lines make a right angle, just like the picture. ✓', fly: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }; }
  };

  /* ---------- Perpendicular slopes ---------- */
  function recip(m) { return Math.abs(m - Math.round(m)) < 1e-9 ? (m > 0 ? '−' + frac('1', num(m)) : frac('1', num(-m))) : num(-1 / m); }
  function perpBuild(n) {
    var W = 360, PH = 270, H = PH + 34, G = K.plane({ x0: -6, x1: 6, y0: -6, y1: 6, w: W, h: PH, pad: 18 }), svg = G.svg, O = [G.X(0), G.Y(0)], d1 = [1, -n.m1], d2 = [1, -n.m2], b = [18, W - 18, 18, PH - 18];
    var e1 = clipLine(O, d1, b[0], b[1], b[2], b[3]), e2 = clipLine(O, d2, b[0], b[1], b[2], b[3]);
    svg += K.line(e1[0][0], e1[0][1], e1[1][0], e1[1][1], { v: 'm1', w: 4, d: 1 }) + K.line(e2[0][0], e2[0][1], e2[1][0], e2[1][1], { v: 'm2', w: 4, d: 1 });
    var l1 = Math.hypot(d1[0], d1[1]), u = [d1[0] / l1, d1[1] / l1], v = [-u[1], u[0]];
    svg += K.right(O, u, v, 16, { stroke: K.INK }) + K.dot(O[0], O[1], { r: 4 });
    svg += K.label(16, PH + 22, 'm₁', num(n.m1), { v: 'm1', anchor: 'start', italic: true }) + K.label(150, PH + 22, 'm₂', '', { v: 'm2', anchor: 'start', italic: true, ans: '= ' + (Math.abs(n.m2 - Math.round(n.m2)) < 1e-9 ? num(n.m2) : '−1/' + num(n.m1)) });
    var alt = 'A coordinate grid with two perpendicular lines through the origin. The blue line has slope ' + num(n.m1) + '. The slope of the other line is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { O: O, d1: d1, d2: d2, u: G.u }, alt: alt };
  }
  F['perp-slope'] = {
    id: 'perp-slope', title: 'Perpendicular Lines: Find the Slope', unit: 3, lessons: ['3.6'],
    analogy: 'Tilt a ladder one way and its crossing partner must tip the other way: flip the number upside down and change the sign.',
    vars: { m1: { sym: I('m') + '<sub>1</sub>', color: C.blue }, m2: { sym: I('m') + '<sub>2</sub>', color: C.pink } }, unknown: 'm2',
    formula: { L: [{ v: 'm2' }], R: [{ fr: [['−1'], [{ v: 'm1', p: 1 }]] }] },
    gen: function (R) { return { m1: R.pick([2, 3, 4, -2, -3, -4, 0.5, 0.25, -0.5, -0.25, 5, -5]) }; }, calc: function (n) { n.m2 = -1 / n.m1; return n; }, ok: function (n) { return n.m1 !== 0 && Math.abs(n.m1) <= 5; },
    build: perpBuild, pic: function (n) { return perpBuild(n).svg; }, alt: function (n) { return perpBuild(n).alt; },
    see: function (n) { return 'The blue line has slope <i>m</i><sub>1</sub> = ' + num(n.m1) + '. The pink line is <b>perpendicular</b> to it (the little square is a right angle). We want the pink line’s slope, <i>m</i><sub>2</sub>.'; },
    key: function () { return [{ v: ['m1'], t: '<i>m</i><sub>1</sub> is the blue line’s slope.' }, { v: ['m2'], t: '<i>m</i><sub>2</sub> is the pink line’s slope: the <b>negative reciprocal</b> of <i>m</i><sub>1</sub>. Flip it upside down and change the sign.' }]; },
    solve: function (n) { return [{ say: 'Take the negative reciprocal', tell: 'Flip ' + num(n.m1) + ' upside down and change its sign.', L: I('m') + '<sub>2</sub>', R: frac('−1', par(n.m1)) }, { say: 'Simplify', L: I('m') + '<sub>2</sub>', R: Math.abs(n.m2 - Math.round(n.m2)) < 1e-9 ? num(n.m2) : recip(n.m1) }]; },
    answer: function (n) { return I('m') + '<sub>2</sub> = ' + (Math.abs(n.m2 - Math.round(n.m2)) < 1e-9 ? num(n.m2) : recip(n.m1)); },
    check: function (n) { return { say: 'Multiply the slopes: ' + par(n.m1) + ' · ' + (Math.abs(n.m2 - Math.round(n.m2)) < 1e-9 ? par(n.m2) : '(' + recip(n.m1) + ')') + ' = −1. ✓ Perpendicular lines always multiply to −1. ' + (n.m1 > 0 ? 'One line goes up to the right and the other goes down, like the picture.' : 'One line goes down to the right and the other goes up, like the picture.'), fly: Math.abs(n.m2 - Math.round(n.m2)) < 1e-9 ? num(n.m2) : '−1/' + num(n.m1) }; }
  };

  GEO.formulaList = ['ang-add', 'seg-add', 'lin-pair', 'comp', 'vert-ang', 'pyth-hyp', 'pyth-leg', 'distance', 'midpoint', 'alt-int', 'same-side', 'slope', 'slope-int', 'perp-slope', 'translate', 'reflect-x', 'reflect-y', 'rotate90', 'dilate', 'tri-sum', 'ext-angle', 'iso-base', 'midseg', 'poly-sum', 'poly-each'];
})();
