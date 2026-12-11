/* asl.cool/geometry — Proof Builder (2026-12-11).
   A two-column proof table. Students drag (or tap, or use the keyboard) statement tiles and reason cards into the rows.
   The Reasons Bank lists every definition, property, postulate, and theorem from Semester 1 (Units 1 to 6), with the
   names the lessons use. Checking accepts any order that works: each step lists the earlier steps it depends on.
   Plain ES5 (no let/const, arrow functions, or template strings). Progress stays in this browser (localStorage). */
(function () {
  var GEO = window.GEO = window.GEO || {};
  GEO.labs = GEO.labs || {};
  var KEY = 'aslcool-geometry-proof-v1';

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ov(s) { return '<span class="ov">' + s + '</span>'; }
  function it(s) { return '<i>' + s + '</i>'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function strip(h) { return String(h).replace(/<[^>]*>/g, ''); }
  var X = it('x');

  /* ================= REASONS BANK ================= */
  var GROUPS = [
    ['start', 'Start here'],
    ['prop', 'Properties of Equality and Congruence'],
    ['def', 'Definitions'],
    ['post', 'Postulates'],
    ['ang', 'Angle theorems'],
    ['par', 'Parallel and perpendicular lines'],
    ['tri', 'Triangles and congruence'],
    ['rel', 'Relationships within triangles']
  ];

  /* small pictures for the ⓘ panels */
  function tv(o) {
    o = o || {};
    var th = (o.th || 60) * Math.PI / 180, G = 3, dx = (G / 2) / Math.tan(th);
    var P = { _a: [0, G], _b: [9, G], _e: [0, 0], _f: [9, 0], _p: [4.5 + dx, G], _q: [4.5 - dx, 0] };
    var ux = Math.cos(th) * 1.7, uy = Math.sin(th) * 1.7;
    P._t = [P._p[0] + ux, G + uy]; P._u = [P._q[0] - ux, -uy];
    var C = { 1: '_t_p_a', 2: '_b_p_t', 3: '_a_p_q', 4: '_q_p_b', 5: '_p_q_e', 6: '_f_q_p', 7: '_e_q_u', 8: '_u_q_f' };
    var ang = [], k, a = o.a || {};
    for (k = 1; k <= 8; k++) {
      var g = a[k]; if (g == null && o.nums) g = String(k); if (g == null) continue;
      g = [].concat(g); ang.push([C[k], g[0], g[1] || 1, g[2]]);
    }
    var f = { alt: o.alt || 'Two horizontal lines, m on top and n below, crossed by a slanted line t. Angles 1 to 4 are at the top crossing and 5 to 8 at the bottom crossing, numbered left to right, top to bottom.', P: P, l: ['_a_b', '_e_f', '_t_u'], ang: ang, txt: [[9.6, G + 0.4, 'm'], [9.6, 0.4, 'n'], [P._t[0] + 0.45, P._t[1] - 0.15, 't']] };
    if (o.par) f.par = [['_a_b', 1, 0.12], ['_e_f', 1, 0.12]];
    if (o.rt) f.rt = o.rt;
    return f;
  }
  var TRI2 = { A: [0, 0], B: [4, 0], C: [1.2, 2.6], D: [5.5, 0], E: [9.5, 0], F: [6.7, 2.6] };
  function tri2(alt, add) { var F = { alt: alt, P: TRI2, s: ['ABCA', 'DEFD'] }; for (var k in add) F[k] = add[k]; return F; }
  var LP = { alt: 'A straight line with a ray coming out of point B. Angle 1 and angle 2 sit side by side on the line.', P: { _a: [0, 0], B: [3.5, 0], _c: [7, 0], _d: [5, 3] }, l: ['_a_c'], r: ['B_d'], ang: [['_cB_d', '1'], ['_dB_a', '2']] };
  var ISO = { A: [3, 4.2], B: [0, 0], C: [6, 0] };
  var RF = {
    vert: { alt: 'Two lines cross. Angle 1 on the left and angle 2 on the right are across from each other, marked congruent.', P: { _a: [0, 0], _b: [6, 3.2], _c: [0, 3.2], _d: [6, 0], _o: [3, 1.6] }, l: ['_a_b', '_c_d'], ang: [['_a_o_c', '1', 1, 'b'], ['_b_o_d', '2', 1, 'b']] },
    defvert: { alt: 'Two lines cross. Angle 1 on the left and angle 2 on the right are across from each other.', P: { _a: [0, 0], _b: [6, 3.2], _c: [0, 3.2], _d: [6, 0], _o: [3, 1.6] }, l: ['_a_b', '_c_d'], ang: [['_a_o_c', '1'], ['_b_o_d', '2']] },
    linpair: LP, deflin: LP,
    corr: tv({ par: true, a: { 1: ['1', 1, 'b'], 5: ['5', 1, 'b'] } }),
    altint: tv({ par: true, a: { 4: ['4', 1, 'b'], 5: ['5', 1, 'b'] } }),
    altext: tv({ par: true, a: { 1: ['1', 1, 'b'], 8: ['8', 1, 'b'] } }),
    consec: tv({ par: true, a: { 3: ['3', 1, 'b'], 5: ['5', 1, 'e'] } }),
    corrc: tv({ a: { 1: ['1', 1, 'b'], 5: ['5', 1, 'b'] } }),
    altintc: tv({ a: { 4: ['4', 1, 'b'], 5: ['5', 1, 'b'] } }),
    altextc: tv({ a: { 1: ['1', 1, 'b'], 8: ['8', 1, 'b'] } }),
    consecc: tv({ a: { 3: ['3', 1, 'b'], 5: ['5', 1, 'e'] } }),
    perptrans: tv({ th: 90, par: true, rt: ['_b_p_t', '_f_q_p'] }),
    lineperp: tv({ th: 90, rt: ['_b_p_t', '_f_q_p'] }),
    segadd: { alt: 'Points A, B, and C on a line. AB is 3, BC is 4, and AC is 7.', P: { A: [0, 0], B: [3, 0], C: [7, 0] }, s: ['AC'], sl: [['AB', '3'], ['BC', '4'], ['AC', '7', -1]] },
    angadd: { alt: 'Angle ABC with ray BD inside it. Angle ABD is 30 degrees and angle DBC is 40 degrees.', P: { B: [0, 0], C: [5, 0], D: [3.83, 3.21], A: [1.71, 4.7] }, r: ['BA', 'BD', 'BC'], ang: [['DBC', '40°'], ['ABD', '30°', 1, 'e']] },
    defmid: { alt: 'Segment AB with midpoint M. AM and MB each have one tick mark.', P: { A: [0, 0], M: [3, 0], B: [6, 0] }, s: ['AB'], tick: [['AM', 1], ['MB', 1]] },
    defsegbis: { alt: 'Segment AB with a line crossing it at its midpoint M. AM and MB each have one tick mark.', P: { A: [0, 0], M: [3, 0], B: [6, 0], _c: [2, 2.2], _d: [4, -2.2] }, s: ['AB'], l: ['_c_d'], tick: [['AM', 1], ['MB', 1]] },
    defangbis: { alt: 'Angle ABC with ray BD cutting it into two congruent angles, each marked with one arc.', P: { B: [0, 0], C: [5, 0], D: [4.3, 2.5], A: [2.5, 4.33] }, r: ['BA', 'BD', 'BC'], ang: [['DBC', '', 1, 'b'], ['ABD', '', 1, 'b']] },
    defright: { alt: 'A right angle with a small square in its corner.', P: { B: [0, 0], C: [4, 0], A: [0, 4] }, r: ['BA', 'BC'], rt: ['ABC'] },
    defperp: { alt: 'Two lines meeting at a right angle, marked with a small square.', P: { _a: [0, 2], _b: [6, 2], _c: [3, 5], _d: [3, -1], _o: [3, 2] }, l: ['_a_b', '_c_d'], rt: ['_b_o_c'] },
    rtcong: { alt: 'Two right angles in different places, each marked with a small square.', P: { A: [0, 3], B: [0, 0], C: [3, 0], D: [5, 3], E: [5, 0], F: [8, 0] }, s: ['ABC', 'DEF'], rt: ['ABC', 'DEF'] },
    defperpbis: { alt: 'Segment AB with a line through its midpoint M at a right angle. AM and MB have one tick each.', P: { A: [0, 0], M: [3, 0], B: [6, 0], _c: [3, 3.5], _d: [3, -1.5] }, s: ['AB'], l: ['_c_d'], rt: ['_cMB'], tick: [['AM', 1], ['MB', 1]] },
    trisum: { alt: 'Triangle with angles 50 degrees, 60 degrees, and 70 degrees.', P: { A: [0, 0], B: [5, 0], C: [1.84, 3.98] }, s: ['ABCA'], ang: [['BAC', '65°'], ['ABC', '50°'], ['ACB', '65°']] },
    extang: { alt: 'Triangle ABC with side BC extended to D. Angle A is 70 degrees, angle B is 45 degrees, and the exterior angle at C is 115 degrees.', P: { B: [0, 0], C: [5, 0], A: [1.42, 3.9], D: [7.5, 0] }, s: ['BCD', 'CA', 'AB'], ang: [['CAB', '70°'], ['ABC', '45°'], ['ACD', '115°', 1, 'b']] },
    third: tri2('Two triangles. Angles A and D have one arc. Angles B and E have two arcs. So angles C and F are congruent too.', { ang: [['BAC', '', 1, 'b'], ['EDF', '', 1, 'b'], ['ABC', '', 2, 'a'], ['DEF', '', 2, 'a'], ['ACB', '?'], ['DFE', '?']] }),
    sas: tri2('Two triangles. AB and DE have one tick. AC and DF have two ticks. The angles between them, A and D, have one arc.', { tick: [['AB', 1], ['DE', 1], ['AC', 2], ['DF', 2]], ang: [['BAC', '', 1, 'b'], ['EDF', '', 1, 'b']] }),
    sss: tri2('Two triangles. All three pairs of sides are marked congruent with one, two, and three ticks.', { tick: [['AB', 1], ['DE', 1], ['BC', 2], ['EF', 2], ['CA', 3], ['FD', 3]] }),
    asa: tri2('Two triangles. Angles A and D have one arc, angles B and E have two arcs, and the side between them, AB and DE, has one tick.', { tick: [['AB', 1], ['DE', 1]], ang: [['BAC', '', 1, 'b'], ['EDF', '', 1, 'b'], ['ABC', '', 2, 'a'], ['DEF', '', 2, 'a']] }),
    aas: tri2('Two triangles. Angles A and D have one arc, angles B and E have two arcs, and sides BC and EF, which are not between those angles, have one tick.', { tick: [['BC', 1], ['EF', 1]], ang: [['BAC', '', 1, 'b'], ['EDF', '', 1, 'b'], ['ABC', '', 2, 'a'], ['DEF', '', 2, 'a']] }),
    hl: { alt: 'Two right triangles. The hypotenuses BC and EF have one tick. The legs AC and DF have two ticks.', P: { A: [0, 0], B: [3.5, 0], C: [0, 2.5], D: [5, 0], E: [8.5, 0], F: [5, 2.5] }, s: ['ABCA', 'DEFD'], rt: ['BAC', 'EDF'], tick: [['BC', 1], ['EF', 1], ['AC', 2], ['DF', 2]] },
    cpctc: tri2('Two congruent triangles. Every matching side and angle is marked.', { tick: [['AB', 1], ['DE', 1], ['BC', 2], ['EF', 2], ['CA', 3], ['FD', 3]], ang: [['BAC', '', 1, 'b'], ['EDF', '', 1, 'b'], ['ABC', '', 2, 'a'], ['DEF', '', 2, 'a'], ['ACB', '', 3, 'c'], ['DFE', '', 3, 'c']] }),
    base: { alt: 'Isosceles triangle ABC. Sides AB and AC have one tick. Base angles B and C have one arc.', P: ISO, s: ['ABCA'], tick: [['AB', 1], ['AC', 1]], ang: [['ABC', '', 1, 'b'], ['ACB', '', 1, 'b']] },
    perpbis: { alt: 'Segment AB with its perpendicular bisector. Point P on the bisector is joined to A and B, and PA and PB have two ticks.', P: { A: [0, 0], M: [3, 0], B: [6, 0], P: [3, 3.5], _d: [3, -1] }, s: ['AB', 'PA', 'PB'], l: ['P_d'], rt: ['PMB'], tick: [['AM', 1], ['MB', 1], ['PA', 2], ['PB', 2]] },
    angbisthm: { alt: 'Angle ABC with bisector BD. Point P on the bisector has perpendicular segments to both sides, marked congruent.', P: { B: [0, 0], C: [6, 0], A: [3, 5.2], P: [3.46, 2], _x: [3.46, 0], _y: [0.73, 1.27] }, r: ['BA', 'BC', 'BP'], s: [['P_x', 'dash'], ['P_y', 'dash']], rt: ['P_xC', 'P_yB'], tick: [['P_x', 1], ['P_y', 1]] },
    midseg: { alt: 'Triangle ABC. D is the midpoint of AB and E is the midpoint of AC. DE is parallel to BC and half as long.', P: { A: [2.5, 4.5], B: [0, 0], C: [7, 0], D: [1.25, 2.25], E: [4.75, 2.25] }, s: ['ABCA', 'DE'], tick: [['AD', 1], ['DB', 1], ['AE', 2], ['EC', 2]], par: [['DE', 1], ['BC', 1]] },
    defmidseg: { alt: 'Triangle ABC. D is the midpoint of AB and E is the midpoint of AC. DE joins them.', P: { A: [2.5, 4.5], B: [0, 0], C: [7, 0], D: [1.25, 2.25], E: [4.75, 2.25] }, s: ['ABCA', 'DE'], tick: [['AD', 1], ['DB', 1], ['AE', 2], ['EC', 2]] }
  };
  RF.basec = RF.base; RF.perpbisc = RF.perpbis; RF.angbisc = RF.angbisthm; RF.linpairperp = RF.defperp;

  /* [id, group, name, what it says, what it needs (for "why not" feedback), twin (the = / ≅ partner), converse partner, isConverse] */
  var RLIST = [
    ['given', 'start', 'Given', 'Facts you are told at the start, in the Given box. Step 1 of a proof is usually Given.', 'the statement to be copied straight from the Given box'],
    ['addeq', 'prop', 'Addition Property of Equality', 'If <i>a</i> = <i>b</i>, then <i>a</i> + <i>c</i> = <i>b</i> + <i>c</i>. Add the same thing to both sides.', 'the same number or term ADDED to both sides of an earlier equation'],
    ['subeq', 'prop', 'Subtraction Property of Equality', 'If <i>a</i> = <i>b</i>, then <i>a</i> − <i>c</i> = <i>b</i> − <i>c</i>. Subtract the same thing from both sides.', 'the same number or term SUBTRACTED from both sides of an earlier equation'],
    ['muleq', 'prop', 'Multiplication Property of Equality', 'If <i>a</i> = <i>b</i>, then <i>a</i> · <i>c</i> = <i>b</i> · <i>c</i>. Multiply both sides by the same number.', 'both sides of an earlier equation MULTIPLIED by the same number'],
    ['diveq', 'prop', 'Division Property of Equality', 'If <i>a</i> = <i>b</i> and <i>c</i> ≠ 0, then <i>a</i> ÷ <i>c</i> = <i>b</i> ÷ <i>c</i>. Divide both sides by the same number (not 0).', 'both sides of an earlier equation DIVIDED by the same number'],
    ['dist', 'prop', 'Distributive Property', '<i>a</i>(<i>b</i> + <i>c</i>) = <i>ab</i> + <i>ac</i>. Multiply into parentheses. It also lets you combine like terms: <i>x</i> + <i>x</i> = 2<i>x</i>.', 'multiplying into parentheses or combining like terms'],
    ['subst', 'prop', 'Substitution Property', 'If <i>a</i> = <i>b</i>, you may put <i>b</i> in place of <i>a</i> anywhere.', 'a value or expression swapped in for something it equals'],
    ['refleq', 'prop', 'Reflexive Property of Equality', '<i>a</i> = <i>a</i>. Anything equals itself. Example: <i>BC</i> = <i>BC</i>.', 'something that equals ITSELF, written with =', 'reflcong'],
    ['symeq', 'prop', 'Symmetric Property of Equality', 'If <i>a</i> = <i>b</i>, then <i>b</i> = <i>a</i>. Flip the two sides.', 'the two sides of an earlier equation flipped around', 'symcong'],
    ['transeq', 'prop', 'Transitive Property of Equality', 'If <i>a</i> = <i>b</i> and <i>b</i> = <i>c</i>, then <i>a</i> = <i>c</i>.', 'two equations that share a middle value, joined into one', 'transcong'],
    ['reflcong', 'prop', 'Reflexive Property of Congruence', 'Anything is congruent to itself. Example: ' + ov('BD') + ' ≅ ' + ov('BD') + ' when two triangles share a side.', 'a segment or angle congruent to ITSELF, written with ≅', 'refleq'],
    ['symcong', 'prop', 'Symmetric Property of Congruence', 'If ∠A ≅ ∠B, then ∠B ≅ ∠A. Flip the two sides.', 'an earlier ≅ statement flipped around', 'symeq'],
    ['transcong', 'prop', 'Transitive Property of Congruence', 'If ∠A ≅ ∠B and ∠B ≅ ∠C, then ∠A ≅ ∠C.', 'two ≅ statements that share a middle part, joined into one', 'transeq'],

    ['defmid', 'def', 'Definition of midpoint', 'M is the midpoint of ' + ov('AB') + ' means M splits it into two congruent halves: ' + ov('AM') + ' ≅ ' + ov('MB') + '.', 'a midpoint, turned into two congruent halves (or two congruent halves turned into a midpoint)'],
    ['defsegbis', 'def', 'Definition of segment bisector', 'A segment bisector is a point, ray, line, segment, or plane that goes through a segment’s midpoint.', 'a bisector of a SEGMENT, turned into a midpoint'],
    ['defangbis', 'def', 'Definition of angle bisector', 'Ray BD bisects ∠ABC means it cuts the angle into two congruent angles: ∠ABD ≅ ∠DBC.', 'an angle bisector, turned into two congruent angles'],
    ['defcongseg', 'def', 'Definition of congruent segments', 'Congruent segments have equal lengths. ' + ov('AB') + ' ≅ ' + ov('CD') + ' means <i>AB</i> = <i>CD</i>, and the other way around.', 'switching between ≅ and = for SEGMENTS'],
    ['defcongang', 'def', 'Definition of congruent angles', 'Congruent angles have equal measures. ∠A ≅ ∠B means m∠A = m∠B, and the other way around.', 'switching between ≅ and = for ANGLES'],
    ['defright', 'def', 'Definition of right angle', 'A right angle measures exactly 90°.', 'a right angle turned into 90° (or 90° turned into a right angle)'],
    ['defperp', 'def', 'Definition of perpendicular lines', 'Perpendicular lines meet to form right angles (90°).', 'perpendicular lines turned into right angles (or right angles turned into perpendicular lines)'],
    ['defcomp', 'def', 'Definition of complementary angles', 'Two angles are complementary when their measures add to 90°.', 'complementary angles turned into a sum of 90° (or the other way around)'],
    ['defsupp', 'def', 'Definition of supplementary angles', 'Two angles are supplementary when their measures add to 180°.', 'supplementary angles turned into a sum of 180° (or a sum of 180° turned into supplementary angles)'],
    ['deflin', 'def', 'Definition of linear pair', 'A linear pair is two side-by-side (adjacent) angles whose outside rays make a straight line.', 'two side-by-side angles that together make a straight line, read from the figure'],
    ['defvert', 'def', 'Definition of vertical angles', 'Vertical angles are the two angles across from each other where two lines cross.', 'two angles across from each other where two lines cross'],
    ['defperpbis', 'def', 'Definition of perpendicular bisector', 'A perpendicular bisector is a line, ray, or segment that is perpendicular to a segment at its midpoint.', 'a perpendicular bisector, turned into a midpoint and a right angle (⊥)'],
    ['defmidseg', 'def', 'Definition of midsegment', 'A midsegment of a triangle joins the midpoints of two sides.', 'a segment that joins the midpoints of two sides of a triangle'],
    ['defiso', 'def', 'Definition of isosceles triangle', 'An isosceles triangle has at least two congruent sides (the legs).', 'a triangle with two congruent sides, called isosceles'],

    ['ruler', 'post', 'Ruler Postulate', 'Points on a line match numbers on a ruler. The distance between two points is the absolute value of the difference: |<i>a</i> − <i>b</i>|.', 'a length found from numbers (coordinates) on a number line'],
    ['segadd', 'post', 'Segment Addition Postulate', 'If B is between A and C, then <i>AB</i> + <i>BC</i> = <i>AC</i>. The parts add up to the whole.', 'two smaller segments on one line adding up to the whole segment'],
    ['angadd', 'post', 'Angle Addition Postulate', 'If D is inside ∠ABC, then m∠ABD + m∠DBC = m∠ABC. The parts add up to the whole angle.', 'two smaller angles adding up to the whole angle'],
    ['linpair', 'post', 'Linear Pair Postulate', 'If two angles form a linear pair, then they are supplementary (they add to 180°).', 'two angles you already know form a linear pair, turned into supplementary angles'],

    ['vert', 'ang', 'Vertical Angles Congruence Theorem', 'Vertical angles are congruent.', 'two angles across from each other where two lines cross'],
    ['csupp', 'ang', 'Congruent Supplements Theorem', 'If two angles are supplementary to the same angle (or to congruent angles), then they are congruent.', 'two angles that are each supplementary to the same angle (or to congruent angles)'],
    ['ccomp', 'ang', 'Congruent Complements Theorem', 'If two angles are complementary to the same angle (or to congruent angles), then they are congruent.', 'two angles that are each complementary (adding to 90°) to the same angle or to congruent angles'],
    ['rtcong', 'ang', 'Right Angles Congruence Theorem', 'All right angles are congruent.', 'two angles you already know are right angles'],

    ['corr', 'par', 'Corresponding Angles Theorem', 'If two parallel lines are cut by a transversal, then corresponding angles (same corner at each crossing) are congruent.', 'parallel lines you already know, and two angles in the SAME corner at each crossing', null, 'corrc'],
    ['altint', 'par', 'Alternate Interior Angles Theorem', 'If two parallel lines are cut by a transversal, then alternate interior angles (between the lines, opposite sides, a Z shape) are congruent.', 'parallel lines you already know, and two angles BETWEEN the lines on opposite sides of the transversal', null, 'altintc'],
    ['altext', 'par', 'Alternate Exterior Angles Theorem', 'If two parallel lines are cut by a transversal, then alternate exterior angles (outside the lines, opposite sides) are congruent.', 'parallel lines you already know, and two angles OUTSIDE the lines on opposite sides of the transversal', null, 'altextc'],
    ['consec', 'par', 'Consecutive Interior Angles Theorem', 'If two parallel lines are cut by a transversal, then consecutive interior angles (between the lines, same side) are supplementary.', 'parallel lines you already know, and two angles between the lines on the SAME side that add to 180°', null, 'consecc'],
    ['corrc', 'par', 'Corresponding Angles Converse', 'If corresponding angles are congruent, then the lines are parallel.', 'congruent corresponding angles, used to PROVE two lines are parallel', null, 'corr', 1],
    ['altintc', 'par', 'Alternate Interior Angles Converse', 'If alternate interior angles are congruent, then the lines are parallel.', 'congruent alternate interior angles, used to PROVE two lines are parallel', null, 'altint', 1],
    ['altextc', 'par', 'Alternate Exterior Angles Converse', 'If alternate exterior angles are congruent, then the lines are parallel.', 'congruent alternate exterior angles, used to PROVE two lines are parallel', null, 'altext', 1],
    ['consecc', 'par', 'Consecutive Interior Angles Converse', 'If consecutive interior angles are supplementary, then the lines are parallel.', 'supplementary consecutive interior angles, used to PROVE two lines are parallel', null, 'consec', 1],
    ['transpar', 'par', 'Transitive Property of Parallel Lines', 'If <i>p</i> ∥ <i>q</i> and <i>q</i> ∥ <i>r</i>, then <i>p</i> ∥ <i>r</i>.', 'two lines that are each parallel to the same third line'],
    ['linpairperp', 'par', 'Linear Pair Perpendicular Theorem', 'If two lines meet and make a linear pair of congruent angles, then the lines are perpendicular.', 'a linear pair of CONGRUENT angles, used to prove two lines are perpendicular'],
    ['perptrans', 'par', 'Perpendicular Transversal Theorem', 'If a transversal is perpendicular to one of two parallel lines, then it is perpendicular to the other one too.', 'parallel lines and a transversal already perpendicular to one of them'],
    ['lineperp', 'par', 'Lines Perpendicular to a Transversal Theorem', 'In a plane, if two lines are perpendicular to the same line, then they are parallel to each other.', 'two lines that are both perpendicular to the same line'],

    ['trisum', 'tri', 'Triangle Sum Theorem', 'The three angles of a triangle add up to 180°.', 'the three angles of ONE triangle adding to 180°'],
    ['extang', 'tri', 'Exterior Angle Theorem', 'An exterior angle of a triangle equals the sum of the two remote (far) interior angles.', 'an exterior angle equal to the sum of the two far inside angles'],
    ['third', 'tri', 'Third Angles Theorem', 'If two angles of one triangle are congruent to two angles of another triangle, then the third angles are congruent too.', 'two pairs of congruent angles in two triangles, giving the third pair'],
    ['sas', 'tri', 'SAS Congruence Theorem', 'Side-Angle-Side: if two sides and the angle BETWEEN them in one triangle are congruent to two sides and the included angle in another, the triangles are congruent.', 'two pairs of congruent sides AND the angles BETWEEN those sides'],
    ['sss', 'tri', 'SSS Congruence Theorem', 'Side-Side-Side: if all three pairs of sides are congruent, the triangles are congruent.', 'all THREE pairs of sides congruent'],
    ['asa', 'tri', 'ASA Congruence Theorem', 'Angle-Side-Angle: if two angles and the side BETWEEN them are congruent to two angles and the included side of another triangle, the triangles are congruent.', 'two pairs of congruent angles AND the side BETWEEN those angles'],
    ['aas', 'tri', 'AAS Congruence Theorem', 'Angle-Angle-Side: if two angles and a side that is NOT between them are congruent to the matching parts of another triangle, the triangles are congruent.', 'two pairs of congruent angles AND a pair of sides that is NOT between those angles'],
    ['hl', 'tri', 'HL Congruence Theorem', 'Hypotenuse-Leg: for RIGHT triangles only. If the hypotenuses and one pair of legs are congruent, the triangles are congruent.', 'two RIGHT triangles with congruent hypotenuses and one pair of congruent legs'],
    ['cpctc', 'tri', 'CPCTC', 'Corresponding parts of congruent triangles are congruent. Use it AFTER you prove the triangles congruent.', 'two triangles you ALREADY proved congruent, and a matching pair of their parts'],
    ['base', 'tri', 'Base Angles Theorem', 'If two sides of a triangle are congruent, then the angles opposite them are congruent.', 'two congruent sides of ONE triangle, giving the two angles across from them', null, 'basec'],
    ['basec', 'tri', 'Converse of the Base Angles Theorem', 'If two angles of a triangle are congruent, then the sides opposite them are congruent.', 'two congruent angles of ONE triangle, giving the two sides across from them', null, 'base', 1],

    ['perpbis', 'rel', 'Perpendicular Bisector Theorem', 'If a point is on the perpendicular bisector of a segment, then it is the same distance from both endpoints.', 'a point on a perpendicular bisector, giving equal distances to the two endpoints', null, 'perpbisc'],
    ['perpbisc', 'rel', 'Converse of the Perpendicular Bisector Theorem', 'If a point is the same distance from both endpoints of a segment, then it is on the perpendicular bisector.', 'a point the same distance from both endpoints, giving that it is on the perpendicular bisector', null, 'perpbis', 1],
    ['angbisthm', 'rel', 'Angle Bisector Theorem', 'If a point is on the bisector of an angle, then it is the same distance from the two sides of the angle.', 'a point on an angle bisector, giving equal distances to the two sides', null, 'angbisc'],
    ['angbisc', 'rel', 'Converse of the Angle Bisector Theorem', 'If a point inside an angle is the same distance from the two sides, then it is on the angle bisector.', 'a point the same distance from both sides of an angle, giving that it is on the bisector', null, 'angbisthm', 1],
    ['midseg', 'rel', 'Triangle Midsegment Theorem', 'A midsegment of a triangle is parallel to the third side and half as long.', 'a midsegment you already know, giving parallel to the third side and half its length'],
    ['centroid', 'rel', 'Centroid Theorem', 'The centroid is 2/3 of the way from each vertex to the midpoint of the opposite side.', 'the centroid of a triangle and the 2 : 1 split of a median'],
    ['triineq', 'rel', 'Triangle Inequality Theorem', 'Any two sides of a triangle add up to MORE than the third side.', 'two sides of a triangle adding to more than the third side'],
    ['hinge', 'rel', 'Hinge Theorem', 'Two pairs of congruent sides: the bigger included angle is across from the longer third side.', 'two pairs of congruent sides and a bigger included angle, giving a longer third side', null, 'hingec'],
    ['hingec', 'rel', 'Converse of the Hinge Theorem', 'Two pairs of congruent sides: the longer third side is across from the bigger included angle.', 'two pairs of congruent sides and a longer third side, giving a bigger included angle', null, 'hinge', 1]
  ];
  var REASONS = [], RMAP = {};
  RLIST.forEach(function (r) { var o = { id: r[0], g: r[1], n: r[2], s: r[3], need: r[4], twin: r[5] || null, conv: r[6] || null, isConv: !!r[7] }; REASONS.push(o); RMAP[o.id] = o; });

  var EQN = { transeq: 'Some teachers call this the Substitution Property. Both are accepted here.', subst: 'Some teachers call this the Transitive Property of Equality. Both are accepted here.' };
  var CIRC = 'That is the theorem this proof is proving, so it cannot be a reason inside its own proof. Use the steps above it.';

  /* ================= PROOFS ================= */
  /* Each step: id, s (statement), r (reasons that are accepted; the first is the usual one), d (ids of steps that must come
     ABOVE it), h (hint), w (why a specific wrong reason does not fit), note (shown when an accepted alternate is used).
     extra: distractor statements that do not belong, each with why. proves: the reason this proof proves (using it is circular). */
  function S(id, s, r, d, h, w, note) { return { id: id, s: s, r: r, d: d || [], h: h || '', w: w || {}, note: note || {} }; }
  function Xs(id, s, why) { return { id: id, s: s, why: why }; }
  var BOWP = { A: [0, 0.5], B: [0.5, 3.5], E: [4, 2], D: [8, 3.5], C: [7.5, 0.5] };
  var KITEP = { B: [0, 0], D: [6.5, 0], A: [2, 2.6], C: [2, -2.6] };
  var ISOD = { A: [3, 4.2], B: [0, 0], C: [6, 0], D: [3, 0] };
  var VA = { _a: [-4.5, 0], _b: [4.5, 0], _c: [2.3, 3.4], _d: [-2.3, -3.4], _o: [0, 0] };

  var PROOFS = [
    { id: 'segalg', u: 2, lesson: '2.4', title: 'Solve for x with equal segments',
      given: it('AB') + ' = ' + it('CD') + ', ' + it('AB') + ' = 4' + X + ' − 7, and ' + it('CD') + ' = 2' + X + ' + 9', prove: X + ' = 8',
      fig: { alt: 'Two segments, AB on top and CD below, the same length, each with one tick mark. AB is labeled 4x minus 7. CD is labeled 2x plus 9.', P: { A: [0, 2], B: [6, 2], C: [1, 0], D: [7, 0] }, s: ['AB', 'CD'], tick: [['AB', 1], ['CD', 1]], sl: [['AB', '4x − 7'], ['CD', '2x + 9', -1]] },
      steps: [
        S('a', it('AB') + ' = ' + it('CD'), ['given']),
        S('b', it('AB') + ' = 4' + X + ' − 7; ' + it('CD') + ' = 2' + X + ' + 9', ['given']),
        S('c', '4' + X + ' − 7 = 2' + X + ' + 9', ['subst'], ['a', 'b'], 'Put the two expressions into ' + it('AB') + ' = ' + it('CD') + ' in place of ' + it('AB') + ' and ' + it('CD') + '.'),
        S('d', '2' + X + ' − 7 = 9', ['subeq'], ['c'], 'Compare with the row above: where did 2' + X + ' go on the right side?', { addeq: 'Nothing was added here. 2' + X + ' was taken AWAY from both sides: 4' + X + ' − 2' + X + ' = 2' + X + ', and 2' + X + ' − 2' + X + ' = 0.' }),
        S('e', '2' + X + ' = 16', ['addeq'], ['d'], 'How do you undo “− 7”?', { subeq: 'To undo “− 7,” you ADD 7 to both sides: −7 + 7 = 0 and 9 + 7 = 16.' }),
        S('f', X + ' = 8', ['diveq'], ['e'], 'What do you do to 2' + X + ' to get ' + X + ' by itself?', { muleq: 'Both sides were divided by 2, not multiplied: 16 ÷ 2 = 8.' })
      ],
      extra: [Xs('x1', '6' + X + ' − 7 = 9', 'To get rid of 2' + X + ' on the right, SUBTRACT 2' + X + ' from both sides. 4' + X + ' − 2' + X + ' is 2' + X + ', not 6' + X + '.'), Xs('x2', '2' + X + ' = 2', 'To undo “− 7,” add 7 to both sides: 9 + 7 = 16, not 9 − 7.'), Xs('x3', X + ' = 4', '16 ÷ 2 is 8, not 4. Check: 4(8) − 7 = 25 and 2(8) + 9 = 25.')] },

    { id: 'compalg', u: 2, lesson: '2.4', title: 'Complementary angles and the Distributive Property',
      given: '∠1 and ∠2 are complementary, m∠1 = 2(' + X + ' + 5)°, and m∠2 = 40°', prove: X + ' = 20',
      fig: { alt: 'Angle ABC split by ray BD. Angle 1 is angle ABD, on top. Angle 2 is angle DBC, on the bottom.', P: { B: [0, 0], C: [5, 0], D: [3.83, 3.21], A: [0, 5] }, r: ['BA', 'BD', 'BC'], ang: [['DBC', '2'], ['ABD', '1']] },
      steps: [
        S('a', '∠1 and ∠2 are complementary', ['given']),
        S('b', 'm∠1 + m∠2 = 90°', ['defcomp'], ['a'], 'What do complementary angles add up to?', { defsupp: 'Supplementary angles add to 180°. These angles are COMPLEMENTARY, so they add to 90°.' }),
        S('c', 'm∠1 = 2(' + X + ' + 5)°; m∠2 = 40°', ['given']),
        S('d', '2(' + X + ' + 5) + 40 = 90', ['subst'], ['b', 'c'], 'Put the expressions for m∠1 and m∠2 into the sum.'),
        S('e', '2(' + X + ' + 5) = 50', ['subeq'], ['d'], 'What happened to the + 40?'),
        S('f', '2' + X + ' + 10 = 50', ['dist'], ['e'], 'The 2 was multiplied into the parentheses.'),
        S('g', '2' + X + ' = 40', ['subeq'], ['f'], 'What happened to the + 10?'),
        S('h', X + ' = 20', ['diveq'], ['g'], 'What do you do to 2' + X + ' to get ' + X + ' by itself?')
      ],
      extra: [Xs('x1', '2(' + X + ' + 5) + 40 = 180', 'Complementary angles add to 90°, not 180°. 180° is for supplementary angles.'), Xs('x2', '2' + X + ' + 5 = 50', 'The 2 multiplies BOTH terms inside the parentheses: 2 · ' + X + ' and 2 · 5. That gives 2' + X + ' + 10.'), Xs('x3', X + ' = 25', '40 ÷ 2 is 20. Check: 2(20 + 5) = 50, and 50 + 40 = 90.')] },

    { id: 'segadd', u: 2, lesson: '2.5', title: 'Segment Addition: equal pieces make equal wholes',
      given: it('AB') + ' = ' + it('CD') + ' (A, B, C, and D are on one line, in that order)', prove: it('AC') + ' = ' + it('BD'),
      fig: { alt: 'Points A, B, C, and D on a line, in that order. AB and CD each have one tick mark.', P: { A: [0, 0], B: [2.5, 0], C: [5.5, 0], D: [8, 0] }, s: ['AD'], tick: [['AB', 1], ['CD', 1]] },
      steps: [
        S('a', it('AB') + ' = ' + it('CD'), ['given']),
        S('b', it('BC') + ' = ' + it('BC'), ['refleq'], [], 'Anything equals itself.'),
        S('c', it('AB') + ' + ' + it('BC') + ' = ' + it('CD') + ' + ' + it('BC'), ['addeq'], ['a', 'b'], 'The same length, ' + it('BC') + ', was added to both sides of step 1.'),
        S('d', it('AB') + ' + ' + it('BC') + ' = ' + it('AC') + '; ' + it('BC') + ' + ' + it('CD') + ' = ' + it('BD'), ['segadd'], [], 'Two small pieces on one line add up to the whole segment.'),
        S('e', it('AC') + ' = ' + it('BD'), ['subst'], ['c', 'd'], 'Swap in ' + it('AC') + ' and ' + it('BD') + ' for the sums that equal them.')
      ],
      extra: [Xs('x1', it('AB') + ' = ' + it('BC'), 'Nothing says ' + it('AB') + ' and ' + it('BC') + ' are equal. Only ' + it('AB') + ' and ' + it('CD') + ' are marked equal.'), Xs('x2', it('AC') + ' = ' + it('CD'), it('AC') + ' is made of two pieces (' + it('AB') + ' + ' + it('BC') + '), so it is longer than ' + it('CD') + '.')] },

    { id: 'angadd', u: 2, lesson: '2.5', title: 'Angle Addition: equal pieces make equal angles',
      given: 'm∠1 = m∠3', prove: 'm∠AEC = m∠BED',
      fig: { alt: 'Four rays from point E: EA, EB, EC, and ED. Angle 1 is AEB, angle 2 is BEC, and angle 3 is CED. Angles 1 and 3 are marked congruent.', P: { E: [0, 0], A: [4.23, 1.54], B: [2.58, 3.69], C: [-1.16, 4.35], D: [-3.45, 2.89] }, r: ['EA', 'EB', 'EC', 'ED'], ang: [['AEB', '1', 2, 'b'], ['BEC', '2'], ['CED', '3', 2, 'b']] },
      steps: [
        S('a', 'm∠1 = m∠3', ['given']),
        S('b', 'm∠2 = m∠2', ['refleq'], [], 'Anything equals itself.'),
        S('c', 'm∠1 + m∠2 = m∠3 + m∠2', ['addeq'], ['a', 'b'], 'The same angle, m∠2, was added to both sides of step 1.'),
        S('d', 'm∠1 + m∠2 = m∠AEC; m∠3 + m∠2 = m∠BED', ['angadd'], [], 'Two small angles side by side add up to the big angle.'),
        S('e', 'm∠AEC = m∠BED', ['subst'], ['c', 'd'], 'Swap in m∠AEC and m∠BED for the sums that equal them.')
      ],
      extra: [Xs('x1', 'm∠1 = m∠2', 'Nothing says ∠1 and ∠2 are equal. Only ∠1 and ∠3 are marked.'), Xs('x2', 'm∠1 + m∠2 + m∠3 = 180°', 'The three angles do not make a straight line. Rays EA and ED do not point in opposite directions.')] },

    { id: 'vertproof', u: 2, lesson: '2.6', title: 'Why vertical angles are congruent', proves: 'vert',
      given: '∠1 and ∠2 form a linear pair, and ∠2 and ∠3 form a linear pair', prove: '∠1 ≅ ∠3',
      fig: { alt: 'Two lines cross. Going around the crossing: angle 1 (upper left), angle 2 (upper right), and angle 3 (lower right). Angles 1 and 3 are across from each other.', P: VA, l: ['_a_b', '_c_d'], ang: [['_a_o_c', '1'], ['_c_o_b', '2'], ['_b_o_d', '3']] },
      steps: [
        S('a', '∠1 and ∠2 form a linear pair; ∠2 and ∠3 form a linear pair', ['given']),
        S('b', '∠1 and ∠2 are supplementary; ∠2 and ∠3 are supplementary', ['linpair'], ['a'], 'What do you know about the two angles in a linear pair?', { vert: 'The Vertical Angles Congruence Theorem needs two angles across from each other where two lines cross. ∠1 and ∠2 are side by side, and so are ∠2 and ∠3.' }),
        S('c', 'm∠1 + m∠2 = 180°; m∠2 + m∠3 = 180°', ['defsupp'], ['b'], 'What do supplementary angles add up to?'),
        S('d', 'm∠1 + m∠2 = m∠2 + m∠3', ['subst', 'transeq'], ['c'], 'Both sums equal 180°, so they equal each other.', {}, EQN),
        S('e', 'm∠1 = m∠3', ['subeq'], ['d'], 'What was taken away from both sides?'),
        S('f', '∠1 ≅ ∠3', ['defcongang'], ['e'], 'Equal measures mean the angles are congruent.')
      ],
      extra: [Xs('x1', '∠1 ≅ ∠2', '∠1 and ∠2 are side by side on a straight line (a linear pair). They add to 180°. They are only equal if both are 90°.'), Xs('x2', 'm∠1 + m∠3 = 180°', '∠1 and ∠3 are across from each other (vertical angles), not a linear pair. Together they do not make a straight line.')] },

    { id: 'congsupp', u: 2, lesson: '2.6', title: 'Congruent Supplements',
      given: '∠1 ≅ ∠4, ∠1 and ∠2 form a linear pair, and ∠3 and ∠4 form a linear pair', prove: '∠2 ≅ ∠3',
      fig: { alt: 'A line with points B and C. A ray goes up and left from B, and a ray goes up and right from C. At B, angle 1 is on the left and angle 2 on the right. At C, angle 3 is on the left and angle 4 on the right. Angles 1 and 4 are marked congruent.', P: { _a: [0, 0], B: [3, 0], C: [6, 0], _d: [9, 0], _e: [1.8, 3], _f: [7.2, 3] }, l: ['_a_d'], r: ['B_e', 'C_f'], ang: [['_aB_e', '1', 2, 'b'], ['_eBC', '2'], ['BC_f', '3'], ['_fC_d', '4', 2, 'b']] },
      steps: [
        S('a', '∠1 ≅ ∠4', ['given']),
        S('b', '∠1 and ∠2 form a linear pair; ∠3 and ∠4 form a linear pair', ['given']),
        S('c', '∠1 and ∠2 are supplementary; ∠3 and ∠4 are supplementary', ['linpair'], ['b'], 'What do you know about the two angles in a linear pair?'),
        S('d', '∠2 ≅ ∠3', ['csupp'], ['a', 'c'], '∠2 and ∠3 are supplementary to two angles that are congruent.', { vert: '∠2 and ∠3 are not across from each other at one crossing. They are at two different points, B and C.', ccomp: 'Complementary means adding to 90°. These angles are SUPPLEMENTARY (180°).' })
      ],
      extra: [Xs('x1', '∠2 ≅ ∠4', 'Look at the figure: ∠2 is wide (obtuse) and ∠4 is narrow (acute). Nothing makes them congruent.'), Xs('x2', '∠2 and ∠3 form a linear pair', '∠2 and ∠3 are at two different points (B and C), so they cannot be a linear pair.')] },

    { id: 'altextproof', u: 3, lesson: '3.2', title: 'Why alternate exterior angles are congruent', proves: 'altext',
      given: it('m') + ' ∥ ' + it('n'), prove: '∠1 ≅ ∠8',
      fig: tv({ par: true, nums: true, alt: 'Parallel lines m and n (marked with arrows) crossed by line t. Angles 1 to 4 are at the top crossing, 5 to 8 at the bottom crossing, numbered left to right, top to bottom.' }),
      steps: [
        S('a', it('m') + ' ∥ ' + it('n'), ['given']),
        S('b', '∠1 ≅ ∠5', ['corr'], ['a'], '∠1 and ∠5 sit in the same corner at each crossing.', { vert: '∠1 and ∠5 are at two different crossings, so they cannot be vertical angles. They are in the SAME corner at each crossing.' }),
        S('c', '∠5 ≅ ∠8', ['vert'], [], '∠5 and ∠8 are at the same crossing, across from each other.', { corr: '∠5 and ∠8 are at the SAME crossing, across from each other. That makes them vertical angles.' }),
        S('d', '∠1 ≅ ∠8', ['transcong'], ['b', 'c'], '∠1 ≅ ∠5 and ∠5 ≅ ∠8 share the middle angle, ∠5.')
      ],
      extra: [Xs('x1', '∠1 ≅ ∠2', '∠1 and ∠2 are a linear pair. They add to 180°, so they are not congruent here.'), Xs('x2', '∠5 ≅ ∠6', '∠5 and ∠6 are a linear pair. They add to 180°, so they are not congruent here.')] },

    { id: 'consecproof', u: 3, lesson: '3.2', title: 'Why consecutive interior angles add to 180°', proves: 'consec',
      given: it('m') + ' ∥ ' + it('n'), prove: '∠3 and ∠5 are supplementary',
      fig: tv({ par: true, nums: true, alt: 'Parallel lines m and n (marked with arrows) crossed by line t. Angles 1 to 4 are at the top crossing, 5 to 8 at the bottom crossing, numbered left to right, top to bottom.' }),
      steps: [
        S('a', it('m') + ' ∥ ' + it('n'), ['given']),
        S('b', '∠1 ≅ ∠5', ['corr'], ['a'], '∠1 and ∠5 sit in the same corner at each crossing.'),
        S('c', 'm∠1 = m∠5', ['defcongang'], ['b'], 'Congruent angles have equal measures.'),
        S('d', '∠1 and ∠3 form a linear pair', ['deflin'], [], 'Look at the figure: ∠1 and ∠3 are side by side and make a straight line.'),
        S('e', '∠1 and ∠3 are supplementary', ['linpair'], ['d'], 'What do you know about the two angles in a linear pair?'),
        S('f', 'm∠1 + m∠3 = 180°', ['defsupp'], ['e'], 'What do supplementary angles add up to?'),
        S('g', 'm∠5 + m∠3 = 180°', ['subst'], ['c', 'f'], 'm∠5 equals m∠1, so it can take m∠1’s place.'),
        S('h', '∠3 and ∠5 are supplementary', ['defsupp'], ['g'], 'Two angles that add to 180° are…?')
      ],
      extra: [Xs('x1', '∠3 ≅ ∠5', 'Consecutive interior angles are not congruent here. With parallel lines they ADD to 180°.'), Xs('x2', '∠1 and ∠5 form a linear pair', '∠1 and ∠5 are at two different crossings, so they cannot be a linear pair.')] },

    { id: 'convcorr', u: 3, lesson: '3.3', title: 'Prove the lines are parallel (alternate exterior angles)',
      given: '∠2 ≅ ∠7', prove: it('m') + ' ∥ ' + it('n'),
      fig: tv({ nums: true, a: { 2: ['2', 2, 'b'], 7: ['7', 2, 'b'] }, alt: 'Lines m and n (NOT marked parallel) crossed by line t. Angles 1 to 4 are at the top crossing, 5 to 8 at the bottom crossing. Angles 2 and 7 are marked congruent.' }),
      steps: [
        S('a', '∠2 ≅ ∠7', ['given']),
        S('b', '∠7 ≅ ∠6', ['vert'], [], '∠7 and ∠6 are at the same crossing, across from each other.'),
        S('c', '∠2 ≅ ∠6', ['transcong'], ['a', 'b'], '∠2 ≅ ∠7 and ∠7 ≅ ∠6 share the middle angle, ∠7.'),
        S('d', it('m') + ' ∥ ' + it('n'), ['corrc', 'altextc'], ['c'], '∠2 and ∠6 sit in the same corner at each crossing, and they are congruent. Which CONVERSE proves lines parallel?', {},
          { altextc: 'That works too! ∠2 and ∠7 are alternate exterior angles, so the Alternate Exterior Angles Converse could finish right after step 1. This proof goes the long way, through corresponding angles.' })
      ],
      extra: [Xs('x1', '∠7 ≅ ∠8', '∠7 and ∠8 are a linear pair. They add to 180°, so they are not congruent here.'), Xs('x2', '∠2 ≅ ∠5', 'Look at the figure: ∠2 is narrow (acute) and ∠5 is wide (obtuse). They are not a matching pair.')] },

    { id: 'convsupp', u: 3, lesson: '3.3', title: 'Prove the lines are parallel (supplementary angles)',
      given: '∠1 and ∠7 are supplementary', prove: it('m') + ' ∥ ' + it('n'),
      fig: tv({ nums: true, alt: 'Lines m and n (NOT marked parallel) crossed by line t. Angles 1 to 4 are at the top crossing, 5 to 8 at the bottom crossing, numbered left to right, top to bottom.' }),
      steps: [
        S('a', '∠1 and ∠7 are supplementary', ['given']),
        S('b', '∠1 and ∠3 form a linear pair', ['deflin'], [], 'Look at the figure: ∠1 and ∠3 are side by side and make a straight line.'),
        S('c', '∠1 and ∠3 are supplementary', ['linpair'], ['b'], 'What do you know about the two angles in a linear pair?'),
        S('d', '∠3 ≅ ∠7', ['csupp'], ['a', 'c'], '∠3 and ∠7 are both supplementary to the same angle, ∠1.'),
        S('e', it('m') + ' ∥ ' + it('n'), ['corrc'], ['d'], '∠3 and ∠7 sit in the same corner at each crossing, and they are congruent.')
      ],
      extra: [Xs('x1', '∠1 ≅ ∠7', 'Supplementary means the angles ADD to 180°. It does not mean they are congruent.'), Xs('x2', '∠3 and ∠7 are supplementary', '∠3 and ∠7 are both supplementary to ∠1. That makes them congruent to each other, not supplementary.')] },

    { id: 'perptrans', u: 3, lesson: '3.4', title: 'Why a transversal perpendicular to one parallel line is perpendicular to both', proves: 'perptrans',
      given: it('m') + ' ∥ ' + it('n') + ' and ' + it('t') + ' ⊥ ' + it('m'), prove: it('t') + ' ⊥ ' + it('n'),
      fig: tv({ th: 90, par: true, a: { 2: '2', 6: '6' }, rt: ['_b_p_t'], alt: 'Parallel lines m and n (marked with arrows) crossed by a straight-up line t. Line t makes a right angle with m. Angle 2 is above right at the top crossing, and angle 6 is above right at the bottom crossing.' }),
      steps: [
        S('a', it('m') + ' ∥ ' + it('n') + '; ' + it('t') + ' ⊥ ' + it('m'), ['given']),
        S('b', '∠2 is a right angle', ['defperp'], ['a'], 'Perpendicular lines make right angles.'),
        S('c', 'm∠2 = 90°', ['defright'], ['b'], 'How many degrees is a right angle?'),
        S('d', '∠2 ≅ ∠6', ['corr'], ['a'], '∠2 and ∠6 sit in the same corner at each crossing, and the lines are parallel.'),
        S('e', 'm∠2 = m∠6', ['defcongang'], ['d'], 'Congruent angles have equal measures.'),
        S('f', 'm∠6 = 90°', ['subst', 'transeq'], ['c', 'e'], 'm∠6 equals m∠2, and m∠2 is 90°.', {}, EQN),
        S('g', '∠6 is a right angle', ['defright'], ['f'], 'A 90° angle is called…?'),
        S('h', it('t') + ' ⊥ ' + it('n'), ['defperp'], ['g'], 'Lines that meet at a right angle are…?')
      ],
      extra: [Xs('x1', 'm∠6 = 180°', 'A right angle is 90°, not 180°.'), Xs('x2', it('m') + ' ⊥ ' + it('n'), it('m') + ' and ' + it('n') + ' are parallel. Parallel lines never meet, so they cannot be perpendicular.')] },

    { id: 'lpperp', u: 3, lesson: '3.4', title: 'Congruent angles in a linear pair make perpendicular lines', proves: 'linpairperp',
      given: '∠1 and ∠2 form a linear pair, and ∠1 ≅ ∠2', prove: it('g') + ' ⊥ ' + it('h'),
      fig: { alt: 'Line g goes across and line h goes up and down. They cross. Angle 1 is upper left and angle 2 is upper right, marked congruent.', P: { _a: [0, 2], _b: [7, 2], _c: [3.5, 5.2], _d: [3.5, -0.8], _o: [3.5, 2] }, l: ['_a_b', '_c_d'], ang: [['_c_o_a', '1', 2, 'b'], ['_b_o_c', '2', 2, 'b']], txt: [[7.5, 2.45, 'g'], [3.95, 5.4, 'h']] },
      steps: [
        S('a', '∠1 and ∠2 form a linear pair; ∠1 ≅ ∠2', ['given']),
        S('b', '∠1 and ∠2 are supplementary', ['linpair'], ['a'], 'What do you know about the two angles in a linear pair?'),
        S('c', 'm∠1 + m∠2 = 180°', ['defsupp'], ['b'], 'What do supplementary angles add up to?'),
        S('d', 'm∠1 = m∠2', ['defcongang'], ['a'], 'Congruent angles have equal measures.'),
        S('e', 'm∠1 + m∠1 = 180°', ['subst'], ['c', 'd'], 'm∠1 can take m∠2’s place, because they are equal.'),
        S('f', '2(m∠1) = 180°', ['dist'], ['e'], 'm∠1 + m∠1 is two of m∠1: combine like terms.', {}, { dist: 'Some teachers call this “combine like terms” or “Simplify.”' }),
        S('g', 'm∠1 = 90°', ['diveq'], ['f'], 'Divide both sides by 2.'),
        S('h', it('g') + ' ⊥ ' + it('h'), ['defperp'], ['g'], 'A 90° angle is a right angle, and lines that meet at a right angle are perpendicular.', { defright: 'Close: ∠1 IS a right angle now. But this statement is about the LINES ' + it('g') + ' and ' + it('h') + '. Which definition is about lines that meet at a right angle?' })
      ],
      extra: [Xs('x1', 'm∠1 = 180°', 'Only the TWO angles together make 180°. Each one is half of that.'), Xs('x2', 'm∠1 + m∠2 = 90°', 'A linear pair makes a straight line, so the angles add to 180°, not 90°.')] },

    { id: 'extproof', u: 5, lesson: '5.1', title: 'Why the Exterior Angle Theorem works', proves: 'extang',
      given: '△ABC, with side ' + ov('BC') + ' extended through C to point D', prove: 'm∠ACD = m∠A + m∠B',
      fig: { alt: 'Triangle ABC. Side BC goes on past C to point D, making the exterior angle ACD.', P: { B: [0, 0], C: [5, 0], A: [1.5, 3.2], D: [7.5, 0] }, s: ['BCD', 'CA', 'AB'], ang: [['ACD', '']] },
      steps: [
        S('a', '△ABC; B, C, and D are on one line, with C between B and D', ['given']),
        S('b', 'm∠A + m∠B + m∠ACB = 180°', ['trisum'], [], 'What do the three angles of a triangle add up to?'),
        S('c', '∠ACB and ∠ACD form a linear pair', ['deflin'], ['a'], '∠ACB and ∠ACD are side by side on the straight line BD.'),
        S('d', '∠ACB and ∠ACD are supplementary', ['linpair'], ['c'], 'What do you know about the two angles in a linear pair?'),
        S('e', 'm∠ACB + m∠ACD = 180°', ['defsupp'], ['d'], 'What do supplementary angles add up to?'),
        S('f', 'm∠A + m∠B + m∠ACB = m∠ACB + m∠ACD', ['subst', 'transeq'], ['b', 'e'], 'Both sums equal 180°, so they equal each other.', {}, EQN),
        S('g', 'm∠A + m∠B = m∠ACD', ['subeq'], ['f'], 'What was taken away from both sides?'),
        S('h', 'm∠ACD = m∠A + m∠B', ['symeq'], ['g'], 'Compare with the row above: the two sides traded places.')
      ],
      extra: [Xs('x1', 'm∠ACD = 180°', '∠ACD is only part of the straight angle at C. ∠ACB and ∠ACD TOGETHER make 180°.'), Xs('x2', 'm∠ACD = m∠ACB', '∠ACB and ∠ACD are a linear pair. They add to 180°. They are not equal.')] },

    { id: 'thirdproof', u: 5, lesson: '5.2', title: 'Why the Third Angles Theorem works', proves: 'third',
      given: '∠A ≅ ∠D and ∠B ≅ ∠E', prove: '∠C ≅ ∠F',
      fig: { alt: 'Triangles ABC and DEF. Angles A and D have one arc. Angles B and E have two arcs.', P: { A: [0, 0], B: [5, 0], C: [1.5, 3.2], D: [7, 0], E: [12, 0], F: [8.5, 3.2] }, s: ['ABCA', 'DEFD'], ang: [['BAC', '', 1, 'b'], ['EDF', '', 1, 'b'], ['ABC', '', 2, 'a'], ['DEF', '', 2, 'a']] },
      steps: [
        S('a', '∠A ≅ ∠D; ∠B ≅ ∠E', ['given']),
        S('b', 'm∠A = m∠D; m∠B = m∠E', ['defcongang'], ['a'], 'Congruent angles have equal measures.'),
        S('c', 'm∠A + m∠B + m∠C = 180°; m∠D + m∠E + m∠F = 180°', ['trisum'], [], 'What do the three angles of a triangle add up to?'),
        S('d', 'm∠A + m∠B + m∠C = m∠D + m∠E + m∠F', ['subst', 'transeq'], ['c'], 'Both sums equal 180°, so they equal each other.', {}, EQN),
        S('e', 'm∠D + m∠E + m∠C = m∠D + m∠E + m∠F', ['subst'], ['b', 'd'], 'm∠D took m∠A’s place, and m∠E took m∠B’s place.'),
        S('f', 'm∠C = m∠F', ['subeq'], ['e'], 'What was taken away from both sides?'),
        S('g', '∠C ≅ ∠F', ['defcongang'], ['f'], 'Equal measures mean the angles are congruent.')
      ],
      extra: [Xs('x1', '△ABC ≅ △DEF', 'Matching angles alone (AAA) never prove triangles congruent. The triangles could be different sizes.'), Xs('x2', 'm∠C + m∠F = 180°', 'Nothing says ∠C and ∠F add to 180°. They are in two different triangles.')] },

    { id: 'sasbow', u: 5, lesson: '5.3', title: 'SAS with a bowtie',
      given: 'E is the midpoint of ' + ov('AD') + ' and of ' + ov('BC'), prove: '△AEB ≅ △DEC',
      fig: { alt: 'Segments AD and BC cross at E, making triangles AEB and DEC. AE and ED have one tick. BE and EC have two ticks.', P: BOWP, s: ['AED', 'BEC', 'AB', 'DC'], tick: [['AE', 1], ['ED', 1], ['BE', 2], ['EC', 2]] },
      steps: [
        S('a', 'E is the midpoint of ' + ov('AD') + ' and of ' + ov('BC'), ['given']),
        S('b', ov('AE') + ' ≅ ' + ov('DE'), ['defmid'], ['a'], 'A midpoint splits a segment into two congruent halves.', { defsegbis: 'Close, but the Given says E is a MIDPOINT. Use the definition that turns a midpoint into two congruent halves.' }),
        S('c', ov('BE') + ' ≅ ' + ov('CE'), ['defmid'], ['a'], 'A midpoint splits a segment into two congruent halves.', { defsegbis: 'Close, but the Given says E is a MIDPOINT. Use the definition that turns a midpoint into two congruent halves.' }),
        S('d', '∠AEB ≅ ∠DEC', ['vert'], [], 'These two angles are across from each other where ' + ov('AD') + ' and ' + ov('BC') + ' cross.'),
        S('e', '△AEB ≅ △DEC', ['sas'], ['b', 'c', 'd'], 'You have two pairs of sides and the angle between them.')
      ],
      extra: [Xs('x1', '∠A ≅ ∠D', 'You do not know this yet. Matching angles like ∠A and ∠D come AFTER the triangles are proved congruent (CPCTC).'), Xs('x2', '△AEB ≅ △CED', 'The letters do not match up. A and D are the two ends of ' + ov('AD') + ', so A goes with D, and B goes with C: △AEB ≅ △DEC.')] },

    { id: 'baseproof', u: 5, lesson: '5.4', title: 'Why base angles are congruent', proves: 'base',
      given: ov('AB') + ' ≅ ' + ov('AC') + ' and ' + ov('AD') + ' bisects ∠BAC', prove: '∠B ≅ ∠C',
      fig: { alt: 'Triangle ABC with D on BC. Segment AD splits angle A into two angles marked congruent. AB and AC have one tick each.', P: ISOD, s: ['ABCA', 'AD'], tick: [['AB', 1], ['AC', 1]], ang: [['BAD', '', 1, 'b'], ['DAC', '', 1, 'b']] },
      steps: [
        S('a', ov('AB') + ' ≅ ' + ov('AC'), ['given']),
        S('b', ov('AD') + ' bisects ∠BAC', ['given']),
        S('c', '∠BAD ≅ ∠CAD', ['defangbis'], ['b'], 'An angle bisector cuts an angle into two congruent angles.'),
        S('d', ov('AD') + ' ≅ ' + ov('AD'), ['reflcong'], [], 'The two triangles share this side.'),
        S('e', '△ABD ≅ △ACD', ['sas'], ['a', 'c', 'd'], 'You have two pairs of sides and the angle between them.'),
        S('f', '∠B ≅ ∠C', ['cpctc'], ['e'], 'Now that the triangles are congruent, their matching parts are congruent.')
      ],
      extra: [Xs('x1', '∠BAD ≅ ∠B', 'These two angles are in the same triangle, but nothing says they are equal.'), Xs('x2', '△ABD ≅ △ADC', 'The letters must match: A with A, B with C, and D with D. So △ABD ≅ △ACD.')] },

    { id: 'baseconv', u: 5, lesson: '5.4', title: 'Converse of the Base Angles Theorem, then SAS',
      given: '∠B ≅ ∠C and D is the midpoint of ' + ov('BC'), prove: '△ABD ≅ △ACD',
      fig: { alt: 'Triangle ABC with D on BC. Angles B and C have one arc each. BD and DC have one tick each. Segment AD is drawn.', P: ISOD, s: ['ABCA', 'AD'], tick: [['BD', 1], ['DC', 1]], ang: [['ABC', '', 1, 'b'], ['ACB', '', 1, 'b']] },
      steps: [
        S('a', '∠B ≅ ∠C', ['given']),
        S('b', ov('AB') + ' ≅ ' + ov('AC'), ['basec'], ['a'], 'In ONE triangle, congruent angles are across from congruent sides.'),
        S('c', 'D is the midpoint of ' + ov('BC'), ['given']),
        S('d', ov('BD') + ' ≅ ' + ov('CD'), ['defmid'], ['c'], 'A midpoint splits a segment into two congruent halves.'),
        S('e', '△ABD ≅ △ACD', ['sas'], ['a', 'b', 'd'], 'Sides ' + ov('AB') + ' and ' + ov('BD') + ' have ∠B between them. Sides ' + ov('AC') + ' and ' + ov('CD') + ' have ∠C between them.')
      ],
      extra: [Xs('x1', ov('AB') + ' ≅ ' + ov('BC'), 'The sides across from ∠B and ∠C are ' + ov('AC') + ' and ' + ov('AB') + '. ' + ov('BC') + ' is the base, across from ∠A.'), Xs('x2', '∠BAD ≅ ∠B', 'These two angles are in the same triangle, but nothing says they are equal.')] },

    { id: 'ssskite', u: 5, lesson: '5.5', title: 'SSS with a shared side',
      given: ov('AB') + ' ≅ ' + ov('CB') + ' and ' + ov('AD') + ' ≅ ' + ov('CD'), prove: '∠A ≅ ∠C',
      fig: { alt: 'A kite shape: triangles ABD on top and CBD on the bottom share side BD. AB and CB have one tick. AD and CD have two ticks.', P: KITEP, s: ['BAD', 'BCD', 'BD'], tick: [['BA', 1], ['BC', 1], ['AD', 2], ['CD', 2]] },
      steps: [
        S('a', ov('AB') + ' ≅ ' + ov('CB'), ['given']),
        S('b', ov('AD') + ' ≅ ' + ov('CD'), ['given']),
        S('c', ov('BD') + ' ≅ ' + ov('BD'), ['reflcong'], [], 'The two triangles share this side.'),
        S('d', '△ABD ≅ △CBD', ['sss'], ['a', 'b', 'c'], 'Count the pairs of congruent sides.'),
        S('e', '∠A ≅ ∠C', ['cpctc'], ['d'], 'Now that the triangles are congruent, their matching parts are congruent.', { base: 'The Base Angles Theorem works inside ONE isosceles triangle. ∠A and ∠C are in two different triangles.' })
      ],
      extra: [Xs('x1', '△ABD ≅ △BCD', 'The letters must match: A goes with C, B with B, and D with D. So △ABD ≅ △CBD.'), Xs('x2', '∠ABD ≅ ∠ADB', 'These are two angles in the same triangle. Nothing makes them congruent.')] },

    { id: 'hlmid', u: 5, lesson: '5.5', title: 'HL: the altitude of an isosceles triangle',
      given: ov('AB') + ' ≅ ' + ov('AC') + ' and ' + ov('AD') + ' ⊥ ' + ov('BC'), prove: 'D is the midpoint of ' + ov('BC'),
      fig: { alt: 'Triangle ABC with D on BC. Segment AD makes a right angle with BC. AB and AC have one tick each.', P: ISOD, s: ['ABCA', 'AD'], rt: ['ADC'], tick: [['AB', 1], ['AC', 1]] },
      steps: [
        S('a', ov('AD') + ' ⊥ ' + ov('BC'), ['given']),
        S('b', '∠ADB and ∠ADC are right angles', ['defperp'], ['a'], 'Perpendicular lines make right angles.'),
        S('c', ov('AB') + ' ≅ ' + ov('AC'), ['given']),
        S('d', ov('AD') + ' ≅ ' + ov('AD'), ['reflcong'], [], 'The two triangles share this side.'),
        S('e', '△ADB ≅ △ADC', ['hl'], ['b', 'c', 'd'], 'Right triangles: compare the hypotenuses (' + ov('AB') + ', ' + ov('AC') + ') and a leg (' + ov('AD') + ').', { sas: 'SAS needs the angle BETWEEN the two sides. The right angle is between ' + ov('AD') + ' and ' + ov('BD') + ', but you do not know ' + ov('BD') + ' ≅ ' + ov('CD') + ' yet. For right triangles with congruent hypotenuses, use HL.' }),
        S('f', ov('BD') + ' ≅ ' + ov('CD'), ['cpctc'], ['e'], 'Now that the triangles are congruent, their matching parts are congruent.'),
        S('g', 'D is the midpoint of ' + ov('BC'), ['defmid'], ['f'], 'Two congruent halves of ' + ov('BC') + ' meet at…?')
      ],
      extra: [Xs('x1', '△ADB ≅ △ACD', 'The letters must match: A with A, D with D, and B with C. So △ADB ≅ △ADC.'), Xs('x2', ov('AD') + ' ≅ ' + ov('BD'), 'Nothing says ' + ov('AD') + ' and ' + ov('BD') + ' are the same length.')] },

    { id: 'asabow', u: 5, lesson: '5.6', title: 'ASA with parallel segments',
      given: ov('AB') + ' ∥ ' + ov('DC') + ' and E is the midpoint of ' + ov('AD'), prove: '△AEB ≅ △DEC',
      fig: { alt: 'Segments AD and BC cross at E, making triangles AEB and DEC. AB and DC have parallel arrows. AE and ED have one tick each.', P: BOWP, s: ['AED', 'BEC', 'AB', 'DC'], par: [['BA', 1], ['DC', 1]], tick: [['AE', 1], ['ED', 1]] },
      steps: [
        S('a', ov('AB') + ' ∥ ' + ov('DC'), ['given']),
        S('b', '∠BAE ≅ ∠CDE', ['altint'], ['a'], 'With ' + ov('AD') + ' as the transversal, these angles are between the parallel segments, on opposite sides (a Z shape).', { vert: 'These angles are at two different points, A and D. Vertical angles share one crossing point.' }),
        S('c', 'E is the midpoint of ' + ov('AD'), ['given']),
        S('d', ov('AE') + ' ≅ ' + ov('DE'), ['defmid'], ['c'], 'A midpoint splits a segment into two congruent halves.'),
        S('e', '∠AEB ≅ ∠DEC', ['vert'], [], 'These two angles are across from each other where ' + ov('AD') + ' and ' + ov('BC') + ' cross.'),
        S('f', '△AEB ≅ △DEC', ['asa'], ['b', 'd', 'e'], 'You have two pairs of angles. Is the side you know between them?', { aas: 'AAS needs a side that is NOT between the two angles. Here ' + ov('AE') + ' sits between ∠A and ∠AEB, so this is ASA.' })
      ],
      extra: [Xs('x1', '∠BAE ≅ ∠DCE', 'These are not alternate interior angles. With ' + ov('AD') + ' as the transversal, ∠BAE pairs with ∠CDE.'), Xs('x2', '△AEB ≅ △CED', 'The letters do not match up. A goes with D, and B goes with C: △AEB ≅ △DEC.')] },

    { id: 'aaskite', u: 5, lesson: '5.6', title: 'AAS with an angle bisector',
      given: '∠A ≅ ∠C and ' + ov('BD') + ' bisects ∠ABC', prove: ov('AB') + ' ≅ ' + ov('CB'),
      fig: { alt: 'A kite shape: triangles ABD on top and CBD on the bottom share side BD. Angles A and C have one arc. BD splits angle ABC into two angles with two arcs.', P: KITEP, s: ['BAD', 'BCD', 'BD'], ang: [['BAD', '', 1, 'b'], ['DCB', '', 1, 'b'], ['ABD', '', 2, 'e'], ['DBC', '', 2, 'e']] },
      steps: [
        S('a', '∠A ≅ ∠C', ['given']),
        S('b', ov('BD') + ' bisects ∠ABC', ['given']),
        S('c', '∠ABD ≅ ∠CBD', ['defangbis'], ['b'], 'An angle bisector cuts an angle into two congruent angles.'),
        S('d', ov('BD') + ' ≅ ' + ov('BD'), ['reflcong'], [], 'The two triangles share this side.'),
        S('e', '△ABD ≅ △CBD', ['aas'], ['a', 'c', 'd'], 'You have two pairs of angles. Is the side you know between them?', { asa: 'ASA needs the side BETWEEN the two angles. Between ∠A and ∠ABD is side ' + ov('AB') + ', but the side you know is ' + ov('BD') + '. That makes this AAS.' }),
        S('f', ov('AB') + ' ≅ ' + ov('CB'), ['cpctc'], ['e'], 'Now that the triangles are congruent, their matching parts are congruent.', { basec: 'The Converse of the Base Angles Theorem works inside ONE triangle. ∠A and ∠C here are angles of two different triangles, ABD and CBD.' })
      ],
      extra: [Xs('x1', ov('AD') + ' ≅ ' + ov('BD'), 'Nothing says ' + ov('AD') + ' and ' + ov('BD') + ' are the same length.'), Xs('x2', '△ABD ≅ △BCD', 'The letters must match: A goes with C, B with B, and D with D. So △ABD ≅ △CBD.')] },

    { id: 'cpctcpgram', u: 5, lesson: '5.7', title: 'CPCTC: opposite sides of a four-sided shape',
      given: ov('AB') + ' ∥ ' + ov('DC') + ' and ' + ov('AB') + ' ≅ ' + ov('DC'), prove: ov('AD') + ' ≅ ' + ov('CB'),
      fig: { alt: 'Four-sided shape ABCD with diagonal AC. AB and DC have parallel arrows and one tick each.', P: { A: [0, 0], B: [5, 0], C: [6.5, 3], D: [1.5, 3] }, s: ['ABCDA', 'AC'], par: [['AB', 1, 0.3], ['DC', 1, 0.3]], tick: [['AB', 1], ['DC', 1]] },
      steps: [
        S('a', ov('AB') + ' ∥ ' + ov('DC') + '; ' + ov('AB') + ' ≅ ' + ov('DC'), ['given']),
        S('b', '∠BAC ≅ ∠DCA', ['altint'], ['a'], 'With ' + ov('AC') + ' as the transversal, these angles are between the parallel segments, on opposite sides (a Z shape).', { vert: 'These angles are at two different points, A and C. Vertical angles share one crossing point.' }),
        S('c', ov('AC') + ' ≅ ' + ov('AC'), ['reflcong'], [], 'The two triangles share this side.'),
        S('d', '△ABC ≅ △CDA', ['sas'], ['a', 'b', 'c'], 'Sides ' + ov('AB') + ' and ' + ov('AC') + ' have ∠BAC between them. Sides ' + ov('CD') + ' and ' + ov('CA') + ' have ∠DCA between them.'),
        S('e', ov('AD') + ' ≅ ' + ov('CB'), ['cpctc'], ['d'], 'Now that the triangles are congruent, their matching parts are congruent.')
      ],
      extra: [Xs('x1', '△ABC ≅ △ADC', 'The letters do not match. A goes with C (the marked angles are at A and C), and B goes with D. So △ABC ≅ △CDA.'), Xs('x2', '∠BAC ≅ ∠DAC', 'These angles are both at A. The congruent pair from the parallel segments is ∠BAC and ∠DCA (the Z shape).')] },

    { id: 'perpbisproof', u: 6, lesson: '6.1', title: 'Why the Perpendicular Bisector Theorem works', proves: 'perpbis',
      given: '<span class="line">CM</span> is the perpendicular bisector of ' + ov('AB'), prove: ov('CA') + ' ≅ ' + ov('CB'),
      fig: { alt: 'Segment AB with midpoint M. A line through C and M makes a right angle with AB. AM and MB have one tick each. C is joined to A and to B.', P: { A: [0, 0], B: [6, 0], M: [3, 0], C: [3, 4] }, s: ['AB', 'CA', 'CB'], l: ['MC'], rt: ['CMB'], tick: [['AM', 1], ['MB', 1]] },
      steps: [
        S('a', '<span class="line">CM</span> is the perpendicular bisector of ' + ov('AB'), ['given']),
        S('b', 'M is the midpoint of ' + ov('AB') + '; ' + ov('CM') + ' ⊥ ' + ov('AB'), ['defperpbis'], ['a'], 'What two things does “perpendicular bisector” tell you?'),
        S('c', ov('AM') + ' ≅ ' + ov('BM'), ['defmid'], ['b'], 'A midpoint splits a segment into two congruent halves.'),
        S('d', '∠CMA and ∠CMB are right angles', ['defperp'], ['b'], 'Perpendicular lines make right angles.'),
        S('e', '∠CMA ≅ ∠CMB', ['rtcong'], ['d'], 'What do you know about ALL right angles?'),
        S('f', ov('CM') + ' ≅ ' + ov('CM'), ['reflcong'], [], 'The two triangles share this side.'),
        S('g', '△CMA ≅ △CMB', ['sas'], ['c', 'e', 'f'], 'Sides ' + ov('AM') + ' and ' + ov('CM') + ' have the right angle between them.', { hl: 'HL needs congruent HYPOTENUSES. The hypotenuses here are ' + ov('CA') + ' and ' + ov('CB') + ', and that is what you are trying to prove. Use the two legs and the right angle between them.' }),
        S('h', ov('CA') + ' ≅ ' + ov('CB'), ['cpctc'], ['g'], 'Now that the triangles are congruent, their matching parts are congruent.')
      ],
      extra: [Xs('x1', ov('CA') + ' ≅ ' + ov('AB'), 'Nothing says ' + ov('CA') + ' and ' + ov('AB') + ' are the same length.'), Xs('x2', ov('CM') + ' ≅ ' + ov('AM'), 'Nothing says ' + ov('CM') + ' and ' + ov('AM') + ' are the same length.')] },

    { id: 'midsegproof', u: 6, lesson: '6.4', title: 'Use the Triangle Midsegment Theorem',
      given: 'D is the midpoint of ' + ov('AB') + ', E is the midpoint of ' + ov('AC') + ', and ' + it('BC') + ' = 14', prove: it('DE') + ' = 7',
      fig: { alt: 'Triangle ABC with D the midpoint of AB and E the midpoint of AC (matching tick marks). Segment DE is drawn. BC is labeled 14.', P: { A: [2.5, 4.5], B: [0, 0], C: [7, 0], D: [1.25, 2.25], E: [4.75, 2.25] }, s: ['ABCA', 'DE'], tick: [['AD', 1], ['DB', 1], ['AE', 2], ['EC', 2]], sl: [['BC', '14']] },
      steps: [
        S('a', 'D is the midpoint of ' + ov('AB') + '; E is the midpoint of ' + ov('AC'), ['given']),
        S('b', it('BC') + ' = 14', ['given']),
        S('c', ov('DE') + ' is a midsegment of △ABC', ['defmidseg'], ['a'], 'What do you call a segment that joins the midpoints of two sides?'),
        S('d', it('DE') + ' = ½' + it('BC'), ['midseg'], ['c'], 'How long is a midsegment compared with the third side?'),
        S('e', it('DE') + ' = 7', ['subst'], ['b', 'd'], 'Put 14 in place of ' + it('BC') + ': half of 14 is 7.')
      ],
      extra: [Xs('x1', it('DE') + ' = 28', 'A midsegment is HALF of the third side, not double.'), Xs('x2', ov('DE') + ' ⊥ ' + ov('BC'), 'A midsegment is PARALLEL to the third side, not perpendicular.')] }
  ];
  var PMAP = {}; PROOFS.forEach(function (p) { PMAP[p.id] = p; });
  var UNAME = { 2: 'Reasoning and Proof', 3: 'Parallel and Perpendicular Lines', 5: 'Congruent Triangles', 6: 'Relationships Within Triangles' };

  /* ================= CHECKING ================= */
  function stepMap(p) { var m = {}; p.steps.forEach(function (s) { m[s.id] = s; }); return m; }
  function extraMap(p) { var m = {}; (p.extra || []).forEach(function (x) { m[x.id] = x; }); return m; }
  function hintFor(s) { if (s.r[0] === 'given') return 'Is this statement in the Given box?'; return s.h || ('Look for a reason about ' + RMAP[s.r[0]].need + '.'); }

  function why(p, s, rid, rows, i, mode) {
    var R = RMAP[rid], nm = '<b>' + esc(R.n) + '</b>', j;
    if (mode === 'statements' && rows) {
      for (j = 0; j < rows.length; j++) if (j !== i && rows[j].r && s.r.indexOf(rows[j].r) >= 0) return 'This statement goes with a different reason. Look at row ' + (j + 1) + ' (' + esc(RMAP[rows[j].r].n) + ').';
      return 'The reason in this row is ' + nm + '. It needs ' + R.need + '. This statement does not come from that.';
    }
    if (s.w && s.w[rid]) return s.w[rid];
    if (p.proves && rid === p.proves) return CIRC;
    if (s.r[0] === 'given') return 'This statement comes straight from the Given box, so its reason is simply <b>Given</b>.';
    if (rid === 'given') return 'This statement is not in the Given box. You have to prove it with a definition, property, postulate, or theorem.';
    if (R.twin && s.r.indexOf(R.twin) >= 0) return 'Close! This statement uses ' + (s.r.indexOf(R.twin) >= 0 && /cong/.test(R.twin) ? '≅ (congruent)' : '= (equal)') + ', so use the <b>' + esc(RMAP[R.twin].n) + '</b>.';
    if (R.conv && s.r.indexOf(R.conv) >= 0) return R.isConv ? 'Careful: ' + nm + ' is a converse. It ends by PROVING lines are parallel (or the “then” part of the theorem). Here you already know that and want the other part, so use the theorem itself.' : 'Careful: ' + nm + ' goes the other direction. A theorem and its converse swap the “if” and the “then.” For this step, use the converse.';
    for (j = 0; j < p.steps.length; j++) if (p.steps[j] !== s && p.steps[j].r.indexOf(rid) >= 0) return nm + ' is used in this proof, but for a different statement (“' + p.steps[j].s + '”). Here, it would need ' + R.need + '.';
    return nm + ' needs ' + R.need + '. This statement does not come from that.';
  }

  function check(p, rows, mode) {
    var SM = stepMap(p), XM = extraMap(p), seen = {}, out = [], lastFilled = -1, i;
    for (i = 0; i < rows.length; i++) if (rows[i].s || rows[i].r) lastFilled = i;
    for (i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r.s && !r.r) { out.push(null); continue; }
      var o = { ok: false, msg: '', hint: '', note: '' };
      if (!r.s) o.msg = 'Add a statement to this row.';
      else if (XM[r.s]) o.msg = 'This statement does not belong in this proof. ' + XM[r.s].why;
      else if (seen[r.s] != null) o.msg = 'This statement is already in row ' + (seen[r.s] + 1) + '.';
      else {
        var s = SM[r.s]; seen[r.s] = i;
        var miss = s.d.filter(function (d) { return seen[d] == null; });
        if (!r.r) { o.msg = 'Add a reason for this statement.'; o.hint = hintFor(s); }
        else if (s.r.indexOf(r.r) < 0) { o.msg = why(p, s, r.r, rows, i, mode); o.hint = hintFor(s); }
        else if (miss.length) {
          var placedLater = false; for (var k = i + 1; k < rows.length; k++) if (rows[k].s === miss[0]) placedLater = true;
          o.msg = 'The reason fits, but this step uses “' + SM[miss[0]].s + '.” ' + (placedLater ? 'That statement has to come ABOVE this one.' : 'That statement is not in your proof yet, and it has to come above this one.');
          o.hint = 'Steps can only use what is already written above them.';
        } else { o.ok = true; o.note = (s.note && s.note[r.r]) || ''; }
      }
      out.push(o);
    }
    var fin = p.steps[p.steps.length - 1].id;
    if (seen[fin] != null && seen[fin] !== lastFilled && out[seen[fin]]) { out[seen[fin]].ok = false; out[seen[fin]].msg = 'This is the statement you are proving, so it goes in the LAST row. Move it below everything else.'; out[seen[fin]].hint = ''; }
    var missing = p.steps.filter(function (s) { return seen[s.id] == null; }).map(function (s) { return s.id; });
    var any = false, allOk = true;
    out.forEach(function (o) { if (o) { any = true; if (!o.ok) allOk = false; } });
    return { rows: out, missing: missing, allOk: any && allOk && !missing.length };
  }

  /* ================= STORAGE ================= */
  var DEF_OPT = { hints: true, mode: 'all', marks: true, extra: false, big: false };
  var st = { opt: {}, done: {}, work: {}, own: null, last: null, uf: 0 };
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) for (var k in st) if (s[k] != null) st[k] = s[k]; } catch (e) {}
    for (var o in DEF_OPT) if (st.opt[o] == null) st.opt[o] = DEF_OPT[o];
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  function openList() { return PROOFS.filter(function (p) { return !window.ASLF || !window.ASLF.show || window.ASLF.show('u' + p.u); }); }
  function freshWork(p) {
    var mode = st.opt.mode, n = p.steps.length + (mode === 'all' && st.opt.extra ? 2 : 0), rows = [];
    for (var i = 0; i < n; i++) {
      var s = p.steps[i];
      rows.push({ s: mode === 'reasons' && s ? s.id : null, r: mode === 'statements' && s ? s.r[0] : null, ls: mode === 'reasons' && !!s, lr: mode === 'statements' && !!s });
    }
    var ids = p.steps.map(function (x) { return x.id; }).concat((p.extra || []).map(function (x) { return x.id; }));
    return { mode: mode, rows: rows, order: shuffle(ids) };
  }
  function work(p) {
    var w = st.work[p.id];
    if (!w || w.mode !== st.opt.mode || !w.rows) { w = st.work[p.id] = freshWork(p); save(); }
    return w;
  }
  function started(id) { var w = st.work[id]; if (!w || !w.rows) return false; for (var i = 0; i < w.rows.length; i++) if ((w.rows[i].s && !w.rows[i].ls) || (w.rows[i].r && !w.rows[i].lr)) return true; return false; }

  /* ================= SPEECH ================= */
  function plain(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).replace(/<span class="ov">/g, ' segment ').replace(/<span class="line">/g, ' line ').replace(/<span class="ray">/g, ' ray ');
    return d.textContent.replace(/m∠/g, ' the measure of angle ').replace(/∠/g, ' angle ').replace(/△/g, ' triangle ').replace(/≅/g, ' is congruent to ')
      .replace(/∥/g, ' is parallel to ').replace(/⊥/g, ' is perpendicular to ').replace(/≠/g, ' is not equal to ').replace(/°/g, ' degrees ').replace(/½/g, ' one half of ')
      .replace(/(\d)\s*−\s*(\d)/g, '$1 minus $2').replace(/\s−\s/g, ' minus ').replace(/−/g, ' negative ').replace(/÷/g, ' divided by ').replace(/·/g, ' times ')
      .replace(/\b(SSS|SAS|ASA|AAS|HL|CPCTC)\b/g, function (m) { return m.split('').join(' '); })
      .replace(/\b([A-Z])([A-Z])([A-Z])?([A-Z])?\b/g, function (m) { return m.split('').join(' '); })
      .replace(/;/g, ', and ').replace(/\s+/g, ' ').trim();
  }
  var talkBtn = null;
  function stopTalk() { if (window.speechSynthesis) speechSynthesis.cancel(); if (talkBtn) talkBtn.classList.remove('on'); talkBtn = null; }
  function say(text, btn) {
    if (!window.speechSynthesis) { status('Read Aloud is not available in this browser.'); return; }
    if (talkBtn === btn && speechSynthesis.speaking) { stopTalk(); return; }
    stopTalk();
    var u = new SpeechSynthesisUtterance(text); u.rate = 0.92;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]US/i.test(v.lang); });
    var v = vs.filter(function (x) { return /Samantha|Google US English|Aria|Jenny|Natural/i.test(x.name); })[0] || vs[0]; if (v) u.voice = v;
    u.onend = u.onerror = function () { if (talkBtn === btn) stopTalk(); };
    talkBtn = btn; if (btn) btn.classList.add('on'); speechSynthesis.speak(u);
  }

  /* ================= CSS ================= */
  var CSS = [
    '.pf{--pf-fs:16px}',
    '.pf.pf-big{--pf-fs:19px}',
    '.pf .pf-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}',
    '.pf .pf-where{flex:1 1 180px;font-weight:800;font-size:15px;color:var(--k-mute)}',
    '.pf .pf-bhead{display:flex;width:100%;min-height:56px;align-items:center;justify-content:space-between;gap:8px;padding:8px 16px;border:0;background:none;color:var(--k-ink);font-weight:800;font-size:17px;cursor:pointer}',
    '.pf .pf-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}',
    '@media (min-width:900px){.pf .pf-grid{grid-template-columns:minmax(0,1fr) 310px}.pf .pf-bank{position:sticky;top:8px;max-height:calc(100vh - 16px);display:flex;flex-direction:column;border:1px solid var(--k-line);border-radius:var(--k-radius);background:var(--k-surface2)}.pf .pf-bank .pf-bhead{display:none}.pf .pf-bbody{overflow:auto;padding:12px}}',
    '@media (max-width:899px){.pf{padding-bottom:64px}.pf .pf-bank{position:fixed;left:0;right:0;bottom:0;z-index:40;background:var(--k-surface2);border-top:3px solid var(--k-accent);border-radius:14px 14px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.5);transform:translateY(calc(100% - 56px));transition:transform .2s}.pf .pf-bank.open{transform:none}.pf .pf-bbody{max-height:min(68vh,560px);overflow:auto;padding:8px 12px 16px}.pf .pf-bh3{display:none}}',
    '@media (prefers-reduced-motion:reduce){.pf .pf-bank{transition:none}}',
    '.pf .pf-bhead small{font-weight:600;color:var(--k-mute);font-size:14px}',
    '.pf .pf-bh3{font-size:17px;margin:0 0 8px}',
    '.pf .pf-bbody .search{margin:0 0 8px}',
    '.pf .pf-g h4{font-size:13px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--k-mute);margin:12px 0 6px}',
    '.pf .pf-card{display:flex;flex-wrap:wrap;align-items:stretch;gap:4px;margin:0 0 6px}',
    '.pf .pf-card .pf-tile{flex:1 1 0;min-width:0}',
    '.pf .pf-info{flex:none;width:44px;min-height:44px;border:2px solid var(--k-line);border-radius:8px;background:transparent;color:var(--k-ink);font-size:20px;cursor:pointer}',
    '.pf .pf-info:hover,.pf .pf-info[aria-expanded="true"]{border-color:var(--k-accent);background:var(--k-accent-soft)}',
    '.pf .pf-says{flex:1 1 100%;background:var(--k-surface);border:1px solid var(--k-line);border-radius:8px;padding:8px 10px;font-size:15px}',
    '.pf .pf-says p{margin:0 0 6px}.pf .pf-says .gfig{display:block;max-width:100%;height:auto;max-height:150px;width:auto;margin:4px auto 0;background:#141631;border-radius:6px}',
    '.pf .pf-tile{display:flex;align-items:center;gap:6px;min-height:44px;padding:6px 10px 6px 4px;border:2px solid var(--k-line);border-radius:8px;background:var(--k-surface);color:var(--k-ink);font-size:var(--pf-fs);line-height:1.3;text-align:left;cursor:grab;user-select:none;-webkit-user-select:none}',
    '.pf .pf-tile:hover{border-color:var(--k-accent)}',
    '.pf .pf-rt{border-left:5px solid #a685f2}',
    '.pf .pf-st{border-left:5px solid #f5c537;background:var(--k-surface2)}',
    '.pf .pf-grip{flex:none;display:inline-grid;place-items:center;width:26px;align-self:stretch;color:var(--k-mute);font-size:18px;touch-action:none;cursor:grab;border-radius:6px}',
    '.pf .pf-sel{outline:3px solid var(--k-accent);outline-offset:1px;background:var(--k-accent-soft)!important}',
    '.pf .pf-top{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:0 0 12px}',
    '@media (min-width:640px){.pf .pf-top{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}}',
    '.pf .pf-gp{background:var(--k-surface2);border:1px solid var(--k-line);border-radius:var(--k-radius-sm);padding:10px 14px;font-size:calc(var(--pf-fs) + 1px)}',
    '.pf .pf-gp p{margin:4px 0}',
    '.pf .pf-lab{display:inline-block;min-width:58px;font-weight:800;color:var(--k-accent)}',
    '.pf .pf-how{font-size:14px;color:var(--k-mute);margin-top:8px!important}',
    '.pf .pf-fig{background:#141631;border-radius:var(--k-radius-sm);padding:8px;text-align:center}',
    '.pf .pf-fig .gfig{margin:0 auto;max-height:250px;width:auto;max-width:100%;height:auto}',
    '.pf .pf-sbank{border:2px dashed var(--k-line);border-radius:var(--k-radius-sm);padding:8px 10px;margin:0 0 12px}',
    '.pf .pf-tiles{display:flex;flex-wrap:wrap;gap:6px}',
    '.pf .pf-tiles .pf-tile{max-width:100%}',
    '.pf .pf-rows{border:1px solid var(--k-line);border-radius:var(--k-radius-sm);overflow:hidden}',
    '.pf .pf-rh,.pf .pf-row{display:grid;grid-template-columns:34px minmax(0,1fr) minmax(0,1fr) 34px;gap:6px;align-items:center;padding:6px 8px}',
    '.pf .pf-rh{background:var(--k-surface2);font-weight:800;font-size:14px;letter-spacing:.04em;text-transform:uppercase;color:var(--k-mute)}',
    '.pf .pf-row{border-top:1px solid var(--k-line)}',
    '.pf .pf-row.ok{background:rgba(62,207,142,.08)}.pf .pf-row.no{background:rgba(242,102,139,.08)}',
    '.pf .pf-num{font-weight:800;color:var(--k-mute);text-align:center}',
    '.pf .pf-cell{display:flex;gap:4px;align-items:stretch;min-width:0}',
    '.pf .pf-cl{display:none}',
    '.pf .pf-slot{flex:1 1 0;min-width:0;min-height:48px;display:flex;align-items:center;gap:6px;padding:6px 10px;border:2px dashed #5a608f;border-radius:8px;background:transparent;color:var(--k-mute);font-size:var(--pf-fs);line-height:1.3;text-align:left;cursor:pointer}',
    '.pf .pf-slot:hover{border-color:var(--k-accent)}',
    '.pf .pf-slot.filled{border-style:solid;border-color:var(--k-line);background:var(--k-surface2);color:var(--k-ink);cursor:grab}',
    '.pf .pf-slot.lock{border-style:solid;border-color:transparent;background:transparent;color:var(--k-ink);cursor:default}',
    '.pf .pf-slot.armed{border-color:var(--k-accent);border-style:solid;background:var(--k-accent-soft);color:var(--k-ink)}',
    '.pf .pf-slot.over{border-color:var(--k-accent);border-style:solid;background:var(--k-accent-soft)}',
    'body.pf-dragging .pf .pf-slot.drop{border-color:var(--k-accent)}',
    '.pf .pf-x{flex:none;width:44px;min-height:44px;border:2px solid transparent;border-radius:8px;background:transparent;color:var(--k-ink);font-size:20px;cursor:pointer}',
    '.pf .pf-x:hover{border-color:var(--k-bad);color:var(--k-bad-ink)}',
    '.pf .pf-mk{font-weight:800;font-size:20px;text-align:center}',
    '.pf .pf-row.ok .pf-mk{color:var(--k-good-ink)}.pf .pf-row.no .pf-mk{color:var(--k-bad-ink)}',
    '.pf .pf-msg{grid-column:2 / -1;border-left:4px solid var(--k-bad);background:var(--k-bad-bg);color:var(--k-bad-ink);border-radius:6px;padding:6px 10px;font-size:15px}',
    '.pf .pf-msg.ok{border-color:var(--k-good);background:var(--k-good-bg);color:var(--k-good-ink)}',
    '.pf .pf-msg .pf-h{display:block;margin-top:4px;color:var(--k-warn-ink)}',
    '@media (max-width:599px){.pf .pf-rh{display:none}.pf .pf-row{grid-template-columns:28px minmax(0,1fr) 26px;row-gap:4px}.pf .pf-row .pf-cell{grid-column:2}.pf .pf-row .pf-mk{grid-column:3;grid-row:1}.pf .pf-num{grid-row:1 / span 2}.pf .pf-cell{flex-wrap:wrap}.pf .pf-cl{display:block;flex:1 1 100%;font-size:12px;font-weight:800;color:var(--k-mute);text-transform:uppercase;letter-spacing:.04em;margin:2px 0 0}.pf .pf-msg{grid-column:1 / -1}}',
    '.pf .pf-acts{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}',
    '.pf .pf-status{position:sticky;top:0;z-index:6;margin:0 0 8px;padding:8px 12px;border-radius:8px;background:#0c0d1f;border:2px solid var(--k-accent);font-weight:700;font-size:15px}',
    '.pf .pf-status:empty{display:none}',
    '.pf .pf-opts .chk{margin:4px 0 10px}',
    '.pf .pf-opts .chk label{font-size:15px}',
    '.pf .pf-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}',
    '.pf .pf-chips .k-btn[aria-pressed="true"]{background:var(--k-accent);border-color:var(--k-accent);color:var(--k-accent-ink)}',
    '.pf .pf-uh{margin:20px 0 8px;font-size:19px}',
    '.pf .pf-plist{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}',
    '.pf .pf-pitem{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:64px;padding:8px 14px;border:1px solid var(--k-line);border-left:5px solid var(--uc,var(--k-accent));border-radius:var(--k-radius-sm);background:var(--k-surface2);color:var(--k-ink);text-align:left;cursor:pointer;font-size:16px}',
    '.pf .pf-pitem:hover{border-color:var(--k-accent)}',
    '.pf .pf-pitem small{color:var(--k-mute);font-size:14px}',
    '.pf .pf-pitem .k-status{margin-bottom:2px}',
    '.pf .pf-none{color:var(--k-mute);font-style:italic}',
    '.pf .pf-own label.pf-ol{display:block;font-weight:800;margin:0 0 10px}',
    '.pf .pf-own textarea,.pf .pf-own input.pf-oin{width:100%;min-height:44px;font:inherit;font-size:var(--pf-fs);padding:8px 10px;border-radius:8px;border:2px solid var(--k-line);background:var(--k-surface2);color:var(--k-ink);margin-top:4px}',
    '.pf .pf-own input.pf-oin{margin:0}',
    '.pf-ghost{position:fixed;z-index:200;pointer-events:none;max-width:300px;padding:8px 12px;border:2px solid var(--k-accent);border-radius:8px;background:#232749;color:#eef0fa;font:600 16px/1.3 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5);opacity:.95}',
    'body.pf-dragging{cursor:grabbing}',
    '#pfprint{display:none}',
    '@media print{body.pf-printing>*:not(#pfprint){display:none!important}body.pf-printing{background:#fff!important;color:#000!important}#pfprint{display:block;color:#000;font:13pt/1.4 system-ui,Arial,sans-serif}#pfprint h1{font-size:18pt;margin:0 0 6pt}#pfprint .pp-sub{color:#444;margin:0 0 10pt}#pfprint .pp-gp{margin:0 0 4pt}#pfprint .pp-fig{margin:8pt 0;text-align:center}#pfprint .pp-fig svg{max-width:60%;max-height:2.6in;height:auto;filter:invert(1) hue-rotate(180deg)}#pfprint table{width:100%;border-collapse:collapse;margin-top:8pt}#pfprint th,#pfprint td{border:1px solid #000;padding:6pt 8pt;text-align:left;vertical-align:top}#pfprint th{background:#eee}#pfprint .ov{border-top:1.5px solid #000;font-style:italic}#pfprint .line{font-style:italic}#pfprint .pp-name{margin-top:14pt}}'
  ].join('\n');
  function injectCSS() { if (document.getElementById('proofcss')) return; var s = document.createElement('style'); s.id = 'proofcss'; s.textContent = CSS; document.head.appendChild(s); }

  /* ================= UI ================= */
  var root = null, view = 'pick', cur = null, sel = null, armed = null, res = null, ignoreClick = false, drag = null, pendingFocus = null;
  function narrow() { return window.matchMedia ? window.matchMedia('(max-width:899px)').matches : window.innerWidth < 900; }
  var stTimer = null;
  function status(t) {
    var s = root && root.querySelector('#pfstat'); if (!s) return; s.innerHTML = t || '';
    clearTimeout(stTimer);
    if (t) stTimer = setTimeout(function () { if (!sel && !armed && !drag) { var s2 = root.querySelector('#pfstat'); if (s2) s2.innerHTML = ''; } }, 7000);
  }
  function rowsNow() { return view === 'own' ? st.own.rows : work(cur).rows; }
  function stmtHTML(id) { if (!cur) return ''; var m = stepMap(cur)[id] || extraMap(cur)[id]; return m ? m.s : ''; }

  function bankHTML() {
    var h = '<aside class="pf-bank" id="pfbank" aria-label="Reasons Bank"><button class="pf-bhead" type="button" data-act="drawer" aria-expanded="false" aria-controls="pfbbody"><span>📚 Reasons Bank</span><small id="pfbh2">Tap to open</small></button>' +
      '<div class="pf-bbody" id="pfbbody"><h3 class="pf-bh3">📚 Reasons Bank</h3><label class="label" for="pfq">Find a reason</label><input id="pfq" class="search" type="search" placeholder="Type to filter, for example: vertical" autocomplete="off">';
    GROUPS.forEach(function (g) {
      h += '<section class="pf-g" data-g="' + g[0] + '"><h4>' + g[1] + '</h4>';
      REASONS.forEach(function (r) {
        if (r.g !== g[0]) return;
        h += '<div class="pf-card" data-find="' + esc((r.n + ' ' + strip(r.s)).toLowerCase()) + '"><button class="pf-tile pf-rt" type="button" data-k="r" data-id="' + r.id + '" data-key="rt-' + r.id + '" aria-pressed="false"><span class="pf-grip" aria-hidden="true">⠿</span><span class="pf-tx">' + esc(r.n) + '</span></button>' +
          '<button class="pf-info" type="button" data-info="' + r.id + '" aria-expanded="false" aria-controls="says-' + r.id + '" aria-label="What it says: ' + esc(r.n) + '">ⓘ</button><div class="pf-says" id="says-' + r.id + '" hidden></div></div>';
      });
      h += '</section>';
    });
    return h + '<p class="pf-none" id="pfnone" hidden>No reasons match. Try fewer letters.</p></div></aside>';
  }
  function optsHTML() {
    var o = st.opt;
    function rb(v, t) { return '<label><input type="radio" name="pfmode" value="' + v + '"' + (o.mode === v ? ' checked' : '') + '> ' + t + '</label>'; }
    function cb(k, t) { return '<label><input type="checkbox" data-opt="' + k + '"' + (o[k] ? ' checked' : '') + '> ' + t + '</label>'; }
    return '<details class="showp pf-opts"><summary>⚙️ Show and options</summary><div class="label" style="margin-top:8px">What to fill in</div><div class="chk" role="radiogroup" aria-label="What to fill in">' +
      rb('all', 'Build it all') + rb('reasons', 'Fill in the reasons only') + rb('statements', 'Fill in the statements only') + '</div>' +
      '<div class="label">Show</div><div class="chk">' + cb('hints', 'Hints') + cb('marks', 'Figure marks') + cb('big', 'Bigger text') + cb('extra', '2 extra blank rows (you decide how many steps)') + '</div></details>';
  }

  function mount() {
    stopTalk(); sel = null; armed = null; res = null;
    root.className = 'pf' + (st.opt.big ? ' pf-big' : '');
    if (view === 'proof' && cur) proofView(); else if (view === 'own') ownView(); else pickView();
  }

  function pickView() {
    view = 'pick'; cur = null;
    var list = openList(), done = list.filter(function (p) { return st.done[p.id]; }).length;
    var units = []; list.forEach(function (p) { if (units.indexOf(p.u) < 0) units.push(p.u); });
    if (st.uf && units.indexOf(st.uf) < 0) st.uf = 0;
    var h = '<p class="pf-status" id="pfstat" aria-live="polite"></p><div class="pf-bar"><span class="pf-where">You finished ' + done + ' of ' + list.length + ' proofs.</span>';
    if (st.last && PMAP[st.last] && started(st.last) && !st.done[st.last]) h += '<button class="k-btn k-primary" type="button" data-open="' + st.last + '">Continue: ' + esc(PMAP[st.last].title) + '</button>';
    h += '<button class="k-btn k-secondary" type="button" data-act="own">✏️ Write Your Own Proof</button></div>';
    h += '<div class="label">Show proofs from</div><div class="pf-chips" role="group" aria-label="Show proofs from">' + [0].concat(units).map(function (u) { return '<button class="k-btn k-secondary" type="button" data-uf="' + u + '" aria-pressed="' + (st.uf === u) + '">' + (u ? 'Unit ' + u : 'All units') + '</button>'; }).join('') + '</div>';
    units.forEach(function (u) {
      if (st.uf && st.uf !== u) return;
      h += '<h3 class="pf-uh" style="color:var(--u' + u + ')">Unit ' + u + ': ' + UNAME[u] + '</h3><div class="pf-plist">';
      list.forEach(function (p) {
        if (p.u !== u) return;
        var s = st.done[p.id] ? '<span class="k-status k-done">✓ Done</span>' : started(p.id) ? '<span class="k-status k-going">◐ Started</span>' : '<span class="k-status k-new">○ Not started</span>';
        h += '<button class="pf-pitem" type="button" style="--uc:var(--u' + u + ')" data-open="' + p.id + '">' + s + '<b>' + esc(p.title) + '</b><small>Lesson ' + p.lesson + ' · ' + p.steps.length + ' steps</small></button>';
      });
      h += '</div>';
    });
    root.innerHTML = h;
  }

  function figHTML(p) {
    var f = {}, k; for (k in p.fig) f[k] = p.fig[k];
    if (!st.opt.marks) {
      delete f.tick; delete f.par; delete f.rt;
      if (f.ang) f.ang = f.ang.filter(function (a) { return a[1] !== ''; }).map(function (a) { return [a[0], a[1], 1, undefined, a[4]]; });
      f.alt = f.alt + ' (Marks are hidden.)';
    }
    try { return GEO.fig(f); } catch (e) { return ''; }
  }

  function proofView() {
    var p = cur, list = openList(), idx = list.indexOf(p);
    st.last = p.id; save();
    var h = '<div class="pf-bar"><button class="k-btn k-tertiary" type="button" data-act="pick">← All Proofs</button><span class="pf-where">Unit ' + p.u + ' · Lesson ' + p.lesson + ' · Proof ' + (idx + 1) + ' of ' + list.length + (st.done[p.id] ? ' · ✓ Done' : '') + '</span>' +
      '<button class="k-spk" type="button" data-act="say" aria-label="Read the proof aloud">🔊 <span>Read Aloud</span></button><button class="k-btn k-secondary" type="button" data-act="print">🖨️ Print / Save as PDF</button></div>' + optsHTML() +
      '<div class="pf-grid"><div class="pf-main"><p class="pf-status" id="pfstat" aria-live="polite"></p><h3>' + esc(p.title) + '</h3>' +
      '<div class="pf-top"><div class="pf-gp"><p><span class="pf-lab">Given</span> ' + p.given + '</p><p><span class="pf-lab">Prove</span> ' + p.prove + '</p>' +
      '<p class="pf-how">' + howText() + '</p></div><div class="pf-fig" id="pffig">' + figHTML(p) + '</div></div><div id="pfwork"></div></div>' + bankHTML() + '</div>';
    root.innerHTML = h;
    renderWork();
  }
  function howText() {
    var m = st.opt.mode;
    var what = m === 'reasons' ? 'The statements are filled in. Add a reason to each row' : m === 'statements' ? 'The reasons are filled in. Put each statement in the row whose reason proves it' : 'Put the statements in order, and give each one a reason';
    return what + '. Drag a tile into a box, or tap a tile and then tap a box. Drag a tile out of the table (or tap ×) to take it back.';
  }

  function slotHTML(k, i, row) {
    var v = row[k], lock = k === 's' ? row.ls : row.lr, isArm = armed && armed.k === k && armed.row === i, isSel = sel && sel.from === i && sel.k === k;
    var label = (k === 's' ? 'Statement' : 'Reason') + ' for row ' + (i + 1) + ': ';
    var inner = v ? (k === 's' ? stmtHTML(v) : esc(RMAP[v].n)) : (k === 's' ? 'Statement' : 'Reason');
    var aria = label + (v ? strip(k === 's' ? stmtHTML(v) : RMAP[v].n) + (lock ? ' (filled in for you)' : '. Press to pick it up and move it.') : 'empty. Press to choose it, then pick a ' + (k === 's' ? 'statement' : 'reason') + '.');
    var cls = 'pf-slot' + (v ? ' filled' : '') + (lock ? ' lock' : '') + (isArm ? ' armed' : '') + (isSel ? ' pf-sel' : '');
    var h = '<div class="pf-cell"><span class="pf-cl" aria-hidden="true">' + (k === 's' ? 'Statement' : 'Reason') + '</span><button class="' + cls + '" type="button" data-slot="' + k + '" data-row="' + i + '" data-key="' + k + i + '" aria-label="' + esc(aria) + '"' + (lock ? ' aria-disabled="true"' : '') + '>' + (v && !lock ? '<span class="pf-grip" aria-hidden="true">⠿</span>' : '') + '<span class="pf-tx">' + inner + '</span></button>';
    if (v && !lock) h += '<button class="pf-x" type="button" data-x="' + k + '" data-row="' + i + '" data-key="x' + k + i + '" aria-label="Remove the ' + (k === 's' ? 'statement' : 'reason') + ' from row ' + (i + 1) + '">×</button>';
    return h + '</div>';
  }

  function renderWork() {
    var box = root.querySelector('#pfwork'); if (!box) return;
    var p = cur, w = work(p), mode = st.opt.mode, placed = {}, h = '';
    w.rows.forEach(function (r) { if (r.s) placed[r.s] = 1; });
    if (mode !== 'reasons') {
      var left = w.order.filter(function (id) { return !placed[id] && (stepMap(p)[id] || extraMap(p)[id]); });
      h += '<div class="pf-sbank"><div class="label">Statements to use' + (mode === 'all' ? ' (watch out: ' + (p.extra || []).length + ' of them do not belong)' : '') + '</div><div class="pf-tiles">' +
        (left.length ? left.map(function (id) { return '<button class="pf-tile pf-st' + (sel && sel.from == null && sel.k === 's' && sel.id === id ? ' pf-sel' : '') + '" type="button" data-k="s" data-id="' + id + '" data-key="st-' + id + '" aria-pressed="' + (sel && sel.from == null && sel.id === id ? 'true' : 'false') + '"><span class="pf-grip" aria-hidden="true">⠿</span><span class="pf-tx">' + stmtHTML(id) + '</span></button>'; }).join('') : '<span class="pf-none">Every statement is in the table.</span>') + '</div></div>';
    }
    h += '<div class="pf-rows" role="list" aria-label="Two-column proof"><div class="pf-rh" aria-hidden="true"><span>#</span><span>Statements</span><span>Reasons</span><span></span></div>';
    w.rows.forEach(function (r, i) {
      var o = res && res.rows[i];
      h += '<div class="pf-row' + (o ? (o.ok ? ' ok' : ' no') : '') + '" role="listitem"><span class="pf-num">' + (i + 1) + '</span>' + slotHTML('s', i, r) + slotHTML('r', i, r) +
        '<span class="pf-mk">' + (o ? (o.ok ? '✓<span class="k-sr" style="position:absolute;left:-9999px"> correct</span>' : '✗<span style="position:absolute;left:-9999px"> needs another look</span>') : '') + '</span>';
      if (o && !o.ok) h += '<div class="pf-msg">' + o.msg + (st.opt.hints && o.hint ? '<span class="pf-h">💡 Hint: ' + o.hint + '</span>' : '') + '</div>';
      else if (o && o.ok && o.note) h += '<div class="pf-msg ok">' + o.note + '</div>';
      h += '</div>';
    });
    h += '</div><div class="pf-acts"><button class="k-btn k-primary" type="button" data-act="check" data-key="check">Check My Proof</button>' + (st.opt.hints ? '<button class="k-btn k-secondary" type="button" data-act="hint" data-key="hint">💡 Hint</button>' : '') + '<button class="k-btn k-tertiary" type="button" data-act="reset" data-key="reset">Start Over</button></div><div id="pffb" aria-live="polite">' + (res ? summaryHTML() : '') + '</div>';
    var fk = pendingFocus || (document.activeElement && root.contains(document.activeElement) && document.activeElement.getAttribute('data-key'));
    box.innerHTML = h; pendingFocus = null;
    if (fk) { var f = root.querySelector('[data-key="' + fk + '"]'); if (f) f.focus({ preventScroll: true }); }
  }

  function summaryHTML() {
    var p = cur;
    if (res.hint) return '<div class="hint">💡 ' + res.hint + '</div>';
    if (res.allOk) {
      var nx = nextProof();
      return '<div class="k-fb k-ok"><p class="k-head">✓ Proof complete!</p><p class="k-line">Every statement has a reason that fits, in an order that works.</p>' +
        '<div class="row" style="margin-top:8px">' + (nx ? '<button class="k-btn k-primary" type="button" data-act="next" data-key="next">Next Proof: ' + esc(nx.title) + ' →</button>' : '') +
        (st.opt.mode !== 'all' ? '<button class="k-btn k-secondary" type="button" data-act="buildall">Try It Again: Build It All</button>' : '') +
        '<button class="k-btn k-tertiary" type="button" data-act="pick">All Proofs</button></div></div>';
    }
    var bad = res.rows.filter(function (o) { return o && !o.ok; }).length, filled = res.rows.filter(function (o) { return o; }).length;
    if (!filled) return '<div class="k-fb k-no"><p class="k-head">Nothing to check yet.</p><p class="k-line">Start with row 1. ' + (st.opt.mode === 'reasons' ? 'Pick a reason for the first statement.' : 'Most proofs start with a Given statement.') + '</p></div>';
    var h = '<div class="k-fb k-no"><p class="k-head">' + (bad ? 'Almost there. ' + bad + (bad === 1 ? ' row needs' : ' rows need') + ' another look.' : 'So far, so good!') + '</p>';
    if (bad) h += '<p class="k-line">Read the note under each ✗ row, fix it, and check again.</p>';
    if (res.missing.length) {
      var s = stepMap(p)[res.missing[0]];
      h += '<p class="k-line">Your proof is missing ' + res.missing.length + (res.missing.length === 1 ? ' statement' : ' statements') + '.' + (st.opt.hints ? ' 💡 Hint: ' + hintFor(s) : '') + '</p>';
    }
    return h + '</div>';
  }

  function nextProof() {
    var list = openList(), i = list.indexOf(cur), k;
    for (k = 1; k <= list.length; k++) { var q = list[(i + k) % list.length]; if (!st.done[q.id] && q !== cur) return q; }
    return list[(i + 1) % list.length] !== cur ? list[(i + 1) % list.length] : null;
  }

  function doCheck() {
    var w = work(cur); res = check(cur, w.rows, st.opt.mode);
    if (res.allOk) { st.done[cur.id] = st.done[cur.id] || st.opt.mode; save(); status('✓ Proof complete! Nice work.'); pendingFocus = 'next'; }
    else status('Checked. Look for the ✗ rows.');
    renderWork();
    var fb = root.querySelector('#pffb'); if (fb && fb.scrollIntoView && !res.allOk) { var bad = root.querySelector('.pf-row.no'); (bad || fb).scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    else if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function doHint() {
    var w = work(cur), r = check(cur, w.rows, st.opt.mode), msg = '', i;
    for (i = 0; i < r.rows.length; i++) {
      var o = r.rows[i], row = w.rows[i];
      if (o && !o.ok) { msg = 'Row ' + (i + 1) + ': ' + (o.hint || o.msg); break; }
      if (!o && i < cur.steps.length && st.opt.mode !== 'all') { var s = stepMap(cur)[row.s] || cur.steps[i]; msg = 'Row ' + (i + 1) + ': ' + hintFor(s); break; }
    }
    if (!msg && r.missing.length) {
      var anyFilled = r.rows.some(function (x) { return x; });
      msg = anyFilled ? 'Next step: ' + hintFor(stepMap(cur)[r.missing[0]]) : 'Start with what you are told. Row 1 is usually a Given statement.';
    }
    if (!msg) msg = 'Everything looks good so far. Press Check My Proof.';
    res = { rows: res ? res.rows : [], missing: [], allOk: false, hint: msg };
    renderWork(); status('💡 ' + msg);
  }

  /* ---------- placing ---------- */
  function place(k, id, row, from) {
    var rows = rowsNow(), r = rows[row]; if (!r) return;
    if ((k === 's' && r.ls) || (k === 'r' && r.lr)) { status('That box is filled in for you in this mode.'); return; }
    if (from != null && from !== row) { var old = r[k]; r[k] = id; rows[from][k] = old || null; }
    else r[k] = id;
    if (k === 's') rows.forEach(function (x, j) { if (j !== row && j !== from && x.s === id && !x.ls) x.s = null; });
    sel = null; armed = null; afterChange(row, from);
    pendingFocus = k + row;
    status('Placed in row ' + (row + 1) + '.');
    redraw();
  }
  function removeAt(k, row) { var rows = rowsNow(); if (!rows[row]) return; rows[row][k] = null; sel = null; armed = null; afterChange(row); pendingFocus = k + row; status('Taken out of row ' + (row + 1) + '.'); redraw(); }
  function afterChange(a, b) { if (res && res.rows) { res.rows[a] = null; if (b != null) res.rows[b] = null; res.hint = ''; res.allOk = false; if (!res.rows.some(function (x) { return x; })) res = null; } save(); }
  function redraw() { if (view === 'own') renderOwnRows(); else renderWork(); markSel(); }
  function markSel() {
    [].forEach.call(root.querySelectorAll('.pf-bank .pf-tile'), function (t) { var on = !!(sel && sel.from == null && sel.k === 'r' && sel.id === t.getAttribute('data-id')); t.classList.toggle('pf-sel', on); t.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function setDrawer(open) { var b = root.querySelector('#pfbank'); if (!b) return; b.classList.toggle('open', open); var hd = b.querySelector('.pf-bhead'); if (hd) hd.setAttribute('aria-expanded', open ? 'true' : 'false'); var s = root.querySelector('#pfbh2'); if (s) s.textContent = open ? 'Tap to close' : 'Tap to open'; }
  function nameOf(k, id) { return k === 's' ? '“' + strip(stmtHTML(id)) + '”' : RMAP[id].n; }

  function onClick(e) {
    if (ignoreClick) { e.preventDefault(); return; }
    var t = e.target.closest('[data-act],[data-open],[data-k],[data-slot],[data-info],[data-x],[data-uf],[data-orx]'); if (!t || !root.contains(t)) return;
    var a = t.getAttribute('data-act');
    if (t.hasAttribute('data-open')) { cur = PMAP[t.getAttribute('data-open')]; view = 'proof'; mount(); window.scrollTo(0, root.getBoundingClientRect().top + window.pageYOffset - 8); return; }
    if (t.hasAttribute('data-uf')) { st.uf = +t.getAttribute('data-uf'); save(); pickView(); var f = root.querySelector('[data-uf="' + st.uf + '"]'); if (f) f.focus(); return; }
    if (t.hasAttribute('data-info')) {
      var id = t.getAttribute('data-info'), box = root.querySelector('#says-' + id), open = box.hidden;
      if (open && !box.innerHTML) box.innerHTML = '<p>' + RMAP[id].s + '</p><p><b>Use it when you have:</b> ' + RMAP[id].need + '.</p>' + (RF[id] ? safeFig(RF[id]) : '');
      box.hidden = !open; t.setAttribute('aria-expanded', open ? 'true' : 'false'); return;
    }
    if (t.hasAttribute('data-x')) { removeAt(t.getAttribute('data-x'), +t.getAttribute('data-row')); return; }
    if (t.hasAttribute('data-orx')) { var ri = +t.getAttribute('data-orx'); st.own.rows.splice(ri, 1); if (!st.own.rows.length) st.own.rows.push({ s: '', r: null }); save(); renderOwnRows(); status('Row taken out.'); return; }
    if (t.hasAttribute('data-k')) {
      var k = t.getAttribute('data-k'), tid = t.getAttribute('data-id');
      if (armed && armed.k === k) { var row = armed.row; place(k, tid, row, null); if (k === 'r' && narrow()) setDrawer(false); return; }
      if (sel && sel.from == null && sel.id === tid) { sel = null; status(''); }
      else { sel = { k: k, id: tid, from: null }; armed = null; status('Picked up ' + esc(nameOf(k, tid)) + '. Now tap a ' + (k === 's' ? 'Statement' : 'Reason') + ' box in the table. (Escape cancels.)'); if (k === 'r' && narrow()) setDrawer(false); }
      if (k === 's') renderWork(); markSel(); clearArmed(); return;
    }
    if (t.hasAttribute('data-slot')) {
      var sk = t.getAttribute('data-slot'), si = +t.getAttribute('data-row'), rows = rowsNow(), rr = rows[si];
      if ((sk === 's' && rr.ls) || (sk === 'r' && rr.lr)) { status('That box is filled in for you. Work on the ' + (sk === 's' ? 'Reasons' : 'Statements') + ' column.'); return; }
      if (sel && sel.k === sk) { place(sk, sel.id, si, sel.from); return; }
      if (sel && sel.k !== sk) { status('That is a ' + (sel.k === 's' ? 'statement' : 'reason') + '. Put it in the ' + (sel.k === 's' ? 'Statements' : 'Reasons') + ' column.'); return; }
      if (rr[sk]) { sel = { k: sk, id: rr[sk], from: si }; armed = null; status('Picked up ' + esc(nameOf(sk, rr[sk])) + ' from row ' + (si + 1) + '. Tap another box to move it, or tap × to take it out.'); redraw(); return; }
      armed = { k: sk, row: si }; sel = null;
      status('Row ' + (si + 1) + ' is ready. Now tap a ' + (sk === 's' ? 'statement tile' : 'reason in the Reasons Bank') + '.');
      redraw();
      if (sk === 'r' && narrow()) { setDrawer(true); var q = root.querySelector('.pf-bank .pf-tile'); if (q) q.focus({ preventScroll: true }); }
      return;
    }
    if (a === 'pick') { view = 'pick'; mount(); return; }
    if (a === 'own') { view = 'own'; mount(); return; }
    if (a === 'drawer') { setDrawer(!root.querySelector('#pfbank').classList.contains('open')); return; }
    if (a === 'check') { doCheck(); return; }
    if (a === 'hint') { doHint(); return; }
    if (a === 'reset') { st.work[cur.id] = freshWork(cur); res = null; sel = null; armed = null; save(); renderWork(); status('Started over with a fresh table.'); return; }
    if (a === 'next') { var nx = nextProof(); if (nx) { cur = nx; view = 'proof'; mount(); window.scrollTo(0, root.getBoundingClientRect().top + window.pageYOffset - 8); var b = root.querySelector('[data-act="pick"]'); if (b) b.focus({ preventScroll: true }); } return; }
    if (a === 'buildall') { st.opt.mode = 'all'; save(); mount(); return; }
    if (a === 'say') { say(readText(), t); return; }
    if (a === 'print') { doPrint(); return; }
    if (a === 'addrow') { st.own.rows.push({ s: '', r: null }); save(); renderOwnRows(); var ins = root.querySelectorAll('.pf-oin'); if (ins.length) ins[ins.length - 1].focus(); return; }
    if (a === 'ownclear') { st.own = blankOwn(); save(); ownView(); status('Cleared. Start a new proof.'); return; }
    if (a === 'copy') { copyOwn(); return; }
  }
  function clearArmed() { if (!armed) [].forEach.call(root.querySelectorAll('.pf-slot.armed'), function (s) { s.classList.remove('armed'); }); }
  function safeFig(f) { try { return GEO.fig(f); } catch (e) { return ''; } }

  function onChange(e) {
    var t = e.target;
    if (t.name === 'pfmode') { st.opt.mode = t.value; save(); res = null; mount(); var d = root.querySelector('.pf-opts'); if (d) d.open = true; var r = root.querySelector('input[name="pfmode"][value="' + t.value + '"]'); if (r) r.focus(); status('Mode changed. The table starts fresh.'); return; }
    var k = t.getAttribute('data-opt'); if (!k) return;
    st.opt[k] = t.checked; save();
    if (k === 'big') { root.classList.toggle('pf-big', t.checked); return; }
    if (k === 'marks') { var fg = root.querySelector('#pffig'); if (fg && cur) fg.innerHTML = figHTML(cur); return; }
    if (k === 'extra' && cur) { var w = st.work[cur.id]; if (w && w.mode === 'all') { if (t.checked) { w.rows.push({ s: null, r: null }, { s: null, r: null }); } else { while (w.rows.length > cur.steps.length && !w.rows[w.rows.length - 1].s && !w.rows[w.rows.length - 1].r) w.rows.pop(); } save(); } res = null; renderWork(); return; }
    if (k === 'hints' && view === 'proof') renderWork();
  }
  function onInput(e) {
    var t = e.target;
    if (t.id === 'pfq') {
      var q = t.value.trim().toLowerCase(), any = false;
      [].forEach.call(root.querySelectorAll('.pf-g'), function (g) {
        var vis = 0; [].forEach.call(g.querySelectorAll('.pf-card'), function (c) { var ok = !q || c.getAttribute('data-find').indexOf(q) >= 0; c.hidden = !ok; if (ok) vis++; });
        g.hidden = !vis; if (vis) any = true;
      });
      root.querySelector('#pfnone').hidden = any; return;
    }
    if (view === 'own') {
      if (t.id === 'pfog') st.own.g = t.value; else if (t.id === 'pfop') st.own.p = t.value; else if (t.hasAttribute('data-orow')) st.own.rows[+t.getAttribute('data-orow')].s = t.value;
      save();
    }
  }
  function onKey(e) {
    if (e.key === 'Escape') {
      if (sel || armed) { sel = null; armed = null; status('Canceled.'); redraw(); }
      else if (root.querySelector('#pfbank.open')) { setDrawer(false); var hd = root.querySelector('.pf-bhead'); if (hd) hd.focus(); }
    }
  }

  /* ---------- dragging (pointer events: mouse, pen, and touch on the ⠿ grip) ---------- */
  function onDown(e) {
    if (e.button > 0) return;
    var t = e.target.closest('.pf-tile, .pf-slot.filled'); if (!t || !root.contains(t) || t.classList.contains('lock')) return;
    if (e.pointerType === 'touch' && !e.target.closest('.pf-grip')) return;
    var k, id, from = null;
    if (t.hasAttribute('data-slot')) { k = t.getAttribute('data-slot'); from = +t.getAttribute('data-row'); id = rowsNow()[from][k]; }
    else { k = t.getAttribute('data-k'); id = t.getAttribute('data-id'); }
    if (!id) return;
    if (e.pointerType === 'touch') e.preventDefault();
    drag = { el: t, k: k, id: id, from: from, x: e.clientX, y: e.clientY, on: false, pid: e.pointerId, fromBank: !!t.closest('.pf-bank') };
    document.addEventListener('pointermove', onMove); document.addEventListener('pointerup', onUp); document.addEventListener('pointercancel', onCancel);
  }
  function slotAt(x, y) { var el = document.elementFromPoint(x, y); return el ? el.closest('.pf-slot') : null; }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    if (!drag.on) {
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 7) return;
      drag.on = true;
      var g = document.createElement('div'); g.className = 'pf-ghost'; var tx = drag.el.querySelector('.pf-tx'); g.innerHTML = tx ? tx.innerHTML : drag.el.innerHTML; document.body.appendChild(g); drag.g = g;
      document.body.classList.add('pf-dragging');
      [].forEach.call(root.querySelectorAll('.pf-slot[data-slot="' + drag.k + '"]:not(.lock)'), function (s) { s.classList.add('drop'); });
      if (drag.fromBank && narrow()) setDrawer(false);
      status('Dragging ' + esc(nameOf(drag.k, drag.id)) + '. Let go over a ' + (drag.k === 's' ? 'Statement' : 'Reason') + ' box.');
    }
    e.preventDefault();
    drag.g.style.left = (e.clientX + 12) + 'px'; drag.g.style.top = (e.clientY + 12) + 'px';
    var s = slotAt(e.clientX, e.clientY);
    if (drag.over && drag.over !== s) drag.over.classList.remove('over');
    if (s && s.getAttribute('data-slot') === drag.k && !s.classList.contains('lock')) { s.classList.add('over'); drag.over = s; } else drag.over = null;
    var H = window.innerHeight;
    if (e.clientY < 70) window.scrollBy(0, -14); else if (e.clientY > H - 70) window.scrollBy(0, 14);
  }
  function endDrag() {
    document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', onUp); document.removeEventListener('pointercancel', onCancel);
    if (drag && drag.g) drag.g.remove();
    document.body.classList.remove('pf-dragging');
    [].forEach.call(root.querySelectorAll('.pf-slot.drop, .pf-slot.over'), function (s) { s.classList.remove('drop'); s.classList.remove('over'); });
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    var d = drag; endDrag(); drag = null;
    if (!d.on) return;
    ignoreClick = true; setTimeout(function () { ignoreClick = false; }, 80);
    var s = slotAt(e.clientX, e.clientY);
    if (s && s.getAttribute('data-slot') === d.k && !s.classList.contains('lock')) { place(d.k, d.id, +s.getAttribute('data-row'), d.from); return; }
    if (s && s.getAttribute('data-slot') !== d.k) { status('That is a ' + (d.k === 's' ? 'statement' : 'reason') + '. Drop it in the ' + (d.k === 's' ? 'Statements' : 'Reasons') + ' column.'); return; }
    if (d.from != null) { removeAt(d.k, d.from); return; }
    status('');
  }
  function onCancel() { endDrag(); drag = null; }

  /* ---------- read aloud ---------- */
  function readText() {
    var rows = rowsNow(), parts = [];
    if (view === 'own') { parts.push('Your own proof.'); parts.push('Given: ' + (st.own.g || 'not filled in yet') + '.'); parts.push('Prove: ' + (st.own.p || 'not filled in yet') + '.'); }
    else { parts.push(plain(cur.title) + '.'); parts.push('Given: ' + plain(cur.given) + '.'); parts.push('Prove: ' + plain(cur.prove) + '.'); }
    rows.forEach(function (r, i) {
      var s = view === 'own' ? r.s : (r.s ? plain(stmtHTML(r.s)) : '');
      var rr = r.r ? RMAP[r.r].n : '';
      if (!s && !rr) { parts.push('Row ' + (i + 1) + ' is empty.'); return; }
      parts.push('Row ' + (i + 1) + '. ' + (s ? 'Statement: ' + s + '.' : 'No statement yet.') + ' ' + (rr ? 'Reason: ' + plain(rr) + '.' : 'No reason yet.'));
    });
    return parts.join(' ');
  }

  /* ---------- print ---------- */
  function printHTML() {
    var rows = rowsNow(), h, title, given, prove, fig = '';
    if (view === 'own') { title = 'My Proof'; given = esc(st.own.g || ''); prove = esc(st.own.p || ''); }
    else { title = esc(cur.title); given = cur.given; prove = cur.prove; fig = figHTML(cur); }
    h = '<h1>' + title + '</h1><p class="pp-sub">Geometry Practice · Proof Builder' + (view === 'own' ? '' : ' · Unit ' + cur.u + ', Lesson ' + cur.lesson) + '</p>' +
      '<p class="pp-gp"><b>Given:</b> ' + given + '</p><p class="pp-gp"><b>Prove:</b> ' + prove + '</p>' + (fig ? '<div class="pp-fig">' + fig + '</div>' : '') +
      '<table><tr><th style="width:50%">Statements</th><th>Reasons</th></tr>';
    rows.forEach(function (r, i) {
      var s = view === 'own' ? esc(r.s || '') : (r.s ? stmtHTML(r.s) : '');
      h += '<tr><td>' + (i + 1) + '. ' + s + '</td><td>' + (i + 1) + '. ' + (r.r ? esc(RMAP[r.r].n) : '') + '</td></tr>';
    });
    return h + '</table><p class="pp-name">Name: ______________________________ &nbsp; Date: ______________</p>';
  }
  function symWrap(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) if (/[∠≅∥⊥△]/.test(n.nodeValue) && !n.parentNode.closest('svg')) list.push(n);
    list.forEach(function (t) { var sp = document.createElement('span'); sp.innerHTML = esc(t.nodeValue).replace(/([∠≅∥⊥△])/g, '<span class="sym">$1</span>'); t.parentNode.replaceChild(sp, t); });
  }
  function doPrint() {
    var old = document.getElementById('pfprint'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'pfprint'; d.innerHTML = printHTML(); symWrap(d); document.body.appendChild(d);
    document.body.classList.add('pf-printing');
    function done() { document.body.classList.remove('pf-printing'); var x = document.getElementById('pfprint'); if (x) x.remove(); window.removeEventListener('afterprint', done); }
    window.addEventListener('afterprint', done);
    stopTalk();
    try { window.print(); } catch (e) {}
    setTimeout(function () { if (!window.matchMedia || !window.matchMedia('print').matches) done(); }, 1500);
  }

  /* ---------- write your own ---------- */
  function blankOwn() { var r = []; for (var i = 0; i < 5; i++) r.push({ s: '', r: null }); return { g: '', p: '', rows: r }; }
  function ownView() {
    view = 'own'; cur = null;
    if (!st.own || !st.own.rows) { st.own = blankOwn(); save(); }
    var h = '<div class="pf-bar"><button class="k-btn k-tertiary" type="button" data-act="pick">← All Proofs</button><span class="pf-where">Write Your Own Proof</span>' +
      '<button class="k-spk" type="button" data-act="say" aria-label="Read my proof aloud">🔊 <span>Read Aloud</span></button><button class="k-btn k-secondary" type="button" data-act="copy">📋 Copy</button><button class="k-btn k-secondary" type="button" data-act="print">🖨️ Print / Save as PDF</button></div>' +
      '<details class="showp pf-opts"><summary>⚙️ Show and options</summary><div class="chk" style="margin-top:8px"><label><input type="checkbox" data-opt="big"' + (st.opt.big ? ' checked' : '') + '> Bigger text</label></div></details>' +
      '<div class="pf-grid"><div class="pf-main pf-own"><p class="pf-status" id="pfstat" aria-live="polite"></p><h3>Write your own proof</h3><p class="lead" style="margin-bottom:12px">Type the Given, the Prove, and each statement. Drag or tap reasons from the Reasons Bank. This page does not check your proof, but you can print it or copy it for your teacher.</p>' +
      '<label class="pf-ol" for="pfog">Given<textarea id="pfog" rows="2" placeholder="Example: ∠1 and ∠2 are right angles">' + esc(st.own.g) + '</textarea></label>' +
      '<label class="pf-ol" for="pfop">Prove<textarea id="pfop" rows="1" placeholder="Example: ∠1 ≅ ∠2">' + esc(st.own.p) + '</textarea></label>' +
      '<p class="pf-how">Need a symbol? Copy one: ∠ ≅ ∥ ⊥ △ ° m∠ ½</p><div id="pfown"></div>' +
      '<div class="pf-acts"><button class="k-btn k-secondary" type="button" data-act="addrow">+ Add a Row</button><button class="k-btn k-tertiary" type="button" data-act="ownclear">Clear Everything</button></div></div>' + bankHTML() + '</div>';
    root.innerHTML = h; renderOwnRows();
  }
  function renderOwnRows() {
    var box = root.querySelector('#pfown'); if (!box) return;
    var fk = pendingFocus || (document.activeElement && root.contains(document.activeElement) && document.activeElement.getAttribute('data-key'));
    var h = '<div class="pf-rows" role="list" aria-label="My two-column proof"><div class="pf-rh" aria-hidden="true"><span>#</span><span>Statements</span><span>Reasons</span><span></span></div>';
    st.own.rows.forEach(function (r, i) {
      h += '<div class="pf-row" role="listitem"><span class="pf-num">' + (i + 1) + '</span><div class="pf-cell"><span class="pf-cl" aria-hidden="true">Statement</span><input class="pf-oin" type="text" data-orow="' + i + '" data-key="oi' + i + '" value="' + esc(r.s || '') + '" aria-label="Statement ' + (i + 1) + '" placeholder="Type statement ' + (i + 1) + '"></div>' + slotHTML('r', i, r) +
        '<button class="pf-x" type="button" data-orx="' + i + '" aria-label="Take out row ' + (i + 1) + '" title="Take out this row">🗑</button></div>';
    });
    box.innerHTML = h + '</div>'; pendingFocus = null;
    if (fk) { var f = root.querySelector('[data-key="' + fk + '"]'); if (f) f.focus({ preventScroll: true }); }
  }
  function copyOwn() {
    var t = 'Given: ' + (st.own.g || '') + '\nProve: ' + (st.own.p || '') + '\n\nStatements | Reasons\n';
    st.own.rows.forEach(function (r, i) { if (r.s || r.r) t += (i + 1) + '. ' + (r.s || '') + ' | ' + (r.r ? RMAP[r.r].n : '') + '\n'; });
    function ok() { status('📋 Copied! Paste it into a document or a Canvas reply.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fallback); else fallback();
    function fallback() { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { status('Copy did not work. Select the text and copy it yourself.'); } a.remove(); }
  }

  /* ================= REGISTER ================= */
  GEO.labs.proof = {
    u: 2, lesson: '2.5', name: 'Proof Builder', noNext: true,
    blurb: 'Build two-column proofs. Drag statements and reasons into the table, then check your work. Every definition, postulate, and theorem is in the Reasons Bank.',
    render: function (el) {
      injectCSS(); load();
      var host = document.createElement('div'); el.innerHTML = ''; el.appendChild(host); root = host;
      root.addEventListener('click', onClick); root.addEventListener('change', onChange); root.addEventListener('input', onInput); root.addEventListener('keydown', onKey); root.addEventListener('pointerdown', onDown);
      view = 'pick'; cur = null; mount();
    }
  };
  /* for the data checker (dev only) */
  GEO.proofData = { REASONS: REASONS, RMAP: RMAP, GROUPS: GROUPS, PROOFS: PROOFS, check: check, why: why, RF: RF };
})();
