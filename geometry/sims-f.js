/* asl.cool/geometry — simulators, part F (2026-12-11), built on sim.js:
   Isosceles Triangle Lab (5.4), Bisector Theorems (6.1), Midsegment Lab (6.4), and Hinge Theorem (6.6).
   Plain ES5, no backticks, no slash-star inside strings. */
(function () {
  var GEO = window.GEO, M = GEO.m;
  GEO.labs = GEO.labs || {};
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function sind(d) { return Math.sin(d * Math.PI / 180); }
  function cosd(d) { return Math.cos(d * Math.PI / 180); }
  function acosd(x) { return Math.acos(cl(x, -1, 1)) * 180 / Math.PI; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function cross(a, b) { return a[0] * b[1] - a[1] * b[0]; }
  function cen3(T) { return [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3]; }
  /* a point label pushed away from the point away */
  function lab(S, p, s, away, col) { if (!S.opts.labels) return; var d = M.unit(M.sub(p, away)); if (!d[0] && !d[1]) d = [0, 1]; S.text(M.add(p, M.mul(d, 22 / S.sc())), s, col || 'ink'); }
  /* the (x, y) of a point, written under it */
  function coordLab(S, p, away) { if (!S.opts.coords) return; var d = away ? M.unit(M.sub(p, away)) : [0, -1]; if (!d[0] && !d[1]) d = [0, -1]; S.text(M.add(p, M.mul(d, 44 / S.sc())), '(' + S.fmt(p[0]) + ', ' + S.fmt(p[1]) + ')', 'mute', { size: 13, bold: false }); }
  /* a length label beside segment ab, on the side away from the point away, a little farther out than S.seglen (to clear tick marks) */
  function slab(S, a, b, s, col, away) {
    if (!S.opts.meas) return; var m = M.mid(a, b), d = M.unit(M.sub(b, a)), nn = [-d[1], d[0]];
    if (((m[0] - away[0]) * nn[0] + (m[1] - away[1]) * nn[1]) < 0) nn = M.mul(nn, -1);
    S.text(M.add(m, M.mul(nn, 30 / S.sc())), s, col, { size: 15 });
  }
  /* <, =, or > (hidden as ? when Hide the numbers is on) */
  function sym(S, x, y, tol) { if (S.hidden()) return '?'; return Math.abs(x - y) < tol ? '=' : (x < y ? '<' : '>'); }
  function chip(a, label, on) { return '<button class="k-btn ' + (on ? 'k-primary' : 'k-tertiary') + '" type="button" data-a="' + a + '" aria-pressed="' + !!on + '">' + label + '</button>'; }
  function inV(p, V, m) { return p[0] > V[0] + m && p[0] < V[1] - m && p[1] > V[2] + m && p[1] < V[3] - m; }

  /* =====================================================================
     1. Isosceles Triangle Lab (Unit 5, lesson 5.4)
     The base BC is fixed: B(−3, 0) and C(3, 0). The y-axis is its perpendicular bisector.
     Three modes: A slides on the perpendicular bisector (line), A goes anywhere (free),
     or you set the two base angles and A is where the sides meet (conv, the converse).
     ===================================================================== */
  var IB = [-3, 0], IC = [3, 0], IH = 3, IR = 2.6, IV = [-5, 5, -1.1, 9.6];
  function isoApex(v) { return [0, IH / Math.tan(v * Math.PI / 360)]; }
  function isoVOf(h, snap) { var v = 2 * M.deg(Math.atan(IH / Math.max(h, 0.2))); v = snap ? Math.round(v) : Math.round(v * 10) / 10; return cl(v, 38, 150); }
  function baseB(U) { return M.deg(Math.atan2(Math.max(U[1] - IB[1], 0.001), U[0] - IB[0])); }
  function baseC(W) { return 180 - M.deg(Math.atan2(Math.max(W[1] - IC[1], 0.001), W[0] - IC[0])); }
  function bAng(a, snap) { a = snap ? Math.round(a) : Math.round(a * 10) / 10; return cl(a, 20, 70); }
  function setIso(S, m) {
    var st = S.state, P = S.P; st.mode = m;
    if (m === 'line') P.A = isoApex(Math.round(cl(M.ang(IB, P.A, IC), 38, 150)));
    if (m === 'conv') { P.U = M.polar(IB, IR, Math.round(cl(M.ang(P.A, IB, IC), 20, 70))); P.W = M.polar(IC, IR, 180 - Math.round(cl(M.ang(P.A, IC, IB), 20, 70))); }
    if (m === 'free') { P.A = [cl(Math.round(P.A[0]), -4, 4), cl(Math.round(P.A[1]), 1, 8)]; }
  }
  function isoMove(S, n, q, snap) {
    var m = S.state.mode;
    if (n === 'A' && m === 'line') return isoApex(isoVOf(q[1], snap));
    if (n === 'A') {
      var x = cl(q[0], -4.4, 4.4), y = cl(q[1], 0.6, 8.4);
      if (snap) { x = Math.round(x); y = cl(Math.round(y), 1, 8); } else if (Math.abs(x) < 0.08) x = 0;
      return [x, y];
    }
    if (n === 'U') return M.polar(IB, IR, bAng(baseB(q), snap));
    if (n === 'W') return M.polar(IC, IR, 180 - bAng(baseC(q), snap));
    return null;
  }
  /* sides and angles; pair = which two sides are equal */
  function isoMeas(A) {
    var ab = M.d(A, IB), ac = M.d(A, IC), bc = M.d(IB, IC), t = 0.005;
    var K = { ab: ab, ac: ac, bc: bc, aA: M.ang(IB, A, IC), aB: M.ang(A, IB, IC), aC: M.ang(A, IC, IB) };
    K.equi = Math.abs(ab - ac) < t && Math.abs(ab - bc) < t;
    K.pair = K.equi ? 'all' : (Math.abs(ab - ac) < t ? 'legs' : (Math.abs(ab - bc) < t ? 'ABBC' : (Math.abs(ac - bc) < t ? 'ACBC' : '')));
    return K;
  }
  GEO.labs.isosceles = GEO.sim.make({
    id: 'isosceles', u: 5, lesson: '5.4', name: 'Isosceles Triangle Lab',
    blurb: 'Slide the top corner along the perpendicular bisector of the base and the legs stay equal, so the base angles match. Then drag freely, set the base angles yourself to see the converse, and make an equilateral triangle.',
    view: IV, round: 1,
    show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'bis', label: 'Perpendicular bisector', on: true, tip: 'The dashed line through the midpoint of BC at a right angle' },
      { k: 'fold', label: 'Fold over the line', on: false, tip: 'A dashed mirror image of the triangle, flipped over the perpendicular bisector' }],
    points: { A: [0, 6], U: M.polar(IB, IR, 50), W: M.polar(IC, IR, 130) },
    init: function (S) { setIso(S, S.state.mode || 'line'); },
    handles: function (S) { return S.state.mode === 'conv' ? ['U', 'W'] : ['A']; },
    handleName: function (n) { return n === 'A' ? 'Top corner A' : (n === 'U' ? 'Handle for angle B' : 'Handle for angle C'); },
    move: isoMove,
    keyMove: function (S, n, d, shift) {
      var m = S.state.mode, st = (S.opts.snap ? 1 : 0.1) * (shift ? 5 : 1);
      if (n === 'A' && m === 'line') {
        /* Up and Left: taller (smaller vertex angle). Down and Right: shorter (bigger vertex angle). */
        var v = M.ang(IB, S.P.A, IC) + ((d[1] > 0 || d[0] < 0) ? -st : st);
        return isoApex(cl(Math.round(v * 10) / 10, 38, 150));
      }
      if (n === 'A') return isoMove(S, n, M.add(S.P.A, d), S.opts.snap);
      var up = (d[1] > 0 || d[0] > 0) ? 1 : -1;
      if (n === 'U') return M.polar(IB, IR, cl(Math.round((baseB(S.P.U) + up * st) * 10) / 10, 20, 70));
      return M.polar(IC, IR, 180 - cl(Math.round((baseC(S.P.W) + up * st) * 10) / 10, 20, 70));
    },
    action: function (S, a) {
      if (a === 'iline') { setIso(S, 'line'); return true; }
      if (a === 'ifree') { setIso(S, 'free'); return true; }
      if (a === 'iconv') { setIso(S, 'conv'); return true; }
      if (a === 'iequi') { S.state.mode = 'line'; S.P.A = isoApex(60); return true; }
      return false;
    },
    draw: function (S) {
      var st = S.state, m = st.mode || 'line', P = S.P, o = S.opts;
      if (m === 'conv') P.A = M.meet(IB, P.U, IC, P.W) || [0, 3];
      var A = P.A, B = IB, C = IC, K = isoMeas(A), T = [A, B, C], g = cen3(T), Mi = [0, 0];
      st.K = K;
      /* the perpendicular bisector of BC (the y-axis) */
      if (o.bis) {
        S.line(Mi, [0, 1], 'e', { dash: '8 6', w: 2 });
        S.arc(C, Mi, [0, 1], 'e', false, { r: 14 });
        S.ticks(B, Mi, 2, 'e'); S.ticks(Mi, C, 2, 'e');
      }
      /* the mirror image over the line */
      if (o.fold) S.poly([[-A[0], A[1]], B, C], 'mute', { dash: '6 5', w: 2 });
      /* converse mode: the two sides you aim, drawn as rays */
      if (m === 'conv') { S.ray(B, P.U, 'mute', { dash: '3 7', w: 1.5 }); S.ray(C, P.W, 'mute', { dash: '3 7', w: 1.5 }); }
      var col = K.pair ? 'f' : 'a';
      S.poly(T, col, { fill: col, fop: 0.13 });
      S.seg(B, C, 'ink', { w: 4 });
      /* equal sides get tick marks; the angles across from equal sides get matching arcs */
      var oppAng = { ab: 'C', ac: 'B', bc: 'A' }, eqS = {}, angN = { A: 3, B: 1, C: 2 }, angC = { A: 'd', B: 'c', C: 'e' };
      if (K.pair === 'all') { eqS = { ab: 1, ac: 1, bc: 1 }; angN = { A: 1, B: 1, C: 1 }; angC = { A: 'b', B: 'b', C: 'b' }; }
      else if (K.pair) {
        eqS = K.pair === 'legs' ? { ab: 1, ac: 1 } : (K.pair === 'ABBC' ? { ab: 1, bc: 1 } : { ac: 1, bc: 1 });
        angN = { A: 2, B: 2, C: 2 }; angC = { A: 'd', B: 'd', C: 'd' };
        for (var k in eqS) { angN[oppAng[k]] = 1; angC[oppAng[k]] = 'b'; }
      }
      if (eqS.ab) S.ticks(A, B, 1, 'b'); if (eqS.ac) S.ticks(A, C, 1, 'b'); if (eqS.bc) S.ticks(B, C, 1, 'b');
      S.arc(B, A, C, angC.A, null, { r: 26, n: angN.A, lr: 22 + 6 * angN.A });
      S.arc(A, B, C, angC.B, null, { r: 28, n: angN.B, lr: 24 + 6 * angN.B });
      S.arc(A, C, B, angC.C, null, { r: 28, n: angN.C, lr: 24 + 6 * angN.C });
      /* side lengths */
      slab(S, A, B, S.num(S.len(K.ab)), eqS.ab ? 'b' : 'mute', g);
      slab(S, A, C, S.num(S.len(K.ac)), eqS.ac ? 'b' : 'mute', g);
      if (o.meas) S.text([-1.5, -0.62], S.num(S.len(K.bc)), eqS.bc ? 'b' : 'mute', { size: 15 });
      lab(S, A, 'A', g); lab(S, B, 'B', [B[0] + 1, 0.8]); lab(S, C, 'C', [C[0] - 1, 0.8]);
      if (o.bis && o.labels) S.text([0.32, -0.32], 'M', 'e', { size: 14 });
      coordLab(S, A, g); if (o.coords) { S.text([B[0] - 0.4, -0.62], '(' + S.fmt(B[0]) + ', 0)', 'mute', { size: 13, bold: false, anchor: 'end' }); S.text([C[0] + 0.4, -0.62], '(' + S.fmt(C[0]) + ', 0)', 'mute', { size: 13, bold: false, anchor: 'start' }); }
      var word = K.pair === 'all' ? 'equilateral. All three sides and all three angles are equal' : K.pair === 'legs' ? 'isosceles with legs AB and AC equal, so base angles B and C are equal' : K.pair === 'ABBC' ? 'isosceles with AB equal to BC, so angles C and A are equal' : K.pair === 'ACBC' ? 'isosceles with AC equal to BC, so angles B and A are equal' : 'not isosceles. No two sides are equal and no two angles are equal';
      var nums = S.hidden() ? '' : ' Angle A is ' + S.deg(K.aA) + ', angle B is ' + S.deg(K.aB) + ', and angle C is ' + S.deg(K.aC) + '.';
      return { alt: 'Triangle ABC with base BC on the bottom and A on top. It is ' + word + '.' + nums, say: 'The triangle is ' + word + '.' + nums };
    },
    side: function (S) {
      var st = S.state, m = st.mode || 'line', K = st.K, h = '', A = S.P.A;
      h += '<div class="chips" role="group" aria-label="Pick a mode">' + chip('iline', 'A Stays on the Line', m === 'line') + chip('ifree', 'Drag A Anywhere', m === 'free') + chip('iconv', 'Set the Base Angles (Converse)', m === 'conv') + '</div>';
      h += '<p class="mute" style="margin:8px 0">' + (m === 'line' ? 'A slides up and down the perpendicular bisector of BC (the blue dashed line). Every spot on that line is the same distance from B and C.' : m === 'free' ? 'Drag A anywhere. Watch when the triangle is isosceles and when it is not.' : 'Drag the two yellow handles to set ∠B and ∠C. Point A is wherever the two sides meet.') + '</p>';
      h += '<p class="big">' + (K.pair === 'all' ? '✓ Equilateral' : K.pair ? '✓ Isosceles' : '✗ Not isosceles') + '</p>';
      var rows = [['ab', 'AB', 'C', 'aC'], ['ac', 'AC', 'B', 'aB'], ['bc', 'BC', 'A', 'aA']], eq = {};
      if (K.pair === 'all') eq = { ab: 1, ac: 1, bc: 1 }; else if (K.pair === 'legs') eq = { ab: 1, ac: 1 }; else if (K.pair === 'ABBC') eq = { ab: 1, bc: 1 }; else if (K.pair === 'ACBC') eq = { ac: 1, bc: 1 };
      h += '<table><tr><th>Side</th><th>The angle across from it</th></tr>' + rows.map(function (r) {
        var on = eq[r[0]] && !S.hidden();
        return '<tr' + (on ? ' style="font-weight:700"' : '') + '><td>' + r[1] + ' = ' + S.num(S.len(K[r[0]])) + (on ? ' ✓' : '') + '</td><td>∠' + r[2] + ' = ' + S.num(S.deg(K[r[3]])) + (on ? ' ✓' : '') + '</td></tr>';
      }).join('') + '</table>';
      if (K.pair === 'all') h += '<p class="chok">All three sides are equal, so all three angles are equal: 180° ÷ 3 = 60° each. Equilateral means equiangular.</p>';
      else if (K.pair === 'legs') {
        h += '<p class="chok">Legs AB = AC, so the base angles across from them match: ∠C = ∠B (Base Angles Theorem).</p>';
        h += '<p>Vertex angle ∠A = ' + S.num(S.deg(K.aA)) + '. Each base angle = (180° − ' + S.num(S.deg(K.aA)) + ') ÷ 2 = ' + S.num(S.deg(K.aB)) + '.</p>';
        if (m === 'conv') h += '<p>You made the base angles equal, and the legs came out equal. That is the <b>Converse of the Base Angles Theorem</b>.</p>';
      } else if (K.pair) {
        var s1 = K.pair === 'ABBC' ? 'AB = BC' : 'AC = BC', a1 = K.pair === 'ABBC' ? '∠C = ∠A' : '∠B = ∠A';
        h += '<p class="chok">' + s1 + ', so the angles across from them match: ' + a1 + '. The equal sides are not always the two slanted ones. The base is whichever side is different, and the base angles are the two angles that touch it.</p>';
      } else {
        var big = K.aA >= K.aB && K.aA >= K.aC ? 'A' : (K.aB >= K.aC ? 'B' : 'C'), longS = { A: 'BC', B: 'AC', C: 'AB' }[big];
        if (m === 'conv') h += '<p class="chno">∠B and ∠C are different, so AB and AC are different too. The longer side, ' + (K.aB > K.aC ? 'AC' : 'AB') + ', is across from the bigger angle, ∠' + (K.aB > K.aC ? 'B' : 'C') + '.</p>';
        else h += '<p class="chno">A is ' + S.num(S.len(Math.abs(A[0]))) + ' off the perpendicular bisector, closer to ' + (A[0] < 0 ? 'B' : 'C') + '. So ' + (A[0] < 0 ? 'AB' : 'AC') + ' is shorter, and no two angles match. The biggest angle, ∠' + big + ', is across from the longest side, ' + longS + '.</p>';
      }
      h += '<button class="k-btn k-secondary" type="button" data-a="iequi">Make It Equilateral</button>';
      if (S.opts.formula) h += '<p class="rule"><b>Base Angles Theorem:</b> if two sides of a triangle are congruent, then the angles opposite them are congruent.<br><b>Converse of the Base Angles Theorem:</b> if two angles of a triangle are congruent, then the sides opposite them are congruent.<br>Vertex angle + 2 × base angle = 180°. An equilateral triangle is also equiangular: each angle is 60°.</p>';
      return h;
    },
    predict: { q: 'Point A is somewhere on the perpendicular bisector of the base BC. What must be true about the triangle?', c: ['∠B = ∠C', '∠A = ∠B', 'All three angles are 60°'], a: 0,
      why: 'Every point on the perpendicular bisector is the same distance from B and C, so AB = AC. The angles across from equal sides are equal, so the base angles ∠B and ∠C match. That is the Base Angles Theorem.' },
    challenges: [
      { text: 'Make the vertex angle ∠A = 40°. Before you read the numbers, figure out the base angles.', setup: function (S) { setIso(S, 'line'); },
        check: function (S) { return S.state.mode === 'line' && Math.abs(S.state.K.aA - 40) < 0.05; }, hint: 'Drag A up to make the vertex angle smaller, or down to make it bigger.', why: 'The base angles are equal, so each one is (180° − 40°) ÷ 2 = 70°. Check: 40 + 70 + 70 = 180.' },
      { text: 'Make each base angle 65°. What does the vertex angle have to be?', setup: function (S) { setIso(S, 'line'); },
        check: function (S) { var K = S.state.K; return K.pair === 'legs' && Math.abs(K.aB - 65) < 0.05; }, hint: '180 − 65 − 65 = ? Make the vertex angle that size.', why: '180° − 65° − 65° = 50°, so the vertex angle is 50°.' },
      { text: 'Make the triangle equilateral. Try it without the Make It Equilateral button.', setup: function (S) { setIso(S, 'line'); },
        check: function (S) { return S.state.K.pair === 'all'; }, hint: 'Each angle has to be 180° ÷ 3. Watch the vertex angle.', why: 'Three equal sides mean three equal angles, so each one is 180° ÷ 3 = 60°. An equilateral triangle is also equiangular.' },
      { text: 'Converse: set ∠B = ∠C = 55°. Which two sides come out equal?', setup: function (S) { setIso(S, 'conv'); },
        check: function (S) { var K = S.state.K; return S.state.mode === 'conv' && Math.abs(K.aB - 55) < 0.05 && Math.abs(K.aC - 55) < 0.05; }, hint: 'Drag each yellow handle. Watch the angle sizes in the table.', why: 'AB = AC. The sides across from equal angles are equal (Converse of the Base Angles Theorem). The vertex angle is 180° − 110° = 70°.' },
      { text: 'Drag A anywhere so that ∠B is bigger than ∠C. Which leg is longer?', setup: function (S) { setIso(S, 'free'); },
        check: function (S) { var K = S.state.K; return S.state.mode === 'free' && K.aB > K.aC + 0.5; }, hint: 'Move A off the blue dashed line. Which way makes ∠B open up?', why: 'AC is longer. ∠B is across from AC, so the bigger angle sits across from the longer side. Only on the dashed line do the two base angles match.' },
      { text: 'Drag A anywhere: make an isosceles triangle where the equal sides are AB and BC (not AB and AC).', setup: function (S) { setIso(S, 'free'); },
        check: function (S) { var K = S.state.K; return S.state.mode === 'free' && Math.abs(K.ab - K.bc) < 0.005; }, hint: 'BC is 6 long. Put A exactly 6 away from B. Try straight up from B.', why: 'Now the equal angles are ∠C and ∠A, the ones across from AB and BC. The equal angles are always across from the equal sides, even when the triangle is turned.' }
    ]
  });

  /* =====================================================================
     2. Bisector Theorems (Unit 6, lesson 6.1)
     Perpendicular bisector mode: A, B, and P can move. Angle bisector mode: the vertex A
     stays put, B and C turn the sides, and P moves inside the angle. Point names match the lesson.
     ===================================================================== */
  var BV = [-6.5, 6.5, -4.5, 4.5];
  function perpGeo(S) { var A = S.P.pA, B = S.P.pB, Mi = M.mid(A, B), n = M.unit([-(B[1] - A[1]), B[0] - A[0]]); return { A: A, B: B, Mi: Mi, n: n, u: M.unit(M.sub(B, A)) }; }
  function angGeo(S) { var A = S.P.aA, B = S.P.aB, C = S.P.aC, u1 = M.unit(M.sub(B, A)), u2 = M.unit(M.sub(C, A)); return { A: A, B: B, C: C, u1: u1, u2: u2, ub: M.unit(M.add(u1, u2)) }; }
  function insideAng(G, p) { var v = M.sub(p, G.A); return dot(v, G.u1) > 0.05 && dot(v, G.u2) > 0.05 && cross(G.u1, v) > 0.02 && cross(v, G.u2) > 0.02; }
  function angCfgOK(A, B, C) { var t = M.ang(B, A, C); return M.d(A, B) >= 2.5 && M.d(A, C) >= 2.5 && cross(M.sub(B, A), M.sub(C, A)) > 0 && t >= 20 && t <= 160; }
  /* a point on a line through o with direction n, at signed distance t, pulled back inside the view */
  function onLine(o, n, t) { var p = M.add(o, M.mul(n, t)), k = 0; while (!inV(p, BV, 0.45) && k++ < 400) { t -= (t > 0 ? 0.05 : -0.05); p = M.add(o, M.mul(n, t)); } return p; }
  function bisMove(S, n, q, snap) {
    var st = S.state, P = S.P, G, t, p;
    if (n === 'pA' || n === 'pB') { p = snap ? [Math.round(q[0]), Math.round(q[1])] : q; var other = n === 'pA' ? P.pB : P.pA; return M.d(p, other) >= 2 ? p : P[n].slice(); }
    if (n === 'pP') {
      G = perpGeo(S);
      if (S.opts.lock) { t = dot(M.sub(q, G.Mi), G.n); t = snap ? Math.round(t) : Math.round(t * 10) / 10; return onLine(G.Mi, G.n, t); }
      p = snap ? [Math.round(q[0]), Math.round(q[1])] : q.slice();
      if (!snap && Math.abs(dot(M.sub(p, G.Mi), G.u)) < 0.15) p = M.foot(p, G.Mi, M.add(G.Mi, G.n));
      return p;
    }
    if (n === 'aB' || n === 'aC') {
      p = snap ? [Math.round(q[0]), Math.round(q[1])] : q.slice();
      p[1] = Math.min(p[1], snap ? 3 : 3.4); p[0] = Math.min(p[0], snap ? 5 : 5.6);
      var B = n === 'aB' ? p : P.aB, C = n === 'aC' ? p : P.aC;
      return angCfgOK(P.aA, B, C) ? p : P[n].slice();
    }
    if (n === 'aP') {
      G = angGeo(S);
      if (S.opts.lock) { t = dot(M.sub(q, G.A), G.ub); t = Math.max(snap ? Math.round(t) : Math.round(t * 10) / 10, 1); return onLine(G.A, G.ub, t); }
      p = snap ? [Math.round(q[0]), Math.round(q[1])] : q.slice();
      if (!snap && Math.abs(cross(G.ub, M.sub(p, G.A))) < 0.15 && dot(M.sub(p, G.A), G.ub) > 0) p = M.foot(p, G.A, M.add(G.A, G.ub));
      return insideAng(G, p) ? p : P.aP.slice();
    }
    return null;
  }
  function setBis(S, m) { S.state.bm = m; }
  GEO.labs.bisectors = GEO.sim.make({
    id: 'bisectors', u: 6, lesson: '6.1', name: 'Bisector Theorems',
    blurb: 'Drag point P on and off a perpendicular bisector and watch PA and PB. Then switch to an angle bisector and watch the distances to the two sides. The distances match exactly when P is on the bisector, and that works backward too (the converses).',
    view: BV, round: 1,
    show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'bis', label: 'Show the bisector', on: true, tip: 'The dashed bisector line or ray' },
      { k: 'lock', label: 'P stays on the bisector', on: false, tip: 'P can only slide along the bisector' },
      { k: 'circle', label: 'Equal-distance circle', on: false, tip: 'A circle around P that reaches the first point or side. It touches the second one only when P is on the bisector.' }],
    points: { pA: [-3, 0], pB: [3, 0], pP: [1, 3], aA: [-5, -3], aB: [5, -3], aC: [0, 3], aP: [2, 0] },
    init: function (S) { setBis(S, S.state.bm || 'perp'); },
    handles: function (S) { return S.state.bm === 'angle' ? ['aB', 'aC', 'aP'] : ['pA', 'pB', 'pP']; },
    handleName: function (n) { return { pA: 'Point A', pB: 'Point B', pP: 'Point P', aB: 'Point B on the first side', aC: 'Point C on the second side', aP: 'Point P' }[n] || n; },
    move: bisMove,
    keyMove: function (S, n, d, shift) {
      var snap = S.opts.snap, st = (snap ? 1 : 0.1) * (shift ? 5 : 1), G, t, sg;
      if (S.opts.lock && n === 'pP') { G = perpGeo(S); sg = dot(d, G.n); if (Math.abs(sg) < 1e-9) sg = d[0] + d[1]; t = dot(M.sub(S.P.pP, G.Mi), G.n) + (sg > 0 ? st : -st); return onLine(G.Mi, G.n, Math.round(t * 10) / 10); }
      if (S.opts.lock && n === 'aP') { G = angGeo(S); sg = dot(d, G.ub); if (Math.abs(sg) < 1e-9) sg = d[0] + d[1]; t = dot(M.sub(S.P.aP, G.A), G.ub) + (sg > 0 ? st : -st); return onLine(G.A, G.ub, Math.max(1, Math.round(t * 10) / 10)); }
      return bisMove(S, n, M.add(S.P[n], d), snap);
    },
    action: function (S, a) {
      if (a === 'bperp') { setBis(S, 'perp'); return true; }
      if (a === 'bang') { setBis(S, 'angle'); return true; }
      return false;
    },
    draw: function (S) {
      var st = S.state, o = S.opts, P = S.P, G, t;
      if (st.bm !== 'angle') {
        G = perpGeo(S);
        if (o.lock) { t = dot(M.sub(P.pP, G.Mi), G.n); P.pP = M.add(G.Mi, M.mul(G.n, t)); }
        var A = G.A, B = G.B, Mi = G.Mi, Pp = P.pP, PA = M.d(Pp, A), PB = M.d(Pp, B), eq = Math.abs(PA - PB) < 0.002, off = Math.abs(dot(M.sub(Pp, Mi), G.u));
        st.R = { PA: PA, PB: PB, eq: eq, off: off, side: cross(M.sub(B, A), M.sub(Pp, A)) };
        if (o.bis) {
          S.line(Mi, M.add(Mi, G.n), 'a', { dash: '8 6', w: 2 });
          S.arc(B, Mi, M.add(Mi, G.n), 'a', false, { r: 14 });
          S.ticks(A, Mi, 1, 'a'); S.ticks(Mi, B, 1, 'a');
          if (!eq) { var fq = M.foot(Pp, Mi, M.add(Mi, G.n)); S.seg(Pp, fq, 'mute', { dash: '2 5', w: 1.5 }); }
        }
        if (o.circle) S.circle(Pp, PA, 'f', { dash: '5 6', w: 1.5 });
        S.seg(A, B, 'ink', { w: 3 });
        var c1 = eq ? 'b' : 'c', c2 = eq ? 'b' : 'e';
        S.seg(Pp, A, c1, { w: 3 }); S.seg(Pp, B, c2, { w: 3 });
        if (eq) { S.ticks(Pp, A, 2, 'b'); S.ticks(Pp, B, 2, 'b'); }
        slab(S, Pp, A, S.num(S.len(PA)), c1, B); slab(S, Pp, B, S.num(S.len(PB)), c2, A);
        if (o.bis) S.dot(Mi, 'a', 4);
        lab(S, A, 'A', Pp); lab(S, B, 'B', Pp); lab(S, Pp, 'P', Mi); if (o.bis) lab(S, Mi, 'M', M.add(Mi, M.mul(G.n, dot(M.sub(Pp, Mi), G.n) >= 0 ? 1 : -1)), 'a');
        coordLab(S, A, Pp); coordLab(S, B, Pp); coordLab(S, Pp, Mi);
        var w1 = eq ? 'P is on the perpendicular bisector, so P A equals P B.' : 'P is off the perpendicular bisector, closer to ' + (PA < PB ? 'A' : 'B') + '.';
        return { alt: 'Segment AB with its perpendicular bisector. ' + w1 + (S.hidden() ? '' : ' P A is ' + S.len(PA) + ' and P B is ' + S.len(PB) + '.'), say: w1 };
      }
      G = angGeo(S);
      if (o.lock || !insideAng(G, P.aP)) { t = Math.max(dot(M.sub(P.aP, G.A), G.ub), 1); P.aP = M.add(G.A, M.mul(G.ub, t)); }
      var A2 = G.A, Bq = G.B, Cq = G.C, Q = P.aP, E = M.foot(Q, A2, Bq), F = M.foot(Q, A2, Cq), PE = M.d(Q, E), PF = M.d(Q, F), eq2 = Math.abs(PE - PF) < 0.002;
      var th = M.ang(Bq, A2, Cq), aBP = M.ang(Bq, A2, Q), aPC = M.ang(Q, A2, Cq);
      st.R = { PE: PE, PF: PF, eq: eq2, th: th, aBP: aBP, aPC: aPC, AP: M.d(A2, Q) };
      S.ray(A2, Bq, 'ink', { w: 3 }); S.ray(A2, Cq, 'ink', { w: 3 });
      var X = M.add(A2, G.ub);
      if (o.bis) { S.ray(A2, X, 'a', { dash: '8 6', w: 2 }); S.arc(Bq, A2, X, 'a', false, { r: 46 }); S.arc(X, A2, Cq, 'a', false, { r: 46 }); }
      if (!eq2) S.seg(A2, Q, 'mute', { dash: '2 5', w: 1.5 });
      if (o.circle) S.circle(Q, PE, 'f', { dash: '5 6', w: 1.5 });
      var d1 = eq2 ? 'b' : 'c', d2 = eq2 ? 'b' : 'e';
      S.seg(Q, E, d1, { w: 3 }); S.seg(Q, F, d2, { w: 3 });
      S.arc(A2, E, Q, d1, false, { r: 12 }); S.arc(A2, F, Q, d2, false, { r: 12 });
      if (eq2) { S.ticks(Q, E, 1, 'b'); S.ticks(Q, F, 1, 'b'); }
      slab(S, Q, E, S.num(S.len(PE)), d1, A2); slab(S, Q, F, S.num(S.len(PF)), d2, A2);
      S.dot(E, d1, 4); S.dot(F, d2, 4);
      lab(S, A2, 'A', Q); lab(S, Bq, 'B', M.add(Bq, [-G.u1[1], G.u1[0]])); lab(S, Cq, 'C', M.add(Cq, [G.u2[1], -G.u2[0]])); lab(S, Q, 'P', A2); lab(S, E, 'E', Q); lab(S, F, 'F', Q);
      coordLab(S, A2, Q); coordLab(S, Bq, Q); coordLab(S, Cq, Q); coordLab(S, Q, A2);
      var w2 = eq2 ? 'P is on the angle bisector, so P E equals P F.' : 'P is off the angle bisector, closer to side ' + (PE < PF ? 'A B' : 'A C') + '.';
      return { alt: 'Angle B A C with its angle bisector. P is inside the angle, with perpendicular segments P E to side A B and P F to side A C. ' + w2 + (S.hidden() ? '' : ' P E is ' + S.len(PE) + ' and P F is ' + S.len(PF) + '.'), say: w2 };
    },
    side: function (S) {
      var st = S.state, R = st.R, h = '', perp = st.bm !== 'angle';
      h += '<div class="chips" role="group" aria-label="Pick a bisector">' + chip('bperp', 'Perpendicular Bisector', perp) + chip('bang', 'Angle Bisector', !perp) + '</div>';
      if (perp) {
        h += '<p class="big" style="margin-top:8px">PA ' + sym(S, R.PA, R.PB, 0.002) + ' PB</p>';
        h += '<table><tr><th>Distance</th><th>Length</th></tr><tr><td>PA (P to A)</td><td>' + S.num(S.len(R.PA)) + '</td></tr><tr><td>PB (P to B)</td><td>' + S.num(S.len(R.PB)) + '</td></tr></table>';
        if (S.hidden()) h += '<p class="chno">Estimate first: is PA longer, shorter, or the same as PB? Then tap Reveal the Numbers.</p>';
        else if (R.eq) h += '<p class="chok">✓ P is on the perpendicular bisector of AB, so P is the same distance from both <b>endpoints</b>: PA = PB.</p>';
        else h += '<p class="chno">P is ' + S.num(S.len(R.off)) + ' off the perpendicular bisector, on ' + (R.PA < R.PB ? 'A' : 'B') + '’s side. So P is closer to ' + (R.PA < R.PB ? 'A: PA < PB' : 'B: PB < PA') + '.</p>';
        h += '<p>Drag A and B too. The dashed line always crosses AB at its midpoint M at a right angle.</p>';
        if (S.opts.formula) h += '<p class="rule"><b>Perpendicular Bisector Theorem:</b> if a point is on the perpendicular bisector of a segment, then it is equidistant from the endpoints of the segment.<br><b>Converse:</b> if a point is equidistant from the endpoints of a segment, then it is on the perpendicular bisector of the segment.</p>';
      } else {
        h += '<p class="big" style="margin-top:8px">PE ' + sym(S, R.PE, R.PF, 0.002) + ' PF</p>';
        h += '<table><tr><th>Part</th><th>Size</th></tr><tr><td>m∠BAC (the whole angle)</td><td>' + S.num(S.deg(R.th)) + '</td></tr><tr><td>m∠BAP and m∠PAC</td><td>' + S.num(S.deg(R.aBP)) + ' and ' + S.num(S.deg(R.aPC)) + '</td></tr><tr><td>PE (P to side AB)</td><td>' + S.num(S.len(R.PE)) + '</td></tr><tr><td>PF (P to side AC)</td><td>' + S.num(S.len(R.PF)) + '</td></tr></table>';
        if (S.hidden()) h += '<p class="chno">Estimate first: is PE longer, shorter, or the same as PF? Then tap Reveal the Numbers.</p>';
        else if (R.eq) h += '<p class="chok">✓ Ray AP bisects ∠BAC (both halves are ' + S.num(S.deg(R.th / 2)) + '), so P is the same distance from both <b>sides</b>: PE = PF.</p>';
        else h += '<p class="chno">P is off the bisector, closer to side ' + (R.PE < R.PF ? 'AB: PE < PF' : 'AC: PF < PE') + '. The halves ∠BAP and ∠PAC are not equal.</p>';
        h += '<p>The distance from a point to a side is measured along the <b>perpendicular</b> segment (the square corners at E and F). It is the shortest path to the side.</p>';
        if (S.opts.formula) h += '<p class="rule"><b>Angle Bisector Theorem:</b> if a point is on the bisector of an angle, then it is equidistant from the two sides of the angle.<br><b>Converse:</b> if a point is in the interior of an angle and is equidistant from the two sides of the angle, then it is on the bisector of the angle.</p>';
      }
      return h;
    },
    predict: { q: 'P is on the perpendicular bisector of segment AB. What must be true?', c: ['PA = PB', 'PA = AB', 'P is the midpoint of AB'], a: 0,
      why: 'Every point on the perpendicular bisector is the same distance from the two endpoints, so PA = PB. P does not have to be the midpoint: it can be anywhere on the line.' },
    challenges: [
      { text: 'Put P on the perpendicular bisector so that PA = PB = 5.', setup: function (S) { setBis(S, 'perp'); S.opts.bis = true; S.P.pA = [-3, 0]; S.P.pB = [3, 0]; S.P.pP = [1, 3]; },
        check: function (S) { var R = S.state.R; return S.state.bm !== 'angle' && R.eq && Math.abs(R.PA - 5) < 0.005; }, hint: 'PA is the long side of right triangle PMA, and AM = 3. How tall must PM be for the long side to be 5?', why: 'P is on the perpendicular bisector, so PA = PB. PM = 4 and AM = 3 make a 3-4-5 right triangle, so PA = 5.' },
      { text: 'Find a spot where PA = PB on the OTHER side of segment AB.', setup: function (S) { setBis(S, 'perp'); S.opts.bis = true; S.P.pA = [-3, 0]; S.P.pB = [3, 0]; S.P.pP = [0, 3]; S.state.side0 = 1; },
        check: function (S) { var R = S.state.R; return S.state.bm !== 'angle' && R.eq && R.side * (S.state.side0 || 1) < -0.01; }, hint: 'The perpendicular bisector is a whole line. It keeps going past AB.', why: 'The perpendicular bisector goes on forever in both directions, and every point on it is equidistant from A and B.' },
      { text: 'The bisector is hidden. Find a grid point where PA = PB (without “P stays on the bisector”).', setup: function (S) { setBis(S, 'perp'); S.opts.bis = false; S.opts.lock = false; S.opts.circle = false; S.opts.snap = true; S.P.pA = [-3, -1]; S.P.pB = [1, 3]; S.P.pP = [3, -2]; },
        check: function (S) { return S.state.bm !== 'angle' && S.state.R.eq && !S.opts.lock; }, hint: 'Try the midpoint of AB first. Then look for points just as far from A as from B, moving at a right angle to AB.', why: 'Every point where PA = PB is on the perpendicular bisector of AB: that is the Converse of the Perpendicular Bisector Theorem. Turn on Show the bisector to see the line your point is on.' },
      { text: 'Angle bisector: drag P so it is closer to side AB than to side AC.', setup: function (S) { setBis(S, 'angle'); S.opts.bis = true; S.opts.lock = false; S.P.aB = [5, -3]; S.P.aC = [0, 3]; S.P.aP = [0, 0]; },
        check: function (S) { var R = S.state.R; return S.state.bm === 'angle' && R.PE < R.PF - 0.2; }, hint: 'Which side of the dashed ray is AB on?', why: 'P is now between the bisector and side AB. Points that are closer to one side are on that side of the bisector. Only points ON the bisector are the same distance from both sides.' },
      { text: '∠BAC is 90° and the bisector is hidden. Find a grid point inside the angle where PE = PF.', setup: function (S) { setBis(S, 'angle'); S.opts.bis = false; S.opts.lock = false; S.opts.circle = false; S.opts.snap = true; S.P.aB = [5, -3]; S.P.aC = [-5, 3]; S.P.aP = [2, -1]; },
        check: function (S) { return S.state.bm === 'angle' && S.state.R.eq && !S.opts.lock; }, hint: 'PE is how far P is above side AB. PF is how far P is to the right of side AC. Make them the same.', why: 'P is on the angle bisector: that is the Converse of the Angle Bisector Theorem. Here the bisector is the diagonal line through A, so P is as far above AB as it is to the right of AC.' },
      { text: 'Make PE = PF = 3.', setup: function (S) { setBis(S, 'angle'); S.opts.bis = true; S.P.aB = [5, -3]; S.P.aC = [-5, 3]; S.P.aP = [2, -1]; },
        check: function (S) { var R = S.state.R; return S.state.bm === 'angle' && R.eq && Math.abs(R.PE - 3) < 0.005; }, hint: 'P has to be on the bisector, 3 units from each side.', why: 'P = (−2, 0) is 3 units from both sides, so it is on the bisector. Notice AP ≈ 4.2, which is longer than 3: the distance to a side is the perpendicular distance, not the distance to A.' }
    ]
  });

  /* =====================================================================
     3. Midsegment Lab (Unit 6, lesson 6.4)
     D is the midpoint of AC and E is the midpoint of BC (like the lesson), so DE ∥ AB and DE = AB ÷ 2.
     With all three midsegments on, F is the midpoint of AB.
     ===================================================================== */
  function triOK(T) { var a = Math.abs(M.area(T)); return a > 1 && M.d(T[0], T[1]) > 1.5 && M.d(T[1], T[2]) > 1.5 && M.d(T[2], T[0]) > 1.5; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }
  /* slope dy/dx as a reduced fraction when the numbers allow it */
  function slopeStr(S, dy, dx) {
    if (Math.abs(dx) < 1e-9) return 'undefined (vertical)';
    if (Math.abs(dy) < 1e-9) return '0 (horizontal)';
    for (var k = 1; k <= 8; k *= 2) if (isInt(dy * k) && isInt(dx * k)) {
      var n = Math.round(dy * k), d = Math.round(dx * k); if (d < 0) { n = -n; d = -d; }
      var g = gcd(n, d) || 1; n /= g; d /= g; return (n < 0 ? '−' : '') + Math.abs(n) + (d === 1 ? '' : '/' + d);
    }
    return S.fmt(dy / dx);
  }
  /* a number written after + or −, in parentheses when it is negative */
  function fp(S, v) { return v < 0 ? '(' + S.fmt(v) + ')' : S.fmt(v); }
  function expr(a, b) { return (a === 1 ? '' : a) + 'x' + (b > 0 ? ' + ' + b : (b < 0 ? ' − ' + (-b) : '')); }
  var ALG = { a: 1, b: 1, c: 3, d: -2, x: 4, L: 10 };
  function makeAlg() {
    for (var n = 0; n < 200; n++) {
      var L = [8, 10][rnd(0, 1)], half = L / 2, x = rnd(2, 5), a = rnd(1, 3), b = half - a * x, c = rnd(1, 5), d = L - c * x;
      if (c === 2 * a || b === 0 || d === 0 || Math.abs(b) > 9 || Math.abs(d) > 12) continue;
      ALG = { a: a, b: b, c: c, d: d, x: x, L: L }; return;
    }
    ALG = { a: 1, b: 1, c: 3, d: -2, x: 4, L: 10 };
  }
  GEO.labs.midsegment = GEO.sim.make({
    id: 'midsegment', u: 6, lesson: '6.4', name: 'Midsegment Lab',
    blurb: 'Drag the corners of a triangle. D and E stay at the midpoints of two sides, and the midsegment DE stays parallel to the third side and exactly half as long. Check it with lengths and slopes, and see the four small congruent triangles.',
    view: [-6.5, 6.5, -4.5, 4.5], round: 1, axes: true,
    show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'all', label: 'All three midsegments', on: false, tip: 'Join all three midpoints to make four small triangles' },
      { k: 'slopes', label: 'Slopes', on: true, tip: 'The slope of DE and the slope of AB' },
      { k: 'angs', label: 'Matching angles', on: false, tip: '∠CDE and ∠CAB, which are corresponding angles' }],
    points: { A: [-5, -3], B: [5, -3], C: [-1, 3] },
    random: function () { for (var n = 0; n < 200; n++) { var T = [[rnd(-6, -2), rnd(-4, 0)], [rnd(1, 6), rnd(-4, 1)], [rnd(-3, 3), rnd(1, 4)]]; if (triOK(T) && Math.abs(M.area(T)) > 10) return { A: T[0], B: T[1], C: T[2] }; } return { A: [-5, -3], B: [5, -3], C: [-1, 3] }; },
    move: function (S, n, q, snap) {
      q = [cl(q[0], -6, 6), cl(q[1], -4, 4)];
      if (snap) q = [Math.round(q[0]), Math.round(q[1])];
      var T = ['A', 'B', 'C'].map(function (k) { return k === n ? q : S.P[k]; });
      return triOK(T) ? q : S.P[n].slice();
    },
    draw: function (S) {
      var P = S.P, o = S.opts, A = P.A, B = P.B, C = P.C, D = M.mid(A, C), E = M.mid(B, C), F = M.mid(A, B), T = [A, B, C], g = cen3(T);
      var DE = M.d(D, E), AB = M.d(A, B), st = S.state;
      st.R = { D: D, E: E, F: F, DE: DE, AB: AB, BC: M.d(B, C), CA: M.d(C, A), aD: M.ang(C, D, E), aA: M.ang(C, A, B), dy: B[1] - A[1], dx: B[0] - A[0] };
      st.R.per = AB + st.R.BC + st.R.CA;
      if (o.all) {
        S.poly([A, F, D], 'a', { fill: 'a', fop: 0.12, w: 0.01 }); S.poly([F, B, E], 'a', { fill: 'a', fop: 0.12, w: 0.01 }); S.poly([D, E, C], 'a', { fill: 'a', fop: 0.12, w: 0.01 });
        S.poly([D, E, F], 'b', { fill: 'b', fop: 0.24, w: 0.01 });
      }
      S.poly(T, 'ink', { w: 3 });
      S.seg(D, E, 'a', { w: 4 });
      if (o.all) { S.seg(D, F, 'd', { w: 3 }); S.seg(E, F, 'e', { w: 3 }); }
      /* tick marks: equal halves of each side */
      S.ticks(A, D, 1, 'mute'); S.ticks(D, C, 1, 'mute'); S.ticks(C, E, 2, 'mute'); S.ticks(E, B, 2, 'mute');
      if (o.all) { S.ticks(A, F, 3, 'mute'); S.ticks(F, B, 3, 'mute'); }
      /* parallel arrows */
      S.arrows(D, E, 1, 'a'); S.arrows(A, B, 1, 'a');
      if (o.all) { S.arrows(D, F, 2, 'd'); S.arrows(C, B, 2, 'd'); S.arrows(F, E, 3, 'e'); S.arrows(A, C, 3, 'e'); }
      if (o.angs) { S.arc(C, D, E, 'c', null, { r: 22 }); S.arc(C, A, B, 'c', null, { r: 22 }); }
      /* lengths */
      slab(S, D, E, S.num(S.len(DE)), 'a', o.all ? F : C); slab(S, A, B, S.num(S.len(AB)), 'a', C);
      if (o.all) { slab(S, D, F, S.num(S.len(M.d(D, F))), 'd', E); slab(S, E, F, S.num(S.len(M.d(E, F))), 'e', D); }
      S.dot(D, 'a', 5); S.dot(E, 'a', 5); if (o.all) S.dot(F, 'b', 5);
      lab(S, A, 'A', g); lab(S, B, 'B', g); lab(S, C, 'C', g);
      lab(S, D, 'D', g, 'a'); lab(S, E, 'E', g, 'a'); if (o.all) lab(S, F, 'F', g, 'b');
      if (o.coords) { [D, E].forEach(function (p) { S.text(M.add(p, M.mul(M.unit(M.sub(p, g)), 58 / S.sc())), '(' + S.fmt(p[0]) + ', ' + S.fmt(p[1]) + ')', 'a', { size: 13, bold: false }); }); }
      var say = 'Midsegment D E is parallel to A B and half as long.' + (S.hidden() ? '' : ' D E is ' + S.len(DE) + ' and A B is ' + S.len(AB) + '.');
      return { alt: 'Triangle ABC. D is the midpoint of AC and E is the midpoint of BC. ' + say, say: say };
    },
    side: function (S) {
      var R = S.state.R, o = S.opts, P = S.P, h = '', D = R.D, E = R.E;
      h += '<p class="big">DE = ½ · AB</p>';
      h += '<p>DE = ' + S.num(S.len(R.DE)) + ' and AB = ' + S.num(S.len(R.AB)) + '. ' + S.num(S.len(R.AB)) + ' ÷ 2 = ' + S.num(S.len(R.AB / 2)) + (S.hidden() ? '' : ' ✓') + '</p>';
      if (o.slopes) {
        var sDE = slopeStr(S, E[1] - D[1], E[0] - D[0]), sAB = slopeStr(S, R.dy, R.dx);
        h += '<table><tr><th>Segment</th><th>Length</th><th>Slope</th></tr><tr><td>DE (midsegment)</td><td>' + S.num(S.len(R.DE)) + '</td><td>' + S.num(sDE) + '</td></tr><tr><td>AB (third side)</td><td>' + S.num(S.len(R.AB)) + '</td><td>' + S.num(sAB) + '</td></tr></table>';
        h += '<p>Same slope, so DE ∥ AB. Slope of DE = (' + S.fmt(E[1]) + ' − ' + fp(S, D[1]) + ') ÷ (' + S.fmt(E[0]) + ' − ' + fp(S, D[0]) + ').</p>';
      } else h += '<p>The matching arrows show DE ∥ AB.</p>';
      if (o.coords || o.formula) h += '<p><b>Midpoints:</b> D = ((' + S.fmt(P.A[0]) + ' + ' + fp(S, P.C[0]) + ') ÷ 2, (' + S.fmt(P.A[1]) + ' + ' + fp(S, P.C[1]) + ') ÷ 2) = (' + S.fmt(D[0]) + ', ' + S.fmt(D[1]) + '). E = ((' + S.fmt(P.B[0]) + ' + ' + fp(S, P.C[0]) + ') ÷ 2, (' + S.fmt(P.B[1]) + ' + ' + fp(S, P.C[1]) + ') ÷ 2) = (' + S.fmt(E[0]) + ', ' + S.fmt(E[1]) + ').</p>';
      if (o.angs) h += '<p>m∠CDE = ' + S.num(S.deg(R.aD)) + ' and m∠CAB = ' + S.num(S.deg(R.aA)) + '. They are corresponding angles, so they match. A midsegment halves lengths, never angles.</p>';
      if (o.all) h += '<p><b>All three midsegments</b> cut △ABC into four small triangles that are all congruent. Each side of the middle triangle DEF is half a big side, so its perimeter is ' + S.num(S.len(R.per / 2)) + ', half of ' + S.num(S.len(R.per)) + '.</p>';
      if (o.formula) h += '<p class="rule"><b>Triangle Midsegment Theorem:</b> a midsegment of a triangle is parallel to the third side and half as long. Long side to midsegment: halve it. Midsegment to long side: double it.</p>';
      return h;
    },
    predict: { q: 'D and E are the midpoints of AC and BC. AB = 10. How long is DE?', c: ['10', '5', '20', 'It depends on the angles'], a: 1,
      why: 'A midsegment is always half the third side, no matter what the angles are. 10 ÷ 2 = 5.' },
    challenges: [
      { text: 'Make DE exactly 4 long.', check: function (S) { return Math.abs(S.state.R.DE - 4) < 0.005; }, hint: 'DE is half of AB. How long should AB be?', why: 'AB = 8 and DE = 4. The midsegment is always half the third side.' },
      { text: 'Make the slope of DE equal to 1/2.', setup: function (S) { S.opts.slopes = true; },
        check: function (S) { var R = S.state.R; return Math.abs(R.dx) > 1e-9 && Math.abs(R.dy / R.dx - 0.5) < 1e-9; }, hint: 'DE has the same slope as AB. Move A or B so AB goes up 1 for every 2 across.', why: 'DE ∥ AB, and parallel lines have the same slope. So making AB’s slope 1/2 makes DE’s slope 1/2.' },
      { get text() { return 'DE = ' + expr(ALG.a, ALG.b) + ' and AB = ' + expr(ALG.c, ALG.d) + '. Find x, then find AB. Drag B along the bottom so AB is that long. (The numbers are hidden, so do the algebra and count grid squares.)'; },
        setup: function (S) { makeAlg(); S.P.A = [-5, -3]; S.P.B = [1, -3]; S.P.C = [-2, 3]; S.opts.estimate = true; S.opts.snap = true; },
        check: function (S) { return Math.abs(S.state.R.AB - ALG.L) < 0.005; },
        get hint() { return 'AB is twice DE, so ' + expr(ALG.c, ALG.d) + ' = 2(' + expr(ALG.a, ALG.b) + '). Solve for x.'; },
        get why() { return 'AB = 2 · DE: ' + expr(ALG.c, ALG.d) + ' = ' + expr(2 * ALG.a, 2 * ALG.b) + ', so x = ' + ALG.x + '. Then DE = ' + (ALG.L / 2) + ' and AB = ' + ALG.L + '. Turn off Hide the numbers to see it.'; } },
      { text: 'All three midsegments are on. Make the middle triangle DEF have a perimeter of exactly 6.', setup: function (S) { S.opts.all = true; S.opts.estimate = false; },
        check: function (S) { return S.opts.all && Math.abs(S.state.R.per / 2 - 6) < 0.005; }, hint: 'Each side of the middle triangle is half a big side, so △ABC needs a perimeter of 12. Try a right triangle with legs 3 and 4.', why: 'The middle triangle’s sides are half of AB, BC, and CA, so its perimeter is half of 12. A 3-4-5 right triangle has a perimeter of 12.' },
      { text: 'Make m∠CDE = 45°.', setup: function (S) { S.opts.angs = true; S.opts.estimate = false; },
        check: function (S) { return Math.abs(S.state.R.aD - 45) < 0.05; }, hint: '∠CDE matches ∠CAB. Make the angle at A 45°: keep AB flat and make AC go up 1 for every 1 across.', why: 'DE ∥ AB, so ∠CDE and ∠CAB are corresponding angles, and they are congruent. The midsegment halves lengths, never angles.' }
    ]
  });

  /* =====================================================================
     4. Hinge Theorem (Unit 6, lesson 6.6)
     Two triangles with matching arms: BA = ED (the arm that hangs down from the hinge) and
     BC = EF (the arm that swings). ∠B and ∠E are the included angles; AC and DF are the third sides.
     Hinge mode turns the angle in whole degrees. Converse mode sets the third side in whole units.
     ===================================================================== */
  var H1 = [0.6, 0], H2 = [6.6, 0], TMIN = 10, TMAX = 170;
  function armEnd(H, r, t) { return [H[0] + r * sind(t), H[1] - r * cosd(t)]; }
  function tOf(p, H) { var t = M.deg(Math.atan2(p[0] - H[0], -(p[1] - H[1]))); if (t < 0) t = t < -90 ? TMAX : TMIN; return cl(t, TMIN, TMAX); }
  function third(a, b, t) { return Math.sqrt(Math.max(0, a * a + b * b - 2 * a * b * cosd(t))); }
  function tFor(a, b, L) { return acosd((a * a + b * b - L * L) / (2 * a * b)); }
  function convT(a, b, t, snap) { return convL(a, b, third(a, b, t), snap); }
  /* the angle that gives third side L, with L rounded to whole numbers (or tenths) and kept in range */
  function convL(a, b, L, snap) {
    var s = snap ? 1 : 0.1; L = Math.round(L / s) * s;
    var lo = Math.ceil(third(a, b, TMIN) / s - 1e-9) * s, hi = Math.floor(third(a, b, TMAX) / s + 1e-9) * s;
    return tFor(a, b, cl(L, lo, hi));
  }
  function hingeT(S, n, t, snap) { var st = S.state, a = n === 'C' ? st.s1 : st.s1b; if (st.hm === 'conv') return convT(a, st.s2, t, snap); t = snap ? Math.round(t) : Math.round(t * 10) / 10; return cl(t, TMIN, TMAX); }
  function setHinge(S, s1, s2, t1, t2, s1b) {
    var st = S.state; st.s1 = s1; st.s1b = s1b || s1; st.s2 = s2;
    S.P.A = [H1[0], -s1]; S.P.D = [H2[0], -st.s1b]; S.P.C = armEnd(H1, s2, t1); S.P.F = armEnd(H2, s2, t2); st.guess = null;
  }
  function setLen(S, a, b) {
    /* converse mode: give AC and DF whole-number lengths a and b */
    var st = S.state; S.P.C = armEnd(H1, st.s2, tFor(st.s1, st.s2, a)); S.P.F = armEnd(H2, st.s2, tFor(st.s1b, st.s2, b));
  }
  function hingeArm(S, n, q, snap) { var s = -q[1]; s = snap ? Math.round(s) : Math.round(s * 10) / 10; s = cl(s, 2, 5); return [n === 'A' ? H1[0] : H2[0], -s]; }
  GEO.labs.hinge = GEO.sim.make({
    id: 'hinge', u: 6, lesson: '6.6', name: 'Hinge Theorem',
    blurb: 'Two triangles with the same two arm lengths, like two doors on hinges. Open each hinge and watch the third side: the bigger the included angle, the longer the third side. Then flip it around with the converse.',
    view: [-1.2, 11.6, -6, 5.3], round: 1,
    show: ['meas', 'labels', 'grid', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'ghost', label: 'Copy of △ABC on top', on: false, tip: 'A dashed copy of △ABC laid on top of △DEF, so you can compare the third sides' },
      { k: 'swing', label: 'Swing paths', on: true, tip: 'Dashed arcs show every spot the swinging arm can reach' },
      { k: 'diff', label: 'Let the arms be different', on: false, tip: 'Drag D to make ED a different length from BA' }],
    points: { A: [0.6, -5], C: [3, 3], D: [6.6, -5], F: [9, 3] },
    random: function () { return { A: [0.6, -5], C: [3, 3], D: [6.6, -5], F: [9, 3] }; },
    init: function (S, rand) {
      var st = S.state; st.hm = st.hm || 'hinge';
      if (rand) { var t1 = rnd(3, 15) * 10, t2; do { t2 = rnd(3, 15) * 10; } while (t2 === t1); setHinge(S, rnd(3, 5), rnd(3, 4), t1, t2); if (st.hm === 'conv') { for (var k = 0; k < 30 && Math.round(third(st.s1, st.s2, t1)) === Math.round(third(st.s1, st.s2, t2)); k++) t2 = rnd(3, 15) * 10; S.P.C = armEnd(H1, st.s2, convT(st.s1, st.s2, t1, true)); S.P.F = armEnd(H2, st.s2, convT(st.s1b, st.s2, t2, true)); } }
      else { setHinge(S, 5, 4, 50, 85); if (st.hm === 'conv') setLen(S, 5, 7); }
    },
    handles: function (S) { return S.opts.diff ? ['C', 'F', 'A', 'D'] : ['C', 'F', 'A']; },
    handleName: function (n) { return { C: 'Arm end C (turns angle B)', F: 'Arm end F (turns angle E)', A: 'Point A (sets arm BA, and ED with it)', D: 'Point D (sets arm ED only)' }[n]; },
    move: function (S, n, q, snap) {
      var st = S.state;
      if (n === 'A' || n === 'D') return hingeArm(S, n, q, snap);
      var H = n === 'C' ? H1 : H2;
      return armEnd(H, st.s2, hingeT(S, n, tOf(q, H), snap));
    },
    keyMove: function (S, n, d, shift) {
      var st = S.state, snap = S.opts.snap, up = (d[0] > 0 || d[1] > 0) ? 1 : -1, s = (snap ? 1 : 0.1) * (shift ? 5 : 1);
      /* arm ends: Down and Right make the arm longer, Up and Left make it shorter */
      if (n === 'A' || n === 'D') { var ns = -S.P[n][1] + ((d[1] < 0 || d[0] > 0) ? s : -s); return hingeArm(S, n, [0, -ns], false); }
      var H = n === 'C' ? H1 : H2, t = tOf(S.P[n], H), a = n === 'C' ? st.s1 : st.s1b;
      if (st.hm === 'conv') return armEnd(H, st.s2, convL(a, st.s2, third(a, st.s2, t) + up * s, snap));
      return armEnd(H, st.s2, cl(Math.round((t + up * s) * 10) / 10, TMIN, TMAX));
    },
    action: function (S, a) {
      var st = S.state, P = S.P;
      if (a === 'hhinge') { st.hm = 'hinge'; P.C = armEnd(H1, st.s2, Math.round(tOf(P.C, H1))); P.F = armEnd(H2, st.s2, Math.round(tOf(P.F, H2))); return true; }
      if (a === 'hconv') { st.hm = 'conv'; st.guess = null; P.C = armEnd(H1, st.s2, convT(st.s1, st.s2, tOf(P.C, H1), true)); P.F = armEnd(H2, st.s2, convT(st.s1b, st.s2, tOf(P.F, H2), true)); return true; }
      if (a === 'gB' || a === 'g0' || a === 'gE') { st.guess = a.charAt(1); return true; }
      return false;
    },
    draw: function (S) {
      var st = S.state, P = S.P, o = S.opts, conv = st.hm === 'conv';
      st.s1 = -P.A[1]; if (!o.diff) P.D = [H2[0], P.A[1]]; st.s1b = -P.D[1];
      var t1 = tOf(P.C, H1), t2 = tOf(P.F, H2);
      P.C = armEnd(H1, st.s2, t1); P.F = armEnd(H2, st.s2, t2);
      var A = P.A, B = H1, C = P.C, D = P.D, E = H2, F = P.F, AC = M.d(A, C), DF = M.d(D, F);
      var arms = Math.abs(st.s1 - st.s1b) < 0.005;
      var key = [AC.toFixed(3), DF.toFixed(3), st.s1, st.s1b, st.hm].join('|');
      if (st.gkey !== key) { st.guess = null; st.gkey = key; }
      var ans = Math.abs(t1 - t2) < 0.05 ? '0' : (t1 > t2 ? 'B' : 'E');
      st.R = { t1: t1, t2: t2, AC: AC, DF: DF, arms: arms, ans: ans, right: !!st.guess && st.guess === ans && arms && conv };
      var showAng = !conv || !!st.guess || !arms;
      if (o.swing) {
        [[H1, 'mute'], [H2, 'mute']].forEach(function (h) { var p1 = S.px(armEnd(h[0], st.s2, TMIN)), p2 = S.px(armEnd(h[0], st.s2, TMAX)), R = st.s2 * S.sc(); S.raw('<path d="M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' A' + R.toFixed(1) + ' ' + R.toFixed(1) + ' 0 0 0 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + '" fill="none" stroke="' + S.color('mute') + '" stroke-width="1.5" stroke-dasharray="3 7"/>'); });
      }
      var T1 = [A, B, C], T2 = [D, E, F], g1 = cen3(T1), g2 = cen3(T2);
      S.poly(T1, 'a', { fill: 'a', fop: 0.1, w: 0.01 }); S.poly(T2, 'a', { fill: 'a', fop: 0.1, w: 0.01 });
      if (o.ghost) { var sh = M.sub(H2, H1); S.poly(T1.map(function (p) { return M.add(p, sh); }), 'ink', { dash: '6 5', w: 2 }); }
      var lc1 = AC > DF + 0.005 ? 'c' : 'b', lc2 = DF > AC + 0.005 ? 'c' : 'b';
      S.seg(A, C, lc1, { w: 4 }); S.seg(D, F, lc2, { w: 4 });
      S.seg(B, A, 'a', { w: 6 }); S.seg(B, C, 'a', { w: 6 }); S.seg(E, D, 'a', { w: 6 }); S.seg(E, F, 'a', { w: 6 });
      S.dot(B, 'ink', 7); S.dot(E, 'ink', 7);
      if (arms) { S.ticks(B, A, 1, 'ink'); S.ticks(E, D, 1, 'ink'); }
      S.ticks(B, C, 2, 'ink'); S.ticks(E, F, 2, 'ink');
      S.arc(A, B, C, 'd', showAng ? null : '?', { r: 30, always: !showAng });
      S.arc(D, E, F, 'd', showAng ? null : '?', { r: 30, always: !showAng });
      slab(S, A, C, S.num(S.len(AC)), lc1, B); slab(S, D, F, S.num(S.len(DF)), lc2, E);
      /* arm lengths (left off on small screens, where the table shows them) */
      if (S.sc() > 30) {
        slab(S, B, A, S.num(S.len(st.s1)), 'mute', C); slab(S, E, D, S.num(S.len(st.s1b)), 'mute', F);
        slab(S, B, C, S.num(S.len(st.s2)), 'mute', A); slab(S, E, F, S.num(S.len(st.s2)), 'mute', D);
      }
      lab(S, A, 'A', g1); lab(S, B, 'B', g1); lab(S, C, 'C', g1); lab(S, D, 'D', g2); lab(S, E, 'E', g2); lab(S, F, 'F', g2);
      var sa = showAng ? sym(S, t1, t2, 0.05) : '?', ss = sym(S, AC, DF, 0.005);
      S.text([5.6, 4.85], '∠B ' + sa + ' ∠E', 'd', { size: 18 });
      S.text([5.6, 4.1], 'AC ' + ss + ' DF', 'b', { size: 18 });
      var say = (arms ? '' : 'The arms B A and E D are different lengths. ') + (showAng && !S.hidden() ? 'Angle B is ' + S.deg(t1) + ' and angle E is ' + S.deg(t2) + '. ' : '') + (S.hidden() ? '' : 'A C is ' + S.len(AC) + ' and D F is ' + S.len(DF) + '.');
      return { alt: 'Two triangles side by side, each with a hinge: triangle ABC with its hinge at B and triangle DEF with its hinge at E. B C equals E F' + (arms ? ' and B A equals E D' : '') + '. ' + say, say: say };
    },
    side: function (S) {
      var st = S.state, R = st.R, h = '', conv = st.hm === 'conv', showAng = !conv || !!st.guess || !R.arms;
      h += '<div class="chips" role="group" aria-label="Pick a theorem">' + chip('hhinge', 'Hinge Theorem (angle → side)', !conv) + chip('hconv', 'Converse (side → angle)', conv) + '</div>';
      var rows = [['BA and ED (arm)', S.len(st.s1), S.len(st.s1b), sym(S, st.s1, st.s1b, 0.005)], ['BC and EF (arm)', S.len(st.s2), S.len(st.s2), sym(S, 0, 0, 1)],
        ['∠B and ∠E (included angle)', showAng ? S.deg(R.t1) : '?', showAng ? S.deg(R.t2) : '?', showAng ? sym(S, R.t1, R.t2, 0.05) : '?'], ['AC and DF (third side)', S.len(R.AC), S.len(R.DF), sym(S, R.AC, R.DF, 0.005)]];
      h += '<table style="margin-top:8px"><tr><th>Parts</th><th>△ABC</th><th></th><th>△DEF</th></tr>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + S.num(r[1]) + '</td><td style="font-weight:800;text-align:center">' + r[3] + '</td><td>' + S.num(r[2]) + '</td></tr>'; }).join('') + '</table>';
      var sa = sym(S, R.t1, R.t2, 0.05), ss = sym(S, R.AC, R.DF, 0.005);
      if (!R.arms) {
        h += '<p class="chno">Only one pair of arms matches (BC = EF, but BA ≠ ED). You can’t use the Hinge Theorem or its converse. Here a bigger angle does not promise a longer third side.</p>';
      } else if (!conv) {
        h += '<p class="big">∠B ' + sa + ' ∠E, so AC ' + ss + ' DF</p>';
        h += '<p>' + (sa === '=' ? 'The included angles are equal, so the third sides are equal. (With two sides and the included angle matching, the triangles are congruent by SAS.)' : sa === '?' ? 'Estimate first: which third side is longer?' : 'Both triangles have the same two arms. The triangle with the bigger included angle, ∠' + (R.t1 > R.t2 ? 'B' : 'E') + ', has the longer third side, ' + (R.t1 > R.t2 ? 'AC' : 'DF') + '.') + '</p>';
      } else {
        h += '<p class="big">AC ' + ss + ' DF. Which included angle is bigger?</p>';
        h += '<div class="chips" role="group" aria-label="Your answer">' + [['gB', '∠B is bigger'], ['g0', 'They are equal'], ['gE', '∠E is bigger']].map(function (c) { return '<button class="k-btn ' + (st.guess === c[0].charAt(1) ? 'k-primary' : 'k-secondary') + '" type="button" data-a="' + c[0] + '" aria-pressed="' + (st.guess === c[0].charAt(1)) + '">' + c[1] + '</button>'; }).join('') + '</div>';
        if (st.guess) {
          var word = { B: '∠B is bigger', '0': 'they are equal', E: '∠E is bigger' };
          var why = R.ans === '0' ? 'The third sides are equal, so the included angles are equal (the triangles are congruent by SSS).' : 'The arms match, and ' + (R.ans === 'B' ? 'AC' : 'DF') + ' is the longer third side, so the angle across from it, ∠' + R.ans + ', is bigger (Converse of the Hinge Theorem).';
          h += st.guess === R.ans ? '<p class="chok">✓ Right: ' + word[R.ans] + '. ' + why + ' ∠B = ' + S.num(S.deg(R.t1)) + ' and ∠E = ' + S.num(S.deg(R.t2)) + '.</p>'
            : '<p class="chno">You picked “' + word[st.guess] + '.” Not quite: ' + word[R.ans] + '. ' + why + ' ∠B = ' + S.num(S.deg(R.t1)) + ' and ∠E = ' + S.num(S.deg(R.t2)) + '.</p>';
        } else h += '<p class="mute">Drag C or F to change the third sides (they jump to whole numbers when Snap is on). The angle sizes stay hidden until you answer.</p>';
      }
      if (S.opts.formula) h += '<p class="rule"><b>Hinge Theorem:</b> if two sides of one triangle are congruent to two sides of another triangle, and the included angle of the first is larger, then the third side of the first is longer.<br><b>Converse of the Hinge Theorem:</b> with the same two pairs of congruent sides, the triangle with the longer third side has the larger included angle.<br>Check first: you need <b>two pairs</b> of congruent sides.</p>';
      return h;
    },
    predict: { q: 'Two doors are the same size. Door 1 is open 30°. Door 2 is open 70°. Which door’s outside edge is farther from the door frame?', c: ['Door 1', 'Door 2', 'They are the same distance'], a: 1,
      why: 'Door 2. Same two “arms” (the door and the frame), bigger angle between them, so the gap across (the third side) is longer. That is the Hinge Theorem.' },
    challenges: [
      { text: 'Open ∠E wider than ∠B. Which third side is longer?', setup: function (S) { S.state.hm = 'hinge'; S.opts.diff = false; setHinge(S, 5, 4, 60, 40); },
        check: function (S) { var R = S.state.R; return S.state.hm === 'hinge' && R.arms && R.t2 > R.t1 + 0.5; }, hint: 'Drag F to swing arm EF open.', why: 'DF is longer than AC. Same two arms, bigger angle between them, longer third side: the Hinge Theorem.' },
      { text: 'Make the third sides equal: AC = DF.', setup: function (S) { S.state.hm = 'hinge'; S.opts.diff = false; setHinge(S, 5, 4, 40, 110); },
        check: function (S) { var R = S.state.R; return R.arms && Math.abs(R.AC - R.DF) < 0.005; }, hint: 'What has to be true about the two angles?', why: 'Then ∠B = ∠E too. With two sides and the included angle matching, the triangles are congruent by SAS.' },
      { text: 'BA = 4 and BC = 3. Turn ∠B until AC is exactly 5. What is ∠B?', setup: function (S) { S.state.hm = 'hinge'; S.opts.diff = false; S.opts.snap = true; setHinge(S, 4, 3, 60, 120); },
        check: function (S) { var st = S.state; return Math.abs(st.s1 - 4) < 0.005 && Math.abs(st.s2 - 3) < 0.005 && Math.abs(st.R.AC - 5) < 0.005; }, hint: 'Think of the 3-4-5 right triangle.', why: '∠B = 90°. A 3-4-5 triangle is a right triangle. Any angle smaller than 90° makes AC shorter than 5, and any bigger angle makes it longer.' },
      { text: 'Converse: AC = 5 and DF = 7. Which included angle is bigger? Pick your answer with the buttons under the table.', setup: function (S) { S.state.hm = 'conv'; S.opts.diff = false; setHinge(S, 5, 4, 60, 100); setLen(S, 5, 7); S.state.guess = null; },
        check: function (S) { return S.state.R.right; }, hint: 'The arms match. Which triangle has the longer third side?', why: '∠E is bigger. The arms match and DF is the longer third side, so the angle across from it is bigger: the Converse of the Hinge Theorem.' },
      { text: 'The arms can now be different (drag D). Make ∠E bigger than ∠B but DF SHORTER than AC.', setup: function (S) { S.state.hm = 'hinge'; S.opts.diff = true; setHinge(S, 5, 4, 60, 60); },
        check: function (S) { var R = S.state.R; return S.opts.diff && R.t2 > R.t1 + 0.5 && R.DF < R.AC - 0.005; }, hint: 'Drag D up to make arm ED much shorter, then open ∠E a little wider than ∠B.', why: 'When BA ≠ ED, only one pair of sides matches, so the Hinge Theorem does not apply. A bigger angle alone does not promise a longer third side.' }
    ]
  });
})();
