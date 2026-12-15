/* Moving-picture solutions for the lesson 3.7 and Unit 7 word problems (words-data-u7.js), 2026-12-14. Plain ES5.
   Same player, canvas (800 x 460), colors, and registration as words-anim.js. Load after words-anim.js (it adds to GEO.wordMovies);
   it also registers its own scene, so it still works if words-anim.js is missing. */
(function () {
  if (!window.GEO || !GEO.anim || !GEO.anim.scene) return;
  var Hh = GEO.anim.H, C = Hh.C, f1 = Hh.f1, W = 800, HT = 460;
  var G = C.G, U = C.U, PK = C.H, S = C.S, PU = C.P, INK = C.INK, MUTE = C.MUTE, LN = C.LINE;

  /* ---------- drawing helpers (same as words-anim.js) ---------- */
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function L(a, b, c, w, t, dash) { var e = t == null ? b : lerp(a, b, t); return '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(e[0]) + '" y2="' + f1(e[1]) + '" stroke="' + (c || LN) + '" stroke-width="' + (w || 4) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="10 9"' : '') + '/>'; }
  function PG(pts, fill, op, stroke, sw) { return '<polygon points="' + pts.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' ') + '" fill="' + (fill || 'none') + '" fill-opacity="' + (op == null ? 1 : op) + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 4) + '" stroke-linejoin="round"/>'; }
  function T(p, s, c, size) { return Hh.txt(p, s, c || INK, size || 24); }
  function DOT(p, c, r) { return '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (r || 7) + '" fill="' + (c || INK) + '"/>'; }
  function pt(c, r, deg) { var a = deg * Math.PI / 180; return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)]; }      // math angles: 0° = right, counterclockwise
  function SEC(c, r, d0, d1, fill, op) {      // filled wedge from angle d0 to d1 (counterclockwise)
    var a = pt(c, r, d0), b = pt(c, r, d1), big = Math.abs(d1 - d0) > 180 ? 1 : 0, sw = d1 > d0 ? 0 : 1;
    return '<path d="M' + f1(c[0]) + ' ' + f1(c[1]) + 'L' + f1(a[0]) + ' ' + f1(a[1]) + 'A' + r + ' ' + r + ' 0 ' + big + ' ' + sw + ' ' + f1(b[0]) + ' ' + f1(b[1]) + 'Z" fill="' + fill + '" fill-opacity="' + (op == null ? .45 : op) + '" stroke="' + fill + '" stroke-width="3"/>';
  }
  function mid(a, b) { return lerp(a, b, .5); }
  function F(cap, draw, move, dur) { return { cap: cap, draw: draw, move: move ? 1 : 0, dur: dur }; }
  function mv(frames) { return { g: { W: W, H: HT, base: function () { return ''; } }, frames: frames }; }
  function ang(a, b) { return Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI; }
  function rot(p, c, deg) { var a = deg * Math.PI / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(a) + dy * Math.sin(a), c[1] - dx * Math.sin(a) + dy * Math.cos(a)]; }
  function tick(a, b, n) { var m = mid(a, b), d = [b[0] - a[0], b[1] - a[1]], l = Math.sqrt(d[0] * d[0] + d[1] * d[1]), u = [-d[1] / l * 11, d[0] / l * 11], o = [d[0] / l * 7, d[1] / l * 7], h = ''; for (var k = 0; k < n; k++) { var c = [m[0] + o[0] * (k - (n - 1) / 2), m[1] + o[1] * (k - (n - 1) / 2)]; h += L([c[0] - u[0], c[1] - u[1]], [c[0] + u[0], c[1] + u[1]], INK, 3); } return h; }
  // a wedge at vertex P (angles d0..d1) spun t·180° around the point M: alternate interior angles trade places
  function spin(P, d0, d1, M, t, r, fill, op) { var d = 180 * t; return SEC(rot(P, M, d), r, d0 + d, d1 + d, fill, op); }

  var M = {};

  /* ---------- 3.7 crooks ---------- */
  function crook(V, aTop, aBot, side) {      // side -1: bend points left; 1: bend points right
    var yT = 90, yB = 380;
    return { V: V, T: [V[0] - side * (V[1] - yT) / Math.tan(aTop * Math.PI / 180), yT], B: [V[0] - side * (yB - V[1]) / Math.tan(aBot * Math.PI / 180), yB], yT: yT, yB: yB };
  }
  function crookLines(c, helper) { return L([40, c.yT], [760, c.yT], LN, 4) + L([40, c.yB], [760, c.yB], LN, 4) + (helper ? L([40, c.V[1]], [760, c.V[1]], MUTE, 3, helper, 1) : '') + L(c.T, c.V, U, 6) + L(c.V, c.B, U, 6) + DOT(c.V); }
  M['G3-7-01'] = function () {
    var c = crook([250, 235], 30, 50, -1), tA = ang(c.T, c.V) + 360, bA = ang(c.B, c.V), mT = mid(c.T, c.V), mB = mid(c.B, c.V);
    function top(t) { return spin(c.T, 180, tA, mT, t, 60, G, .55); }
    function bot(t) { return spin(c.B, bA, 180, mB, t, 60, PK, .55); }
    return mv([
      F('Two <b>parallel</b> paths and a brick path with one bend. The outer angles are <b>30°</b> and <b>50°</b>.', function () { return crookLines(c) + SEC(c.T, 60, 180, tA, G) + T(pt(c.T, 95, 195), '30°', G) + SEC(c.B, 60, bA, 180, PK) + T(pt(c.B, 95, 155), '50°', PK); }),
      F('Draw a helper line through the bend, parallel to both paths. (The Parallel Postulate says there is exactly one.)', function (t) { return crookLines(c, t) + SEC(c.T, 60, 180, tA, G) + SEC(c.B, 60, bA, 180, PK); }, 1),
      F('Spin the 30° angle half a turn along the path. It lands at the bend: <b>alternate interior angles are ≅</b>.', function (t) { return crookLines(c, 1) + SEC(c.T, 60, 180, tA, G, .2) + top(t) + SEC(c.B, 60, bA, 180, PK) + (t > .95 ? T(pt(c.V, 95, 15), '30°', G) : ''); }, 1, 1800),
      F('Do the same with the 50° angle at the bottom path.', function (t) { return crookLines(c, 1) + top(1) + T(pt(c.V, 95, 15), '30°', G) + SEC(c.B, 60, bA, 180, PK, .2) + bot(t) + (t > .95 ? T(pt(c.V, 95, -25), '50°', PK) : ''); }, 1, 1800),
      F('The bend is made of both pieces: 30° + 50° = <b>80°</b>.', function () { return crookLines(c, 1) + top(1) + bot(1) + T(pt(c.V, 95, 15), '30°', G) + T(pt(c.V, 95, -25), '50°', PK) + T([560, 185], 'bend = 80°', INK, 30); })
    ]);
  };
  M['G3-7-03'] = function () {
    var c = crook([560, 235], 45, 38, 1), tA = ang(c.T, c.V) + 360, bA = ang(c.B, c.V), mT = mid(c.T, c.V), mB = mid(c.B, c.V);
    return mv([
      F('The given top angle, <b>135°</b>, is on the outside of the rail, away from the bend.', function () { return crookLines(c) + SEC(c.T, 45, 180, tA, PU) + T(pt(c.T, 80, 245), '135°', PU) + SEC(c.B, 60, 0, bA, PK) + T(pt(c.B, 95, 19), '38°', PK); }),
      F('Together with the angle on the bend side it makes a straight line. Linear pair: 180° − 135° = <b>45°</b>.', function (t) { return crookLines(c) + SEC(c.T, 45, 180, tA, PU, .25) + SEC(c.T, 60, tA, tA + 45 * t, G, .55) + (t > .9 ? T(pt(c.T, 95, tA + 22), '45°', G) : '') + SEC(c.B, 60, 0, bA, PK) + T(pt(c.B, 95, 19), '38°', PK); }, 1),
      F('Now it is a regular crook. Draw the helper line and spin both angles to the bend (alternate interior angles are ≅).', function (t) { return crookLines(c, 1) + spin(c.T, tA, tA + 45, mT, t, 60, G, .55) + spin(c.B, 0, bA, mB, t, 60, PK, .55) + (t > .95 ? T(pt(c.V, 95, 157), '45°', G) + T(pt(c.V, 95, 199), '38°', PK) : ''); }, 1, 1800),
      F('Bend = 45° + 38° = <b>83°</b>.', function () { return crookLines(c, 1) + spin(c.T, tA, tA + 45, mT, 1, 60, G, .55) + spin(c.B, 0, bA, mB, 1, 60, PK, .55) + T(pt(c.V, 95, 157), '45°', G) + T(pt(c.V, 95, 199), '38°', PK) + T([250, 185], 'bend = 83°', INK, 30); })
    ]);
  };

  /* ---------- 7.1 consecutive angles ---------- */
  M['G7-02'] = function () {
    var A = [150, 370], B = [520, 370], Cc = [650, 120], D = [280, 120], aD = ang(A, D), bC = ang(B, Cc);
    function shape() { return PG([A, B, Cc, D], 'none', 1, LN, 5); }
    return mv([
      F('The bottom-left corner is (2x + 8)° and the bottom-right corner is (4x − 2)°. They share the bottom side, so they are <b>consecutive</b>.', function () { return shape() + SEC(A, 60, 0, aD, G) + T(pt(A, 100, aD / 2), '(2x + 8)°', G, 20) + SEC(B, 50, bC, 180, PK) + T(pt(B, 95, (bC + 180) / 2), '(4x − 2)°', PK, 20); }),
      F('Slide the right corner along the bottom side to the left corner. The left side and right side are parallel, so it fits right next to the first angle.', function (t) { var P = lerp(B, A, t); return shape() + SEC(A, 60, 0, aD, G) + SEC(P, 50, bC, 180, PK, .55); }, 1, 1800),
      F('Together they fill a straight angle: consecutive angles are <b>supplementary</b>. (2x + 8) + (4x − 2) = 180.', function () { return shape() + SEC(A, 60, 0, aD, G) + SEC(A, 50, bC, 180, PK, .55) + T([A[0], A[1] + 45], '180°', INK, 24); }),
      F('6x + 6 = 180, so 6x = 174 and x = 29. Bottom right: 4(29) − 2 = <b>114°</b>.', function () { return shape() + SEC(A, 60, 0, aD, G) + T(pt(A, 100, aD / 2), '66°', G) + SEC(B, 50, bC, 180, PK) + T(pt(B, 95, (bC + 180) / 2), '114°', PK); })
    ]);
  };

  /* ---------- 7.2 rectangle diagonals ---------- */
  M['G7-04'] = function () {
    var A = [170, 90], B = [630, 90], Cc = [630, 370], D = [170, 370], E = mid(A, Cc);
    function rect() { return PG([A, B, Cc, D], 'none', 1, LN, 5) + T([A[0] - 22, A[1] - 6], 'A', MUTE, 20) + T([B[0] + 22, B[1] - 6], 'B', MUTE, 20) + T([Cc[0] + 22, Cc[1] + 10], 'C', MUTE, 20) + T([D[0] - 22, D[1] + 10], 'D', MUTE, 20); }
    return mv([
      F('The frame is a rectangle. AC = (4x − 6) and BD = (2x + 14).', function (t) { return rect() + L(A, Cc, G, 6, t) + L(B, D, PK, 6, t); }, 1),
      F('If rectangle, then the diagonals are ≅: 4x − 6 = 2x + 14, so x = 10 and <b>AC = 34 in</b>.', function () { return rect() + L(A, Cc, G, 6) + L(B, D, PK, 6) + T([300, 175], '34', G) + T([500, 175], '34', PK); }),
      F('If parallelogram, then the diagonals bisect each other. E cuts AC into two equal halves.', function (t) { return rect() + L(B, D, PK, 3) + L(A, E, U, 8, t) + L(Cc, E, G, 8, t) + DOT(E) + tick(A, E, 1) + tick(E, Cc, 1); }, 1),
      F('AE = 34 ÷ 2 = <b>17 in</b>.', function () { return rect() + L(B, D, PK, 3) + L(A, E, U, 8) + L(E, Cc, G, 4) + DOT(E) + T(lerp(A, E, .5), 'AE = 17', U, 26); })
    ]);
  };

  /* ---------- 7.4 kite angles ---------- */
  M['G7-13'] = function () {
    var Tp = [400, 40], Lf = [270, 160], Rt = [530, 160], Bt = [400, 440], aT1 = ang(Tp, Rt), aT2 = ang(Tp, Lf);
    function kite() { return PG([Tp, Rt, Bt, Lf], 'none', 1, LN, 5) + tick(Tp, Lf, 1) + tick(Tp, Rt, 1) + tick(Lf, Bt, 2) + tick(Rt, Bt, 2); }
    function known() { return SEC(Tp, 40, aT1, aT2, G) + T([400, 105], '96°', G, 20) + SEC(Bt, 60, ang(Bt, Rt), ang(Bt, Lf), PU) + T([400, 360], '46°', PU, 20); }
    function sides(lab) { return SEC(Lf, 40, ang(Lf, Bt), ang(Lf, Tp), PK) + SEC(Rt, 40, ang(Rt, Tp), ang(Rt, Bt) + 360, PK) + T([Lf[0] - 60, Lf[1] + 8], lab, PK, 22) + T([Rt[0] + 60, Rt[1] + 8], lab, PK, 22); }
    return mv([
      F('Two short sides on top, two long sides on the bottom. The top corner is 96° and the bottom corner is 46°.', function () { return kite() + known(); }),
      F('If kite, then one pair of opposite angles is ≅: the two side corners, where a short side meets a long side.', function () { return kite() + known() + sides('x'); }),
      F('All four angles of a quadrilateral add to 360°: 360 − 96 − 46 = 218 for the two side corners.', function () { return kite() + known() + sides('x') + T([660, 300], '218° to share', INK, 22); }),
      F('218 ÷ 2 = <b>109°</b> each.', function () { return kite() + known() + sides('109°'); })
    ]);
  };

  /* ---------- 7.8 exterior angles of the stop sign ---------- */
  M['G7-26'] = function () {
    var c = [400, 225], r = 170, P = [], k; for (k = 0; k < 8; k++) P.push(pt(c, r, 112.5 - k * 45));
    function oct() { return PG(P, PK, .2, LN, 5); }
    function ext(i, col) { var a = P[i], b = P[(i + 1) % 8], d = ang(a, b); return L(b, pt(b, 70, d), MUTE, 3, null, 1) + SEC(b, 40, d - 45, d, col, .6); }
    return mv([
      F('The robot drives along one side of the octagon. At the corner it keeps going straight unless it turns.', function (t) { var b = P[1], d = ang(P[0], P[1]); return oct() + L(P[0], P[1], U, 6) + L(b, pt(b, 70, d), MUTE, 3, t, 1); }, 1),
      F('The turn at the corner is the <b>exterior angle</b>, between the extended side and the next side.', function () { return oct() + ext(0, G) + T(pt(P[1], 70, ang(P[0], P[1]) - 22), 'x', G, 22); }),
      F('It turns at all 8 corners, and the regular octagon makes every turn the same.', function (t) { var n = Math.min(8, Math.floor(t * 8.5)), h = oct(); for (var i = 0; i < n; i++) h += ext(i, i % 2 ? U : G); return h; }, 1, 2600),
      F('After 8 turns it faces the way it started: one full turn, <b>360°</b>. Each turn is 360 ÷ 8 = <b>45°</b>.', function () { var h = oct(); for (var i = 0; i < 8; i++) h += ext(i, i % 2 ? U : G); return h + T(c, '8 × 45° = 360°', INK, 26); })
    ]);
  };

  GEO.wordMovies = GEO.wordMovies || {};
  for (var id in M) if (M.hasOwnProperty(id)) GEO.wordMovies[id] = M[id];
  GEO.anim.scene(function (f) { return f && f.wp && M[f.wp] ? M[f.wp]() : null; }, 1);
})();
