/* asl.cool/geometry: formula animations, the seventh batch (2026-12-16): the vertex angle of an isosceles triangle, the opposite angles of a
   parallelogram, the angles of an isosceles trapezoid, and the scale factor of a dilation or similar figure. Same format as formulas.js (see
   kit/formula.js). Pictures are drawn to true scale. build(n) returns { svg, geo } so a node script can test them. Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  if (!window.KFORM || !GEO.formulas) return;
  var K = KFORM.K, C = KFORM.C, num = KFORM.num, frac = K.frac, F = GEO.formulas, D = Math.PI / 180;
  function I(s) { return '<i>' + s + '</i>'; }
  function aLab(cx, cy, r, a1, a2, cap) { var ang = a2 - a1, dl = Math.min(cap || 999, Math.max(r + 14, 22 / Math.sin(ang * D / 2))); return K.at(cx, cy, dl, (a1 + a2) / 2); }
  function tick(svg, a, b) { var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * 7, ny = dx / l * 7; return svg + K.line(m[0] - nx, m[1] - ny, m[0] + nx, m[1] + ny, { stroke: K.INK, w: 2.5 }); }
  function fit(pts, W, H, pad) {
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var s = Math.min((W - 2 * pad) / (x1 - x0 || 1), (H - 2 * pad) / (y1 - y0 || 1));
    return { s: s, P: function (p) { return [(W - (x1 - x0) * s) / 2 + (p[0] - x0) * s, (H - (y1 - y0) * s) / 2 + (y1 - p[1]) * s]; } };
  }
  function angText(pos, n, o) { return K.text(pos[0], pos[1] + 4, K.ts(o.known ? num(n) + '°' : '', o.known ? { v: o.v, src: o.v } : { ans: num(n) + '°', v: o.v }), { size: 16, anchor: 'middle' }); }

  /* ---------- isosceles triangle: find the vertex angle ---------- */
  function ivBuild(n) {
    var W = 360, H = 270, h = n.V / 2, L = Math.min(150 / Math.sin(h * D), 205 / Math.cos(h * D)), hb = L * Math.sin(h * D), r = 30;
    var off = (H - 30 - L * Math.cos(h * D)) / 2 - 14, Ap = [180, 30 + off], Bl = [180 - hb, 30 + L * Math.cos(h * D) + off], Br = [180 + hb, Bl[1]], svg = '';
    svg += K.poly([Ap, Bl, Br], { stroke: K.INK, w: 3, d: 1 });
    svg = tick(svg, Ap, Bl); svg = tick(svg, Ap, Br);
    svg += K.wedge(Ap[0], Ap[1], r, 270 - h, 270 + h, { v: 'V', fop: 0.5 }) + K.wedge(Bl[0], Bl[1], r, 0, n.B, { v: 'B', fop: 0.5 }) + K.wedge(Br[0], Br[1], r, 180 - n.B, 180, { v: 'B', fop: 0.5 });
    var qa = aLab(Ap[0], Ap[1], r, 270 - h, 270 + h, 80), ql = aLab(Bl[0], Bl[1], r, 0, n.B, 80), qr = aLab(Br[0], Br[1], r, 180 - n.B, 180, 80);
    svg += angText(qa, n.V, { v: 'V' }) + angText(ql, n.B, { v: 'B', known: 1 }) + angText(qr, n.B, { v: 'B', known: 1 });
    var alt = 'An isosceles triangle. The two equal sides are marked. Each base angle is ' + num(n.B) + ' degrees. The angle at the top, the vertex angle, is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: Ap, Bl: Bl, Br: Br }, alt: alt };
  }
  F['iso-vertex'] = {
    id: 'iso-vertex', title: 'Isosceles Triangle: Find the Vertex Angle', unit: 5, lessons: ['5.4'],
    analogy: 'A tent with two equal sides: the steeper each side leans in from the ground, the narrower the peak at the top. The two base angles use up their share, and the peak gets what is left of 180°.',
    vars: { B: { sym: 'm∠' + I('B'), color: C.pink, unit: '°' }, V: { sym: 'm∠' + I('V'), color: C.blue, unit: '°' } }, unknown: 'V',
    formula: { L: [{ v: 'V' }], R: ['180° − 2 · ', { v: 'B' }] },
    gen: function (R) { return { B: R.int(25, 80) }; }, calc: function (n) { n.V = 180 - 2 * n.B; return n; }, ok: function (n) { return n.B >= 25 && n.B <= 80 && n.B !== 60; },
    build: ivBuild, pic: function (n) { return ivBuild(n).svg; }, alt: function (n) { return ivBuild(n).alt; },
    see: function (n) { return 'This triangle is <b>isosceles</b>: the two tick-marked sides are equal, so the two <b>base angles</b> are equal. Each base angle is ' + num(n.B) + '°. We want the <b>vertex angle</b> at the top.'; },
    key: function () { return [{ v: ['B'], t: 'm∠<i>B</i> is each base angle. There are two of them, and they are equal.' }, { v: ['V'], t: 'm∠<i>V</i> is the vertex angle at the top. All three angles add to 180°, so it is 180° minus both base angles.' }]; },
    solve: function (n) { return [{ say: 'Double the base angle', tell: 'There are two base angles: 2 · ' + num(n.B) + '° = ' + num(2 * n.B) + '°.', L: 'm∠' + I('V'), R: '180° − 2 · ' + num(n.B) + '°' }, { say: 'Multiply', L: 'm∠' + I('V'), R: '180° − ' + num(2 * n.B) + '°' }, { say: 'Subtract', L: 'm∠' + I('V'), R: num(n.V) + '°' }]; },
    answer: function (n) { return 'm∠' + I('V') + ' = ' + num(n.V) + '°'; },
    check: function (n) { return { say: num(n.B) + '° + ' + num(n.B) + '° + ' + num(n.V) + '° = 180°. ✓ ' + (n.B > 60 ? 'Wide base angles squeeze the top into a narrow peak, like the picture.' : 'Narrow base angles leave a wide top, like the picture.'), fly: num(n.V) + '°' }; }
  };

  /* ---------- parallelogram: opposite angles ---------- */
  function poBuild(n) {
    var W = 360, H = 230, a = n.A, A0 = [0, 0], B0 = [2, 0], D0 = [1.1 * Math.cos(a * D), 1.1 * Math.sin(a * D)], C0 = [B0[0] + D0[0], D0[1]], f = fit([A0, B0, C0, D0], W, H, 40), A = f.P(A0), B = f.P(B0), Cc = f.P(C0), Dd = f.P(D0), svg = '', r = 30;
    svg += K.poly([A, B, Cc, Dd], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.06 });
    svg = tick(svg, A, B); svg = tick(svg, Dd, Cc); svg = tick(tick(svg, B, Cc), B, Cc); svg = tick(tick(svg, A, Dd), A, Dd);
    svg += K.wedge(A[0], A[1], r, 0, a, { v: 'A', fop: 0.5 }) + K.wedge(Cc[0], Cc[1], r, 180, 180 + a, { v: 'C', fop: 0.5 });
    var q1 = aLab(A[0], A[1], r, 0, a, 80), q2 = aLab(Cc[0], Cc[1], r, 180, 180 + a, 80);
    svg += angText(q1, n.A, { v: 'A', known: 1 }) + angText(q2, n.C, { v: 'C' });
    svg += K.text(A[0] - 12, A[1] + 18, 'A', { size: 18, italic: 1, anchor: 'end' }) + K.text(B[0] + 12, B[1] + 18, 'B', { size: 18, italic: 1, anchor: 'start' }) + K.text(Cc[0] + 12, Cc[1] - 6, 'C', { size: 18, italic: 1, anchor: 'start' }) + K.text(Dd[0] - 12, Dd[1] - 6, 'D', { size: 18, italic: 1, anchor: 'end' });
    var alt = 'Parallelogram ABCD. Angle A measures ' + num(n.A) + ' degrees. The angle directly across from it, angle C, is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { A: A, B: B, C: Cc, D: Dd }, alt: alt };
  }
  F['pgram-opp'] = {
    id: 'pgram-opp', title: 'Parallelogram: Opposite Angles', unit: 7, lessons: ['7.1'],
    analogy: 'Spin a parallelogram half a turn on a table and it lands exactly on top of itself. So each corner matches the corner directly across from it.',
    vars: { A: { sym: 'm∠' + I('A'), color: C.blue, unit: '°' }, C: { sym: 'm∠' + I('C'), color: C.pink, unit: '°' } }, unknown: 'C',
    formula: { L: [{ v: 'C' }], R: [{ v: 'A' }] },
    gen: function (R) { return { A: R.int(40, 140) }; }, calc: function (n) { n.C = n.A; return n; }, ok: function (n) { return n.A >= 40 && n.A <= 140 && Math.abs(n.A - 90) > 6; },
    build: poBuild, pic: function (n) { return poBuild(n).svg; }, alt: function (n) { return poBuild(n).alt; },
    see: function (n) { return 'In parallelogram <i>ABCD</i>, m∠<i>A</i> = ' + num(n.A) + '°. Angle <i>C</i> is the <b>opposite</b> angle, the corner directly across. We want m∠<i>C</i>.'; },
    key: function () { return [{ v: ['A'], t: 'm∠<i>A</i> is the blue angle we know.' }, { v: ['C'], t: 'm∠<i>C</i> is the pink angle across from it. Opposite angles of a parallelogram are congruent, so they are equal.' }]; },
    solve: function (n) { return [{ say: 'Opposite angles are equal', tell: 'Opposite angles of a parallelogram are congruent.', L: 'm∠' + I('C'), R: num(n.A) + '°' }]; },
    answer: function (n) { return 'm∠' + I('C') + ' = ' + num(n.C) + '°'; },
    check: function (n) { return { say: 'In the picture both marked corners open the same way, so they match at ' + num(n.C) + '°. Also, the other two angles are each ' + num(180 - n.A) + '°, and ' + num(n.A) + '° + ' + num(n.C) + '° + ' + num(180 - n.A) + '° + ' + num(180 - n.A) + '° = 360°. ✓', fly: num(n.C) + '°' }; }
  };

  /* ---------- isosceles trapezoid: the angles on one leg ---------- */
  function itBuild(n) {
    var W = 360, H = 230, a = n.A, off = 2, h = off * Math.tan(a * D), b1 = 4, b2 = b1 + 2 * off, f = fit([[0, 0], [b2, 0], [off + b1, h], [off, h]], W, H, 42), BL = f.P([0, 0]), BR = f.P([b2, 0]), TR = f.P([off + b1, h]), TL = f.P([off, h]), svg = '', r = 28;
    svg += K.poly([BL, BR, TR, TL], { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.06 });
    svg = tick(svg, BL, TL); svg = tick(svg, BR, TR);
    svg += K.wedge(BL[0], BL[1], r, 0, a, { v: 'A', fop: 0.5 }) + K.wedge(TL[0], TL[1], r, 180 + a, 360, { v: 'D', fop: 0.5 });
    var q1 = aLab(BL[0], BL[1], r, 0, a, 80), q2 = aLab(TL[0], TL[1], r, 180 + a, 360, 80);
    svg += angText(q1, n.A, { v: 'A', known: 1 }) + angText(q2, n.D, { v: 'D' });
    svg += K.text(BL[0] - 12, BL[1] + 18, 'A', { size: 18, italic: 1, anchor: 'end' }) + K.text(BR[0] + 12, BR[1] + 18, 'B', { size: 18, italic: 1, anchor: 'start' }) + K.text(TR[0] + 12, TR[1] - 6, 'C', { size: 18, italic: 1, anchor: 'start' }) + K.text(TL[0] - 12, TL[1] - 6, 'D', { size: 18, italic: 1, anchor: 'end' });
    var alt = 'An isosceles trapezoid ABCD with its two legs marked equal. The angle at A, on the long base, is ' + num(n.A) + ' degrees. The angle at D, on the same leg at the short base, is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { BL: BL, BR: BR, TL: TL, TR: TR, s: f.s }, alt: alt };
  }
  F['trap-leg-ang'] = {
    id: 'trap-leg-ang', title: 'Trapezoid: Angles on the Same Leg', unit: 7, lessons: ['7.5'],
    analogy: 'The two bases of a trapezoid are parallel, like two shelves. A leg crosses both, so the two angles it makes on the same side lean on each other and add up to a straight line, 180°.',
    vars: { A: { sym: 'm∠' + I('A'), color: C.blue, unit: '°' }, D: { sym: 'm∠' + I('D'), color: C.pink, unit: '°' } }, unknown: 'D',
    formula: { L: [{ v: 'A' }, ' + ', { v: 'D' }], R: ['180°'] },
    gen: function (R) { return { A: R.int(50, 80) }; }, calc: function (n) { n.D = 180 - n.A; return n; }, ok: function (n) { return n.A >= 50 && n.A <= 80; },
    build: itBuild, pic: function (n) { return itBuild(n).svg; }, alt: function (n) { return itBuild(n).alt; },
    see: function (n) { return 'Trapezoid <i>ABCD</i> has parallel bases, <span class="ov">AB</span> and <span class="ov">DC</span>. The legs are equal (the tick marks). m∠<i>A</i> = ' + num(n.A) + '° at the long base. Angle <i>D</i> is on the same leg, at the short base. We want m∠<i>D</i>.'; },
    key: function () { return [{ v: ['A'], t: 'm∠<i>A</i> is the blue angle at the bottom of the left leg.' }, { v: ['D'], t: 'm∠<i>D</i> is the pink angle at the top of the same leg. The bases are parallel, so these are same-side interior angles and add to 180°.' }]; },
    solve: function (n) { return [{ say: 'Subtract ' + num(n.A) + '° from both sides', L: 'm∠' + I('D'), R: '180° − ' + num(n.A) + '°' }, { say: 'Subtract', L: 'm∠' + I('D'), R: num(n.D) + '°' }]; },
    answer: function (n) { return 'm∠' + I('D') + ' = ' + num(n.D) + '°'; },
    check: function (n) { return { say: num(n.A) + '° + ' + num(n.D) + '° = 180°. ✓ The bottom angle is sharp and the top angle is wide, like the picture. Because the legs are equal, the angles at B and C match these.', fly: num(n.D) + '°' }; }
  };

  /* ---------- scale factor from two matching sides ---------- */
  var SETS = [[4, 5, 6], [5, 6, 7], [6, 8, 10], [6, 7, 9], [4, 6, 8], [8, 7, 10]];
  function triPts(a, b, c, s, ox) {
    var cosA = (a * a + c * c - b * b) / (2 * a * c), sinA = Math.sqrt(1 - cosA * cosA);
    return [[ox, 0], [ox + a * s, 0], [ox + c * cosA * s, c * sinA * s]];
  }
  function sfBuild(n) {
    var W = 360, H = 250, t1 = triPts(n.a, n.b, n.c, 1, 0), t2 = triPts(n.a, n.b, n.c, n.k, n.a + 1 + 0.3 * n.a * n.k), f = fit(t1.concat(t2), W - 40, H - 26, 24), P1 = t1.map(f.P), P2 = t2.map(f.P), svg = '';
    svg += K.poly(P1, { stroke: K.INK, w: 3, d: 1, fill: C.blue, fop: 0.08 }) + K.poly(P2, { stroke: K.INK, w: 3, d: 1, fill: C.green, fop: 0.08 });
    svg += K.line(P1[0][0], P1[0][1], P1[1][0], P1[1][1], { v: 'AB', w: 5, d: 1 }) + K.line(P2[0][0], P2[0][1], P2[1][0], P2[1][1], { v: 'DE', w: 5, d: 1 });
    svg = tick(svg, P1[0], P1[2]); svg = tick(svg, P2[0], P2[2]);
    var yb = Math.max(P1[0][1], P2[0][1]) + 24;
    svg += K.label((P1[0][0] + P1[1][0]) / 2, yb, 'AB', num(n.a), { v: 'AB', anchor: 'middle', italic: false, size: 16 }) + K.label((P2[0][0] + P2[1][0]) / 2, yb, 'DE', num(n.DE), { v: 'DE', anchor: 'middle', italic: false, size: 16 });
    svg += K.label(18, 24, 'k', '', { v: 'k', anchor: 'start', ans: '= ' + num(n.k), q: '= ?', size: 18 });
    svg += K.text(P1[0][0] - 2, P1[0][1] + 17, 'A', { size: 15, italic: 1, anchor: 'end' }) + K.text(P1[1][0] + 4, P1[1][1] + 17, 'B', { size: 15, italic: 1, anchor: 'start' }) + K.text(P1[2][0], P1[2][1] - 9, 'C', { size: 15, italic: 1, anchor: 'middle' }) + K.text(P2[0][0] - 2, P2[0][1] + 17, 'D', { size: 15, italic: 1, anchor: 'end' }) + K.text(P2[1][0] + 4, P2[1][1] + 17, 'E', { size: 15, italic: 1, anchor: 'start' }) + K.text(P2[2][0], P2[2][1] - 9, 'F', { size: 15, italic: 1, anchor: 'middle' });
    var alt = 'Two similar triangles, ABC and DEF. Side AB is ' + num(n.a) + ' and the matching side DE is ' + num(n.DE) + '. The scale factor from the small triangle to the big one is unknown.';
    return { svg: K.svg(W, H, svg, alt), W: W, H: H, geo: { P1: P1, P2: P2, s: f.s }, alt: alt };
  }
  F['scale-factor'] = {
    id: 'scale-factor', title: 'Scale Factor: Compare Two Matching Sides', unit: 4, lessons: ['4.5', '4.6'],
    analogy: 'Photocopier settings. “200%” means every length on the copy is 2 times the original. The scale factor is the number the copier multiplies by.',
    vars: { AB: { sym: I('AB'), color: C.blue }, DE: { sym: I('DE'), color: C.green }, k: { sym: I('k'), color: C.pink } }, unknown: 'k',
    formula: { L: [{ v: 'k' }], R: [{ fr: [[{ v: 'DE' }], [{ v: 'AB' }]] }] },
    gen: function (R) { var s = R.pick(SETS), k = R.pick([1.5, 2, 2.5, 3]); return { a: s[0], b: s[1], c: s[2], k: k, DE: s[0] * k }; },
    calc: function (n) { n.DE = n.a * n.k; return n; }, ok: function (n) { return Math.abs(n.DE - Math.round(n.DE)) < 1e-9; },
    build: sfBuild, pic: function (n) { return sfBuild(n).svg; }, alt: function (n) { return sfBuild(n).alt; },
    see: function (n) { return 'Triangle <i>DEF</i> is an enlargement of triangle <i>ABC</i>. Matching sides: <i>AB</i> = ' + num(n.a) + ' and <i>DE</i> = ' + num(n.DE) + '. The <b>scale factor</b> <i>k</i> tells how many times longer each side of the new triangle is. We want <i>k</i>.'; },
    key: function () { return [{ v: ['AB'], t: '<i>AB</i> is a side of the original (small) triangle.' }, { v: ['DE'], t: '<i>DE</i> is the matching side of the new (big) triangle. It is in the same position, so it corresponds to <i>AB</i>.' }, { v: ['k'], t: '<i>k</i> is the scale factor: new length ÷ original length.' }]; },
    solve: function (n) { return [{ say: 'Put the new length over the original length', L: I('k'), R: frac(num(n.DE), num(n.a)) }, { say: 'Divide', tell: num(n.DE) + ' ÷ ' + num(n.a) + ' = ' + num(n.k) + '.', L: I('k'), R: num(n.k) }]; },
    answer: function (n) { return I('k') + ' = ' + num(n.k); },
    check: function (n) { return { say: num(n.a) + ' · ' + num(n.k) + ' = ' + num(n.DE) + '. ✓ The scale factor is bigger than 1, so the new triangle is bigger, like the picture. (A factor less than 1 would shrink it.)', fly: num(n.k) }; }
  };

  GEO.formulaList = ['ang-add', 'seg-add', 'lin-pair', 'comp', 'vert-ang', 'rect-area', 'rect-perim', 'tri-area', 'pyth-hyp', 'pyth-leg', 'distance', 'midpoint', 'alt-int', 'same-side', 'slope', 'slope-int', 'find-b', 'point-slope', 'par-slope', 'perp-slope', 'translate', 'reflect-x', 'reflect-y', 'reflect-yx', 'rotate90', 'rotate180', 'rotate270', 'dilate', 'scale-factor', 'sim-side', 'sim-area', 'tri-sum', 'ext-angle', 'iso-base', 'iso-vertex', 'ang-bisect', 'tri-ineq-hi', 'tri-ineq-lo', 'midseg', 'centroid', 'pgram-consec', 'pgram-opp', 'pgram-area', 'rect-diag', 'rhombus-area', 'trap-midseg', 'trap-leg-ang', 'trap-area', 'poly-sum', 'poly-each', 'poly-ext'];
})();
