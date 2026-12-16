/* asl.cool/geometry — Unit 7: Quadrilaterals (2026-12-14).
   Format: geometry-materials/FORMAT.md. Plain ES5. Follows the class's Unit 6 notes order: parallelograms, rectangles,
   rhombi and squares, kites, trapezoids, then the whole family. Reasons are written the class's way: "If ___, then ___."
   The small helpers below only build figures. */
(function () {
  var R = Math.PI / 180;
  function r2(v) { return Math.round(v * 100) / 100; }
  function ov(s) { return '<span class="ov">' + s + '</span>'; }
  function isArr(x) { return Object.prototype.toString.call(x) === '[object Array]'; }
  function add(F, x) { if (x) for (var k in x) F[k] = (isArr(F[k]) && isArr(x[k])) ? F[k].concat(x[k]) : x[k]; return F; }
  function ch(n, i) { return n.charAt(((i % 4) + 4) % 4); }
  // the angle at corner i of quadrilateral n ('ABCD' → 0: 'DAB', 1: 'ABC', 2: 'BCD', 3: 'CDA')
  function va(n, i) { return ch(n, i - 1) + ch(n, i) + ch(n, i + 1); }
  function meet(p, q, r, s) {
    var d = (p[0] - q[0]) * (r[1] - s[1]) - (p[1] - q[1]) * (r[0] - s[0]);
    var a = p[0] * q[1] - p[1] * q[0], b = r[0] * s[1] - r[1] * s[0];
    return [r2((a * (r[0] - s[0]) - (p[0] - q[0]) * b) / d), r2((a * (r[1] - s[1]) - (p[1] - q[1]) * b) / d)];
  }
  function quad(n, P, alt, x) { return add({ alt: alt, P: P, s: [n + n.charAt(0)] }, x); }
  // parallelogram: n[0] bottom left, n[1] bottom right, n[2] top right, n[3] top left; angle a (degrees) at n[0]
  function pgP(n, a, base, side) {
    var dx = r2(side * Math.cos(a * R)), dy = r2(side * Math.sin(a * R)), P = {};
    P[ch(n, 0)] = [0, 0]; P[ch(n, 1)] = [base, 0]; P[ch(n, 2)] = [r2(base + dx), dy]; P[ch(n, 3)] = [dx, dy];
    return P;
  }
  function parr(n) { return [[ch(n, 0) + ch(n, 1), 1, 0.4], [ch(n, 3) + ch(n, 2), 1, 0.4], [ch(n, 0) + ch(n, 3), 2], [ch(n, 1) + ch(n, 2), 2]]; }
  function PG(n, a, base, side, alt, x, noArrows) { var F = quad(n, pgP(n, a, base, side), alt); if (!noArrows) F.par = parr(n); return add(F, x); }
  // add the diagonals and their meeting point e
  function diag(F, n, e) {
    var P = F.P, a = P[ch(n, 0)], b = P[ch(n, 1)], c = P[ch(n, 2)], d = P[ch(n, 3)];
    P[e] = meet(a, c, b, d);
    F.s = F.s.concat([ch(n, 0) + e + ch(n, 2), ch(n, 1) + e + ch(n, 3)]);
    return F;
  }
  function rectP(n, w, h) { var P = {}; P[ch(n, 0)] = [0, 0]; P[ch(n, 1)] = [w, 0]; P[ch(n, 2)] = [w, h]; P[ch(n, 3)] = [0, h]; return P; }
  function allRt(n) { return [va(n, 0), va(n, 1), va(n, 2), va(n, 3)]; }
  // kite: n[0] top, n[1] left, n[2] bottom, n[3] right. n[0]n[1] ≅ n[0]n[3] (one tick), n[2]n[1] ≅ n[2]n[3] (two ticks).
  // top = angle at n[0], bot = angle at n[2]; the angles at n[1] and n[3] are the congruent pair.
  function ktP(n, top, bot) {
    var w = 3, yB = w / Math.tan(bot / 2 * R), yA = yB + w / Math.tan(top / 2 * R), P = {};
    P[ch(n, 0)] = [3, r2(yA)]; P[ch(n, 1)] = [0, r2(yB)]; P[ch(n, 2)] = [3, 0]; P[ch(n, 3)] = [6, r2(yB)];
    return P;
  }
  function KT(n, top, bot, alt, x, noTicks) {
    var F = quad(n, ktP(n, top, bot), alt);
    if (!noTicks) F.tick = [[ch(n, 0) + ch(n, 1), 1], [ch(n, 0) + ch(n, 3), 1], [ch(n, 2) + ch(n, 1), 2], [ch(n, 2) + ch(n, 3), 2]];
    return add(F, x);
  }
  // trapezoid: lower base n[0]n[1], upper base n[3]n[2]; angle a at n[0], angle b at n[1]
  function tzP(n, a, b, base, h) {
    var P = {};
    P[ch(n, 0)] = [0, 0]; P[ch(n, 1)] = [base, 0];
    P[ch(n, 2)] = [r2(base - h / Math.tan(b * R)), h]; P[ch(n, 3)] = [r2(h / Math.tan(a * R)), h];
    return P;
  }
  function TZ(n, a, b, base, h, alt, x) { return add(quad(n, tzP(n, a, b, base, h), alt, { par: [[ch(n, 0) + ch(n, 1), 1], [ch(n, 3) + ch(n, 2), 1]] }), x); }
  function isoTicks(n) { return [[ch(n, 0) + ch(n, 3), 1], [ch(n, 1) + ch(n, 2), 1]]; }
  // label both diagonals (n[0]n[2] and n[1]n[3]) near their bottom ends, so the two labels do not pile up in the middle
  function dlab(F, n, l1, l2) {
    var P = F.P, a = P[ch(n, 0)], c = P[ch(n, 2)], b = P[ch(n, 1)], d = P[ch(n, 3)];
    function at(p, q, side, t) { var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy), k = 0.55 / L;
      return [r2(p[0] + dx * t - dy * k * side), r2(p[1] + dy * t + dx * k * side)]; }
    var p1 = at(a, c, 1, 0.3), p2 = at(b, d, -1, 0.3);
    F.txt = (F.txt || []).concat([[p1[0], p1[1], l1], [p2[0], p2[1], l2]]);
    F.s = F.s.concat([ch(n, 0) + ch(n, 2), ch(n, 1) + ch(n, 3)]);
    return F;
  }

  /* ---------- 7.1 figures ---------- */
  var fPG = PG('ABCD', 60, 6, 3.5, 'Parallelogram ABCD. AB and DC have one parallel arrow each. AD and BC have two parallel arrows each.');
  var fPGsides = PG('ABCD', 60, 6, 3.5, 'Parallelogram ABCD. AB and DC have one tick each. AD and BC have two ticks each.', { tick: [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]] }, true);
  var fPGangs = PG('ABCD', 60, 6, 3.5, 'Parallelogram ABCD. Angles A and C have one arc each. Angles B and D have two arcs each.', { ang: [['DAB', '', 1, 'b'], ['BCD', '', 1, 'b'], ['ABC', '', 2, 'a'], ['CDA', '', 2, 'a']] }, true);
  var fPGcons = PG('ABCD', 65, 6, 3.5, 'Parallelogram ABCD. Angle A is 65 degrees and angle B is 115 degrees.', { ang: [['DAB', '65°'], ['ABC', '115°']] });
  var fPGdiag = diag(PG('ABCD', 60, 6, 3.5, 'Parallelogram ABCD with diagonals AC and BD meeting at E. AE and EC have one tick each. BE and ED have two ticks each.', { tick: [['AE', 1], ['EC', 1], ['BE', 2], ['ED', 2]] }, true), 'ABCD', 'E');
  var f71ex1 = PG('ABCD', 70, 6, 3.5, 'Parallelogram ABCD. Angle A is 4x minus 10 degrees. Angle C is 2x plus 30 degrees.', { ang: [['DAB', '(4x − 10)°', 1, null, 44], ['BCD', '(2x + 30)°']] });
  var f71ex2 = PG('ABCD', 65, 6, 3.5, 'Parallelogram ABCD. Angle A is 3x plus 5 degrees. Angle B is 5x plus 15 degrees.', { ang: [['DAB', '(3x + 5)°', 1, null, 44], ['ABC', '(5x + 15)°']] });
  var f71ex3 = diag(PG('ABCD', 77, 4.3, 2.6, 'Parallelogram ABCD with diagonals meeting at E. AE is x plus 6. EC is 3x minus 4. BE is 2y plus 1. ED is 9.', { sl: [['AE', 'x + 6', -1], ['EC', '3x − 4', -1], ['BE', '2y + 1', 1], ['ED', '9', 1]] }, true), 'ABCD', 'E');
  f71ex3.at = { E: 'n' };
  var f71q1 = PG('ABCD', 60, 6, 3.5, 'Parallelogram ABCD. AB is labeled 3x plus 2. DC is labeled 17.', { sl: [['AB', '3x + 2'], ['DC', '17']] });
  var f71q2 = PG('ABCD', 60, 6, 3.5, 'Parallelogram ABCD. Angle B is 6x plus 12 degrees. Angle D is 4x plus 48 degrees.', { ang: [['ABC', '(6x + 12)°'], ['CDA', '(4x + 48)°']] });
  var f71q3 = PG('ABCD', 50, 6, 3.5, 'Parallelogram ABCD. Angle A is 2x plus 10 degrees. Angle B is 4x plus 50 degrees.', { ang: [['DAB', '(2x + 10)°', 1, null, 44], ['ABC', '(4x + 50)°']] });
  var f71q5 = diag(PG('ABCD', 60, 7, 4, 'Parallelogram ABCD with diagonals meeting at E. BE is 9. ED is 3y minus 6.', { sl: [['BE', '9', 1], ['ED', '3y − 6', 1]] }, true), 'ABCD', 'E');
  f71q5.at = { E: 'n' };
  var f71q6 = PG('ABCD', 60, 6, 3.5, 'Parallelogram ABCD. AB is 12 and AD is 7.', { sl: [['AB', '12'], ['AD', '7']] });
  var f71q9 = PG('ABCD', 60, 6, 3.5, 'Parallelogram ABCD. AB is 5y minus 4. DC is 3y plus 8. AD is 2x plus 1. BC is 15.', { sl: [['AB', '5y − 4'], ['DC', '3y + 8'], ['AD', '2x + 1'], ['BC', '15']] });
  var f71q10 = PG('ABCD', 58, 6, 3.5, 'Parallelogram ABCD. Angle A is 58 degrees. Angle B is marked with a question mark.', { ang: [['DAB', '58°'], ['ABC', '?']] });
  var f71q11 = diag(PG('ABCD', 60, 7, 4, 'Parallelogram ABCD with diagonals meeting at E. AE is 3x minus 2. EC is x plus 10.', { sl: [['AE', '3x − 2', -1], ['EC', 'x + 10', -1]] }, true), 'ABCD', 'E');
  f71q11.at = { E: 'n' };
  var f71q12 = PG('PQRS', 74, 6, 3.5, 'Parallelogram PQRS. Angle P is 74 degrees.', { ang: [['SPQ', '74°']] });
  var f71q14 = PG('ABCD', 45, 6, 3.5, 'A tile shaped like parallelogram ABCD. Angle B is 135 degrees.', { ang: [['ABC', '135°']] });
  var f71q15 = diag(PG('ABCD', 60, 6, 3.5, 'Parallelogram ABCD with diagonals AC and BD meeting at E.', {}, true), 'ABCD', 'E');

  /* ---------- 7.2 figures ---------- */
  function RC(n, w, h, alt, x, rts) { var F = quad(n, rectP(n, w, h), alt); F.rt = rts || allRt(n); return add(F, x); }
  var fRect = diag(RC('ABCD', 7, 4, 'Rectangle ABCD with right angles at all four corners and diagonals AC and BD meeting at E. All four half-diagonals AE, BE, CE, and DE have one tick each.', { tick: [['AE', 1], ['BE', 1], ['CE', 1], ['DE', 1]] }), 'ABCD', 'E');
  fRect.at = { E: 'n' };
  var f72ex1 = RC('ABCD', 7, 4, 'Rectangle ABCD. Angle DAB is 6x plus 12 degrees. The other three corners have right-angle marks.', { ang: [['DAB', '(6x + 12)°', 1, null, 44]] }, [va('ABCD', 1), va('ABCD', 2), va('ABCD', 3)]);
  var f72ex2 = dlab(RC('ABCD', 7, 4, 'Rectangle ABCD with diagonals AC and BD. AC is 3x plus 5. BD is 5x minus 7.'), 'ABCD', '3x + 5', '5x − 7');
  var f72ex3 = diag(RC('ABCD', 7, 4, 'Rectangle ABCD with diagonals meeting at E. AE is 2x plus 4. BE is 4x minus 6.', { sl: [['AE', '2x + 4', -1], ['BE', '4x − 6', 1]] }), 'ABCD', 'E');
  f72ex3.at = { E: 'n' };
  var f72q1 = RC('ABCD', 7, 4, 'Rectangle ABCD. Angle ABC is 5x minus 15 degrees.', { ang: [['ABC', '(5x − 15)°']] }, [va('ABCD', 0), va('ABCD', 2), va('ABCD', 3)]);
  var f72q2 = dlab(RC('ABCD', 7, 4, 'Rectangle ABCD with diagonals AC and BD. AC is 4x minus 3. BD is 2x plus 11.'), 'ABCD', '4x − 3', '2x + 11');
  var f72q5 = diag(RC('ABCD', 7, 4, 'Rectangle ABCD with diagonals meeting at E. AE is 9.', { sl: [['AE', '9', -1]] }), 'ABCD', 'E');
  f72q5.at = { E: 'n' };
  var f72q6 = RC('ABCD', 7, 4, 'Rectangle ABCD with diagonal AC. Angle BAC is 32 degrees. Angle CAD is x degrees.', { s: ['AC'], ang: [['BAC', '32°'], ['CAD', 'x°', 1, null, 44]] });
  var f72q7 = RC('ABCD', 7, 4, 'Rectangle ABCD. AB is 3x minus 1. DC is 2x plus 5. AD is 8.', { sl: [['AB', '3x − 1'], ['DC', '2x + 5'], ['AD', '8']] });
  var f72q8 = diag(RC('ABCD', 7, 4, 'Rectangle ABCD with diagonals meeting at E. AE is 3x plus 1. DE is 5x minus 9.', { sl: [['AE', '3x + 1', -1], ['DE', '5x − 9', 1]] }), 'ABCD', 'E');
  f72q8.at = { E: 's' };
  var f72q9 = diag(RC('WXYZ', 7, 4, 'Rectangle WXYZ with diagonals WY and XZ meeting at P.', {}), 'WXYZ', 'P');
  f72q9.at = { P: 'n' };
  var f72q10 = RC('ABCD', 7, 4, 'Rectangle ABCD with diagonal AC. Angle DAC is 4x plus 2 degrees. Angle CAB is 2x plus 4 degrees.', { s: ['AC'], ang: [['CAB', '(2x + 4)°', 1, null, 40], ['DAC', '(4x + 2)°', 1, null, 40]] }, [va('ABCD', 1), va('ABCD', 2), va('ABCD', 3)]);

  /* ---------- 7.3 figures ---------- */
  function RH(n, a, alt, x) { return PG(n, a, 5, 5, alt, add({ tick: [[ch(n, 0) + ch(n, 1), 1], [ch(n, 1) + ch(n, 2), 1], [ch(n, 2) + ch(n, 3), 1], [ch(n, 3) + ch(n, 0), 1]] }, x), true); }
  var fRh = diag(RH('ABCD', 60, 'Rhombus ABCD with all four sides marked congruent with one tick. The diagonals meet at E with a right angle.', { rt: ['BEC'] }), 'ABCD', 'E');
  var fRhBis = diag(RH('ABCD', 60, 'Rhombus ABCD with diagonals. Diagonal AC splits angle A into two congruent angles, each with one arc, and splits angle C into two congruent angles, each with two arcs.', { ang: [['BAC', '', 1, 'b'], ['CAD', '', 1, 'b'], ['ACB', '', 2, 'a'], ['DCA', '', 2, 'a']] }), 'ABCD', 'E');
  fRhBis.hide = 'E';
  var fSq = diag(RC('ABCD', 5, 5, 'Square ABCD with four right angles, all sides marked congruent, and diagonals meeting at E with a right angle.', { tick: [['AB', 1], ['BC', 1], ['CD', 1], ['DA', 1]], rt: ['BEC'] }), 'ABCD', 'E');
  fSq.at = { E: 'n' };
  var f73ex1 = RH('ABCD', 60, 'Rhombus ABCD. AB is 3x minus 4. BC is x plus 10.', { sl: [['AB', '3x − 4'], ['BC', 'x + 10']] });
  var f73ex2 = diag(RH('ABCD', 60, 'Rhombus ABCD with diagonals meeting at E. Angle AEB is 4x plus 14 degrees.', { ang: [['AEB', '(4x + 14)°']] }), 'ABCD', 'E');
  f73ex2.at = { E: 'n' };
  var f73ex3 = diag(RH('ABCD', 70, 'Rhombus ABCD with diagonals meeting at E. Angle ABC is 110 degrees.', { ang: [['ABC', '110°']] }), 'ABCD', 'E');
  f73ex3.at = { E: 'n' };
  var f73q1 = RH('ABCD', 60, 'Rhombus ABCD. AB is 2x plus 9. AD is 5x minus 3.', { sl: [['AB', '2x + 9'], ['AD', '5x − 3']] });
  var f73q2 = diag(RH('ABCD', 60, 'Rhombus ABCD with diagonals meeting at E. Angle BEC is 6x minus 12 degrees.', { ang: [['BEC', '(6x − 12)°']] }), 'ABCD', 'E');
  f73q2.at = { E: 'n' };
  var f73q4 = RH('ABCD', 64, 'Rhombus ABCD with diagonal AC. Angle DAB is 64 degrees. Angle DAC is x degrees.', { s: ['AC'], ang: [['DAB', '64°'], ['CAD', 'x°', 1, null, 48]] });
  var f73q5 = diag(RC('ABCD', 5, 5, 'Square ABCD with diagonals meeting at E. Angle ABE is x degrees.', { tick: [['AB', 1], ['BC', 1], ['CD', 1], ['DA', 1]], ang: [['ABE', 'x°']] }), 'ABCD', 'E');
  f73q5.at = { E: 'n' };
  var f73q6 = RC('PQRS', 5, 5, 'Square PQRS. PQ is 4y minus 6. QR is 2y plus 10.', { sl: [['PQ', '4y − 6'], ['QR', '2y + 10']] });
  var f73q7 = dlab(RC('ABCD', 5, 5, 'Square ABCD with diagonals AC and BD. AC is 7x minus 5. BD is 4x plus 13.'), 'ABCD', '7x − 5', '4x + 13');
  var f73q9 = diag(RH('ABCD', 80, 'Rhombus ABCD with diagonals meeting at E. Angle ABC is 100 degrees. Angle BAE is x degrees.', { ang: [['ABC', '100°'], ['BAE', 'x°', 1, null, 40]] }), 'ABCD', 'E');
  f73q9.at = { E: 'n' };
  var f73q10 = diag(RH('ABCD', 56, 'Rhombus ABCD with diagonals meeting at E. Angle BAE is 28 degrees. Angle ABE is x degrees.', { ang: [['BAE', '28°', 1, null, 44], ['ABE', 'x°']] }), 'ABCD', 'E');
  f73q10.at = { E: 'n' };

  /* ---------- 7.4 figures ---------- */
  var fKite = KT('ABCD', 110, 70, 'Kite ABCD. A is at the top, B on the left, C at the bottom, and D on the right. AB and AD have one tick each. CB and CD have two ticks each. Angles B and D have one arc each.', { ang: [['ABC', '', 1, 'b'], ['CDA', '', 1, 'b']] });
  var fKiteD = diag(KT('ABCD', 110, 70, 'Kite ABCD with diagonals AC and BD meeting at E. A right-angle mark is at E.', { rt: ['AED'] }), 'ABCD', 'E');
  fKiteD.at = { E: 'sw' };
  var f74ex1 = KT('ABCD', 120, 50, 'Kite ABCD. Angle A is 120 degrees. Angle C is 50 degrees. Angles B and D have one arc each.', { ang: [['DAB', '120°'], ['BCD', '50°'], ['ABC', '', 1, 'b'], ['CDA', '', 1, 'b']] });
  var f74ex2 = KT('ABCD', 110, 36, 'Kite ABCD. Angle A is 110 degrees. Angle B is 4x plus 15 degrees. Angle D is 107 degrees.', { ang: [['DAB', '110°'], ['ABC', '(4x + 15)°'], ['CDA', '107°']] });
  var f74ex3 = diag(KT('ABCD', 120, 58, 'Kite ABCD with diagonals meeting at E. Angle AEB is 3x minus 9 degrees. AB is 10 and BC is 18.', { ang: [['AEB', '(3x − 9)°']], sl: [['AB', '10'], ['BC', '18']] }), 'ABCD', 'E');
  f74ex3.at = { E: 'se' };
  var f74q1 = KT('ABCD', 130, 60, 'Kite ABCD. Angle A is 130 degrees. Angle C is 60 degrees. Angle B is x degrees.', { ang: [['DAB', '130°'], ['BCD', '60°'], ['ABC', 'x°']] });
  var f74q2 = KT('ABCD', 130, 90, 'Kite ABCD. Angle B is 5x minus 20 degrees. Angle D is 3x plus 16 degrees.', { ang: [['ABC', '(5x − 20)°'], ['CDA', '(3x + 16)°']] });
  var f74q3 = diag(KT('ABCD', 110, 70, 'Kite ABCD with diagonals meeting at E. Angle BEC is 6x plus 18 degrees.', { ang: [['BEC', '(6x + 18)°']] }), 'ABCD', 'E');
  f74q3.at = { E: 'ne' };
  var f74q5 = KT('ABCD', 120, 63, 'Kite ABCD. AB is 9 and BC is 15.', { sl: [['AB', '9'], ['BC', '15']] });
  var f74q6 = KT('ABCD', 110, 70, 'Kite ABCD. AB and AD have one tick each. CB and CD have two ticks each. No angles are marked.');
  var f74q8 = diag(KT('ABCD', 76, 60, 'Kite ABCD with diagonals meeting at E. Angle ABE is 52 degrees. Angle BAE is x degrees.', { ang: [['ABE', '52°'], ['BAE', 'x°', 1, null, 40]] }), 'ABCD', 'E');
  f74q8.at = { E: 'se' };
  var f74q9 = KT('ABCD', 90, 50, 'Kite ABCD. Angle A is 2x plus 10 degrees. Angles B and D are 110 degrees each. Angle C is 50 degrees.', { ang: [['DAB', '(2x + 10)°', 1, null, 44], ['ABC', '110°'], ['CDA', '110°'], ['BCD', '50°']] });
  var f74q10 = KT('ABCD', 110, 40, 'Kite ABCD. Angle A is 110 degrees. Angle B is 105 degrees. Angle C is x degrees.', { ang: [['DAB', '110°'], ['ABC', '105°'], ['BCD', 'x°']] });
  var f74q11 = KT('KITE', 100, 64, 'Kite KITE with K at the top, I on the left, T at the bottom, and E on the right. KI and KE have one tick each. TI and TE have two ticks each.');
  var f74q13 = KT('ABCD', 110, 70, 'Kite ABCD. AB is 2x plus 5. AD is 4x minus 7. CB is 25.', { sl: [['AB', '2x + 5'], ['AD', '4x − 7'], ['CB', '25']] });

  /* ---------- 7.5 figures ---------- */
  var fTz = TZ('ABCD', 65, 65, 8, 3.5, 'Trapezoid ABCD. The upper base DC and the lower base AB have parallel arrows. AD and BC are the legs.',
    { txt: [[4, 4.3, 'upper base', 13, 'e'], [4, -0.8, 'lower base', 13, 'e'], [-0.6, 2, 'leg', 13, 'e'], [8.6, 2, 'leg', 13, 'e']] });
  var fTzSupp = TZ('ABCD', 70, 55, 8, 3.5, 'Trapezoid ABCD with AB parallel to DC. Angle A is 70 degrees and angle D is 110 degrees, along leg AD.', { ang: [['DAB', '70°'], ['CDA', '110°']] });
  var fIso = TZ('ABCD', 62, 62, 8, 3.5, 'Isosceles trapezoid ABCD. Legs AD and BC have one tick each. The lower base angles A and B have one arc each. The upper base angles C and D have two arcs each.',
    { tick: isoTicks('ABCD'), ang: [['DAB', '', 1, 'b'], ['ABC', '', 1, 'b'], ['BCD', '', 2, 'a'], ['CDA', '', 2, 'a']] });
  var f75ex1 = TZ('ABCD', 72, 60, 8, 3.5, 'Trapezoid ABCD with bases AB and DC. Angle A is 3x plus 12 degrees. Angle D is 5x plus 8 degrees.', { ang: [['DAB', '(3x + 12)°', 1, null, 44], ['CDA', '(5x + 8)°']] });
  var f75ex2 = TZ('ABCD', 65, 50, 8, 3.5, 'Trapezoid ABCD with AB parallel to DC. Angle A is 65 degrees. Angle B is 50 degrees.', { ang: [['DAB', '65°'], ['ABC', '50°']] });
  var f75ex3 = TZ('ABCD', 62, 62, 8, 3.5, 'Isosceles trapezoid ABCD with legs AD and BC. AD is 5x minus 6. BC is 3x plus 8. Angle A is 62 degrees.', { sl: [['AD', '5x − 6'], ['BC', '3x + 8']], ang: [['DAB', '62°']] });
  var f75q1 = TZ('ABCD', 110, 60, 6, 3, 'Trapezoid ABCD with bases AB and DC. Angle A is 4x plus 6 degrees. Angle D is 2x plus 18 degrees.', { ang: [['DAB', '(4x + 6)°'], ['CDA', '(2x + 18)°']] });
  var f75q2 = TZ('ABCD', 58, 58, 8, 3.5, 'Isosceles trapezoid ABCD with legs AD and BC marked congruent. Angle A is 58 degrees. Angle C is marked with a question mark.', { tick: isoTicks('ABCD'), ang: [['DAB', '58°'], ['BCD', '?']] });
  var f75q5 = TZ('ABCD', 65, 65, 8, 3.5, 'Isosceles trapezoid ABCD. Leg AD is 6x minus 5. Leg BC is 4x plus 11.', { sl: [['AD', '6x − 5'], ['BC', '4x + 11']] });
  var f75q6 = TZ('ABCD', 78, 78, 7, 3.5, 'Isosceles trapezoid ABCD with legs AD and BC marked congruent. Angle D is 6x minus 12 degrees. Angle C is 4x plus 26 degrees.', { tick: isoTicks('ABCD'), ang: [['CDA', '(6x − 12)°'], ['BCD', '(4x + 26)°']] });
  var f75q7 = TZ('ABCD', 75, 48, 8, 3.5, 'Trapezoid ABCD with AB parallel to DC. Angle A is 75 degrees. Angle B is 48 degrees. Angle C is marked with a question mark.', { ang: [['DAB', '75°'], ['ABC', '48°'], ['BCD', '?']] });
  var f75q9 = dlab(TZ('ABCD', 65, 65, 8, 3.5, 'Isosceles trapezoid ABCD with legs marked congruent and diagonals AC and BD. AC is 3x plus 7. BD is 5x minus 9.', { tick: isoTicks('ABCD') }), 'ABCD', '3x + 7', '5x − 9');
  var f75q10 = TZ('ABCD', 70, 55, 8, 3.5, 'Trapezoid ABCD with AB and DC marked parallel.');
  var f75q12 = TZ('TRAP', 104, 122, 8, 3, 'Trapezoid TRAP with TR parallel to AP. Angle T is 104 degrees. Angle A is 58 degrees.', { ang: [['PTR', '104°'], ['RAP', '58°']] });
  var f75q13 = TZ('ABCD', 35, 35, 9, 2, 'The side of a skateboard ramp shaped like isosceles trapezoid ABCD. Lower base angle A is 35 degrees.', { tick: isoTicks('ABCD'), ang: [['DAB', '35°']] });
  var f75q14 = TZ('ABCD', 53.13, 53.13, 6, 2, 'Isosceles trapezoid ABCD. Lower base AB is 12. Upper base DC is 6. Each leg is 5.', { tick: isoTicks('ABCD'), sl: [['AB', '12'], ['DC', '6'], ['AD', '5'], ['BC', '5']] });

  /* ---------- 7.6 figures ---------- */
  var f76q11 = diag(RC('ABCD', 5, 5, 'Square ABCD with diagonals meeting at E. Angle AEB is 3x plus 15 degrees.', { tick: [['AB', 1], ['BC', 1], ['CD', 1], ['DA', 1]], ang: [['AEB', '(3x + 15)°']] }), 'ABCD', 'E');
  f76q11.at = { E: 'n' };
  var f76q12 = PG('ABCD', 96, 6, 3.5, 'Parallelogram ABCD. Angle A is 8x degrees. Angle B is 5x plus 24 degrees. Angle C is 4y degrees.', { ang: [['DAB', '(8x)°'], ['ABC', '(5x + 24)°'], ['BCD', '(4y)°']] });
  var f76ex3 = dlab(RC('ABCD', 5, 5, 'Square ABCD with diagonals AC and BD. AC is 5x minus 8. BD is 3x plus 6.', { tick: [['AB', 1], ['BC', 1], ['CD', 1], ['DA', 1]] }), 'ABCD', '5x − 8', '3x + 6');

  /* ---------- 7.7 figures ---------- */
  var f77def = PG('ABCD', 60, 6, 3.5, 'Quadrilateral ABCD. AB and DC have one parallel arrow each. AD and BC have two parallel arrows each.');
  var f77sides = PG('ABCD', 60, 6, 3.5, 'Quadrilateral ABCD. AB and DC have one tick each. AD and BC have two ticks each. There are no arrows.', { tick: [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]] }, true);
  var f77angs = PG('ABCD', 60, 6, 3.5, 'Quadrilateral ABCD. Angles A and C have one arc each. Angles B and D have two arcs each. No sides are marked.', { ang: [['DAB', '', 1, 'b'], ['BCD', '', 1, 'b'], ['ABC', '', 2, 'a'], ['CDA', '', 2, 'a']] }, true);
  var f77diag = diag(PG('ABCD', 60, 6, 3.5, 'Quadrilateral ABCD with diagonals AC and BD meeting at E. AE and EC have one tick each. BE and ED have two ticks each.', { tick: [['AE', 1], ['EC', 1], ['BE', 2], ['ED', 2]] }, true), 'ABCD', 'E');
  f77diag.at = { E: 'n' };
  var f77one = PG('ABCD', 60, 6, 3.5, 'Quadrilateral ABCD. AB and DC each have one tick and one parallel arrow. AD and BC have no marks.', { tick: [['AB', 1], ['DC', 1]], par: [['AB', 1, 0.3], ['DC', 1, 0.3]] }, true);
  var f77kite = KT('ABCD', 110, 70, 'Kite ABCD. AB and AD have one tick each. CB and CD have two ticks each. Each pair of congruent sides is next to each other.');
  var f77iso = TZ('ABCD', 65, 65, 8, 3.5, 'Isosceles trapezoid ABCD. AB and DC have parallel arrows. Legs AD and BC have one tick each.', { tick: isoTicks('ABCD') });
  var f77ex1 = PG('PQRS', 70, 6, 3.5, 'Quadrilateral PQRS. Angles P and R have one arc each. Angles Q and S have two arcs each. No sides are marked.', { ang: [['SPQ', '', 1, 'b'], ['QRS', '', 1, 'b'], ['PQR', '', 2, 'a'], ['RSP', '', 2, 'a']] }, true);
  var f77ex2 = diag(PG('ABCD', 60, 7, 4, 'Quadrilateral ABCD with diagonals meeting at E. AE is 2x plus 3. EC is x plus 8. BE is 3y minus 1. ED is y plus 7.', { sl: [['AE', '2x + 3', -1], ['EC', 'x + 8', -1], ['BE', '3y − 1', 1], ['ED', 'y + 7', 1]] }, true), 'ABCD', 'E');
  f77ex2.at = { E: 'n' };
  var f77ex3 = diag(PG('ABCD', 60, 6, 3.5, 'Quadrilateral ABCD with diagonals AC and BD meeting at E. No marks.', {}, true), 'ABCD', 'E');
  f77ex3.at = { E: 'n' };
  var f77q1 = PG('WXYZ', 65, 6, 3.5, 'Quadrilateral WXYZ. WX and ZY have one tick each. WZ and XY have two ticks each. There are no arrows.', { tick: [['WX', 1], ['ZY', 1], ['WZ', 2], ['XY', 2]] }, true);
  var f77q2 = diag(PG('FGHJ', 60, 6, 3.5, 'Quadrilateral FGHJ with diagonals FH and GJ meeting at K. FK and KH have one tick each. GK and KJ have two ticks each.', { tick: [['FK', 1], ['KH', 1], ['GK', 2], ['KJ', 2]] }, true), 'FGHJ', 'K');
  f77q2.at = { K: 'n' };
  var f77q3 = PG('ABCD', 70, 6, 4, 'Quadrilateral ABCD. AD and BC each have one tick and one parallel arrow. AB and DC have no marks.', { tick: [['AD', 1], ['BC', 1]], par: [['AD', 1, 0.3], ['BC', 1, 0.3]] }, true);
  var f77q4 = KT('PQRS', 100, 64, 'Quadrilateral PQRS with P at the top, Q on the left, R at the bottom, and S on the right. PQ and PS have one tick each. RQ and RS have two ticks each.');
  var f77q5 = TZ('ABCD', 62, 62, 8, 3.5, 'Quadrilateral ABCD. AB and DC have parallel arrows. AD and BC have one tick each.', { tick: isoTicks('ABCD') });
  var f77q6 = PG('ABCD', 60, 6, 3.5, 'Quadrilateral ABCD. AB is 3x minus 5. DC is 2x plus 4. AD and BC have two ticks each.', { tick: [['AD', 2], ['BC', 2]], sl: [['AB', '3x − 5'], ['DC', '2x + 4']] }, true);
  var f77q7 = diag(PG('ABCD', 60, 7, 4, 'Quadrilateral ABCD with diagonals meeting at E. AE is 4x minus 7. EC is 2x plus 5. BE and ED have two ticks each.', { sl: [['AE', '4x − 7', -1], ['EC', '2x + 5', -1]], tick: [['BE', 2], ['ED', 2]] }, true), 'ABCD', 'E');
  f77q7.at = { E: 'n' };
  var f77q8 = PG('ABCD', 85, 6, 4, 'Quadrilateral ABCD. Angle A is 5x plus 10 degrees. Angle B is 2y plus 5 degrees. Angle C is 3x plus 40 degrees. Angle D is y plus 50 degrees.', { ang: [['DAB', '(5x + 10)°', 1, null, 40], ['ABC', '(2y + 5)°', 1, null, 40], ['BCD', '(3x + 40)°', 1, null, 40], ['CDA', '(y + 50)°', 1, null, 40]] }, true);
  var f77q9 = PG('ABCD', 65, 6.5, 5, 'Quadrilateral ABCD. AB is 2x plus 1. DC is x plus 7. AD is y plus 3. BC is 3y minus 11.', { sl: [['AB', '2x + 1'], ['DC', 'x + 7'], ['AD', 'y + 3'], ['BC', '3y − 11']] }, true);
  var f77pf = PG('ABCD', 60, 6, 3.5, 'Quadrilateral ABCD with diagonal AC. AB and DC have one tick each. Angle BAC and angle DCA have one arc each.', { s: ['AC'], tick: [['AB', 1], ['DC', 1]], ang: [['BAC', '', 1, 'b', 44], ['DCA', '', 1, 'b', 44]] }, true);

  /* ---------- 7.8 figures ---------- */
  // regular polygon: names in counterclockwise order, bottom side flat, radius r, centered at (0, 0)
  function regP(n, r) {
    var k = n.length, P = {}, a0 = -90 - 180 / k;
    for (var i = 0; i < k; i++) P[n.charAt(i)] = [r2(r * Math.cos((a0 + 360 * i / k) * R)), r2(r * Math.sin((a0 + 360 * i / k) * R))];
    return P;
  }
  function allTicks(n) { var t = []; for (var i = 0; i < n.length; i++) t.push([n.charAt(i) + n.charAt((i + 1) % n.length), 1]); return t; }
  // polygon with these interior angles (counterclockwise from n[0]); the first n − 2 side lengths are given, the last two close it
  function polyA(n, angs, sides) {
    var k = n.length, P = {}, x = 0, y = 0, h = 0, heads = [], i;
    for (i = 0; i < k; i++) { if (i > 0) h += 180 - angs[i]; heads.push(h * R); }
    P[n.charAt(0)] = [0, 0];
    for (i = 0; i < k - 2; i++) { x += sides[i] * Math.cos(heads[i]); y += sides[i] * Math.sin(heads[i]); P[n.charAt(i + 1)] = [r2(x), r2(y)]; }
    var u = [Math.cos(heads[k - 2]), Math.sin(heads[k - 2])], v = [Math.cos(heads[k - 1]), Math.sin(heads[k - 1])];
    var a = (-x * v[1] + y * v[0]) / (u[0] * v[1] - u[1] * v[0]);
    P[n.charAt(k - 1)] = [r2(x + a * u[0]), r2(y + a * u[1])];
    return P;
  }
  function pva(n, i) { var k = n.length; return n.charAt((i + k - 1) % k) + n.charAt(i) + n.charAt((i + 1) % k); }
  // exterior angles: extend each side past its end corner (hidden points _1, _2, ...); labs[i] labels the exterior angle at corner i
  function extA(F, n, labs, len) {
    var k = n.length, P = F.P;
    for (var i = 0; i < k; i++) {
      var p = P[n.charAt((i + k - 1) % k)], q = P[n.charAt(i)], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.sqrt(dx * dx + dy * dy), e = '_' + (i + 1);
      P[e] = [r2(q[0] + dx / L * len), r2(q[1] + dy / L * len)];
      F.s.push([n.charAt(i) + e, 'dash']);
      F.ang = (F.ang || []).concat([[e + n.charAt(i) + n.charAt((i + 1) % k), labs[i], 1, null, 26]]);
    }
    return F;
  }
  var f78main = { alt: 'Regular hexagon ABCDEF. Dashed diagonals AC, AD, and AE come from corner A and cut it into 4 triangles, numbered 1 to 4.',
    P: regP('ABCDEF', 4), s: ['ABCDEFA', ['AC', 'dash'], ['AD', 'dash'], ['AE', 'dash']],
    poly: [['ABC', 'a', 0.15], ['ACD', 'b', 0.15], ['ADE', 'c', 0.15], ['AEF', 'e', 0.15]] };
  (function () { var P = f78main.P, T = ['ABC', 'ACD', 'ADE', 'AEF']; f78main.txt = [];
    for (var i = 0; i < 4; i++) { var a = P[T[i].charAt(0)], b = P[T[i].charAt(1)], c = P[T[i].charAt(2)];
      f78main.txt.push([r2((a[0] + b[0] + c[0]) / 3), r2((a[1] + b[1] + c[1]) / 3) - 0.3, String(i + 1), 18]); } })();
  var f78ext = extA({ alt: 'Pentagon ABCDE. Each side is extended past a corner with a dashed segment. The five exterior angles are numbered 1 to 5.',
    P: polyA('ABCDE', [110, 100, 115, 105, 110], [5, 4, 4]), s: ['ABCDEA'] }, 'ABCDE', ['1', '2', '3', '4', '5'], 1.6);
  var f78ex1 = { alt: 'Regular octagon ABCDEFGH with all eight sides marked congruent. Angle B is marked with a question mark.',
    P: regP('ABCDEFGH', 4), s: ['ABCDEFGHA'], tick: allTicks('ABCDEFGH'), ang: [['ABC', '?']] };
  var f78ex3 = { alt: 'Pentagon ABCDE. Angle A is 110 degrees. Angle B is 95 degrees. Angle C is 2x plus 10 degrees. Angle D is 3x minus 5 degrees. Angle E is 120 degrees.',
    P: polyA('ABCDE', [110, 95, 94, 121, 120], [5, 4, 4]), s: ['ABCDEA'],
    ang: [[pva('ABCDE', 0), '110°'], [pva('ABCDE', 1), '95°'], [pva('ABCDE', 2), '(2x + 10)°', 1, null, 34], [pva('ABCDE', 3), '(3x − 5)°', 1, null, 34], [pva('ABCDE', 4), '120°']] };
  var f78q9 = { alt: 'Pentagon ABCDE. Angle A is 100 degrees. Angle B is 115 degrees. Angle C is a right angle. Angle D is 125 degrees. Angle E is x degrees.',
    P: polyA('ABCDE', [100, 115, 90, 125, 110], [5, 4, 4]), s: ['ABCDEA'], rt: [pva('ABCDE', 2)],
    ang: [[pva('ABCDE', 0), '100°'], [pva('ABCDE', 1), '115°'], [pva('ABCDE', 3), '125°'], [pva('ABCDE', 4), 'x°']] };
  var f78q10 = { alt: 'Hexagon ABCDEF. Angle A is 125 degrees. Angle B is 130 degrees. Angle C is 110 degrees. Angle D is 135 degrees. Angle E is 2x plus 10 degrees. Angle F is x plus 30 degrees.',
    P: polyA('ABCDEF', [125, 130, 110, 135, 130, 90], [4, 3, 3, 3]), s: ['ABCDEFA'],
    ang: [[pva('ABCDEF', 0), '125°'], [pva('ABCDEF', 1), '130°'], [pva('ABCDEF', 2), '110°'], [pva('ABCDEF', 3), '135°'], [pva('ABCDEF', 4), '(2x + 10)°', 1, null, 34], [pva('ABCDEF', 5), '(x + 30)°', 1, null, 34]] };
  var f78q11 = extA({ alt: 'Pentagon ABCDE with one exterior angle at each corner. The exterior angles are 70 degrees at A, 80 degrees at B, 65 degrees at C, 75 degrees at D, and x degrees at E.',
    P: polyA('ABCDE', [110, 100, 115, 105, 110], [5, 4, 4]), s: ['ABCDEA'] }, 'ABCDE', ['70°', '80°', '65°', '75°', 'x°'], 1.6);

  var Y = '✓', N = '—';
  function row(name, v) { var h = '<tr><td>' + name + '</td>'; for (var i = 0; i < v.length; i++) h += '<td>' + (v.charAt(i) === '1' ? Y : N) + '</td>'; return h + '</tr>'; }
  var TABLE = '<table class="dt"><tr><th>Property</th><th>Parallelogram</th><th>Rectangle</th><th>Rhombus</th><th>Square</th><th>Kite</th><th>Isosceles trapezoid</th></tr>' +
    row('Both pairs of opposite sides ∥', '111100') + row('Both pairs of opposite sides ≅', '111100') + row('Both pairs of opposite angles ≅', '111100') +
    row('Diagonals bisect each other', '111100') + row('4 right angles', '010100') + row('4 ≅ sides', '001100') +
    row('Diagonals ≅', '010101') + row('Diagonals ⊥', '001110') + '</table>';

  var NAMES = '<table class="dt"><tr><th>Sides</th><th>Name</th></tr><tr><td>3</td><td>triangle</td></tr><tr><td>4</td><td>quadrilateral</td></tr><tr><td>5</td><td>pentagon</td></tr>' +
    '<tr><td>6</td><td>hexagon</td></tr><tr><td>7</td><td>heptagon</td></tr><tr><td>8</td><td>octagon</td></tr><tr><td>9</td><td>nonagon</td></tr>' +
    '<tr><td>10</td><td>decagon</td></tr><tr><td>11</td><td>hendecagon</td></tr><tr><td>12</td><td>dodecagon</td></tr><tr><td>n</td><td>n-gon (a 15-gon has 15 sides)</td></tr></table>';

  GEO.U[7] = {
    lessons: [
      /* ---------------- 7.1 ---------------- */
      { id: '7.1', h: 'Parallelograms',
        goal: 'Use the properties of a parallelogram to solve for x and find sides and angles, and give an if-then reason.',
        f: fPG,
        b: [
          'A <b>quadrilateral</b> is a polygon with 4 sides.',
          'A <b>parallelogram</b> is a quadrilateral with <b>both pairs of opposite sides parallel</b>. Matching arrows show the parallel sides.',
          { t: 'If parallelogram, then <b>both pairs of opposite sides are ≅</b>. Opposite sides are the ones across from each other.', f: fPGsides },
          { t: 'If parallelogram, then <b>both pairs of opposite angles are ≅</b>. ∠A ≅ ∠C and ∠B ≅ ∠D.', f: fPGangs },
          { t: 'If parallelogram, then <b>consecutive angles are supplementary</b>. Consecutive means next to each other. They add to 180°.', f: fPGcons },
          { t: 'If parallelogram, then <b>the diagonals bisect each other</b>. A diagonal joins two opposite corners. Each diagonal cuts the other one in half.', f: fPGdiag },
          'Your reason always names the shape first: “If parallelogram, then ___.” Pick the property that matches your equation.',
          'Equal parts → set them equal. Consecutive angles → add them and set the sum to 180.'
        ],
        ex: [
          { q: 'ABCD is a parallelogram. m∠A = (4x − 10)° and m∠C = (2x + 30)°. Solve for x and m∠A. Include a reason for your equation.', f: f71ex1,
            steps: ['∠A and ∠C are across from each other: opposite angles.',
              'Equation: 4x − 10 = 2x + 30. Reason: If parallelogram, then opposite angles are ≅.',
              'Subtract 2x: 2x − 10 = 30. Add 10: 2x = 40. Divide by 2: x = 20.',
              'm∠A = 4(20) − 10 = 70°. Check: 2(20) + 30 = 70°. ✓'],
            a: 'x = 20, m∠A = 70°' },
          { q: 'ABCD is a parallelogram. m∠A = (3x + 5)° and m∠B = (5x + 15)°. Solve for x, m∠A, and m∠B. Include a reason.', f: f71ex2,
            steps: ['∠A and ∠B are next to each other: consecutive angles.',
              'Equation: (3x + 5) + (5x + 15) = 180. Reason: If parallelogram, then consecutive angles are supplementary.',
              'Combine like terms: 8x + 20 = 180. Subtract 20: 8x = 160. Divide by 8: x = 20.',
              'm∠A = 3(20) + 5 = 65°. m∠B = 5(20) + 15 = 115°. Check: 65 + 115 = 180. ✓'],
            a: 'x = 20, m∠A = 65°, m∠B = 115°' },
          { q: 'ABCD is a parallelogram. Its diagonals meet at E. AE = x + 6, EC = 3x − 4, BE = 2y + 1, and ED = 9. Solve for x and y, and find AC.', f: f71ex3,
            steps: ['Reason for both equations: If parallelogram, then the diagonals bisect each other. So E is the midpoint of each diagonal.',
              'AE = EC: x + 6 = 3x − 4. Subtract x: 6 = 2x − 4. Add 4: 10 = 2x. So x = 5.',
              'BE = ED: 2y + 1 = 9. Subtract 1: 2y = 8. So y = 4.',
              'AE = 5 + 6 = 11, so AC = 11 + 11 = 22.'],
            a: 'x = 5, y = 4, AC = 22' }
        ],
        tips: ['Across = equal. Next to = adds to 180.', 'Diagonals of a parallelogram cut each other in half, so the two pieces of ONE diagonal are equal. The two diagonals are not always equal.'] },

      /* ---------------- 7.2 ---------------- */
      { id: '7.2', h: 'Rectangles',
        goal: 'Use the right angles and congruent diagonals of a rectangle to solve for x and find lengths and angles.',
        f: fRect,
        b: [
          'A <b>rectangle</b> is a parallelogram with <b>four right angles</b>.',
          'A rectangle is a parallelogram, so it keeps <b>every parallelogram property</b>: opposite sides ∥ and ≅, opposite angles ≅, consecutive angles supplementary, and diagonals bisect each other.',
          'If rectangle, then <b>all four angles are right angles</b> (90°).',
          'If rectangle, then <b>the diagonals are ≅</b>. The two diagonals are the same length.',
          'The diagonals are ≅ AND they bisect each other. So all four pieces from the corners to the middle are equal: AE = BE = CE = DE.',
          'A rectangle’s diagonals are NOT always ⊥. They only meet at 90° when the rectangle is a square.'
        ],
        ex: [
          { q: 'ABCD is a rectangle. m∠DAB = (6x + 12)°. Solve for x. Include a reason.', f: f72ex1,
            steps: ['Equation: 6x + 12 = 90. Reason: If rectangle, then all angles are right angles.',
              'Subtract 12: 6x = 78.',
              'Divide by 6: x = 13. Check: 6(13) + 12 = 90. ✓'],
            a: 'x = 13' },
          { q: 'ABCD is a rectangle. AC = 3x + 5 and BD = 5x − 7. Solve for x and find AC.', f: f72ex2,
            steps: ['Equation: 3x + 5 = 5x − 7. Reason: If rectangle, then diagonals are ≅.',
              'Subtract 3x: 5 = 2x − 7. Add 7: 12 = 2x. So x = 6.',
              'AC = 3(6) + 5 = 23. Check: BD = 5(6) − 7 = 23. ✓'],
            a: 'x = 6, AC = 23' },
          { q: 'ABCD is a rectangle with diagonals that meet at E. AE = 2x + 4 and BE = 4x − 6. Find x and BD.', f: f72ex3,
            steps: ['AE and BE are pieces of DIFFERENT diagonals. They are still equal, because the diagonals are ≅ and they bisect each other.',
              'Equation: 2x + 4 = 4x − 6. Reason: If rectangle, then diagonals are ≅ (and they bisect each other).',
              'Subtract 2x: 4 = 2x − 6. Add 6: 10 = 2x. So x = 5.',
              'BE = 4(5) − 6 = 14. BD is twice BE: BD = 28.'],
            a: 'x = 5, BD = 28' }
        ],
        tips: ['Rectangle = parallelogram + right angles + equal diagonals.', 'See a corner of a rectangle with an expression? Set it equal to 90.'] },

      /* ---------------- 7.3 ---------------- */
      { id: '7.3', h: 'Rhombi and Squares',
        goal: 'Use the sides, angles, and diagonals of rhombi and squares to solve for x and give an if-then reason.',
        f: fRh,
        b: [
          'A <b>rhombus</b> is a parallelogram with <b>four ≅ sides</b>. The plural is <b>rhombi</b>.',
          'A rhombus keeps every parallelogram property. It adds three more:',
          'If rhombus, then <b>all four sides are ≅</b>.',
          'If rhombus, then <b>the diagonals are ⊥</b>. They meet at a 90° angle.',
          { t: 'If rhombus, then <b>the diagonals bisect the angles</b>. Each diagonal cuts a corner angle into two equal halves.', f: fRhBis },
          { t: 'A <b>square</b> is a parallelogram with four ≅ sides AND four right angles. A square is a rectangle AND a rhombus, so it has <b>every property</b>: ≅ diagonals, ⊥ diagonals, and diagonals that bisect the angles.', f: fSq },
          'In a square, each diagonal cuts a 90° corner in half, so it makes two 45° angles.',
          'A rhombus’s diagonals are NOT always ≅, and its angles are NOT always 90°. Only a square has both.'
        ],
        ex: [
          { q: 'ABCD is a rhombus. AB = 3x − 4 and BC = x + 10. Solve for x and find the perimeter.', f: f73ex1,
            steps: ['Equation: 3x − 4 = x + 10. Reason: If rhombus, then all four sides are ≅.',
              'Subtract x: 2x − 4 = 10. Add 4: 2x = 14. So x = 7.',
              'AB = 3(7) − 4 = 17. All four sides are 17.',
              'Perimeter = 4 × 17 = 68.'],
            a: 'x = 7, perimeter = 68' },
          { q: 'ABCD is a rhombus. Its diagonals meet at E. m∠AEB = (4x + 14)°. Solve for x. Include a reason.', f: f73ex2,
            steps: ['Equation: 4x + 14 = 90. Reason: If rhombus, then the diagonals are ⊥.',
              'Subtract 14: 4x = 76.',
              'Divide by 4: x = 19. Check: 4(19) + 14 = 90. ✓'],
            a: 'x = 19' },
          { q: 'ABCD is a rhombus with diagonals meeting at E. m∠ABC = 110°. Find m∠ABD, m∠DAB, and m∠BAC.', f: f73ex3,
            steps: ['m∠ABD = 110 ÷ 2 = 55°. Reason: If rhombus, then the diagonals bisect the angles.',
              'm∠DAB = 180 − 110 = 70°. Reason: If parallelogram, then consecutive angles are supplementary.',
              'm∠BAC = 70 ÷ 2 = 35°. Reason: If rhombus, then the diagonals bisect the angles.',
              'Check in △ABE: 35 + 55 + 90 = 180. ✓'],
            a: 'm∠ABD = 55°, m∠DAB = 70°, m∠BAC = 35°' }
        ],
        tips: ['Rhombus: think “diamond”: equal sides, diagonals cross in a plus sign (⊥).', 'Square = rectangle + rhombus. If a rectangle or a rhombus has it, a square has it.'] },

      /* ---------------- 7.4 ---------------- */
      { id: '7.4', h: 'Kites',
        goal: 'Use the sides, angles, and diagonals of a kite, and the 360° angle sum, to find missing angles and solve for x.',
        f: fKite,
        b: [
          'A <b>kite</b> is a quadrilateral with <b>two pairs of consecutive ≅ sides</b>. Consecutive sides are next to each other and share a corner.',
          'In a kite, opposite sides are NOT ≅, and no sides have to be parallel. A kite is not a parallelogram.',
          'If kite, then <b>one pair of opposite angles is ≅</b>. They are the two angles where a short side meets a long side (∠B and ∠D in the picture).',
          { t: 'If kite, then <b>the diagonals are ⊥</b>.', f: fKiteD },
          'The angles of ANY quadrilateral add to <b>360°</b>. Use this to find a missing kite angle.',
          'Kite angle recipe: add the angles you know, subtract from 360, and remember the ≅ pair has two equal angles.'
        ],
        ex: [
          { q: 'ABCD is a kite. m∠A = 120° and m∠C = 50°. Find m∠B and m∠D.', f: f74ex1,
            steps: ['The angles of a quadrilateral add to 360°. 360 − 120 − 50 = 190.',
              '∠B and ∠D are ≅. Reason: If kite, then one pair of opposite angles is ≅.',
              'So each one is 190 ÷ 2 = 95°.',
              'Check: 120 + 50 + 95 + 95 = 360. ✓'],
            a: 'm∠B = 95°, m∠D = 95°' },
          { q: 'ABCD is a kite. m∠A = 110°, m∠B = (4x + 15)°, and m∠D = 107°. Solve for x and find m∠C.', f: f74ex2,
            steps: ['Equation: 4x + 15 = 107. Reason: If kite, then one pair of opposite angles is ≅.',
              'Subtract 15: 4x = 92. Divide by 4: x = 23.',
              'm∠C = 360 − 110 − 107 − 107 = 36°.'],
            a: 'x = 23, m∠C = 36°' },
          { q: 'ABCD is a kite. Its diagonals meet at E. m∠AEB = (3x − 9)°. AB = 10 and BC = 18. Solve for x and find the perimeter.', f: f74ex3,
            steps: ['Equation: 3x − 9 = 90. Reason: If kite, then the diagonals are ⊥.',
              'Add 9: 3x = 99. Divide by 3: x = 33.',
              'Kite sides come in two ≅ pairs: AB = AD = 10 and CB = CD = 18.',
              'Perimeter = 10 + 10 + 18 + 18 = 56.'],
            a: 'x = 33, perimeter = 56' }
        ],
        tips: ['The ≅ angles in a kite are the “side” corners, not the top and bottom.', 'Every quadrilateral: angles add to 360°.'] },

      /* ---------------- 7.5 ---------------- */
      { id: '7.5', h: 'Trapezoids and Isosceles Trapezoids',
        goal: 'Use the base angles and legs of trapezoids and isosceles trapezoids to find angles, sides, and x.',
        f: fTz,
        b: [
          'A <b>trapezoid</b> is a quadrilateral with <b>exactly one pair of parallel sides</b>.',
          'The parallel sides are the <b>bases</b> (upper base and lower base). The other two sides are the <b>legs</b>.',
          'If trapezoid, then <b>the bases are ∥</b>.',
          { t: 'If trapezoid, then <b>the upper and lower base angles along a leg are supplementary</b>. They add to 180°, because they are consecutive interior angles between parallel lines.', f: fTzSupp },
          'An <b>isosceles trapezoid</b> is a trapezoid with <b>≅ legs</b>. It keeps the trapezoid properties and adds:',
          { t: 'If isosceles trapezoid, then <b>the legs are ≅</b>, <b>the upper base angles are ≅</b>, and <b>the lower base angles are ≅</b>.', f: fIso },
          'If isosceles trapezoid, then <b>the diagonals are ≅</b> too.',
          'The two lower base angles are NOT supplementary to each other. The 180° pair goes up and down along one leg.'
        ],
        ex: [
          { q: 'ABCD is a trapezoid with bases <span class="ov">AB</span> and <span class="ov">DC</span>. m∠A = (3x + 12)° and m∠D = (5x + 8)°. Solve for x, m∠A, and m∠D. Include a reason.', f: f75ex1,
            steps: ['∠A and ∠D are along the same leg, <span class="ov">AD</span>.',
              'Equation: (3x + 12) + (5x + 8) = 180. Reason: If trapezoid, then upper and lower base angles are supplementary.',
              'Combine: 8x + 20 = 180. Subtract 20: 8x = 160. So x = 20.',
              'm∠A = 3(20) + 12 = 72°. m∠D = 5(20) + 8 = 108°. Check: 72 + 108 = 180. ✓'],
            a: 'x = 20, m∠A = 72°, m∠D = 108°' },
          { q: 'Draw trapezoid ABCD with <span class="ov">AB</span> ∥ <span class="ov">DC</span>. m∠A = 65° and m∠B = 50°. Find m∠C and m∠D.', f: f75ex2,
            steps: ['Draw it: AB on the bottom, DC on top, D above A, C above B.',
              'Along leg AD: m∠D = 180 − 65 = 115°.',
              'Along leg BC: m∠C = 180 − 50 = 130°.',
              'Check: 65 + 50 + 130 + 115 = 360. ✓'],
            a: 'm∠C = 130°, m∠D = 115°' },
          { q: 'ABCD is an isosceles trapezoid with legs <span class="ov">AD</span> and <span class="ov">BC</span>. AD = 5x − 6 and BC = 3x + 8. m∠A = 62°. Find x, AD, and the other three angles.', f: f75ex3,
            steps: ['Equation: 5x − 6 = 3x + 8. Reason: If isosceles trapezoid, then legs are ≅.',
              'Subtract 3x: 2x − 6 = 8. Add 6: 2x = 14. So x = 7, and AD = 5(7) − 6 = 29.',
              'm∠B = 62°. Reason: If isosceles trapezoid, then lower base angles are ≅.',
              'm∠D = 180 − 62 = 118° (along a leg), and m∠C = 118° (upper base angles are ≅).'],
            a: 'x = 7, AD = 29, m∠B = 62°, m∠C = 118°, m∠D = 118°' }
        ],
        tips: ['Trapezoid: walk up a leg, and the two angles add to 180°.', 'Isosceles trapezoid: it is a mirror image left to right, so the left and right sides match.'] },

      /* ---------------- 7.6 ---------------- */
      { id: '7.6', h: 'The Quadrilateral Family',
        goal: 'Decide if one quadrilateral is always, sometimes, or never another one, and pick the right property for a mixed problem.',
        b: [
          'Think of a family tree. A <b>parallelogram</b> has two children: the <b>rectangle</b> (adds right angles) and the <b>rhombus</b> (adds ≅ sides). The <b>square</b> is the child of both.',
          '<b>Kites</b> and <b>trapezoids</b> are on their own branches. They are quadrilaterals, but not parallelograms. An <b>isosceles trapezoid</b> is a special trapezoid.',
          '<b>Always</b> true means true for every shape of that kind. <b>Sometimes</b> means true for some, not others. <b>Never</b> means true for none.',
          'A square is <b>always</b> a rectangle and <b>always</b> a rhombus. A rectangle or a rhombus is only <b>sometimes</b> a square.',
          'A trapezoid is <b>never</b> a parallelogram. (In this class, a trapezoid has EXACTLY one pair of parallel sides.)',
          'A rectangle does <b>not always</b> have ⊥ diagonals. A rhombus is <b>not always</b> equiangular (all angles equal). Only a square has both.',
          'Property chart (✓ = always true): ' + TABLE
        ],
        ex: [
          { q: 'Is a square always, sometimes, or never a rhombus?',
            steps: ['A rhombus needs four ≅ sides.', 'Every square has four ≅ sides.', 'So every square is a rhombus.'],
            a: 'Always' },
          { q: 'True or false: a rectangle always has ⊥ diagonals.',
            steps: ['A rectangle’s diagonals are ≅. That is the rectangle rule.', 'Picture a long, skinny rectangle, like a phone screen. Its diagonals make an X that is not a plus sign.', 'They are only ⊥ when the rectangle is a square.'],
            a: 'False. It is only sometimes true (when the rectangle is a square).' },
          { q: 'ABCD is a square. AC = 5x − 8 and BD = 3x + 6. Solve for x and find AC. Include a reason.', f: f76ex3,
            steps: ['A square is a rectangle, so its diagonals are ≅.',
              'Equation: 5x − 8 = 3x + 6. Reason: If square, then diagonals are ≅.',
              'Subtract 3x: 2x − 8 = 6. Add 8: 2x = 14. So x = 7.',
              'AC = 5(7) − 8 = 27. Check: 3(7) + 6 = 27. ✓'],
            a: 'x = 7, AC = 27' }
        ],
        tips: ['To test “always,” try to draw one that breaks the rule. If you can, it is not always true.', 'Name the most specific shape you know in your reason: “If square, then…” is better than “If quadrilateral, then…”.'] },

      /* ---------------- 7.7 ---------------- */
      { id: '7.7', h: 'Proving a Quadrilateral Is a Parallelogram',
        goal: 'Pick the test that proves a quadrilateral is a parallelogram, find x and y so it must be one, and give the if-then reason.',
        f: f77diag,
        b: [
          'In 7.1 you KNEW the shape was a parallelogram: “If parallelogram, then ___.” Now you go the other way. You use the marks to <b>prove</b> it is a parallelogram. These reasons are <b>converses</b>, so “parallelogram” moves to the END: “If ___, then parallelogram.”',
          { t: '<b>The definition:</b> If both pairs of opposite sides are ∥, then parallelogram.', f: f77def },
          { t: 'If <b>both pairs of opposite sides are ≅</b>, then parallelogram.', f: f77sides },
          { t: 'If <b>both pairs of opposite angles are ≅</b>, then parallelogram.', f: f77angs },
          { t: 'If <b>the diagonals bisect each other</b>, then parallelogram. Each diagonal is cut into two ≅ pieces.', f: f77diag },
          { t: 'If <b>one pair of opposite sides is both ≅ and ∥</b>, then parallelogram. The SAME pair needs both marks.', f: f77one },
          { t: '<b>Not enough:</b> two pairs of ≅ sides that are <b>consecutive</b> (next to each other). That shape can be a kite.', f: f77kite },
          { t: '<b>Not enough:</b> one pair of sides ∥ and the OTHER pair ≅. That shape can be an isosceles trapezoid.', f: f77iso }
        ],
        ex: [
          { q: 'Which test proves PQRS is a parallelogram? Write the reason.', f: f77ex1,
            steps: ['Read the marks. ∠P and ∠R have one arc each, so ∠P ≅ ∠R. ∠Q and ∠S have two arcs each, so ∠Q ≅ ∠S.',
              '∠P and ∠R are across from each other. So are ∠Q and ∠S. Both pairs of OPPOSITE angles are ≅.',
              'No sides are marked, so the side tests do not apply.',
              'Reason: If both pairs of opposite angles are ≅, then parallelogram.'],
            a: 'Both pairs of opposite angles are ≅, so PQRS is a parallelogram.' },
          { q: 'The diagonals of ABCD meet at E. AE = 2x + 3, EC = x + 8, BE = 3y − 1, and ED = y + 7. Find x and y so that ABCD must be a parallelogram.', f: f77ex2,
            steps: ['Use the diagonal test: If the diagonals bisect each other, then parallelogram. So we need AE = EC and BE = ED.',
              'AE = EC: 2x + 3 = x + 8. Subtract x: x + 3 = 8. So x = 5.',
              'BE = ED: 3y − 1 = y + 7. Subtract y: 2y − 1 = 7. Add 1: 2y = 8. So y = 4.',
              'Check: AE = 13 and EC = 13. BE = 11 and ED = 11. ✓'],
            a: 'x = 5, y = 4' },
          { q: 'Given: E is the midpoint of <span class="ov">AC</span> and of <span class="ov">BD</span>. Prove: ABCD is a parallelogram.', f: f77ex3,
            steps: ['1. E is the midpoint of <span class="ov">AC</span> and of <span class="ov">BD</span>. Reason: Given.',
              '2. <span class="ov">AE</span> ≅ <span class="ov">EC</span> and <span class="ov">BE</span> ≅ <span class="ov">ED</span>. Reason: If midpoint, then it divides the segment into two ≅ segments.',
              '3. <span class="ov">AC</span> and <span class="ov">BD</span> bisect each other. Reason: Definition of bisect (each one is cut into two ≅ pieces).',
              '4. ABCD is a parallelogram. Reason: If the diagonals bisect each other, then parallelogram.'],
            a: 'ABCD is a parallelogram, because its diagonals bisect each other.' }
        ],
        tips: ['Proving it IS a parallelogram? The word “parallelogram” goes at the END of your reason.', 'Find x and y so it must be a parallelogram: set the matching parts equal, just like in 7.1.', 'Check that the ≅ sides are ACROSS from each other. Next to each other = maybe a kite.'] },

      /* ---------------- 7.8 ---------------- */
      { id: '7.8', h: 'Angles of Polygons',
        goal: 'Find the interior and exterior angle sums of any polygon, find each angle of a regular polygon, and work backward to find the number of sides.',
        f: f78main,
        b: [
          'A <b>polygon</b> is a closed shape made of straight sides. Its name tells how many sides (n) it has: ' + NAMES,
          { t: 'Draw every diagonal from ONE corner. They cut the polygon into <b>n − 2 triangles</b>, and each triangle has 180°. A hexagon makes 4 triangles: 4 · 180 = 720°.', f: f78main },
          '<b>Polygon Interior Angles Theorem:</b> If a convex polygon has n sides, then its interior angles add to <b>(n − 2) · 180°</b>. (Convex means no corner points inward.)',
          'A <b>regular polygon</b> has all sides ≅ and all angles ≅. Each interior angle = (n − 2) · 180° ÷ n.',
          { t: 'An <b>exterior angle</b> is made by extending a side past a corner. At each corner, interior + exterior = 180°, because they form a linear pair.', f: f78ext },
          '<b>Polygon Exterior Angles Theorem:</b> If a polygon is convex, then its exterior angles, one at each corner, add to <b>360°</b>. That is true for EVERY convex polygon, no matter how many sides.',
          'Each exterior angle of a regular polygon = <b>360° ÷ n</b>.',
          'Work backward to find n. From one exterior angle: n = 360 ÷ exterior. From one interior angle: find the exterior first (180 − interior). From the sum: divide by 180, then add 2.'
        ],
        ex: [
          { q: 'A stop sign is a regular octagon. Find the sum of its interior angles. Then find each interior angle.', f: f78ex1,
            steps: ['An octagon has n = 8 sides.',
              'Sum = (8 − 2) · 180 = 6 · 180 = 1080°. Reason: If a convex polygon has n sides, then its interior angles add to (n − 2) · 180°.',
              'Regular means all 8 angles are ≅: 1080 ÷ 8 = 135°.',
              'Check with the exterior angle: 360 ÷ 8 = 45°, and 180 − 45 = 135°. ✓'],
            a: 'Sum = 1080°. Each interior angle = 135°.' },
          { q: 'Each interior angle of a regular polygon is 150°. How many sides does it have? Name it.',
            steps: ['Find the exterior angle first: 180 − 150 = 30°.',
              'The exterior angles add to 360°, and they are all ≅: n = 360 ÷ 30 = 12.',
              'A 12-sided polygon is a dodecagon.',
              'Check: (12 − 2) · 180 = 1800°, and 1800 ÷ 12 = 150°. ✓'],
            a: '12 sides: a dodecagon' },
          { q: 'Find x, m∠C, and m∠D in pentagon ABCDE.', f: f78ex3,
            steps: ['A pentagon has 5 sides. Sum = (5 − 2) · 180 = 540°.',
              'Equation: 110 + 95 + (2x + 10) + (3x − 5) + 120 = 540.',
              'Combine like terms: 5x + 330 = 540. Subtract 330: 5x = 210. Divide by 5: x = 42.',
              'm∠C = 2(42) + 10 = 94°. m∠D = 3(42) − 5 = 121°.',
              'Check: 110 + 95 + 94 + 121 + 120 = 540. ✓'],
            a: 'x = 42, m∠C = 94°, m∠D = 121°' }
        ],
        tips: ['Interior sum: (n − 2) · 180. Exterior sum: always 360.', 'Finding n? Go through the EXTERIOR angle: n = 360 ÷ exterior.', 'Interior + exterior at one corner = 180°.'] }
    ],

    traps: [
      ['Opposite or consecutive?', 'Opposite angles of a parallelogram are EQUAL. Consecutive angles (next to each other) ADD to 180°. Look at where the angles are before you write the equation.'],
      ['Stopping at x', 'If the question asks for a side, an angle, or the perimeter, plug x back in. The value of x is not the answer.'],
      ['Half or whole diagonal?', 'When diagonals bisect each other, AE is only HALF of AC. Double it to get the whole diagonal.'],
      ['Rectangle diagonals are not ⊥', 'A rectangle’s diagonals are ≅, not ⊥. Only a rhombus, a square, or a kite has ⊥ diagonals.'],
      ['Rhombus diagonals are not ≅', 'A rhombus’s diagonals are ⊥, but they are usually different lengths. Only rectangles, squares, and isosceles trapezoids have ≅ diagonals.'],
      ['The wrong kite angles', 'In a kite, the ≅ angles are where a short side meets a long side. The top and bottom angles are usually different.'],
      ['Kite opposite sides', 'A kite’s ≅ sides are next to each other, not across from each other. A kite is not a parallelogram.'],
      ['Trapezoid 180° pair', 'In a trapezoid, the angles along one LEG add to 180°. The two angles on the same base do not (unless you know more).'],
      ['A reason with no shape', 'Every reason starts with the shape you know: “If rhombus, then the diagonals are ⊥.” Saying only “diagonals are ⊥” is not a full reason.'],
      ['Using a property the shape does not have', 'Before you use a property, check the chart. “If parallelogram, then diagonals are ≅” is FALSE; that is a rectangle rule.'],
      ['Backward reason when proving a parallelogram', 'When you PROVE a shape is a parallelogram, “parallelogram” goes at the end: “If both pairs of opposite sides are ≅, then parallelogram.” A reason that starts “If parallelogram, then…” assumes what you are trying to prove.'],
      ['Kites and isosceles trapezoids are not proof', 'Two pairs of ≅ sides prove a parallelogram only when they are OPPOSITE pairs. Consecutive pairs can make a kite. One pair ∥ and the other pair ≅ can make an isosceles trapezoid. For the one-pair test, the SAME pair must be ≅ and ∥.'],
      ['n instead of n − 2', 'The interior angle sum is (n − 2) · 180°, not n · 180°. A pentagon has 540°, not 900°.'],
      ['Dividing 360 by an interior angle', 'To find n from one angle, divide 360 by the EXTERIOR angle. If you are given the interior angle, subtract it from 180 first.']
    ],

    cards: [
      ['Quadrilateral', 'A polygon with 4 sides. Its angles add to 360°.'],
      ['Parallelogram', 'A quadrilateral with both pairs of opposite sides parallel.', fPG],
      ['If parallelogram, then… (sides)', 'Both pairs of opposite sides are ∥, and both pairs of opposite sides are ≅.', fPGsides],
      ['If parallelogram, then… (angles)', 'Both pairs of opposite angles are ≅, and consecutive angles are supplementary (add to 180°). Example: 65° and 115°.', fPGcons],
      ['If parallelogram, then… (diagonals)', 'The diagonals bisect each other. Each one cuts the other in half: AE = EC and BE = ED.', fPGdiag],
      ['Consecutive angles', 'Angles next to each other, at the two ends of one side. In a parallelogram they add to 180°.'],
      ['Diagonal', 'A segment that joins two corners that are not next to each other.'],
      ['Rectangle', 'A parallelogram with four right angles.'],
      ['If rectangle, then…', 'All four angles are right angles (90°), and the diagonals are ≅. Plus every parallelogram property.', fRect],
      ['Rhombus', 'A parallelogram with four ≅ sides. Plural: rhombi.'],
      ['If rhombus, then…', 'All four sides are ≅, the diagonals are ⊥, and the diagonals bisect the angles. Plus every parallelogram property.', fRh],
      ['Square', 'A parallelogram with four ≅ sides and four right angles. It is a rectangle AND a rhombus.'],
      ['If square, then…', 'Every property: 4 right angles, 4 ≅ sides, ≅ diagonals, ⊥ diagonals, and diagonals that bisect the angles (making 45° angles).', fSq],
      ['Kite', 'A quadrilateral with two pairs of consecutive ≅ sides. Opposite sides are not ≅.'],
      ['If kite, then…', 'One pair of opposite angles is ≅ (where a short side meets a long side), and the diagonals are ⊥.', fKite],
      ['Quadrilateral angle sum', 'The four angles of any quadrilateral add to 360°. Example: 100°, 80°, 120°, and 60°.'],
      ['Trapezoid', 'A quadrilateral with exactly one pair of parallel sides.', fTz],
      ['Bases and legs', 'In a trapezoid, the parallel sides are the bases (upper and lower). The other two sides are the legs.'],
      ['If trapezoid, then…', 'The bases are ∥, and the upper and lower base angles along a leg are supplementary (add to 180°).', fTzSupp],
      ['Isosceles trapezoid', 'A trapezoid with ≅ legs.'],
      ['If isosceles trapezoid, then…', 'The legs are ≅, the upper base angles are ≅, the lower base angles are ≅, and the diagonals are ≅.', fIso],
      ['Always, sometimes, never', 'Always = true for every one. Sometimes = true for some. Never = true for none. Example: a square is ALWAYS a rectangle.'],
      ['Which shapes have ≅ diagonals?', 'Rectangle, square, and isosceles trapezoid.'],
      ['Which shapes have ⊥ diagonals?', 'Rhombus, square, and kite.'],
      ['Equiangular', 'All angles are equal. A rectangle is equiangular (all 90°). A rhombus is only sometimes equiangular.'],
      ['Proving a parallelogram (sides)', 'If both pairs of opposite sides are ≅, then parallelogram. Also: if both pairs of opposite sides are ∥, then parallelogram (the definition).', f77sides],
      ['Proving a parallelogram (angles)', 'If both pairs of opposite angles are ≅, then parallelogram.', f77angs],
      ['Proving a parallelogram (diagonals)', 'If the diagonals bisect each other, then parallelogram.', f77diag],
      ['Proving a parallelogram (one pair)', 'If one pair of opposite sides is both ≅ and ∥, then parallelogram. The same pair needs both marks.', f77one],
      ['NOT enough to prove a parallelogram', 'Two pairs of consecutive ≅ sides (could be a kite). One pair ∥ and the other pair ≅ (could be an isosceles trapezoid).'],
      ['Polygon names', '5 pentagon, 6 hexagon, 7 heptagon, 8 octagon, 9 nonagon, 10 decagon, 11 hendecagon, 12 dodecagon. Any other number: n-gon (a 15-gon).'],
      ['Interior angle sum', '(n − 2) · 180°. Example: a hexagon has (6 − 2) · 180 = 720°.', f78main],
      ['Each interior angle of a regular polygon', '(n − 2) · 180° ÷ n. Example: a regular octagon has 1080 ÷ 8 = 135° at each corner.'],
      ['Exterior angle sum', 'One exterior angle at each corner of a convex polygon. They always add to 360°, for any number of sides.', f78ext],
      ['Each exterior angle of a regular polygon', '360° ÷ n. Example: a regular decagon has 360 ÷ 10 = 36°.'],
      ['Regular polygon', 'A polygon with all sides ≅ and all angles ≅. Example: a stop sign (regular octagon).']
    ],

    q: [
      /* ===== 7.1 ===== */
      { t: '7.1', q: 'ABCD is a parallelogram. AB = 3x + 2 and DC = 17. Solve for x.', f: f71q1,
        c: ['x = 5', 'x = 6⅓', 'x = 17', 'x = 15'],
        w: ['Opposite sides are ≅: 3x + 2 = 17, so 3x = 15 and x = 5.',
          'That added 2 instead of subtracting it: 3x = 19. Undo + 2 by subtracting 2.',
          '17 is the length of DC, not x.',
          '15 is 3x. You still need to divide by 3.'],
        h: 'AB and DC are across from each other. What is true about opposite sides of a parallelogram?',
        sol: ['Reason: If parallelogram, then opposite sides are ≅.', 'Equation: 3x + 2 = 17.', 'Subtract 2: 3x = 15. Divide by 3: x = 5.'], lvl: 1 },
      { t: '7.1', q: 'ABCD is a parallelogram. m∠B = (6x + 12)° and m∠D = (4x + 48)°. Find m∠B.', f: f71q2,
        c: ['120°', '18°', '84°', '60°'],
        w: ['Opposite angles are ≅: 6x + 12 = 4x + 48, so x = 18 and m∠B = 6(18) + 12 = 120°.',
          '18 is x. Plug it back in to get the angle.',
          'That added the angles to 180. ∠B and ∠D are opposite, so they are EQUAL, not supplementary.',
          '60° is the supplement of 120°. That is m∠A, not m∠B.'],
        h: 'Are ∠B and ∠D across from each other or next to each other?',
        sol: ['Reason: If parallelogram, then opposite angles are ≅.', 'Equation: 6x + 12 = 4x + 48.', 'Subtract 4x: 2x + 12 = 48. Subtract 12: 2x = 36. So x = 18.', 'm∠B = 6(18) + 12 = 120°.'], lvl: 1 },
      { t: '7.1', q: 'ABCD is a parallelogram. m∠A = (2x + 10)° and m∠B = (4x + 50)°. Find m∠B.', f: f71q3,
        c: ['130°', '20°', '50°', '170°'],
        w: ['Consecutive angles add to 180°: 6x + 60 = 180, so x = 20 and m∠B = 4(20) + 50 = 130°.',
          '20 is x, not the angle.',
          '50° is m∠A. The question asks for m∠B.',
          'That used 6x = 180 and forgot to subtract the 60 first. Then x = 30 and 4(30) + 50 = 170.'],
        h: '∠A and ∠B share side AB. What do consecutive angles of a parallelogram add to?',
        sol: ['Reason: If parallelogram, then consecutive angles are supplementary.', 'Equation: (2x + 10) + (4x + 50) = 180.', '6x + 60 = 180. Subtract 60: 6x = 120. So x = 20.', 'm∠B = 4(20) + 50 = 130°. Check: m∠A = 50°, and 50 + 130 = 180. ✓'], lvl: 1 },
      { t: '7.1', q: 'Given: ABCD is a parallelogram. Conclusion: ∠A ≅ ∠C. Which reason is correct?', f: fPGangs,
        c: ['If parallelogram, then opposite angles are ≅.', 'If parallelogram, then consecutive angles are supplementary.', 'If parallelogram, then opposite sides are ≅.', 'Vertical angles are ≅.'],
        w: ['∠A and ∠C are across from each other, and the conclusion says they are ≅. This reason matches.',
          'That reason is about angles that add to 180°. The conclusion says the angles are ≅.',
          'That reason is about sides. The conclusion is about angles.',
          'Vertical angles are made by two crossing lines at one point. ∠A and ∠C are at different corners.'],
        h: 'The reason must lead to the exact conclusion: two angles that are ≅.',
        sol: ['∠A and ∠C are opposite angles of the parallelogram.', 'The property that makes opposite angles equal: If parallelogram, then opposite angles are ≅.'], lvl: 1 },
      { t: '7.1', q: 'ABCD is a parallelogram with diagonals that meet at E. BE = 9 and ED = 3y − 6. Solve for y.', f: f71q5,
        c: ['y = 5', 'y = 1', 'y = 9', 'y = 3'],
        w: ['The diagonals bisect each other, so 3y − 6 = 9. Then 3y = 15 and y = 5.',
          'That subtracted 6 instead of adding it: 3y = 3. Undo − 6 by adding 6.',
          '9 is the length of BE, not y.',
          'That divided 9 by 3 and skipped the − 6.'],
        h: 'E is the midpoint of diagonal BD. What does that tell you about BE and ED?',
        sol: ['Reason: If parallelogram, then the diagonals bisect each other.', 'Equation: 3y − 6 = 9.', 'Add 6: 3y = 15. Divide by 3: y = 5.'], lvl: 1 },
      { t: '7.1', q: 'ABCD is a parallelogram. AB = 12 and AD = 7. What is its perimeter?', f: f71q6,
        c: ['38', '19', '84', '31'],
        w: ['Opposite sides are ≅, so the sides are 12, 7, 12, and 7. 12 + 7 + 12 + 7 = 38.',
          'That added only two sides. A parallelogram has four.',
          '84 is 12 × 7. That is not perimeter.',
          'That added 12 + 12 + 7 and left out one side.'],
        h: 'Perimeter is the distance all the way around. How long are BC and DC?',
        sol: ['If parallelogram, then opposite sides are ≅: DC = 12 and BC = 7.', 'Perimeter = 12 + 7 + 12 + 7 = 38.'], lvl: 1 },
      { t: '7.1', q: 'Which statement is NOT always true for a parallelogram?',
        c: ['The diagonals are ≅.', 'Opposite sides are ≅.', 'Opposite angles are ≅.', 'The diagonals bisect each other.'],
        w: ['Equal diagonals are a RECTANGLE rule. A slanted parallelogram has one long diagonal and one short one.',
          'This is always true for a parallelogram.',
          'This is always true for a parallelogram.',
          'This is always true for a parallelogram.'],
        h: 'Picture a parallelogram that leans a lot. Are its diagonals the same length?',
        sol: ['Every parallelogram: opposite sides ≅, opposite angles ≅, consecutive angles supplementary, diagonals bisect each other.', '≅ diagonals happen only in rectangles (and squares).'], lvl: 1 },
      { t: '7.1', q: 'A parallelogram is a quadrilateral with…',
        c: ['both pairs of opposite sides parallel', 'exactly one pair of parallel sides', 'four ≅ sides', 'four right angles'],
        w: ['That is the definition of a parallelogram.',
          'Exactly one pair of parallel sides is a trapezoid.',
          'Four ≅ sides is the extra rule for a rhombus.',
          'Four right angles is the extra rule for a rectangle.'],
        h: 'The name has “parallel” in it. How many pairs?',
        sol: ['Parallelogram: both pairs of opposite sides are parallel.'], lvl: 1 },
      { t: '7.1', q: 'ABCD is a parallelogram. AB = 5y − 4, DC = 3y + 8, AD = 2x + 1, and BC = 15. Solve for x and y.', f: f71q9,
        c: ['x = 7, y = 6', 'x = 7, y = 26', 'x = 8, y = 6', 'x = 7, y = 1.5'],
        w: ['5y − 4 = 3y + 8 gives y = 6. 2x + 1 = 15 gives x = 7.',
          '26 is the length of AB (5 · 6 − 4), not y.',
          'That added 1 instead of subtracting: 2x = 16. It should be 2x = 14.',
          'That added 5y and 3y instead of subtracting: 8y = 12. Get the y terms on ONE side by subtracting 3y.'],
        h: 'Make two equations, one for each pair of opposite sides.',
        sol: ['Reason for both: If parallelogram, then opposite sides are ≅.', '5y − 4 = 3y + 8 → 2y − 4 = 8 → 2y = 12 → y = 6.', '2x + 1 = 15 → 2x = 14 → x = 7.'], lvl: 2 },
      { t: '7.1', q: 'ABCD is a parallelogram and m∠A = 58°. Find m∠B.', f: f71q10,
        c: ['122°', '58°', '32°', '302°'],
        w: ['∠A and ∠B are consecutive, so they add to 180°: 180 − 58 = 122°.',
          '58° would be ∠C, the angle OPPOSITE ∠A. ∠B is next to ∠A.',
          '32° is the complement (adds to 90°). Consecutive angles add to 180°.',
          '302° is 360 − 58. One angle of a parallelogram cannot be more than 180°.'],
        h: '∠A and ∠B share a side. Equal, or add to 180°?',
        sol: ['Reason: If parallelogram, then consecutive angles are supplementary.', 'm∠B = 180 − 58 = 122°.'], lvl: 1 },
      { t: '7.1', q: 'ABCD is a parallelogram with diagonals meeting at E. AE = 3x − 2 and EC = x + 10. Find AC.', f: f71q11,
        c: ['32', '16', '6', '64'],
        w: ['3x − 2 = x + 10 gives x = 6. AE = 16, and AC = AE + EC = 16 + 16 = 32.',
          '16 is only AE, half of the diagonal.',
          '6 is x.',
          'That doubled 32. AC is AE + EC, which is 2 × 16 = 32.'],
        h: 'Find x first. AC is made of two pieces, AE and EC.',
        sol: ['Reason: If parallelogram, then the diagonals bisect each other.', '3x − 2 = x + 10 → 2x − 2 = 10 → 2x = 12 → x = 6.', 'AE = 3(6) − 2 = 16 and EC = 6 + 10 = 16.', 'AC = 16 + 16 = 32.'], lvl: 2 },
      { t: '7.1', q: 'Draw parallelogram PQRS with m∠P = 74°. Find m∠Q, m∠R, and m∠S.', f: f71q12,
        c: ['m∠Q = 106°, m∠R = 74°, m∠S = 106°', 'm∠Q = 74°, m∠R = 106°, m∠S = 74°', 'm∠Q = 106°, m∠R = 106°, m∠S = 74°', 'm∠Q = 16°, m∠R = 74°, m∠S = 16°'],
        w: ['∠Q and ∠S are next to ∠P: 180 − 74 = 106°. ∠R is opposite ∠P: 74°.',
          'That mixed up opposite and consecutive. ∠R is across from ∠P, so ∠R = 74°.',
          '∠R is opposite ∠P, so it must equal 74°, not 106°.',
          '16° is the complement (90 − 74). Consecutive angles add to 180°, not 90°.'],
        h: 'Go around the letters in order: P, Q, R, S. Which angle is across from P?',
        sol: ['The letters go in order around the shape, so R is across from P.', 'If parallelogram, then opposite angles are ≅: m∠R = 74°.', 'If parallelogram, then consecutive angles are supplementary: m∠Q = m∠S = 180 − 74 = 106°.', 'Check: 74 + 106 + 74 + 106 = 360. ✓'], lvl: 2 },
      { t: '7.1', q: 'In parallelogram ABCD, a student writes m∠A + m∠D = 180°. Which reason should she write?',
        c: ['If parallelogram, then consecutive angles are supplementary.', 'If parallelogram, then opposite angles are ≅.', 'If two angles form a linear pair, then they are supplementary.', 'If parallelogram, then the diagonals bisect each other.'],
        w: ['∠A and ∠D share side AD, so they are consecutive. They add to 180°.',
          '∠A and ∠D are not opposite, and the equation shows a sum, not two equal angles.',
          'A linear pair shares a vertex and makes a straight line. ∠A and ∠D are at different corners.',
          'That reason is about diagonals, not angles.'],
        h: 'Are ∠A and ∠D next to each other? What does the equation say about them?',
        sol: ['∠A and ∠D are at the two ends of side AD: consecutive angles.', 'The reason: If parallelogram, then consecutive angles are supplementary.'], lvl: 2 },
      { t: '7.1', q: 'A floor tile is shaped like a parallelogram. One angle is 135°. What are the other three angles?', f: f71q14,
        c: ['45°, 135°, and 45°', '135°, 135°, and 135°', '45°, 45°, and 45°', '55°, 135°, and 55°'],
        w: ['The opposite angle is 135°. The two angles next to it are 180 − 135 = 45°. Check: 45 + 135 + 45 + 135 = 360.',
          'Four 135° angles add to 540°, but a quadrilateral’s angles add to 360°.',
          'Only consecutive angles are 45°. The opposite angle matches the 135°.',
          '55° is a subtraction slip: 180 − 135 = 45.'],
        h: 'One angle is opposite the 135°. Two angles are next to it.',
        sol: ['Opposite angles are ≅: one more angle is 135°.', 'Consecutive angles are supplementary: 180 − 135 = 45°.', 'The angles are 135°, 45°, 135°, 45°.'], lvl: 1 },
      { t: '7.1', q: 'ABCD is a parallelogram with diagonals meeting at E. Which reason proves <span class="ov">AE</span> ≅ <span class="ov">EC</span>?', f: f71q15,
        c: ['If parallelogram, then the diagonals bisect each other.', 'If parallelogram, then opposite sides are ≅.', 'If parallelogram, then the diagonals are ≅.', 'Reflexive Property'],
        w: ['Bisect means cut into two ≅ pieces. So AE ≅ EC.',
          'AE and EC are pieces of a diagonal, not sides of the parallelogram.',
          'This is false for parallelograms. It is a rectangle rule, and it is about two whole diagonals anyway.',
          'The Reflexive Property says a segment is ≅ to itself. AE and EC are two different segments.'],
        h: 'AE and EC are the two halves of diagonal AC.',
        sol: ['AE and EC are the two pieces of diagonal AC.', 'If parallelogram, then the diagonals bisect each other, so the pieces are ≅.'], lvl: 2 },

      /* ===== 7.2 ===== */
      { t: '7.2', q: 'ABCD is a rectangle. m∠ABC = (5x − 15)°. Solve for x.', f: f72q1,
        c: ['x = 21', 'x = 15', 'x = 39', 'x = 18'],
        w: ['5x − 15 = 90, so 5x = 105 and x = 21.',
          'That subtracted 15 instead of adding it: 5x = 75. Undo − 15 by adding 15.',
          'That set the angle equal to 180. Each angle of a rectangle is 90°.',
          'That divided 90 by 5 and ignored the − 15.'],
        h: 'Every angle of a rectangle has the same measure. What is it?',
        sol: ['Reason: If rectangle, then all angles are right angles.', 'Equation: 5x − 15 = 90.', 'Add 15: 5x = 105. Divide by 5: x = 21.'], lvl: 1 },
      { t: '7.2', q: 'ABCD is a rectangle. AC = 4x − 3 and BD = 2x + 11. Find AC.', f: f72q2,
        c: ['25', '7', '50', '13'],
        w: ['4x − 3 = 2x + 11 gives x = 7. AC = 4(7) − 3 = 25.',
          '7 is x. Plug it back in.',
          '50 is twice AC. AC is the whole diagonal already.',
          'That subtracted 3 from 11: 2x = 8, x = 4. Undo − 3 by adding 3, so 2x = 14.'],
        h: 'AC and BD are the diagonals. What is true about a rectangle’s diagonals?',
        sol: ['Reason: If rectangle, then diagonals are ≅.', '4x − 3 = 2x + 11 → 2x − 3 = 11 → 2x = 14 → x = 7.', 'AC = 4(7) − 3 = 25. Check: BD = 2(7) + 11 = 25. ✓'], lvl: 1 },
      { t: '7.2', q: 'Given: JKLM is a rectangle. Conclusion: <span class="ov">JL</span> ≅ <span class="ov">KM</span>. Which reason is correct?',
        c: ['If rectangle, then diagonals are ≅.', 'If parallelogram, then opposite sides are ≅.', 'If rectangle, then all angles are right angles.', 'If parallelogram, then the diagonals bisect each other.'],
        w: ['JL and KM join opposite corners, so they are the diagonals. A rectangle’s diagonals are ≅.',
          'JL and KM are not sides. J and L are opposite corners.',
          'That reason is about angles. The conclusion is about two segments.',
          'Bisecting each other means each diagonal is cut in half. It does not say the two diagonals are equal.'],
        h: 'In JKLM, J and L are opposite corners. What kind of segment is JL?',
        sol: ['JL and KM are the diagonals of JKLM.', 'The reason: If rectangle, then diagonals are ≅.'], lvl: 1 },
      { t: '7.2', q: 'Which property does every rectangle have that NOT every parallelogram has?',
        c: ['Congruent diagonals', 'Congruent opposite sides', 'Diagonals that bisect each other', 'Perpendicular diagonals'],
        w: ['Rectangles add right angles and ≅ diagonals to the parallelogram list.',
          'Every parallelogram already has ≅ opposite sides.',
          'Every parallelogram already has diagonals that bisect each other.',
          'Rectangles do not always have ⊥ diagonals. That is a rhombus property.'],
        h: 'Which item is on the rectangle list but not the parallelogram list?',
        sol: ['Parallelogram list: opposite sides ∥ and ≅, opposite angles ≅, consecutive angles supplementary, diagonals bisect each other.', 'Rectangle adds: 4 right angles and ≅ diagonals.'], lvl: 1 },
      { t: '7.2', q: 'ABCD is a rectangle with diagonals meeting at E. AE = 9. Find BD.', f: f72q5,
        c: ['18', '9', '4.5', '36'],
        w: ['AE is half of AC, so AC = 18. The diagonals are ≅, so BD = 18.',
          '9 is half of a diagonal. BD is a whole diagonal.',
          'That halved 9. AE is already the half.',
          'That doubled twice. AC = 2 × 9 = 18, and BD = AC.'],
        h: 'AE is part of AC. How long is all of AC? How does BD compare to AC?',
        sol: ['If parallelogram, then the diagonals bisect each other: AC = 2 × 9 = 18.', 'If rectangle, then diagonals are ≅: BD = AC = 18.'], lvl: 1 },
      { t: '7.2', q: 'ABCD is a rectangle with diagonal <span class="ov">AC</span>. m∠BAC = 32°. Find m∠CAD.', f: f72q6,
        c: ['58°', '32°', '148°', '122°'],
        w: ['∠DAB is a right angle, so m∠CAD = 90 − 32 = 58°.',
          'A diagonal of a rectangle does NOT bisect the angle (that is a rhombus rule).',
          '148° is 180 − 32. The two parts of ∠A add to 90°, not 180°.',
          '122° is 90 + 32. Subtract to find the other part.'],
        h: '∠BAC and ∠CAD together make the corner ∠A.',
        sol: ['If rectangle, then all angles are right angles: m∠DAB = 90°.', 'm∠BAC + m∠CAD = 90 (Angle Addition).', 'm∠CAD = 90 − 32 = 58°.'], lvl: 1 },
      { t: '7.2', q: 'ABCD is a rectangle. AB = 3x − 1, DC = 2x + 5, and AD = 8. Find the perimeter.', f: f72q7,
        c: ['50', '25', '136', '6'],
        w: ['3x − 1 = 2x + 5 gives x = 6, so AB = 17. Perimeter = 17 + 8 + 17 + 8 = 50.',
          '25 is only 17 + 8, half the way around.',
          '136 is 17 × 8. That is the area, not the perimeter.',
          '6 is x, not the perimeter.'],
        h: 'Use opposite sides to find x. Then find AB and add all four sides.',
        sol: ['Reason: If parallelogram, then opposite sides are ≅ (a rectangle is a parallelogram).', '3x − 1 = 2x + 5 → x − 1 = 5 → x = 6.', 'AB = 3(6) − 1 = 17. BC = AD = 8.', 'Perimeter = 17 + 8 + 17 + 8 = 50.'], lvl: 2 },
      { t: '7.2', q: 'ABCD is a rectangle with diagonals meeting at E. AE = 3x + 1 and DE = 5x − 9. Find AC.', f: f72q8,
        c: ['32', '16', '5', '64'],
        w: ['All four half-diagonals are equal: 3x + 1 = 5x − 9, so x = 5. AE = 16, and AC = 32.',
          '16 is AE, only half of AC.',
          '5 is x.',
          'That doubled AC. AC = 2 × AE = 2 × 16 = 32.'],
        h: 'AE and DE are on different diagonals. Why are they still equal in a rectangle?',
        sol: ['Reason: If rectangle, then diagonals are ≅, and they bisect each other. So AE = DE.', '3x + 1 = 5x − 9 → 1 = 2x − 9 → 10 = 2x → x = 5.', 'AE = 3(5) + 1 = 16.', 'AC = 2 × 16 = 32.'], lvl: 2 },
      { t: '7.2', q: 'Rectangle WXYZ has diagonals that meet at P. WY = 26. Find XP.', f: f72q9,
        c: ['13', '26', '52', '6.5'],
        w: ['XZ = WY = 26 (diagonals ≅), and P cuts XZ in half: XP = 13.',
          '26 is a whole diagonal. XP is half of one.',
          '52 doubles the diagonal. XP is smaller than WY.',
          '6.5 is a quarter of 26. Cut the diagonal in half only once.'],
        h: 'XP is half of which diagonal? How long is that diagonal?',
        sol: ['If rectangle, then diagonals are ≅: XZ = 26.', 'If parallelogram, then diagonals bisect each other: XP = 26 ÷ 2 = 13.'], lvl: 1 },
      { t: '7.2', q: 'ABCD is a rectangle with diagonal <span class="ov">AC</span>. m∠DAC = (4x + 2)° and m∠CAB = (2x + 4)°. Find m∠DAC.', f: f72q10,
        c: ['58°', '14°', '32°', '6°'],
        w: ['The two parts make a 90° corner: 6x + 6 = 90, so x = 14 and m∠DAC = 4(14) + 2 = 58°.',
          '14 is x.',
          '32° is m∠CAB, the other part.',
          'That set the two parts equal (x = 1). A rectangle’s diagonal does not bisect the corner.'],
        h: 'The two angles together make ∠DAB. What is m∠DAB in a rectangle?',
        sol: ['If rectangle, then all angles are right angles: m∠DAB = 90°.', '(4x + 2) + (2x + 4) = 90 → 6x + 6 = 90 → 6x = 84 → x = 14.', 'm∠DAC = 4(14) + 2 = 58°. Check: m∠CAB = 32°, and 58 + 32 = 90. ✓'], lvl: 2 },
      { t: '7.2', q: 'True or false: every rectangle is a parallelogram.',
        c: ['True. A rectangle has both pairs of opposite sides parallel.', 'False. A rectangle has right angles, so it cannot be a parallelogram.', 'False. Only squares are parallelograms.', 'True, but only when all four sides are ≅.'],
        w: ['A rectangle is a parallelogram with four right angles, so it is always a parallelogram.',
          'Right angles do not stop the sides from being parallel. A rectangle’s opposite sides are parallel.',
          'Every rectangle, rhombus, and square is a parallelogram.',
          'Four ≅ sides would make it a square. Every rectangle is a parallelogram, long ones too.'],
        h: 'Are a rectangle’s opposite sides parallel?',
        sol: ['A parallelogram needs both pairs of opposite sides parallel.', 'Every rectangle has that. So the statement is true.'], lvl: 1 },
      { t: '7.2', q: 'True or false: a rectangle always has ⊥ diagonals.',
        c: ['False. The diagonals are ≅, but they are only ⊥ when the rectangle is a square.', 'True. All four angles are 90°, so the diagonals meet at 90° too.', 'True. The diagonals bisect each other.', 'False. A rectangle’s diagonals never meet.'],
        w: ['A long, thin rectangle has diagonals that cross like a flat X, not a plus sign.',
          'The 90° angles are at the corners. That says nothing about where the diagonals cross.',
          'Bisecting each other means cutting in half. It does not mean meeting at 90°.',
          'The diagonals always cross at the middle of the rectangle.'],
        h: 'Picture a long, skinny rectangle, like a phone screen, and draw its diagonals.',
        sol: ['If rectangle, then diagonals are ≅. Nothing says they are ⊥.', 'In a long rectangle the diagonals cross at angles that are not 90°.', 'Only a square (a rectangle that is also a rhombus) has ⊥ diagonals.'], lvl: 2 },
      { t: '7.2', q: 'A carpenter builds a door frame with opposite sides ≅. She measures both diagonals: one is 84 inches and the other is 85 inches. What can she conclude?',
        c: ['It is not a rectangle, because a rectangle’s diagonals are ≅.', 'It is a rectangle, because its diagonals bisect each other.', 'It is a rectangle, because its opposite sides are ≅.', 'It is a rhombus, because its diagonals are different lengths.'],
        w: ['If it were a rectangle, the diagonals would be ≅. They are not, so the corners are not quite square.',
          'Every parallelogram has diagonals that bisect each other. That is not enough for a rectangle.',
          'Every parallelogram has ≅ opposite sides. That is not enough for a rectangle.',
          'Nothing says the four sides are ≅. Different diagonals do not make a rhombus.'],
        h: 'If it were a rectangle, what would be true about its diagonals?',
        sol: ['If rectangle, then diagonals are ≅.', '84 ≠ 85, so the diagonals are not ≅.', 'So the frame is not a rectangle. She should adjust it until both diagonals match.'], lvl: 2 },

      /* ===== 7.3 ===== */
      { t: '7.3', q: 'ABCD is a rhombus. AB = 2x + 9 and AD = 5x − 3. Find the perimeter.', f: f73q1,
        c: ['68', '17', '4', '34'],
        w: ['2x + 9 = 5x − 3 gives x = 4. Each side is 17, so the perimeter is 4 × 17 = 68.',
          '17 is one side. Perimeter is all four sides.',
          '4 is x.',
          '34 is only two sides.'],
        h: 'All four sides of a rhombus are ≅. Find x, then one side, then all four.',
        sol: ['Reason: If rhombus, then all four sides are ≅.', '2x + 9 = 5x − 3 → 9 = 3x − 3 → 12 = 3x → x = 4.', 'AB = 2(4) + 9 = 17.', 'Perimeter = 4 × 17 = 68.'], lvl: 2 },
      { t: '7.3', q: 'ABCD is a rhombus with diagonals meeting at E. m∠BEC = (6x − 12)°. Solve for x.', f: f73q2,
        c: ['x = 17', 'x = 13', 'x = 32', 'x = 15'],
        w: ['The diagonals are ⊥: 6x − 12 = 90, so 6x = 102 and x = 17.',
          'That subtracted 12 instead of adding it: 6x = 78.',
          'That set the angle equal to 180. Perpendicular means 90°.',
          'That divided 90 by 6 and ignored the − 12.'],
        h: 'How do the diagonals of a rhombus meet?',
        sol: ['Reason: If rhombus, then the diagonals are ⊥.', 'Equation: 6x − 12 = 90.', 'Add 12: 6x = 102. Divide by 6: x = 17.'], lvl: 1 },
      { t: '7.3', q: 'Given: ABCD is a rhombus. Conclusion: <span class="ov">AC</span> ⊥ <span class="ov">BD</span>. Which reason is correct?', f: fRh,
        c: ['If rhombus, then the diagonals are ⊥.', 'If rectangle, then the diagonals are ≅.', 'If parallelogram, then the diagonals bisect each other.', 'If rhombus, then all four sides are ≅.'],
        w: ['The conclusion says the diagonals are ⊥. This reason says exactly that.',
          'ABCD is a rhombus, not a rectangle, and ≅ is not ⊥.',
          'True for a rhombus, but it says the diagonals are cut in half, not that they meet at 90°.',
          'True for a rhombus, but it is about sides. The conclusion is about diagonals.'],
        h: 'Find the reason whose “then” part matches the conclusion word for word.',
        sol: ['AC and BD are the diagonals.', 'The reason: If rhombus, then the diagonals are ⊥.'], lvl: 1 },
      { t: '7.3', q: 'ABCD is a rhombus with diagonal <span class="ov">AC</span>. m∠DAB = 64°. Find m∠DAC.', f: f73q4,
        c: ['32°', '64°', '116°', '58°'],
        w: ['The diagonal bisects ∠DAB: 64 ÷ 2 = 32°.',
          '64° is the whole angle. AC cuts it in half.',
          '116° is the supplement of 64°. That is m∠B, a different corner.',
          '58° is 90 − 32. That would be m∠ADB in the right triangle, not ∠DAC.'],
        h: 'What does a rhombus diagonal do to the corner angle it goes through?',
        sol: ['Reason: If rhombus, then the diagonals bisect the angles.', 'm∠DAC = 64 ÷ 2 = 32°.'], lvl: 1 },
      { t: '7.3', q: 'ABCD is a square with diagonals meeting at E. Find m∠ABE.', f: f73q5,
        c: ['45°', '90°', '60°', '135°'],
        w: ['A square’s diagonal bisects its 90° corner: 90 ÷ 2 = 45°.',
          '90° is the whole corner ∠ABC, or the angle at E. ∠ABE is half the corner.',
          '60° is the angle in an equilateral triangle. A square’s corner is 90°, cut in half.',
          '135° is bigger than the whole 90° corner.'],
        h: 'A square is a rhombus, so its diagonals bisect the angles. How big is each corner?',
        sol: ['If square, then all angles are right angles: m∠ABC = 90°.', 'If square (a rhombus), then the diagonals bisect the angles.', 'm∠ABE = 90 ÷ 2 = 45°.'], lvl: 1 },
      { t: '7.3', q: 'PQRS is a square. PQ = 4y − 6 and QR = 2y + 10. Find PQ.', f: f73q6,
        c: ['26', '8', '104', '52'],
        w: ['4y − 6 = 2y + 10 gives y = 8. PQ = 4(8) − 6 = 26.',
          '8 is y.',
          '104 is the perimeter (4 × 26).',
          '52 is two sides.'],
        h: 'All four sides of a square are ≅. Solve for y, then plug it in.',
        sol: ['Reason: If square, then all four sides are ≅.', '4y − 6 = 2y + 10 → 2y − 6 = 10 → 2y = 16 → y = 8.', 'PQ = 4(8) − 6 = 26.'], lvl: 1 },
      { t: '7.3', q: 'ABCD is a square. AC = 7x − 5 and BD = 4x + 13. Find AC.', f: f73q7,
        c: ['37', '6', '18.5', '74'],
        w: ['7x − 5 = 4x + 13 gives x = 6. AC = 7(6) − 5 = 37.',
          '6 is x.',
          '18.5 is half of AC. AC is the whole diagonal.',
          '74 doubles AC.'],
        h: 'A square is a rectangle. What is true about a rectangle’s diagonals?',
        sol: ['Reason: If square, then the diagonals are ≅ (a square is a rectangle).', '7x − 5 = 4x + 13 → 3x − 5 = 13 → 3x = 18 → x = 6.', 'AC = 7(6) − 5 = 37. Check: 4(6) + 13 = 37. ✓'], lvl: 2 },
      { t: '7.3', q: 'Which statement is true for EVERY rhombus?',
        c: ['The diagonals are ⊥.', 'The diagonals are ≅.', 'All four angles are 90°.', 'Exactly one pair of opposite sides is parallel.'],
        w: ['If rhombus, then the diagonals are ⊥.',
          'Only rectangles and squares always have ≅ diagonals. A flat rhombus has one long and one short diagonal.',
          'Only a rhombus that is a square has 90° angles.',
          'A rhombus is a parallelogram, so BOTH pairs of opposite sides are parallel.'],
        h: 'Picture a diamond shape. How do its diagonals cross?',
        sol: ['Rhombus list: every parallelogram property, plus 4 ≅ sides, ⊥ diagonals, and diagonals that bisect the angles.', 'Only “the diagonals are ⊥” is on the list.'], lvl: 1 },
      { t: '7.3', q: 'ABCD is a rhombus with diagonals meeting at E. m∠ABC = 100°. Find m∠BAE.', f: f73q9,
        c: ['40°', '50°', '80°', '90°'],
        w: ['m∠DAB = 180 − 100 = 80°, and the diagonal cuts it in half: 40°.',
          '50° is half of ∠ABC. ∠BAE is at corner A, not corner B.',
          '80° is all of ∠DAB. The diagonal AC cuts it in half.',
          '90° is the angle at E, where the diagonals meet.'],
        h: 'First find m∠DAB. Then use the diagonal.',
        sol: ['If parallelogram, then consecutive angles are supplementary: m∠DAB = 180 − 100 = 80°.', 'If rhombus, then the diagonals bisect the angles: m∠BAE = 80 ÷ 2 = 40°.', 'Check in △ABE: 40 + 50 + 90 = 180. ✓'], lvl: 2 },
      { t: '7.3', q: 'ABCD is a rhombus with diagonals meeting at E. m∠BAE = 28°. Find m∠ABE.', f: f73q10,
        c: ['62°', '28°', '152°', '56°'],
        w: ['The diagonals are ⊥, so △ABE has a 90° angle at E. 180 − 90 − 28 = 62°.',
          '∠ABE is not ≅ to ∠BAE. They are at different corners.',
          '152° is 180 − 28. That forgot the 90° angle at E.',
          '56° is 2 × 28. That is m∠DAB, the whole corner at A.'],
        h: 'Look at △ABE. What is the angle at E?',
        sol: ['If rhombus, then the diagonals are ⊥: m∠AEB = 90°.', 'Triangle Sum: 28 + 90 + m∠ABE = 180.', 'm∠ABE = 180 − 118 = 62°.'], lvl: 2 },
      { t: '7.3', q: 'Given: ABCD is a rhombus. Conclusion: ∠DAC ≅ ∠BAC. Which reason is correct?', f: fRhBis,
        c: ['If rhombus, then the diagonals bisect the angles.', 'If rhombus, then the diagonals are ⊥.', 'If parallelogram, then opposite angles are ≅.', 'Vertical angles are ≅.'],
        w: ['Diagonal AC splits ∠DAB into ∠DAC and ∠BAC. Bisect means the two parts are ≅.',
          'That is true, but it says the diagonals meet at 90°. The conclusion is about the two halves of ∠A.',
          'Opposite angles are at opposite corners. ∠DAC and ∠BAC are both at corner A.',
          'Vertical angles are made by two crossing lines. These two angles are side by side.'],
        h: 'Both angles are at corner A. What splits that corner?',
        sol: ['∠DAC and ∠BAC are the two halves of ∠DAB.', 'The reason: If rhombus, then the diagonals bisect the angles.'], lvl: 2 },
      { t: '7.3', q: 'What does every square have that a rhombus might NOT have?',
        c: ['Four right angles', 'Four ≅ sides', 'Diagonals that are ⊥', 'Opposite sides that are parallel'],
        w: ['A rhombus can lean, so its angles are not always 90°. A square’s are.',
          'Every rhombus already has four ≅ sides.',
          'Every rhombus already has ⊥ diagonals.',
          'Every rhombus is a parallelogram, so its opposite sides are parallel.'],
        h: 'Push the top of a square sideways so it leans. It is still a rhombus. What changed?',
        sol: ['A square = rhombus + right angles.', 'So the extra thing a square has is four right angles (and with them, ≅ diagonals).'], lvl: 1 },

      /* ===== 7.4 ===== */
      { t: '7.4', q: 'ABCD is a kite. m∠A = 130° and m∠C = 60°. Find m∠B.', f: f74q1,
        c: ['85°', '170°', '130°', '60°'],
        w: ['360 − 130 − 60 = 170. ∠B and ∠D are ≅, so each is 170 ÷ 2 = 85°.',
          '170° is ∠B and ∠D together. Split it in half.',
          '∠B is not ≅ to ∠A. The ≅ pair is ∠B and ∠D.',
          '∠B is not ≅ to ∠C. The ≅ pair is ∠B and ∠D.'],
        h: 'The angles add to 360°. Which two angles of this kite are ≅?',
        sol: ['Quadrilateral angle sum: 360 − 130 − 60 = 170.', 'Reason: If kite, then one pair of opposite angles is ≅ (∠B ≅ ∠D).', 'm∠B = 170 ÷ 2 = 85°.'], lvl: 1 },
      { t: '7.4', q: 'ABCD is a kite. m∠B = (5x − 20)° and m∠D = (3x + 16)°. Find m∠B.', f: f74q2,
        c: ['70°', '18°', '95°', '110°'],
        w: ['∠B ≅ ∠D: 5x − 20 = 3x + 16, so x = 18 and m∠B = 5(18) − 20 = 70°.',
          '18 is x.',
          'That added the angles to 180 (x = 23). ∠B and ∠D are ≅, not supplementary.',
          '110° is 180 − 70. ∠B is 70°.'],
        h: 'Are ∠B and ∠D the ≅ pair in this kite?',
        sol: ['Reason: If kite, then one pair of opposite angles is ≅.', '5x − 20 = 3x + 16 → 2x − 20 = 16 → 2x = 36 → x = 18.', 'm∠B = 5(18) − 20 = 70°.'], lvl: 1 },
      { t: '7.4', q: 'ABCD is a kite with diagonals meeting at E. m∠BEC = (6x + 18)°. Solve for x.', f: f74q3,
        c: ['x = 12', 'x = 18', 'x = 27', 'x = 15'],
        w: ['The diagonals are ⊥: 6x + 18 = 90, so 6x = 72 and x = 12.',
          'That added 18 instead of subtracting: 6x = 108.',
          'That set the angle equal to 180: 6x = 162.',
          'That divided 90 by 6 and ignored the + 18.'],
        h: 'How do the diagonals of a kite meet?',
        sol: ['Reason: If kite, then the diagonals are ⊥.', 'Equation: 6x + 18 = 90.', 'Subtract 18: 6x = 72. Divide by 6: x = 12.'], lvl: 1 },
      { t: '7.4', q: 'Given: ABCD is a kite. Conclusion: <span class="ov">AC</span> ⊥ <span class="ov">BD</span>. Which reason is correct?', f: fKiteD,
        c: ['If kite, then the diagonals are ⊥.', 'If parallelogram, then the diagonals bisect each other.', 'If kite, then one pair of opposite angles is ≅.', 'If rectangle, then the diagonals are ≅.'],
        w: ['AC and BD are the kite’s diagonals, and kite diagonals are ⊥.',
          'A kite is not a parallelogram, and bisecting is not the same as ⊥.',
          'True for a kite, but it is about angles, not diagonals.',
          'ABCD is a kite, not a rectangle.'],
        h: 'Match the “then” part to the conclusion.',
        sol: ['AC and BD are the diagonals of the kite.', 'The reason: If kite, then the diagonals are ⊥.'], lvl: 1 },
      { t: '7.4', q: 'ABCD is a kite. AB = 9 and BC = 15. What is its perimeter?', f: f74q5,
        c: ['48', '24', '135', '33'],
        w: ['AD = AB = 9 and CD = CB = 15. 9 + 9 + 15 + 15 = 48.',
          '24 is only two sides.',
          '135 is 9 × 15. Perimeter adds sides.',
          'That added 9 + 9 + 15 and missed one 15.'],
        h: 'A kite has two pairs of ≅ sides. Which side matches AB? Which matches BC?',
        sol: ['If kite, then two pairs of consecutive sides are ≅: AD = 9 and CD = 15.', 'Perimeter = 9 + 9 + 15 + 15 = 48.'], lvl: 1 },
      { t: '7.4', q: 'In kite ABCD, <span class="ov">AB</span> ≅ <span class="ov">AD</span> and <span class="ov">CB</span> ≅ <span class="ov">CD</span>. Which angles are ≅?', f: f74q6,
        c: ['∠B and ∠D', '∠A and ∠C', '∠A and ∠B', 'All four angles'],
        w: ['∠B and ∠D are where a short side meets a long side. That is the ≅ pair.',
          '∠A is between the two short sides and ∠C is between the two long sides. They are usually different.',
          '∠A and ∠B are consecutive. Nothing makes them equal.',
          'Only one pair of a kite’s angles must be ≅.'],
        h: 'Find the two corners where a one-tick side meets a two-tick side.',
        sol: ['At B, side AB (one tick) meets side CB (two ticks).', 'At D, side AD (one tick) meets side CD (two ticks).', 'If kite, then one pair of opposite angles is ≅: ∠B ≅ ∠D.'], lvl: 1 },
      { t: '7.4', q: 'Which statement is NOT true for every kite?',
        c: ['Opposite sides are ≅.', 'The diagonals are ⊥.', 'Two pairs of consecutive sides are ≅.', 'One pair of opposite angles is ≅.'],
        w: ['A kite’s ≅ sides are next to each other, not across. Opposite sides are usually different.',
          'This is a kite property.',
          'This is the definition of a kite.',
          'This is a kite property.'],
        h: 'Where are a kite’s ≅ sides: next to each other or across from each other?',
        sol: ['Kite: two pairs of consecutive ≅ sides, one pair of ≅ opposite angles, ⊥ diagonals.', 'Opposite sides ≅ is a parallelogram rule, not a kite rule.'], lvl: 1 },
      { t: '7.4', q: 'ABCD is a kite with diagonals meeting at E. m∠ABE = 52°. Find m∠BAE.', f: f74q8,
        c: ['38°', '52°', '128°', '76°'],
        w: ['The diagonals are ⊥, so △ABE has a 90° angle at E. 180 − 90 − 52 = 38°.',
          '∠BAE is not ≅ to ∠ABE. Use the triangle sum.',
          '128° is 180 − 52. That forgot the 90° angle at E.',
          '76° is 2 × 38. That is the whole angle ∠DAB.'],
        h: 'Look at △ABE. What is m∠AEB?',
        sol: ['If kite, then the diagonals are ⊥: m∠AEB = 90°.', 'Triangle Sum: m∠BAE = 180 − 90 − 52 = 38°.'], lvl: 2 },
      { t: '7.4', q: 'ABCD is a kite. m∠A = (2x + 10)°, m∠B = m∠D = 110°, and m∠C = 50°. Solve for x.', f: f74q9,
        c: ['x = 40', 'x = 45', 'x = 90', 'x = 85'],
        w: ['The angles add to 360°: 2x + 10 + 110 + 110 + 50 = 360, so 2x + 280 = 360 and x = 40.',
          'That left out the + 10: 2x = 90. Combine ALL the numbers: 10 + 110 + 110 + 50 = 280.',
          '90° is m∠A. The question asks for x.',
          'That set 2x + 10 = 180. The angles of a quadrilateral add to 360°.'],
        h: 'The four angles of a quadrilateral add to what?',
        sol: ['Quadrilateral angle sum: (2x + 10) + 110 + 110 + 50 = 360.', '2x + 280 = 360. Subtract 280: 2x = 80. So x = 40.', 'Check: m∠A = 90°, and 90 + 110 + 110 + 50 = 360. ✓'], lvl: 2 },
      { t: '7.4', q: 'ABCD is a kite with ∠B ≅ ∠D. m∠A = 110° and m∠B = 105°. Find m∠C.', f: f74q10,
        c: ['40°', '145°', '105°', '75°'],
        w: ['m∠D = 105° too. 360 − 110 − 105 − 105 = 40°.',
          'That forgot ∠D: 360 − 110 − 105 = 145. ∠D is also 105°.',
          '∠C is not part of the ≅ pair. ∠D matches ∠B.',
          '75° is 180 − 105. Kite angles use 360°, not 180°.'],
        h: 'First fill in m∠D. Then use 360°.',
        sol: ['If kite, then one pair of opposite angles is ≅: m∠D = 105°.', 'Quadrilateral angle sum: m∠C = 360 − 110 − 105 − 105 = 40°.'], lvl: 2 },
      { t: '7.4', q: 'Draw kite KITE with <span class="ov">KI</span> ≅ <span class="ov">KE</span> and <span class="ov">TI</span> ≅ <span class="ov">TE</span>. Which two angles are ≅?', f: f74q11,
        c: ['∠I and ∠E', '∠K and ∠T', '∠K and ∠I', '∠T and ∠E'],
        w: ['At I and at E, a KI-type side meets a TI-type side. Those are the ≅ angles.',
          '∠K is between the two ≅ sides KI and KE; ∠T is between TI and TE. They are usually different.',
          '∠K and ∠I are consecutive. A kite’s ≅ angles are opposite each other.',
          '∠T and ∠E are consecutive. A kite’s ≅ angles are opposite each other.'],
        h: 'Draw it: K on top, T on the bottom. Which corners are on the sides?',
        sol: ['The ≅ sides meet at K (KI, KE) and at T (TI, TE).', 'The other two corners, I and E, are where the different sides meet.', 'If kite, then one pair of opposite angles is ≅: ∠I ≅ ∠E.'], lvl: 2 },
      { t: '7.4', q: 'Given: ABCD is a kite with <span class="ov">AB</span> ≅ <span class="ov">AD</span> and <span class="ov">CB</span> ≅ <span class="ov">CD</span>. Conclusion: ∠B ≅ ∠D. Which reason is correct?', f: fKite,
        c: ['If kite, then one pair of opposite angles is ≅.', 'If parallelogram, then opposite angles are ≅.', 'If kite, then the diagonals are ⊥.', 'Vertical angles are ≅.'],
        w: ['∠B and ∠D are the kite’s ≅ pair of opposite angles.',
          'A kite is NOT a parallelogram, so parallelogram rules do not apply.',
          'True for kites, but it is about diagonals, not ∠B and ∠D.',
          '∠B and ∠D are at different corners, not made by two crossing lines.'],
        h: 'Use a rule about kites that talks about angles.',
        sol: ['ABCD is a kite, not a parallelogram.', 'The kite rule about angles: If kite, then one pair of opposite angles is ≅.'], lvl: 2 },
      { t: '7.4', q: 'ABCD is a kite. AB = 2x + 5, AD = 4x − 7, and CB = 25. Find the perimeter.', f: f74q13,
        c: ['84', '42', '67', '6'],
        w: ['2x + 5 = 4x − 7 gives x = 6, so AB = AD = 17. CD = CB = 25. 17 + 17 + 25 + 25 = 84.',
          '42 is half the perimeter (17 + 25).',
          'That used 17 + 25 + 25 and forgot one 17.',
          '6 is x.'],
        h: 'AB and AD are ≅. Find x, then add all four sides.',
        sol: ['Reason: If kite, then two pairs of consecutive sides are ≅.', '2x + 5 = 4x − 7 → 12 = 2x → x = 6. AB = AD = 2(6) + 5 = 17.', 'CD = CB = 25.', 'Perimeter = 17 + 17 + 25 + 25 = 84.'], lvl: 2 },

      /* ===== 7.5 ===== */
      { t: '7.5', q: 'ABCD is a trapezoid with bases <span class="ov">AB</span> and <span class="ov">DC</span>. m∠A = (4x + 6)° and m∠D = (2x + 18)°. Find m∠D.', f: f75q1,
        c: ['70°', '26°', '110°', '30°'],
        w: ['∠A and ∠D are along leg AD, so 6x + 24 = 180. x = 26 and m∠D = 2(26) + 18 = 70°.',
          '26 is x.',
          '110° is m∠A.',
          'That set the angles equal (x = 6). Angles along a leg add to 180°.'],
        h: '∠A and ∠D are at the two ends of the same leg.',
        sol: ['Reason: If trapezoid, then upper and lower base angles are supplementary.', '(4x + 6) + (2x + 18) = 180 → 6x + 24 = 180 → 6x = 156 → x = 26.', 'm∠D = 2(26) + 18 = 70°. Check: m∠A = 110°, and 110 + 70 = 180. ✓'], lvl: 1 },
      { t: '7.5', q: 'ABCD is an isosceles trapezoid with bases <span class="ov">AB</span> and <span class="ov">DC</span>. m∠A = 58°. Find m∠C.', f: f75q2,
        c: ['122°', '58°', '32°', '302°'],
        w: ['m∠D = 180 − 58 = 122° (along a leg), and ∠C ≅ ∠D (upper base angles). So m∠C = 122°.',
          '58° is m∠B, the other LOWER base angle. ∠C is an upper base angle.',
          '32° is the complement. Angles along a leg add to 180°.',
          '302° is 360 − 58. One angle cannot be that big.'],
        h: 'Find m∠D first, using the leg AD. Then which angle matches ∠D?',
        sol: ['If trapezoid, then upper and lower base angles are supplementary: m∠D = 180 − 58 = 122°.', 'If isosceles trapezoid, then upper base angles are ≅: m∠C = m∠D = 122°.'], lvl: 1 },
      { t: '7.5', q: 'Given: ABCD is an isosceles trapezoid with legs <span class="ov">AD</span> and <span class="ov">BC</span>. Conclusion: <span class="ov">AD</span> ≅ <span class="ov">BC</span>. Which reason is correct?', f: fIso,
        c: ['If isosceles trapezoid, then legs are ≅.', 'If parallelogram, then opposite sides are ≅.', 'If trapezoid, then the bases are ∥.', 'If isosceles trapezoid, then the diagonals are ≅.'],
        w: ['AD and BC are the legs, and an isosceles trapezoid has ≅ legs.',
          'A trapezoid is not a parallelogram.',
          'That is about the bases, not the legs.',
          'True, but AD and BC are legs, not diagonals.'],
        h: 'What are AD and BC called in a trapezoid?',
        sol: ['AD and BC are the legs.', 'The reason: If isosceles trapezoid, then legs are ≅.'], lvl: 1 },
      { t: '7.5', q: 'A trapezoid is a quadrilateral with…',
        c: ['exactly one pair of parallel sides', 'both pairs of opposite sides parallel', 'two pairs of consecutive ≅ sides', 'no parallel sides'],
        w: ['That is the definition used in this class.',
          'Both pairs parallel makes a parallelogram.',
          'Two pairs of consecutive ≅ sides makes a kite.',
          'A trapezoid needs one pair of parallel sides: the bases.'],
        h: 'How many pairs of parallel sides does a trapezoid have?',
        sol: ['Trapezoid: exactly one pair of parallel sides (the bases).'], lvl: 1 },
      { t: '7.5', q: 'ABCD is an isosceles trapezoid with legs AD = 6x − 5 and BC = 4x + 11. Find AD.', f: f75q5,
        c: ['43', '8', '13', '86'],
        w: ['6x − 5 = 4x + 11 gives x = 8. AD = 6(8) − 5 = 43.',
          '8 is x.',
          'That did 11 − 5 = 6, so 2x = 6 and x = 3. Undo − 5 by ADDING 5: 2x = 16.',
          '86 doubles AD.'],
        h: 'The legs of an isosceles trapezoid are ≅.',
        sol: ['Reason: If isosceles trapezoid, then legs are ≅.', '6x − 5 = 4x + 11 → 2x − 5 = 11 → 2x = 16 → x = 8.', 'AD = 6(8) − 5 = 43. Check: 4(8) + 11 = 43. ✓'], lvl: 1 },
      { t: '7.5', q: 'ABCD is an isosceles trapezoid with bases <span class="ov">AB</span> and <span class="ov">DC</span>. m∠D = (6x − 12)° and m∠C = (4x + 26)°. Find m∠A.', f: f75q6,
        c: ['78°', '102°', '19°', '38°'],
        w: ['∠D ≅ ∠C gives x = 19, so m∠D = 102°. ∠A is along the same leg as ∠D: 180 − 102 = 78°.',
          '102° is m∠D (and m∠C). ∠A is a LOWER base angle.',
          '19 is x.',
          '38 is 2x. Divide by 2 to get x, then find the angles.'],
        h: 'Use the upper base angles to find x. Then go down leg AD to ∠A.',
        sol: ['Reason: If isosceles trapezoid, then upper base angles are ≅.', '6x − 12 = 4x + 26 → 2x = 38 → x = 19. m∠D = 6(19) − 12 = 102°.', 'Reason: If trapezoid, then upper and lower base angles are supplementary.', 'm∠A = 180 − 102 = 78°.'], lvl: 2 },
      { t: '7.5', q: 'ABCD is a trapezoid with <span class="ov">AB</span> ∥ <span class="ov">DC</span>. m∠A = 75° and m∠B = 48°. Find m∠C.', f: f75q7,
        c: ['132°', '105°', '48°', '42°'],
        w: ['∠B and ∠C are along leg BC: 180 − 48 = 132°.',
          '105° = 180 − 75. That is m∠D, along the OTHER leg.',
          'This trapezoid is not isosceles, and ∠C is not ≅ to ∠B anyway.',
          '42° is 90 − 48. Angles along a leg add to 180°.'],
        h: 'Which angle shares a leg with ∠C?',
        sol: ['∠B and ∠C are at the two ends of leg BC.', 'If trapezoid, then upper and lower base angles are supplementary.', 'm∠C = 180 − 48 = 132°.'], lvl: 1 },
      { t: '7.5', q: 'True or false: a trapezoid is a parallelogram.',
        c: ['False. A trapezoid has exactly one pair of parallel sides, and a parallelogram has two.', 'True. Both have parallel sides.', 'True, but only if it is isosceles.', 'False. A trapezoid has no parallel sides.'],
        w: ['With exactly one pair of parallel sides, a trapezoid can never be a parallelogram.',
          'Having some parallel sides is not enough. A parallelogram needs both pairs.',
          'An isosceles trapezoid still has only one pair of parallel sides.',
          'A trapezoid does have one pair of parallel sides: the bases.'],
        h: 'Count the pairs of parallel sides in each shape.',
        sol: ['Trapezoid: exactly one pair of parallel sides.', 'Parallelogram: two pairs.', 'One can never be two, so a trapezoid is never a parallelogram.'], lvl: 1 },
      { t: '7.5', q: 'ABCD is an isosceles trapezoid. Its diagonals are AC = 3x + 7 and BD = 5x − 9. Find AC.', f: f75q9,
        c: ['31', '8', '62', '15.5'],
        w: ['3x + 7 = 5x − 9 gives x = 8. AC = 3(8) + 7 = 31.',
          '8 is x.',
          '62 doubles AC.',
          '15.5 halves AC. These diagonals are not cut in half; AC is the whole diagonal.'],
        h: 'An isosceles trapezoid’s diagonals are ≅.',
        sol: ['Reason: If isosceles trapezoid, then the diagonals are ≅.', '3x + 7 = 5x − 9 → 16 = 2x → x = 8.', 'AC = 3(8) + 7 = 31. Check: 5(8) − 9 = 31. ✓'], lvl: 2 },
      { t: '7.5', q: 'In trapezoid ABCD, <span class="ov">AB</span> ∥ <span class="ov">DC</span>. Which segments are the legs?', f: f75q10,
        c: ['<span class="ov">AD</span> and <span class="ov">BC</span>', '<span class="ov">AB</span> and <span class="ov">DC</span>', '<span class="ov">AC</span> and <span class="ov">BD</span>', '<span class="ov">AB</span> and <span class="ov">BC</span>'],
        w: ['The legs are the two sides that are NOT parallel.',
          'AB and DC are parallel. They are the bases.',
          'AC and BD are the diagonals.',
          'AB is a base, not a leg.'],
        h: 'The parallel sides are the bases. What are the other two sides called?',
        sol: ['Bases: the parallel sides, AB and DC.', 'Legs: the other two sides, AD and BC.'], lvl: 1 },
      { t: '7.5', q: 'ABCD is an isosceles trapezoid with bases <span class="ov">AB</span> and <span class="ov">DC</span>. Which reason proves ∠A ≅ ∠B?', f: fIso,
        c: ['If isosceles trapezoid, then lower base angles are ≅.', 'If trapezoid, then upper and lower base angles are supplementary.', 'If parallelogram, then opposite angles are ≅.', 'If isosceles trapezoid, then legs are ≅.'],
        w: ['∠A and ∠B are both on the lower base, and they are ≅ in an isosceles trapezoid.',
          'That is about two angles that add to 180°, along a leg. ∠A and ∠B are on the same base.',
          'A trapezoid is not a parallelogram, and ∠A and ∠B are not opposite.',
          'True, but that is about sides, not angles.'],
        h: 'Where are ∠A and ∠B: on the same base, or on the same leg?',
        sol: ['∠A and ∠B are both lower base angles.', 'The reason: If isosceles trapezoid, then lower base angles are ≅.'], lvl: 2 },
      { t: '7.5', q: 'Draw trapezoid TRAP with <span class="ov">TR</span> ∥ <span class="ov">AP</span>. m∠T = 104° and m∠A = 58°. Find m∠R and m∠P.', f: f75q12,
        c: ['m∠R = 122°, m∠P = 76°', 'm∠R = 76°, m∠P = 122°', 'm∠R = 104°, m∠P = 58°', 'm∠R = 58°, m∠P = 104°'],
        w: ['Leg TP: m∠P = 180 − 104 = 76°. Leg RA: m∠R = 180 − 58 = 122°.',
          'That paired each angle with the wrong leg. ∠T shares leg TP with ∠P, so m∠P = 76°.',
          'That copied angles as if they were ≅. This trapezoid is not isosceles, and the pairs along a leg add to 180°.',
          'That copied angles across the shape. Angles along a leg add to 180°.'],
        h: 'Draw it. TR and AP are the bases, so the legs are RA and PT.',
        sol: ['TR ∥ AP, so the legs are RA and TP.', 'If trapezoid, then upper and lower base angles are supplementary.', 'Leg TP: m∠P = 180 − 104 = 76°.', 'Leg RA: m∠R = 180 − 58 = 122°. Check: 104 + 122 + 58 + 76 = 360. ✓'], lvl: 2 },
      { t: '7.5', q: 'The side of a skateboard ramp is an isosceles trapezoid. A lower base angle is 35°. What is each upper base angle?', f: f75q13,
        c: ['145°', '35°', '55°', '325°'],
        w: ['An upper base angle shares a leg with a lower base angle: 180 − 35 = 145°. Both upper angles are ≅.',
          '35° is the other LOWER base angle.',
          '55° is 90 − 35. Angles along a leg add to 180°.',
          '325° is 360 − 35. One angle cannot be that big.'],
        h: 'Go up one leg from the 35° angle.',
        sol: ['If trapezoid, then upper and lower base angles are supplementary: 180 − 35 = 145°.', 'If isosceles trapezoid, then upper base angles are ≅: both are 145°.'], lvl: 1 },
      { t: '7.5', q: 'ABCD is an isosceles trapezoid. Its bases are 12 and 6, and one leg is 5. What is its perimeter?', f: f75q14,
        c: ['28', '23', '18', '360'],
        w: ['The legs are ≅, so both are 5. 12 + 6 + 5 + 5 = 28.',
          'That used only one leg. The other leg is also 5.',
          '18 is only the two bases.',
          '360° is the angle sum. Perimeter adds side lengths.'],
        h: 'The legs of an isosceles trapezoid are ≅. Add all four sides.',
        sol: ['If isosceles trapezoid, then legs are ≅: both legs are 5.', 'Perimeter = 12 + 6 + 5 + 5 = 28.'], lvl: 1 },

      /* ===== 7.6 ===== */
      { t: '7.6', q: 'True or false: a square is a rectangle.',
        c: ['True. A square has four right angles, so it is always a rectangle.', 'False. A rectangle has two long sides and two short sides.', 'False. A square is a rhombus, so it cannot be a rectangle.', 'True, but only sometimes.'],
        w: ['A rectangle needs four right angles. Every square has them.',
          'A rectangle does not have to have different side lengths. It just needs four right angles.',
          'A square can be both. It is a rectangle AND a rhombus.',
          'It is true for EVERY square, so it is always true.'],
        h: 'What does a shape need to be a rectangle?',
        sol: ['Rectangle: a parallelogram with four right angles.', 'Every square is a parallelogram with four right angles.', 'So a square is always a rectangle.'], lvl: 1 },
      { t: '7.6', q: 'True or false: a rhombus is always equiangular (all four angles equal).',
        c: ['False. A rhombus can lean, so only a square rhombus has all equal angles.', 'True. All four sides are ≅, so all four angles are ≅.', 'True. Opposite angles are ≅.', 'False. A rhombus never has right angles.'],
        w: ['A leaning rhombus has two big angles and two small ones.',
          'Equal sides do not force equal angles. Push a square sideways: the sides stay equal, but the angles change.',
          'Opposite angles are ≅, but consecutive angles can be different (like 60° and 120°).',
          'A square is a rhombus with right angles, so “never” is wrong. It is sometimes.'],
        h: 'Picture a diamond on a playing card. Are all its angles the same?',
        sol: ['A rhombus has opposite angles ≅, but consecutive angles only add to 180°.', 'Example: 60°, 120°, 60°, 120°.', 'Only when it is a square are all four angles 90°. So: false (only sometimes).'], lvl: 1 },
      { t: '7.6', q: 'True or false: an isosceles trapezoid has ≅ legs.',
        c: ['True. That is what makes it isosceles.', 'False. Its bases are ≅.', 'False. Only its diagonals are ≅.', 'True, but only if it is a parallelogram.'],
        w: ['An isosceles trapezoid is defined as a trapezoid with ≅ legs.',
          'The bases are parallel, but they are different lengths.',
          'Its diagonals are ≅ too, but the legs are ≅ by definition.',
          'A trapezoid is never a parallelogram.'],
        h: 'What does “isosceles” mean for a triangle? It means the same thing here.',
        sol: ['If isosceles trapezoid, then legs are ≅.', 'So the statement is true.'], lvl: 1 },
      { t: '7.6', q: 'True or false: a parallelogram has ≅ opposite angles.',
        c: ['True. If parallelogram, then opposite angles are ≅.', 'False. Opposite angles add to 180°.', 'False. Only rectangles have ≅ opposite angles.', 'True, but only if it is a rhombus.'],
        w: ['This is a parallelogram property, so it is true for every parallelogram.',
          'CONSECUTIVE angles add to 180°. Opposite angles are ≅.',
          'Every parallelogram has ≅ opposite angles, not just rectangles.',
          'Every parallelogram has this, not just rhombi.'],
        h: 'Think about the parallelogram property list.',
        sol: ['Parallelogram properties include: both pairs of opposite angles are ≅.', 'So it is true.'], lvl: 1 },
      { t: '7.6', q: 'Complete: A rhombus is ___ a square.',
        c: ['sometimes', 'always', 'never', 'only when it is a kite'],
        w: ['A rhombus with right angles is a square. A leaning rhombus is not.',
          'A leaning rhombus (like 60° and 120°) is not a square.',
          'A square is a rhombus, so some rhombi are squares.',
          'Being a kite does not decide it. The right angles decide it.'],
        h: 'Can you draw a rhombus that is a square? One that is not?',
        sol: ['Square = rhombus + right angles.', 'Some rhombi have right angles; most do not.', 'So a rhombus is sometimes a square.'], lvl: 1 },
      { t: '7.6', q: 'Which shape ALWAYS has diagonals that are both ≅ and ⊥?',
        c: ['Square', 'Rectangle', 'Rhombus', 'Kite'],
        w: ['A square is a rectangle (≅ diagonals) and a rhombus (⊥ diagonals).',
          'A rectangle’s diagonals are ≅ but not always ⊥.',
          'A rhombus’s diagonals are ⊥ but not always ≅.',
          'A kite’s diagonals are ⊥ but not always ≅.'],
        h: 'Which shape has every property in the chart?',
        sol: ['≅ diagonals: rectangle, square, isosceles trapezoid.', '⊥ diagonals: rhombus, square, kite.', 'Only the square is in both lists.'], lvl: 1 },
      { t: '7.6', q: 'Which list names every shape that ALWAYS has ⊥ diagonals?',
        c: ['Rhombus, square, and kite', 'Rectangle, square, and rhombus', 'Parallelogram, rhombus, and square', 'Square only'],
        w: ['All three have ⊥ diagonals: rhombus and square by the rhombus rule, and kite by the kite rule.',
          'A rectangle’s diagonals are ≅, not always ⊥.',
          'A slanted parallelogram does not have ⊥ diagonals.',
          'Rhombi and kites also always have ⊥ diagonals.'],
        h: 'Which “If ___, then the diagonals are ⊥” reasons did you learn?',
        sol: ['If rhombus, then the diagonals are ⊥.', 'If kite, then the diagonals are ⊥.', 'A square is a rhombus, so it has them too.'], lvl: 2 },
      { t: '7.6', q: 'A quadrilateral has four ≅ sides, and its diagonals are NOT ≅. What is the most specific name for it?',
        c: ['Rhombus', 'Square', 'Rectangle', 'Kite'],
        w: ['Four ≅ sides makes a rhombus. Diagonals that are not ≅ rule out a square.',
          'A square’s diagonals are ≅. These are not.',
          'A rectangle’s diagonals are ≅. These are not, and a rectangle does not need four ≅ sides.',
          'A kite has only consecutive pairs of ≅ sides. With all four ≅, “rhombus” is more specific.'],
        h: 'Four ≅ sides points to two shapes. The diagonals decide which.',
        sol: ['Four ≅ sides: rhombus or square.', 'A square has ≅ diagonals. This shape does not.', 'So it is a rhombus that is not a square.'], lvl: 2 },
      { t: '7.6', q: 'ABCD is a square with diagonals meeting at E. m∠AEB = (3x + 15)°. Solve for x.', f: f76q11,
        c: ['x = 25', 'x = 35', 'x = 55', 'x = 30'],
        w: ['The diagonals are ⊥: 3x + 15 = 90, so 3x = 75 and x = 25.',
          'That added 15 instead of subtracting: 3x = 105.',
          'That set the angle equal to 180.',
          'That divided 90 by 3 and ignored the + 15.'],
        h: 'A square is a rhombus. How do a rhombus’s diagonals meet?',
        sol: ['Reason: If square, then the diagonals are ⊥.', '3x + 15 = 90. Subtract 15: 3x = 75. Divide by 3: x = 25.'], lvl: 1 },
      { t: '7.6', q: 'ABCD is a parallelogram. m∠A = (8x)°, m∠B = (5x + 24)°, and m∠C = (4y)°. Solve for x and y.', f: f76q12,
        c: ['x = 12, y = 24', 'x = 12, y = 21', 'x = 8, y = 16', 'x = 12, y = 96'],
        w: ['∠A and ∠B add to 180: 13x + 24 = 180, so x = 12 and m∠A = 96°. ∠C ≅ ∠A: 4y = 96, so y = 24.',
          'That set 4y equal to m∠B (84°). ∠C is opposite ∠A, not ∠B.',
          'That set ∠A equal to ∠B (x = 8). ∠A and ∠B are consecutive, so they add to 180°.',
          '96 is m∠C. Divide by 4 to get y.'],
        h: 'Use a consecutive pair to find x. Then use an opposite pair to find y.',
        sol: ['If parallelogram, then consecutive angles are supplementary: 8x + 5x + 24 = 180 → 13x = 156 → x = 12.', 'm∠A = 8(12) = 96°.', 'If parallelogram, then opposite angles are ≅: 4y = 96 → y = 24.'], lvl: 2 },
      { t: '7.6', q: 'A quadrilateral has exactly one pair of parallel sides, and its legs are ≅. What is it?',
        c: ['Isosceles trapezoid', 'Parallelogram', 'Kite', 'Rhombus'],
        w: ['Exactly one pair of parallel sides makes a trapezoid; ≅ legs make it isosceles.',
          'A parallelogram has TWO pairs of parallel sides.',
          'A kite does not need any parallel sides.',
          'A rhombus has two pairs of parallel sides.'],
        h: 'Exactly one pair of parallel sides names the family. ≅ legs names the special kind.',
        sol: ['Exactly one pair of parallel sides: trapezoid.', '≅ legs: isosceles trapezoid.'], lvl: 1 },
      { t: '7.6', q: 'Given: JKLM is a square. Conclusion: <span class="ov">JL</span> ⊥ <span class="ov">KM</span>. Which reason is correct?',
        c: ['If square, then the diagonals are ⊥.', 'If rectangle, then the diagonals are ⊥.', 'If square, then the diagonals are ≅.', 'If parallelogram, then the diagonals are ⊥.'],
        w: ['A square is a rhombus, so its diagonals are ⊥. This reason is true and matches the conclusion.',
          'This reason is false. A rectangle’s diagonals are ≅, not always ⊥.',
          'True, but it says ≅. The conclusion says ⊥.',
          'This reason is false. A slanted parallelogram does not have ⊥ diagonals.'],
        h: 'The reason must be TRUE and must match the conclusion.',
        sol: ['JL and KM are the diagonals of the square.', 'A square has ⊥ diagonals (it is a rhombus).', 'Reason: If square, then the diagonals are ⊥.'], lvl: 2 },
      { t: '7.6', q: 'Which statement is ALWAYS true?',
        c: ['A rectangle is a parallelogram.', 'A parallelogram is a rectangle.', 'A rhombus is a square.', 'A kite is a parallelogram.'],
        w: ['Every rectangle has both pairs of opposite sides parallel.',
          'Only some parallelograms have right angles. A slanted one is not a rectangle.',
          'Only some rhombi have right angles.',
          'A kite usually has no parallel sides. It is never a parallelogram unless it is a rhombus.'],
        h: 'Move DOWN the family tree (to a more special shape) and the answer is always. Move UP and it is only sometimes.',
        sol: ['Every rectangle is a special parallelogram.', 'The other three go from a general shape to a special one, which is only sometimes true.'], lvl: 2 },
      { t: '7.6', q: 'ABCD has diagonals that bisect each other and are ≅, but are NOT ⊥. What is the most specific name for ABCD?',
        c: ['Rectangle', 'Square', 'Rhombus', 'Kite'],
        w: ['Bisecting diagonals make a parallelogram; ≅ diagonals make it a rectangle. Not ⊥, so it is not a square.',
          'A square’s diagonals are ⊥. These are not.',
          'A rhombus’s diagonals are ⊥. These are not.',
          'A kite’s diagonals are ⊥ and do not usually bisect each other.'],
        h: 'Use the chart. Which column has “bisect” and “≅” but not “⊥”?',
        sol: ['Diagonals bisect each other → parallelogram.', 'Diagonals ≅ → rectangle (or square).', 'Not ⊥ → not a square. It is a rectangle.'], lvl: 2 },

      /* ===== 7.7 ===== */
      { t: '7.7', q: 'Which test proves WXYZ is a parallelogram?', f: f77q1,
        c: ['Both pairs of opposite sides are ≅.', 'Both pairs of opposite sides are ∥.', 'The diagonals bisect each other.', 'One pair of opposite sides is both ≅ and ∥.'],
        w: ['WX ≅ ZY (one tick) and WZ ≅ XY (two ticks). Both pairs of opposite sides are ≅.',
          'Parallel sides are shown with arrows. This figure has ticks, not arrows.',
          'No diagonals are drawn or marked.',
          'No side has an arrow, so we do not know that any sides are ∥.'],
        h: 'Ticks mean ≅. Arrows mean ∥. Which marks do you see?',
        sol: ['The ticks show WX ≅ ZY and WZ ≅ XY.', 'Those are both pairs of opposite sides.', 'Reason: If both pairs of opposite sides are ≅, then parallelogram.'], lvl: 1 },
      { t: '7.7', q: 'The diagonals of FGHJ meet at K. Which reason proves FGHJ is a parallelogram?', f: f77q2,
        c: ['If the diagonals bisect each other, then parallelogram.', 'If the diagonals are ≅, then parallelogram.', 'If parallelogram, then the diagonals bisect each other.', 'If both pairs of opposite sides are ≅, then parallelogram.'],
        w: ['FK ≅ KH and GK ≅ KJ, so K cuts each diagonal into two ≅ pieces. The diagonals bisect each other.',
          'The marks do not say the two diagonals are the same length, and ≅ diagonals alone do not prove a parallelogram (an isosceles trapezoid has them).',
          'This is backward. It starts with “parallelogram,” which is what we are trying to prove.',
          'The ticks are on the pieces of the diagonals, not on the sides.'],
        h: 'The ticks are on the pieces of the diagonals. What does that say about K?',
        sol: ['FK ≅ KH: K is the midpoint of <span class="ov">FH</span>.', 'GK ≅ KJ: K is the midpoint of <span class="ov">GJ</span>.', 'Reason: If the diagonals bisect each other, then parallelogram.'], lvl: 1 },
      { t: '7.7', q: 'Which test proves ABCD is a parallelogram?', f: f77q3,
        c: ['One pair of opposite sides is both ≅ and ∥.', 'Both pairs of opposite sides are ∥.', 'Both pairs of opposite sides are ≅.', 'It cannot be proven from these marks.'],
        w: ['<span class="ov">AD</span> and <span class="ov">BC</span> have a tick AND an arrow each. One pair of opposite sides is both ≅ and ∥.',
          'Only one pair has arrows. <span class="ov">AB</span> and <span class="ov">DC</span> have no marks.',
          'Only one pair has ticks. <span class="ov">AB</span> and <span class="ov">DC</span> have no marks.',
          'One pair that is both ≅ and ∥ is enough. That is one of the tests.'],
        h: 'Look at one pair of sides. Does it have ticks, arrows, or both?',
        sol: ['AD and BC have one tick each: <span class="ov">AD</span> ≅ <span class="ov">BC</span>.', 'They also have one arrow each: <span class="ov">AD</span> ∥ <span class="ov">BC</span>.', 'Reason: If one pair of opposite sides is both ≅ and ∥, then parallelogram.'], lvl: 1 },
      { t: '7.7', q: 'Do the marks prove PQRS is a parallelogram?', f: f77q4,
        c: ['No. The ≅ sides are consecutive, so PQRS can be a kite.', 'Yes. Both pairs of opposite sides are ≅.', 'Yes. It has two pairs of ≅ sides.', 'Yes. One pair of opposite sides is both ≅ and ∥.'],
        w: ['PQ ≅ PS and RQ ≅ RS. Each ≅ pair meets at a corner, so they are next to each other. That is a kite, not a parallelogram.',
          'PQ and PS share corner P. They are consecutive, not opposite.',
          'Two pairs of ≅ sides only work when the pairs are OPPOSITE. Here they are next to each other.',
          'No sides are marked parallel.'],
        h: 'Are the sides with one tick across from each other, or next to each other?',
        sol: ['PQ and PS both touch P: they are consecutive.', 'RQ and RS both touch R: they are consecutive.', 'Two pairs of consecutive ≅ sides make a kite. That does not prove a parallelogram.'], lvl: 1 },
      { t: '7.7', q: 'In ABCD, <span class="ov">AB</span> ∥ <span class="ov">DC</span> and <span class="ov">AD</span> ≅ <span class="ov">BC</span>. Does that prove ABCD is a parallelogram?', f: f77q5,
        c: ['No. ABCD can be an isosceles trapezoid.', 'Yes. One pair of opposite sides is both ≅ and ∥.', 'Yes. Both pairs of opposite sides are ≅.', 'Yes. Both pairs of opposite sides are ∥.'],
        w: ['One pair is ∥ and the OTHER pair is ≅. An isosceles trapezoid fits these marks, and it is not a parallelogram.',
          'The ≅ pair and the ∥ pair are different pairs. The one-pair test needs the SAME pair to be both ≅ and ∥.',
          'Only one pair (the legs) is marked ≅.',
          'Only one pair (the bases) is marked ∥.'],
        h: 'Which pair has the arrows? Which pair has the ticks? Is it the same pair?',
        sol: ['The arrows are on AB and DC. The ticks are on AD and BC.', 'That is one pair ∥ and a different pair ≅.', 'An isosceles trapezoid has exactly these marks, so this does not prove a parallelogram.'], lvl: 2 },
      { t: '7.7', q: 'In ABCD, AD ≅ BC as marked. AB = 3x − 5 and DC = 2x + 4. For what value of x must ABCD be a parallelogram?', f: f77q6,
        c: ['x = 9', 'x = −1', 'x = 22', 'x = 1.8'],
        w: ['Both pairs of opposite sides must be ≅: 3x − 5 = 2x + 4, so x = 9.',
          'That subtracted 5 instead of adding it: x = 4 − 5. Undo − 5 by adding 5.',
          '22 is the length AB = 3(9) − 5. The question asks for x.',
          'That added 2x to 3x instead of subtracting: 5x − 5 = 4. Get the x terms on ONE side by subtracting 2x.'],
        h: 'One pair of opposite sides is already ≅. Make the other pair ≅ too.',
        sol: ['Reason: If both pairs of opposite sides are ≅, then parallelogram.', 'Equation: 3x − 5 = 2x + 4.', 'Subtract 2x: x − 5 = 4. Add 5: x = 9.', 'Check: AB = 22 and DC = 22. ✓'], lvl: 1 },
      { t: '7.7', q: 'The diagonals of ABCD meet at E. BE ≅ ED as marked. AE = 4x − 7 and EC = 2x + 5. For what value of x must ABCD be a parallelogram?', f: f77q7,
        c: ['x = 6', 'x = −1', 'x = 17', 'x = 2'],
        w: ['The diagonals must bisect each other: 4x − 7 = 2x + 5, so 2x = 12 and x = 6.',
          'That subtracted 7 instead of adding it: 2x = 5 − 7 = −2.',
          '17 is the length AE = 4(6) − 7. The question asks for x.',
          'That added 2x to 4x: 6x − 7 = 5, so 6x = 12. Subtract 2x instead.'],
        h: 'BD is already cut in half. Make AE equal EC.',
        sol: ['Reason: If the diagonals bisect each other, then parallelogram.', 'Equation: 4x − 7 = 2x + 5.', 'Subtract 2x: 2x − 7 = 5. Add 7: 2x = 12. So x = 6.', 'Check: AE = 17 and EC = 17. ✓'], lvl: 1 },
      { t: '7.7', q: 'm∠A = (5x + 10)°, m∠B = (2y + 5)°, m∠C = (3x + 40)°, and m∠D = (y + 50)°. Find x and y so that ABCD must be a parallelogram.', f: f77q8,
        c: ['x = 15, y = 45', 'x = 85, y = 95', 'x = 25, y = 45', 'x = 15, y = 55'],
        w: ['∠A ≅ ∠C: 5x + 10 = 3x + 40, so x = 15. ∠B ≅ ∠D: 2y + 5 = y + 50, so y = 45. Check: 85 + 95 + 85 + 95 = 360. ✓',
          '85 and 95 are the angle measures. The question asks for x and y.',
          'That added 10 instead of subtracting it: 2x = 50. It should be 2x = 30.',
          'That forgot to subtract the 5: y = 50 + 5. It should be y = 50 − 5 = 45.'],
        h: 'Use the opposite-angles test. Which angle is across from ∠A? From ∠B?',
        sol: ['Reason: If both pairs of opposite angles are ≅, then parallelogram.', '5x + 10 = 3x + 40 → 2x = 30 → x = 15. So m∠A = m∠C = 85°.', '2y + 5 = y + 50 → y = 45. So m∠B = m∠D = 95°.', 'Check: 85 + 95 = 180, as consecutive angles of a parallelogram should be. ✓'], lvl: 2 },
      { t: '7.7', q: 'AB = 2x + 1, DC = x + 7, AD = y + 3, and BC = 3y − 11. Find x and y so that ABCD must be a parallelogram.', f: f77q9,
        c: ['x = 6, y = 7', 'x = 6, y = 4', 'x = 13, y = 10', 'x = 2, y = 7'],
        w: ['2x + 1 = x + 7 gives x = 6. y + 3 = 3y − 11 gives 14 = 2y, so y = 7.',
          'That used 11 − 3 = 8 instead of 11 + 3 = 14. From 3 = 2y − 11, add 11 to both sides: 14 = 2y.',
          '13 and 10 are the side lengths AB and AD, not x and y.',
          'That added x to 2x: 3x + 1 = 7. Subtract x from both sides instead.'],
        h: 'Make two equations, one for each pair of opposite sides.',
        sol: ['Reason: If both pairs of opposite sides are ≅, then parallelogram.', '2x + 1 = x + 7 → x + 1 = 7 → x = 6.', 'y + 3 = 3y − 11 → 3 = 2y − 11 → 14 = 2y → y = 7.', 'Check: AB = DC = 13 and AD = BC = 10. ✓'], lvl: 2 },
      { t: '7.7', q: 'Which of these is NOT enough to prove a quadrilateral is a parallelogram?',
        c: ['Two pairs of consecutive sides are ≅.', 'Both pairs of opposite sides are ≅.', 'The diagonals bisect each other.', 'One pair of opposite sides is both ≅ and ∥.'],
        w: ['Consecutive ≅ pairs can make a kite, which is not a parallelogram.',
          'This is one of the tests. It proves a parallelogram.',
          'This is one of the tests. It proves a parallelogram.',
          'This is one of the tests. It proves a parallelogram.'],
        h: 'Which description also fits a kite?',
        sol: ['The tests: both pairs of opposite sides ∥, both pairs of opposite sides ≅, both pairs of opposite angles ≅, diagonals bisect each other, or one pair of opposite sides both ≅ and ∥.', 'Consecutive ≅ sides are not on the list. A kite has them.'], lvl: 1 },
      { t: '7.7', q: 'Given: <span class="ov">AB</span> ≅ <span class="ov">DC</span> and ∠BAC ≅ ∠DCA. Prove: ABCD is a parallelogram.<br>1. <span class="ov">AB</span> ≅ <span class="ov">DC</span> and ∠BAC ≅ ∠DCA. Given.<br>2. <span class="ov">AB</span> ∥ <span class="ov">DC</span>. <b>?</b><br>3. ABCD is a parallelogram. (reason not shown)<br>Which reason goes in step 2?', f: f77pf,
        c: ['If alternate interior angles are ≅, then the lines are ∥.', 'If the lines are ∥, then alternate interior angles are ≅.', 'If parallelogram, then opposite sides are ∥.', 'If corresponding angles are ≅, then the lines are ∥.'],
        w: ['∠BAC and ∠DCA are alternate interior angles for <span class="ov">AB</span> and <span class="ov">DC</span> with transversal <span class="ov">AC</span>. They are ≅, so the lines are ∥.',
          'This is backward. It starts with ∥ lines, but ∥ is what step 2 is trying to show.',
          'This starts with “parallelogram,” which is what the whole proof is trying to prove.',
          'The angles are on opposite sides of <span class="ov">AC</span> and between the two lines. They are alternate interior, not corresponding.'],
        h: 'Where are ∠BAC and ∠DCA compared to the transversal <span class="ov">AC</span>?',
        sol: ['<span class="ov">AC</span> is a transversal for <span class="ov">AB</span> and <span class="ov">DC</span>.', '∠BAC and ∠DCA are between the lines, on opposite sides of <span class="ov">AC</span>: alternate interior angles.', 'They are ≅, so: If alternate interior angles are ≅, then the lines are ∥.'], lvl: 2 },
      { t: '7.7', q: 'Same proof. 1. <span class="ov">AB</span> ≅ <span class="ov">DC</span> and ∠BAC ≅ ∠DCA. Given.<br>2. <span class="ov">AB</span> ∥ <span class="ov">DC</span>. If alternate interior angles are ≅, then the lines are ∥.<br>3. ABCD is a parallelogram. <b>?</b><br>Which reason goes in step 3?', f: f77pf,
        c: ['If one pair of opposite sides is both ≅ and ∥, then parallelogram.', 'If both pairs of opposite sides are ≅, then parallelogram.', 'If parallelogram, then opposite sides are ≅ and ∥.', 'If the diagonals bisect each other, then parallelogram.'],
        w: ['Steps 1 and 2 show the SAME pair, <span class="ov">AB</span> and <span class="ov">DC</span>, is both ≅ and ∥.',
          'We only know about one pair of sides. Nothing is known about <span class="ov">AD</span> and <span class="ov">BC</span>.',
          'This is backward. It starts with “parallelogram,” which is what we are proving.',
          'Only one diagonal is drawn, and nothing says it is bisected.'],
        h: 'What do steps 1 and 2 say about <span class="ov">AB</span> and <span class="ov">DC</span> together?',
        sol: ['Step 1: <span class="ov">AB</span> ≅ <span class="ov">DC</span>.', 'Step 2: <span class="ov">AB</span> ∥ <span class="ov">DC</span>.', 'One pair of opposite sides is both ≅ and ∥: If one pair of opposite sides is both ≅ and ∥, then parallelogram.'], lvl: 2 },
      { t: '7.7', q: 'Given: ∠A ≅ ∠C and ∠B ≅ ∠D in quadrilateral ABCD. Conclusion: ABCD is a parallelogram. Which reason is correct?', f: f77angs,
        c: ['If both pairs of opposite angles are ≅, then parallelogram.', 'If parallelogram, then both pairs of opposite angles are ≅.', 'If both pairs of opposite sides are ≅, then parallelogram.', 'Vertical angles are ≅.'],
        w: ['The given facts are about opposite angles, and the conclusion is “parallelogram,” so this converse matches.',
          'This is backward. It assumes the shape is a parallelogram, which is the conclusion.',
          'No sides are marked. The given facts are about angles.',
          'Vertical angles are made by two crossing lines at one point. ∠A and ∠C are at different corners.'],
        h: 'The given facts go in the “if” part. The conclusion goes in the “then” part.',
        sol: ['If: both pairs of opposite angles are ≅ (the given).', 'Then: parallelogram (the conclusion).', 'Reason: If both pairs of opposite angles are ≅, then parallelogram.'], lvl: 1 },
      { t: '7.7', q: 'In quadrilateral ABCD, you know <span class="ov">AB</span> ∥ <span class="ov">DC</span>. Which ONE more fact proves ABCD is a parallelogram?',
        c: ['<span class="ov">AB</span> ≅ <span class="ov">DC</span>', '<span class="ov">AD</span> ≅ <span class="ov">BC</span>', '∠A ≅ ∠B', '<span class="ov">AC</span> ≅ <span class="ov">BD</span>'],
        w: ['Then the same pair, <span class="ov">AB</span> and <span class="ov">DC</span>, is both ≅ and ∥. That proves a parallelogram.',
          'That is one pair ∥ and the other pair ≅. An isosceles trapezoid fits, so it is not proof.',
          'An isosceles trapezoid also has ≅ lower base angles, so it is not proof.',
          'An isosceles trapezoid also has ≅ diagonals, so it is not proof.'],
        h: 'Three of these facts are also true for an isosceles trapezoid. Which one is not?',
        sol: ['The one-pair test: the same pair of opposite sides must be ≅ and ∥.', 'You already have <span class="ov">AB</span> ∥ <span class="ov">DC</span>. Add <span class="ov">AB</span> ≅ <span class="ov">DC</span>.', 'Reason: If one pair of opposite sides is both ≅ and ∥, then parallelogram.'], lvl: 2 },

      /* ===== 7.8 ===== */
      { t: '7.8', q: 'What is the sum of the interior angles of a hexagon?',
        c: ['720°', '1080°', '360°', '120°'],
        w: ['A hexagon has 6 sides: (6 − 2) · 180 = 4 · 180 = 720°.',
          '1080 is 6 · 180. That forgot to subtract 2 from n.',
          '360° is the EXTERIOR angle sum (and the interior sum of a quadrilateral).',
          '120° is ONE angle of a regular hexagon, not the sum of all six.'],
        h: 'How many sides does a hexagon have? Use (n − 2) · 180.',
        sol: ['Hexagon: n = 6.', 'Sum = (6 − 2) · 180 = 720°.'], lvl: 1 },
      { t: '7.8', q: 'Find the measure of each interior angle of a regular decagon.',
        c: ['144°', '36°', '1440°', '162°'],
        w: ['Sum = (10 − 2) · 180 = 1440°. Each angle = 1440 ÷ 10 = 144°.',
          '36° is each EXTERIOR angle (360 ÷ 10). The interior angle is 180 − 36.',
          '1440° is the sum of all ten angles. Divide by 10.',
          'That used (n − 1) instead of (n − 2): 9 · 180 ÷ 10 = 162.'],
        h: 'A decagon has 10 sides. Find the sum, then share it equally.',
        sol: ['Sum = (10 − 2) · 180 = 1440°.', 'Regular, so all 10 angles are ≅: 1440 ÷ 10 = 144°.', 'Check: exterior = 360 ÷ 10 = 36°, and 180 − 36 = 144°. ✓'], lvl: 1 },
      { t: '7.8', q: 'What is the sum of the exterior angles of a convex nonagon, one at each corner?',
        c: ['360°', '1260°', '40°', '1620°'],
        w: ['The exterior angles of ANY convex polygon add to 360°.',
          '1260° is the INTERIOR angle sum: (9 − 2) · 180.',
          '40° is ONE exterior angle of a regular nonagon (360 ÷ 9), not the sum.',
          '1620 is 9 · 180. That is not an angle sum of a nonagon.'],
        h: 'Does the number of sides change the exterior angle sum?',
        sol: ['Polygon Exterior Angles Theorem: the sum is always 360°.', 'A nonagon is no different: 360°.'], lvl: 1 },
      { t: '7.8', q: 'Find the measure of each exterior angle of a regular octagon.',
        c: ['45°', '135°', '1080°', '360°'],
        w: ['The exterior angles add to 360°, and all 8 are ≅: 360 ÷ 8 = 45°.',
          '135° is each INTERIOR angle. The exterior angle is 180 − 135.',
          '1080° is the interior angle sum of an octagon.',
          '360° is the sum of all eight exterior angles. Divide by 8.'],
        h: 'Exterior angles add to 360°. How many are there?',
        sol: ['Octagon: n = 8.', 'Each exterior angle = 360 ÷ 8 = 45°.'], lvl: 1 },
      { t: '7.8', q: 'What is the name of a polygon with 7 sides?',
        c: ['Heptagon', 'Hexagon', 'Octagon', 'Nonagon'],
        w: ['Hepta- means 7. A heptagon has 7 sides.',
          'A hexagon has 6 sides.',
          'An octagon has 8 sides, like a stop sign.',
          'A nonagon has 9 sides.'],
        h: 'Hexa- is 6 and octa- is 8. What comes between them?',
        sol: ['6 hexagon, 7 heptagon, 8 octagon.', 'So 7 sides is a heptagon.'], lvl: 1 },
      { t: '7.8', q: 'Each exterior angle of a regular polygon is 40°. How many sides does it have?',
        c: ['9', '7', '4.5', '11'],
        w: ['The exterior angles add to 360°: n = 360 ÷ 40 = 9 (a nonagon).',
          'That subtracted 2 from 9. The “− 2” belongs to the interior sum, not this formula.',
          'That divided 180 by 40. The exterior angles add to 360, not 180.',
          'That added 2 to 9. The “n − 2” idea does not belong in the exterior formula.'],
        h: 'Each exterior angle = 360 ÷ n. Work backward.',
        sol: ['360 ÷ n = 40.', 'n = 360 ÷ 40 = 9.', 'Check: 9 · 40 = 360. ✓'], lvl: 2 },
      { t: '7.8', q: 'Each interior angle of a regular polygon is 156°. How many sides does it have?',
        c: ['15', '24', 'about 2.3', '17'],
        w: ['Exterior = 180 − 156 = 24°. n = 360 ÷ 24 = 15.',
          '24° is the exterior angle. Divide 360 by it to get n.',
          'That divided 360 by the INTERIOR angle (360 ÷ 156 ≈ 2.3). Use the exterior angle.',
          'That added 2 at the end, as if 15 were n − 2. The answer 360 ÷ 24 is already n.'],
        h: 'Find the exterior angle first.',
        sol: ['Exterior angle = 180 − 156 = 24°.', 'n = 360 ÷ 24 = 15.', 'Check: (15 − 2) · 180 = 2340°, and 2340 ÷ 15 = 156°. ✓'], lvl: 2 },
      { t: '7.8', q: 'The interior angles of a convex polygon add to 1800°. How many sides does it have?',
        c: ['12', '10', '8', '5'],
        w: ['(n − 2) · 180 = 1800, so n − 2 = 10 and n = 12 (a dodecagon).',
          '10 is n − 2. Add 2 to get n.',
          'That subtracted 2 instead of adding it.',
          'That divided 1800 by 360. The interior sum uses 180 per triangle.'],
        h: 'Set (n − 2) · 180 equal to 1800.',
        sol: ['(n − 2) · 180 = 1800.', 'Divide by 180: n − 2 = 10.', 'Add 2: n = 12.'], lvl: 2 },
      { t: '7.8', q: 'Find x in pentagon ABCDE.', f: f78q9,
        c: ['110', '470', '290', '108'],
        w: ['Sum = 540°. 100 + 115 + 90 + 125 = 430, and 540 − 430 = 110.',
          'That used 900° (5 · 180) as the sum. A pentagon has (5 − 2) · 180 = 540°.',
          'That used 720°, the hexagon sum. A pentagon has 540°.',
          '108° is each angle of a REGULAR pentagon. This pentagon is not regular.'],
        h: 'Find the pentagon’s angle sum. Subtract the angles you know.',
        sol: ['Sum = (5 − 2) · 180 = 540°.', 'Known angles: 100 + 115 + 90 + 125 = 430.', 'x = 540 − 430 = 110.'], lvl: 1 },
      { t: '7.8', q: 'Find m∠E in hexagon ABCDEF.', f: f78q10,
        c: ['130°', '60°', '90°', '120°'],
        w: ['Sum = 720°: 500 + (2x + 10) + (x + 30) = 720, so 3x = 180, x = 60, and m∠E = 2(60) + 10 = 130°.',
          '60 is x. Plug it in to get m∠E.',
          '90° is m∠F = 60 + 30. The question asks for ∠E.',
          '120° is each angle of a REGULAR hexagon. This hexagon is not regular.'],
        h: 'The six angles add to (6 − 2) · 180. Solve for x, then plug it in.',
        sol: ['Sum = (6 − 2) · 180 = 720°.', '125 + 130 + 110 + 135 = 500. So 500 + (2x + 10) + (x + 30) = 720.', '3x + 540 = 720 → 3x = 180 → x = 60.', 'm∠E = 2(60) + 10 = 130°.'], lvl: 2 },
      { t: '7.8', q: 'The exterior angles of pentagon ABCDE are 70°, 80°, 65°, 75°, and x°. Find x.', f: f78q11,
        c: ['70', '250', '110', '72'],
        w: ['Exterior angles add to 360°. 70 + 80 + 65 + 75 = 290, and 360 − 290 = 70.',
          'That used 540°, the INTERIOR sum. Exterior angles add to 360°.',
          '110° is the interior angle at E (180 − 70). The question asks for the exterior angle.',
          '72° is each exterior angle of a REGULAR pentagon (360 ÷ 5). This one is not regular.'],
        h: 'What do the exterior angles of any convex polygon add to?',
        sol: ['Exterior angle sum = 360°.', 'Known: 70 + 80 + 65 + 75 = 290.', 'x = 360 − 290 = 70.'], lvl: 1 },
      { t: '7.8', q: 'Each interior angle of a regular polygon is 5 times as big as each exterior angle. How many sides does it have?',
        c: ['12', '30', '10', '6'],
        w: ['Let the exterior be e. Interior + exterior = 180: 5e + e = 180, so e = 30 and n = 360 ÷ 30 = 12.',
          '30° is the exterior angle, not the number of sides.',
          'That used e = 180 ÷ 5 = 36. The interior AND exterior together make 180, so divide by 6.',
          '6 is the number of “parts” (5e + e). It is not n.'],
        h: 'Interior + exterior = 180°. Call the exterior angle e.',
        sol: ['5e + e = 180 → 6e = 180 → e = 30°.', 'n = 360 ÷ 30 = 12.', 'Check: interior = 150° = 5 · 30. ✓'], lvl: 2 },
      { t: '7.8', q: 'A student writes: “m∠1 + m∠2 + m∠3 + m∠4 + m∠5 = 360°” for the five exterior angles of a pentagon. Which reason is correct?', f: f78ext,
        c: ['If a polygon is convex, then its exterior angles, one at each corner, add to 360°.', 'If a convex polygon has n sides, then its interior angles add to (n − 2) · 180°.', 'If a figure is a triangle, then its angles add to 180°.', 'If two angles form a linear pair, then they are supplementary.'],
        w: ['This is the Polygon Exterior Angles Theorem. It matches the 360° sum of exterior angles.',
          'This is about INTERIOR angles. For a pentagon it gives 540°, not 360°.',
          'The figure is a pentagon, not a triangle.',
          'A linear pair links ONE interior and ONE exterior angle. It does not add up all five exterior angles.'],
        h: 'The equation adds exterior angles. Which theorem is about exterior angles?',
        sol: ['∠1 through ∠5 are exterior angles, one at each corner.', 'Reason: If a polygon is convex, then its exterior angles add to 360°.'], lvl: 1 },
      { t: '7.8', q: 'Honeycomb cells are shaped like regular hexagons. What is each interior angle of a regular hexagon?',
        c: ['120°', '60°', '720°', '108°'],
        w: ['Sum = (6 − 2) · 180 = 720°. Each angle = 720 ÷ 6 = 120°.',
          '60° is each EXTERIOR angle (360 ÷ 6).',
          '720° is the sum of all six angles. Divide by 6.',
          '108° is each angle of a regular PENTAGON (5 sides).'],
        h: 'Find the sum for 6 sides, then divide by 6.',
        sol: ['Sum = (6 − 2) · 180 = 720°.', 'Each angle = 720 ÷ 6 = 120°.'], lvl: 1 },
      { t: '7.8', q: 'Can a regular polygon have interior angles of 130° each?',
        c: ['No. The exterior angle would be 50°, and 360 ÷ 50 = 7.2 is not a whole number.', 'Yes. It would be a heptagon.', 'Yes. Any angle less than 180° works.', 'Yes. 360 ÷ 130 ≈ 2.8, so it has about 3 sides.'],
        w: ['n must be a whole number of sides. 7.2 sides is impossible, so no.',
          'A regular heptagon has angles of 900 ÷ 7 ≈ 128.6°, not 130°.',
          'n = 360 ÷ (180 − interior) must come out to a whole number. Many angles do not work.',
          'That divided 360 by the INTERIOR angle. Use the exterior angle, and a polygon cannot have “about” 3 sides.'],
        h: 'Find the exterior angle, then n. Is n a whole number?',
        sol: ['Exterior = 180 − 130 = 50°.', 'n = 360 ÷ 50 = 7.2.', 'A polygon cannot have 7.2 sides, so no regular polygon has 130° angles.'], lvl: 2 }
    ]
  };
})();
