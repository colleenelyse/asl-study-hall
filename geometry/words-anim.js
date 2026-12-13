/* Moving-picture solutions for the Real-World Word Problems (words.js), 2026-12-12. Plain ES5.
   One short movie per problem, drawn on an 800 × 460 canvas with the same player, colors, and Read button as the lesson movies (anim.js).
   Registered as a scene for figures of the form { wp: 'G11-01' }; words.js plays it after a mistake and as "Watch why" after a right answer. */
(function () {
  if (!GEO.anim || !GEO.anim.scene) return;
  var Hh = GEO.anim.H, C = Hh.C, f1 = Hh.f1, W = 800, HT = 460;
  var G = C.G, U = C.U, PK = C.H, S = C.S, PU = C.P, INK = C.INK, MUTE = C.MUTE, LN = C.LINE;

  /* ---------- drawing helpers ---------- */
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function L(a, b, c, w, t, dash) { var e = t == null ? b : lerp(a, b, t); return '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(e[0]) + '" y2="' + f1(e[1]) + '" stroke="' + (c || LN) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="10 9"' : '') + '/>'; }
  function PG(pts, fill, op, stroke, sw) { return '<polygon points="' + pts.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' ') + '" fill="' + (fill || 'none') + '" fill-opacity="' + (op == null ? 1 : op) + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 4) + '" stroke-linejoin="round"/>'; }
  function T(p, s, c, size) { return Hh.txt(p, s, c || INK, size || 24); }
  function DOT(p, c, r) { return '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (r || 7) + '" fill="' + (c || INK) + '"/>'; }
  function CIR(c, r, stroke, fill, op, sw, dash) { return '<circle cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(r) + '" fill="' + (fill || 'none') + '" fill-opacity="' + (op == null ? 1 : op) + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 4) + '"' + (dash ? ' stroke-dasharray="10 9"' : '') + '/>'; }
  function ELL(c, rx, ry, stroke, fill, op, sw, dash) { return '<ellipse cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="' + (fill || 'none') + '" fill-opacity="' + (op == null ? 1 : op) + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 4) + '"' + (dash ? ' stroke-dasharray="10 9"' : '') + '/>'; }
  function P(path, stroke, fill, op, sw) { return '<path d="' + path + '" fill="' + (fill || 'none') + '" fill-opacity="' + (op == null ? 1 : op) + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 4) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function pt(c, r, deg) { var a = deg * Math.PI / 180; return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)]; }      // math angles: 0° = right, counterclockwise
  function SEC(c, r, d0, d1, fill, op) {      // filled wedge from angle d0 to d1 (counterclockwise)
    var a = pt(c, r, d0), b = pt(c, r, d1), big = Math.abs(d1 - d0) > 180 ? 1 : 0, sw = d1 > d0 ? 0 : 1;
    return '<path d="M' + f1(c[0]) + ' ' + f1(c[1]) + 'L' + f1(a[0]) + ' ' + f1(a[1]) + 'A' + r + ' ' + r + ' 0 ' + big + ' ' + sw + ' ' + f1(b[0]) + ' ' + f1(b[1]) + 'Z" fill="' + fill + '" fill-opacity="' + (op == null ? .45 : op) + '" stroke="' + fill + '" stroke-width="3"/>';
  }
  function RA(p, d1, d2, c) { var s = 22, a = [p[0] + d1[0] * s, p[1] + d1[1] * s], b = [a[0] + d2[0] * s, a[1] + d2[1] * s], e = [p[0] + d2[0] * s, p[1] + d2[1] * s]; return '<polyline points="' + f1(a[0]) + ',' + f1(a[1]) + ' ' + f1(b[0]) + ',' + f1(b[1]) + ' ' + f1(e[0]) + ',' + f1(e[1]) + '" fill="none" stroke="' + (c || INK) + '" stroke-width="3"/>'; }
  function mid(a, b) { return lerp(a, b, .5); }
  function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function morph(A, B, t) { return A.map(function (p, i) { return lerp(p, B[i], t); }); }
  function F(cap, draw, move, dur) { return { cap: cap, draw: draw, move: move ? 1 : 0, dur: dur }; }
  function mv(frames) { return { g: { W: W, H: HT, base: function () { return ''; } }, frames: frames }; }
  function tick(a, b, n) { var m = mid(a, b), d = [b[0] - a[0], b[1] - a[1]], l = Math.sqrt(d[0] * d[0] + d[1] * d[1]), u = [-d[1] / l * 11, d[0] / l * 11], o = [d[0] / l * 7, d[1] / l * 7], h = ''; for (var k = 0; k < n; k++) { var c = [m[0] + o[0] * (k - (n - 1) / 2), m[1] + o[1] * (k - (n - 1) / 2)]; h += L([c[0] - u[0], c[1] - u[1]], [c[0] + u[0], c[1] + u[1]], INK, 3); } return h; }

  var M = {};

  /* ---------- Unit 1 / 2: segments and angles ---------- */
  M['G1-01'] = function () {
    var A = [100, 250], B = [340, 250], Cc = [700, 250];
    function base() { return L([60, 250], [740, 250], MUTE, 3) + DOT(A) + DOT(B) + DOT(Cc) + T([A[0], 215], 'A') + T([B[0], 215], 'B') + T([Cc[0], 215], 'C'); }
    return mv([
      F('A, B, and C sit in that order on one straight sidewalk.', base),
      F('First piece: <b>AB = 12 m</b>.', function (t) { return base() + L([A[0], 300], [B[0], 300], PK, 8, t) + (t > .9 ? T([220, 335], '12 m', PK) : ''); }, 1),
      F('Second piece: <b>BC = 18 m</b>.', function (t) { return base() + L([A[0], 300], [B[0], 300], PK, 8) + T([220, 335], '12 m', PK) + L([B[0], 300], [Cc[0], 300], U, 8, t) + (t > .9 ? T([520, 335], '18 m', U) : ''); }, 1),
      F('Segment Addition: the whole is the sum of the pieces. AC = 12 + 18 = <b>30 m</b>.', function (t) { return base() + L([A[0], 300], [B[0], 300], PK, 8) + L([B[0], 300], [Cc[0], 300], U, 8) + L([A[0], 380], [Cc[0], 380], G, 8, t) + (t > .9 ? T([400, 415], 'AC = 30 m', G) : ''); }, 1)
    ]);
  };
  M['G1-02'] = function () {
    var c = [400, 228], r = 175;
    function face() { var h = CIR(c, r, LN, 'none', 1, 5); for (var k = 1; k <= 12; k++) h += T(pt(c, r - 30, 90 - k * 30), String(k), MUTE, 22); return h + DOT(c, INK, 8); }
    function hands(t) { return L(c, pt(c, 130, 90), U, 8, t) + L(c, pt(c, 95, 0), PK, 10, t); }
    return mv([
      F('At 3:00 the minute hand points to 12 and the hour hand points to 3.', function (t) { return face() + hands(t); }, 1),
      F('A full turn is 360°, split into 12 equal spaces: 360° ÷ 12 = <b>30°</b> per space.', function () { return face() + SEC(c, r - 55, 60, 90, G, .5) + T(pt(c, r - 90, 75), '30°', G, 20) + hands(1); }),
      F('Count the spaces from 12 to 3: one, two, three.', function (t) { var n = Math.min(3, Math.floor(t * 3.2)), h = face(); for (var k = 0; k < n; k++) h += SEC(c, r - 55, 60 - k * 30, 90 - k * 30, [G, U, PU][k], .5) + T(pt(c, r - 90, 75 - k * 30), '30°', [G, U, PU][k], 20); return h + hands(1); }, 1, 1800),
      F('3 × 30° = <b>90°</b>. The hands make a right angle.', function () { return face() + SEC(c, 70, 0, 90, S, .55) + T(pt(c, 105, 45), '90°', S, 26) + hands(1); })
    ]);
  };
  M['G2-01'] = function () {
    var c = [400, 230], a1 = 34, a2 = -34;
    function blades() { return L(pt(c, 300, a1 + 180), pt(c, 300, a1), LN, 6) + L(pt(c, 300, a2 + 180), pt(c, 300, a2), LN, 6) + DOT(c, INK, 9); }
    return mv([
      F('The blades are two straight lines crossing at the pivot. One angle is <b>68°</b>.', function () { return blades() + SEC(c, 90, a2, a1, G) + T(pt(c, 130, 0), '68°', G); }),
      F('Spin that angle halfway around the pivot (180°). It lands exactly on the opposite angle.', function (t) { var d = 180 * t; return blades() + SEC(c, 90, a2, a1, G, .25) + SEC(c, 90, a2 + d, a1 + d, PK, .55) + T(pt(c, 130, d), '68°', PK); }, 1, 1800),
      F('Opposite angles are <b>vertical angles</b>, and vertical angles are congruent. The opposite angle is <b>68°</b>.', function () { return blades() + SEC(c, 90, a2, a1, G) + SEC(c, 90, 180 + a2, 180 + a1, PK) + T(pt(c, 130, 0), '68°', G) + T(pt(c, 130, 180), '68°', PK); })
    ]);
  };
  M['G2-02'] = function () {
    var c = [400, 300];
    function lines(t) { return L([80, 300], [720, 300], LN, 6) + L(c, pt(c, 260, 125), U, 6, t) + DOT(c, INK, 8); }
    return mv([
      F('The straight sidewalk makes a straight angle. The path leaves it at <b>125°</b>.', function (t) { return lines(t) + (t > .9 ? SEC(c, 80, 0, 125, G) + T(pt(c, 115, 62), '125°', G) : ''); }, 1),
      F('A straight line is a 180° angle.', function (t) { return lines(1) + SEC(c, 150, 0, 180 * t, PU, .2) + T([400, 360], '180°', PU); }, 1),
      F('The two angles share that straight line, so they add to 180°: 180° − 125° = <b>55°</b>. Linear pairs are supplementary.', function () { return lines(1) + SEC(c, 80, 0, 125, G) + T(pt(c, 115, 62), '125°', G) + SEC(c, 80, 125, 180, PK) + T(pt(c, 120, 155), '55°', PK); })
    ]);
  };

  /* ---------- triangles ---------- */
  M['G3-01'] = function () {
    var A = [160, 330], B = [640, 330], s = 200;
    function beams(t) { var a = 90 - 90 * t, A2 = [A[0], A[1] - 16 * t], B2 = [B[0], B[1] - 16 * t]; var e1 = pt(A2, s, a), e2 = pt(B2, s, 180 - a); return L(A, B, U, 10) + T([400, 375], '12 ft', U) + L(A2, e1, PK, 10) + L(B2, e2, G, 10) + T(lerp(A2, e1, .5), '5', PK) + T(lerp(B2, e2, .5), '5', G); }
    return mv([
      F('Lay the 12-ft beam down. The two 5-ft beams stand at its ends.', function () { return beams(0); }),
      F('Swing both 5-ft beams down to try to close the triangle.', function (t) { return beams(t * .999); }, 1, 2000),
      F('Even lying flat they reach only 5 + 5 = 10 ft. A 2-ft gap is left.', function () { return beams(1) + L([360, 300], [440, 300], LN, 3, null, 1) + T([400, 285], 'gap: 2 ft', INK, 20); }),
      F('<b>No</b>. Any two sides must add to MORE than the third side, and 5 + 5 = 10 is less than 12.', function () { return beams(1) + T([400, 150], '5 + 5 = 10  <  12', PK, 30); })
    ]);
  };
  M['G3-02'] = function () {
    var Ap = [400, 70], B = [290, 372], Cc = [510, 372];
    function tri() { return PG([Ap, B, Cc], U, .12, LN, 5) + tick(Ap, B, 1) + tick(Ap, Cc, 1) + SEC(Ap, 60, 250, 290, G) + T([400, 165], '40°', G, 22); }
    return mv([
      F('The sail has two equal sides, so it is an <b>isosceles</b> triangle. The angle between them is 40°.', tri),
      F('All three angles add to 180°, so 180° − 40° = 140° is left for the two base angles.', function (t) { return tri() + SEC(B, 55, 0, 70 * t, PK) + SEC(Cc, 55, 180 - 70 * t, 180, PK) + T([400, 425], '140° to share', PK); }, 1),
      F('The base angles of an isosceles triangle are equal: 140° ÷ 2 = <b>70°</b> each.', function () { return tri() + SEC(B, 55, 0, 70, PK) + SEC(Cc, 55, 110, 180, PK) + T([B[0] + 75, 350], '70°', PK, 22) + T([Cc[0] - 75, 350], '70°', PK, 22); })
    ]);
  };
  M['G4-01'] = function () {
    var T1 = [[60, 330], [300, 330], [135, 200]], T2 = [[700, 330], [460, 330], [625, 200]];
    function out(Q, a, b) { var c = [(Q[0][0] + Q[1][0] + Q[2][0]) / 3, (Q[0][1] + Q[1][1] + Q[2][1]) / 3], m = mid(Q[a], Q[b]), d = [m[0] - c[0], m[1] - c[1]], l = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1; return [m[0] + d[0] / l * 26, m[1] + d[1] / l * 26]; }
    function sides(Q, o) { return L(Q[0], Q[1], PK, 6) + L(Q[1], Q[2], U, 6) + L(Q[2], Q[0], G, 6) + (o ? '' : T(out(Q, 0, 1), '8 m', PK, 20) + T(out(Q, 1, 2), '7 m', U, 20) + T(out(Q, 2, 0), '5 m', G, 20)); }
    return mv([
      F('Both bridge frames have sides of 5 m, 7 m, and 8 m.', function () { return sides(T1) + sides(T2); }),
      F('Match the sides by length: 5 to 5, 7 to 7, 8 to 8. Slide one frame onto the other.', function (t) { return sides(T2) + '<g opacity=".85">' + sides(morph(T1, T2, t), t > .05) + '</g>'; }, 1, 1800),
      F('It fits exactly. Three pairs of matching sides: <b>SSS</b> (Side-Side-Side).', function () { return sides(T2) + T([400, 410], 'SSS', S, 34); })
    ]);
  };
  M['G4-02'] = function () {
    var Ap = [400, 90], Lf = [160, 360], R = [640, 360], Ft = [400, 360];
    function roof(fold) { return PG([Ap, Ft, R], U, .18, 'none') + PG([Ap, Lf, Ft], PK, .18, 'none') + L(Lf, R, LN, 5) + L(Ap, Lf, PK, 6) + L(Ap, R, U, 6) + L(Ap, Ft, G, 6) + tick(Ap, Lf, 2) + tick(Ap, R, 2) + RA(Ft, [1, 0], [0, -1]) + T([520, 395], '9 ft', U); }
    return mv([
      F('The support makes two right triangles. The sloping rafters (hypotenuses) are equal, and the support is a leg they share.', roof),
      F('Right angle, equal hypotenuses, shared leg: <b>HL</b> proves the two triangles congruent. Fold the left one over the support.', function (t) { var k = 1 - 2 * t, f = function (p) { return [400 + (p[0] - 400) * k, p[1]]; }; return L(Lf, R, LN, 5) + PG([Ap, Ft, R], U, .18, U, 5) + PG([f(Ap), f(Lf), f(Ft)], PK, .3, PK, 5) + RA(Ft, [1, 0], [0, -1]) + T([520, 395], '9 ft', U); }, 1, 1800),
      F('It lands exactly on the right half, so the matching base halves are equal (CPCTC). The left half is <b>9 ft</b>.', function () { return roof() + T([280, 395], '9 ft', PK); })
    ]);
  };

  /* ---------- parallel and perpendicular lines ---------- */
  M['G5-01'] = function () {
    var U1 = [400, 150], L1 = [304.4, 330], top = [458.4, 40], bot = [246, 440];
    function base() { return L([60, 150], [740, 150], LN, 5) + L([60, 330], [740, 330], LN, 5) + L(bot, top, U, 5) + T([700, 125], '▶', MUTE, 18) + T([700, 305], '▶', MUTE, 18); }
    return mv([
      F('Two parallel streets cut by a diagonal road. At the top crossing, the angle above the street and left of the road is <b>118°</b>.', function () { return base() + SEC(U1, 60, 62, 180, G) + T(pt(U1, 95, 125), '118°', G); }),
      F('Slide that angle down the road to the lower crossing. It keeps its size and its position: above the street, left of the road.', function (t) { var c = lerp(U1, L1, t); return base() + SEC(U1, 60, 62, 180, G, .2) + SEC(c, 60, 62, 180, PK, .55) + T(pt(c, 95, 125), '118°', PK); }, 1, 1800),
      F('Same position at each crossing = <b>corresponding angles</b>. With parallel lines they are equal: <b>118°</b>.', function () { return base() + SEC(U1, 60, 62, 180, G) + SEC(L1, 60, 62, 180, PK) + T(pt(U1, 95, 125), '118°', G) + T(pt(L1, 95, 125), '118°', PK); })
    ]);
  };
  M['G5-02'] = function () {
    var c = [400, 230];
    function st() { return L([80, 230], [720, 230], LN, 7) + L([400, 30], [400, 430], LN, 7); }
    return mv([
      F('Perpendicular streets meet at a right angle.', function () { return st() + RA(c, [1, 0], [0, -1], G); }),
      F('Look at all four angles around the crossing.', function (t) { var n = Math.min(4, Math.floor(t * 4.3)), h = st(), cols = [G, U, PK, PU]; for (var k = 0; k < n; k++) h += SEC(c, 70, k * 90, k * 90 + 90, cols[k], .45) + T(pt(c, 105, k * 90 + 45), '90°', cols[k], 22); return h; }, 1, 2000),
      F('Each angle and its neighbor form a straight line (180°), so every angle is 180° − 90° = <b>90°</b>.', function () { var h = st(), cols = [G, U, PK, PU]; for (var k = 0; k < 4; k++) h += SEC(c, 70, k * 90, k * 90 + 90, cols[k], .45) + T(pt(c, 105, k * 90 + 45), '90°', cols[k], 22); return h; })
    ]);
  };

  /* ---------- quadrilaterals ---------- */
  M['G6-01'] = function () {
    var c = [400, 230], R = [600, 230], Lf = [200, 230], Tp = [400, 90], Bt = [400, 370];
    function rh() { return PG([Tp, R, Bt, Lf], U, .12, LN, 5) + L(Tp, Bt, MUTE, 3) + L(Lf, R, MUTE, 3) + DOT(c) + L(c, R, PK, 7) + T([500, 205], '11 cm', PK); }
    return mv([
      F('In a rhombus, the diagonals cut each other in half (bisect each other). The right half is <b>11 cm</b>.', rh),
      F('Flip the right half across the vertical diagonal: it lands exactly on the left half.', function (t) { var k = 1 - 2 * t; return rh() + L(c, [400 + 200 * k, 230], G, 7); }, 1),
      F('So the left half is also 11 cm. The whole diagonal is 11 + 11 = <b>22 cm</b>.', function (t) { return rh() + L(c, Lf, G, 7) + T([300, 205], '11 cm', G) + L([200, 410], [600, 410], S, 7, t) + T([400, 440], '22 cm', S); }, 1)
    ]);
  };
  M['G6-02'] = function () {
    var a = [300, 120], b = [500, 120], cc = [580, 360], d = [220, 360], m1 = mid(d, a), m2 = mid(b, cc);
    function tz() { return PG([a, b, cc, d], U, .1, LN, 5) + L(a, b, G, 7) + L(d, cc, PK, 7) + T([400, 95], '10 ft', G) + T([400, 395], '18 ft', PK); }
    return mv([
      F('The tabletop is a trapezoid with parallel sides of 10 ft and 18 ft.', tz),
      F('The support joins the midpoints of the two slanted sides. That is the trapezoid\'s <b>midsegment</b>.', function (t) { return tz() + DOT(m1, S, 9) + DOT(m2, S, 9) + L(m1, m2, S, 7, t); }, 1),
      F('The midsegment is halfway between the bases, so its length is their average: (10 + 18) ÷ 2 = <b>14 ft</b>.', function (t) { return tz() + L(lerp(a, m1, t), lerp(b, m2, t), G, 5) + L(lerp(d, m1, t), lerp(cc, m2, t), PK, 5) + (t > .95 ? L(m1, m2, S, 8) + T([400, 225], '14 ft', S, 28) : ''); }, 1, 1800)
    ]);
  };

  /* ---------- similarity ---------- */
  M['G8-01'] = function () {
    var p0 = [120, 400], p1 = [120, 310], p2 = [240, 400], q0 = [420, 400], q1 = [420, 175], q2 = [720, 400];
    function sc(dn) { return L([60, 400], [760, 400], MUTE, 3) + PG([p0, p1, p2], G, .2, G, 4) + PG([q0, q1, q2], U, .15, U, 4) + L(p1, p2, '#ffd36b', 3, null, 1) + L(q1, q2, '#ffd36b', 3, null, 1) + T([95, 355], '6', G) + T([180, 430], '8', G) + (dn ? '' : T([395, 290], 'h', U)) + T([570, 430], '20', U) + RA(p0, [1, 0], [0, -1]) + RA(q0, [1, 0], [0, -1]); }
    return mv([
      F('Each object and its shadow make a right triangle. The sun hits both at the same angle.', sc),
      F('Same angles, so the triangles are <b>similar</b>. Grow the person\'s triangle by 20 ÷ 8 = <b>2.5</b>.', function (t) { var k = 1 + 1.5 * t, o = lerp(p0, q0, t), f = function (p) { return [o[0] + (p[0] - p0[0]) * k, o[1] + (p[1] - p0[1]) * k]; }; return sc() + PG([f(p0), f(p1), f(p2)], G, .3, G, 4); }, 1, 1900),
      F('It fits the flagpole\'s triangle, so the height grows by 2.5 too: h = 6 × 2.5 = <b>15 ft</b>.', function () { return sc(1) + T([390, 290], '15', S, 28); })
    ]);
  };
  M['G8-02'] = function () {
    var B = rect(430, 90, 300, 250), Sm = rect(110, 220, 144, 120);
    function sc(dn) { return PG(B, U, .15, U, 4) + T([580, 75], '15 cm', U) + T([765, 215], '12.5', U, 20) + PG(Sm, G, .2, G, 4) + (dn ? '' : T([182, 205], '?', G)) + T([85, 280], '6', G); }
    return mv([
      F('The enlargement and the small photo are similar: the same shape, different sizes.', sc),
      F('Match the heights: 12.5 cm shrinks to 6 cm. Scale factor = 6 ÷ 12.5 = <b>0.48</b>. Shrink the whole photo.', function (t) { return sc() + PG(morph(B, Sm, t), PU, .25, PU, 3); }, 1, 1800),
      F('Every length shrinks the same way: width = 15 × 0.48 = <b>7.2 cm</b>.', function () { return sc(1) + T([182, 205], '7.2 cm', S, 24); })
    ]);
  };

  /* ---------- right triangles and trig ---------- */
  M['G9A-01'] = function () {
    var Wb = [520, 400], Tp = [520, 112], Ft = [304, 400];
    function sc() { return L([200, 400], [640, 400], MUTE, 4) + L([520, 40], Wb, LN, 8) + L(Ft, Tp, G, 8) + RA(Wb, [-1, 0], [0, -1]) + T([395, 245], '10', G) + T([412, 432], '6', U) + T([550, 256], 'h', PK); }
    return mv([
      F('The wall, the ground, and the ladder make a right triangle. The ladder is the <b>hypotenuse</b> (10 ft).', sc),
      F('Pythagorean Theorem: leg² + leg² = hypotenuse². So h² + 6² = 10², which is h² + 36 = 100.', function () { return sc() + T([400, 60], 'h² + 6² = 10²', INK, 28); }),
      F('h² = 100 − 36 = 64, so h = √64 = <b>8 ft</b>.', function (t) { return sc() + L(Wb, lerp(Wb, Tp, t), PK, 8) + T([400, 60], 'h² = 64, so h = 8', PK, 28); }, 1)
    ]);
  };
  M['G9A-02'] = function () {
    var H0 = [400, 410], F1 = [570, 240], S2 = [400, 70], T3 = [230, 240];
    function dia() { return PG([H0, F1, S2, T3], S, .12, LN, 5) + T([510, 345], '90', INK, 20) + T([290, 345], '90', INK, 20) + T([510, 140], '90', INK, 20) + T([290, 140], '90', INK, 20) + RA(H0, [.707, -.707], [-.707, -.707]) + T([400, 440], 'home', MUTE, 18) + T([400, 45], 'second', MUTE, 18); }
    return mv([
      F('The bases form a square with 90-ft sides.', dia),
      F('The throw from home to second is a diagonal. It cuts the square into two <b>45-45-90</b> triangles.', function (t) { return dia() + PG([H0, F1, S2], G, .25 * t, 'none') + L(H0, S2, PK, 7, t); }, 1),
      F('In a 45-45-90 triangle, hypotenuse = leg × √2. So the throw is <b>90√2 ft</b> (about 127.3 ft).', function () { return dia() + PG([H0, F1, S2], G, .25, 'none') + L(H0, S2, PK, 7) + T([340, 240], '90√2', PK, 26); })
    ]);
  };
  M['G9B-01'] = function () {
    var O = [150, 400], Bb = [550, 400], Tp = [550, 169];
    function sc() { return L([90, 400], [720, 400], MUTE, 4) + PG([[550, 169], [630, 169], [630, 400], [550, 400]], U, .15, LN, 3) + L(O, Bb, G, 6) + L(O, Tp, PU, 4, null, 1) + SEC(O, 70, 0, 30, PU) + T(pt(O, 110, 15), '30°', PU, 22) + T([350, 432], '40 m', G) + DOT(O); }
    return mv([
      F('From 40 m away, look up at the roof: the angle of elevation is 30°.', sc),
      F('The height is <b>opposite</b> the 30° angle; the 40 m is <b>adjacent</b> to it. Opposite and adjacent → <b>tangent</b>.', function (t) { return sc() + L(Bb, lerp(Bb, Tp, t), PK, 7) + RA(Bb, [-1, 0], [0, -1]) + T([580, 290], 'h', PK); }, 1),
      F('tan 30° = h / 40, so h = 40 × tan 30° ≈ 40 × 0.577 ≈ <b>23.1 m</b>.', function () { return sc() + L(Bb, Tp, PK, 7) + T([600, 290], '23.1', PK, 26) + T([330, 120], 'tan 30° = h / 40', INK, 26); })
    ]);
  };
  M['G9B-02'] = function () {
    var Hd = [180, 400], K = [548.6, 141.9], Ft = [548.6, 400];
    function sc() { return L([120, 400], [700, 400], MUTE, 4) + L(Hd, K, G, 5) + DOT(K, PU, 12) + SEC(Hd, 70, 0, 35, PU) + T(pt(Hd, 110, 17), '35°', PU, 22) + T([330, 245], '50 m', G) + DOT(Hd); }
    return mv([
      F('The 50-m string makes a 35° angle with the ground.', sc),
      F('Drop a line straight down from the kite. The height is <b>opposite</b> 35°; the string is the <b>hypotenuse</b>. Opposite and hypotenuse → <b>sine</b>.', function (t) { return sc() + L(K, lerp(K, Ft, t), PK, 7, null, 1) + RA(Ft, [-1, 0], [0, -1]) + T([580, 280], 'h', PK); }, 1),
      F('sin 35° = h / 50, so h = 50 × sin 35° ≈ 50 × 0.574 ≈ <b>28.7 m</b>.', function () { return sc() + L(K, Ft, PK, 7) + T([600, 280], '28.7', PK, 26) + T([360, 90], 'sin 35° = h / 50', INK, 26); })
    ]);
  };

  /* ---------- circles ---------- */
  M['G10-01'] = function () {
    var c = [400, 235], r = 180;
    return mv([
      F('The whole pizza is a circle with radius 12 in: area = π(12²) = <b>144π</b> in².', function () { return CIR(c, r, LN, G, .2, 5) + L(c, pt(c, r, 0), PK, 5) + T(pt(c, 90, 12), '12', PK); }),
      F('A 90° slice is 90/360 = <b>1/4</b> of the circle.', function (t) { return CIR(c, r, LN, G, .08, 5) + SEC(c, r, 0, 90 * t, G, .6) + L(c, pt(c, r, 0), INK, 4) + (t > .95 ? L(c, pt(c, r, 90), INK, 4) + T(pt(c, 40, 45), '90°', INK, 20) : ''); }, 1),
      F('Slice area = 1/4 × 144π = <b>36π in²</b> (about 113.1 in²).', function () { return CIR(c, r, LN, G, .08, 5) + SEC(c, r, 0, 90, G, .6) + T(pt(c, 110, 45), '36π', INK, 30); })
    ]);
  };
  M['G10-02'] = function () {
    var c = [400, 195], r = 165, P0 = [400, 360];
    function wheel() { return L([100, 360], [700, 360], MUTE, 5) + CIR(c, r, LN, 'none', 1, 8) + CIR(c, 18, LN, 'none', 1, 4) + DOT(P0, G, 9); }
    return mv([
      F('The pavement touches the wheel at exactly one point. A line like that is a <b>tangent</b>.', wheel),
      F('Draw the radius from the center to the point where they touch.', function (t) { return wheel() + L(c, lerp(c, P0, t), PK, 7); }, 1),
      F('A tangent is always perpendicular to the radius at that point: <b>90°</b>.', function () { return wheel() + L(c, P0, PK, 7) + RA(P0, [1, 0], [0, -1], G) + T([450, 320], '90°', G); })
    ]);
  };

  /* ---------- area ---------- */
  M['G11-01'] = function () {
    var o = [[184, 50], [436, 50], [436, 230], [616, 230], [616, 410], [184, 410]], top = [[184, 50], [436, 50], [436, 230], [184, 230]], bot = [[184, 230], [616, 230], [616, 410], [184, 410]];
    function out() { return PG(o, 'none', 1, LN, 5) + T([310, 32], '7 m', MUTE, 20) + T([645, 320], '5 m', MUTE, 20) + T([400, 440], '12 m', MUTE, 20) + T([150, 230], '10 m', MUTE, 20) + T([460, 140], '5 m', MUTE, 20); }
    return mv([
      F('The pool is an L shape: 12 m across and 10 m tall overall.', out),
      F('Cut it into two rectangles. Top: 7 m by 5 m (10 − 5 = 5 m tall). 7 × 5 = <b>35 m²</b>.', function (t) { return PG(top, U, .45 * t, 'none') + out() + L([184, 230], [436, 230], INK, 3, t, 1) + (t > .9 ? T([310, 140], '35', INK, 30) : ''); }, 1),
      F('Bottom: 12 m by 5 m. 12 × 5 = <b>60 m²</b>.', function (t) { return PG(top, U, .45, 'none') + PG(bot, G, .45 * t, 'none') + out() + L([184, 230], [436, 230], INK, 3, null, 1) + T([310, 140], '35', INK, 30) + (t > .9 ? T([400, 320], '60', INK, 30) : ''); }, 1),
      F('Add the pieces: 35 + 60 = <b>95 m²</b>.', function () { return PG(top, U, .45, 'none') + PG(bot, G, .45, 'none') + out() + T([400, 320], '35 + 60 = 95', INK, 30); })
    ]);
  };
  M['G11-02'] = function () {
    var Ob = rect(160, 80, 480, 300), In = rect(220, 140, 360, 180);
    function lab() { return T([400, 62], '16 m', MUTE, 20) + T([128, 230], '10 m', MUTE, 20) + T([190, 115], '2', MUTE, 18) + T([400, 128], '12 m', INK, 20); }
    return mv([
      F('The whole thing (garden + path) is 16 m by 10 m: 16 × 10 = <b>160 m²</b>.', function (t) { return PG(Ob, G, .5 * t, LN, 5) + lab(); }, 1),
      F('The path is 2 m wide on every side, so the garden is 16 − 2 − 2 = 12 m by 10 − 2 − 2 = 6 m: 12 × 6 = <b>72 m²</b>.', function (t) { return PG(Ob, G, .5, LN, 5) + PG(In, S, t, LN, 4) + lab() + (t > .9 ? T([400, 230], '72', INK, 30) : ''); }, 1),
      F('Take the garden away to leave just the path: 160 − 72 = <b>88 m²</b>.', function (t) { return PG(Ob, G, .5, LN, 5) + PG(In, '#12142a', t, LN, 4) + lab() + T([400, 230], '88 m² of path', G, 28); }, 1)
    ]);
  };
  M['G11-03'] = function () {
    var R = rect(265, 230, 270, 180), c = [400, 230], r = 135;
    function semi(op) { return P('M265 230 A135 135 0 0 1 535 230 Z', LN, PU, op, 5); }
    function lab() { return T([400, 440], '6 ft', MUTE, 20) + T([235, 320], '4 ft', MUTE, 20); }
    return mv([
      F('The window is a rectangle with a half circle (semicircle) on top.', function () { return PG(R, 'none', 1, LN, 5) + semi(0) + lab(); }),
      F('Rectangle: 6 × 4 = <b>24 ft²</b>.', function (t) { return PG(R, U, .45 * t, LN, 5) + semi(0) + lab() + (t > .9 ? T([400, 320], '24', INK, 30) : ''); }, 1),
      F('The semicircle\'s diameter is 6 ft, so its radius is 3 ft. Half of π(3²): ½ × 9π = 4.5π ≈ <b>14.1 ft²</b>.', function (t) { return PG(R, U, .45, LN, 5) + semi(.5 * t) + lab() + T([400, 320], '24', INK, 30) + L(c, [535, 230], PK, 4) + T([470, 212], '3', PK, 20) + (t > .9 ? T([400, 175], '14.1', INK, 26) : ''); }, 1),
      F('Total: 24 + 14.1 ≈ <b>38.1 ft²</b>.', function () { return PG(R, U, .45, LN, 5) + semi(.5) + lab() + T([400, 320], '24 + 14.1 ≈ 38.1', INK, 28); })
    ]);
  };
  M['G11-04'] = function () {
    var R = rect(240, 130, 320, 200);
    function sl(op) { return P('M240 130 A100 100 0 0 0 240 330 Z', LN, PK, op, 5); }
    function sr(op) { return P('M560 130 A100 100 0 0 1 560 330 Z', LN, PK, op, 5); }
    function lab() { return T([400, 112], '80 m', MUTE, 20) + T([400, 365], '50 m across the ends', MUTE, 18); }
    return mv([
      F('The infield is a rectangle with a semicircle on each end.', function () { return PG(R, 'none', 1, LN, 5) + sl(0) + sr(0) + lab(); }),
      F('Rectangle: 80 × 50 = <b>4,000 m²</b>.', function (t) { return PG(R, U, .4 * t, LN, 5) + sl(0) + sr(0) + lab() + (t > .9 ? T([400, 235], '4,000', INK, 30) : ''); }, 1),
      F('The two half circles together make ONE whole circle with diameter 50 m, so radius 25 m: π(25²) = 625π ≈ <b>1,963.5 m²</b>.', function (t) { return PG(R, U, .4, LN, 5) + sl(.5 * t) + sr(.5 * t) + lab() + T([400, 235], '4,000', INK, 30) + T([190, 235], '½', INK, 22) + T([610, 235], '½', INK, 22); }, 1),
      F('Total: 4,000 + 1,963.5 ≈ <b>5,963 m²</b>.', function () { return PG(R, U, .4, LN, 5) + sl(.5) + sr(.5) + lab() + T([400, 235], '≈ 5,963', INK, 30); })
    ]);
  };

  /* ---------- surface area and volume ---------- */
  M['G12-01'] = function () {
    var a = [180, 220], b = [540, 220], c = [540, 370], d = [180, 370], o = [110, -90];
    function sh(p) { return [p[0] + o[0], p[1] + o[1]]; }
    var front = [a, b, c, d], top = [a, b, sh(b), sh(a)], side = [b, sh(b), sh(c), c];
    function box(hf, ht, hs) { return PG(front, PK, hf || 0, LN, 4) + PG(top, G, ht || 0, LN, 4) + PG(side, U, hs || 0, LN, 4) + T([360, 400], '12 in', MUTE, 20) + T([150, 300], '5', MUTE, 20) + T([615, 375], '8', MUTE, 20); }
    return mv([
      F('A box has 6 faces in 3 matching pairs: front and back, top and bottom, left and right.', function () { return box(); }),
      F('Front and back: 12 × 5 = 60 each.', function (t) { return box(.5 * t) + (t > .9 ? T([360, 300], '60 (×2)', INK, 24) : ''); }, 1),
      F('Top and bottom: 12 × 8 = 96 each.', function (t) { return box(.5, .5 * t) + T([360, 300], '60 (×2)', INK, 24) + (t > .9 ? T([415, 175], '96 (×2)', INK, 22) : ''); }, 1),
      F('Left and right: 8 × 5 = 40 each.', function (t) { return box(.5, .5, .5 * t) + T([360, 300], '60 (×2)', INK, 24) + T([415, 175], '96 (×2)', INK, 22) + (t > .9 ? T([595, 245], '40', INK, 22) : ''); }, 1),
      F('Surface area = 2(96 + 60 + 40) = 2(196) = <b>392 in²</b> of wrapping paper.', function () { return box(.5, .5, .5) + T([360, 300], '60 (×2)', INK, 24) + T([415, 175], '96 (×2)', INK, 22) + T([595, 245], '40', INK, 22) + T([400, 445], '392 in²', S, 28); })
    ]);
  };
  M['G12-02'] = function () {
    var cx = 400, top = 110, bot = 360, rx = 170, ry = 42;
    function cyl(h) { var y = bot - (bot - top) * h; return (h > 0 ? P('M' + (cx - rx) + ' ' + bot + ' L' + (cx - rx) + ' ' + f1(y) + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + f1(y) + ' L' + (cx + rx) + ' ' + bot + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx - rx) + ' ' + bot + ' Z', 'none', U, .35) + ELL([cx, y], rx, ry, U, U, .35, 3) : '') +
      L([cx - rx, top], [cx - rx, bot], LN, 4) + L([cx + rx, top], [cx + rx, bot], LN, 4) + ELL([cx, top], rx, ry, LN, 'none', 1, 4) + P('M' + (cx - rx) + ' ' + bot + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + bot, LN) + P('M' + (cx - rx) + ' ' + bot + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + bot, LN, 'none', 1, 3) + T([cx + rx + 50, 240], '1.5 m', MUTE, 20); }
    return mv([
      F('Volume of a cylinder = area of the circle on the bottom × the height.', function () { return cyl(0) + L([cx, bot], [cx + rx, bot], PK, 5) + T([cx + 85, bot - 18], '4 m', PK, 20); }),
      F('Bottom circle: π(4²) = <b>16π</b> m².', function () { return cyl(0) + ELL([cx, bot], rx, ry, G, G, .55, 3) + T([cx, bot + 6], '16π', INK, 24); }),
      F('Stack that circle up 1.5 m of water: 16π × 1.5 = 24π ≈ <b>75.4 m³</b>.', function (t) { return cyl(t) + T([cx, 36], '16π × 1.5 = 24π ≈ 75.4', INK, 26); }, 1, 1800)
    ]);
  };
  M['G12-03'] = function () {
    var cx = 400, rx = 75, ry = 18, yT = 220, yB = 420;
    function cyl(op) { return P('M' + (cx - rx) + ' ' + yB + ' L' + (cx - rx) + ' ' + yT + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + yT + ' L' + (cx + rx) + ' ' + yB + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx - rx) + ' ' + yB + ' Z', LN, U, op, 4) + T([cx + rx + 40, 330], '10 m', MUTE, 20) + T([cx + 38, yB + 30], 'r = 3', MUTE, 18); }
    function cone(dy, op) { var y = yT - dy; return P('M' + (cx - rx) + ' ' + y + ' L' + cx + ' ' + (y - 120) + ' L' + (cx + rx) + ' ' + y + ' A' + rx + ' ' + ry + ' 0 0 1 ' + (cx - rx) + ' ' + y + ' Z', LN, G, op, 4) + T([cx + rx + 40, y - 60], '6 m', MUTE, 20); }
    return mv([
      F('Model the silo as a cylinder with a cone on top.', function () { return cyl(0) + cone(0, 0); }),
      F('Lift off the cone. Cylinder: π(3²)(10) = <b>90π</b> m³.', function (t) { return cyl(.45 * t) + cone(50 * t, 0) + (t > .9 ? T([cx, 330], '90π', INK, 28) : ''); }, 1),
      F('Cone: ⅓ × π(3²)(6) = <b>18π</b> m³. A cone holds one third of a cylinder with the same base and height.', function () { return cyl(.45) + cone(50, .5) + T([cx, 330], '90π', INK, 28) + T([cx, 135], '18π', INK, 24); }),
      F('Put it back together: 90π + 18π = 108π ≈ <b>339.3 m³</b>.', function (t) { return cyl(.45) + cone(50 * (1 - t), .5) + T([cx - 210, 330], '108π ≈ 339.3', INK, 26); }, 1)
    ]);
  };
  M['G12-04'] = function () {
    var cx = 400, y0 = 200, r = 90, ry = 22, tip = [400, 440];
    function cone(op) { return P('M' + (cx - r) + ' ' + y0 + ' L' + tip[0] + ' ' + tip[1] + ' L' + (cx + r) + ' ' + y0 + ' Z', LN, G, op, 4) + ELL([cx, y0], r, ry, LN, 'none', 1, 3) + T([cx + r + 45, 320], '8 cm', MUTE, 20); }
    function hemi(op) { return P('M' + (cx - r) + ' ' + y0 + ' A' + r + ' ' + r + ' 0 0 1 ' + (cx + r) + ' ' + y0 + ' Z', LN, PK, op, 4) + L([cx, y0], [cx + r, y0], INK, 3) + T([cx + 45, y0 - 14], '3', INK, 18); }
    return mv([
      F('The treat is a cone with a half sphere (hemisphere) of ice cream on top. Both have radius 3 cm.', function () { return cone(0) + hemi(0); }),
      F('Cone: ⅓ × π(3²)(8) = <b>24π</b> cm³.', function (t) { return cone(.5 * t) + hemi(0) + (t > .9 ? T([cx, 290], '24π', INK, 26) : ''); }, 1),
      F('A whole sphere is 4/3 × π(3³) = 36π, so the half sphere is <b>18π</b> cm³.', function (t) { return cone(.5) + hemi(.5 * t) + T([cx, 290], '24π', INK, 26) + (t > .9 ? T([cx, 160], '18π', INK, 24) : ''); }, 1),
      F('Total: 24π + 18π = 42π ≈ <b>131.9 cm³</b>.', function () { return cone(.5) + hemi(.5) + T([cx - 200, 300], '42π ≈ 131.9', INK, 26); })
    ]);
  };

  GEO.anim.scene(function (f) { return f && f.wp && M[f.wp] ? M[f.wp]() : null; }, 1);
  GEO.wordMovies = M;
})();
