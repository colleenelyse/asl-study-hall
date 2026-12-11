/* asl.cool/geometry — drag-and-explore simulators (2026-12-11), built on sim.js.
   Each one: GEO.labs.<id> = GEO.sim.make({ id, u, lesson, name, blurb, view, points, draw, side, show, opts, predict, challenges, random, move }).
   Plain ES5, no backticks, no slash-star inside strings. */
(function () {
  var GEO = window.GEO, M = GEO.m, esc = GEO.sim.esc;
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  /* keep a point on a circle around c, snapped to whole degrees when Snap is on */
  function onCircle(c, r, q, snap) { var a = M.deg(M.dir(c, q)); if (snap) a = Math.round(a); return M.polar(c, r, a); }
  function angKey(c, r, p, d, shift) { var a = M.deg(M.dir(c, p)) + (d[0] + d[1]) * (shift ? 1 : 1); return M.polar(c, r, Math.round(a)); }

  /* ---------- Angle Pair Explorer (Unit 1, lesson 1.6) ---------- */
  GEO.labs.anglepairs = GEO.sim.make({
    id: 'anglepairs', u: 1, lesson: '1.6', name: 'Angle Pair Explorer',
    blurb: 'Drag the rays. Watch vertical angles stay equal, linear pairs add to 180°, and complementary angles add to 90°.',
    view: function (S) { return S.opts.cross ? [-6, 6, -5, 5] : [-6, 6, -1.4, 5.2]; }, show: ['meas', 'labels', 'marks', 'formula', 'snap', 'estimate'],
    opts: [{ k: 'cross', label: 'Two crossing lines', on: true, tip: 'Off: one angle split by a ray' }, { k: 'right', label: 'Make the big angle 90°', on: false, tip: 'Split-angle mode: the outer angle is a right angle (complementary) instead of a straight line (supplementary)' }],
    points: { A: [4, 1.5], B: [-1.2, 4] },
    handles: function (S) { return S.opts.cross ? ['A', 'B'] : ['B']; },
    handleName: function (n) { return 'Ray ' + n; },
    move: function (S, n, q, snap) {
      var O = [0, 0], a = M.deg(M.dir(O, q)); if (snap) a = Math.round(a);
      if (!S.opts.cross) { var lim = S.opts.right ? 90 : 180; a = Math.max(3, Math.min(lim - 3, ((a % 360) + 360) % 360 > 270 ? 3 : a)); }
      return M.polar(O, 4, a);
    },
    keyMove: function (S, n, d, sh) { var O = [0, 0], a = M.deg(M.dir(O, S.P[n])) + (d[0] || d[1]) * (sh ? 5 : 1) * (S.opts.snap ? 1 : 0.5); var q = M.polar(O, 4, a); return this.move(S, n, q, S.opts.snap); },
    init: function (S) { S.P.A = M.polar([0, 0], 4, 22); S.P.B = M.polar([0, 0], 4, 115); },
    draw: function (S) {
      var O = [0, 0], P = S.P, A = P.A, B = P.B, C = S.C;
      if (S.opts.cross) {
        var A2 = M.mul(A, -1), B2 = M.mul(B, -1);
        S.line(A2, A, 'a'); S.line(B2, B, 'e');
        var a1 = M.ang(A, O, B), a2 = 180 - a1;
        S.arc(A, O, B, 'b', null, { r: 34 }); S.arc(B, O, A2, 'c', null, { r: 44, n: 2 }); S.arc(A2, O, B2, 'b', null, { r: 34 }); S.arc(B2, O, A, 'c', null, { r: 44, n: 2 });
        S.dot(O, 'ink', 5); S.name('A', O); S.name('B', O); S.text(M.mul(A2, 1.08), S.opts.labels ? 'C' : '', 'ink'); S.text(M.mul(B2, 1.08), S.opts.labels ? 'D' : '', 'ink');
        S.state.a1 = a1; S.state.a2 = a2;
        return { alt: 'Two lines cross at point O, making angles of ' + Math.round(a1) + ' and ' + Math.round(a2) + ' degrees.', say: 'Angle A O B is ' + Math.round(a1) + ' degrees. Its linear pair is ' + Math.round(a2) + ' degrees.' };
      }
      var lim = S.opts.right ? 90 : 180, Cp = M.polar(O, 4, lim), A0 = M.polar(O, 4, 0), bd = M.deg(M.dir(O, B));
      if (bd < 3 || bd > lim - 3) { bd = bd < -90 || bd > lim - 3 ? lim - 3 : 3; if (bd < 3) bd = 3; P.B = B = M.polar(O, 4, bd); }
      S.ray(O, A0, 'a'); S.ray(O, Cp, 'a'); S.ray(O, B, 'e');
      var x = M.ang(A0, O, B), y = lim - x;
      S.arc(A0, O, B, 'b', null, { r: 40 }); S.arc(B, O, Cp, 'c', null, { r: 52, n: 2 });
      if (S.opts.right) S.arc(A0, O, Cp, 'mute', false, { r: 16 });
      S.dot(O, 'ink', 5); if (S.opts.labels) { S.text(M.add(A0, [0.3, -0.35]), 'A', 'ink'); S.text(M.add(Cp, S.opts.right ? [0.35, 0.2] : [-0.3, -0.35]), 'C', 'ink'); S.text(M.add(O, [0.1, -0.45]), 'O', 'ink'); S.name('B', O); }
      S.state.x = x; S.state.y = y;
      return { alt: 'Angle A O C is split by ray O B into ' + Math.round(x) + ' and ' + Math.round(y) + ' degrees.', say: Math.round(x) + ' degrees plus ' + Math.round(y) + ' degrees makes ' + lim + ' degrees.' };
    },
    side: function (S) {
      var st = S.state, h = '';
      if (S.opts.cross) {
        h += '<table><tr><th>Angle</th><th>Size</th></tr>' +
          '<tr><td>∠AOB</td><td>' + S.num(S.deg(st.a1)) + '</td></tr><tr><td>∠BOC</td><td>' + S.num(S.deg(st.a2)) + '</td></tr>' +
          '<tr><td>∠COD</td><td>' + S.num(S.deg(st.a1)) + '</td></tr><tr><td>∠DOA</td><td>' + S.num(S.deg(st.a2)) + '</td></tr></table>';
        h += '<p><b>Vertical angles</b> (across from each other): ∠AOB and ∠COD are equal. So are ∠BOC and ∠DOA.</p>';
        h += '<p><b>Linear pair</b> (side by side on a line): ∠AOB + ∠BOC = ' + S.num(S.deg(st.a1)) + ' + ' + S.num(S.deg(st.a2)) + ' = 180°.</p>';
        if (S.opts.formula) h += '<p class="rule">Vertical angles are congruent. Angles in a linear pair are supplementary (they add to 180°).</p>';
        if (Math.abs(st.a1 - 90) < 0.5) h += '<p class="chok">All four angles are 90°: the lines are perpendicular.</p>';
      } else {
        var lim = S.opts.right ? 90 : 180, kind = S.opts.right ? 'complementary' : 'supplementary';
        h += '<p class="big">' + S.num(S.deg(st.x)) + ' + ' + S.num(S.deg(st.y)) + ' = ' + lim + '°</p>';
        h += '<p>∠AOB and ∠BOC are <b>adjacent</b> (they share ray OB) and <b>' + kind + '</b> (they add to ' + lim + '°).</p>';
        if (S.opts.formula) h += '<p class="rule">' + (S.opts.right ? 'Complementary angles add to 90°. The complement of x° is (90 − x)°.' : 'Supplementary angles add to 180°. The supplement of x° is (180 − x)°. Adjacent supplementary angles on a line form a linear pair.') + '</p>';
      }
      return h;
    },
    predict: { q: 'Two lines cross. One angle is 30°. What is the angle straight across from it?', c: ['30°', '60°', '150°', '330°'], a: 0, why: 'Vertical angles (straight across) are always equal, so it is also 30°. The angles beside it are 150°.' },
    challenges: [
      { text: 'Crossing lines: make ∠AOB exactly 40°.', setup: function (S) { S.opts.cross = true; }, check: function (S) { return S.opts.cross && Math.abs(S.state.a1 - 40) < 0.5; }, hint: 'Drag ray A or ray B. Turn on Measurements if they are hidden.', why: 'Its vertical angle ∠COD is 40° too, and the other two are 140°.' },
      { text: 'Crossing lines: make the lines perpendicular.', check: function (S) { return S.opts.cross && Math.abs(S.state.a1 - 90) < 0.5; }, hint: 'Perpendicular lines make four equal angles.', why: 'Every angle is 90°.' },
      { text: 'Turn off "Two crossing lines," turn on "Make the big angle 90°," and make the two angles complementary with one of them 25°.', check: function (S) { return !S.opts.cross && S.opts.right && (Math.abs(S.state.x - 25) < 0.5 || Math.abs(S.state.y - 25) < 0.5); }, hint: 'Use the Show panel switches first, then drag ray B.', why: 'Its complement is 65°, because 25 + 65 = 90.' },
      { text: 'Turn off "Make the big angle 90°" and make a linear pair where one angle is twice the other.', check: function (S) { return !S.opts.cross && !S.opts.right && (Math.abs(S.state.x - 120) < 0.5 || Math.abs(S.state.x - 60) < 0.5); }, hint: 'x + 2x = 180. What is x?', why: '60° and 120°: 60 + 120 = 180, and 120 is twice 60.' }
    ]
  });
})();
