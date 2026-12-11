/* asl.cool/geometry — more drag-and-explore simulators (2026-12-11), built on sim.js.
   Are They Parallel? (3.3), Slope Lab (3.5), and Mirror Line (4.2).
   Plain ES5, no backticks, no slash-star inside strings. Coordinates are math-style (y goes UP). */
(function () {
  var GEO = window.GEO, M = GEO.m;
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function isInt(v) { return Math.abs(v - Math.round(v)) < 1e-9; }
  function same(a, b) { return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9; }
  function minus(s) { return String(s).replace(/-/g, '−'); }
  /* a number with up to 2 decimals (for slopes, which need more than whole numbers) */
  function dec(v, places) { var f = Math.pow(10, places == null ? 2 : places), r = Math.round(v * f) / f; if (r === 0) r = 0; return minus(r); }
  /* fraction n/d in lowest terms, sign on top */
  function frac(n, d) { n = Math.round(n); d = Math.round(d); if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function fracTxt(f) { return f.d === 1 ? minus(f.n) : minus(f.n) + '/' + f.d; }
  /* a stacked fraction for the side panel */
  function fracHtml(f) {
    if (f.d === 1) return minus(f.n);
    return (f.n < 0 ? '−' : '') + '<span style="display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.82em;line-height:1.1;margin:0 2px"><span style="border-bottom:2px solid currentColor;padding:0 3px">' + Math.abs(f.n) + '</span><span>' + f.d + '</span></span>';
  }
  /* whole-number snapping that keeps the point a full unit inside the view */
  function gridMove(S, q, snap, V) {
    var x = q[0], y = q[1];
    if (snap) { x = Math.round(x); y = Math.round(y); }
    return [clamp(x, Math.ceil(V[0] + 0.5), Math.floor(V[1] - 0.5)), clamp(y, Math.ceil(V[2] + 0.5), Math.floor(V[3] - 0.5))];
  }

  /* everything about the line through p1 and p2, read left to right */
  function lineInfo(p1, p2) {
    var L = p1, R = p2, swap = false;
    if (p2[0] < p1[0] - 1e-9 || (Math.abs(p2[0] - p1[0]) < 1e-9 && p2[1] < p1[1])) { L = p2; R = p1; swap = true; }
    var rise = R[1] - L[1], run = R[0] - L[0], o = { L: L, R: R, swap: swap, rise: rise, run: run };
    o.ints = isInt(p1[0]) && isInt(p1[1]) && isInt(p2[0]) && isInt(p2[1]);
    o.vert = Math.abs(run) < 1e-9; o.horiz = Math.abs(rise) < 1e-9;
    if (o.ints) { o.rise = rise = Math.round(rise); o.run = run = Math.round(run); }
    if (o.vert) { o.slopeTxt = 'undefined'; o.eqTxt = 'x = ' + (o.ints ? minus(Math.round(L[0])) : dec(L[0])); o.eqHtml = o.eqTxt; return o; }
    o.m = rise / run; o.b = L[1] - o.m * L[0];
    var mT, mH, bT;
    if (o.ints) {
      o.f = frac(rise, run); o.bf = frac(L[1] * run - rise * L[0], run);
      mT = fracTxt(o.f); mH = fracHtml(o.f); o.slopeTxt = mT; o.slopeHtml = mH;
      var bAbs = { n: Math.abs(o.bf.n), d: o.bf.d };
      bT = o.bf.n === 0 ? '' : (o.bf.n < 0 ? ' − ' : ' + ');
      var xT = o.f.n === 0 ? '' : (o.f.n === 1 && o.f.d === 1 ? 'x' : o.f.n === -1 && o.f.d === 1 ? '−x' : (o.f.d === 1 ? mT : '(' + mT + ')') + 'x');
      var xH = o.f.n === 0 ? '' : (o.f.n === 1 && o.f.d === 1 ? '<i>x</i>' : o.f.n === -1 && o.f.d === 1 ? '−<i>x</i>' : mH + '<i>x</i>');
      if (!xT) { o.eqTxt = 'y = ' + fracTxt(o.bf); o.eqHtml = '<i>y</i> = ' + fracHtml(o.bf); }
      else { o.eqTxt = 'y = ' + xT + (bT ? bT + fracTxt(bAbs) : ''); o.eqHtml = '<i>y</i> = ' + xH + (bT ? bT + fracHtml(bAbs) : ''); }
    } else {
      o.slopeTxt = dec(o.m); o.slopeHtml = o.slopeTxt;
      var mm = Math.round(o.m * 100) / 100, bb = Math.round(o.b * 100) / 100;
      var xs = mm === 0 ? '' : mm === 1 ? 'x' : mm === -1 ? '−x' : dec(mm) + 'x';
      o.eqTxt = 'y = ' + (xs ? xs + (bb === 0 ? '' : (bb < 0 ? ' − ' : ' + ') + dec(Math.abs(bb))) : dec(bb));
      o.eqHtml = o.eqTxt.replace(/x/g, '<i>x</i>').replace('y =', '<i>y</i> =');
    }
    return o;
  }
  /* a short name for the line through a and b: "the x-axis", "y = x", "x = 2", "y = (1/2)x + 3" */
  function lineName(a, b) {
    var z = function (v) { return Math.abs(v) < 1e-9; };
    if (z(a[1]) && z(b[1])) return { name: 'the x-axis', kind: 'xaxis' };
    if (z(a[0]) && z(b[0])) return { name: 'the y-axis', kind: 'yaxis' };
    if (z(a[0] - a[1]) && z(b[0] - b[1])) return { name: 'the line y = x', kind: 'yx' };
    if (z(a[0] + a[1]) && z(b[0] + b[1])) return { name: 'the line y = −x', kind: 'ynx' };
    var li = lineInfo(a, b);
    if (li.vert) return { name: 'the line ' + li.eqTxt, kind: 'vert', h: a[0] };
    if (li.horiz) return { name: 'the line ' + li.eqTxt, kind: 'horiz', k: a[1] };
    return { name: 'the line ' + li.eqTxt, kind: 'slant' };
  }

  /* =====================================================================
     1. Are They Parallel? (Unit 3, lesson 3.3)
     Line m crosses transversal t at G, line n crosses it at H.
     Angles at G: 1 above-left, 2 above-right, 3 below-left, 4 below-right; 5 to 8 the same at H.
     ===================================================================== */
  var PAIRS = {
    corr: { name: 'Corresponding angles', short: 'corresponding', list: [[1, 5], [2, 6], [3, 7], [4, 8]], add: false, conv: 'Corresponding Angles Converse',
      where: 'They sit in the same corner at each crossing.', rule: 'Corresponding Angles Converse: if two lines are cut by a transversal so the corresponding angles are congruent, then the lines are parallel.' },
    altint: { name: 'Alternate interior angles', short: 'alternate interior', list: [[3, 6], [4, 5]], add: false, conv: 'Alternate Interior Angles Converse',
      where: 'They are between the two lines, on opposite sides of the transversal.', rule: 'Alternate Interior Angles Converse: if two lines are cut by a transversal so the alternate interior angles are congruent, then the lines are parallel.' },
    altext: { name: 'Alternate exterior angles', short: 'alternate exterior', list: [[1, 8], [2, 7]], add: false, conv: 'Alternate Exterior Angles Converse',
      where: 'They are outside the two lines, on opposite sides of the transversal.', rule: 'Alternate Exterior Angles Converse: if two lines are cut by a transversal so the alternate exterior angles are congruent, then the lines are parallel.' },
    consec: { name: 'Consecutive interior angles', short: 'consecutive interior', list: [[3, 5], [4, 6]], add: true, conv: 'Consecutive Interior Angles Converse',
      where: 'They are between the two lines, on the same side of the transversal (also called same-side interior).', rule: 'Consecutive Interior Angles Converse: if two lines are cut by a transversal so the consecutive interior angles are supplementary (add to 180°), then the lines are parallel.' }
  };
  var PAIR_ORDER = ['corr', 'altint', 'altext', 'consec'];
  var GR = 2.2, AR = 3.6, TR = 4.1; // G and H sit 2.2 from the center; handles 3.6 and 4.1 out
  function apPlace(S) {
    var g = S.state.g, O = [0, 0];
    var G = M.polar(O, GR, g.t), H = M.polar(O, -GR, g.t);
    S.P.T[0] = M.polar(O, TR, g.t)[0]; S.P.T[1] = M.polar(O, TR, g.t)[1];
    var A = M.polar(G, AR, g.a), B = M.polar(H, AR, g.b);
    S.P.A[0] = A[0]; S.P.A[1] = A[1]; S.P.B[0] = B[0]; S.P.B[1] = B[1];
  }
  function apSet(S, t, a, b) { S.state.g = { t: t, a: a, b: b }; apPlace(S); }
  function wrap180(a) { while (a > 90) a -= 180; while (a < -90) a += 180; return a; }
  /* the shown angle, rounded the way the student chose, as a number */
  function shown(S, v) { return parseFloat(S.fmt(v).replace('−', '-')); }
  /* true when the rounding hides part of the number */
  function rounded(S, v) { return Math.abs(shown(S, v) - v) > 1e-9; }
  /* the chosen rounding, but never hide that a number is not whole (slopes need it) */
  function exact(S, v) { return rounded(S, v) ? dec(v, 2) : S.fmt(v); }

  GEO.labs.areparallel = GEO.sim.make({
    id: 'areparallel', u: 3, lesson: '3.3', name: 'Are They Parallel?',
    blurb: 'Tilt the lines. Pick an angle pair and see if it matches. When the angles match, the lines are parallel.',
    view: [-7, 7, -5, 5], show: ['meas', 'labels', 'marks', 'formula', 'snap', 'estimate'],
    opts: [{ k: 'nums', label: 'Angle numbers', on: true, tip: 'Number all 8 angles' }],
    points: { T: [0, 4.1], A: [3.6, 2.2], B: [3.6, -2.2] },
    handleName: function (n) { return { T: 'Transversal t', A: 'Line m', B: 'Line n' }[n] || n; },
    init: function (S, rand) {
      if (!S.state.pair) { S.state.pair = 'corr'; S.state.pi = 1; }
      if (rand) apSet(S, rnd(60, 120), rnd(-25, 25), rnd(-25, 25)); else apSet(S, 64, 0, -8);
    },
    random: function () { return { T: [0, 4.1], A: [3.6, 2.2], B: [3.6, -2.2] }; },
    move: function (S, n, q, snap) {
      var g = S.state.g, O = [0, 0], a;
      if (n === 'T') { a = M.deg(M.dir(O, q)); if (a < 0) a += 180; if (snap) a = Math.round(a); g.t = clamp(a, 55, 125); }
      else { var V = n === 'A' ? M.polar(O, GR, g.t) : M.polar(O, -GR, g.t); a = wrap180(M.deg(M.dir(V, q))); if (snap) a = Math.round(a); g[n === 'A' ? 'a' : 'b'] = clamp(a, -35, 35); }
      apPlace(S); return S.P[n].slice();
    },
    keyMove: function (S, n, d, sh) {
      var g = S.state.g, step = (S.opts.snap ? 1 : 0.5) * (sh ? 5 : 1), dir = (d[0] || d[1]) > 0 ? 1 : -1;
      if (n === 'T') { g.t = clamp(g.t + (d[0] ? -dir : dir) * step, 55, 125); if (S.opts.snap) g.t = Math.round(g.t); }
      else { var k = n === 'A' ? 'a' : 'b'; g[k] = clamp(g[k] + dir * step, -35, 35); if (S.opts.snap) g[k] = Math.round(g[k]); }
      apPlace(S); return S.P[n].slice();
    },
    draw: function (S) {
      var g = S.state.g, O = [0, 0], st = S.state, pr = PAIRS[st.pair];
      var G = M.polar(O, GR, g.t), H = M.polar(O, -GR, g.t);
      var um = M.polar([0, 0], 1, g.a), un = M.polar([0, 0], 1, g.b), v = M.polar([0, 0], 1, g.t);
      var top = shown(S, g.t - g.a), bot = shown(S, g.t - g.b); // angle 2 and angle 6
      var meas = [180 - top, top, top, 180 - top, 180 - bot, bot, bot, 180 - bot];
      var par = top === bot;
      st.meas = meas; st.par = par; st.top = top; st.bot = bot;
      S.line(G, M.add(G, um), 'a'); S.line(H, M.add(H, un), 'e'); S.line(H, G, 'b');
      /* the rays out of each crossing: [first ray, second ray] for angles 1 to 8 */
      function rays(V, u) { var L = M.sub(V, u), R = M.add(V, u), U = M.add(V, v), D = M.sub(V, v); return [[L, U], [U, R], [D, L], [R, D]]; }
      var all = rays(G, um).concat(rays(H, un)), cur = pr.list[(st.pi - 1) % pr.list.length], sc = S.sc();
      for (var i = 0; i < 8; i++) {
        var k = i + 1, V = i < 4 ? G : H, r = all[i], hot = k === cur[0] || k === cur[1];
        var bis = M.unit(M.add(M.unit(M.sub(r[0], V)), M.unit(M.sub(r[1], V))));
        if (hot) S.arc(r[0], V, r[1], 'c', false, { r: 26, fill: true });
        if (S.opts.nums || hot) S.text(M.add(V, M.mul(bis, (hot ? 40 : 34) / sc)), String(k), hot ? 'c' : 'mute', { size: hot ? 18 : 15 });
        if (hot && S.opts.meas) S.text(M.add(V, M.mul(bis, 66 / sc)), S.num(S.deg(meas[i])), 'c', { size: 15 });
      }
      if (par && !S.hidden()) { S.arrows(M.add(G, M.mul(um, 2.6)), M.add(G, M.mul(um, 3.2)), 1, 'a'); S.arrows(M.add(H, M.mul(un, 2.6)), M.add(H, M.mul(un, 3.2)), 1, 'e'); }
      S.dot(G, 'ink', 4); S.dot(H, 'ink', 4);
      if (S.opts.labels) {
        S.text(M.add(M.sub(G, M.mul(um, 4.6)), [0, 0.4]), 'm', 'a', { size: 19 });
        S.text(M.add(M.sub(H, M.mul(un, 4.6)), [0, 0.4]), 'n', 'e', { size: 19 });
        S.text(M.add(M.polar(O, -3.9, g.t), [0.45, 0]), 't', 'b', { size: 19 });
      }
      var a = meas[cur[0] - 1], b = meas[cur[1] - 1];
      return { alt: 'Lines m and n are cut by transversal t, making angles 1 to 8. Angle ' + cur[0] + ' is ' + Math.round(a) + ' degrees and angle ' + cur[1] + ' is ' + Math.round(b) + ' degrees. ' + (par ? 'The lines are parallel.' : 'The lines are not parallel.'),
        say: 'Angle ' + cur[0] + ' is ' + Math.round(a) + ' degrees. Angle ' + cur[1] + ' is ' + Math.round(b) + ' degrees. ' + (par ? 'The lines are parallel.' : 'Not parallel.') };
    },
    action: function (S, a) {
      if (a.indexOf('ap-') === 0) { S.state.pair = a.slice(3); S.state.pi = 1; return true; }
      if (a === 'apnext') { S.state.pi = S.state.pi % PAIRS[S.state.pair].list.length + 1; return true; }
      return false;
    },
    side: function (S) {
      var st = S.state, pr = PAIRS[st.pair], meas = st.meas, cur = pr.list[(st.pi - 1) % pr.list.length];
      var a = meas[cur[0] - 1], b = meas[cur[1] - 1], h = '';
      h += '<div class="chips" role="group" aria-label="Angle pair">' + PAIR_ORDER.map(function (k) { var on = k === st.pair; return '<button class="k-btn ' + (on ? 'k-primary' : 'k-secondary') + '" type="button" data-a="ap-' + k + '" aria-pressed="' + on + '">' + PAIRS[k].name + '</button>'; }).join('') + '</div>';
      h += '<p>' + pr.where + '</p>';
      h += '<p class="big">∠' + cur[0] + ' = ' + S.num(S.deg(a)) + ', ∠' + cur[1] + ' = ' + S.num(S.deg(b)) + '</p>';
      if (S.hidden()) h += '<p><b>Estimate first:</b> ' + (pr.add ? 'do these two angles add to 180°?' : 'are these two angles the same size?') + ' Are the lines parallel? Then tap Reveal the Numbers.</p>';
      else if (pr.add) {
        h += '<p>Add them: ' + S.num(S.deg(a)) + ' + ' + S.num(S.deg(b)) + ' = <b>' + S.num(S.deg(a + b)) + '</b>. ';
        h += st.par ? 'They are <b>supplementary</b>, so <b>m ∥ n</b> by the <b>' + pr.conv + '</b>.</p>' : 'That is not 180°, so these lines are <b>not parallel</b>.</p>';
      } else {
        h += st.par ? '<p>They are <b>congruent</b> (the same size), so <b>m ∥ n</b> by the <b>' + pr.conv + '</b>.</p>' : '<p>They are <b>not congruent</b> (not the same size), so these lines are <b>not parallel</b>.</p>';
      }
      h += '<button class="k-btn k-tertiary" type="button" data-a="apnext">Show the Next Pair (' + st.pi + ' of ' + pr.list.length + ')</button>';
      h += '<table><tr><th>At line m</th><th>Size</th><th>At line n</th><th>Size</th></tr>';
      for (var i = 0; i < 4; i++) h += '<tr><td>∠' + (i + 1) + '</td><td>' + S.num(S.deg(meas[i])) + '</td><td>∠' + (i + 5) + '</td><td>' + S.num(S.deg(meas[i + 4])) + '</td></tr>';
      h += '</table>';
      if (st.par && !S.hidden()) h += '<p class="chok">The lines are parallel (m ∥ n). The arrows on the lines show it.</p>';
      h += '<p class="mute">Vertical angles, like ∠1 and ∠4, are always equal, parallel or not. That is why they can never prove two lines are parallel.</p>';
      if (S.opts.formula) h += '<p class="rule">' + pr.rule + '</p>';
      return h;
    },
    predict: { q: 'Line m makes ∠2 = 70°. Line n makes ∠6 = 64°. (They are corresponding angles.) Are lines m and n parallel?', c: ['Yes', 'No', 'You can’t tell'], a: 1,
      why: 'Corresponding angles must be congruent for the lines to be parallel. 70° and 64° are different, so line n is tilted a little and the lines will cross somewhere.' },
    challenges: [
      { text: 'Make the alternate interior angles congruent (∠3 and ∠6 the same size).', setup: function (S) { S.state.pair = 'altint'; S.state.pi = 1; apSet(S, 70, 0, 12); },
        check: function (S) { return S.state.par; }, hint: 'Drag the dot on line n (or line m) until ∠3 and ∠6 show the same number.', why: 'Congruent alternate interior angles mean m ∥ n by the Alternate Interior Angles Converse.' },
      { text: 'Make the consecutive interior angles ∠4 and ∠6 add to 180°.', setup: function (S) { S.state.pair = 'consec'; S.state.pi = 2; apSet(S, 110, 10, -6); },
        check: function (S) { return S.state.par; }, hint: 'Watch the sum in the side panel. Tilt line n until it says 180°.', why: 'Supplementary consecutive interior angles mean m ∥ n by the Consecutive Interior Angles Converse.' },
      { text: 'Keep the lines parallel and make ∠1 = 120°.', setup: function (S) { S.state.pair = 'corr'; S.state.pi = 1; apSet(S, 80, 5, -5); },
        check: function (S) { return S.state.par && Math.abs(S.state.meas[0] - 120) < 1e-6; }, hint: '∠1 and ∠2 make a straight line, so ∠2 must be 60°. Tilt the transversal, then line up line n again.', why: '∠1 = 120°, so ∠5 = 120° too (corresponding), and ∠2 = ∠6 = 60°.' },
      { text: 'Make transversal t perpendicular to both lines.', setup: function (S) { S.state.pair = 'corr'; S.state.pi = 2; apSet(S, 70, 10, -10); },
        check: function (S) { return Math.abs(S.state.top - 90) < 1e-6 && Math.abs(S.state.bot - 90) < 1e-6; }, hint: 'All 8 angles should be 90°. A small square shows a right angle when Marks is on.', why: 'Two lines perpendicular to the same line are parallel (Lines Perpendicular to a Transversal Theorem).' },
      { text: 'Trick question: make the lines NOT parallel, but keep the vertical angles ∠1 and ∠4 equal.', setup: function (S) { S.state.pair = 'corr'; S.state.pi = 1; apSet(S, 75, 0, 0); },
        check: function (S) { return !S.state.par; }, hint: 'Just tilt one line. Then look at ∠1 and ∠4 in the table.', why: 'Vertical angles are ALWAYS congruent, even when the lines are not parallel. So they tell you nothing about parallel lines.' }
    ]
  });

  /* =====================================================================
     2. Slope Lab (Unit 3, lesson 3.5)
     ===================================================================== */
  var SV = [-8, 8, -6, 6];
  function stepsDraw(S, li, col) {
    if (li.vert) { S.seg(li.L, li.R, col, { w: 2, dash: '7 6', op: 0.9 }); return; }
    var K = [li.R[0], li.L[1]];
    if (!li.horiz) {
      S.seg(li.L, K, col, { w: 2, dash: '7 6', op: 0.9 }); S.seg(K, li.R, col, { w: 2, dash: '7 6', op: 0.9 });
      if (li.ints) { // the staircase of small equal steps
        var gg = gcd(li.rise, li.run);
        if (gg > 1 && gg <= 12) { var sx = li.run / gg, sy = li.rise / gg, p = li.L; for (var i = 0; i < gg; i++) { var q = [p[0] + sx, p[1]], r = [p[0] + sx, p[1] + sy]; S.seg(p, q, col, { w: 1.5, dash: '2 4', op: 0.8 }); S.seg(q, r, col, { w: 1.5, dash: '2 4', op: 0.8 }); p = r; } }
      }
    }
    var sc = S.sc();
    if (!li.horiz || li.run) {
      var mid = M.mid(li.L, K), off = li.rise > 0 ? -18 : 18;
      if (!li.horiz) S.text([mid[0], mid[1] + off / sc], S.num('run ' + exact(S, li.run)), col, { size: 14 });
      else S.text([mid[0], mid[1] - 18 / sc], S.num('run ' + exact(S, li.run) + ', rise 0'), col, { size: 14 });
    }
    if (!li.horiz) { var m2 = M.mid(K, li.R), edge = li.R[0] > SV[1] - 3; S.text([m2[0] + (edge ? -10 : 10) / sc, m2[1]], S.num('rise ' + exact(S, li.rise)), col, { size: 14, anchor: edge ? 'end' : 'start' }); }
  }
  function slopeWords(S, li, n1, n2) {
    var a = li.swap ? n2 : n1, b = li.swap ? n1 : n2;
    if (li.vert) return 'From ' + a + ' to ' + b + ' you only go up ' + S.num(exact(S, Math.abs(li.rise))) + '. The run is 0, and you cannot divide by 0, so the slope is <b>undefined</b>. The line is vertical.';
    if (li.horiz) return 'From ' + a + ' to ' + b + ' you go right ' + S.num(exact(S, li.run)) + ' and do not go up at all. The rise is 0, so the slope is 0 ÷ ' + S.num(exact(S, li.run)) + ' = <b>0</b>. The line is horizontal.';
    var s = 'Going left to right, from ' + a + ' to ' + b + ', you go ' + (li.rise > 0 ? 'up ' : 'down ') + S.num(exact(S, Math.abs(li.rise))) + ' and right ' + S.num(exact(S, li.run)) + '. ';
    s += li.rise > 0 ? 'The line goes uphill, so the slope is <b>positive</b>.' : 'The line goes downhill, so the slope is <b>negative</b>.';
    if (li.ints) { var gg = gcd(li.rise, li.run); if (gg > 1) s += ' That is ' + S.num(String(gg)) + ' small steps of ' + (li.rise > 0 ? 'up ' : 'down ') + S.num(String(Math.abs(li.f.n))) + ', right ' + S.num(String(li.f.d)) + '.'; }
    return s;
  }
  function slopeBig(S, li) {
    if (li.vert) return 'slope = ' + S.num(exact(S, li.rise)) + ' ÷ 0 = <b>undefined</b>';
    var s = 'slope = ' + S.num(li.ints ? fracHtml({ n: li.rise, d: li.run }) : exact(S, li.rise) + ' ÷ ' + exact(S, li.run));
    if (li.ints) { if (li.f.n !== li.rise || li.f.d !== li.run) s += ' = ' + S.num(fracHtml(li.f)); if (li.f.d !== 1) s += ' ≈ ' + S.num(dec(li.m)); }
    else s += ' ≈ ' + S.num(dec(li.m));
    return s;
  }
  function relation(l1, l2, P) {
    var v1 = M.sub(P.B, P.A), v2 = M.sub(P.D, P.C), n1 = Math.hypot(v1[0], v1[1]), n2 = Math.hypot(v2[0], v2[1]);
    var cross = (v1[0] * v2[1] - v1[1] * v2[0]) / (n1 * n2), dot = (v1[0] * v2[0] + v1[1] * v2[1]) / (n1 * n2), tol = l1.ints && l2.ints ? 1e-12 : 0.004;
    if (Math.abs(cross) < tol) { var w = M.sub(P.C, P.A), c2 = (v1[0] * w[1] - v1[1] * w[0]) / n1; return Math.abs(c2) < (l1.ints && l2.ints ? 1e-9 : 0.02) ? 'same' : 'par'; }
    if (Math.abs(dot) < tol) return 'perp';
    return 'neither';
  }
  GEO.labs.slope = GEO.sim.make({
    id: 'slope', defaults: { coords: true }, u: 3, lesson: '3.5', name: 'Slope Lab',
    blurb: 'Drag two points to make a line. Count the rise and the run, then add a second line that is parallel or perpendicular.',
    view: SV, axes: true, show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'estimate'],
    opts: [{ k: 'steps', label: 'Rise and run steps', on: true, tip: 'The dashed right triangle that shows the rise and the run' },
      { k: 'eq', label: 'Show equation', on: true, tip: 'The equation y = mx + b of each line' },
      { k: 'second', label: 'Second line', on: false, tip: 'Add line 2 (points C and D) and compare the slopes' }],
    points: { A: [-3, -2], B: [3, 2], C: [-4, 3], D: [2, -1] },
    handles: function (S) { return S.opts.second ? ['A', 'B', 'C', 'D'] : ['A', 'B']; },
    random: function () {
      function two() { var a, b; do { a = [rnd(-6, 6), rnd(-4, 4)]; b = [rnd(-6, 6), rnd(-4, 4)]; } while (M.d(a, b) < 3); return [a, b]; }
      var p = two(), q = two(); return { A: p[0], B: p[1], C: q[0], D: q[1] };
    },
    move: function (S, n, q, snap) {
      var r = gridMove(S, q, snap, SV), other = { A: 'B', B: 'A', C: 'D', D: 'C' }[n];
      if (M.d(r, S.P[other]) < 0.05) return S.P[n].slice(); // two points must be different
      return r;
    },
    draw: function (S) {
      var P = S.P, st = S.state, l1 = lineInfo(P.A, P.B), two = S.opts.second, l2 = two ? lineInfo(P.C, P.D) : null, sc = S.sc();
      st.l1 = l1; st.l2 = l2; st.rel = two ? relation(l1, l2, P) : null;
      if (S.opts.steps) { stepsDraw(S, l1, 'b'); if (two) stepsDraw(S, l2, 'd'); }
      S.line(P.A, P.B, 'a'); if (two) S.line(P.C, P.D, 'c', st.rel === 'same' ? { dash: '10 8' } : null);
      if (st.rel === 'perp' && !S.hidden()) {
        var X = M.meet(P.A, P.B, P.C, P.D);
        if (X && X[0] > SV[0] && X[0] < SV[1] && X[1] > SV[2] && X[1] < SV[3]) S.arc(M.add(X, M.unit(M.sub(P.B, P.A))), X, M.add(X, M.unit(M.sub(P.D, P.C))), 'ink', false, { r: 20 });
      }
      if (st.rel === 'par' && !S.hidden()) { var u1 = M.unit(M.sub(P.B, P.A)), u2 = M.unit(M.sub(P.D, P.C)); if (u1[0] * u2[0] + u1[1] * u2[1] < 0) u2 = M.mul(u2, -1); S.arrows(M.sub(M.mid(P.A, P.B), M.mul(u1, 1.4)), M.add(M.mid(P.A, P.B), M.mul(u1, -0.8)), 1, 'a'); S.arrows(M.sub(M.mid(P.C, P.D), M.mul(u2, 1.4)), M.add(M.mid(P.C, P.D), M.mul(u2, -0.8)), 1, 'c'); }
      ['A', 'B'].concat(two ? ['C', 'D'] : []).forEach(function (n) { S.name(n); });
      if (S.opts.meas && sc >= 28) { // on a phone the side panel shows the slopes instead
        var lab = function (li, p1, p2, col, nm, t) { var mid = M.add(li.L, M.mul(M.sub(li.R, li.L), t)), d = M.unit(M.sub(p2, p1)), nn = [-d[1], d[0]]; if (nn[1] < 0) nn = M.mul(nn, -1); S.text(M.add(mid, M.mul(nn, 24 / sc)), nm + ': m = ' + S.num(li.slopeTxt), col, { size: 15 }); };
        lab(l1, P.A, P.B, 'a', two ? 'line 1' : 'slope', two ? 0.72 : 0.5); if (two) lab(l2, P.C, P.D, 'c', 'line 2', 0.28);
      }
      var say = 'Line 1 slope ' + (l1.vert ? 'undefined' : l1.slopeTxt.replace('/', ' over ')) + '.';
      if (two) say += ' Line 2 slope ' + (l2.vert ? 'undefined' : l2.slopeTxt.replace('/', ' over ')) + '. ' + { par: 'Parallel.', perp: 'Perpendicular.', neither: 'Neither.', same: 'Same line.' }[st.rel];
      return { alt: 'A coordinate grid. Line 1 goes through A and B with slope ' + l1.slopeTxt + '.' + (two ? ' Line 2 goes through C and D with slope ' + l2.slopeTxt + '.' : ''), say: say };
    },
    side: function (S) {
      var P = S.P, st = S.state, l1 = st.l1, l2 = st.l2, h = '';
      var pt = function (n) { return n + '(' + S.num(exact(S, P[n][0])) + ', ' + S.num(exact(S, P[n][1])) + ')'; };
      h += '<p><b>' + (l2 ? 'Line 1: ' : 'Your line: ') + '</b>' + pt('A') + ' and ' + pt('B') + '</p>';
      h += '<p class="big">' + slopeBig(S, l1) + '</p>';
      h += '<p>' + slopeWords(S, l1, 'A', 'B') + '</p>';
      if (S.opts.eq) h += '<p>Equation: <b>' + S.num(l1.eqHtml) + '</b></p>';
      if (l2) {
        h += '<p><b>Line 2: </b>' + pt('C') + ' and ' + pt('D') + '</p>';
        h += '<p class="big">' + slopeBig(S, l2) + '</p>';
        if (S.opts.eq) h += '<p>Equation: <b>' + S.num(l2.eqHtml) + '</b></p>';
        var s1 = l1.vert ? 'undefined' : S.num(l1.slopeHtml), s2 = l2.vert ? 'undefined' : S.num(l2.slopeHtml);
        if (S.hidden()) h += '<p><b>Estimate first:</b> are the lines parallel, perpendicular, or neither? Then tap Reveal the Numbers.</p>';
        else if (st.rel === 'same') h += '<p class="chno">These are the same line: all four points are on it. Move C or D off line 1.</p>';
        else if (st.rel === 'par') h += '<p class="chok">Parallel! ' + (l1.vert ? 'Both lines are vertical.' : 'Both slopes are ' + s1 + '.') + ' Parallel lines have the same slope.</p>';
        else if (st.rel === 'perp') {
          if (l1.vert || l2.vert) h += '<p class="chok">Perpendicular! One line is vertical and the other is horizontal, so they meet at a right angle.</p>';
          else h += '<p class="chok">Perpendicular! ' + s1 + ' × ' + (l2.m < 0 ? '(' + s2 + ')' : s2) + ' = ' + S.num('−1') + '. The slopes are opposite reciprocals: flip the fraction and change the sign.</p>';
        } else {
          h += '<p><b>Neither.</b> The slopes (' + s1 + ' and ' + s2 + ') are not equal';
          h += (l1.vert || l2.vert) ? ', and a vertical line is only perpendicular to a horizontal line.</p>' : ', and they do not multiply to −1' + (l1.ints && l2.ints ? ' (they multiply to ' + S.num(fracHtml(frac(l1.f.n * l2.f.n, l1.f.d * l2.f.d))) + ')' : '') + '.</p>';
        }
      } else h += '<p class="mute">Turn on <b>Second line</b> in the Show panel to compare two lines.</p>';
      if (S.opts.formula) h += '<p class="rule">slope <i>m</i> = rise ÷ run = (<i>y</i>₂ − <i>y</i>₁) ÷ (<i>x</i>₂ − <i>x</i>₁)<br><b>Slopes of Parallel Lines:</b> two nonvertical lines are parallel if and only if they have the same slope.<br><b>Slopes of Perpendicular Lines:</b> two nonvertical lines are perpendicular if and only if their slopes multiply to −1.</p>';
      return h;
    },
    predict: { q: 'Line 1 has a slope of 2. What slope does a line perpendicular to it have?', c: ['2', '−2', '1/2', '−1/2'], a: 3,
      why: 'Perpendicular slopes are opposite reciprocals: flip 2 (which is 2/1) to get 1/2, then change the sign to get −1/2. Check: 2 × (−1/2) = −1.' },
    challenges: [
      { text: 'Make line 1 have a slope of 2/3.', check: function (S) { var l = S.state.l1; return l.ints && !l.vert && l.rise * 3 === l.run * 2; }, hint: 'From one point, go right 3 and up 2 to place the other point.', why: 'Rise 2, run 3: slope = 2/3. Rise 4, run 6 works too, because 4/6 = 2/3.' },
      { text: 'Make line 1 have a slope of −2.', check: function (S) { var l = S.state.l1; return l.ints && !l.vert && l.rise === -2 * l.run; }, hint: 'Negative slope goes downhill. Go right 1 and down 2.', why: 'Down 2, right 1: slope = −2 ÷ 1 = −2.' },
      { text: 'Make line 1 vertical. What is its slope?', check: function (S) { return S.state.l1.vert; }, hint: 'Put A and B straight above each other (the same x).', why: 'The run is 0, and you cannot divide by 0, so the slope of a vertical line is undefined.' },
      { text: 'Turn on Second line. Make line 2 parallel to line 1 (but not on top of it).', setup: function (S) { S.opts.second = true; }, check: function (S) { return S.opts.second && S.state.rel === 'par'; }, hint: 'Copy line 1’s rise and run: from C, take the same steps to place D.', why: 'Parallel lines have the same slope.' },
      { text: 'Make line 2 perpendicular to line 1. Keep line 1 slanted (not flat and not straight up and down).', setup: function (S) { S.opts.second = true; }, check: function (S) { var l = S.state.l1; return S.opts.second && S.state.rel === 'perp' && !l.vert && !l.horiz; }, hint: 'If line 1 goes right 3, up 2, then line 2 goes right 2, down 3 (flip and change the sign).', why: 'Their slopes multiply to −1, like 2/3 × (−3/2) = −1.' }
    ]
  });

  /* =====================================================================
     3. Mirror Line (Unit 4, lesson 4.2)
     ===================================================================== */
  var MV = [-8, 8, -6, 6];
  function ruleFor(ln) {
    var two = function (v) { return Math.round(2 * v * 1000) / 1000; };
    switch (ln.kind) {
      case 'xaxis': return '(x, y) → (x, −y)';
      case 'yaxis': return '(x, y) → (−x, y)';
      case 'yx': return '(x, y) → (y, x)';
      case 'ynx': return '(x, y) → (−y, −x)';
      case 'vert': return '(x, y) → (' + minus(two(ln.h)) + ' − x, y)';
      case 'horiz': return '(x, y) → (x, ' + minus(two(ln.k)) + ' − y)';
    }
    return '';
  }
  function ruleWhy(ln) {
    return { xaxis: 'x stays the same and y changes sign.', yaxis: 'y stays the same and x changes sign.', yx: 'Swap x and y.', ynx: 'Swap x and y AND change both signs.',
      vert: 'y stays the same. The new x is as far past the mirror as the old x was before it.', horiz: 'x stays the same. The new y is as far past the mirror as the old y was before it.' }[ln.kind] || '';
  }
  /* the triangle for the "land A′ on the target" challenge (also used by Reset while that challenge is open) */
  function targetSetup(S) { var p = { A: [-3, 2], B: [-5, -1], C: [-1, -2], P: [3, -4], Q: [3, 4] }; for (var k in p) { S.P[k][0] = p[k][0]; S.P[k][1] = p[k][1]; } }
  GEO.labs.mirror = GEO.sim.make({
    id: 'mirror', defaults: { coords: true }, u: 4, lesson: '4.2', name: 'Mirror Line',
    blurb: 'Drag the mirror line anywhere, not just the axes. The image follows, and dotted lines show each point is just as far from the mirror as its image.',
    view: MV, axes: true, show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'estimate'],
    opts: [{ k: 'img', label: 'Image', on: true, tip: 'Show the reflected triangle A′B′C′' },
      { k: 'conn', label: 'Connect points to images', on: true, tip: 'Dotted segments from each corner to its image' },
      { k: 'rule', label: 'Show the rule', on: true, tip: 'The coordinate rule, when there is a simple one' }],
    points: { A: [-4, 1], B: [-1, 2], C: [-3, 4], P: [1, -4], Q: [1, 5] },
    handleName: function (n) { return n === 'P' || n === 'Q' ? 'Mirror point ' + n : 'Corner ' + n; },
    init: function (S) { if (S.state.target) targetSetup(S); },
    random: function () {
      var tri, ok; do { tri = [[rnd(-6, -1), rnd(-4, 4)], [rnd(-6, -1), rnd(-4, 4)], [rnd(-6, -1), rnd(-4, 4)]]; ok = Math.abs(M.area(tri)) >= 3; } while (!ok);
      var mir = [[[0, -4], [0, 4]], [[-4, 0], [4, 0]], [[-4, -4], [4, 4]], [[-4, 4], [4, -4]], [[1, -4], [1, 4]], [[-5, 2], [5, 2]], [[0, -3], [2, 3]], [[-4, -1], [4, 3]]][rnd(0, 7)];
      if (mir[0][0] === -4 && mir[0][1] === 0) tri = tri.map(function (p) { return [p[0] + 4, Math.abs(p[1]) + 1]; }); // keep it above the x-axis
      return { A: tri[0], B: tri[1], C: tri[2], P: mir[0], Q: mir[1] };
    },
    move: function (S, n, q, snap) {
      var r = gridMove(S, q, snap, MV), P = S.P;
      if (n === 'P' || n === 'Q') { if (M.d(r, P[n === 'P' ? 'Q' : 'P']) < 0.5) return P[n].slice(); return r; }
      var tri = ['A', 'B', 'C'].map(function (k) { return k === n ? r : P[k]; });
      if (Math.abs(M.area(tri)) < 0.05) return P[n].slice(); // keep a real triangle
      return r;
    },
    draw: function (S) {
      var P = S.P, st = S.state, sc = S.sc(), names = ['A', 'B', 'C'];
      var img = names.map(function (k) { return M.refl(P[k], P.P, P.Q); });
      st.img = img; st.ln = lineName(P.P, P.Q);
      var cen = M.mul(M.add(M.add(P.A, P.B), P.C), 1 / 3), icen = M.mul(M.add(M.add(img[0], img[1]), img[2]), 1 / 3), md = M.unit(M.sub(P.Q, P.P));
      S.line(P.P, P.Q, 'd', { w: 3.5 });
      if (S.opts.conn) names.forEach(function (k, i) {
        if (M.d(P[k], img[i]) < 1e-6) return;
        var F = M.foot(P[k], P.P, P.Q);
        S.seg(P[k], img[i], 'mute', { w: 2, dash: '2 6' });
        S.arc(P[k], F, M.add(F, md), 'mute', false, { r: 14 });
        S.ticks(P[k], F, i + 1, 'mute'); S.ticks(F, img[i], i + 1, 'mute');
      });
      S.poly([P.A, P.B, P.C], 'a', { fill: 'a' });
      if (S.opts.img) {
        S.poly(img, 'c', { fill: 'c', dash: '9 6' });
        img.forEach(function (p, i) { S.dot(p, 'c', 4); if (S.opts.labels) { var d = M.unit(M.sub(p, icen)); if (!d[0] && !d[1]) d = [0, 1]; S.text(M.add(p, M.mul(d, 22 / sc)), names[i] + '′', 'c'); } });
      }
      if (st.target) { S.circle(st.target, 0.35, 'f', { w: 3 }); S.text(M.add(st.target, [0, 0.75]), 'Target', 'f', { size: 14 }); }
      names.forEach(function (k) { S.name(k, cen); });
      if (S.opts.labels) { S.name('P', M.add(P.P, [md[1], -md[0]])); S.name('Q', M.add(P.Q, [md[1], -md[0]])); }
      var fm = function (p) { return '(' + S.fmt(p[0]) + ', ' + S.fmt(p[1]) + ')'; };
      return { alt: 'Triangle ABC is reflected in ' + st.ln.name + '. The image is A prime ' + fm(img[0]) + ', B prime ' + fm(img[1]) + ', C prime ' + fm(img[2]) + '.',
        say: 'Mirror: ' + st.ln.name.replace('the line ', '') + '. A prime is at ' + fm(img[0]).replace(/[()]/g, '') + '.' };
    },
    side: function (S) {
      var P = S.P, st = S.state, img = st.img, names = ['A', 'B', 'C'], h = '';
      var c = function (p) { return (rounded(S, p[0]) || rounded(S, p[1]) ? '≈ ' : '') + '(' + S.num(S.fmt(p[0])) + ', ' + S.num(S.fmt(p[1])) + ')'; };
      var L = function (v) { return (rounded(S, v) ? 'about ' : '') + S.num(S.len(v)); };
      h += '<p>Mirror line: <b>' + S.num(st.ln.name.replace('the line ', '')) + '</b></p>';
      h += '<table><tr><th>Point</th><th>Before</th><th>Image</th></tr>';
      names.forEach(function (k, i) { h += '<tr><td>' + k + ' → ' + k + '′</td><td>' + c(P[k]) + '</td><td>' + c(img[i]) + '</td></tr>'; });
      h += '</table>';
      if (S.opts.rule) {
        var r = ruleFor(st.ln);
        if (r) h += '<p class="big">' + S.num(r) + '</p><p>' + ruleWhy(st.ln) + '</p>';
        else h += '<p><b>No simple coordinate rule</b> for this slanted mirror. Use the picture: each image point is straight across the mirror, the same distance away.</p>';
      }
      var dA = M.d(P.A, M.foot(P.A, P.P, P.Q));
      h += '<p><b>Same distance:</b> A is ' + L(dA) + ' from the mirror, and so is A′. The dotted segment AA′ crosses the mirror at a right angle, so the mirror is the <b>perpendicular bisector</b> of AA′.</p>';
      h += '<p><b>Same size and shape:</b> AB is ' + L(M.d(P.A, P.B)) + ' and A′B′ is ' + L(M.d(img[0], img[1])) + '. Side lengths and angle measures do not change.</p>';
      var cw = M.area([P.A, P.B, P.C]) < 0;
      h += '<p><b>Flipped:</b> A → B → C goes ' + (cw ? 'clockwise' : 'counterclockwise') + ', but A′ → B′ → C′ goes ' + (cw ? 'counterclockwise' : 'clockwise') + '. A reflection flips the figure over, like a mirror. That is called a change in <b>orientation</b>.</p>';
      if (S.opts.formula) h += '<p class="rule">A <b>reflection</b> in a line m moves every point P to P′ so that m is the perpendicular bisector of <span style="text-decoration:overline">PP′</span>. Points on m stay where they are. A reflection is a rigid motion: lengths and angle measures stay the same.</p>';
      return h;
    },
    predict: { q: 'The point (3, 1) is reflected in the line y = x. Where does it land?', c: ['(1, 3)', '(−3, 1)', '(3, −1)', '(−1, −3)'], a: 0,
      why: 'Reflecting in y = x swaps the coordinates: (x, y) → (y, x). So (3, 1) lands on (1, 3).' },
    challenges: [
      { text: 'Reflect the triangle in the y-axis. Put P and Q on the y-axis.', setup: function (S) { S.state.target = null; }, check: function (S) { return S.state.ln.kind === 'yaxis'; }, hint: 'Points on the y-axis have x = 0, like (0, 3) and (0, −3).', why: 'Over the y-axis, (x, y) → (−x, y): y stays the same and x changes sign.' },
      { text: 'Reflect the triangle in the line y = x.', setup: function (S) { S.state.target = null; }, check: function (S) { return S.state.ln.kind === 'yx'; }, hint: 'Put P and Q on points where x and y are equal, like (−2, −2) and (3, 3).', why: 'Over y = x, (x, y) → (y, x): the coordinates swap.' },
      { text: 'Reflect the triangle in the horizontal line y = 2.', setup: function (S) { S.state.target = null; }, check: function (S) { var ln = S.state.ln; return ln.kind === 'horiz' && Math.abs(ln.k - 2) < 1e-9; }, hint: 'Put P and Q at the same height, y = 2.', why: 'Over y = 2, (x, y) → (x, 4 − y). A point 3 below the line lands 3 above it.' },
      { text: 'Move the mirror so A′ lands on the green target at (1, 4).', setup: function (S) { S.state.target = [1, 4]; targetSetup(S); },
        check: function (S) { return !!S.state.target && M.d(S.state.img[0], S.state.target) < 0.05; }, hint: 'The mirror is the perpendicular bisector of AA′. It goes through the midpoint (−1, 3) and crosses AA′ at a right angle. Try (−1, 3) and (0, 1).', why: 'The mirror y = −2x + 1 is the perpendicular bisector of the segment from A(−3, 2) to (1, 4).' },
      { text: 'Make A′ land exactly on A, so A does not move.', setup: function (S) { S.state.target = null; }, check: function (S) { return M.d(S.state.img[0], S.P.A) < 1e-6; }, hint: 'Which points stay put in a reflection?', why: 'Points on the mirror line are their own images.' }
    ]
  });
})();
