/* asl.cool/geometry — Unit 5: Congruent Triangles (2026-12-11).
   Format: geometry-materials/FORMAT.md. Plain ES5. The small helpers below only build figures and proof tables. */
(function () {
  var R = Math.PI / 180;
  function r2(v) { return Math.round(v * 100) / 100; }
  function ov(s) { return '<span class="ov">' + s + '</span>'; }
  // triangle with angle a at the first point, angle b at the second point, and the base on the x-axis
  function tri(a, b, base) { var t = base * Math.sin(b * R) / Math.sin((a + b) * R); return [[0, 0], [base, 0], [r2(t * Math.cos(a * R)), r2(t * Math.sin(a * R))]]; }
  var ARCCOL = { 1: 'b', 2: 'a', 3: 'c' };
  /* two congruent triangles side by side. n1 = 'ABC', n2 = 'DEF' (n1[i] matches n2[i]).
     o.flip: '' (slide), 'h' (mirror left-right), 'v' (mirror up-down), 'r' (turn 180°)
     o.sides: [['AB', ticks]], o.angs: [['BAC', arcs, label on 1st, label on 2nd]], o.rt: ['ACB'], o.add: extra figure parts */
  function pair(n1, n2, pts, o) {
    o = o || {};
    var xs = [pts[0][0], pts[1][0], pts[2][0]], ys = [pts[0][1], pts[1][1], pts[2][1]];
    var mnx = Math.min.apply(null, xs), mxx = Math.max.apply(null, xs), mny = Math.min.apply(null, ys), mxy = Math.max.apply(null, ys);
    var gap = o.gap != null ? o.gap : 2.5, f = o.flip || '', P = {}, i, k;
    function mp(s) { var t = ''; for (var j = 0; j < s.length; j++) { var q = n1.indexOf(s.charAt(j)); t += q >= 0 ? n2.charAt(q) : s.charAt(j); } return t; }
    for (i = 0; i < 3; i++) {
      var x = pts[i][0], y = pts[i][1];
      P[n1.charAt(i)] = [x, y];
      P[n2.charAt(i)] = [r2((f === 'h' || f === 'r') ? 2 * mxx + gap - x : x - mnx + mxx + gap), r2((f === 'v' || f === 'r') ? mxy + mny - y : y)];
    }
    var F = { alt: o.alt, P: P, s: [n1 + n1.charAt(0), n2 + n2.charAt(0)] };
    if (o.sides) { F.tick = []; o.sides.forEach(function (t) { F.tick.push([t[0], t[1]]); F.tick.push([mp(t[0]), t[1]]); }); }
    if (o.angs) { F.ang = []; o.angs.forEach(function (t) { F.ang.push([t[0], t[2] || '', t[1], ARCCOL[t[1]]]); F.ang.push([mp(t[0]), t[3] || '', t[1], ARCCOL[t[1]]]); }); }
    if (o.rt) { F.rt = []; o.rt.forEach(function (t) { F.rt.push(t); F.rt.push(mp(t)); }); }
    if (o.add) for (k in o.add) F[k] = (F[k] || []).concat(o.add[k]);
    if (o.at) F.at = o.at;
    return F;
  }
  function pf(rows) {
    var h = '<table class="dt"><tr><th>Statements</th><th>Reasons</th></tr>';
    rows.forEach(function (r, i) { h += '<tr><td>' + (i + 1) + '. ' + r[0] + '</td><td>' + (i + 1) + '. ' + r[1] + '</td></tr>'; });
    return h + '</table>';
  }
  function cp(o, extra) { var n = {}, k; for (k in o) n[k] = o[k]; for (k in extra) n[k] = extra[k]; return n; }

  /* ---------- shapes ---------- */
  var S1 = [[0, 0], [5, 0], [1.5, 3.2]];       // scalene
  var S2 = [[0, 0], [5, 0], [3.8, 2.8]];       // another scalene
  var RT = [[0, 0], [4, 3], [4, 0]];           // right angle at the 3rd point; hypotenuse = 1st–2nd
  // bowtie: AD and BC cross at their midpoint E
  var BOWP = { A: [0, 0.5], B: [0.5, 3.5], E: [4, 2], D: [8, 3.5], C: [7.5, 0.5] };
  function bow(alt, add) { var F = { alt: alt, P: BOWP, s: ['AED', 'BEC', 'AB', 'DC'] }; for (var k in add) F[k] = add[k]; return F; }
  // kite: BD is the shared side; A on top, C on the bottom (mirror images)
  var KITEP = { B: [0, 0], D: [6.5, 0], A: [2, 2.6], C: [2, -2.6] };
  function kite(alt, add) { var F = { alt: alt, P: KITEP, s: ['BAD', 'BCD', 'BD'] }; for (var k in add) F[k] = add[k]; return F; }
  // isosceles triangle, apex A, base BC from (0,0) to (2h,0), base angles = b degrees
  function iso(b, half) { return { A: [half, r2(half * Math.tan(b * R))], B: [0, 0], C: [2 * half, 0] }; }

  /* ---------- 5.1 figures ---------- */
  var T50 = tri(50, 60, 5);
  var f51sum = { alt: 'Triangle ABC with angle A 50 degrees, angle B 60 degrees, and angle C 70 degrees.', P: { A: T50[0], B: T50[1], C: T50[2] }, s: ['ABCA'], ang: [['BAC', '50°'], ['ABC', '60°'], ['ACB', '70°']] };
  function ext(a, b, labs, alt) { // triangle with angle a at A and b at B; D extends AB past B
    var T = tri(a, b, 5);
    return { alt: alt, P: { A: T[0], B: T[1], C: T[2], D: [7.4, 0] }, s: ['ABD', 'BC', 'CA'], ang: [['BAC', labs[0]], ['ACB', labs[1]], ['CBD', labs[2]]] };
  }
  var f51ext = ext(45, 65, ['45°', '70°', '115°'], 'Triangle ABC with side AB extended past B to point D. Angle A is 45 degrees, angle C is 70 degrees, and exterior angle CBD is 115 degrees.');
  var f51ex3 = ext(50, 70, ['50°', '(x + 25)°', '(3x + 5)°'], 'Triangle ABC with side AB extended to D. Angle A is 50 degrees, angle C is x plus 25 degrees, and exterior angle CBD is 3x plus 5 degrees.');
  var T55 = tri(55, 75, 5);
  var f51q1 = { alt: 'Triangle ABC with angle A 55 degrees, angle B 75 degrees, and angle C x degrees.', P: { A: T55[0], B: T55[1], C: T55[2] }, s: ['ABCA'], ang: [['BAC', '55°'], ['ABC', '75°'], ['ACB', 'x°']] };
  var f51q2 = ext(35, 60, ['35°', '85°', 'x°'], 'Triangle ABC with side AB extended to D. Angle A is 35 degrees, angle C is 85 degrees, and exterior angle CBD is x degrees.');
  var f51q5 = { alt: 'Right triangle ABC with the right angle at B. Angle A is 34 degrees and angle C is x degrees.', P: { A: [0, 0], B: [5, 0], C: [5, 3.37] }, s: ['ABCA'], rt: ['ABC'], ang: [['BAC', '34°'], ['ACB', 'x°']] };
  var f51q7 = ext(40, 80, ['40°', '60°', '(2x + 10)°'], 'Triangle ABC with side AB extended to D. Angle A is 40 degrees, angle C is 60 degrees, and exterior angle CBD is 2x plus 10 degrees.');
  var f51q10 = { alt: 'Triangle ABC with angle A x plus 15 degrees, angle B x plus 25 degrees, and angle C 2x degrees.', P: { A: T50[0], B: T50[1], C: T50[2] }, s: ['ABCA'], ang: [['BAC', '(x + 15)°'], ['ABC', '(x + 25)°'], ['ACB', '(2x)°']] };
  var f51q11 = { alt: 'Triangle ABC with side BC extended past C to point D. Angle 1 is angle ACD, outside the triangle.', P: { B: [0, 0], C: [5, 0], A: [1.5, 3.2], D: [7.5, 0] }, s: ['BCD', 'CA', 'AB'], ang: [['ACD', '1']] };
  var f51q12 = ext(52, 50, ['(2x)°', '(3x)°', '130°'], 'Triangle ABC with side AB extended to D. Angle A is 2x degrees, angle C is 3x degrees, and exterior angle CBD is 130 degrees.');

  /* ---------- 5.2 figures ---------- */
  var f52main = pair('ABC', 'DEF', S1, { sides: [['AB', 1], ['BC', 2], ['CA', 3]], angs: [['BAC', 1], ['ABC', 2], ['ACB', 3]], alt: 'Triangles ABC and DEF. Matching sides have matching tick marks: AB and DE one tick, BC and EF two ticks, CA and FD three ticks. Matching angles have matching arcs: A and D one arc, B and E two arcs, C and F three arcs.' });
  var T40 = tri(40, 75, 5);
  var f52ex2 = pair('ABC', 'DEF', T40, { angs: [['BAC', 1, '40°'], ['ABC', 2, '75°']], alt: 'Triangles ABC and DEF. Angle A is 40 degrees and angle B is 75 degrees. Angle D has one arc like angle A, and angle E has two arcs like angle B.' });
  var f52q3 = pair('ABC', 'EFD', S2, { flip: 'h', sides: [['AB', 1], ['BC', 2], ['CA', 3]], alt: 'Triangle ABC and a flipped triangle with vertices E, F, and D. AB and EF have one tick. BC and FD have two ticks. CA and DE have three ticks.' });
  var f52q5 = pair('ABC', 'DEF', S1, { sides: [['AB', 1], ['CA', 2]], add: { sl: [['BC', '3x − 4', 1], ['EF', '11', 1]] }, alt: 'Congruent triangles ABC and DEF. BC is labeled 3x minus 4. EF is labeled 11.' });
  var T50b = tri(50, 60, 5);
  var f52q7 = pair('ABC', 'DEF', T50b, { angs: [['BAC', 1, '50°'], ['ABC', 2, '60°']], add: { ang: [['DFE', 'x°']] }, alt: 'Triangles ABC and DEF. Angle A is 50 degrees and angle B is 60 degrees. Angle D matches angle A with one arc. Angle E matches angle B with two arcs. Angle F is x degrees.' });
  var f52q12 = pair('RST', 'ZXY', S1, { flip: 'r', sides: [['RS', 1]], angs: [['SRT', 1], ['RST', 2]], alt: 'Triangle RST and a turned triangle with vertices Z, X, and Y. RS and ZX have one tick. Angles R and Z have one arc. Angles S and X have two arcs.' });

  /* ---------- 5.3 figures ---------- */
  var fSAS = pair('ABC', 'DEF', S1, { sides: [['AB', 1], ['BC', 2]], angs: [['ABC', 1]], alt: 'Triangles ABC and DEF. AB and DE have one tick. BC and EF have two ticks. Angles B and E have one arc.' });
  var fSSA = pair('ABC', 'DEF', S1, { sides: [['AB', 1], ['BC', 2]], angs: [['BAC', 1]], alt: 'Triangles ABC and DEF. AB and DE have one tick. BC and EF have two ticks. Angles A and D have one arc.' });
  var fBow = bow('Segments AD and BC cross at E, making triangles AEB and DEC. AE and DE have one tick. BE and CE have two ticks.', { tick: [['AE', 1], ['ED', 1], ['BE', 2], ['EC', 2]] });
  var fBowPlain = bow('Segments AD and BC cross at E, making triangles AEB and DEC.', {});
  var fKiteSAS = kite('Triangles ABD (top) and CBD (bottom) share side BD. AB and CB have one tick. Angles ABD and CBD have one arc.', { tick: [['BA', 1], ['BC', 1]], ang: [['ABD', '', 1, 'b'], ['CBD', '', 1, 'b']] });
  var f53q8 = pair('ABC', 'DEF', S1, { sides: [['AB', 1]], angs: [['ABC', 1]], alt: 'Triangles ABC and DEF. AB and DE have one tick. Angles B and E have one arc.' });
  var f53q9 = pair('ABC', 'DEF', S1, { sides: [['BC', 2]], angs: [['ABC', 1]], add: { sl: [['AB', '2x + 1'], ['DE', '11']] }, alt: 'Triangles ABC and DEF. AB is labeled 2x plus 1 and DE is labeled 11. BC and EF have two ticks. Angles B and E have one arc.' });
  var fPgram = { alt: 'Parallelogram ABCD with diagonal AC. AB and DC have parallel arrows and one tick each.', P: { A: [0, 0], B: [5, 0], C: [6.5, 3], D: [1.5, 3] }, s: ['ABCDA', 'AC'], par: [['AB', 1, 0.3], ['DC', 1, 0.3]], tick: [['AB', 1], ['DC', 1]], ang: [['BAC', '1'], ['DCA', '2']] };

  /* ---------- 5.4 figures ---------- */
  var ISO = { A: [3, 4.2], B: [0, 0], C: [6, 0] };
  var f54parts = { alt: 'Isosceles triangle ABC. The legs AB and AC have one tick each. BC is the base. The base angles B and C have one arc each.', P: ISO, s: ['ABCA'], tick: [['AB', 1], ['AC', 1]], ang: [['ABC', '', 1, 'b'], ['ACB', '', 1, 'b']], txt: [[0.6, 2.6, 'leg', 13, 'e'], [5.4, 2.6, 'leg', 13, 'e'], [3, -0.6, 'base', 13, 'e']] };
  var f54equi = { alt: 'Equilateral triangle ABC. All three sides have one tick. Each angle is 60 degrees.', P: { A: [0, 0], B: [5, 0], C: [2.5, 4.33] }, s: ['ABCA'], tick: [['AB', 1], ['BC', 1], ['CA', 1]], ang: [['BAC', '60°'], ['ABC', '60°'], ['ACB', '60°']] };
  function isoF(b, half, angs, alt, extra) { var F = { alt: alt, P: iso(b, half), s: ['ABCA'], tick: [['AB', 1], ['AC', 1]], ang: angs }; for (var k in extra) F[k] = extra[k]; return F; }
  var f54ex1 = isoF(70, 3, [['BAC', '40°']], 'Isosceles triangle ABC with AB and AC congruent. The vertex angle A is 40 degrees.', { scale: 1.3 });
  var f54ex3 = { alt: 'Triangle ABC with angles A and C marked congruent with one arc. AB is labeled 3x minus 2 and CB is labeled x plus 8.', P: { A: [0, 0], C: [6, 0], B: [3, 4] }, s: ['ACBA'], ang: [['CAB', '', 1, 'b'], ['ACB', '', 1, 'b']], sl: [['AB', '3x − 2'], ['CB', 'x + 8']] };
  var f54q1 = isoF(65, 3, [['ABC', '65°'], ['BAC', 'x°']], 'Isosceles triangle ABC with AB and AC congruent. Angle B is 65 degrees. Angle A is x degrees.');
  var f54q2 = isoF(50, 3, [['BAC', '80°'], ['ABC', 'x°']], 'Isosceles triangle ABC with AB and AC congruent. Vertex angle A is 80 degrees. Base angle B is x degrees.');
  var f54q4 = { alt: 'Triangle ABC with angles B and C marked congruent with one arc each. No sides are marked.', P: ISO, s: ['ABCA'], ang: [['ABC', '', 1, 'b'], ['ACB', '', 1, 'b']] };
  var f54q6 = isoF(55, 3, [['ABC', '(3x + 10)°'], ['ACB', '(5x − 20)°']], 'Isosceles triangle ABC with AB and AC congruent. Base angle B is 3x plus 10 degrees. Base angle C is 5x minus 20 degrees.');
  var f54q7 = isoF(72, 1.6, [['BAC', 'x°'], ['ABC', '(2x)°'], ['ACB', '(2x)°']], 'Isosceles triangle ABC with AB and AC congruent. Vertex angle A is x degrees. Each base angle is 2x degrees.', { scale: 1.6 });
  var I70 = iso(70, 2);
  var f54q9 = { alt: 'Isosceles triangle ABC with AB and AC congruent. Side CB is extended past B to point D. Exterior angle ABD is 110 degrees. Angle A is x degrees.', P: { A: I70.A, B: I70.B, C: I70.C, D: [-2, 0] }, s: ['DBC', 'BA', 'AC'], tick: [['AB', 1], ['AC', 1]], ang: [['ABD', '110°'], ['BAC', 'x°']] };
  var f54q11 = { alt: 'Triangle PQR with angles P and Q marked congruent with one arc each. QR is labeled 2x plus 1 and PR is labeled 15.', P: { P: [0, 0], Q: [6, 0], R: [3, 4] }, s: ['PQRP'], ang: [['QPR', '', 1, 'b'], ['PQR', '', 1, 'b']], sl: [['QR', '2x + 1'], ['PR', '15']] };

  /* ---------- 5.5 figures ---------- */
  var fSSS = pair('ABC', 'DEF', S2, { sides: [['AB', 1], ['BC', 2], ['CA', 3]], alt: 'Triangles ABC and DEF. AB and DE have one tick. BC and EF have two ticks. CA and FD have three ticks.' });
  var fKiteSSS = kite('Triangles ABD (top) and CBD (bottom) share side BD. AB and CB have one tick. AD and CD have two ticks.', { tick: [['BA', 1], ['BC', 1], ['AD', 2], ['CD', 2]] });
  var fRtParts = { alt: 'Right triangle ABC with the right angle at C. AB is the hypotenuse. AC and BC are the legs.', P: { A: RT[0], B: RT[1], C: RT[2] }, s: ['ABCA'], rt: ['ACB'], sl: [['AB', 'hypotenuse'], ['AC', 'leg'], ['BC', 'leg']] };
  var fHL = pair('ABC', 'DEF', RT, { rt: ['ACB'], sides: [['AB', 1], ['BC', 2]], alt: 'Right triangles ABC and DEF with right angles at C and F. Hypotenuses AB and DE have one tick. Legs BC and EF have two ticks.' });
  var fLL = pair('ABC', 'DEF', RT, { rt: ['ACB'], sides: [['AC', 1], ['BC', 2]], alt: 'Right triangles ABC and DEF with right angles at C and F. Legs AC and DF have one tick. Legs BC and EF have two ticks.' });
  var fIsoAlt = { alt: 'Triangle ABC with AB and AC marked congruent. Segment AD goes from A straight down to D on BC, with right angles at D.', P: { A: [3, 4.2], B: [0, 0], C: [6, 0], D: [3, 0] }, s: ['BDC', 'BA', 'AC', 'AD'], tick: [['AB', 1], ['AC', 1]], rt: ['ADB', 'ADC'] };
  var f55q8 = pair('ABC', 'DEF', RT, { rt: ['ACB'], sides: [['AC', 1]], alt: 'Right triangles ABC and DEF with right angles at C and F. Legs AC and DF have one tick.' });
  var f55q9 = pair('ABC', 'DEF', [[0, 0], [5.5, 0], [2.11, 2.13]], { add: { sl: [['AC', '6', -1], ['BC', '8', 1], ['AB', '2x − 1', 1], ['DF', '6', -1], ['EF', '8', 1], ['DE', '11', 1]] }, alt: 'Triangle ABC with sides AC 6, BC 8, and AB 2x minus 1. Triangle DEF with sides DF 6, EF 8, and DE 11.' });

  /* ---------- 5.6 figures ---------- */
  var fASA = pair('ABC', 'DEF', S1, { sides: [['AB', 1]], angs: [['BAC', 1], ['ABC', 2]], alt: 'Triangles ABC and DEF. Angles A and D have one arc. Angles B and E have two arcs. AB and DE have one tick.' });
  var fAAS = pair('ABC', 'DEF', S1, { sides: [['BC', 1]], angs: [['BAC', 1], ['ABC', 2]], alt: 'Triangles ABC and DEF. Angles A and D have one arc. Angles B and E have two arcs. BC and EF have one tick.' });
  var fAAA = pair('ABC', 'DEF', S1, { angs: [['BAC', 1], ['ABC', 2], ['ACB', 3]], alt: 'Triangles ABC and DEF. All three pairs of angles are marked congruent with one, two, and three arcs. No sides are marked.' });
  var f56q4 = pair('ABC', 'DEF', S2, { sides: [['CA', 1], ['BC', 2]], angs: [['BAC', 1]], alt: 'Triangles ABC and DEF. CA and FD have one tick. BC and EF have two ticks. Angles A and D have one arc.' });
  var fAmb = { alt: 'Point A with a ray to the right through C and D. Segment AB goes up from A. BC and BD have one tick each and are the same length. Triangle ABC is skinny and triangle ABD is wide.', P: { A: [0, 0], B: [3, 2], C: [1.5, 0], D: [4.5, 0] }, s: ['ACD', 'AB', 'BC', 'BD'], tick: [['BC', 1], ['BD', 1]], ang: [['BAD', '', 1, 'b']], at: { C: 's', D: 's' } };
  var fKiteASA = kite('Triangles ABD (top) and CBD (bottom) share side BD. Angles ABD and CBD have one arc. Angles ADB and CDB have two arcs.', { ang: [['ABD', '', 1, 'b'], ['CBD', '', 1, 'b'], ['ADB', '', 2, 'a'], ['CDB', '', 2, 'a']] });
  var fBowASA = bow('Segments AD and BC cross at E. Angles BAE and CDE have one arc. AE and DE have one tick.', { tick: [['AE', 1], ['ED', 1]], ang: [['BAE', '', 1, 'b'], ['CDE', '', 1, 'b']] });
  var fBowAAS = bow('Segments AD and BC cross at E. Angles ABE and DCE have one arc. AE and DE have one tick.', { tick: [['AE', 1], ['ED', 1]], ang: [['ABE', '', 1, 'b'], ['DCE', '', 1, 'b']] });
  var fRtAAS = pair('ABC', 'DEF', RT, { rt: ['ACB'], sides: [['AB', 1]], angs: [['BAC', 1]], alt: 'Right triangles ABC and DEF with right angles at C and F. Hypotenuses AB and DE have one tick. Angles A and D have one arc.' });
  var f56q8 = pair('ABC', 'DEF', S1, { sides: [['AB', 1]], angs: [['BAC', 1]], alt: 'Triangles ABC and DEF. Angles A and D have one arc. AB and DE have one tick.' });

  /* ---------- 5.7 figures ---------- */
  function pond(len) { return bow('Pond picture: segments AD and BC cross at E. AE and DE have one tick. BE and CE have two ticks. AB goes across the pond. DC is ' + len + ' meters.', { tick: [['AE', 1], ['ED', 1], ['BE', 2], ['EC', 2]], sl: [['DC', len + ' m']], txt: [[0.9, 2, 'pond', 13, 'e']] }); }
  var fPond45 = pond(45), fPond38 = pond(38);
  var T65 = tri(65, 75, 5);
  var f57q4 = pair('ABC', 'DEF', T65, { sides: [['AB', 1], ['BC', 2]], angs: [['ABC', 1]], add: { ang: [['ACB', '(2x + 6)°'], ['DFE', '40°']] }, alt: 'Triangles ABC and DEF marked congruent by SAS. Angle C is 2x plus 6 degrees. Angle F is 40 degrees.' });
  var fKiteAng = kite('Triangles ABD and CBD share side BD. AB and CB have one tick. AD and CD have two ticks. Angle BAD is 4x plus 6 degrees. Angle BCD is 3x plus 29 degrees.', { tick: [['BA', 1], ['BC', 1], ['AD', 2], ['CD', 2]], ang: [['BAD', '(4x + 6)°'], ['BCD', '(3x + 29)°']] });
  var fPole = { alt: 'A pole PB stands straight up at B, with right angles at B. Wires go from the top P to points A and C on the ground. AB and BC have one tick each.', P: { P: [0, 4], B: [0, 0], A: [-3, 0], C: [3, 0] }, s: ['ABC', 'PB', ['PA', 'e'], ['PC', 'e']], rt: ['PBA', 'PBC'], tick: [['AB', 1], ['BC', 1]] };

  /* ---------- 5.8 figures ---------- */
  var gRight = { alt: 'Coordinate plane with a right triangle at O(0, 0), A(6, 0), and B(0, 4). The right angle is at the origin.', grid: [-1, 7, -1, 5], P: { O: [0, 0], A: [6, 0], B: [0, 4] }, L: { O: 'O(0, 0)', A: 'A(6, 0)', B: 'B(0, 4)' }, poly: [['OAB', 'a']], rt: ['AOB'], at: { O: 'sw' } };
  var gSSS = { alt: 'Coordinate plane with triangle ABC at A(1, 1), B(5, 1), C(1, 4) and triangle DEF at D(−2, −1), E(−2, −5), F(−5, −1).', grid: [-6, 6, -6, 5], P: { A: [1, 1], B: [5, 1], C: [1, 4], D: [-2, -1], E: [-2, -5], F: [-5, -1] }, poly: [['ABC', 'a'], ['DEF', 'b']] };
  var gIso = { alt: 'Coordinate plane with triangle O(0, 0), P(8, 0), Q(4, 3).', grid: [-1, 9, -1, 4], P: { O: [0, 0], P: [8, 0], Q: [4, 3] }, L: { O: 'O(0, 0)', P: 'P(8, 0)', Q: 'Q(4, 3)' }, poly: [['OPQ', 'a']], at: { O: 'sw', P: 'se' } };
  var gRect = { alt: 'Coordinate plane with rectangle O(0, 0), A(6, 0), B(6, 4), C(0, 4) and its diagonals OB and AC crossing at M(3, 2).', grid: [-1, 7, -1, 5], P: { O: [0, 0], A: [6, 0], B: [6, 4], C: [0, 4], M: [3, 2] }, L: { O: 'O(0, 0)', A: 'A(6, 0)', B: 'B(6, 4)', C: 'C(0, 4)', M: 'M' }, s: ['OABCO', ['OB', 'e'], ['AC', 'e']], at: { O: 'sw', A: 'se', B: 'ne', C: 'nw', M: 'n' } };
  var g58q3 = { alt: 'Coordinate plane with right triangle A(−4, −3), B(2, −3), C(2, 5). The right angle is at B.', grid: [-5, 4, -4, 6], P: { A: [-4, -3], B: [2, -3], C: [2, 5] }, poly: [['ABC', 'a']], rt: ['ABC'] };
  var g58q4 = { alt: 'Coordinate plane with triangle J(−5, 1), K(−1, 1), L(−5, 4) and triangle M(1, −1), N(4, −1), P(1, −5).', grid: [-6, 6, -6, 5], P: { J: [-5, 1], K: [-1, 1], L: [-5, 4], M: [1, -1], N: [4, -1], P: [1, -5] }, poly: [['JKL', 'a'], ['MNP', 'b']] };
  var g58q9 = { alt: 'Coordinate plane with right triangle A(0, 0), B(4, 0), C(0, 3).', grid: [-6, 6, -2, 5], P: { A: [0, 0], B: [4, 0], C: [0, 3] }, L: { A: 'A(0, 0)', B: 'B(4, 0)', C: 'C(0, 3)' }, poly: [['ABC', 'a']], rt: ['BAC'], at: { A: 'sw', C: 'w' } };

  /* ---------- 5.9 figures ---------- */
  function onC(deg, r) { return [r2(r * Math.cos(deg * R)), r2(r * Math.sin(deg * R))]; }
  // overlapping triangles ACE and DBF on one line A-B-C-D (AB = CD = 2, BC = 4)
  var OVP = { A: [0, 0], B: [2, 0], C: [6, 0], D: [8, 0], E: [5.5, 3], F: [2.5, 3] };
  function over(alt, add) { var F = { alt: alt, P: OVP, s: ['ABCD', 'AE', 'CE', 'DF', 'BF'], at: { A: 'sw', B: 's', C: 's', D: 'se', E: 'n', F: 'n' } }; for (var k in add) F[k] = add[k]; return F; }
  var OVM = { tick: [['AE', 1], ['DF', 1], ['AB', 2], ['CD', 2]], ang: [['CAE', '', 1, 'b'], ['BDF', '', 1, 'b']] };
  var fOver = over('Points A, B, C, and D are on a line in that order. Triangles ACE and DBF overlap. AE and DF have one tick. AB and CD have two ticks. Angles A and D have one arc.', OVM);
  var fOverX = over('Overlapping triangles ACE and DBF on line ABCD. AE and DF have one tick. AB and CD have two ticks. Angles A and D have one arc. CE is labeled 2x plus 3. BF is labeled 4x minus 9.', cp(OVM, { sl: [['CE', '2x + 3'], ['BF', '4x − 9']] }));
  var fOverSep = pair('ACE', 'DBF', [OVP.A, OVP.C, OVP.E], { flip: 'h', sides: [['AE', 1], ['AC', 2]], angs: [['CAE', 1]], alt: 'The two overlapping triangles pulled apart: triangle ACE and its mirror image, triangle DBF. AE and DF have one tick. AC and DB have two ticks. Angles A and D have one arc.' });
  // two triangles that share the angle at A: B, D on one ray and C, E on the other (AB = AC = 4, BD = CE = 3)
  var SHP = { A: [4, 7] }; SHP.B = [r2(4 + 4 * Math.cos(245 * R)), r2(7 + 4 * Math.sin(245 * R))]; SHP.D = [r2(4 + 7 * Math.cos(245 * R)), r2(7 + 7 * Math.sin(245 * R))];
  SHP.C = [r2(8 - SHP.B[0]), SHP.B[1]]; SHP.E = [r2(8 - SHP.D[0]), SHP.D[1]];
  var fShare = { alt: 'Point A at the top. B and D are on one side going down to the left. C and E are on the other side going down to the right. Segments BE and CD cross, making overlapping triangles ABE and ACD. AB and AC have one tick. BD and CE have two ticks.', P: SHP, s: ['ABD', 'ACE', 'BE', 'CD'], tick: [['AB', 1], ['AC', 1], ['BD', 2], ['CE', 2]], at: { B: 'w', C: 'e', D: 'sw', E: 'se' } };
  // trapezoid-shaped picture: triangles ABC and BAD share side AB
  var TZP = { A: [0, 0], B: [6, 0], D: [1, 3.5], C: [5, 3.5] };
  var fTrap = { alt: 'Triangles ABC and BAD overlap and share the bottom side AB. AD and BC have one tick. AC and BD have two ticks.', P: TZP, s: ['DABC', 'AC', 'BD'], tick: [['AD', 1], ['BC', 1], ['AC', 2], ['BD', 2]] };
  var fTrapAng = { alt: 'Triangles DAB and CBA overlap and share the bottom side AB. AD and BC have one tick. Angles DAB and CBA have one arc. Angle BDA is 2x minus 10 degrees. Angle ACB is x plus 30 degrees.', P: TZP, s: ['DABC', 'AC', 'BD'], tick: [['AD', 1], ['BC', 1]], ang: [['DAB', '', 1, 'b'], ['CBA', '', 1, 'b'], ['BDA', '(2x − 10)°'], ['ACB', '(x + 30)°']] };
  // circles (radius 3, center O)
  var fIsoC = { alt: 'Circle with center O. A and B are on the circle. Triangle OAB is drawn. Angle AOB is 110 degrees.', P: { O: [0, 0], A: onC(215, 3), B: onC(-35, 3) }, s: ['OA', 'OB', 'AB'], c: [['O', 3, 'e']], ang: [['AOB', '110°']], at: { O: 'n' } };
  var fDiam = { alt: 'Circle with center O. Diameters AC and BD cross at O. Chords AB and CD make triangles AOB and COD.', P: { O: [0, 0], A: onC(160, 3), B: onC(50, 3), C: onC(-20, 3), D: onC(230, 3) }, s: ['AOC', 'BOD', 'AB', 'CD'], c: [['O', 3, 'e']], at: { O: 'n' } };
  var MIDP = { O: [0, 0], A: onC(-140, 3), B: onC(-40, 3) }; MIDP.M = [0, MIDP.A[1]];
  var fMid = { alt: 'Circle with center O. A and B are on the circle. Chord AB has midpoint M. AM and MB have one tick. Segments OA, OB, and OM are drawn.', P: MIDP, s: ['AMB', 'OA', 'OB', 'OM'], c: [['O', 3, 'e']], tick: [['AM', 1], ['MB', 1]], at: { O: 'n', M: 's' } };
  var fMidX = cp(fMid, { alt: 'Circle with center O. Chord AB has midpoint M. AM and MB have one tick. Segments OA, OB, and OM are drawn. Angle AOM is marked 1. Angle BOM is marked 2.', ang: [['AOM', '1'], ['BOM', '2']] });
  GEO.U[5] = {
    lessons: [
      /* ===================== 5.1 ===================== */
      { id: '5.1', h: 'Angles of Triangles',
        goal: 'Classify triangles and find missing angles with the Triangle Sum Theorem and the Exterior Angle Theorem.',
        b: [
          'Classify a triangle by its <b>sides</b>: <b>scalene</b> (no congruent sides), <b>isosceles</b> (at least two congruent sides), or <b>equilateral</b> (three congruent sides).',
          'Classify a triangle by its <b>angles</b>: <b>acute</b> (all angles less than 90°), <b>right</b> (one 90° angle), <b>obtuse</b> (one angle more than 90°), or <b>equiangular</b> (all angles congruent).',
          { t: '<b>Triangle Sum Theorem</b>: the three angles of a triangle add up to <b>180°</b>. Here, 50° + 60° + 70° = 180°.', f: f51sum },
          { t: 'An <b>exterior angle</b> is made by one side of a triangle and the extension of another side. It sits outside the triangle. Here, ∠CBD is an exterior angle.', f: f51ext },
          'The <b>remote interior angles</b> are the two angles inside the triangle that are NOT next to the exterior angle. For ∠CBD, they are ∠A and ∠C.',
          '<b>Exterior Angle Theorem</b>: an exterior angle equals the SUM of its two remote interior angles. In the picture, 45° + 70° = 115°.',
          'In a right triangle, the two acute angles add up to 90°. They are <b>complementary</b>.'
        ],
        ex: [
          { q: 'A triangle has angles of 48° and 67°. Find the third angle.',
            steps: ['The three angles add up to 180°.', 'Add the two you know: 48° + 67° = 115°.', 'Subtract from 180°: 180° − 115° = 65°.'],
            a: 'The third angle is 65°.' },
          { q: 'Find m∠CBD.', f: f51ext,
            steps: ['∠CBD is an exterior angle. Its remote interior angles are ∠A and ∠C.', 'Exterior Angle Theorem: m∠CBD = 45° + 70°.', 'm∠CBD = 115°.'],
            a: 'm∠CBD = 115°' },
          { q: 'Find x. Then find m∠CBD.', f: f51ex3,
            steps: ['Exterior angle = sum of the two remote interior angles.', '3x + 5 = 50 + (x + 25), so 3x + 5 = x + 75.', 'Subtract x: 2x + 5 = 75. Subtract 5: 2x = 70. Divide by 2: x = 35.', 'Plug in: 3(35) + 5 = 110. Check: 50 + 60 = 110. ✓'],
            a: 'x = 35, so m∠CBD = 110°' }
        ],
        tips: ['Exterior angle? ADD the two far-away inside angles. Do not subtract from 180°.'] },

      /* ===================== 5.2 ===================== */
      { id: '5.2', h: 'Congruent Polygons',
        goal: 'Use a congruence statement to name matching sides and angles, and use the Third Angles Theorem.',
        b: [
          'Two figures are <b>congruent</b> (≅) when they have the same size and the same shape. One can slide, flip, or turn to land exactly on the other.',
          'Matching parts are called <b>corresponding parts</b>. Corresponding sides are congruent. Corresponding angles are congruent.',
          { t: 'A <b>congruence statement</b> lists matching vertices in the same order. △ABC ≅ △DEF means A ↔ D, B ↔ E, and C ↔ F.', f: f52main },
          'Read side pairs from the statement: ' + ov('AB') + ' ≅ ' + ov('DE') + ', ' + ov('BC') + ' ≅ ' + ov('EF') + ', and ' + ov('AC') + ' ≅ ' + ov('DF') + '.',
          '<b>Tick marks</b> show congruent sides. <b>Arcs</b> show congruent angles. The same number of marks means a match.',
          '<b>Third Angles Theorem</b>: if two angles of one triangle are congruent to two angles of another triangle, then the third angles are congruent too.',
          'The same idea works for any polygon. ABCD ≅ WXYZ means A ↔ W, B ↔ X, C ↔ Y, and D ↔ Z.'
        ],
        ex: [
          { q: '△PQR ≅ △XYZ. Name the side congruent to ' + ov('QR') + ' and the angle congruent to ∠R.',
            steps: ['Line up the letters: P ↔ X, Q ↔ Y, R ↔ Z.', ov('QR') + ' uses the 2nd and 3rd letters. The 2nd and 3rd letters of XYZ are Y and Z.', '∠R uses the 3rd letter. The 3rd letter of XYZ is Z.'],
            a: ov('QR') + ' ≅ ' + ov('YZ') + ' and ∠R ≅ ∠Z' },
          { q: 'Find m∠F.', f: f52ex2,
            steps: ['In △ABC: m∠C = 180° − 40° − 75° = 65°.', 'Two angles of △DEF match two angles of △ABC.', 'Third Angles Theorem: ∠F ≅ ∠C.'],
            a: 'm∠F = 65°' },
          { q: '△ABC ≅ △DEF. AB = 2x + 1 and DE = 9. Find x.',
            steps: [ov('AB') + ' and ' + ov('DE') + ' are corresponding sides, so they are equal.', '2x + 1 = 9', 'Subtract 1: 2x = 8. Divide by 2: x = 4.'],
            a: 'x = 4' }
        ],
        tips: ['Point to the letters: 1st matches 1st, 2nd matches 2nd, 3rd matches 3rd.'] },

      /* ===================== 5.3 ===================== */
      { id: '5.3', h: 'Proving Triangles Congruent by SAS',
        goal: 'Use SAS (two sides and the included angle) to prove two triangles are congruent.',
        b: [
          '<b>SAS (Side-Angle-Side)</b>: if two sides and the <b>included angle</b> of one triangle are congruent to two sides and the included angle of another triangle, then the triangles are congruent.',
          'The <b>included angle</b> is the angle BETWEEN the two sides. Its vertex is the point where the two sides meet. ∠B is included between ' + ov('AB') + ' and ' + ov('BC') + '.',
          { t: 'Here, ' + ov('AB') + ' ≅ ' + ov('DE') + ', ∠B ≅ ∠E, and ' + ov('BC') + ' ≅ ' + ov('EF') + '. The angle is in the middle, so △ABC ≅ △DEF by SAS.', f: fSAS },
          'If the angle is NOT between the two sides, that is SSA. SSA does NOT prove triangles congruent.',
          { t: 'Look for free parts. <b>Vertical angles</b> are congruent, so ∠AEB ≅ ∠DEC. With the marked sides, △AEB ≅ △DEC by SAS.', f: fBow },
          'A side that two triangles share is congruent to itself. The reason is the <b>Reflexive Property of Congruence</b>.'
        ],
        ex: [
          { q: 'In △PQR, which angle is included between ' + ov('PQ') + ' and ' + ov('QR') + '?',
            steps: ['Find the letter that both sides share.', ov('PQ') + ' and ' + ov('QR') + ' both have Q.'],
            a: '∠Q (also called ∠PQR)' },
          { q: 'Given: E is the midpoint of ' + ov('AD') + ' and of ' + ov('BC') + '. Prove: △AEB ≅ △DEC.', f: fBowPlain,
            steps: ['E is the midpoint of ' + ov('AD') + ', so ' + ov('AE') + ' ≅ ' + ov('DE') + '.', 'E is the midpoint of ' + ov('BC') + ', so ' + ov('BE') + ' ≅ ' + ov('CE') + '.', '∠AEB and ∠DEC are vertical angles, so they are congruent.', 'The angle at E is between the two sides in each triangle. Use SAS.'],
            a: pf([['E is the midpoint of ' + ov('AD') + ' and of ' + ov('BC') + '.', 'Given'], [ov('AE') + ' ≅ ' + ov('DE') + ', ' + ov('BE') + ' ≅ ' + ov('CE'), 'Definition of midpoint'], ['∠AEB ≅ ∠DEC', 'Vertical Angles Congruence Theorem'], ['△AEB ≅ △DEC', 'SAS']]) },
          { q: 'Given: ' + ov('AB') + ' ≅ ' + ov('CB') + ' and ∠ABD ≅ ∠CBD. Prove: △ABD ≅ △CBD.', f: fKiteSAS,
            steps: ['Both parts are given.', 'The triangles share ' + ov('BD') + '. It is congruent to itself.', '∠B is between ' + ov('AB') + ' and ' + ov('BD') + ' (and between ' + ov('CB') + ' and ' + ov('BD') + '). Use SAS.'],
            a: pf([[ov('AB') + ' ≅ ' + ov('CB') + ', ∠ABD ≅ ∠CBD', 'Given'], [ov('BD') + ' ≅ ' + ov('BD'), 'Reflexive Property of Congruence'], ['△ABD ≅ △CBD', 'SAS']]) }
        ],
        tips: ['Walk around the triangle: side, then the corner where it meets the next side, then that next side. That is S-A-S.'] },

      /* ===================== 5.4 ===================== */
      { id: '5.4', h: 'Isosceles and Equilateral Triangles',
        goal: 'Use the Base Angles Theorem and its converse to find missing sides and angles.',
        b: [
          { t: 'An <b>isosceles triangle</b> has at least two congruent sides, called <b>legs</b>. The third side is the <b>base</b>.', f: f54parts },
          'The <b>vertex angle</b> is between the two legs. The two <b>base angles</b> touch the base.',
          '<b>Base Angles Theorem</b>: if two sides of a triangle are congruent, then the angles opposite them are congruent.',
          '<b>Converse of the Base Angles Theorem</b>: if two angles of a triangle are congruent, then the sides opposite them are congruent.',
          '“Opposite” means across the triangle. The angle opposite a side does not touch that side.',
          { t: 'An <b>equilateral</b> triangle is also <b>equiangular</b>. Each angle is 180° ÷ 3 = 60°. An equiangular triangle is also equilateral.', f: f54equi }
        ],
        ex: [
          { q: 'Find the measure of each base angle.', f: f54ex1,
            steps: ['The base angles are congruent. Call each one b.', '40 + b + b = 180, so 40 + 2b = 180.', 'Subtract 40: 2b = 140. Divide by 2: b = 70.'],
            a: 'Each base angle is 70°.' },
          { q: 'An isosceles triangle has a base angle of 52°. Find the vertex angle.',
            steps: ['Both base angles are 52°.', 'Add them: 52° + 52° = 104°.', 'Subtract from 180°: 180° − 104° = 76°.'],
            a: 'The vertex angle is 76°.' },
          { q: '∠A ≅ ∠C. Find AB.', f: f54ex3,
            steps: ['The side opposite ∠A is ' + ov('CB') + '. The side opposite ∠C is ' + ov('AB') + '.', 'Converse of the Base Angles Theorem: AB = CB, so 3x − 2 = x + 8.', 'Subtract x: 2x − 2 = 8. Add 2: 2x = 10. So x = 5.', 'Plug in: AB = 3(5) − 2 = 13.'],
            a: 'x = 5, so AB = 13' }
        ],
        tips: ['Base angles are the two angles that touch the base, not the angle at the top.'] },

      /* ===================== 5.5 ===================== */
      { id: '5.5', h: 'Proving Triangles Congruent by SSS and HL',
        goal: 'Use SSS for any triangles and HL for right triangles to prove triangles congruent.',
        b: [
          { t: '<b>SSS (Side-Side-Side)</b>: if three sides of one triangle are congruent to three sides of another triangle, then the triangles are congruent.', f: fSSS },
          'Three side lengths lock a triangle’s shape. That is why bridges and roof frames are built from triangles.',
          { t: 'Shared sides count. Here ' + ov('BD') + ' is in both triangles. ' + ov('BD') + ' ≅ ' + ov('BD') + ' by the Reflexive Property, so △ABD ≅ △CBD by SSS.', f: fKiteSSS },
          { t: 'In a right triangle, the <b>hypotenuse</b> is the side across from the right angle. It is the longest side. The other two sides are the <b>legs</b>.', f: fRtParts },
          { t: '<b>HL (Hypotenuse-Leg)</b>: if the hypotenuse and one leg of a right triangle are congruent to the hypotenuse and one leg of another right triangle, then the triangles are congruent.', f: fHL },
          'HL works ONLY for right triangles. You must know both triangles have a right angle.',
          'Know both legs of two right triangles? The right angle is between them, so that is SAS.'
        ],
        ex: [
          { q: 'Given: ' + ov('AB') + ' ≅ ' + ov('CB') + ' and ' + ov('AD') + ' ≅ ' + ov('CD') + '. Prove: △ABD ≅ △CBD.', f: fKiteSSS,
            steps: ['Two pairs of sides are given.', 'The third pair is the shared side ' + ov('BD') + '.', 'Three pairs of congruent sides: SSS.'],
            a: pf([[ov('AB') + ' ≅ ' + ov('CB') + ', ' + ov('AD') + ' ≅ ' + ov('CD'), 'Given'], [ov('BD') + ' ≅ ' + ov('BD'), 'Reflexive Property of Congruence'], ['△ABD ≅ △CBD', 'SSS']]) },
          { q: 'Given: ' + ov('AB') + ' ≅ ' + ov('AC') + ' and ' + ov('AD') + ' ⊥ ' + ov('BC') + '. Prove: △ADB ≅ △ADC.', f: fIsoAlt,
            steps: ['Perpendicular lines make right angles, so ∠ADB and ∠ADC are right angles. Both triangles are right triangles.', 'The hypotenuses are ' + ov('AB') + ' and ' + ov('AC') + '. They are given congruent.', 'The shared leg ' + ov('AD') + ' is congruent to itself.', 'Hypotenuse and leg: HL.'],
            a: pf([[ov('AB') + ' ≅ ' + ov('AC') + ', ' + ov('AD') + ' ⊥ ' + ov('BC'), 'Given'], ['∠ADB and ∠ADC are right angles.', 'Definition of perpendicular lines'], [ov('AD') + ' ≅ ' + ov('AD'), 'Reflexive Property of Congruence'], ['△ADB ≅ △ADC', 'HL']]) },
          { q: '△ABC has sides AB = 4, BC = 6, and AC = 7. △PQR has sides PQ = 4, QR = 6, and PR = 7. Are the triangles congruent?',
            steps: ['Match the sides: AB = PQ = 4, BC = QR = 6, AC = PR = 7.', 'All three pairs of sides are congruent.'],
            a: 'Yes. △ABC ≅ △PQR by SSS.' }
        ],
        tips: ['HL checklist: right angle? hypotenuse? one leg? All three yes means HL.'] },

      /* ===================== 5.6 ===================== */
      { id: '5.6', h: 'Proving Triangles Congruent by ASA and AAS',
        goal: 'Use ASA and AAS to prove triangles congruent, and explain why SSA and AAA do not work.',
        b: [
          { t: '<b>ASA (Angle-Side-Angle)</b>: if two angles and the <b>included side</b> of one triangle are congruent to two angles and the included side of another triangle, then the triangles are congruent.', f: fASA },
          'The <b>included side</b> is the side BETWEEN the two angles. Its endpoints are the two vertices. ' + ov('AB') + ' is included between ∠A and ∠B.',
          { t: '<b>AAS (Angle-Angle-Side)</b>: two angles and a side that is NOT between them. The side must be in the same place in both triangles.', f: fAAS },
          'AAS works because of the Third Angles Theorem. If two angles match, the third angles match too. Then you have ASA.',
          { t: '<b>SSA does NOT work.</b> Here ' + ov('BC') + ' ≅ ' + ov('BD') + ', ' + ov('AB') + ' is shared, and ∠A is shared. But △ABC and △ABD are clearly different.', f: fAmb },
          '<b>AAA does NOT work.</b> Triangles with the same angles can be different sizes, like a small photo and a poster of the same picture.',
          'The five tests that work: <b>SSS, SAS, ASA, AAS, and HL</b> (HL is for right triangles only).'
        ],
        ex: [
          { q: 'Which test proves △ABC ≅ △DEF?', f: fAAS,
            steps: ['The marked angles are ∠A and ∠B.', 'The marked side is ' + ov('BC') + '. The side between ∠A and ∠B is ' + ov('AB') + ', so ' + ov('BC') + ' is not included.', 'Angle, angle, and a side that is not between them: AAS.'],
            a: 'AAS' },
          { q: 'Given: ∠ABD ≅ ∠CBD and ∠ADB ≅ ∠CDB. Prove: △ABD ≅ △CBD.', f: fKiteASA,
            steps: ['Two pairs of angles are given.', 'The shared side ' + ov('BD') + ' is congruent to itself.', ov('BD') + ' runs from vertex B to vertex D, so it is between the two angles. Use ASA.'],
            a: pf([['∠ABD ≅ ∠CBD, ∠ADB ≅ ∠CDB', 'Given'], [ov('BD') + ' ≅ ' + ov('BD'), 'Reflexive Property of Congruence'], ['△ABD ≅ △CBD', 'ASA']]) },
          { q: 'Given: ∠ABE ≅ ∠DCE and ' + ov('AE') + ' ≅ ' + ov('DE') + '. Prove: △AEB ≅ △DEC.', f: fBowAAS,
            steps: ['One angle pair and one side pair are given.', '∠AEB and ∠DEC are vertical angles, so they are congruent.', 'The angles are at B and E. The side ' + ov('AE') + ' is not between B and E. Use AAS.'],
            a: pf([['∠ABE ≅ ∠DCE, ' + ov('AE') + ' ≅ ' + ov('DE'), 'Given'], ['∠AEB ≅ ∠DEC', 'Vertical Angles Congruence Theorem'], ['△AEB ≅ △DEC', 'AAS']]) }
        ],
        tips: ['Check the middle letter. In ASA, the side connects the two angle vertices. In AAS, it does not.'] },

      /* ===================== 5.7 ===================== */
      { id: '5.7', h: 'Using Congruent Triangles (CPCTC)',
        goal: 'Prove triangles congruent first, then use CPCTC to show that other parts are congruent.',
        b: [
          '<b>CPCTC</b> stands for <b>Corresponding Parts of Congruent Triangles are Congruent</b>.',
          'Once two triangles are proved congruent, EVERY pair of matching sides and angles is congruent.',
          'The order matters. First prove the triangles congruent (SSS, SAS, ASA, AAS, or HL). Then use CPCTC.',
          'CPCTC can be a reason only AFTER a step that says the triangles are congruent.',
          { t: 'Real life: to measure across a pond, pick a point E on dry land. Walk the same distances past E to make D and C. Then △AEB ≅ △DEC by SAS, so AB = DC. Measure DC on dry land!', f: fPond45 },
          'After CPCTC you can often say more: a point is a midpoint, a segment bisects an angle, or lines are parallel.'
        ],
        ex: [
          { q: 'Given: E is the midpoint of ' + ov('AD') + ' and of ' + ov('BC') + '. Prove: ' + ov('AB') + ' ≅ ' + ov('DC') + '.', f: fBowPlain,
            steps: ['First prove △AEB ≅ △DEC by SAS (midpoints give two pairs of sides, vertical angles give the angle).', 'Then ' + ov('AB') + ' and ' + ov('DC') + ' are corresponding sides.', 'Use CPCTC.'],
            a: pf([['E is the midpoint of ' + ov('AD') + ' and of ' + ov('BC') + '.', 'Given'], [ov('AE') + ' ≅ ' + ov('DE') + ', ' + ov('BE') + ' ≅ ' + ov('CE'), 'Definition of midpoint'], ['∠AEB ≅ ∠DEC', 'Vertical Angles Congruence Theorem'], ['△AEB ≅ △DEC', 'SAS'], [ov('AB') + ' ≅ ' + ov('DC'), 'CPCTC']]) },
          { q: 'Given: ' + ov('AB') + ' ≅ ' + ov('CB') + ' and ' + ov('AD') + ' ≅ ' + ov('CD') + '. Prove: ' + ov('BD') + ' bisects ∠ABC.', f: fKiteSSS,
            steps: ['Prove △ABD ≅ △CBD by SSS (the third side ' + ov('BD') + ' is shared).', 'CPCTC: ∠ABD ≅ ∠CBD.', 'A segment that splits an angle into two congruent angles bisects it.'],
            a: pf([[ov('AB') + ' ≅ ' + ov('CB') + ', ' + ov('AD') + ' ≅ ' + ov('CD'), 'Given'], [ov('BD') + ' ≅ ' + ov('BD'), 'Reflexive Property of Congruence'], ['△ABD ≅ △CBD', 'SSS'], ['∠ABD ≅ ∠CBD', 'CPCTC'], [ov('BD') + ' bisects ∠ABC.', 'Definition of angle bisector']]) },
          { q: 'In the pond picture, DC = 45 m. How wide is the pond from A to B?', f: fPond45,
            steps: ['The marks show ' + ov('AE') + ' ≅ ' + ov('DE') + ' and ' + ov('BE') + ' ≅ ' + ov('CE') + '. Vertical angles at E are congruent.', '△AEB ≅ △DEC by SAS.', 'CPCTC: AB = DC.'],
            a: 'AB = 45 m' }
        ],
        tips: ['Think “triangles first, then parts.” CPCTC always comes after the congruence step.'] },

      /* ===================== 5.8 ===================== */
      { id: '5.8', h: 'Coordinate Proofs',
        goal: 'Place figures on a coordinate plane and use distance, midpoint, and slope to prove facts about them.',
        b: [
          'A <b>coordinate proof</b> uses the coordinate plane and formulas to prove something about a figure.',
          { t: 'Place the figure so the math is easy. Put a vertex at the origin (0, 0) and a side on an axis.', f: gRight },
          '<b>Distance formula</b>: d = √((x<sub>2</sub> − x<sub>1</sub>)² + (y<sub>2</sub> − y<sub>1</sub>)²). Use it to show that sides are congruent.',
          'A horizontal or vertical side is easier. Just subtract the x-values or the y-values.',
          '<b>Midpoint formula</b>: M = ((x<sub>1</sub> + x<sub>2</sub>) ÷ 2, (y<sub>1</sub> + y<sub>2</sub>) ÷ 2). Use it to show a point is a midpoint or that segments bisect each other.',
          '<b>Slope</b>: m = (y<sub>2</sub> − y<sub>1</sub>) ÷ (x<sub>2</sub> − x<sub>1</sub>). Slopes that multiply to −1 make a right angle. Equal slopes mean parallel sides.',
          'To prove two triangles congruent on a grid, find all three side lengths of each. If they match, use SSS.'
        ],
        ex: [
          { q: 'Prove △ABC ≅ △DEF.', f: gSSS,
            steps: ['AB is horizontal: 5 − 1 = 4. DE is vertical: −1 − (−5) = 4.', 'AC is vertical: 4 − 1 = 3. DF is horizontal: −2 − (−5) = 3.', 'BC = √((5 − 1)² + (1 − 4)²) = √(16 + 9) = √25 = 5.', 'EF = √((−5 − (−2))² + (−1 − (−5))²) = √(9 + 16) = √25 = 5.'],
            a: 'AB = DE = 4, AC = DF = 3, BC = EF = 5, so △ABC ≅ △DEF by SSS.' },
          { q: 'Prove △OPQ is isosceles.', f: gIso,
            steps: ['OQ = √((4 − 0)² + (3 − 0)²) = √(16 + 9) = 5.', 'PQ = √((4 − 8)² + (3 − 0)²) = √(16 + 9) = 5.', 'OQ = PQ, so two sides are congruent.'],
            a: 'OQ = PQ = 5, so △OPQ is isosceles.' },
          { q: 'Prove that the diagonals of rectangle OABC bisect each other.', f: gRect,
            steps: ['Midpoint of ' + ov('OB') + ': ((0 + 6) ÷ 2, (0 + 4) ÷ 2) = (3, 2).', 'Midpoint of ' + ov('AC') + ': ((6 + 0) ÷ 2, (0 + 4) ÷ 2) = (3, 2).', 'Both diagonals have the same midpoint, so each one cuts the other in half.'],
            a: 'Both midpoints are (3, 2), so the diagonals bisect each other.' }
        ],
        tips: ['Write the formula first, then plug in. Put negative numbers in parentheses.'] },

      /* ===================== 5.9 ===================== */
      { id: '5.9', h: 'Overlapping Triangles and Circles in Proofs',
        goal: 'Pull apart overlapping triangles to find shared and added parts, and use radii of a circle to prove triangles congruent.',
        b: [
          { t: '<b>Overlapping triangles</b> share part of their insides. Here △ACE and △DBF overlap. It is hard to see which parts match.', f: fOver },
          { t: '<b>Pull them apart.</b> Redraw the two triangles side by side, and copy the marks onto each one. Now the matching parts are easy to see.', f: fOverSep },
          'Look for a <b>shared side</b> or a <b>shared angle</b>. A part that is in both triangles is congruent to itself. The reason is the <b>Reflexive Property of Congruence</b>.',
          '<b>Add the middle piece.</b> If ' + ov('AB') + ' ≅ ' + ov('CD') + ', add ' + ov('BC') + ' to both. <i>AB</i> + <i>BC</i> = <i>BC</i> + <i>CD</i>, so ' + ov('AC') + ' ≅ ' + ov('BD') + ' (Segment Addition). Angles work the same way (Angle Addition).',
          'Then use SSS, SAS, ASA, or AAS to prove the triangles congruent. After that, use CPCTC for the other parts.',
          { t: '<b>Circles:</b> a <b>radius</b> goes from the center to the circle. All radii of a circle are congruent. Reason: “If two segments are radii of the same circle, then they are ≅.”', f: fDiam },
          { t: 'Two radii make an <b>isosceles triangle</b>. Its base angles are congruent.', f: fIsoC },
          'A <b>chord</b> joins two points on the circle. A chord is NOT a radius, because neither end is at the center.'
        ],
        ex: [
          { q: 'Given: ' + ov('AB') + ' ≅ ' + ov('CD') + ', ' + ov('AE') + ' ≅ ' + ov('DF') + ', and ∠A ≅ ∠D. Prove: △ACE ≅ △DBF.', f: fOver,
            steps: ['Pull the triangles apart: △ACE and △DBF. A matches D, and E matches F.', 'The sides along the line are ' + ov('AC') + ' and ' + ov('DB') + '. Both contain the middle piece ' + ov('BC') + '.', '<i>AB</i> + <i>BC</i> = <i>CD</i> + <i>BC</i>, so ' + ov('AC') + ' ≅ ' + ov('DB') + '.', '∠A is between ' + ov('AE') + ' and ' + ov('AC') + '. Use SAS.'],
            a: pf([[ov('AB') + ' ≅ ' + ov('CD') + ', ' + ov('AE') + ' ≅ ' + ov('DF') + ', ∠A ≅ ∠D', 'Given'], [ov('BC') + ' ≅ ' + ov('BC'), 'Reflexive Property of Congruence'], [ov('AC') + ' ≅ ' + ov('DB'), 'If ≅ segments are added to the same segment, then the sums are ≅ (Segment Addition).'], ['△ACE ≅ △DBF', 'SAS']]) },
          { q: 'Given: ' + ov('AB') + ' ≅ ' + ov('AC') + ' and ' + ov('BD') + ' ≅ ' + ov('CE') + '. Prove: ' + ov('BE') + ' ≅ ' + ov('CD') + '.', f: fShare,
            steps: ['The overlapping triangles are △ABE and △ACD. They share ∠A.', '<i>AB</i> + <i>BD</i> = <i>AC</i> + <i>CE</i>, so ' + ov('AD') + ' ≅ ' + ov('AE') + '.', 'Two sides and the angle between them: △ABE ≅ △ACD by SAS.', ov('BE') + ' and ' + ov('CD') + ' are matching sides. Use CPCTC.'],
            a: pf([[ov('AB') + ' ≅ ' + ov('AC') + ', ' + ov('BD') + ' ≅ ' + ov('CE'), 'Given'], [ov('AD') + ' ≅ ' + ov('AE'), 'If ≅ segments are added to ≅ segments, then the sums are ≅ (Segment Addition).'], ['∠A ≅ ∠A', 'Reflexive Property of Congruence'], ['△ABE ≅ △ACD', 'SAS'], [ov('BE') + ' ≅ ' + ov('CD'), 'CPCTC']]) },
          { q: 'Given: O is the center of the circle, and M is the midpoint of chord ' + ov('AB') + '. Prove: ∠AOM ≅ ∠BOM.', f: fMid,
            steps: [ov('OA') + ' and ' + ov('OB') + ' are radii, so they are congruent.', 'M is the midpoint, so ' + ov('AM') + ' ≅ ' + ov('BM') + '.', 'The triangles share ' + ov('OM') + '. Three pairs of sides: SSS.', '∠AOM and ∠BOM are matching angles. Use CPCTC.'],
            a: pf([['O is the center. M is the midpoint of ' + ov('AB') + '.', 'Given'], [ov('OA') + ' ≅ ' + ov('OB'), 'If two segments are radii of the same circle, then they are ≅.'], [ov('AM') + ' ≅ ' + ov('BM'), 'If midpoint, then two ≅ segments.'], [ov('OM') + ' ≅ ' + ov('OM'), 'Reflexive Property of Congruence'], ['△OMA ≅ △OMB', 'SSS'], ['∠AOM ≅ ∠BOM', 'CPCTC']]) }
        ],
        tips: ['Overlap? Trace each triangle with a different color, or redraw them apart.', 'See a circle with its center marked? Every segment from the center to the circle is a radius, and they are all ≅.'] }
    ],

    traps: [
      ['SSA is not a test', 'Two sides and an angle that is NOT between them (SSA) does not prove triangles congruent. Check that the angle sits where the two sides meet (SAS).'],
      ['AAA is not a test', 'Three matching angles can belong to a small triangle and a big one. You need at least one pair of congruent sides.'],
      ['Letters out of order', 'In △ABC ≅ △DEF, 1st matches 1st, 2nd matches 2nd, and 3rd matches 3rd. Use the marks to match the vertices before you write the statement.'],
      ['Exterior angle math', 'An exterior angle EQUALS the sum of the two remote interior angles. Subtracting that sum from 180° gives the inside angle next to it instead.'],
      ['Forgetting the shared side', 'If two triangles share a side, that side counts as a congruent pair. The reason is the Reflexive Property of Congruence.'],
      ['Missing vertical angles', 'When two triangles meet at an X, the angles at the X are vertical angles. They are congruent for free.'],
      ['CPCTC too early', 'You may use CPCTC only after a step that proves the triangles congruent.'],
      ['ASA or AAS?', 'If the side is between the two angles, it is ASA. If it is not, it is AAS. Both work, but name the right one.'],
      ['HL without a right angle', 'HL works only for right triangles. Make sure both triangles have a right angle.'],
      ['Stopping at x', 'If the question asks for an angle or a side, plug x back in. The value of x is not the answer.'],
      ['Treating a chord as a radius', 'Only segments from the CENTER to the circle are radii. A chord joins two points on the circle, so the radius reason does not work for it.'],
      ['Missing the shared or middle piece', 'In overlapping triangles, look for an angle both triangles use, or a middle segment both long sides contain. Add the middle piece to get the congruent sides.']
    ],

    cards: [
      ['Scalene triangle', 'No congruent sides. Example: sides 4, 5, and 6.'],
      ['Isosceles triangle', 'At least two congruent sides (the legs). The third side is the base.'],
      ['Equilateral triangle', 'All three sides congruent. It is also equiangular: every angle is 60°.', f54equi],
      ['Acute, right, obtuse triangle', 'Acute: all angles under 90°. Right: one 90° angle. Obtuse: one angle over 90°.'],
      ['Triangle Sum Theorem', 'The three angles of a triangle add up to 180°. Example: 50° + 60° + 70° = 180°.', f51sum],
      ['Exterior angle', 'Made by one side of a triangle and the extension of another side. It is outside the triangle.'],
      ['Remote interior angles', 'The two inside angles that are not next to the exterior angle.'],
      ['Exterior Angle Theorem', 'Exterior angle = sum of the two remote interior angles. Example: 45° + 70° = 115°.', f51ext],
      ['Right triangle acute angles', 'They are complementary: they add up to 90°. Example: 34° and 56°.'],
      ['Congruent (≅)', 'Same size and same shape. One figure can slide, flip, or turn onto the other.'],
      ['Corresponding parts', 'Matching sides and matching angles of congruent figures.'],
      ['Congruence statement', 'Lists matching vertices in order. △ABC ≅ △DEF means A ↔ D, B ↔ E, C ↔ F.'],
      ['Third Angles Theorem', 'If two angles of one triangle match two angles of another, the third angles match too.'],
      ['Included angle', 'The angle between two sides. ∠B is included between ' + ov('AB') + ' and ' + ov('BC') + '.'],
      ['Included side', 'The side between two angles. ' + ov('AB') + ' is included between ∠A and ∠B.'],
      ['SAS', 'Side-Angle-Side: two sides and the angle BETWEEN them.', fSAS],
      ['SSS', 'Side-Side-Side: all three pairs of sides congruent.', fSSS],
      ['ASA', 'Angle-Side-Angle: two angles and the side BETWEEN them.', fASA],
      ['AAS', 'Angle-Angle-Side: two angles and a side that is NOT between them.', fAAS],
      ['HL', 'Hypotenuse-Leg: right triangles only. Hypotenuse and one leg congruent.', fHL],
      ['SSA and AAA', 'NOT tests. They do not prove triangles congruent.'],
      ['Reflexive Property of Congruence', 'Anything is congruent to itself. A shared side: ' + ov('BD') + ' ≅ ' + ov('BD') + '.'],
      ['Vertical Angles Congruence Theorem', 'Vertical angles are congruent. Look for them where two segments cross.'],
      ['Legs and base of an isosceles triangle', 'Legs: the two congruent sides. Base: the third side. Vertex angle: between the legs.'],
      ['Base Angles Theorem', 'If two sides of a triangle are congruent, then the angles opposite them are congruent.'],
      ['Converse of the Base Angles Theorem', 'If two angles of a triangle are congruent, then the sides opposite them are congruent.'],
      ['Hypotenuse', 'The side across from the right angle. It is the longest side of a right triangle.'],
      ['CPCTC', 'Corresponding Parts of Congruent Triangles are Congruent. Use it AFTER proving the triangles congruent.'],
      ['Coordinate proof', 'A proof on the coordinate plane that uses distance, midpoint, and slope.'],
      ['Distance formula', 'd = √((x<sub>2</sub> − x<sub>1</sub>)² + (y<sub>2</sub> − y<sub>1</sub>)²). From (1, 1) to (5, 4): √(16 + 9) = 5.'],
      ['Midpoint formula', 'Average the x-values and average the y-values. Midpoint of (0, 0) and (6, 4) is (3, 2).'],
      ['Overlapping triangles', 'Two triangles that share part of their insides. Pull them apart and redraw them side by side to see the matching parts.', fOverSep],
      ['Adding the middle piece', 'If ' + ov('AB') + ' ≅ ' + ov('CD') + ' on line ABCD, then ' + ov('AC') + ' ≅ ' + ov('BD') + ', because <i>AB</i> + <i>BC</i> = <i>BC</i> + <i>CD</i>.'],
      ['Radii in proofs', 'If two segments are radii of the same circle, then they are ≅. A radius goes from the center to the circle.', fIsoC],
      ['Chord', 'A segment with both ends on the circle. It is NOT a radius (a radius has one end at the center).']
    ],

    q: [
      /* ---------- 5.1 ---------- */
      { t: '5.1', q: 'Find x.', f: f51q1,
        c: ['50', '130', '125', '60'],
        w: ['55 + 75 = 130, and 180 − 130 = 50.', '130 is the sum of the two angles you know. You still need to subtract it from 180.', '180 − 55 = 125 uses only one of the angles. Subtract both.', 'Only an equiangular triangle has all 60° angles. This one does not.'],
        h: 'All three angles of a triangle add up to the same number every time.',
        sol: ['Triangle Sum Theorem: 55 + 75 + x = 180.', '130 + x = 180.', 'x = 50.'], lvl: 1 },
      { t: '5.1', q: 'Find x.', f: f51q2,
        c: ['120', '60', '50', '145'],
        w: ['The exterior angle equals 35 + 85 = 120.', '60 is the inside angle at B (180 − 120). The question asks for the exterior angle.', '85 − 35 = 50. Add the remote interior angles; do not subtract.', '180 − 35 = 145 uses only one angle, and the wrong rule.'],
        h: 'The angle marked x is outside the triangle. Which two inside angles are far from it?',
        sol: ['∠CBD is an exterior angle. Its remote interior angles are ∠A and ∠C.', 'Exterior Angle Theorem: x = 35 + 85.', 'x = 120.'], lvl: 1 },
      { t: '5.1', q: 'A triangle has angles of 30°, 60°, and 90°, and no congruent sides. How do you classify it?',
        c: ['Right scalene', 'Acute scalene', 'Right isosceles', 'Obtuse scalene'],
        w: ['It has a 90° angle (right) and no congruent sides (scalene).', 'Acute means ALL angles are less than 90°. This one has a 90° angle.', 'Isosceles needs two congruent sides. This one has none.', 'Obtuse needs an angle more than 90°. 90° is exactly right, not obtuse.'],
        h: 'Use the biggest angle to name it by angles. Use the sides to name it by sides.',
        sol: ['The largest angle is 90°, so it is a right triangle.', 'No sides are congruent, so it is scalene.'], lvl: 1 },
      { t: '5.1', q: 'A triangle has angles of 25°, 35°, and 120°. Classify it by its angles.',
        c: ['Obtuse', 'Acute', 'Right', 'Equiangular'],
        w: ['120° is more than 90°, so the triangle is obtuse.', 'Two angles are acute, but ALL three must be acute for an acute triangle.', 'A right triangle needs a 90° angle. None of these is 90°.', 'Equiangular means all angles are equal. These are all different.'],
        h: 'Look at the largest angle. Is it less than, equal to, or more than 90°?',
        sol: ['The largest angle is 120°.', '120° > 90°, so the triangle is obtuse.'], lvl: 1 },
      { t: '5.1', q: 'Find x.', f: f51q5,
        c: ['56', '146', '34', '90'],
        w: ['The acute angles of a right triangle add to 90: 90 − 34 = 56.', '180 − 34 = 146 forgets the 90° angle. Subtract both 34 and 90 from 180.', 'The two acute angles are only equal when the right triangle is isosceles. Nothing says that here.', '90° is the right angle at B. x is the angle at C.'],
        h: 'The box at B means 90°. What is left for the other two angles together?',
        sol: ['The angles add to 180: 34 + 90 + x = 180.', '124 + x = 180.', 'x = 56.'], lvl: 1 },
      { t: '5.1', q: 'The angles of a triangle measure x°, 2x°, and 3x°. Find the largest angle.',
        c: ['90°', '30°', '60°', '108°'],
        w: ['x + 2x + 3x = 6x = 180, so x = 30. The largest angle is 3(30) = 90°.', '30 is the value of x. The largest angle is 3x.', '60° is 2x, the middle angle.', 'Adding x + 2x + 3x as 5x gives x = 36 and 3x = 108. It is 6x, not 5x.'],
        h: 'Combine like terms first: x + 2x + 3x is how many x’s?',
        sol: ['x + 2x + 3x = 180.', '6x = 180, so x = 30.', 'Largest angle: 3x = 3(30) = 90°.'], lvl: 2 },
      { t: '5.1', q: 'Find m∠CBD.', f: f51q7,
        c: ['100°', '45°', '80°', '120°'],
        w: ['2x + 10 = 40 + 60 = 100. The question asks for the angle, which is 100°.', '45 is the value of x. Plug it in: 2(45) + 10 = 100.', '80° is the inside angle at B. The exterior angle is the sum 40 + 60.', 'This comes from adding 10 instead of subtracting: 2x = 110, x = 55, then 2(55) + 10 = 120.'],
        h: 'Set the exterior angle equal to the sum of the two remote interior angles. Solve for x, then plug back in.',
        sol: ['Exterior Angle Theorem: 2x + 10 = 40 + 60.', '2x + 10 = 100. Subtract 10: 2x = 90. Divide by 2: x = 45.', 'm∠CBD = 2(45) + 10 = 100°.'], lvl: 2 },
      { t: '5.1', q: 'Can a triangle have two right angles?',
        c: ['No. Two right angles add to 180°, so the third angle would be 0°.', 'Yes, if the third angle is very small.', 'Yes. A right isosceles triangle has two right angles.', 'No, because triangles can only have acute angles.'],
        w: ['90 + 90 = 180 leaves 0° for the third angle, and that is not a triangle.', 'Any third angle bigger than 0° makes the total more than 180°.', 'A right isosceles triangle has ONE 90° angle and two 45° angles.', 'Right and obtuse triangles exist. The real reason is the 180° total.'],
        h: 'Add the two right angles. How much is left for the third angle?',
        sol: ['90° + 90° = 180°.', 'The third angle would be 180° − 180° = 0°, which is impossible.'], lvl: 1 },
      { t: '5.1', q: 'Which statement is the Exterior Angle Theorem?',
        c: ['An exterior angle equals the sum of the two remote interior angles.', 'An exterior angle equals 180° minus the sum of the two remote interior angles.', 'An exterior angle is congruent to the interior angle next to it.', 'An exterior angle and the two remote interior angles add up to 180°.'],
        w: ['This is the theorem. Example: 45° + 70° = 115°.', '180° minus that sum gives the interior angle next to the exterior angle, not the exterior angle.', 'The exterior angle and the angle next to it form a linear pair. They add to 180°; they are not congruent.', 'The exterior angle EQUALS the sum of the remote interior angles, so all three together add to twice that sum, not 180°.'],
        h: 'Think about the picture: 45°, 70°, and the outside angle 115°.',
        sol: ['The outside angle is 115°.', '45° + 70° = 115°, so the outside angle equals the sum of the two far inside angles.'], lvl: 1 },
      { t: '5.1', q: 'Find the smallest angle of the triangle.', f: f51q10,
        c: ['50°', '35°', '70°', '60°'],
        w: ['(x + 15) + (x + 25) + 2x = 180, so 4x + 40 = 180 and x = 35. The smallest angle is 35 + 15 = 50°.', '35 is the value of x. Plug it in to find the angles.', '70° is 2x, the largest angle.', '60° is x + 25. It is not the smallest.'],
        h: 'Add all three expressions, set the total equal to 180, and solve for x. Then find each angle.',
        sol: ['(x + 15) + (x + 25) + 2x = 180.', '4x + 40 = 180, so 4x = 140 and x = 35.', 'The angles are 50°, 60°, and 70°. The smallest is 50°.'], lvl: 2 },
      { t: '5.1', q: 'Angle 1 is an exterior angle. Which angles are its remote interior angles?', f: f51q11,
        c: ['∠A and ∠B', '∠A and ∠ACB', '∠B and ∠ACB', 'Only ∠ACB'],
        w: ['∠A and ∠B are inside the triangle and do not touch angle 1.', '∠ACB is next to angle 1 (they form a linear pair). It is not remote.', '∠ACB is next to angle 1. It is not remote.', '∠ACB is the inside angle next to angle 1. Remote angles are the other two.'],
        h: '“Remote” means far away. Which inside angles do not touch angle 1?',
        sol: ['Angle 1 is at C, outside the triangle.', 'The inside angle at C is next to it.', 'The two far inside angles are ∠A and ∠B.'], lvl: 1 },
      { t: '5.1', q: 'Find the larger remote interior angle.', f: f51q12,
        c: ['78°', '26°', '52°', '50°'],
        w: ['2x + 3x = 130, so 5x = 130 and x = 26. The larger angle is 3(26) = 78°.', '26 is the value of x, not an angle.', '52° is 2x, the smaller remote interior angle.', '50° is the inside angle at B (180 − 130). It is not a remote interior angle.'],
        h: 'The exterior angle equals the sum of the two remote interior angles. Write an equation with x.',
        sol: ['2x + 3x = 130.', '5x = 130, so x = 26.', 'Larger angle: 3x = 78°.'], lvl: 2 },

      /* ---------- 5.2 ---------- */
      { t: '5.2', q: '△JKL ≅ △MNP. Which side is congruent to ' + ov('KL') + '?',
        c: [ov('NP'), ov('MN'), ov('MP'), ov('JK')],
        w: ['K ↔ N and L ↔ P, so ' + ov('KL') + ' ≅ ' + ov('NP') + '.', ov('MN') + ' matches ' + ov('JK') + ' (1st and 2nd letters).', ov('MP') + ' matches ' + ov('JL') + ' (1st and 3rd letters).', ov('JK') + ' is in the same triangle as ' + ov('KL') + '. Look in △MNP.'],
        h: 'KL uses the 2nd and 3rd letters of JKL. Use the same positions in MNP.',
        sol: ['Match: J ↔ M, K ↔ N, L ↔ P.', 'KL → NP.'], lvl: 1 },
      { t: '5.2', q: '△ABC ≅ △RST. Which angle is congruent to ∠C?',
        c: ['∠T', '∠R', '∠S', '∠A'],
        w: ['C is the 3rd letter, and T is the 3rd letter of RST.', '∠R matches ∠A (1st letters).', '∠S matches ∠B (2nd letters).', '∠A is in the same triangle as ∠C. Look in △RST.'],
        h: 'Where is C in ABC: 1st, 2nd, or 3rd?',
        sol: ['C is the 3rd letter of ABC.', 'The 3rd letter of RST is T, so ∠C ≅ ∠T.'], lvl: 1 },
      { t: '5.2', q: 'The triangles are congruent. Which congruence statement is correct?', f: f52q3,
        c: ['△ABC ≅ △EFD', '△ABC ≅ △DEF', '△ABC ≅ △FED', '△ABC ≅ △EDF'],
        w: ['One tick: AB ↔ EF. Two ticks: BC ↔ FD. So A ↔ E, B ↔ F, C ↔ D.', 'This lists the letters in ABC order, but A matches E, not D.', 'This reads the second triangle backward. A matches E, not F.', 'This swaps two letters. B matches F, not D.'],
        h: 'Find the side with one tick in each triangle. Its endpoints tell you where A and B go.',
        sol: ['One tick: ' + ov('AB') + ' ↔ ' + ov('EF') + '. Two ticks: ' + ov('BC') + ' ↔ ' + ov('FD') + '.', 'B is on both of those sides, and so is F. So B ↔ F.', 'Then A ↔ E and C ↔ D: △ABC ≅ △EFD.'], lvl: 2 },
      { t: '5.2', q: '△ABC ≅ △DEF and m∠B = 72°. Find m∠E.',
        c: ['72°', '108°', '18°', 'It cannot be found from one angle.'],
        w: ['∠B and ∠E are corresponding angles, so they are congruent.', '108° is the supplement of 72°. Corresponding angles are equal, not supplementary.', '18° is the complement of 72°. Corresponding angles are equal.', 'The congruence statement tells you ∠B ↔ ∠E, so one angle is enough.'],
        h: 'Where is B in ABC? Find the letter in the same place in DEF.',
        sol: ['B is the 2nd letter; E is the 2nd letter.', '∠B ≅ ∠E, so m∠E = 72°.'], lvl: 1 },
      { t: '5.2', q: '△ABC ≅ △DEF. Find x.', f: f52q5,
        c: ['5', '2.33', '11', '15'],
        w: ['3x − 4 = 11. Add 4: 3x = 15. Divide by 3: x = 5.', 'This comes from subtracting 4 instead of adding it: 3x = 7.', '11 is the length of ' + ov('EF') + ', not x.', '15 is 3x. Divide by 3 to finish.'],
        h: ov('BC') + ' and ' + ov('EF') + ' are corresponding sides. Set them equal.',
        sol: ['BC = EF, so 3x − 4 = 11.', 'Add 4: 3x = 15.', 'Divide by 3: x = 5.'], lvl: 1 },
      { t: '5.2', q: '△PQR ≅ △STU. PQ = 2x + 3 and ST = 4x − 7. Find PQ.',
        c: ['13', '5', '10', '7'],
        w: ['2x + 3 = 4x − 7 gives 10 = 2x, so x = 5. PQ = 2(5) + 3 = 13.', '5 is x. Plug it back in to find PQ.', '10 is 2x. You still need to add 3.', '7 comes from doing 7 − 3 = 4 instead of 7 + 3 = 10: then x = 2 and PQ = 2(2) + 3 = 7.'],
        h: 'Set the two corresponding sides equal. Get the x’s on one side and the numbers on the other.',
        sol: ['PQ ↔ ST, so 2x + 3 = 4x − 7.', 'Subtract 2x: 3 = 2x − 7. Add 7: 10 = 2x, so x = 5.', 'PQ = 2(5) + 3 = 13.'], lvl: 2 },
      { t: '5.2', q: 'Find x.', f: f52q7,
        c: ['70', '50', '60', '110'],
        w: ['m∠C = 180 − 50 − 60 = 70. By the Third Angles Theorem, ∠F ≅ ∠C.', '50° is ∠A and ∠D. Angle F matches angle C.', '60° is ∠B and ∠E. Angle F matches angle C.', '110 = 50 + 60. You still need to subtract from 180.'],
        h: 'Find the third angle of △ABC first.',
        sol: ['m∠C = 180° − 50° − 60° = 70°.', 'Two pairs of angles match, so the third pair matches (Third Angles Theorem).', 'x = 70.'], lvl: 1 },
      { t: '5.2', q: 'What does the Third Angles Theorem say?',
        c: ['If two angles of one triangle are congruent to two angles of another triangle, then the third angles are congruent.', 'If two angles of one triangle are congruent to two angles of another triangle, then the triangles are congruent.', 'The third angle of a triangle is always the largest angle.', 'The three angles of a triangle are always congruent.'],
        w: ['That is the theorem. It works because each triangle’s angles add to 180°.', 'Matching angles do not prove the triangles are the same size. That would be AAA, which does not work.', 'The third angle can be any size. “Third” only means the one left over.', 'Only equiangular triangles have three congruent angles.'],
        h: 'It is about the angle that is left over, not about the whole triangle.',
        sol: ['Both triangles’ angles add to 180°.', 'If two pairs match, the leftover angles must match too.'], lvl: 1 },
      { t: '5.2', q: '△MNO ≅ △QRS. Which statement must be true?',
        c: ['∠O ≅ ∠S', '∠M ≅ ∠S', ov('MN') + ' ≅ ' + ov('RS'), ov('NO') + ' ≅ ' + ov('QS')],
        w: ['O and S are both 3rd letters.', 'M is 1st and S is 3rd. They do not match.', ov('MN') + ' (1st, 2nd) matches ' + ov('QR') + ', not ' + ov('RS') + '.', ov('NO') + ' (2nd, 3rd) matches ' + ov('RS') + ', not ' + ov('QS') + '.'],
        h: 'Write the pairs: M ↔ ?, N ↔ ?, O ↔ ?.',
        sol: ['M ↔ Q, N ↔ R, O ↔ S.', 'So ∠O ≅ ∠S.'], lvl: 1 },
      { t: '5.2', q: 'In △ABC and △DEF, ∠A ≅ ∠D and ∠B ≅ ∠E. m∠C = (4x + 6)° and m∠F = 50°. Find x.',
        c: ['11', '14', '50', '44'],
        w: ['Third Angles Theorem: 4x + 6 = 50, so 4x = 44 and x = 11.', '14 comes from adding 6 instead of subtracting: 4x = 56.', '50 is the measure of the angle, not x.', '44 is 4x. Divide by 4 to finish.'],
        h: 'Two pairs of angles match. What does that tell you about ∠C and ∠F?',
        sol: ['Third Angles Theorem: ∠C ≅ ∠F.', '4x + 6 = 50. Subtract 6: 4x = 44.', 'Divide by 4: x = 11.'], lvl: 2 },
      { t: '5.2', q: 'Quadrilateral ABCD ≅ quadrilateral WXYZ. Which side is congruent to ' + ov('CD') + '?',
        c: [ov('YZ'), ov('XY'), ov('ZW'), ov('WX')],
        w: ['C ↔ Y and D ↔ Z, so ' + ov('CD') + ' ≅ ' + ov('YZ') + '.', ov('XY') + ' matches ' + ov('BC') + '.', ov('ZW') + ' matches ' + ov('DA') + '.', ov('WX') + ' matches ' + ov('AB') + '.'],
        h: 'C and D are the 3rd and 4th letters. Use the 3rd and 4th letters of WXYZ.',
        sol: ['A ↔ W, B ↔ X, C ↔ Y, D ↔ Z.', 'CD → YZ.'], lvl: 1 },
      { t: '5.2', q: 'The triangles are congruent. Which congruence statement is correct?', f: f52q12,
        c: ['△RST ≅ △ZXY', '△RST ≅ △XYZ', '△RST ≅ △ZYX', '△RST ≅ △YXZ'],
        w: ['One arc: R ↔ Z. Two arcs: S ↔ X. The last vertices match: T ↔ Y.', 'This lists XYZ in alphabet order, but R matches Z, not X.', 'This matches S with Y, but S has two arcs and so does X.', 'This matches R with Y, but R has one arc and so does Z.'],
        h: 'Match the vertices with the same number of arcs first.',
        sol: ['One arc: ∠R ↔ ∠Z. Two arcs: ∠S ↔ ∠X.', 'The vertices left over match: T ↔ Y.', '△RST ≅ △ZXY. (Check: one tick on ' + ov('RS') + ' and ' + ov('ZX') + '.)'], lvl: 2 },

      /* ---------- 5.3 ---------- */
      { t: '5.3', q: 'In which list is the angle INCLUDED between the two sides?',
        c: [ov('AB') + ', ∠B, ' + ov('BC'), ov('AB') + ', ∠A, ' + ov('BC'), ov('AB') + ', ∠C, ' + ov('BC'), ov('AC') + ', ∠B, ' + ov('BC')],
        w: [ov('AB') + ' and ' + ov('BC') + ' meet at B, so ∠B is between them.', ov('AB') + ' and ' + ov('BC') + ' meet at B, not A.', ov('AB') + ' and ' + ov('BC') + ' meet at B, not C.', ov('AC') + ' and ' + ov('BC') + ' meet at C, so the included angle would be ∠C.'],
        h: 'Find the letter that both sides share.',
        sol: ['The included angle is at the shared point of the two sides.', ov('AB') + ' and ' + ov('BC') + ' share B, so ∠B is included.'], lvl: 1 },
      { t: '5.3', q: 'Which postulate or theorem proves the triangles congruent?', f: fSAS,
        c: ['SAS', 'SSS', 'ASA', 'Not enough information'],
        w: ['Two pairs of sides and the angle between them (∠B and ∠E) are marked.', 'Only two pairs of sides are marked, not three.', 'ASA needs two pairs of angles. Only one pair is marked.', 'The angle IS between the two marked sides, so SAS works.'],
        h: 'Count the marked sides and angles. Is the angle between the sides?',
        sol: [ov('AB') + ' ≅ ' + ov('DE') + ' and ' + ov('BC') + ' ≅ ' + ov('EF') + '.', '∠B ≅ ∠E, and ∠B is between ' + ov('AB') + ' and ' + ov('BC') + '.', 'Side-Angle-Side: SAS.'], lvl: 1 },
      { t: '5.3', q: 'Which postulate or theorem proves the triangles congruent?', f: fSSA,
        c: ['Not enough information', 'SAS', 'SSS', 'ASA'],
        w: ['The marked angle ∠A is not between ' + ov('AB') + ' and ' + ov('BC') + '. That is SSA, which does not work.', 'SAS needs the angle BETWEEN the sides. Those sides meet at B, but ∠A is marked.', 'Only two pairs of sides are marked.', 'ASA needs two pairs of angles.'],
        h: 'Where do the two marked sides meet? Is that the marked angle?',
        sol: ['The marked sides meet at B.', 'The marked angle is ∠A, not ∠B.', 'This is SSA, so there is not enough information.'], lvl: 1 },
      { t: '5.3', q: 'Which postulate or theorem proves △AEB ≅ △DEC?', f: fBow,
        c: ['SAS', 'Not enough information', 'SSS', 'ASA'],
        w: ['∠AEB ≅ ∠DEC because they are vertical angles. That angle is between the marked sides.', 'The vertical angles at E are congruent for free. Use them.', 'Only two pairs of sides are marked. ' + ov('AB') + ' and ' + ov('DC') + ' are not marked.', 'Only one pair of angles is known (the vertical angles).'],
        h: 'Look at point E where the segments cross. What do you know about those angles?',
        sol: [ov('AE') + ' ≅ ' + ov('DE') + ' and ' + ov('BE') + ' ≅ ' + ov('CE') + ' (marked).', '∠AEB ≅ ∠DEC (vertical angles).', 'The angle is between the sides: SAS.'], lvl: 1 },
      { t: '5.3', q: 'Which postulate or theorem proves △ABD ≅ △CBD?', f: fKiteSAS,
        c: ['SAS', 'SSS', 'Not enough information', 'ASA'],
        w: [ov('AB') + ' ≅ ' + ov('CB') + ', ∠ABD ≅ ∠CBD, and the shared side ' + ov('BD') + ' gives SAS.', 'SSS needs ' + ov('AD') + ' ≅ ' + ov('CD') + ', which is not marked.', 'The shared side ' + ov('BD') + ' counts (Reflexive Property).', 'ASA needs two pairs of angles. Only one is marked.'],
        h: 'Do not forget the side the two triangles share.',
        sol: [ov('AB') + ' ≅ ' + ov('CB') + ' (marked).', '∠ABD ≅ ∠CBD (marked) and ' + ov('BD') + ' ≅ ' + ov('BD') + ' (Reflexive).', '∠B is between ' + ov('AB') + ' and ' + ov('BD') + ': SAS.'], lvl: 1 },
      { t: '5.3', q: 'Which reason goes in step 2?<br>' + pf([[ov('AE') + ' ≅ ' + ov('DE') + ', ' + ov('BE') + ' ≅ ' + ov('CE'), 'Given'], ['∠AEB ≅ ∠DEC', '?'], ['△AEB ≅ △DEC', 'SAS']]), f: fBow,
        c: ['Vertical Angles Congruence Theorem', 'Reflexive Property of Congruence', 'Given', 'Alternate Interior Angles Theorem'],
        w: ['∠AEB and ∠DEC are across from each other where two segments cross. They are vertical angles.', 'The Reflexive Property is for a part shared by both triangles. These are two different angles.', 'The angles are not in the given. You must explain why they are congruent.', 'Nothing says any lines are parallel, so you cannot use that theorem.'],
        h: 'What kind of angle pair is made when two segments cross?',
        sol: ['∠AEB and ∠DEC are opposite each other at E.', 'They are vertical angles, so they are congruent.'], lvl: 2 },
      { t: '5.3', q: 'Which reason goes in step 2?<br>' + pf([[ov('AB') + ' ≅ ' + ov('CB') + ', ∠ABD ≅ ∠CBD', 'Given'], [ov('BD') + ' ≅ ' + ov('BD'), '?'], ['△ABD ≅ △CBD', 'SAS']]), f: fKiteSAS,
        c: ['Reflexive Property of Congruence', 'Symmetric Property of Congruence', 'Vertical Angles Congruence Theorem', 'Definition of midpoint'],
        w: ['A segment is congruent to itself. That is the Reflexive Property.', 'The Symmetric Property flips a statement: if ' + ov('AB') + ' ≅ ' + ov('CD') + ', then ' + ov('CD') + ' ≅ ' + ov('AB') + '.', 'Step 2 is about a segment, not angles.', 'Nothing in the proof is a midpoint.'],
        h: 'The statement says a segment is congruent to itself.',
        sol: [ov('BD') + ' is in both triangles.', 'Anything is congruent to itself: Reflexive Property of Congruence.'], lvl: 2 },
      { t: '5.3', q: 'What else do you need to know to prove △ABC ≅ △DEF by SAS?', f: f53q8,
        c: [ov('BC') + ' ≅ ' + ov('EF'), ov('AC') + ' ≅ ' + ov('DF'), '∠A ≅ ∠D', '∠C ≅ ∠F'],
        w: ['Then ∠B is between ' + ov('AB') + ' and ' + ov('BC') + ': SAS.', '∠B is not between ' + ov('AB') + ' and ' + ov('AC') + '. That gives SSA, which does not work.', 'That gives two angles and the side between them: ASA, not SAS.', 'That gives two angles and a side: AAS, not SAS.'],
        h: 'The angle at B is marked. Which other side also touches B?',
        sol: ['You have ' + ov('AB') + ' and ∠B.', 'For SAS, ∠B must be between two sides: ' + ov('AB') + ' and ' + ov('BC') + '.', 'You need ' + ov('BC') + ' ≅ ' + ov('EF') + '.'], lvl: 2 },
      { t: '5.3', q: 'For what value of x are the triangles congruent by SAS?', f: f53q9,
        c: ['5', '6', '11', '10'],
        w: ['2x + 1 = 11, so 2x = 10 and x = 5.', '6 comes from adding 1 instead of subtracting: 2x = 12.', '11 is the length of ' + ov('DE') + ', not x.', '10 is 2x. Divide by 2 to finish.'],
        h: 'For SAS, ' + ov('AB') + ' must be congruent to ' + ov('DE') + '.',
        sol: ['AB = DE, so 2x + 1 = 11.', 'Subtract 1: 2x = 10.', 'Divide by 2: x = 5.'], lvl: 1 },
      { t: '5.3', q: 'Two triangle garden beds each have sides of 6 ft and 8 ft with a 50° angle between those sides. Are the beds congruent?',
        c: ['Yes, by SAS.', 'Yes, by SSS.', 'No, you also need the third side.', 'No, you need all three angles.'],
        w: ['Two sides and the angle between them match, so SAS proves it.', 'Only two sides are known, not three.', 'SAS does not need the third side. The angle between the sides locks the shape.', 'Angles alone never prove congruence, and SAS is already enough.'],
        h: 'Where is the 50° angle compared to the two sides?',
        sol: ['Sides 6 ft and 8 ft match.', 'The 50° angle is between them in both beds.', 'SAS: the beds are congruent.'], lvl: 1 },
      { t: '5.3', q: 'In parallelogram ABCD, ' + ov('AB') + ' ∥ ' + ov('DC') + '. Which reason shows ∠1 ≅ ∠2?', f: fPgram,
        c: ['Alternate Interior Angles Theorem', 'Corresponding Angles Theorem', 'Vertical Angles Congruence Theorem', 'Reflexive Property of Congruence'],
        w: ['∠1 and ∠2 are on opposite sides of the transversal ' + ov('AC') + ', between the parallel segments.', 'Corresponding angles are on the SAME side of the transversal, in matching spots.', 'Vertical angles share a vertex. ∠1 is at A and ∠2 is at C.', 'The Reflexive Property is for one part shared by both triangles, like ' + ov('AC') + '.'],
        h: 'Treat ' + ov('AC') + ' as a transversal across the two parallel sides.',
        sol: [ov('AC') + ' crosses parallel segments ' + ov('AB') + ' and ' + ov('DC') + '.', '∠1 and ∠2 are inside the parallels, on opposite sides of ' + ov('AC') + '.', 'They are alternate interior angles, so they are congruent.'], lvl: 2 },
      { t: '5.3', q: 'Ana marks ' + ov('AB') + ' ≅ ' + ov('DE') + ', ' + ov('AC') + ' ≅ ' + ov('DF') + ', and ∠B ≅ ∠E. She says △ABC ≅ △DEF by SAS. What is wrong?',
        c: ['∠B is not between ' + ov('AB') + ' and ' + ov('AC') + ', so this is SSA.', 'Nothing. This is SAS.', 'She needs all three pairs of sides for SAS.', 'SAS only works for right triangles.'],
        w: [ov('AB') + ' and ' + ov('AC') + ' meet at A. For SAS she would need ∠A ≅ ∠D.', 'The angle must be between the two sides. ∠B is not.', 'SAS needs only two pairs of sides plus the included angle.', 'SAS works for any triangles. HL is the one for right triangles.'],
        h: 'Where do ' + ov('AB') + ' and ' + ov('AC') + ' meet?',
        sol: [ov('AB') + ' and ' + ov('AC') + ' meet at A.', 'The marked angle is ∠B, not ∠A.', 'Side-Side-Angle (SSA) does not prove congruence.'], lvl: 1 },

      /* ---------- 5.4 ---------- */
      { t: '5.4', q: 'Find x.', f: f54q1,
        c: ['50', '65', '115', '25'],
        w: ['∠C ≅ ∠B = 65°, so x = 180 − 65 − 65 = 50.', 'The vertex angle is not the same as a base angle. ∠C is the other 65° angle.', '115 = 180 − 65 uses only one base angle.', '25 = 90 − 65. That is the complement, which is not used here.'],
        h: 'Which angle is opposite ' + ov('AB') + '? It is congruent to ∠B.',
        sol: ['Base Angles Theorem: ∠C ≅ ∠B, so m∠C = 65°.', 'x + 65 + 65 = 180.', 'x = 50.'], lvl: 1 },
      { t: '5.4', q: 'Find x.', f: f54q2,
        c: ['50', '100', '80', '40'],
        w: ['The base angles share 180 − 80 = 100°, so each is 50°.', '100 is both base angles together. Split it in half.', '80° is the vertex angle. The base angles are different.', '40 = 80 ÷ 2. Subtract 80 from 180 first, then divide.'],
        h: 'Take the vertex angle away from 180°. The two base angles share what is left.',
        sol: ['180 − 80 = 100.', 'The base angles are congruent: 100 ÷ 2 = 50.', 'x = 50.'], lvl: 1 },
      { t: '5.4', q: 'An equilateral triangle has sides 2x + 3 and 4x − 5. Find the length of one side.',
        c: ['11', '4', '33', '5'],
        w: ['2x + 3 = 4x − 5 gives 8 = 2x, so x = 4. Side = 2(4) + 3 = 11.', '4 is x. Plug it back in.', '33 is the perimeter (3 × 11).', '5 comes from 5 − 3 = 2 instead of 5 + 3 = 8: then x = 1 and the side is 2(1) + 3 = 5.'],
        h: 'All sides of an equilateral triangle are equal. Set the two expressions equal.',
        sol: ['2x + 3 = 4x − 5.', 'Subtract 2x: 3 = 2x − 5. Add 5: 8 = 2x, so x = 4.', 'Side = 2(4) + 3 = 11.'], lvl: 2 },
      { t: '5.4', q: '∠B ≅ ∠C. Which sides must be congruent?', f: f54q4,
        c: [ov('AB') + ' ≅ ' + ov('AC'), ov('AB') + ' ≅ ' + ov('BC'), ov('AC') + ' ≅ ' + ov('BC'), 'All three sides'],
        w: ['The side opposite ∠B is ' + ov('AC') + ' and the side opposite ∠C is ' + ov('AB') + '.', ov('BC') + ' touches both B and C, so it is not opposite either one.', ov('BC') + ' is not opposite ∠B or ∠C.', 'Only two angles are congruent, so only two sides must be.'],
        h: 'For each marked angle, look straight across the triangle.',
        sol: ['Opposite ∠B: ' + ov('AC') + '. Opposite ∠C: ' + ov('AB') + '.', 'Converse of the Base Angles Theorem: ' + ov('AB') + ' ≅ ' + ov('AC') + '.'], lvl: 1 },
      { t: '5.4', q: 'Which is the Base Angles Theorem?',
        c: ['If two sides of a triangle are congruent, then the angles opposite them are congruent.', 'If two sides of a triangle are congruent, then the angles next to them are congruent.', 'If two angles of a triangle are congruent, then the sides opposite them are congruent.', 'If two sides of a triangle are congruent, then the angles opposite them are supplementary.'],
        w: ['Congruent sides → congruent opposite angles.', 'The angles are OPPOSITE the congruent sides, not next to them.', 'This is the converse (angles → sides).', 'The base angles are congruent, not supplementary.'],
        h: 'The theorem starts with sides and ends with angles.',
        sol: ['Base Angles Theorem: sides → opposite angles.', 'Its converse goes from angles → opposite sides.'], lvl: 1 },
      { t: '5.4', q: 'Find the measure of one base angle.', f: f54q6,
        c: ['55°', '15°', '70°', '25°'],
        w: ['3x + 10 = 5x − 20 gives 30 = 2x, so x = 15. Base angle = 3(15) + 10 = 55°.', '15 is x. Plug it back in.', '70° is the vertex angle: 180 − 55 − 55.', 'This comes from 20 − 10 = 10 instead of 20 + 10 = 30: x = 5, then 3(5) + 10 = 25.'],
        h: 'The base angles are congruent. Set the two expressions equal.',
        sol: ['Base Angles Theorem: 3x + 10 = 5x − 20.', 'Subtract 3x: 10 = 2x − 20. Add 20: 30 = 2x, so x = 15.', 'Base angle = 3(15) + 10 = 55°.'], lvl: 2 },
      { t: '5.4', q: 'Find the measure of one base angle.', f: f54q7,
        c: ['72°', '36°', '60°', '108°'],
        w: ['x + 2x + 2x = 5x = 180, so x = 36. Base angle = 2(36) = 72°.', '36° is x, the vertex angle.', '60° would be an equilateral triangle. These angles are not all equal.', '108° = 180 − 72, the supplement of a base angle.'],
        h: 'Add all three angle expressions and set the total equal to 180.',
        sol: ['x + 2x + 2x = 180.', '5x = 180, so x = 36.', 'Base angle = 2x = 72°.'], lvl: 2 },
      { t: '5.4', q: 'Which statement is true?',
        c: ['Every equilateral triangle is isosceles.', 'Every isosceles triangle is equilateral.', 'An equilateral triangle can have a right angle.', 'An isosceles triangle cannot be obtuse.'],
        w: ['Isosceles means AT LEAST two congruent sides. Equilateral has three, so it counts.', 'An isosceles triangle can have just two congruent sides, like 5, 5, and 8.', 'Every angle of an equilateral triangle is 60°.', 'An isosceles triangle can have an obtuse vertex angle, like 120° with base angles of 30°.'],
        h: 'Read the definition of isosceles carefully: “at least two.”',
        sol: ['Isosceles: at least two congruent sides.', 'Equilateral: three congruent sides, which is at least two.', 'So every equilateral triangle is isosceles.'], lvl: 1 },
      { t: '5.4', q: 'Find x.', f: f54q9,
        c: ['40', '70', '110', '55'],
        w: ['∠ABC = 180 − 110 = 70. ∠C is also 70, so x = 180 − 70 − 70 = 40.', '70° is a base angle. x is the vertex angle.', '110° is the exterior angle, not ∠A.', '55 = (180 − 70) ÷ 2 treats 70 as the vertex angle. 70 is a base angle.'],
        h: 'First find the inside angle at B. It makes a linear pair with 110°.',
        sol: ['m∠ABC = 180 − 110 = 70° (linear pair).', 'Base Angles Theorem: m∠C = 70°.', 'x = 180 − 70 − 70 = 40.'], lvl: 2 },
      { t: '5.4', q: 'An A-frame cabin has two roof sides of the same length. The angle at the peak is 100°. What angle does each roof side make with the floor?',
        c: ['40°', '80°', '50°', '100°'],
        w: ['(180 − 100) ÷ 2 = 40°.', '80 = 180 − 100 is both base angles together. Split it in half.', '50 = 100 ÷ 2 halves the peak angle. Subtract from 180 first.', '100° is the peak (vertex) angle.'],
        h: 'The roof and floor make an isosceles triangle. The peak is the vertex angle.',
        sol: ['The two base angles share 180° − 100° = 80°.', 'They are congruent: 80° ÷ 2 = 40°.'], lvl: 1 },
      { t: '5.4', q: '∠P ≅ ∠Q. Find x.', f: f54q11,
        c: ['7', '8', '15', '14'],
        w: [ov('QR') + ' is opposite ∠P and ' + ov('PR') + ' is opposite ∠Q, so 2x + 1 = 15 and x = 7.', '8 comes from adding 1 instead of subtracting: 2x = 16.', '15 is the length of ' + ov('PR') + ', not x.', '14 is 2x. Divide by 2 to finish.'],
        h: 'The sides opposite congruent angles are congruent.',
        sol: ['Converse of the Base Angles Theorem: QR = PR.', '2x + 1 = 15, so 2x = 14.', 'x = 7.'], lvl: 1 },
      { t: '5.4', q: 'In △XYZ, ∠X ≅ ∠Y ≅ ∠Z and XY = 7 cm. Find YZ.',
        c: ['7 cm', '21 cm', '3.5 cm', '60 cm'],
        w: ['An equiangular triangle is equilateral, so all sides are 7 cm.', '21 cm is the perimeter, 3 × 7.', 'There is no reason to cut the side in half. All sides are equal.', '60 is the measure of each angle in degrees, not a length.'],
        h: 'Three congruent angles mean the triangle is also something else.',
        sol: ['Equiangular → equilateral.', 'All sides are equal, so YZ = XY = 7 cm.'], lvl: 1 },

      /* ---------- 5.5 ---------- */
      { t: '5.5', q: 'Which postulate or theorem proves the triangles congruent?', f: fSSS,
        c: ['SSS', 'SAS', 'HL', 'Not enough information'],
        w: ['All three pairs of sides are marked congruent.', 'SAS needs a marked angle. No angles are marked.', 'HL is for right triangles. No right angles are shown.', 'Three pairs of congruent sides are enough.'],
        h: 'Count the pairs of marked sides.',
        sol: ['One, two, and three ticks: three pairs of sides.', 'SSS.'], lvl: 1 },
      { t: '5.5', q: 'Which postulate or theorem proves △ABD ≅ △CBD?', f: fKiteSSS,
        c: ['SSS', 'Not enough information', 'SAS', 'HL'],
        w: ['Two pairs of sides are marked, and the shared side ' + ov('BD') + ' is the third pair.', 'The shared side ' + ov('BD') + ' counts (Reflexive Property).', 'No angles are marked.', 'No right angles are shown.'],
        h: 'Is there a side that both triangles use?',
        sol: ['Marked: ' + ov('AB') + ' ≅ ' + ov('CB') + ' and ' + ov('AD') + ' ≅ ' + ov('CD') + '.', 'Shared: ' + ov('BD') + ' ≅ ' + ov('BD') + '.', 'SSS.'], lvl: 1 },
      { t: '5.5', q: 'Which postulate or theorem proves the triangles congruent?', f: fHL,
        c: ['HL', 'SAS', 'SSS', 'Not enough information'],
        w: ['They are right triangles with congruent hypotenuses (' + ov('AB') + ', ' + ov('DE') + ') and congruent legs (' + ov('BC') + ', ' + ov('EF') + ').', 'The right angle is between the two legs, not between the hypotenuse and a leg.', 'Only two pairs of sides are marked.', 'For right triangles, hypotenuse + leg is enough (HL).'],
        h: 'Which side is across from the right angle?',
        sol: ['Both triangles have a right angle.', 'Hypotenuses: ' + ov('AB') + ' ≅ ' + ov('DE') + '. Legs: ' + ov('BC') + ' ≅ ' + ov('EF') + '.', 'HL.'], lvl: 1 },
      { t: '5.5', q: 'Which postulate or theorem proves the triangles congruent?', f: fLL,
        c: ['SAS', 'HL', 'SSS', 'Not enough information'],
        w: ['Both legs are marked, and the right angle is between the legs. Side-Angle-Side.', 'HL needs the hypotenuse. Here the two marked sides are both legs.', 'Only two pairs of sides are marked.', 'The right angles are congruent, and they are between the marked legs.'],
        h: 'Are the marked sides legs or hypotenuses? Where is the right angle?',
        sol: ['Legs: ' + ov('AC') + ' ≅ ' + ov('DF') + ' and ' + ov('BC') + ' ≅ ' + ov('EF') + '.', 'All right angles are congruent: ∠C ≅ ∠F.', '∠C is between the legs: SAS.'], lvl: 2 },
      { t: '5.5', q: 'Which postulate or theorem proves △ADB ≅ △ADC?', f: fIsoAlt,
        c: ['HL', 'SSS', 'SAS', 'Not enough information'],
        w: ['Right angles at D, hypotenuses ' + ov('AB') + ' ≅ ' + ov('AC') + ', and the shared leg ' + ov('AD') + '.', ov('BD') + ' ≅ ' + ov('DC') + ' is not marked, so you cannot use it yet.', 'The right angle is not between ' + ov('AB') + ' and ' + ov('AD') + '.', 'The shared leg ' + ov('AD') + ' plus the hypotenuses is enough.'],
        h: 'Both triangles are right triangles. Which sides do you know?',
        sol: ['∠ADB and ∠ADC are right angles.', 'Hypotenuses: ' + ov('AB') + ' ≅ ' + ov('AC') + '. Leg: ' + ov('AD') + ' ≅ ' + ov('AD') + ' (Reflexive).', 'HL.'], lvl: 2 },
      { t: '5.5', q: 'In right △PQR, the right angle is at Q. Which side is the hypotenuse?',
        c: [ov('PR'), ov('PQ'), ov('QR'), '∠Q'],
        w: [ov('PR') + ' is across from Q, the right angle.', ov('PQ') + ' touches Q, so it is a leg.', ov('QR') + ' touches Q, so it is a leg.', '∠Q is the right angle, not a side.'],
        h: 'The hypotenuse does not touch the right angle.',
        sol: ['The right angle is at Q.', 'The side across from Q is ' + ov('PR') + '.'], lvl: 1 },
      { t: '5.5', q: 'Which reason goes in step 2?<br>' + pf([[ov('AB') + ' ≅ ' + ov('CB') + ', ' + ov('AD') + ' ≅ ' + ov('CD'), 'Given'], [ov('BD') + ' ≅ ' + ov('BD'), '?'], ['△ABD ≅ △CBD', 'SSS']]), f: fKiteSSS,
        c: ['Reflexive Property of Congruence', 'Transitive Property of Congruence', 'Given', 'CPCTC'],
        w: [ov('BD') + ' is congruent to itself.', 'The Transitive Property links three different things: if a ≅ b and b ≅ c, then a ≅ c.', ov('BD') + ' ≅ ' + ov('BD') + ' is not in the given. It is always true.', 'CPCTC comes after the triangles are proved congruent, not before.'],
        h: 'Why is any segment congruent to itself?',
        sol: ['Both triangles share ' + ov('BD') + '.', 'Reflexive Property of Congruence.'], lvl: 2 },
      { t: '5.5', q: 'What else do you need to prove △ABC ≅ △DEF by HL?', f: f55q8,
        c: [ov('AB') + ' ≅ ' + ov('DE'), ov('BC') + ' ≅ ' + ov('EF'), '∠A ≅ ∠D', '∠C ≅ ∠F'],
        w: ['Those are the hypotenuses. With the marked legs, that is HL.', 'That gives two legs, which is SAS, not HL.', 'An angle would give ASA, not HL.', 'Both are right angles, so you already know this.'],
        h: 'HL needs a hypotenuse and a leg. Which one do you have?',
        sol: ['You have a leg: ' + ov('AC') + ' ≅ ' + ov('DF') + '.', 'You need the hypotenuses: ' + ov('AB') + ' ≅ ' + ov('DE') + '.'], lvl: 2 },
      { t: '5.5', q: 'For what value of x are the triangles congruent by SSS?', f: f55q9,
        c: ['6', '5', '11', '12'],
        w: ['2x − 1 = 11, so 2x = 12 and x = 6.', '5 comes from subtracting 1 instead of adding it: 2x = 10.', '11 is the side length, not x.', '12 is 2x. Divide by 2 to finish.'],
        h: 'Two pairs of sides already match (6 and 8). The third pair must match too.',
        sol: ['AB must equal DE: 2x − 1 = 11.', 'Add 1: 2x = 12.', 'Divide by 2: x = 6.'], lvl: 1 },
      { t: '5.5', q: 'Why are bridges and roof frames often built from triangles?',
        c: ['Three fixed side lengths allow only one shape (SSS), so a triangle cannot bend out of shape.', 'Triangles always have a right angle, which makes them strong.', 'Triangles use more metal, so they are heavier.', 'All triangles are congruent to each other.'],
        w: ['By SSS, once the three sides are set, the triangle is locked.', 'Many triangles have no right angle.', 'Weight is not the reason. Triangles are used because they keep their shape.', 'Triangles can have many different sizes and shapes.'],
        h: 'Think about which congruence test uses only side lengths.',
        sol: ['SSS: three sides decide the triangle.', 'So a triangle frame with fixed sides cannot change shape.'], lvl: 1 },
      { t: '5.5', q: '△ABC has AB = 5, BC = 7, AC = 9. △XYZ has XY = 7, YZ = 9, XZ = 5. Which statement is correct?',
        c: ['△ABC ≅ △ZXY', '△ABC ≅ △XYZ', '△ABC ≅ △XZY', '△ABC ≅ △YXZ'],
        w: ['AB = ZX = 5, BC = XY = 7, AC = ZY = 9. So A ↔ Z, B ↔ X, C ↔ Y.', 'This gives AB ↔ XY, but AB = 5 and XY = 7.', 'This gives AB ↔ XZ (5 and 5), but BC ↔ ZY is 7 and 9.', 'This gives AB ↔ YX, but AB = 5 and YX = 7.'],
        h: 'Match the sides by length. B is where the 5 and 7 sides meet. Where do the 5 and 7 sides meet in △XYZ?',
        sol: ['5 and 7 meet at B in △ABC, and at X in △XYZ. So B ↔ X.', '5 and 9 meet at A, and at Z. So A ↔ Z.', 'Then C ↔ Y: △ABC ≅ △ZXY.'], lvl: 2 },
      { t: '5.5', q: 'Two right triangles have congruent hypotenuses. Nothing else is known. Are they congruent?',
        c: ['Not enough information. You also need a pair of congruent legs (HL).', 'Yes, by HL.', 'Yes, by SSS.', 'Yes, because all right triangles are congruent.'],
        w: ['HL needs the hypotenuse AND a leg.', 'HL needs a leg too, not just the hypotenuse.', 'SSS needs three pairs of sides. Only one pair is known.', 'Right triangles come in many sizes and shapes.'],
        h: 'What two things does HL need?',
        sol: ['HL: hypotenuse and one leg.', 'Only the hypotenuse is known, so there is not enough information.'], lvl: 1 },

      /* ---------- 5.6 ---------- */
      { t: '5.6', q: 'Which postulate or theorem proves the triangles congruent?', f: fASA,
        c: ['ASA', 'AAS', 'SAS', 'Not enough information'],
        w: ['∠A, the side ' + ov('AB') + ', and ∠B. The side is between the angles.', 'In AAS the side is NOT between the angles. Here ' + ov('AB') + ' is between ∠A and ∠B.', 'SAS needs two pairs of sides. Only one is marked.', 'Two angles and the included side are enough.'],
        h: 'Is the marked side between the two marked angles?',
        sol: ['Marked: ∠A ≅ ∠D, ∠B ≅ ∠E, ' + ov('AB') + ' ≅ ' + ov('DE') + '.', ov('AB') + ' connects A and B, so it is included.', 'ASA.'], lvl: 1 },
      { t: '5.6', q: 'Which postulate or theorem proves the triangles congruent?', f: fAAS,
        c: ['AAS', 'ASA', 'SAS', 'Not enough information'],
        w: ['Two angles and a side that is not between them.', 'For ASA the side must be ' + ov('AB') + '. The marked side is ' + ov('BC') + '.', 'SAS needs two pairs of sides.', 'AAS works, so there is enough information.'],
        h: 'Does the marked side connect the two marked angles?',
        sol: ['Marked: ∠A, ∠B, and ' + ov('BC') + '.', ov('BC') + ' does not connect A and B.', 'AAS.'], lvl: 1 },
      { t: '5.6', q: 'Which postulate or theorem proves the triangles congruent?', f: fAAA,
        c: ['Not enough information', 'AAA', 'ASA', 'AAS'],
        w: ['Only angles are marked. Same angles can come in different sizes.', 'AAA is not a congruence test. It only shows the same shape.', 'ASA needs a pair of congruent sides.', 'AAS needs a pair of congruent sides.'],
        h: 'Are any sides marked?',
        sol: ['Only angles are marked.', 'AAA does not prove congruence: not enough information.'], lvl: 1 },
      { t: '5.6', q: 'Which postulate or theorem proves the triangles congruent?', f: f56q4,
        c: ['Not enough information', 'SAS', 'AAS', 'SSS'],
        w: ['The sides ' + ov('CA') + ' and ' + ov('BC') + ' meet at C, but ∠A is marked. That is SSA.', 'SAS would need ∠C, the angle where ' + ov('CA') + ' and ' + ov('BC') + ' meet.', 'AAS needs two pairs of angles.', 'Only two pairs of sides are marked.'],
        h: 'Where do the two marked sides meet? Is that the marked angle?',
        sol: ['The marked sides meet at C.', 'The marked angle is ∠A.', 'SSA is not a test: not enough information.'], lvl: 1 },
      { t: '5.6', q: 'Which postulate or theorem proves △ABD ≅ △CBD?', f: fKiteASA,
        c: ['ASA', 'AAS', 'Not enough information', 'SAS'],
        w: ['Angles at B and D, and the shared side ' + ov('BD') + ' between them.', ov('BD') + ' connects B and D, so it is included: ASA, not AAS.', 'The shared side ' + ov('BD') + ' counts (Reflexive Property).', 'Only one pair of sides is known.'],
        h: 'The triangles share a side. Where is it compared to the marked angles?',
        sol: ['∠ABD ≅ ∠CBD and ∠ADB ≅ ∠CDB (marked).', ov('BD') + ' ≅ ' + ov('BD') + ' (Reflexive).', ov('BD') + ' is between B and D: ASA.'], lvl: 2 },
      { t: '5.6', q: 'Which postulate or theorem proves △AEB ≅ △DEC?', f: fBowASA,
        c: ['ASA', 'AAS', 'SAS', 'Not enough information'],
        w: ['∠A, side ' + ov('AE') + ', and the vertical angle at E. ' + ov('AE') + ' connects A and E.', ov('AE') + ' IS between ∠A and ∠E, so it is ASA.', 'Only one pair of sides is known.', 'The vertical angles at E give the second pair of angles.'],
        h: 'Find the free pair of angles. Then check where the marked side is.',
        sol: ['∠BAE ≅ ∠CDE (marked) and ' + ov('AE') + ' ≅ ' + ov('DE') + ' (marked).', '∠AEB ≅ ∠DEC (vertical angles).', ov('AE') + ' is between ∠A and ∠E: ASA.'], lvl: 2 },
      { t: '5.6', q: 'Which postulate or theorem proves △AEB ≅ △DEC?', f: fBowAAS,
        c: ['AAS', 'ASA', 'SAS', 'Not enough information'],
        w: ['∠B, the vertical angle at E, and ' + ov('AE') + ', which does not connect B and E.', 'For ASA the side would be ' + ov('BE') + '. The marked side is ' + ov('AE') + '.', 'Only one pair of sides is known.', 'The vertical angles at E give the second pair of angles.'],
        h: 'The angles you know are at B and E. Which side connects B and E?',
        sol: ['∠ABE ≅ ∠DCE (marked), ∠AEB ≅ ∠DEC (vertical angles).', 'The side connecting B and E is ' + ov('BE') + ', but ' + ov('AE') + ' is marked.', 'AAS.'], lvl: 2 },
      { t: '5.6', q: 'What else do you need to prove △ABC ≅ △DEF by ASA?', f: f56q8,
        c: ['∠B ≅ ∠E', '∠C ≅ ∠F', ov('AC') + ' ≅ ' + ov('DF'), ov('BC') + ' ≅ ' + ov('EF')],
        w: ['Then ' + ov('AB') + ' is between ∠A and ∠B: ASA.', '∠C is not at an end of ' + ov('AB') + '. That gives AAS, not ASA.', 'That gives two sides with ∠A between them: SAS, not ASA.', 'That gives SSA, which does not work.'],
        h: 'For ASA, the marked side must be between the two angles. What are the endpoints of ' + ov('AB') + '?',
        sol: [ov('AB') + ' has endpoints A and B.', '∠A is marked, so you need the angle at B.', '∠B ≅ ∠E.'], lvl: 1 },
      { t: '5.6', q: 'Why does AAA NOT prove two triangles congruent?',
        c: ['Triangles with the same angles can be different sizes.', 'Three angles always add to 180°, so they never match.', 'AAA only works for right triangles.', 'AAA proves congruence only if the angles are acute.'],
        w: ['A small triangle and a big one can have the very same angles.', 'Angles can match. Matching angles just do not fix the size.', 'AAA does not work for any triangles. HL is the right-triangle test.', 'Acute angles do not fix the size either.'],
        h: 'Picture a small photo and a poster of the same picture.',
        sol: ['AAA fixes the shape.', 'It does not fix the size, so the triangles may not be congruent.'], lvl: 1 },
      { t: '5.6', q: 'In the figure, ' + ov('BC') + ' ≅ ' + ov('BD') + ', both triangles share ' + ov('AB') + ' and ∠A. What does the figure show?', f: fAmb,
        c: ['SSA does not prove triangles congruent.', 'SAS does not prove triangles congruent.', '△ABC ≅ △ABD by SSA.', '△ABC ≅ △ABD by HL.'],
        w: ['Two sides and a non-included angle match, but the triangles are clearly different.', '∠A is not between ' + ov('AB') + ' and ' + ov('BC') + ', so this is not SAS. SAS does work.', 'The triangles are different sizes, so they are not congruent.', 'There are no right angles, and the triangles are not congruent.'],
        h: 'Compare the two triangles. Are they the same size?',
        sol: ['Both triangles have ' + ov('AB') + ', a congruent side from B, and ∠A.', 'But one is skinny and one is wide.', 'So SSA is not a congruence test.'], lvl: 1 },
      { t: '5.6', q: 'Which reason goes in step 3?<br>' + pf([['∠ABD ≅ ∠CBD, ∠ADB ≅ ∠CDB', 'Given'], [ov('BD') + ' ≅ ' + ov('BD'), 'Reflexive Property of Congruence'], ['△ABD ≅ △CBD', '?']]), f: fKiteASA,
        c: ['ASA', 'AAS', 'SAS', 'CPCTC'],
        w: ['Angle at B, side ' + ov('BD') + ', angle at D. The side is between the angles.', ov('BD') + ' is between ∠B and ∠D, so it is ASA, not AAS.', 'Only one pair of sides is known.', 'CPCTC is used after the triangles are proved congruent, not to prove it.'],
        h: 'List what you have in order around the triangle: angle, side, angle?',
        sol: ['Step 1 gives two pairs of angles at B and D.', 'Step 2 gives ' + ov('BD') + ', which joins B and D.', 'ASA.'], lvl: 2 },
      { t: '5.6', q: 'Which postulate or theorem proves the triangles congruent?', f: fRtAAS,
        c: ['AAS', 'HL', 'SAS', 'Not enough information'],
        w: ['Right angles (∠C ≅ ∠F), ∠A ≅ ∠D, and the hypotenuse, which is not between ∠A and ∠C.', 'HL needs a leg. Here an angle is marked instead.', 'SAS needs two pairs of sides. Only one pair of sides is marked here.', 'Two angles and a side are enough (AAS).'],
        h: 'The right angles are a pair of congruent angles. Is the marked side between the two angle pairs?',
        sol: ['All right angles are congruent: ∠C ≅ ∠F.', '∠A ≅ ∠D and ' + ov('AB') + ' ≅ ' + ov('DE') + ' (marked).', ov('AB') + ' is not between ∠A and ∠C: AAS.'], lvl: 2 },
      { t: '5.6', q: 'Which of these is NOT a way to prove triangles congruent?',
        c: ['SSA', 'AAS', 'HL', 'SAS'],
        w: ['SSA can make two different triangles.', 'AAS works (it becomes ASA by the Third Angles Theorem).', 'HL works for right triangles.', 'SAS works when the angle is between the sides.'],
        h: 'Two of the six letter combos do not work. One of them is here.',
        sol: ['The tests that work: SSS, SAS, ASA, AAS, HL.', 'SSA is not on the list.'], lvl: 1 },

      /* ---------- 5.7 ---------- */
      { t: '5.7', q: 'Which reason goes in step 5?<br>' + pf([['E is the midpoint of ' + ov('AD') + ' and of ' + ov('BC') + '.', 'Given'], [ov('AE') + ' ≅ ' + ov('DE') + ', ' + ov('BE') + ' ≅ ' + ov('CE'), 'Definition of midpoint'], ['∠AEB ≅ ∠DEC', 'Vertical Angles Congruence Theorem'], ['△AEB ≅ △DEC', 'SAS'], [ov('AB') + ' ≅ ' + ov('DC'), '?']]), f: fBowPlain,
        c: ['CPCTC', 'SAS', 'Reflexive Property of Congruence', 'Definition of midpoint'],
        w: ['The triangles are already congruent (step 4), so their matching sides are congruent.', 'SAS proves triangles congruent. Step 5 is about one pair of sides.', ov('AB') + ' and ' + ov('DC') + ' are two different segments, not one shared segment.', 'Neither A, B, C, nor D is a midpoint.'],
        h: 'The triangles were proved congruent in step 4. What comes next?',
        sol: ['Step 4: △AEB ≅ △DEC.', ov('AB') + ' and ' + ov('DC') + ' are corresponding sides.', 'CPCTC.'], lvl: 2 },
      { t: '5.7', q: 'You want to prove two segments are congruent with CPCTC. What must you do first?',
        c: ['Prove that the triangles containing them are congruent.', 'Measure the segments with a ruler.', 'Show that the triangles are right triangles.', 'Show that the triangles have the same angles (AAA).'],
        w: ['CPCTC only works after the triangles are proved congruent.', 'A proof uses reasons, not measuring.', 'The triangles do not need to be right triangles.', 'AAA does not prove triangles congruent.'],
        h: 'CPCTC talks about parts of CONGRUENT triangles.',
        sol: ['First: prove the triangles congruent (SSS, SAS, ASA, AAS, or HL).', 'Then: CPCTC.'], lvl: 1 },
      { t: '5.7', q: 'How wide is the pond from A to B?', f: fPond38,
        c: ['38 m', '76 m', '19 m', 'It cannot be found.'],
        w: ['△AEB ≅ △DEC by SAS (vertical angles at E), so AB = DC by CPCTC.', '76 doubles DC. AB matches DC; it is not twice as long.', '19 halves DC. The triangles are the same size.', 'The marks and the vertical angles prove the triangles congruent, so it can be found.'],
        h: 'Which side of △DEC matches ' + ov('AB') + '?',
        sol: ['△AEB ≅ △DEC by SAS (marked sides, vertical angles).', ov('AB') + ' ↔ ' + ov('DC') + ', so AB = DC by CPCTC.', 'AB = 38 m.'], lvl: 1 },
      { t: '5.7', q: 'Find x.', f: f57q4,
        c: ['17', '23', '40', '34'],
        w: ['The triangles are congruent by SAS, so ∠C ≅ ∠F by CPCTC: 2x + 6 = 40, x = 17.', '23 comes from adding 6 instead of subtracting: 2x = 46.', '40 is the angle measure, not x.', '34 is 2x. Divide by 2 to finish.'],
        h: 'First decide if the triangles are congruent. Then match ∠C with its partner.',
        sol: ['SAS: △ABC ≅ △DEF.', 'CPCTC: ∠C ≅ ∠F, so 2x + 6 = 40.', '2x = 34, so x = 17.'], lvl: 1 },
      { t: '5.7', q: 'What does CPCTC stand for?',
        c: ['Corresponding Parts of Congruent Triangles are Congruent', 'Congruent Parts of Corresponding Triangles are Complementary', 'Corresponding Points of Congruent Triangles are Collinear', 'Congruent Polygons Can Turn and Change'],
        w: ['This is it: matching parts of congruent triangles are congruent.', 'Parts are congruent, not complementary.', 'CPCTC is about sides and angles, not points on a line.', 'Congruent figures do not change size or shape.'],
        h: 'It says matching parts are the same.',
        sol: ['C-P-C-T-C: Corresponding Parts of Congruent Triangles are Congruent.'], lvl: 1 },
      { t: '5.7', q: 'Which reason goes in step 3?<br>' + pf([[ov('AB') + ' ≅ ' + ov('CB') + ', ' + ov('AD') + ' ≅ ' + ov('CD'), 'Given'], [ov('BD') + ' ≅ ' + ov('BD'), 'Reflexive Property of Congruence'], ['△ABD ≅ △CBD', '?'], ['∠ABD ≅ ∠CBD', 'CPCTC']]), f: fKiteSSS,
        c: ['SSS', 'SAS', 'CPCTC', 'HL'],
        w: ['Steps 1 and 2 give three pairs of congruent sides.', 'No angle is known yet. The angle comes later, from CPCTC.', 'CPCTC cannot prove the triangles congruent. It is used after.', 'There are no right angles.'],
        h: 'Count what steps 1 and 2 give you: sides or angles?',
        sol: ['Step 1: two pairs of sides. Step 2: a third pair.', 'Three pairs of sides: SSS.'], lvl: 2 },
      { t: '5.7', q: 'Which step in this proof has a mistake?<br>' + pf([[ov('AE') + ' ≅ ' + ov('DE') + ', ∠BAE ≅ ∠CDE', 'Given'], [ov('AB') + ' ≅ ' + ov('DC'), 'CPCTC'], ['∠AEB ≅ ∠DEC', 'Vertical Angles Congruence Theorem'], ['△AEB ≅ △DEC', 'ASA']]), f: fBowASA,
        c: ['Step 2: it uses CPCTC before the triangles are proved congruent.', 'Step 3: it should say Reflexive Property.', 'Step 4: it should say SAS.', 'Step 1: these parts cannot be given.'],
        w: ['CPCTC can only come after the step that proves the triangles congruent (step 4).', '∠AEB and ∠DEC are vertical angles, so step 3 is right.', '∠A, ' + ov('AE') + ', ∠E is angle-side-angle, so ASA is right.', 'The given matches the marks in the figure.'],
        h: 'Which step uses a fact about the triangles before you know they are congruent?',
        sol: ['The triangles are proved congruent in step 4.', 'Step 2 uses CPCTC before that.', 'Step 2 should move after step 4.'], lvl: 2 },
      { t: '5.7', q: '△RST ≅ △UVW. Which statement can you conclude by CPCTC?',
        c: [ov('RT') + ' ≅ ' + ov('UW'), ov('RS') + ' ≅ ' + ov('VW'), '∠S ≅ ∠W', '∠R ≅ ∠V'],
        w: ['R ↔ U and T ↔ W, so ' + ov('RT') + ' ≅ ' + ov('UW') + '.', ov('RS') + ' matches ' + ov('UV') + '.', '∠S matches ∠V.', '∠R matches ∠U.'],
        h: 'Line up the letters: R ↔ ?, S ↔ ?, T ↔ ?.',
        sol: ['R ↔ U, S ↔ V, T ↔ W.', 'RT → UW.'], lvl: 1 },
      { t: '5.7', q: 'The marks prove △ABD ≅ △CBD. Find m∠BAD.', f: fKiteAng,
        c: ['98°', '23°', '82°', '146°'],
        w: ['SSS, then CPCTC: 4x + 6 = 3x + 29, so x = 23 and m∠BAD = 4(23) + 6 = 98°.', '23 is x. Plug it in.', '82° = 180 − 98, the supplement. The angles are congruent, not supplementary.', 'This comes from 29 + 6 = 35 instead of 29 − 6 = 23: then 4(35) + 6 = 146.'],
        h: 'First name the test (look at the shared side). Then ∠BAD and ∠BCD are matching angles.',
        sol: ['△ABD ≅ △CBD by SSS, so ∠BAD ≅ ∠BCD by CPCTC.', '4x + 6 = 3x + 29. Subtract 3x: x + 6 = 29, so x = 23.', 'm∠BAD = 4(23) + 6 = 98°.'], lvl: 2 },
      { t: '5.7', q: 'A pole stands straight up. Two wires go from the top P to points A and C on flat ground, the same distance from the base B. Why are the wires the same length?', f: fPole,
        c: ['△PBA ≅ △PBC by SAS, then PA = PC by CPCTC.', '△PBA ≅ △PBC by HL, then PA = PC by CPCTC.', 'PA = PC by CPCTC alone.', '△PBA ≅ △PBC by SSS, then PA = PC by CPCTC.'],
        w: ['AB ≅ CB, the right angles at B, and the shared side PB give SAS.', 'HL needs the hypotenuses PA and PC to be congruent, and that is what you are trying to prove.', 'You must prove the triangles congruent before using CPCTC.', 'SSS needs PA ≅ PC, which is what you are trying to prove.'],
        h: 'List what you know: two pairs of sides and an angle. Where is the angle?',
        sol: [ov('AB') + ' ≅ ' + ov('CB') + ', ∠PBA ≅ ∠PBC (right angles), ' + ov('PB') + ' ≅ ' + ov('PB') + ' (Reflexive).', 'The right angle is between the sides: SAS.', 'CPCTC: PA = PC.'], lvl: 2 },
      { t: '5.7', q: '△ABC ≅ △DEF. AB = 9 and m∠E = 64°. Which must be true?',
        c: ['DE = 9 and m∠B = 64°', 'DF = 9 and m∠B = 64°', 'DE = 9 and m∠C = 64°', 'EF = 9 and m∠A = 64°'],
        w: [ov('AB') + ' ↔ ' + ov('DE') + ' and ∠B ↔ ∠E.', ov('DF') + ' matches ' + ov('AC') + ', not ' + ov('AB') + '.', '∠E matches ∠B, not ∠C.', ov('EF') + ' matches ' + ov('BC') + ', and ∠E matches ∠B.'],
        h: 'Use the letter positions in the congruence statement.',
        sol: ['A ↔ D, B ↔ E, C ↔ F.', 'AB = DE = 9.', 'm∠B = m∠E = 64°.'], lvl: 1 },
      { t: '5.7', q: '△AEB ≅ △DEC, and E is on ' + ov('AD') + '. By CPCTC, ' + ov('AE') + ' ≅ ' + ov('DE') + '. What can you conclude about E?', f: fBowPlain,
        c: ['E is the midpoint of ' + ov('AD') + '.', 'E is the midpoint of ' + ov('AB') + '.', ov('AD') + ' is perpendicular to ' + ov('BC') + '.', 'E is the vertex of a right angle.'],
        w: ['E splits ' + ov('AD') + ' into two congruent parts, so E is its midpoint.', 'E is not on ' + ov('AB') + '.', 'Congruent segments do not tell you anything about right angles.', 'Nothing here shows a right angle.'],
        h: 'A point that cuts a segment into two congruent pieces has a special name.',
        sol: ['AE = DE, and E is on ' + ov('AD') + '.', 'So E is the midpoint of ' + ov('AD') + '.'], lvl: 1 },

      /* ---------- 5.8 ---------- */
      { t: '5.8', q: 'Find the distance between (1, 1) and (5, 4).',
        c: ['5', '7', '25', '1'],
        w: ['√((5 − 1)² + (4 − 1)²) = √(16 + 9) = √25 = 5.', '7 = 4 + 3 adds the changes without squaring. Use the distance formula.', '25 is the number under the square root. Take the square root.', '1 = 4 − 3 subtracts the changes. Square them and add.'],
        h: 'Find the change in x and the change in y. Square each, add, and take the square root.',
        sol: ['Change in x: 5 − 1 = 4. Change in y: 4 − 1 = 3.', '4² + 3² = 16 + 9 = 25.', '√25 = 5.'], lvl: 1 },
      { t: '5.8', q: 'You want to place a right triangle with legs 6 and 4 on a grid. Which vertices make the math easiest?',
        c: ['(0, 0), (6, 0), (0, 4)', '(2, 3), (8, 3), (2, 7)', '(0, 0), (6, 0), (3, 4)', '(0, 0), (4, 0), (0, 4)'],
        w: ['A vertex at the origin with legs on the axes. Many coordinates are 0.', 'This triangle works, but no point is at the origin, so the math is harder.', 'This is not a right triangle.', 'These legs are 4 and 4, not 6 and 4.'],
        h: 'Put the right angle at the origin and the legs on the axes.',
        sol: ['Right angle at (0, 0).', 'One leg along the x-axis to (6, 0), the other along the y-axis to (0, 4).'], lvl: 1 },
      { t: '5.8', q: 'Find AC.', f: g58q3,
        c: ['10', '14', '100', '2'],
        w: ['AB = 6 and BC = 8, so AC = √(36 + 64) = √100 = 10.', '14 = 6 + 8 adds the legs. Use the distance formula.', '100 is under the square root. Take the square root.', '2 = 8 − 6. Square the changes and add.'],
        h: 'Count the change in x and the change in y from A to C.',
        sol: ['Change in x: 2 − (−4) = 6. Change in y: 5 − (−3) = 8.', '6² + 8² = 36 + 64 = 100.', 'AC = √100 = 10.'], lvl: 1 },
      { t: '5.8', q: 'Find all the side lengths. Which statement is correct?', f: g58q4,
        c: ['△JKL ≅ △MPN by SSS', '△JKL ≅ △MNP by SSS', '△JKL ≅ △NMP by SSS', 'The triangles are not congruent.'],
        w: ['JK = MP = 4, JL = MN = 3, KL = PN = 5. So J ↔ M, K ↔ P, L ↔ N.', 'This matches JK (4) with MN (3).', 'This matches J with N. J has the right angle, and so does M, not N.', 'All three pairs of sides match, so they are congruent.'],
        h: 'Find JK, JL, MN, and MP by counting. Then match sides by length.',
        sol: ['JK = 4, JL = 3, KL = √(16 + 9) = 5.', 'MP = 4, MN = 3, NP = √(9 + 16) = 5.', 'Match by length: J ↔ M, K ↔ P, L ↔ N. △JKL ≅ △MPN by SSS.'], lvl: 2 },
      { t: '5.8', q: 'Find the midpoint of the segment from (−2, 4) to (6, 0).',
        c: ['(2, 2)', '(4, 4)', '(8, −4)', '(−4, 2)'],
        w: ['((−2 + 6) ÷ 2, (4 + 0) ÷ 2) = (2, 2).', 'This adds but forgets to divide by 2.', 'This subtracts the coordinates and does not divide. Add, then divide by 2.', 'This uses (−2 − 6) ÷ 2 for x. Add the x-values.'],
        h: 'Average the x-values. Average the y-values.',
        sol: ['x: (−2 + 6) ÷ 2 = 4 ÷ 2 = 2.', 'y: (4 + 0) ÷ 2 = 2.', 'Midpoint (2, 2).'], lvl: 1 },
      { t: '5.8', q: 'On a grid, the slope of ' + ov('AB') + ' is 2 and the slope of ' + ov('BC') + ' is −1/2. What does this show?',
        c: ['∠B is a right angle, because 2 × (−1/2) = −1.', ov('AB') + ' ∥ ' + ov('BC') + ', because the slopes use the same numbers.', ov('AB') + ' ≅ ' + ov('BC') + ', because the slopes are opposites.', 'B is the midpoint of ' + ov('AC') + '.'],
        w: ['Slopes that multiply to −1 are perpendicular, so they make a right angle.', 'Parallel lines have EQUAL slopes. 2 and −1/2 are not equal.', 'Slope does not tell length. Use the distance formula for length.', 'Slopes cannot tell you about a midpoint.'],
        h: 'Multiply the two slopes.',
        sol: ['2 × (−1/2) = −1.', 'Perpendicular segments meet at a right angle, so ∠B = 90°.'], lvl: 1 },
      { t: '5.8', q: 'Which work proves △OPQ is isosceles?', f: gIso,
        c: ['OQ = √(4² + 3²) = 5 and PQ = √(4² + 3²) = 5', 'OP = 8 and OQ = 5', 'The slope of ' + ov('OQ') + ' is 3/4 and the slope of ' + ov('PQ') + ' is −3/4.', 'The midpoint of ' + ov('OP') + ' is (4, 0).'],
        w: ['Two sides are both 5, so they are congruent.', '8 and 5 are different. This shows two sides that are NOT congruent.', 'Slopes describe direction, not length. You need lengths.', 'A midpoint alone does not compare two side lengths.'],
        h: 'Isosceles means two sides have the same length. Which tool finds length?',
        sol: ['OQ = √((4 − 0)² + (3 − 0)²) = 5.', 'PQ = √((4 − 8)² + (3 − 0)²) = 5.', 'OQ = PQ, so △OPQ is isosceles.'], lvl: 2 },
      { t: '5.8', q: 'Which formula do you use to show two segments on a grid are congruent?',
        c: ['The distance formula', 'The slope formula', 'The midpoint formula', 'The Triangle Sum Theorem'],
        w: ['Congruent segments have equal lengths, and the distance formula finds length.', 'Slope shows parallel or perpendicular, not length.', 'The midpoint formula finds the middle point, not a length.', 'That theorem is about angles, not segment lengths.'],
        h: 'Congruent segments have the same what?',
        sol: ['Congruent segments have equal length.', 'The distance formula finds length.'], lvl: 1 },
      { t: '5.8', q: 'Point D is on the x-axis, D is not B, and △ADC ≅ △ABC. Find D.', f: g58q9,
        c: ['(−4, 0)', '(−3, 0)', '(8, 0)', '(−5, 0)'],
        w: ['AD must equal AB = 4, so D is 4 units left of A. Then DC = 5 = BC.', 'This uses AC = 3. AD must match AB, which is 4.', '(8, 0) doubles AB. AD should be 4.', 'This uses the hypotenuse 5. AD must match AB.'],
        h: 'In △ADC ≅ △ABC, D matches B. So ' + ov('AD') + ' matches which side?',
        sol: ['D ↔ B, so AD = AB = 4.', 'D is on the x-axis, 4 units from A, on the other side: (−4, 0).', 'Check: DC = √(16 + 9) = 5 = BC. ✓'], lvl: 2 },
      { t: '5.8', q: 'Find the length of the segment from (−3, 2) to (5, 2).',
        c: ['8', '2', '−8', '10'],
        w: ['Same y-value, so subtract x-values: 5 − (−3) = 8.', '5 − 3 = 2 drops the negative sign. 5 − (−3) = 5 + 3.', 'Length is never negative. You subtracted in the wrong order.', '10 adds 5 + 3 + 2. Only the x-values change.'],
        h: 'The y-values are the same. Only the x-values change.',
        sol: ['The segment is horizontal.', 'Length = 5 − (−3) = 5 + 3 = 8.'], lvl: 1 },
      { t: '5.8', q: 'The midpoint of diagonal ' + ov('OB') + ' and the midpoint of diagonal ' + ov('AC') + ' are both (3, 2). What does this prove?', f: gRect,
        c: ['The diagonals bisect each other.', 'The diagonals are perpendicular.', 'The diagonals are parallel.', 'The rectangle is a square.'],
        w: ['Each diagonal’s middle point is on the other diagonal, so each cuts the other in half.', 'Midpoints do not tell you about angles. (These diagonals are not perpendicular.)', 'The diagonals cross at (3, 2), so they cannot be parallel.', 'The sides are 6 and 4, so it is not a square.'],
        h: 'What does it mean when two segments share the same midpoint?',
        sol: ['Midpoint of ' + ov('OB') + ' = (3, 2) and midpoint of ' + ov('AC') + ' = (3, 2).', 'They share a midpoint, so each one cuts the other in half.', 'The diagonals bisect each other.'], lvl: 2 },

      /* ---------- 5.9 ---------- */
      { t: '5.9', q: 'The marks show ' + ov('AB') + ' ≅ ' + ov('CD') + '. Why is ' + ov('AC') + ' ≅ ' + ov('DB') + '?', f: fOver,
        c: ['Add the same middle piece to both: <i>AB</i> + <i>BC</i> = <i>CD</i> + <i>BC</i> (Segment Addition).', 'Reflexive Property of Congruence', 'CPCTC', 'If two segments are radii of the same circle, then they are ≅.'],
        w: ['Each long segment is a marked piece plus the shared middle piece ' + ov('BC') + '. Equal pieces plus the same piece give equal wholes.', 'The Reflexive Property is for ONE segment in both triangles. ' + ov('AC') + ' and ' + ov('DB') + ' are two different segments.', 'CPCTC comes after the triangles are proved congruent. You need this step before that.', 'There is no circle in this picture.'],
        h: 'Which small piece is inside BOTH ' + ov('AC') + ' and ' + ov('DB') + '?',
        sol: ['<i>AB</i> = <i>CD</i> (marked).', 'Add <i>BC</i> to both: <i>AB</i> + <i>BC</i> = <i>CD</i> + <i>BC</i>.', 'Segment Addition: <i>AB</i> + <i>BC</i> = <i>AC</i> and <i>CD</i> + <i>BC</i> = <i>DB</i>. So ' + ov('AC') + ' ≅ ' + ov('DB') + '.'], lvl: 1 },
      { t: '5.9', q: 'Which congruence statement is correct?', f: fOver,
        c: ['△ACE ≅ △DBF', '△ACE ≅ △BDF', '△ACE ≅ △FDB', '△ABE ≅ △DCF'],
        w: ['The arcs match A with D. The one-tick sides match E with F. So C goes with B.', 'This matches A with B. The arcs show that A goes with D.', 'This matches A with F. A must match D, the other angle with an arc.', 'No segment joins B and E, so △ABE is not one of the triangles. The triangles use the long sides ' + ov('AC') + ' and ' + ov('DB') + '.'],
        h: 'Pull the triangles apart. Which vertex has the same arc as A?',
        sol: ['The two triangles are △ACE and △DBF.', '∠A ≅ ∠D (arcs), so A ↔ D. ' + ov('AE') + ' ≅ ' + ov('DF') + ', so E ↔ F.', 'The last letters match: C ↔ B. So △ACE ≅ △DBF.'], lvl: 1 },
      { t: '5.9', q: 'Which shortcut proves △ACE ≅ △DBF?', f: fOver,
        c: ['SAS', 'SSS', 'ASA', 'HL'],
        w: [ov('AE') + ' ≅ ' + ov('DF') + ' and ∠A ≅ ∠D are marked. ' + ov('AC') + ' ≅ ' + ov('DB') + ' comes from adding the middle piece. ∠A is between ' + ov('AE') + ' and ' + ov('AC') + '.', 'SSS needs a third pair of sides. ' + ov('CE') + ' and ' + ov('BF') + ' are not marked.', 'ASA needs two pairs of angles. Only ∠A and ∠D are marked.', 'HL needs right triangles. No right angles are marked.'],
        h: 'First get ' + ov('AC') + ' ≅ ' + ov('DB') + ' from the middle piece. Then check where the marked angle is.',
        sol: [ov('AE') + ' ≅ ' + ov('DF') + ' (marked) and ∠A ≅ ∠D (marked).', ov('AC') + ' ≅ ' + ov('DB') + ' (Segment Addition with the middle piece ' + ov('BC') + ').', '∠A is between the two sides: SAS.'], lvl: 1 },
      { t: '5.9', q: 'The marks prove △ACE ≅ △DBF. Find <i>CE</i>.', f: fOverX,
        c: ['15', '6', '12', '9'],
        w: ['CPCTC: <i>CE</i> = <i>BF</i>, so 2x + 3 = 4x − 9. Then x = 6, and <i>CE</i> = 2(6) + 3 = 15.', '6 is x. Plug it back in to find <i>CE</i>.', '12 is 2x. Divide by 2 to get x = 6, then find <i>CE</i>.', '9 comes from x = 3. That happens if you write 2x = 9 − 3 instead of 9 + 3.'],
        h: 'Which side of △DBF matches ' + ov('CE') + '? Use the letter order.',
        sol: ['C ↔ B and E ↔ F, so ' + ov('CE') + ' ↔ ' + ov('BF') + '. CPCTC: 2x + 3 = 4x − 9.', '12 = 2x, so x = 6.', '<i>CE</i> = 2(6) + 3 = 15. Check: <i>BF</i> = 4(6) − 9 = 15. ✓'], lvl: 1 },
      { t: '5.9', q: 'Given: ' + ov('AB') + ' ≅ ' + ov('AC') + ' and ' + ov('BD') + ' ≅ ' + ov('CE') + '. Which reason shows ' + ov('AD') + ' ≅ ' + ov('AE') + '?', f: fShare,
        c: ['Segment Addition: <i>AB</i> + <i>BD</i> = <i>AD</i> and <i>AC</i> + <i>CE</i> = <i>AE</i>, and ≅ pieces add up to ≅ wholes.', 'Reflexive Property of Congruence', 'CPCTC', 'If midpoint, then two ≅ segments.'],
        w: ['Each whole segment is made of two pieces, and the pieces are congruent.', ov('AD') + ' and ' + ov('AE') + ' are two different segments, not one shared segment.', 'No triangles have been proved congruent yet.', 'No midpoint is given. (B is not the middle of ' + ov('AD') + ': <i>AB</i> and <i>BD</i> have different marks.)'],
        h: ov('AD') + ' is made of two pieces. So is ' + ov('AE') + '.',
        sol: ['<i>AB</i> = <i>AC</i> and <i>BD</i> = <i>CE</i> (given).', 'Add: <i>AB</i> + <i>BD</i> = <i>AC</i> + <i>CE</i>.', 'Segment Addition: <i>AD</i> = <i>AE</i>, so ' + ov('AD') + ' ≅ ' + ov('AE') + '.'], lvl: 2 },
      { t: '5.9', q: 'Given: ' + ov('AB') + ' ≅ ' + ov('AC') + ' and ' + ov('BD') + ' ≅ ' + ov('CE') + '. Which shortcut proves △ABE ≅ △ACD?', f: fShare,
        c: ['SAS', 'SSS', 'ASA', 'Not enough information'],
        w: [ov('AB') + ' ≅ ' + ov('AC') + ' (given), ∠A ≅ ∠A (shared), and ' + ov('AE') + ' ≅ ' + ov('AD') + ' (Segment Addition). ∠A is between the two sides.', 'SSS needs ' + ov('BE') + ' ≅ ' + ov('CD') + '. You do not know that yet. It comes later, from CPCTC.', 'ASA needs two pairs of angles. You only have the shared angle.', 'The shared angle ∠A is a free pair. Do not forget it.'],
        h: 'Both triangles use the corner at A. What does that give you?',
        sol: [ov('AB') + ' ≅ ' + ov('AC') + ' (given).', '<i>AB</i> + <i>BD</i> = <i>AC</i> + <i>CE</i>, so ' + ov('AE') + ' ≅ ' + ov('AD') + ' (Segment Addition).', '∠A ≅ ∠A (Reflexive Property). ∠A is between the sides: SAS.'], lvl: 2 },
      { t: '5.9', q: 'Which part do △ABC and △BAD share?', f: fTrap,
        c: ['Side ' + ov('AB'), 'Side ' + ov('AC'), 'Side ' + ov('BD'), 'They share no parts.'],
        w: ['Both triangles have A and B as vertices, so ' + ov('AB') + ' is in both. Reason: Reflexive Property of Congruence.', ov('AC') + ' is only in △ABC.', ov('BD') + ' is only in △BAD.', 'Overlapping triangles often share a side or an angle. Here they share the bottom side.'],
        h: 'Find the two letters that are in both names.',
        sol: ['△ABC has A, B, and C. △BAD has B, A, and D.', 'Both have A and B, so both have side ' + ov('AB') + '.', ov('AB') + ' ≅ ' + ov('AB') + ' by the Reflexive Property of Congruence.'], lvl: 1 },
      { t: '5.9', q: 'The marks show ' + ov('AD') + ' ≅ ' + ov('BC') + ' and ' + ov('AC') + ' ≅ ' + ov('BD') + '. Which statement is correct?', f: fTrap,
        c: ['△ABC ≅ △BAD by SSS', '△ABC ≅ △ABD by SSS', '△ABC ≅ △BAD by SAS', '△ABC ≅ △DAB by SSS'],
        w: ['A ↔ B, B ↔ A, and C ↔ D. Then ' + ov('BC') + ' ↔ ' + ov('AD') + ' and ' + ov('CA') + ' ↔ ' + ov('DB') + ', just like the marks. The third pair is the shared side ' + ov('AB') + '.', 'This matches ' + ov('BC') + ' with ' + ov('BD') + ' and ' + ov('AC') + ' with ' + ov('AD') + '. Those are not the marked pairs. Watch the letter order.', 'The triangle names are right, but no angles are marked. Three pairs of sides is SSS.', 'This matches A with D. Then ' + ov('BC') + ' would match ' + ov('AB') + ', which is not marked.'],
        h: 'Match ' + ov('BC') + ' with its marked partner first. Which letters have to swap?',
        sol: ['Marked: ' + ov('BC') + ' ≅ ' + ov('AD') + ' and ' + ov('CA') + ' ≅ ' + ov('DB') + '. Shared: ' + ov('AB') + '.', ov('BC') + ' ↔ ' + ov('AD') + ' means B ↔ A and C ↔ D. Then A ↔ B.', '△ABC ≅ △BAD by SSS.'], lvl: 1 },
      { t: '5.9', q: 'Find m∠ACB.', f: fTrapAng,
        c: ['70°', '40°', '50°', '110°'],
        w: ['△DAB ≅ △CBA by SAS (shared side ' + ov('AB') + '), so ∠BDA ≅ ∠ACB by CPCTC. 2x − 10 = x + 30, so x = 40 and m∠ACB = 70°.', '40 is x. Plug it in: 40 + 30 = 70.', '50 comes from x = 20. That happens if you subtract the 10 instead of adding it.', '110 is the supplement of 70. The two angles are congruent, not supplementary.'],
        h: 'Prove the triangles congruent first (look at the shared bottom side). Then find the partner of ∠BDA.',
        sol: ['SAS: ' + ov('AD') + ' ≅ ' + ov('BC') + ', ∠DAB ≅ ∠CBA, and the shared side ' + ov('AB') + '. So △DAB ≅ △CBA.', 'D ↔ C, so CPCTC gives ∠BDA ≅ ∠ACB: 2x − 10 = x + 30.', 'x = 40, so m∠ACB = 40 + 30 = 70°. Check: 2(40) − 10 = 70. ✓'], lvl: 2 },
      { t: '5.9', q: 'O is the center of the circle. Find m∠OAB.', f: fIsoC,
        c: ['35°', '70°', '55°', '110°'],
        w: [ov('OA') + ' and ' + ov('OB') + ' are radii, so △OAB is isosceles and its base angles are equal: (180 − 110) ÷ 2 = 35.', '70 is 180 − 110, the two base angles together. Divide by 2.', '55 is 110 ÷ 2. The base angles share what is LEFT of 180°, not the 110°.', '110 is the angle at the center. ∠OAB is a base angle.'],
        h: 'Two sides of △OAB are radii. What kind of triangle is it?',
        sol: [ov('OA') + ' ≅ ' + ov('OB') + ' (radii), so △OAB is isosceles and ∠OAB ≅ ∠OBA.', 'The base angles together: 180 − 110 = 70.', '70 ÷ 2 = 35, so m∠OAB = 35°.'], lvl: 1 },
      { t: '5.9', q: 'O is the center of the circle. Which reason shows ' + ov('OA') + ' ≅ ' + ov('OB') + '?', f: fIsoC,
        c: ['If two segments are radii of the same circle, then they are ≅.', 'If midpoint, then two ≅ segments.', 'Reflexive Property of Congruence', 'CPCTC'],
        w: [ov('OA') + ' and ' + ov('OB') + ' both go from the center to the circle. They are radii.', 'O is not the midpoint of any segment here. ' + ov('AB') + ' is a chord, and O is not on it.', 'The Reflexive Property is for one shared segment. ' + ov('OA') + ' and ' + ov('OB') + ' are two different segments.', 'No triangles have been proved congruent.'],
        h: 'Where do ' + ov('OA') + ' and ' + ov('OB') + ' start and end?',
        sol: [ov('OA') + ' and ' + ov('OB') + ' both go from the center O to a point on the circle.', 'So they are radii, and radii of the same circle are ≅.'], lvl: 1 },
      { t: '5.9', q: 'O is the center. ' + ov('AC') + ' and ' + ov('BD') + ' are diameters. Which pair is NOT congruent just because the segments are radii?', f: fDiam,
        c: [ov('AB') + ' and ' + ov('CD'), ov('OA') + ' and ' + ov('OC'), ov('OB') + ' and ' + ov('OD'), ov('OA') + ' and ' + ov('OD')],
        w: [ov('AB') + ' and ' + ov('CD') + ' are chords: both ends are on the circle. They are not radii. (You CAN prove them ≅, but it takes SAS and CPCTC.)', 'Both go from the center to the circle. They are radii.', 'Both go from the center to the circle. They are radii.', 'Both are radii, even though they are in different triangles.'],
        h: 'A radius has one end at the center.',
        sol: ['The radii are ' + ov('OA') + ', ' + ov('OB') + ', ' + ov('OC') + ', and ' + ov('OD') + '. Each one starts at O.', ov('AB') + ' and ' + ov('CD') + ' join two points on the circle, so they are chords.', 'Chords are not radii, so the radius reason does not work for them.'], lvl: 1 },
      { t: '5.9', q: 'Which reason goes in step 2?<br>' + pf([['O is the center. ' + ov('AC') + ' and ' + ov('BD') + ' are diameters.', 'Given'], [ov('OA') + ' ≅ ' + ov('OC') + ', ' + ov('OB') + ' ≅ ' + ov('OD'), '?'], ['∠AOB ≅ ∠COD', 'If two angles are vertical, then they are ≅.'], ['△AOB ≅ △COD', 'SAS'], [ov('AB') + ' ≅ ' + ov('CD'), 'CPCTC']]), f: fDiam,
        c: ['If two segments are radii of the same circle, then they are ≅.', 'If two angles are vertical, then they are ≅.', 'CPCTC', 'Reflexive Property of Congruence'],
        w: ['All four segments go from the center O to the circle, so they are radii.', 'That is the reason for step 3, about angles. Step 2 is about segments.', 'CPCTC can come only after step 4 proves the triangles congruent.', 'The Reflexive Property is for one shared part. ' + ov('OA') + ' and ' + ov('OC') + ' are different segments.'],
        h: 'Where do ' + ov('OA') + ', ' + ov('OB') + ', ' + ov('OC') + ', and ' + ov('OD') + ' start and end?',
        sol: ['Each segment in step 2 goes from the center O to the circle.', 'So each one is a radius.', 'Reason: If two segments are radii of the same circle, then they are ≅.'], lvl: 2 },
      { t: '5.9', q: 'O is the center, and M is the midpoint of chord ' + ov('AB') + '. Which shortcut proves △OMA ≅ △OMB?', f: fMid,
        c: ['SSS', 'SAS', 'HL', 'Not enough information'],
        w: [ov('OA') + ' ≅ ' + ov('OB') + ' (radii), ' + ov('AM') + ' ≅ ' + ov('BM') + ' (midpoint), and ' + ov('OM') + ' ≅ ' + ov('OM') + ' (shared). Three pairs of sides.', 'SAS needs a pair of congruent angles. No angles are given.', 'HL needs right angles, and none are marked or given.', 'You have three pairs of sides: the radii, the two halves of the chord, and the shared side.'],
        h: 'Count the sides: the radii, the midpoint, and the shared side.',
        sol: [ov('OA') + ' ≅ ' + ov('OB') + ': If two segments are radii of the same circle, then they are ≅.', ov('AM') + ' ≅ ' + ov('BM') + ': If midpoint, then two ≅ segments.', ov('OM') + ' ≅ ' + ov('OM') + ' (Reflexive Property). Three pairs of sides: SSS.'], lvl: 1 },
      { t: '5.9', q: 'O is the center, and M is the midpoint of chord ' + ov('AB') + '. m∠1 = (3x + 5)° and m∠2 = (5x − 25)°. Find m∠AOB.', f: fMidX,
        c: ['100°', '50°', '15°', '30°'],
        w: ['△OMA ≅ △OMB by SSS, so ∠1 ≅ ∠2 by CPCTC. 3x + 5 = 5x − 25 gives x = 15. Each angle is 50°, and 50 + 50 = 100.', '50° is only ∠1. ∠AOB is ∠1 and ∠2 together.', '15 is x. Plug it back in.', '30 is 2x. Divide by 2 to get x = 15.'],
        h: 'First prove the two small triangles congruent. Then set ∠1 and ∠2 equal.',
        sol: ['SSS: radii, midpoint halves, and the shared side ' + ov('OM') + '. So △OMA ≅ △OMB.', 'CPCTC: ∠1 ≅ ∠2, so 3x + 5 = 5x − 25. Then 30 = 2x and x = 15.', 'm∠1 = 3(15) + 5 = 50° and m∠2 = 5(15) − 25 = 50°. m∠AOB = 50 + 50 = 100°.'], lvl: 2 }
    ]
  };
})();
