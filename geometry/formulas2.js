/* asl.cool/geometry: formula animations, the second batch (2026-12-15): segment addition, linear pairs, complementary angles, exterior angle,
   midsegment, slope-intercept, translation, dilation. Same format as formulas.js (see kit/formula.js). Pictures are drawn to true scale and angle.
   Each definition has build(n) returning { svg, geo } so a node script can test the scale. Plain ES5. Nothing is saved or sent anywhere. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  if (!window.KFORM || !GEO.formulas) return;
  var K = KFORM.K, C = KFORM.C, num = KFORM.num, par = K.par, frac = K.frac, F = GEO.formulas, D = Math.PI / 180;
  function I(s) { return '<i>' + s + '</i>'; }
  function addb(b) { return b < 0 ? ' − ' + num(-b) : ' + ' + num(b); }
  function plain(sym, v, o) { o = o || {}; o.italic = false; return K.label(o.x, o.y, sym, num(v), o); }
  function after(list) { GEO.formulaList = list; }

  /* ---------- Segment Addition ---------- */
  function segBuild(n) {
    var W = 360, H = 156, x0 = 30, L = 300, k = L / (n.AB + n.BC), A = [x0, 60], B = [x0 + n.AB * k, 60], E = [x0 + L, 60], svg = '';
    svg += K.line(A[0], 60, B[0], 60, { v: 'AB', w: 7, d: 1 }) + K.line(B[0], 60, E[0], 60, { v: 'BC', w: 7, d: 1 });
    [A, B, E].forEach(function (p) { svg += K.dot(p[0], p[1], { r: 6 }); });
    [['A', A], ['B', B], ['C', E]].forEach(function (p) { svg += K.text(p[1][0], 90, p[0], { size: 18, italic: 1, anchor: 'middle' }); });
    svg += K.label((A[0] + B[0]) / 2, 38, 'AB', num(n.AB), { v: 'AB', anchor: 'middle', italic: false }) + K.label((B[0] + E[0]) / 2, 38, 'BC', num(n.BC), { v: 'BC', anchor: 'middle', italic: false });
    svg += K.line(A[0], 108, E[0], 108, { v: 'AC', w: 3, d: 1 }) + K.line(A[0], 102, A[0], 114, { v: 'AC', w: 3 }) + K.line(E[0], 102, E[0], 114, { v: 'AC', w: 3 });
    svg += K.label((A[0] + E[0]) / 2, 136, 'AC', '', { v: 'AC', anchor: 'middle', italic: false, ans: '= ' + num(n.AC) });
    var alt = 'Points A, B, and C in a row. Segment AB is ' + num(n.AB) + ' long and segment BC is ' + num(n.BC) + ' long. The whole segment AC is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, C: E, k: k }, alt: alt };
  }
  F['seg-add'] = {
    id: 'seg-add', title: 'Segment Addition Postulate', unit: 1, lessons: ['1.2'],
    analogy: 'Walk from your house to the park, then from the park to school. The whole trip is the two walks added together.',
    vars: { AB: { sym: 'AB', color: C.blue }, BC: { sym: 'BC', color: C.yellow }, AC: { sym: 'AC', color: C.pink } }, unknown: 'AC',
    formula: { L: [{ v: 'AB' }, ' + ', { v: 'BC' }], R: [{ v: 'AC' }] },
    gen: function (R) { return { AB: R.int(4, 12), BC: R.int(4, 12) }; },
    calc: function (n) { n.AC = n.AB + n.BC; return n; },
    ok: function (n) { return n.AB >= 4 && n.BC >= 4 && n.AB / n.BC <= 3 && n.BC / n.AB <= 3; },
    build: segBuild, pic: function (n) { return segBuild(n).svg; }, alt: function (n) { return segBuild(n).alt; },
    see: function (n) { return 'Point <i>B</i> is between <i>A</i> and <i>C</i>. Piece <span class="ov">AB</span> is ' + num(n.AB) + ' and piece <span class="ov">BC</span> is ' + num(n.BC) + '. We want the whole segment <span class="ov">AC</span>.'; },
    key: function () { return [{ v: ['AB'], t: '<span class="ov">AB</span> is the first piece, from <i>A</i> to <i>B</i>.' }, { v: ['BC'], t: '<span class="ov">BC</span> is the second piece, from <i>B</i> to <i>C</i>.' }, { v: ['AC'], t: '<span class="ov">AC</span> is the whole segment. The two pieces add up to it.' }]; },
    solve: function (n) { return [{ say: 'Add the two pieces', tell: 'Add the two pieces: ' + num(n.AB) + ' + ' + num(n.BC) + ' = ' + num(n.AC) + '.', L: num(n.AB) + ' + ' + num(n.BC), R: 'AC' }, { say: 'Add', L: num(n.AC), R: 'AC' }]; },
    answer: function (n) { return 'AC = ' + num(n.AC); },
    check: function (n) { return { say: 'The whole segment, ' + num(n.AC) + ', is longer than either piece (' + num(n.AB) + ' and ' + num(n.BC) + '), and the pieces add back to it: ' + num(n.AB) + ' + ' + num(n.BC) + ' = ' + num(n.AC) + '. ✓', fly: num(n.AC) }; }
  };

  /* ---------- Linear pair (180°) and complementary angles (90°) ---------- */
  function pairBuild(n, total) {
    var lin = total === 180, W = 360, H = lin ? 210 : 270, O = lin ? [180, 176] : [90, 236], r = 36, svg = '', a = n.A, bis1 = a / 2, bis2 = a + n.B / 2;
    var len = lin ? 120 : 175;
    svg += K.wedge(O[0], O[1], r, 0, a, { v: 'A', fop: 0.5 }) + K.wedge(O[0], O[1], r, a, total, { v: 'B', fop: 0.5 });
    var base = lin ? [K.at(O[0], O[1], 135, 180), K.at(O[0], O[1], 135, 0)] : [O, K.at(O[0], O[1], 235, 0)];
    svg += K.line(base[0][0], base[0][1], base[1][0], base[1][1], { stroke: K.INK, w: 3, d: 1 });
    if (!lin) { var up = K.at(O[0], O[1], 200, 90); svg += K.line(O[0], O[1], up[0], up[1], { stroke: K.INK, w: 3, d: 1 }) + K.right(O, [1, 0], [0, -1], 14, { stroke: K.MUTE }); }
    var ray = K.at(O[0], O[1], len, a); svg += K.line(O[0], O[1], ray[0], ray[1], { stroke: K.INK, w: 3, d: 1 }) + K.dot(O[0], O[1], { r: 4 });
    function lab(v, ang, bis, txt) {
      var dl = Math.max(r + 15, 22 / Math.sin(ang * D / 2)), q = K.at(O[0], O[1], Math.min(dl, len - 12), bis);
      return K.text(q[0], q[1], v === 'B' ? K.ts('', { ans: txt, v: 'B' }) : K.ts(txt, { v: 'A', src: 'A' }), { size: 16, anchor: 'middle' });
    }
    svg += lab('A', a, bis1, num(n.A) + '°') + lab('B', n.B, bis2, num(n.B) + '°');
    var alt = lin ? 'A straight line with a ray from the middle. The ray makes a ' + num(n.A) + ' degree angle on one side. The angle on the other side is unknown.' : 'A right angle split by a ray into a ' + num(n.A) + ' degree angle and an unknown angle.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { O: O, ray: ray, a: a, b: n.B, total: total }, alt: alt };
  }
  function pairDef(o) {
    var T = o.total;
    return {
      id: o.id, title: o.title, unit: 1, lessons: ['1.6'], analogy: o.analogy,
      vars: { A: { sym: 'm∠1', color: C.blue, unit: '°' }, B: { sym: 'm∠2', color: C.yellow, unit: '°' } }, unknown: 'B',
      formula: { L: [{ v: 'A' }, ' + ', { v: 'B' }], R: [T + '°'] },
      gen: function (R) { return { A: o.lo + R.int(0, (o.hi - o.lo)) }; },
      calc: function (n) { n.B = T - n.A; return n; }, ok: function (n) { return n.A >= o.lo && n.A <= o.hi && n.B >= o.lo; },
      build: function (n) { return pairBuild(n, T); }, pic: function (n) { return pairBuild(n, T).svg; }, alt: function (n) { return pairBuild(n, T).alt; },
      see: function (n) { return o.see(n); },
      key: function () { return [{ v: ['A'], t: 'm∠1 is the blue angle, the one we know.' }, { v: ['B'], t: 'm∠2 is the yellow angle, the one we want. ' + o.keyEnd }]; },
      solve: function (n) { return [{ say: 'Subtract ' + num(n.A) + '° from both sides', tell: 'Subtract ' + num(n.A) + '° from both sides.', L: 'm∠2', R: T + '° − ' + num(n.A) + '°' }, { say: 'Subtract', L: 'm∠2', R: num(n.B) + '°' }]; },
      answer: function (n) { return 'm∠2 = ' + num(n.B) + '°'; },
      check: function (n) { return { say: num(n.A) + '° + ' + num(n.B) + '° = ' + T + '°. ✓ ' + (n.A > n.B ? 'The bigger angle in the picture is the one with the bigger number.' : 'The smaller number belongs to the narrower angle, just like in the picture.'), fly: num(n.B) + '°' }; }
    };
  }
  F['lin-pair'] = pairDef({ id: 'lin-pair', title: 'Linear Pair: Supplementary Angles', total: 180, lo: 30, hi: 150, analogy: 'A straight road with a side street: the two angles the side street makes always fill the straight road, a half turn.', keyEnd: 'Together they make a straight line, 180°.',
    see: function (n) { return 'A ray splits a straight line into two angles, a <b>linear pair</b>. m∠1 = ' + num(n.A) + '°. We want m∠2.'; } });
  F['comp'] = pairDef({ id: 'comp', title: 'Complementary Angles', total: 90, lo: 20, hi: 70, analogy: 'The corner of a sheet of paper is 90°. Cut it with one straight line and the two pieces fit back together to make that corner.', keyEnd: 'Together they make a right angle, 90°.',
    see: function (n) { return 'A ray splits a right angle (the little square) into two <b>complementary</b> angles. m∠1 = ' + num(n.A) + '°. We want m∠2.'; } });

  /* ---------- Exterior Angle Theorem ---------- */
  function extBuild(n) {
    var W = 360, H = 250, L = 1, A0 = [0, 0], B0 = [L, 0], t = L * Math.sin((n.A + n.C0) * D) / Math.sin(n.C0 * D), C0 = [t * Math.cos(n.A * D), t * Math.sin(n.A * D)];
    var D0 = [1.55 * L, 0], xs = [0, 1.55, C0[0]], ys = [0, C0[1]], bx0 = Math.min.apply(null, xs), bx1 = Math.max.apply(null, xs), by1 = C0[1];
    var pad = 40, s = Math.min((W - 2 * pad) / (bx1 - bx0), (H - 2 * pad) / by1), ox = (W - (bx1 - bx0) * s) / 2 - bx0 * s, oy = H - pad - 6;
    function P(p) { return [ox + p[0] * s, oy - p[1] * s]; }
    var A = P(A0), B = P(B0), Cc = P(C0), Dd = P(D0), svg = '', r = 30;
    var dirCA2 = Math.atan2(A0[1] - C0[1], A0[0] - C0[0]) / D;
    var extA = n.A + n.C0, bint = 180 - extA;
    svg += K.wedge(A[0], A[1], r, 0, n.A, { v: 'A', fop: 0.5 }) + K.wedge(Cc[0], Cc[1], r, dirCA2, dirCA2 + n.C0, { v: 'C0', fop: 0.5 }) + K.wedge(B[0], B[1], r + 4, 0, extA, { v: 'X', fop: 0.5 }) + K.wedge(B[0], B[1], 20, extA, 180, { fill: K.MUTE, fop: 0.3 });
    svg += K.poly([A, B, Cc], { stroke: K.INK, w: 3, d: 1 }) + K.line(B[0], B[1], Dd[0], Dd[1], { stroke: K.INK, w: 3, d: 1 });
    [['A', A, -15, 16], ['B', B, 0, 20], ['C', Cc, 0, -12], ['D', Dd, 14, 5]].forEach(function (p) { svg += K.text(p[1][0] + (p[0] === 'A' ? -14 : p[0] === 'D' ? 12 : p[0] === 'B' ? -4 : 0), p[1][1] + (p[0] === 'C' ? -12 : p[0] === 'D' ? 5 : 20), p[0], { size: 18, italic: 1, anchor: 'middle' }); });
    function lab(v, txt, q) { return K.text(q[0], q[1], v === 'X' ? K.ts('', { ans: txt, v: 'X' }) : K.ts(txt, { v: v, src: v }), { size: 15, anchor: 'middle' }); }
    var qa = K.at(A[0], A[1], Math.max(r + 14, 15 / Math.sin(n.A * D / 2)), n.A / 2), qc = K.at(Cc[0], Cc[1], Math.max(r + 14, 15 / Math.sin(n.C0 * D / 2)), dirCA2 + n.C0 / 2);
    var qx = K.at(B[0], B[1], r + 22, extA / 2 - (extA > 120 ? 8 : 0));
    svg += lab('A', num(n.A) + '°', qa) + lab('C0', num(n.C0) + '°', qc) + lab('X', num(extA) + '°', qx);
    var alt = 'Triangle ABC with side AB extended past B to point D. Angle A is ' + num(n.A) + ' degrees and angle C is ' + num(n.C0) + ' degrees. The outside angle CBD is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, C: Cc, D: Dd }, alt: alt };
  }
  F['ext-angle'] = {
    id: 'ext-angle', title: 'Exterior Angle Theorem', unit: 5, lessons: ['5.1'],
    analogy: 'The outside angle is as wide as the two far-away inside angles put together, like two doors opening and adding their swings.',
    vars: { A: { sym: 'm∠' + I('A'), color: C.blue, unit: '°' }, C0: { sym: 'm∠' + I('C'), color: C.yellow, unit: '°' }, X: { sym: 'm∠' + I('CBD'), color: C.pink, unit: '°' } }, unknown: 'X',
    formula: { L: [{ v: 'X' }], R: [{ v: 'A' }, ' + ', { v: 'C0' }] },
    gen: function (R) { return { A: R.int(25, 75), C0: R.int(30, 80) }; },
    calc: function (n) { n.X = n.A + n.C0; return n; }, ok: function (n) { return n.A >= 20 && n.C0 >= 20 && n.A + n.C0 <= 150; },
    build: extBuild, pic: function (n) { return extBuild(n).svg; }, alt: function (n) { return extBuild(n).alt; },
    see: function (n) { return 'Side <span class="ov">AB</span> is extended to point <i>D</i>. The angle outside the triangle at <i>B</i>, ∠<i>CBD</i>, is the <b>exterior angle</b>. The two inside angles far from it are m∠<i>A</i> = ' + num(n.A) + '° and m∠<i>C</i> = ' + num(n.C0) + '°.'; },
    key: function () { return [{ v: ['A', 'C0'], t: 'The two <b>remote interior angles</b>: ∠<i>A</i> and ∠<i>C</i>, the inside angles that do not touch the exterior angle.' }, { v: ['X'], t: 'The exterior angle ∠<i>CBD</i> equals those two added together.' }]; },
    solve: function (n) { return [{ say: 'Add the two remote interior angles', tell: 'Add: ' + num(n.A) + '° + ' + num(n.C0) + '° = ' + num(n.X) + '°.', L: 'm∠' + I('CBD'), R: num(n.A) + '° + ' + num(n.C0) + '°' }, { say: 'Add', L: 'm∠' + I('CBD'), R: num(n.X) + '°' }]; },
    answer: function (n) { return 'm∠' + I('CBD') + ' = ' + num(n.X) + '°'; },
    check: function (n) { var b = 180 - n.X; return { say: 'The inside angle at <i>B</i> is 180° − ' + num(n.X) + '° = ' + num(b) + '°, and ' + num(n.A) + '° + ' + num(n.C0) + '° + ' + num(b) + '° = 180°. ✓ The exterior angle is bigger than either remote angle, like in the picture.', fly: num(n.X) + '°' }; }
  };

  /* ---------- Triangle Midsegment ---------- */
  function midBuild(n) {
    var W = 360, H = 230, L = 290, B = [35, 190], Cc = [35 + L, 190], A = [35 + L * 0.38, 28], Dm = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], E = [(A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2], svg = '';
    svg += K.poly([A, B, Cc], { stroke: K.INK, w: 3, d: 1 }) + K.line(Dm[0], Dm[1], E[0], E[1], { v: 'DE', w: 5, d: 1 }) + K.line(B[0], B[1], Cc[0], Cc[1], { v: 'BC', w: 5, d: 1 });
    [A, B, Cc, Dm, E].forEach(function (p) { svg += K.dot(p[0], p[1], { r: 5 }); });
    svg += K.text(A[0], A[1] - 11, 'A', { size: 18, italic: 1, anchor: 'middle' }) + K.text(B[0] - 12, B[1] + 6, 'B', { size: 18, italic: 1, anchor: 'end' }) + K.text(Cc[0] + 12, Cc[1] + 6, 'C', { size: 18, italic: 1, anchor: 'start' }) +
      K.text(Dm[0] - 12, Dm[1] + 2, 'D', { size: 18, italic: 1, anchor: 'end' }) + K.text(E[0] + 12, E[1] + 2, 'E', { size: 18, italic: 1, anchor: 'start' });
    [[A, Dm], [Dm, B], [A, E], [E, Cc]].forEach(function (s, i) { var m = [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2], dx = s[1][0] - s[0][0], dy = s[1][1] - s[0][1], l = Math.hypot(dx, dy), nx = -dy / l * 7, ny = dx / l * 7; svg += K.line(m[0] - nx, m[1] - ny, m[0] + nx, m[1] + ny, { stroke: K.INK, w: 2.5 }); });
    svg += K.label((B[0] + Cc[0]) / 2, 216, 'BC', num(n.BC), { v: 'BC', anchor: 'middle', italic: false }) + K.label((Dm[0] + E[0]) / 2, 94, 'DE', '', { v: 'DE', anchor: 'middle', italic: false, ans: '= ' + num(n.DE) });
    var alt = 'Triangle ABC. D is the midpoint of AB and E is the midpoint of AC. The bottom side BC is ' + num(n.BC) + ' long. The midsegment DE is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, C: Cc, D: Dm, E: E }, alt: alt };
  }
  F['midseg'] = {
    id: 'midseg', title: 'Triangle Midsegment Theorem', unit: 6, lessons: ['6.4'],
    analogy: 'Cut a triangular sandwich halfway up the sides: the cut is exactly half as long as the bottom crust, and parallel to it.',
    vars: { BC: { sym: 'BC', color: C.blue }, DE: { sym: 'DE', color: C.pink } }, unknown: 'DE',
    formula: { L: [{ v: 'DE' }], R: [{ fr: [['1'], ['2']] }, ' · ', { v: 'BC' }] },
    gen: function (R) { return { BC: R.int(3, 15) * 2 - (R.chance(0.2) ? 1 : 0) }; },
    calc: function (n) { n.DE = n.BC / 2; return n; }, ok: function (n) { return n.BC >= 4 && n.BC <= 40; },
    build: midBuild, pic: function (n) { return midBuild(n).svg; }, alt: function (n) { return midBuild(n).alt; },
    see: function (n) { return '<i>D</i> and <i>E</i> are the <b>midpoints</b> of sides <span class="ov">AB</span> and <span class="ov">AC</span> (the tick marks show equal halves). The segment <span class="ov">DE</span> joining them is the <b>midsegment</b>. The bottom side <span class="ov">BC</span> is ' + num(n.BC) + '.'; },
    key: function () { return [{ v: ['BC'], t: '<span class="ov">BC</span> is the third side, the one the midsegment does not touch.' }, { v: ['DE'], t: '<span class="ov">DE</span> is the midsegment. It is parallel to <span class="ov">BC</span> and half as long.' }]; },
    solve: function (n) { return [{ say: 'Take half of ' + num(n.BC), tell: 'Half of ' + num(n.BC) + ' is ' + num(n.BC) + ' ÷ 2.', L: 'DE', R: frac('1', '2') + ' · ' + num(n.BC) }, { say: 'Divide by 2', L: 'DE', R: num(n.DE) }]; },
    answer: function (n) { return 'DE = ' + num(n.DE); },
    check: function (n) { return { say: 'The midsegment is shorter than the side it is parallel to: ' + num(n.DE) + ' is half of ' + num(n.BC) + '. In the picture <span class="ov">DE</span> is exactly half as long as <span class="ov">BC</span>. ✓', fly: num(n.DE) }; }
  };

  /* ---------- Slope-intercept form: find y ---------- */
  function planeBox(W, H, xs, ys, minSpan, extraH) {
    var x0 = Math.min.apply(null, xs.concat([0])) - 1, x1 = Math.max.apply(null, xs.concat([0])) + 1, y0 = Math.min.apply(null, ys.concat([0])) - 1, y1 = Math.max.apply(null, ys.concat([0])) + 1;
    while (x1 - x0 < minSpan) { x1++; if (x1 - x0 < minSpan) x0--; } while (y1 - y0 < minSpan) { y1++; if (y1 - y0 < minSpan) y0--; }
    return K.plane({ x0: x0, x1: x1, y0: y0, y1: y1, w: W, h: H, pad: 18 });
  }
  function anchorFor(px, W) { return px > W * 0.6 ? 'end' : 'start'; }
  function sideY(m, an) { return (m > 0) === (an === 'start') ? 18 : -10; }      // the side of a sloping line that is free of the line
  function clipLine(p, d, bx0, bx1, by0, by1) {
    var lo = -1e9, hi = 1e9;
    if (d[0]) { var a = (bx0 - p[0]) / d[0], b = (bx1 - p[0]) / d[0]; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); }
    if (d[1]) { var c = (by0 - p[1]) / d[1], e = (by1 - p[1]) / d[1]; lo = Math.max(lo, Math.min(c, e)); hi = Math.min(hi, Math.max(c, e)); }
    return [[p[0] + lo * d[0], p[1] + lo * d[1]], [p[0] + hi * d[0], p[1] + hi * d[1]]];
  }
  function siBuild(n) {
    var W = 360, PH = 270, H = PH + 34, G = planeBox(W, PH, [0, n.x], [n.b, n.y], 8), svg = G.svg, bx = [G.X(-1e3), G.X(1e3)];
    var xl = G.xr || null, ends = clipLine([G.X(0), G.Y(n.b)], [1, -n.m], 18, W - 18, 18, PH - 18);
    svg += K.line(ends[0][0], ends[0][1], ends[1][0], ends[1][1], { v: 'm', w: 4, d: 1 });
    var Bp = [G.X(0), G.Y(n.b)], Pp = [G.X(n.x), G.Y(n.y)];
    svg += K.dot(Bp[0], Bp[1], { r: 6, v: 'b' }) + K.dot(Pp[0], Pp[1], { r: 6, v: 'y' });
    function nm(p, txt) { var an = anchorFor(p[0], W); return K.text(p[0] + (an === 'end' ? -11 : 11), Math.max(16, Math.min(PH - 6, p[1] + sideY(n.m, an))), txt, { size: 16, anchor: an }); }
    svg += nm(Bp, K.ts('(0, ', {}) + K.ts(num(n.b), { v: 'b', src: 'b' }) + K.ts(')', {}));
    svg += nm(Pp, K.ts('(', {}) + K.ts(num(n.x), { v: 'x', src: 'x' }) + K.ts(', ', {}) + K.ts('', { ans: num(n.y), v: 'y' }) + K.ts(')', {}));
    svg += K.label(16, PH + 22, 'm', num(n.m), { v: 'm', anchor: 'start' }) + K.label(128, PH + 22, 'b', num(n.b), { v: 'b', anchor: 'start' }) + K.label(240, PH + 22, 'x', num(n.x), { v: 'x', anchor: 'start' });
    var alt = 'A coordinate grid with the line y = ' + num(n.m) + 'x ' + (n.b < 0 ? '− ' + num(-n.b) : '+ ' + num(n.b)) + ', crossing the y-axis at ' + num(n.b) + '. The point on the line where x is ' + num(n.x) + ' has an unknown y.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, B: Bp, P: Pp, ends: ends }, alt: alt };
  }
  F['slope-int'] = {
    id: 'slope-int', title: 'Slope-Intercept Form: Find y', unit: 3, lessons: ['3.6'],
    analogy: 'A taxi charges a flat fee to start (b) plus a price for each mile (m). The total is the price per mile times the miles, plus the fee.',
    vars: { m: { sym: I('m'), color: C.blue }, x: { sym: I('x'), color: C.green }, b: { sym: I('b'), color: C.yellow }, y: { sym: I('y'), color: C.pink } }, unknown: 'y',
    formula: { L: [{ v: 'y' }], R: [{ v: 'm', p: 1 }, ' · ', { v: 'x', p: 1 }, ' + ', { v: 'b', p: 1 }] },
    gen: function (R) { var m = R.pick([-3, -2, -1, 1, 2, 3, 0.5, -0.5]), x = R.int(1, 4) * (R.chance(0.5) ? 1 : -1) * (Math.abs(m) === 0.5 ? 2 : 1); return { m: m, x: x, b: R.int(-5, 5) }; },
    calc: function (n) { n.y = n.m * n.x + n.b; return n; }, ok: function (n) { return n.m !== 0 && Math.abs(n.x) <= 8 && Math.abs(n.y) <= 12 && Math.abs(n.b) <= 8 && n.x !== 0; },
    build: siBuild, pic: function (n) { return siBuild(n).svg; }, alt: function (n) { return siBuild(n).alt; },
    see: function (n) { return 'The line has slope <i>m</i> = ' + num(n.m) + ' and crosses the y-axis at <i>b</i> = ' + num(n.b) + '. We want the <i>y</i> value of the point on this line where <i>x</i> = ' + num(n.x) + '.'; },
    key: function () { return [{ v: ['m'], t: '<i>m</i> is the slope, how steep the line is.' }, { v: ['b'], t: '<i>b</i> is where the line crosses the y-axis.' }, { v: ['x'], t: '<i>x</i> is the point’s sideways position, the number we are given.' }, { v: ['y'], t: '<i>y</i> is the point’s height on the line, the number we want.' }]; },
    solve: function (n) { var t = n.m * n.x; return [{ say: 'Multiply ' + num(n.m) + ' times ' + par(n.x), tell: 'Multiply first: ' + num(n.m) + ' · ' + par(n.x) + ' = ' + num(t) + '.', L: I('y'), R: num(n.m) + ' · ' + par(n.x) + addb(n.b) }, { say: 'Multiply', L: I('y'), R: num(t) + addb(n.b) }, { say: 'Add', L: I('y'), R: num(n.y) }]; },
    answer: function (n) { return I('y') + ' = ' + num(n.y); },
    check: function (n) { return { say: 'The point (' + num(n.x) + ', ' + num(n.y) + ') sits on the line in the picture. Moving ' + (Math.abs(n.x) === 1 ? '1 step' : num(Math.abs(n.x)) + ' steps') + ' ' + (n.x > 0 ? 'right' : 'left') + ' from the y-intercept changes the height by ' + num(n.m) + ' times ' + par(n.x) + ' = ' + num(n.m * n.x) + '. ✓', fly: num(n.y) }; }
  };

  /* ---------- Translation and Dilation of a point ---------- */
  function ptName(name, xs, ys) { return K.ts(name, { italic: 1 }) + '(' + K.ts(xs, { v: 'x', src: 'x' }) + ', ' + K.ts(ys, { v: 'y', src: 'y' }) + ')'; }
  function trBuild(n) {
    var W = 360, H = 300, G = planeBox(W, H, [n.x, n.x + n.a], [n.y, n.y + n.b], 6), svg = G.svg, P = [G.X(n.x), G.Y(n.y)], Q = [G.X(n.x + n.a), G.Y(n.y)], P2 = [G.X(n.x + n.a), G.Y(n.y + n.b)];
    svg += K.line(P[0], P[1], Q[0], Q[1], { v: 'a', w: 4, d: 1 }) + K.line(Q[0], Q[1], P2[0], P2[1], { v: 'b', w: 4, d: 1 });
    svg += K.line(P[0], P[1], P2[0], P2[1], { stroke: K.MUTE, w: 2, dash: '6 5' }) + K.dot(P[0], P[1], { r: 6, v: 'x' }) + K.dot(P2[0], P2[1], { r: 6, v: 'Pp' });
    var anP = n.a > 0 ? 'end' : 'start', yP = P[1] + 5, an2 = anchorFor(P2[0], W);
    if ((anP === 'end' && P[0] < 90) || (anP === 'start' && P[0] > W - 90)) { anP = anchorFor(P[0], W); yP = P[1] + (n.b > 0 ? 20 : -11); }
    svg += K.text(P[0] + (anP === 'end' ? -11 : 11), yP, ptName('P', num(n.x), num(n.y)), { size: 16, anchor: anP });
    svg += K.label(P2[0] + (an2 === 'end' ? -11 : 11), P2[1] + (n.b > 0 ? -11 : 22), 'P′', '', { v: 'Pp', anchor: an2, ans: '= (' + num(n.x + n.a) + ', ' + num(n.y + n.b) + ')', q: '= ?', size: 16 });
    svg += K.label((P[0] + Q[0]) / 2, P[1] + (n.b > 0 ? 20 : -10), 'a', num(n.a), { v: 'a', anchor: 'middle', size: 15 });
    svg += K.label(P2[0] + (n.a > 0 ? 11 : -11), (Q[1] + P2[1]) / 2 + 5, 'b', num(n.b), { v: 'b', anchor: n.a > 0 ? 'start' : 'end', size: 15 });
    var alt = 'A coordinate grid. Point P is at (' + num(n.x) + ', ' + num(n.y) + '). An arrow moves it ' + num(Math.abs(n.a)) + ' ' + (n.a > 0 ? 'right' : 'left') + ' and ' + num(Math.abs(n.b)) + ' ' + (n.b > 0 ? 'up' : 'down') + ' to the unknown point P prime.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, P: P, P2: P2 }, alt: alt };
  }
  var XYC = { x: { sym: I('x'), color: C.green }, y: { sym: I('y'), color: C.teal } };
  F['translate'] = {
    id: 'translate', title: 'Translation: Slide a Point', unit: 4, lessons: ['4.1'],
    analogy: 'Slide a chess piece: so many squares sideways, then so many squares up or down. Nothing turns, and nothing changes size.',
    vars: { x: XYC.x, y: XYC.y, a: { sym: I('a'), color: C.blue }, b: { sym: I('b'), color: C.orange }, Pp: { sym: I('P′'), color: C.pink } }, unknown: 'Pp',
    formula: { L: [{ v: 'Pp' }], R: ['(', { v: 'x', p: 1 }, ' + ', { v: 'a', p: 1 }, ', ', { v: 'y', p: 1 }, ' + ', { v: 'b', p: 1 }, ')'] },
    gen: function (R) { return { x: R.int(-4, 4), y: R.int(-4, 4), a: R.int(1, 5) * (R.chance(0.5) ? 1 : -1), b: R.int(1, 5) * (R.chance(0.5) ? 1 : -1) }; },
    calc: function (n) { n.xp = n.x + n.a; n.yp = n.y + n.b; return n; }, ok: function (n) { return Math.abs(n.xp) <= 9 && Math.abs(n.yp) <= 9; },
    build: trBuild, pic: function (n) { return trBuild(n).svg; }, alt: function (n) { return trBuild(n).alt; },
    see: function (n) { return 'Point <i>P</i> is at (' + num(n.x) + ', ' + num(n.y) + '). The translation slides every point <i>a</i> = ' + num(n.a) + ' (' + (n.a > 0 ? 'right' : 'left') + ') and <i>b</i> = ' + num(n.b) + ' (' + (n.b > 0 ? 'up' : 'down') + '). We want the new point, <i>P′</i>.'; },
    key: function () { return [{ v: ['x', 'y'], t: '(<i>x</i>, <i>y</i>) is where the point starts.' }, { v: ['a'], t: '<i>a</i> is the slide along the x-axis. Right is positive and left is negative.' }, { v: ['b'], t: '<i>b</i> is the slide along the y-axis. Up is positive and down is negative.' }, { v: ['Pp'], t: '<i>P′</i> (say “P prime”) is where the point lands.' }]; },
    solve: function (n) { return [{ say: 'Add ' + I('a') + ' to ' + I('x') + ', and ' + I('b') + ' to ' + I('y'), tell: 'Add the shifts: ' + num(n.x) + ' + ' + par(n.a) + ' = ' + num(n.xp) + ' and ' + num(n.y) + ' + ' + par(n.b) + ' = ' + num(n.yp) + '.', L: I('P′'), R: '(' + num(n.x) + ' + ' + par(n.a) + ', ' + num(n.y) + ' + ' + par(n.b) + ')' }, { say: 'Add', L: I('P′'), R: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }]; },
    answer: function (n) { return I('P′') + ' = (' + num(n.xp) + ', ' + num(n.yp) + ')'; },
    check: function (n) { return { say: 'From (' + num(n.x) + ', ' + num(n.y) + ') go ' + num(Math.abs(n.a)) + ' ' + (n.a > 0 ? 'right' : 'left') + ' and ' + num(Math.abs(n.b)) + ' ' + (n.b > 0 ? 'up' : 'down') + ', and you land on (' + num(n.xp) + ', ' + num(n.yp) + '), the same spot as the picture. ✓', fly: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }; }
  };
  function dilBuild(n) {
    var W = 360, PH = 290, H = PH + 34, G = planeBox(W, PH, [n.x, n.xp], [n.y, n.yp], 8), svg = G.svg, O = [G.X(0), G.Y(0)], P = [G.X(n.x), G.Y(n.y)], P2 = [G.X(n.xp), G.Y(n.yp)];
    var far = n.k >= 1 ? P2 : P, ext = [O[0] + (far[0] - O[0]) * 1.12, O[1] + (far[1] - O[1]) * 1.12];
    svg += K.line(O[0], O[1], ext[0], ext[1], { stroke: K.MUTE, w: 2, dash: '6 5', d: 1 }) + K.dot(O[0], O[1], { r: 5 }) + K.dot(P[0], P[1], { r: 6, v: 'x' }) + K.dot(P2[0], P2[1], { r: 6, v: 'Pp' });
    var rs = n.y / n.x;
    function nm(p, content) { var an = anchorFor(p[0], W); return K.text(p[0] + (an === 'end' ? -11 : 11), Math.max(16, Math.min(PH - 6, p[1] + sideY(rs, an))), content, { size: 16, anchor: an }); }
    svg += nm(P, ptName('P', num(n.x), num(n.y)));
    var an2 = anchorFor(P2[0], W);
    svg += K.label(P2[0] + (an2 === 'end' ? -11 : 11), Math.max(16, Math.min(PH - 6, P2[1] + sideY(rs, an2))), 'P′', '', { v: 'Pp', anchor: an2, ans: '= (' + num(n.xp) + ', ' + num(n.yp) + ')', q: '= ?', size: 16 });
    svg += K.label(16, PH + 24, 'k', num(n.k), { v: 'k', anchor: 'start' }) + K.text(104, PH + 24, 'scale factor, center (0, 0)', { size: 14, fill: K.MUTE, anchor: 'start', weight: 600 });
    var alt = 'A coordinate grid. Point P is at (' + num(n.x) + ', ' + num(n.y) + '). A dilation from the origin with scale factor ' + num(n.k) + ' moves it along the line through the origin to the unknown point P prime.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { X: G.X, Y: G.Y, u: G.u, O: O, P: P, P2: P2 }, alt: alt };
  }
  F['dilate'] = {
    id: 'dilate', title: 'Dilation: Scale a Point from the Origin', unit: 4, lessons: ['4.5'],
    analogy: 'A photo on a screen: zoom in by 2 and every point moves twice as far from the center. Zoom out by ½ and every point moves half as far.',
    vars: { x: XYC.x, y: XYC.y, k: { sym: I('k'), color: C.blue }, Pp: { sym: I('P′'), color: C.pink } }, unknown: 'Pp',
    formula: { L: [{ v: 'Pp' }], R: ['(', { v: 'k', p: 1 }, ' · ', { v: 'x', p: 1 }, ', ', { v: 'k', p: 1 }, ' · ', { v: 'y', p: 1 }, ')'] },
    gen: function (R) { var k = R.pick([2, 2, 3, 0.5]), f = k === 0.5 ? 2 : 1; return { x: R.int(1, 4) * f * (R.chance(0.5) ? 1 : -1), y: R.int(1, 4) * f * (R.chance(0.5) ? 1 : -1), k: k }; },
    calc: function (n) { n.xp = n.k * n.x; n.yp = n.k * n.y; return n; }, ok: function (n) { return Math.abs(n.xp) <= 12 && Math.abs(n.yp) <= 12 && n.xp === Math.round(n.xp) && n.yp === Math.round(n.yp); },
    build: dilBuild, pic: function (n) { return dilBuild(n).svg; }, alt: function (n) { return dilBuild(n).alt; },
    see: function (n) { return 'Point <i>P</i> is at (' + num(n.x) + ', ' + num(n.y) + '). A <b>dilation</b> centered at the origin with scale factor <i>k</i> = ' + num(n.k) + ' ' + (n.k > 1 ? 'stretches' : 'shrinks') + ' every point’s distance from the origin by ' + (n.k > 1 ? 'a factor of ' : 'a factor of ') + num(n.k) + '. We want <i>P′</i>.'; },
    key: function () { return [{ v: ['x', 'y'], t: '(<i>x</i>, <i>y</i>) is where the point starts.' }, { v: ['k'], t: '<i>k</i> is the scale factor. Multiply both coordinates by it.' }, { v: ['Pp'], t: '<i>P′</i> is the new point, on the same line through the origin.' }]; },
    solve: function (n) { return [{ say: 'Multiply both coordinates by ' + num(n.k), tell: num(n.k) + ' · ' + par(n.x) + ' = ' + num(n.xp) + ' and ' + num(n.k) + ' · ' + par(n.y) + ' = ' + num(n.yp) + '.', L: I('P′'), R: '(' + num(n.k) + ' · ' + par(n.x) + ', ' + num(n.k) + ' · ' + par(n.y) + ')' }, { say: 'Multiply', L: I('P′'), R: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }]; },
    answer: function (n) { return I('P′') + ' = (' + num(n.xp) + ', ' + num(n.yp) + ')'; },
    check: function (n) { return { say: (n.k > 1 ? '<i>P′</i> is ' + num(n.k) + ' times as far from the origin as <i>P</i>' : '<i>P′</i> is half as far from the origin as <i>P</i>') + ', on the same line through the origin, just like in the picture. ✓', fly: '(' + num(n.xp) + ', ' + num(n.yp) + ')' }; }
  };

  after(['seg-add', 'lin-pair', 'comp', 'pyth-hyp', 'pyth-leg', 'distance', 'midpoint', 'slope', 'slope-int', 'translate', 'dilate', 'tri-sum', 'ext-angle', 'midseg', 'poly-sum', 'poly-each']);
})();
