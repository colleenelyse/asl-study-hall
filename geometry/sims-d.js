/* asl.cool/geometry — simulators, part D (2026-12-11), built on sim.js:
   Segment Addition (1.2), Midpoint and Distance on a Grid (1.3), Perimeter and Area Stretcher (1.4), and Angle Maker (1.5).
   Plain ES5, no backticks, no slash-star inside strings. Coordinates are math-style (y goes UP). */
(function () {
  var GEO = window.GEO, M = GEO.m;
  GEO.labs = GEO.labs || {};
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function near(a, b) { return Math.abs(a - b) < 1e-6; }
  function isInt(v) { return Math.abs(v - Math.round(v)) < 1e-9; }
  function same(a, b) { return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function minus(s) { return String(s).replace(/-/g, '−'); }
  /* a number with up to places decimals (default 2) */
  function dec(v, places) { var f = Math.pow(10, places == null ? 2 : places), r = Math.round(v * f) / f; if (r === 0) r = 0; return minus(r); }
  function shown(S, v) { return parseFloat(S.fmt(v).replace('−', '-')); }
  /* the student's rounding, but never hide that a number is not whole (2.5 stays 2.5) */
  function ex(S, v) { v = v + 0; if (Math.abs(v) < 1e-9) v = 0; return Math.abs(shown(S, v) - v) > 1e-9 ? dec(v, 2) : S.fmt(v); }
  /* a decimal for a number that never ends (like √13): hundredths unless the student picked tenths */
  function ap(S, v) { var s = S.fmt(v); return s.indexOf('.') < 0 ? dec(v, 2) : s; }
  /* put negative numbers in parentheses when they are plugged in */
  function par(s) { return String(s).charAt(0) === '−' ? '(' + s + ')' : String(s); }
  /* √n in simplest form: n = k² × m */
  function rad(n) { n = Math.round(n); var k = 1, m = n; for (var i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; m = n / (i * i); break; } return { k: k, m: m }; }
  function radTxt(r) { if (r.m === 0) return '0'; if (r.m === 1) return String(r.k); return (r.k === 1 ? '' : r.k) + '√' + r.m; }
  function f1(v) { return Math.round(v * 10) / 10; }
  function pxs(S, p) { var q = S.px(p); return f1(q[0]) + ' ' + f1(q[1]); }
  /* whole-number snapping that keeps the point a full unit inside the view */
  function gridMove(q, snap, V) {
    var x = q[0], y = q[1];
    if (snap) { x = Math.round(x); y = Math.round(y); } else { x = Math.round(x * 10) / 10; y = Math.round(y * 10) / 10; }
    return [clamp(x, Math.ceil(V[0] + 0.5), Math.floor(V[1] - 0.5)), clamp(y, Math.ceil(V[2] + 0.5), Math.floor(V[3] - 0.5))];
  }
  /* about how wide the drawing will be, so a short figure (a segment) can be laid out in pixels */
  function estW() { var w = window.innerWidth || 1000; return w >= 900 ? Math.min(w - 40, 1160) * 0.6 - 85 : w - 80; }

  /* =====================================================================
     1. Segment Addition (Unit 1, lesson 1.2)
     A, B, C sit on a number line (y = 0). Plain mode: drag all three.
     Equation mode: A is at 0, C is at AC, and only B slides; the side panel solves for x.
     ===================================================================== */
  var EQ0 = { a1: 2, b1: 3, a2: 1, b2: 5, x: 6 }; // AB = 2x + 3, BC = x + 5, AC = 26
  function eqAB(e) { return e.a1 * e.x + e.b1; }
  function eqBC(e) { return e.a2 * e.x + e.b2; }
  function eqTot(e) { return eqAB(e) + eqBC(e); }
  function term(a, b) { var s = (a === 1 ? '' : a) + 'x'; if (b > 0) s += ' + ' + b; else if (b < 0) s += ' − ' + (-b); return s; }
  function plug(a, b, xs) { var s = a === 1 ? par(xs) : a + '(' + xs + ')'; if (b > 0) s += ' + ' + b; else if (b < 0) s += ' − ' + (-b); return s; }
  function randEq() {
    var e;
    do { e = { a1: rnd(1, 3), b1: rnd(-4, 8), a2: rnd(1, 3), b2: rnd(-4, 8), x: rnd(2, 8) }; }
    while (eqAB(e) < 3 || eqBC(e) < 3 || eqTot(e) < 12 || eqTot(e) > 30 || (e.a1 === EQ0.a1 && e.b1 === EQ0.b1 && e.a2 === EQ0.a2 && e.b2 === EQ0.b2));
    return e;
  }
  function segSpan(S) { return S.opts.xeq ? [-1.5, eqTot(S.state.eq || EQ0) + 1.5] : [-4, 13]; }
  /* switch the points when Use an equation is turned on or off */
  function segMode(S) {
    var st = S.state, P = S.P, cur = S.opts.xeq ? 'x' : 'n';
    if (st.mode === cur) return;
    if (cur === 'x') {
      if (st.mode === 'n') st.saveN = [P.A[0], P.B[0], P.C[0]];
      var e = st.eq || (st.eq = EQ0), t = eqTot(e), b0 = Math.round(t * 0.35);
      if (b0 === eqAB(e)) b0 += 2;
      P.A[0] = 0; P.B[0] = b0; P.C[0] = t;
    } else {
      var s = st.saveN || [-2, 3, 10];
      P.A[0] = s[0]; P.B[0] = s[1]; P.C[0] = s[2]; st.saveN = null;
    }
    P.A[1] = 0; P.B[1] = 0; P.C[1] = 0;
    st.mode = cur;
  }
  function setN(S, a, b, c) { var st = S.state, P = S.P; S.opts.xeq = false; st.mode = 'n'; st.saveN = null; P.A[0] = a; P.B[0] = b; P.C[0] = c; P.A[1] = 0; P.B[1] = 0; P.C[1] = 0; }
  /* a bracket over (ypx > 0) or under (ypx < 0) the segment from x1 to x2 */
  function bracket(S, x1, x2, ypx, col) {
    if (!S.opts.marks) return;
    var sc = S.sc(), y = ypx / sc, t = (ypx > 0 ? -8 : 8) / sc;
    S.seg([x1, y], [x1, y + t], col, { w: 2 }); S.seg([x2, y], [x2, y + t], col, { w: 2 }); S.seg([x1, y], [x2, y], col, { w: 2 });
  }

  GEO.labs.segadd = GEO.sim.make({
    id: 'segadd', defaults: { grid: false }, u: 1, lesson: '1.2', name: 'Segment Addition',
    blurb: 'Slide point B along segment AC. The two parts change, but they always add up to the whole. Then let an equation find x for you.',
    view: function (S) { var x = segSpan(S), sc = estW() / (x[1] - x[0]); return [x[0], x[1], -88 / sc, 110 / sc]; },
    show: ['meas', 'labels', 'grid', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'nl', label: 'Coordinates', on: true, tip: 'Put the segment on a number line so each point has a coordinate' },
      { k: 'xeq', label: 'Use an equation', on: false, tip: 'AB and BC are written with x. Slide B to find the x that works.' },
      { k: 'steps', label: 'Solution steps', on: false, tip: 'Show the algebra that solves the equation' }],
    points: { A: [-2, 0], B: [3, 0], C: [10, 0] },
    handles: function (S) { return S.opts.xeq ? ['B'] : ['A', 'B', 'C']; },
    init: function (S, rand) { var st = S.state; if (!st.eq) st.eq = EQ0; if (rand && S.opts.xeq) st.eq = randEq(); st.mode = null; st.saveN = null; },
    random: function () { var a = rnd(-3, 2), c = rnd(a + 6, 12), b = rnd(a + 1, c - 1); return { A: [a, 0], B: [b, 0], C: [c, 0] }; },
    move: function (S, n, q, snap) {
      var P = S.P, g = snap ? 1 : 0.1, x = r1(Math.round(q[0] / g) * g);
      if (S.opts.xeq) { if (n !== 'B') return P[n].slice(); return [r1(clamp(x, P.A[0] + g, P.C[0] - g)), 0]; }
      if (n === 'A') x = clamp(x, -3, P.B[0] - g); else if (n === 'C') x = clamp(x, P.B[0] + g, 12); else x = clamp(x, P.A[0] + g, P.C[0] - g);
      return [r1(x), 0];
    },
    keyMove: function (S, n, d) { var s = d[0] || d[1]; return this.move(S, n, [S.P[n][0] + s, 0], S.opts.snap); },
    draw: function (S) {
      segMode(S);
      var st = S.state, P = S.P, sc = S.sc(), xs = segSpan(S), xeq = S.opts.xeq, e = st.eq;
      var a = P.A[0], b = P.B[0], c = P.C[0], AB = r1(b - a), BC = r1(c - b), AC = r1(c - a);
      st.AB = AB; st.BC = BC; st.AC = AC;
      var Y = function (p) { return p / sc; }, L = function (v) { return S.num(ex(S, v)); };
      if (S.opts.nl) {
        S.seg([xs[0] + 0.15, 0], [xs[1] - 0.15, 0], 'mute', { w: 1.5 });
        var step = sc >= 26 ? 1 : sc >= 13 ? 2 : 5, lo = Math.ceil(xs[0] + 0.3), hi = Math.floor(xs[1] - 0.3);
        for (var k = lo; k <= hi; k++) {
          var big = k % step === 0;
          if (sc >= 8 || big) S.seg([k, Y(-6)], [k, Y(big ? 7 : 4)], 'mute', { w: big ? 1.5 : 1 });
          if (big && !S.hidden() && !['A', 'B', 'C'].some(function (q) { return Math.abs(P[q][0] - k) * sc < 16; })) S.text([k, Y(-22)], minus(k), 'mute', { size: 12, bold: false });
        }
      }
      S.seg(P.A, P.B, 'a', { w: 6 }); S.seg(P.B, P.C, 'c', { w: 6 });
      bracket(S, a, b, 44, 'a'); bracket(S, b, c, 44, 'c'); bracket(S, a, c, -44, 'b');
      if (near(AB, BC)) { S.ticks(P.A, P.B, 1, 'ink'); S.ticks(P.B, P.C, 1, 'ink'); }
      /* part labels above, the whole below; lift the BC label if the two would bump */
      var tAB = xeq ? 'AB = ' + term(e.a1, e.b1) + (S.opts.meas ? ' = ' + L(AB) : '') : 'AB' + (S.opts.meas ? ' = ' + L(AB) : '');
      var tBC = xeq ? 'BC = ' + term(e.a2, e.b2) + (S.opts.meas ? ' = ' + L(BC) : '') : 'BC' + (S.opts.meas ? ' = ' + L(BC) : '');
      var tAC = xeq ? 'AC = ' + eqTot(e) : 'AC' + (S.opts.meas ? ' = ' + L(AC) : '');
      var wpx = function (s) { return s.length * 8 + 10; }, w1 = wpx(tAB), w2 = wpx(tBC);
      var fit = function (x, w) { var m = (w / 2 + 4) / sc; return clamp(x, xs[0] + m, xs[1] - m); };
      var c1 = fit((a + b) / 2, w1), c2 = fit((b + c) / 2, w2), lift = (c2 - c1) * sc < (w1 + w2) / 2 + 6;
      S.text([c1, Y(64)], tAB, 'a', { size: 15 }); S.text([c2, Y(lift ? 88 : 64)], tBC, 'c', { size: 15 });
      S.text([fit((a + c) / 2, wpx(tAC)), Y(-64)], tAC, 'b', { size: 15 });
      /* nudge the letters and coordinates apart when two points are very close */
      var gap = 26, g1 = (b - a) * sc, g2 = (c - b) * sc, off = { A: 0, B: 0, C: 0 };
      if (g1 < gap) { off.A -= (gap - g1) / 2; off.B += (gap - g1) / 2; }
      if (g2 < gap) { off.B -= (gap - g2) / 2; off.C += (gap - g2) / 2; }
      ['A', 'B', 'C'].forEach(function (n) {
        S.dot(P[n], 'ink', 6);
        var xx = P[n][0] + off[n] / sc;
        if (S.opts.labels) S.text([xx, Y(22)], n, 'ink');
        if (S.opts.nl) S.text([xx, Y(-23)], S.num(ex(S, P[n][0])), 'b', { size: 14 });
      });
      var alt = 'Segment AC with point B between A and C' + (S.opts.nl ? ', on a number line. A is at ' + ex(S, a) + ', B is at ' + ex(S, b) + ', and C is at ' + ex(S, c) : '') + '. AB is ' + ex(S, AB) + ', BC is ' + ex(S, BC) + ', and AC is ' + ex(S, AC) + '.';
      if (xeq) alt += ' The problem says AB = ' + term(e.a1, e.b1) + ', BC = ' + term(e.a2, e.b2) + ', and AC = ' + eqTot(e) + '.';
      return { alt: alt, say: 'A B is ' + ex(S, AB) + '. B C is ' + ex(S, BC) + '. Together, A C is ' + ex(S, AC) + '.' };
    },
    action: function (S, a) { if (a === 'sa-new') { S.state.eq = randEq(); S.state.mode = null; return true; } return false; },
    side: function (S) {
      var st = S.state, P = S.P, h = '', L = function (v) { return S.num(ex(S, v)); };
      if (S.opts.xeq) {
        var e = st.eq, t = eqTot(e), sAB = eqAB(e), sBC = eqBC(e), A1 = e.a1 + e.a2, B1 = e.b1 + e.b2;
        h += '<p><b>The problem:</b> B is between A and C. <i>AB</i> = ' + term(e.a1, e.b1) + ', <i>BC</i> = ' + term(e.a2, e.b2) + ', and <i>AC</i> = ' + t + '. Find <i>x</i>, <i>AB</i>, and <i>BC</i>.</p>';
        var xv = (st.AB - e.b1) / e.a1, xr = Math.round(xv * 100) / 100, xs = dec(xv, 2), eqs = Math.abs(xr - xv) > 1e-9 ? ' ≈ ' : ' = ', pred = e.a2 * xr + e.b2;
        if (S.hidden()) h += '<p><b>Solve it on paper first.</b> Slide B to where you think it goes, then tap Reveal the Numbers.</p>';
        else if (near(st.AB, sAB)) h += '<p class="chok">B is in the right spot. <i>x</i> = ' + e.x + ' works for both parts: <i>AB</i> = ' + sAB + ' and <i>BC</i> = ' + sBC + '.</p>';
        else h += '<p>Right now <i>AB</i> = ' + ex(S, st.AB) + '. If ' + term(e.a1, e.b1) + ' = ' + ex(S, st.AB) + ', then <i>x</i>' + eqs + xs + '. With that <i>x</i>, <i>BC</i> should be ' + plug(e.a2, e.b2, xs) + eqs + dec(pred, 2) + ', but <i>BC</i> is really ' + ex(S, st.BC) + '. <b>Slide B to the ' + (pred > st.BC ? 'left' : 'right') + '.</b></p>';
        if (S.opts.steps && !S.hidden()) {
          h += '<ol style="margin:6px 0;padding-left:22px">';
          h += '<li>Segment Addition: <i>AB</i> + <i>BC</i> = <i>AC</i>, so (' + term(e.a1, e.b1) + ') + (' + term(e.a2, e.b2) + ') = ' + t + '.</li>';
          h += '<li>Combine like terms: ' + term(A1, B1) + ' = ' + t + '.</li>';
          if (B1 > 0) h += '<li>Subtract ' + B1 + ' from both sides: ' + A1 + 'x = ' + (t - B1) + '.</li>';
          else if (B1 < 0) h += '<li>Add ' + (-B1) + ' to both sides: ' + A1 + 'x = ' + (t - B1) + '.</li>';
          h += '<li>Divide both sides by ' + A1 + ': <b>x = ' + e.x + '</b>.</li>';
          h += '<li>Plug in: <i>AB</i> = ' + plug(e.a1, e.b1, String(e.x)) + ' = <b>' + sAB + '</b> and <i>BC</i> = ' + plug(e.a2, e.b2, String(e.x)) + ' = <b>' + sBC + '</b>.</li>';
          h += '<li>Check: ' + sAB + ' + ' + sBC + ' = ' + t + ' ✓</li></ol>';
        } else if (!S.hidden()) h += '<p class="mute">Turn on <b>Solution steps</b> to see the algebra.</p>';
        h += '<button class="k-btn k-secondary" type="button" data-a="sa-new">New Equation</button>';
        h += '<p class="mute">When you solve for <i>x</i>, you are not done. Plug <i>x</i> back in to find the lengths.</p>';
      } else {
        h += '<p class="big">AB + BC = AC</p><p class="big">' + L(st.AB) + ' + ' + L(st.BC) + ' = ' + L(st.AC) + '</p>';
        if (S.hidden()) h += '<p><b>Estimate first:</b> about how long is each part? Then tap Reveal the Numbers.</p>';
        else if (near(st.AB, st.BC)) h += '<p class="chok">B is the <b>midpoint</b> of AC: <i>AB</i> = <i>BC</i> = ' + L(st.AB) + '. The two halves are congruent.</p>';
        else {
          var big = Math.max(st.AB, st.BC), sm = Math.min(st.AB, st.BC), q = big / sm;
          if (isInt(Math.round(q * 1e6) / 1e6) && Math.round(q) >= 2) h += '<p><i>' + (st.AB > st.BC ? 'AB' : 'BC') + '</i> is <b>' + Math.round(q) + ' times</b> as long as <i>' + (st.AB > st.BC ? 'BC' : 'AB') + '</i>.</p>';
          else h += '<p>B splits AC into a part of ' + L(st.AB) + ' and a part of ' + L(st.BC) + '.</p>';
        }
        if (S.opts.nl) {
          var c = function (n) { return ex(S, P[n][0]); };
          h += '<p><b>Ruler Postulate:</b> a length is the distance between two coordinates. <i>AB</i> = |' + c('B') + ' − ' + par(c('A')) + '| = ' + L(st.AB) + ', <i>BC</i> = |' + c('C') + ' − ' + par(c('B')) + '| = ' + L(st.BC) + ', and <i>AC</i> = |' + c('C') + ' − ' + par(c('A')) + '| = ' + L(st.AC) + '.</p>';
        }
        h += '<p class="mute">Slide B: <i>AB</i> and <i>BC</i> change, but they always add up to the same <i>AC</i>. Drag A or C to change the whole segment.</p>';
      }
      if (S.opts.formula) h += '<p class="rule"><b>Segment Addition Postulate:</b> if B is between A and C, then <i>AB</i> + <i>BC</i> = <i>AC</i>. The parts add up to the whole.</p>';
      return h;
    },
    predict: { q: 'B is between A and C. You slide B toward C. What happens to the whole length AC?', c: ['It gets longer', 'It gets shorter', 'It stays the same'], a: 2,
      why: 'AC is the whole segment, and A and C did not move. Sliding B only changes how the whole is split: AB grows and BC shrinks by the same amount.' },
    challenges: [
      { text: '<i>AC</i> is 12. Slide B so that <i>AB</i> = 5. How long is <i>BC</i>?', setup: function (S) { setN(S, 0, 8, 12); },
        check: function (S) { var s = S.state; return !S.opts.xeq && near(s.AC, 12) && near(s.AB, 5); }, hint: 'Count 5 from A. Turn on Measurements if the numbers are hidden.', why: '<i>AB</i> + <i>BC</i> = <i>AC</i>, so 5 + <i>BC</i> = 12 and <i>BC</i> = 7.' },
      { text: 'Make <i>AB</i> twice as long as <i>BC</i>.', setup: function (S) { setN(S, 0, 4, 12); },
        check: function (S) { var s = S.state; return !S.opts.xeq && near(s.AB, 2 * s.BC); }, hint: 'Split AC into 3 equal pieces. AB gets 2 pieces and BC gets 1. With AC = 12, each piece is 4.', why: 'For example, with AC = 12: 8 + 4 = 12, and 8 is twice 4. In algebra: 2x + x = 12, so x = 4.' },
      { text: 'Make B the <b>midpoint</b> of <span class="ov">AC</span>.', setup: function (S) { setN(S, -2, 1, 9); },
        check: function (S) { var s = S.state; return !S.opts.xeq && near(s.AB, s.BC); }, hint: 'A midpoint makes AB = BC. If AC is an odd number, like 11, drag A or C so AC is even, or turn off Snap.', why: 'A midpoint splits a segment into two congruent halves: AB = BC = AC ÷ 2.' },
      { text: 'Make <i>AC</i> = 10 and <i>BC</i> = 4.', setup: function (S) { setN(S, -2, 3, 10); },
        check: function (S) { var s = S.state; return !S.opts.xeq && near(s.AC, 10) && near(s.BC, 4); }, hint: 'Drag A or C to make the whole segment 10 first. Then slide B.', why: 'Then <i>AB</i> = 10 − 4 = 6. The parts always add up to the whole.' },
      { text: '<b>Use an equation</b> is now on. Slide B to the spot where the same <i>x</i> works for both <i>AB</i> and <i>BC</i>.', setup: function (S) { S.opts.xeq = true; S.state.eq = EQ0; S.state.mode = null; },
        check: function (S) { var s = S.state; return S.opts.xeq && near(s.AB, eqAB(s.eq)); }, hint: 'Solve the equation in the side panel first, or follow its “Slide B to the left / right” advice.', why: 'One value of x makes both parts true, and the parts add up to AC. That is the Segment Addition Postulate at work.' },
      { text: 'Back to plain lengths: make <i>AB</i> three times as long as <i>BC</i>, with <i>AC</i> = 12.', setup: function (S) { setN(S, 0, 6, 12); },
        check: function (S) { var s = S.state; return !S.opts.xeq && near(s.AC, 12) && near(s.AB, 9); }, hint: 'Call BC x. Then AB is 3x, and 3x + x = 12.', why: 'x = 3, so BC = 3 and AB = 9. 9 is three times 3, and 9 + 3 = 12.' }
    ]
  });

  /* =====================================================================
     2. Midpoint and Distance on a Grid (Unit 1, lesson 1.3)
     ===================================================================== */
  var DV = [-8, 8, -6, 6];
  function dInView(p) { return p[0] >= -7.5 && p[0] <= 7.5 && p[1] >= -5.5 && p[1] <= 5.5; }
  function steps2(dx, dy) {
    var s = [];
    if (dx) s.push((dx > 0 ? 'right ' : 'left ') + dec(Math.abs(dx), 2));
    if (dy) s.push((dy > 0 ? 'up ' : 'down ') + dec(Math.abs(dy), 2));
    return s.length ? s.join(', ') : 'nowhere';
  }
  function mdSet(S, A, B, t) {
    S.state.target = t || null;
    if (A) { S.opts.end = false; S.P.A[0] = A[0]; S.P.A[1] = A[1]; S.P.B[0] = B[0]; S.P.B[1] = B[1]; }
  }
  GEO.labs.middist = GEO.sim.make({
    id: 'middist', defaults: { coords: true }, u: 1, lesson: '1.3', name: 'Midpoint and Distance on a Grid',
    blurb: 'Drag two points on a grid. The midpoint follows them, and a right triangle shows where the Distance Formula comes from.',
    view: DV, axes: true, show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'mid', label: 'Midpoint', on: true, tip: 'Point M, halfway between A and B' },
      { k: 'tri', label: 'Right triangle', on: true, tip: 'The run and the rise as the legs of a right triangle' },
      { k: 'sq', label: 'Squares on the sides', on: false, tip: 'A square on each leg and on AB: the two small areas add up to the big one' },
      { k: 'exact', label: 'Exact √ form', on: true, tip: 'Show the distance as a square root, like √52 = 2√13' },
      { k: 'end', label: 'Find the endpoint', on: false, tip: 'Drag A and the midpoint M. B is placed for you.' }],
    points: { A: [-4, -2], B: [4, 3], M: [0, 0.5] },
    handles: function (S) { return S.opts.end ? ['A', 'M'] : ['A', 'B']; },
    handleName: function (n) { return n === 'M' ? 'Midpoint M' : 'Point ' + n; },
    random: function () { var a, b; do { a = [rnd(-6, 6), rnd(-4, 4)]; b = [rnd(-6, 6), rnd(-4, 4)]; } while (M.d(a, b) < 3); return { A: a, B: b, M: M.mid(a, b) }; },
    move: function (S, n, q, snap) {
      var P = S.P, r = gridMove(q, snap, DV);
      if (S.opts.end) {
        var A = n === 'A' ? r : P.A, Mm = n === 'M' ? r : P.M;
        if (same(A, Mm) || !dInView([2 * Mm[0] - A[0], 2 * Mm[1] - A[1]])) return P[n].slice();
        return r;
      }
      if (same(r, P[n === 'A' ? 'B' : 'A'])) return P[n].slice();
      return r;
    },
    draw: function (S) {
      var P = S.P, st = S.state, sc = S.sc(), end = S.opts.end;
      if (end) { P.B[0] = 2 * P.M[0] - P.A[0]; P.B[1] = 2 * P.M[1] - P.A[1]; } else { P.M[0] = (P.A[0] + P.B[0]) / 2; P.M[1] = (P.A[1] + P.B[1]) / 2; }
      var A = P.A, B = P.B, Mp = P.M, run = B[0] - A[0], rise = B[1] - A[1], d2 = run * run + rise * rise, d = Math.sqrt(d2);
      var ints = isInt(A[0]) && isInt(A[1]) && isInt(B[0]) && isInt(B[1]), slant = Math.abs(run) > 1e-9 && Math.abs(rise) > 1e-9;
      st.run = run; st.rise = rise; st.d2 = d2; st.d = d; st.ints = ints;
      var K = [B[0], A[1]], hid = S.hidden(), N = function (v) { return S.num(ex(S, v)); };
      if (S.opts.sq && slant) {
        var sy = rise > 0 ? -1 : 1, sx = run > 0 ? 1 : -1, ar = Math.abs(run), br = Math.abs(rise);
        var s1 = [A, K, [K[0], K[1] + sy * ar], [A[0], A[1] + sy * ar]], s2 = [K, B, [B[0] + sx * br, B[1]], [K[0] + sx * br, K[1]]];
        var v = M.sub(B, A), nrm = [-v[1], v[0]];
        if ((K[0] - A[0]) * nrm[0] + (K[1] - A[1]) * nrm[1] > 0) nrm = M.mul(nrm, -1);
        var s3 = [A, B, M.add(B, nrm), M.add(A, nrm)];
        st.sqFit = s1.concat(s2, s3).every(function (p) { return p[0] >= DV[0] && p[0] <= DV[1] && p[1] >= DV[2] && p[1] <= DV[3]; });
      }
      if (S.opts.sq && slant && st.sqFit) {
        S.poly(s1, 'b', { fill: 'b', fop: 0.12, w: 2 }); S.poly(s2, 'b', { fill: 'b', fop: 0.12, w: 2 }); S.poly(s3, 'a', { fill: 'a', fop: 0.1, w: 2 });
        if (S.opts.meas) {
          var cq = function (q) { return [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; };
          S.text(cq(s1), N(run * run), 'b', { size: 15 }); S.text(cq(s2), N(rise * rise), 'b', { size: 15 }); S.text(cq(s3), N(d2), 'a', { size: 16 });
        }
      }
      if (S.opts.tri && slant) {
        S.seg(A, K, 'b', { w: 2.5, dash: '7 6' }); S.seg(K, B, 'b', { w: 2.5, dash: '7 6' });
        S.arc(A, K, B, 'b', false, { r: 14 });
        var tr = S.opts.meas ? 'run ' + S.num(ex(S, Math.abs(run))) : 'run', ts = S.opts.meas ? 'rise ' + S.num(ex(S, Math.abs(rise))) : 'rise';
        S.text([(A[0] + K[0]) / 2, A[1] + (rise > 0 ? -18 : 18) / sc], tr, 'b', { size: 14 });
        S.text([K[0] + (run > 0 ? 10 : -10) / sc, (K[1] + B[1]) / 2], ts, 'b', { size: 14, anchor: run > 0 ? 'start' : 'end' });
      }
      S.seg(A, B, 'a', { w: 3.5 });
      /* the length of AB, on the side away from the right angle */
      var dTxt;
      if (ints && S.opts.exact) { var rr = rad(d2); dTxt = rr.m === 1 ? String(rr.k) : radTxt(rr) + ' ≈ ' + dec(d, 1); }
      else dTxt = isInt(d) ? String(Math.round(d)) : '≈ ' + dec(d, 2);
      var u = M.unit(M.sub(B, A)), nn = [-u[1], u[0]], away = slant ? K : M.add(Mp, [u[1] * -1, u[0]]);
      if ((Mp[0] - away[0]) * nn[0] + (Mp[1] - away[1]) * nn[1] < 0) nn = M.mul(nn, -1);
      var at = (S.opts.mid || end) ? M.add(A, M.mul(M.sub(B, A), end ? 0.22 : 0.3)) : Mp;
      S.text(M.add(at, M.mul(nn, 20 / sc)), S.opts.meas ? 'd = ' + S.num(dTxt) : 'd', 'a', { size: 15 });
      if (S.opts.mid || end) {
        S.ticks(A, Mp, 1, 'c'); S.ticks(Mp, B, 1, 'c'); S.dot(Mp, 'c', 6);
        var mn = end ? nn : M.mul(nn, -1);
        if (S.opts.labels) S.text(M.add(Mp, M.mul(mn, 22 / sc)), 'M', 'c');
        if (S.opts.coords && !end && sc >= 30) S.text(M.add(Mp, M.mul(mn, 42 / sc)), S.num('(' + ex(S, Mp[0]) + ', ' + ex(S, Mp[1]) + ')'), 'c', { size: 13, bold: false });
      }
      if (st.target) { S.circle(st.target, 0.4, 'f', { w: 3 }); S.text(M.add(st.target, [0, 0.8]), 'Goal for M', 'f', { size: 13 }); }
      S.dot(A, 'ink', 5); S.dot(B, 'ink', 5);
      if (end && S.opts.coords) S.text(M.add(B, [0, -26 / sc]), S.num('(' + ex(S, B[0]) + ', ' + ex(S, B[1]) + ')'), 'mute', { size: 13, bold: false });
      S.name('A', B); S.name('B', A);
      var pt = function (p) { return '(' + ex(S, p[0]) + ', ' + ex(S, p[1]) + ')'; };
      return { alt: 'A coordinate grid. A is at ' + pt(A) + ' and B is at ' + pt(B) + '. The midpoint M is at ' + pt(Mp) + '. The run is ' + ex(S, Math.abs(run)) + ', the rise is ' + ex(S, Math.abs(rise)) + ', and AB is about ' + dec(d, 2) + ' units long.',
        say: 'Midpoint ' + pt(Mp).replace(/[()]/g, '') + '. Distance about ' + dec(d, 1) + '.' };
    },
    side: function (S) {
      var P = S.P, st = S.state, h = '', A = P.A, B = P.B, Mp = P.M, end = S.opts.end, hid = S.hidden();
      var c = function (v) { return ex(S, v); }, N = function (v) { return S.num(ex(S, v)); };
      var pt = function (n, p) { return n + '(' + c(p[0]) + ', ' + c(p[1]) + ')'; };
      h += '<p>' + pt('A', A) + (end ? ' and midpoint ' + pt('M', Mp) : ' and ' + pt('B', B)) + '</p>';
      if (hid) h += '<p><b>Estimate first:</b> where is the midpoint? About how long is AB? Then tap Reveal the Numbers.</p>';
      if (end) {
        var dx = Mp[0] - A[0], dy = Mp[1] - A[1];
        h += '<p><b>Find the endpoint.</b> The midpoint is halfway, so take the same step twice. From A to M you go <b>' + S.num(steps2(dx, dy)) + '</b>. Do that again from M and you land on <b>B(' + N(B[0]) + ', ' + N(B[1]) + ')</b>.</p>';
        h += '<p>As a formula: B = (2 · ' + par(c(Mp[0])) + ' − ' + par(c(A[0])) + ', 2 · ' + par(c(Mp[1])) + ' − ' + par(c(A[1])) + ') = (' + N(B[0]) + ', ' + N(B[1]) + ')</p>';
      }
      if (S.opts.mid || end) {
        h += '<p><b>Midpoint:</b> average the <i>x</i>’s and average the <i>y</i>’s.</p>';
        h += '<p class="big">M = (' + N(Mp[0]) + ', ' + N(Mp[1]) + ')</p>';
        h += '<p><i>x</i>: (' + c(A[0]) + ' + ' + par(c(B[0])) + ') ÷ 2 = ' + N(A[0] + B[0]) + ' ÷ 2 = ' + N(Mp[0]) + '<br><i>y</i>: (' + c(A[1]) + ' + ' + par(c(B[1])) + ') ÷ 2 = ' + N(A[1] + B[1]) + ' ÷ 2 = ' + N(Mp[1]) + '</p>';
      }
      var run = st.run, rise = st.rise, d2 = st.d2, d = st.d, big;
      if (st.ints) { var rr = rad(d2); big = rr.m === 1 ? '√' + d2 + ' = ' + rr.k : S.opts.exact ? '√' + d2 + (rr.k > 1 ? ' = ' + radTxt(rr) : '') + ' ≈ ' + ap(S, d) : '≈ ' + ap(S, d); }
      else big = isInt(d) ? dec(d, 2) : '≈ ' + ap(S, d);
      h += '<p><b>Distance:</b> subtract, square, add, then take the square root.</p>';
      h += '<p class="big"><i>AB</i> ' + (big.charAt(0) === '≈' ? '' : '= ') + S.num(big) + '</p>';
      h += '<p>run = <i>x</i>₂ − <i>x</i>₁ = ' + c(B[0]) + ' − ' + par(c(A[0])) + ' = ' + N(run) + '<br>rise = <i>y</i>₂ − <i>y</i>₁ = ' + c(B[1]) + ' − ' + par(c(A[1])) + ' = ' + N(rise) +
        '<br><i>AB</i> = √(' + S.num(par(c(run))) + '² + ' + S.num(par(c(rise))) + '²) = √(' + N(run * run) + ' + ' + N(rise * rise) + ') = √' + N(d2) + '</p>';
      if (Math.abs(run) < 1e-9 || Math.abs(rise) < 1e-9) h += '<p><i>AB</i> is ' + (Math.abs(rise) < 1e-9 ? 'flat (horizontal)' : 'straight up and down (vertical)') + ', so you can also just count the squares: ' + N(d) + '.</p>';
      else if (S.opts.tri) h += '<p><b>Pythagorean link:</b> the run and the rise are the legs of a right triangle, and <i>AB</i> is its hypotenuse. <i>a</i>² + <i>b</i>² = <i>c</i>²: ' + N(run * run) + ' + ' + N(rise * rise) + ' = ' + N(d2) + '.' + (S.opts.sq ? (st.sqFit ? ' The two yellow squares together have the same area as the teal square.' : ' The squares do not fit on the grid right now. Drag A and B closer together to see them.') : ' Turn on <b>Squares on the sides</b> to see it.') + ' Squaring also makes a negative run or rise positive.</p>';
      if (S.opts.formula) h += '<p class="rule"><b>Midpoint Formula:</b> <i>M</i> = ((<i>x</i>₁ + <i>x</i>₂) ÷ 2, (<i>y</i>₁ + <i>y</i>₂) ÷ 2)<br><b>Distance Formula:</b> <i>d</i> = √((<i>x</i>₂ − <i>x</i>₁)² + (<i>y</i>₂ − <i>y</i>₁)²). It is the Pythagorean Theorem in disguise.<br>Midpoint: ADD, then divide by 2. Distance: SUBTRACT, square, add, then take the square root.</p>';
      return h;
    },
    predict: { q: 'A is at (1, 2) and B is at (7, 10). How long is AB?', c: ['6', '8', '10', '14'], a: 2,
      why: 'The run is 7 − 1 = 6 and the rise is 10 − 2 = 8. They are the legs of a right triangle, so AB = √(6² + 8²) = √(36 + 64) = √100 = 10. (14 is 6 + 8: you cannot just add the legs.)' },
    challenges: [
      { text: 'Make the midpoint land on the origin, (0, 0).', setup: function (S) { mdSet(S, [-4, -2], [4, 3]); },
        check: function (S) { var m = S.P.M; return near(m[0], 0) && near(m[1], 0); }, hint: 'The <i>x</i>’s have to add up to 0, and so do the <i>y</i>’s. Try putting B at the opposite of A.', why: 'If A is (a, b), then B at (−a, −b) puts the midpoint at (0, 0).' },
      { text: 'Make <i>AB</i> exactly 5 units long, and slanted (not flat and not straight up and down).', setup: function (S) { mdSet(S); },
        check: function (S) { var s = S.state; return s.ints && !near(s.run, 0) && !near(s.rise, 0) && near(s.d2, 25); }, hint: 'Think of a right triangle with legs 3 and 4.', why: '√(3² + 4²) = √(9 + 16) = √25 = 5.' },
      { text: 'Make <i>AB</i> = √13 (about 3.61).', setup: function (S) { mdSet(S); },
        check: function (S) { return S.state.ints && near(S.state.d2, 13); }, hint: 'Which two square numbers add up to 13? 4 + 9. So the run is 2 and the rise is 3.', why: '√(2² + 3²) = √(4 + 9) = √13 ≈ 3.61.' },
      { text: 'Find the endpoint: A is at (−3, −1), and the midpoint must be the green goal at (1, 2). Drag B to the right spot.', setup: function (S) { mdSet(S, [-3, -1], [6, -3], [1, 2]); },
        check: function (S) { var P = S.P; return near(P.A[0], -3) && near(P.A[1], -1) && near(P.M[0], 1) && near(P.M[1], 2); }, hint: 'From A to the goal is right 4, up 3. Take that same step again from the goal.', why: '(1 + 4, 2 + 3) = (5, 5). Check: ((−3 + 5) ÷ 2, (−1 + 5) ÷ 2) = (1, 2). ✓' },
      { text: 'Make a flat (horizontal) segment 7 units long. Where is its midpoint?', setup: function (S) { mdSet(S); },
        check: function (S) { var s = S.state; return near(s.rise, 0) && near(Math.abs(s.run), 7); }, hint: 'Keep A and B at the same height, 7 squares apart.', why: 'The midpoint is 3.5 from each end, so its <i>x</i>-coordinate ends in .5. A midpoint does not have to land on a grid point.' },
      { text: 'Make <i>AB</i> = √50 (about 7.07).', setup: function (S) { mdSet(S); },
        check: function (S) { return S.state.ints && near(S.state.d2, 50); }, hint: 'Which two square numbers add up to 50? Try 25 + 25 or 1 + 49.', why: '√50 = √(25 × 2) = 5√2 ≈ 7.07.' }
    ]
  });

  /* =====================================================================
     3. Perimeter and Area Stretcher (Unit 1, lesson 1.4)
     Modes: rectangle (sides stay flat and straight up and down), triangle, any polygon (3 to 8 corners).
     Corners are P.A, P.B, ... in order; state.n says how many are in use.
     ===================================================================== */
  var PV = [-1, 13, -1, 9], KEYS = 'ABCDEFGH'.split('');
  var PSHAPES = { rect: [[2, 2], [8, 2], [8, 6], [2, 6]], tri: [[1, 1], [7, 1], [4, 5]], poly: [[1, 1], [7, 1], [10, 4], [6, 7], [2, 5]] };
  var PNAMES = { rect: 'Rectangle', tri: 'Triangle', poly: 'Any polygon' };
  function cp(a) { return a.map(function (p) { return p.slice(); }); }
  function pmKeys(S) { return KEYS.slice(0, S.state.n); }
  function pmPts(S) { return pmKeys(S).map(function (k) { return S.P[k]; }); }
  function pmLoad(S, pts) { S.state.n = pts.length; pts.forEach(function (p, i) { S.P[KEYS[i]][0] = p[0]; S.P[KEYS[i]][1] = p[1]; }); }
  function pmSave(S) { S.state.shapes[S.state.mode] = cp(pmPts(S)); }
  function pmSet(S, mode, pts) { var st = S.state; if (st.mode !== mode) { pmSave(S); st.mode = mode; if (!pts) pts = st.shapes[mode]; } if (pts) pmLoad(S, pts); }
  function rectSet(S, x0, y0, x1, y1) { var P = S.P; x0 = r1(x0); y0 = r1(y0); x1 = r1(x1); y1 = r1(y1); P.A[0] = x0; P.A[1] = y0; P.B[0] = x1; P.B[1] = y0; P.C[0] = x1; P.C[1] = y1; P.D[0] = x0; P.D[1] = y1; }
  function orient(a, b, c) { var v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return Math.abs(v) < 1e-9 ? 0 : v > 0 ? 1 : -1; }
  function onSeg(a, b, p) { return Math.min(a[0], b[0]) - 1e-9 <= p[0] && p[0] <= Math.max(a[0], b[0]) + 1e-9 && Math.min(a[1], b[1]) - 1e-9 <= p[1] && p[1] <= Math.max(a[1], b[1]) + 1e-9; }
  function hit(p1, p2, p3, p4) {
    var o1 = orient(p1, p2, p3), o2 = orient(p1, p2, p4), o3 = orient(p3, p4, p1), o4 = orient(p3, p4, p2);
    if (o1 !== o2 && o3 !== o4) return true;
    return (o1 === 0 && onSeg(p1, p2, p3)) || (o2 === 0 && onSeg(p1, p2, p4)) || (o3 === 0 && onSeg(p3, p4, p1)) || (o4 === 0 && onSeg(p3, p4, p2));
  }
  /* true when the sides never cross or touch except at shared corners */
  function simple(pts) {
    var n = pts.length, i, j;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) if (same(pts[i], pts[j])) return false;
    for (i = 0; i < n; i++) {
      var a = pts[i], b = pts[(i + 1) % n];
      for (j = i + 1; j < n; j++) {
        var c = pts[j], d = pts[(j + 1) % n];
        if (j === i + 1 || (i === 0 && j === n - 1)) { // neighbors share a corner; they must not fold back over each other
          var sh = j === i + 1 ? b : a, o1 = j === i + 1 ? a : b, o2 = j === i + 1 ? d : c;
          if (orient(o1, sh, o2) === 0 && (o1[0] - sh[0]) * (o2[0] - sh[0]) + (o1[1] - sh[1]) * (o2[1] - sh[1]) > 0) return false;
          continue;
        }
        if (hit(a, b, c, d)) return false;
      }
    }
    return true;
  }
  function inPV(p) { return p[0] >= 0 && p[0] <= 12 && p[1] >= 0 && p[1] <= 8; }
  function pmRandom(mode) {
    var pts, i;
    if (mode === 'rect') { var x0 = rnd(0, 5), y0 = rnd(0, 3), w = rnd(2, 7), h = rnd(2, 5); return [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]]; }
    if (mode === 'tri') { do { pts = [[rnd(0, 12), rnd(0, 8)], [rnd(0, 12), rnd(0, 8)], [rnd(0, 12), rnd(0, 8)]]; } while (Math.abs(M.area(pts)) < 4); return pts; }
    for (var tries = 0; tries < 200; tries++) {
      var n = rnd(4, 6), an = [];
      for (i = 0; i < n; i++) an.push(Math.random() * 360);
      an.sort(function (a, b) { return a - b; });
      pts = an.map(function (a) { var r = 2 + Math.random() * 2.5; return [clamp(Math.round(6 + r * Math.cos(a * Math.PI / 180)), 0, 12), clamp(Math.round(4 + r * Math.sin(a * Math.PI / 180)), 0, 8)]; });
      if (simple(pts) && Math.abs(M.area(pts)) >= 6) return pts;
    }
    return cp(PSHAPES.poly);
  }
  /* box minus corners for a triangle: the right-triangle pieces between the triangle and its box (null when the pieces are not all right triangles) */
  function triPieces(T) {
    var xs = T.map(function (p) { return p[0]; }), ys = T.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var outside = (x1 - x0) * (y1 - y0) - Math.abs(M.area(T));
    for (var i = 0; i < 3; i++) {
      var V = T[i];
      if (!((near(V[0], x0) || near(V[0], x1)) && (near(V[1], y0) || near(V[1], y1)))) continue;
      var fx = near(V[0], x0) ? x1 : x0, fy = near(V[1], y0) ? y1 : y0, P1 = T[(i + 1) % 3], P2 = T[(i + 2) % 3], tries = [[P1, P2], [P2, P1]];
      for (var t = 0; t < 2; t++) {
        var Pv = tries[t][0], Qh = tries[t][1];
        if (!near(Pv[0], fx) || !near(Qh[1], fy)) continue;
        var pcs = [{ pts: [V, [fx, V[1]], Pv], w: Math.abs(fx - V[0]), h: Math.abs(Pv[1] - V[1]) },
          { pts: [V, [V[0], fy], Qh], w: Math.abs(Qh[0] - V[0]), h: Math.abs(fy - V[1]) },
          { pts: [Pv, [fx, fy], Qh], w: Math.abs(fx - Qh[0]), h: Math.abs(fy - Pv[1]) }];
        var tot = 0; pcs.forEach(function (p) { p.a = p.w * p.h / 2; tot += p.a; });
        if (Math.abs(tot - outside) < 1e-6) return pcs.filter(function (p) { return p.a > 1e-9; });
      }
    }
    return null;
  }
  /* every side: name, dx, dy, length, and how to find it */
  function sideInfo(S, pts, ks) {
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      var ints = isInt(dx) && isInt(dy), flat = Math.abs(dy) < 1e-9, up = Math.abs(dx) < 1e-9, o = { nm: ks[i] + ks[(i + 1) % pts.length], dx: dx, dy: dy, len: len, ints: ints, flat: flat, up: up };
      if (ints) { o.d2 = Math.round(dx * dx + dy * dy); o.r = rad(o.d2); }
      if (flat || up) { o.txt = ex(S, len); o.how = (flat ? 'flat: ' : 'straight up: ') + 'count, or |' + ex(S, flat ? b[0] : b[1]) + ' − ' + par(ex(S, flat ? a[0] : a[1])) + '|'; }
      else if (ints) { o.txt = S.opts.exact ? radTxt(o.r) : (o.r.m === 1 ? String(o.r.k) : ap(S, len)); o.how = '√(' + Math.abs(dx) + '² + ' + Math.abs(dy) + '²) = √' + o.d2 + (o.r.m === 1 ? ' = ' + o.r.k : (o.r.k > 1 ? ' = ' + radTxt(o.r) : '') + ' ≈ ' + ap(S, len)); }
      else { o.txt = ap(S, len); o.how = '√(' + dec(Math.abs(dx), 2) + '² + ' + dec(Math.abs(dy), 2) + '²)'; }
      out.push(o);
    }
    return out;
  }
  /* add up the sides exactly: whole numbers together, matching square roots together (2√13 + √13 = 3√13) */
  function exactSum(sides) {
    var t = {}, ok = true;
    sides.forEach(function (s) { if (s.flat || s.up) t[1] = r1((t[1] || 0) + s.len); else if (s.ints) t[s.r.m] = (t[s.r.m] || 0) + s.r.k; else ok = false; });
    if (!ok) return null;
    var keys = Object.keys(t).map(Number).sort(function (a, b) { return a - b; }), parts = [];
    keys.forEach(function (m) { parts.push(m === 1 ? dec(t[m], 2) : (t[m] === 1 ? '' : t[m]) + '√' + m); });
    return { txt: parts.join(' + '), whole: keys.length === 1 && keys[0] === 1 };
  }
  function inside(pts, p) { var c = false; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var a = pts[i], b = pts[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function edgeGap(pts, p) { var best = 1e9; for (var i = 0; i < pts.length; i++) best = Math.min(best, M.d(p, M.foot(p, pts[i], pts[(i + 1) % pts.length])) + (onSeg(pts[i], pts[(i + 1) % pts.length], M.foot(p, pts[i], pts[(i + 1) % pts.length])) ? 0 : 1e9)); for (i = 0; i < pts.length; i++) best = Math.min(best, M.d(p, pts[i])); return best; }
  /* a roomy spot inside the shape for the area label (the center of a dented shape can be outside it) */
  function roomy(pts, cen) {
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), best = null, bd = -1;
    for (var x = Math.min.apply(null, xs); x <= Math.max.apply(null, xs); x += 0.25) for (var y = Math.min.apply(null, ys); y <= Math.max.apply(null, ys); y += 0.25) {
      var q = [x, y]; if (!inside(pts, q)) continue; var g = edgeGap(pts, q); if (g > bd) { bd = g; best = q; }
    }
    if (!best || (inside(pts, cen) && edgeGap(pts, cen) >= 0.6 * bd)) return cen.slice();
    return best;
  }
  /* the triangle's flat (or straight up) side, to use as the base */
  function triBase(pts) {
    var best = null;
    for (var pass = 0; pass < 2 && !best; pass++) for (var i = 0; i < 3; i++) {
      var a = pts[i], b = pts[(i + 1) % 3], c = pts[(i + 2) % 3];
      if (pass === 0 && Math.abs(a[1] - b[1]) < 1e-9) { best = { i: i, a: a, b: b, apex: c, foot: [c[0], a[1]], base: Math.abs(b[0] - a[0]), h: Math.abs(c[1] - a[1]), dir: 'flat' }; break; }
      if (pass === 1 && Math.abs(a[0] - b[0]) < 1e-9) { best = { i: i, a: a, b: b, apex: c, foot: [a[0], c[1]], base: Math.abs(b[1] - a[1]), h: Math.abs(c[0] - a[0]), dir: 'up' }; break; }
    }
    return best;
  }
  GEO.labs.perimarea = GEO.sim.make({
    id: 'perimarea', u: 1, lesson: '1.4', name: 'Perimeter and Area Stretcher',
    blurb: 'Stretch a rectangle, a triangle, or any polygon on a grid. Perimeter (the fence) and area (the carpet) update as you drag.',
    view: PV, axes: true, show: ['meas', 'labels', 'grid', 'coords', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'exact', label: 'Exact √ form', on: true, tip: 'Show slanted sides as square roots, like √13' },
      { k: 'height', label: 'Height', on: true, tip: 'Triangle: the dashed height, straight up from a flat base' },
      { k: 'box', label: 'Box method', on: false, tip: 'Draw a box around the shape. Area = box minus the shaded corners.' }],
    points: { A: [2, 2], B: [8, 2], C: [8, 6], D: [2, 6], E: [0, 0], F: [0, 0], G: [0, 0], H: [0, 0] },
    handles: function (S) { return pmKeys(S); },
    handleName: function (n) { return 'Corner ' + n; },
    init: function (S, rand) {
      var st = S.state;
      if (!st.mode) st.mode = 'rect';
      if (!st.shapes) st.shapes = { rect: cp(PSHAPES.rect), tri: cp(PSHAPES.tri), poly: cp(PSHAPES.poly) };
      st.shapes[st.mode] = rand ? pmRandom(st.mode) : cp(PSHAPES[st.mode]);
      pmLoad(S, st.shapes[st.mode]);
    },
    random: function () { return { A: [2, 2], B: [8, 2], C: [8, 6], D: [2, 6], E: [0, 0], F: [0, 0], G: [0, 0], H: [0, 0] }; },
    move: function (S, n, q, snap) {
      var st = S.state, P = S.P, r = gridMove(q, snap, PV), g = snap ? 1 : 0.1;
      if (st.mode === 'rect') {
        var x0 = P.A[0], y0 = P.A[1], x1 = P.C[0], y1 = P.C[1];
        if (n === 'A' || n === 'D') x0 = Math.min(r[0], x1 - g); else x1 = Math.max(r[0], x0 + g);
        if (n === 'A' || n === 'B') y0 = Math.min(r[1], y1 - g); else y1 = Math.max(r[1], y0 + g);
        rectSet(S, x0, y0, x1, y1); return P[n].slice();
      }
      var pts = pmKeys(S).map(function (k) { return k === n ? r : P[k]; });
      if (!simple(pts) || Math.abs(M.area(pts)) < 0.05) return P[n].slice();
      return r;
    },
    action: function (S, a) {
      var st = S.state;
      if (a.indexOf('pm-') !== 0) return false;
      var m = a.slice(3), pts = cp(pmPts(S)), n = pts.length, i;
      if (m === 'add' && n < 8) {
        var cen = [0, 0]; pts.forEach(function (p) { cen[0] += p[0] / n; cen[1] += p[1] / n; });
        for (var k = 0; k < n; k++) {
          i = (n - 1 + k) % n; // try the last side first
          var p = pts[i], q = pts[(i + 1) % n], mid = M.mid(p, q), nv = M.unit([-(q[1] - p[1]), q[0] - p[0]]);
          if ((mid[0] - cen[0]) * nv[0] + (mid[1] - cen[1]) * nv[1] < 0) nv = M.mul(nv, -1);
          var cand = [Math.round(mid[0] + nv[0]), Math.round(mid[1] + nv[1])], np = pts.slice(0, i + 1).concat([cand], pts.slice(i + 1));
          if (inPV(cand) && simple(np)) { pmLoad(S, np); return true; }
          cand = [Math.round(mid[0] - nv[0] * 0.6), Math.round(mid[1] - nv[1] * 0.6)]; np = pts.slice(0, i + 1).concat([cand], pts.slice(i + 1));
          if (inPV(cand) && simple(np) && Math.abs(M.area(np)) > 0.5) { pmLoad(S, np); return true; }
        }
        return true;
      }
      if (m === 'del' && n > 3) {
        for (i = n - 1; i >= 0; i--) { var dp = pts.slice(0, i).concat(pts.slice(i + 1)); if (simple(dp) && Math.abs(M.area(dp)) > 0.05) { pmLoad(S, dp); return true; } }
        return true;
      }
      if (PSHAPES[m] && m !== st.mode) { pmSave(S); st.mode = m; pmLoad(S, st.shapes[m]); }
      return true;
    },
    draw: function (S) {
      var st = S.state, ks = pmKeys(S), pts = pmPts(S), n = pts.length, sc = S.sc(), hid = S.hidden(), N = function (v) { return S.num(ex(S, v)); };
      var area = Math.abs(M.area(pts)), cen = [0, 0];
      pts.forEach(function (p) { cen[0] += p[0] / n; cen[1] += p[1] / n; });
      var sides = sideInfo(S, pts, ks), per = 0;
      sides.forEach(function (s) { per += s.len; });
      st.sides = sides; st.per = per; st.area = area; st.pieces = null; st.base = null;
      var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
      var bx = [Math.min.apply(null, xs), Math.max.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, ys)];
      st.box = bx;
      if (S.opts.box && st.mode !== 'rect') {
        var bp = [[bx[0], bx[2]], [bx[1], bx[2]], [bx[1], bx[3]], [bx[0], bx[3]]];
        S.raw('<path d="M' + bp.map(function (p) { return pxs(S, p); }).join(' L') + ' Z M' + pts.map(function (p) { return pxs(S, p); }).join(' L') + ' Z" fill="' + S.color('mute') + '" fill-opacity=".28" fill-rule="evenodd" stroke="none"/>');
        S.poly(bp, 'mute', { dash: '6 6', w: 2 });
        if (st.mode === 'tri') {
          st.pieces = triPieces(pts);
          if (st.pieces && S.opts.meas) st.pieces.forEach(function (pc) { var c3 = [(pc.pts[0][0] + pc.pts[1][0] + pc.pts[2][0]) / 3, (pc.pts[0][1] + pc.pts[1][1] + pc.pts[2][1]) / 3], at = M.add(pc.pts[1], M.mul(M.sub(c3, pc.pts[1]), 0.55)); if (sc >= 30 && pc.w * pc.h * sc * sc > 2400) S.text(at, N(pc.a), 'd', { size: 14 }); });
        }
      }
      S.poly(pts, 'a', { fill: 'a', fop: 0.2 });
      /* right-angle boxes */
      if (S.opts.marks) for (var i = 0; i < n; i++) { var pv = pts[(i + n - 1) % n], p = pts[i], nx = pts[(i + 1) % n]; if (Math.abs(M.ang(pv, p, nx) - 90) < 1e-6) S.arc(pv, p, nx, 'ink', false, { r: 12 }); }
      if (st.mode === 'tri') {
        var tb = triBase(pts); st.base = tb;
        if (tb && S.opts.height && !same(tb.apex, tb.foot)) {
          var fA = M.d(tb.a, tb.foot), fB = M.d(tb.b, tb.foot), farE = fA > fB ? tb.a : tb.b, nearE = fA > fB ? tb.b : tb.a;
          if (!onSeg(tb.a, tb.b, tb.foot)) S.seg(nearE, tb.foot, 'mute', { w: 2, dash: '3 5' });
          var onSide = same(tb.foot, tb.a) || same(tb.foot, tb.b);
          if (!onSide) { S.seg(tb.apex, tb.foot, 'c', { w: 2.5, dash: '7 6' }); S.arc(tb.apex, tb.foot, farE, 'c', false, { r: 12 }); }
          var hm = M.mid(tb.apex, tb.foot);
          if (S.opts.meas) S.text(tb.dir === 'flat' ? [hm[0] + 10 / sc, hm[1]] : [hm[0], hm[1] + 14 / sc], 'h = ' + N(tb.h), 'c', { size: 14, anchor: tb.dir === 'flat' ? 'start' : 'middle' });
        }
      }
      /* side lengths go on the outside of each side (this works for dented shapes too) */
      var ccw = M.area(pts) > 0;
      sides.forEach(function (s, i) { var a = pts[i], b = pts[(i + 1) % n], o = M.unit(ccw ? [b[1] - a[1], a[0] - b[0]] : [a[1] - b[1], b[0] - a[0]]); S.seglen(a, b, S.num(s.txt), 'mute', M.sub(M.mid(a, b), o)); });
      var acen = roomy(pts, cen), tb2 = st.base;
      if (tb2 && S.opts.height) { if (tb2.dir === 'flat' && Math.abs(cen[0] - tb2.foot[0]) * sc < 44) acen[0] = tb2.foot[0] + (cen[0] < tb2.foot[0] ? -44 : 44) / sc; if (tb2.dir === 'up' && Math.abs(cen[1] - tb2.foot[1]) * sc < 20) acen[1] = tb2.foot[1] + (cen[1] < tb2.foot[1] ? -20 : 20) / sc; }
      if (S.opts.meas) S.text(acen, 'A = ' + N(area), 'a', { size: 16 });
      ks.forEach(function (k) { S.name(k, cen); });
      var ex2 = exactSum(sides), pTxt = ex2 ? (ex2.whole ? ex2.txt : ex2.txt + ' ≈ ' + dec(per, 2)) : '≈ ' + dec(per, 2);
      st.pTxt = pTxt;
      return { alt: PNAMES[st.mode] + ' ' + ks.join('') + ' on a grid with corners at ' + pts.map(function (p, i) { return ks[i] + '(' + ex(S, p[0]) + ', ' + ex(S, p[1]) + ')'; }).join(', ') + '. Perimeter ' + pTxt + ' units. Area ' + ex(S, area) + ' square units.',
        say: 'Perimeter ' + pTxt.replace(/√/g, 'root ') + '. Area ' + ex(S, area) + '.' };
    },
    side: function (S) {
      var st = S.state, h = '', sides = st.sides, hid = S.hidden(), N = function (v) { return S.num(ex(S, v)); };
      h += '<div class="chips" role="group" aria-label="Shape">' + ['rect', 'tri', 'poly'].map(function (k) { var on = k === st.mode; return '<button class="k-btn ' + (on ? 'k-primary' : 'k-secondary') + '" type="button" data-a="pm-' + k + '" aria-pressed="' + on + '">' + PNAMES[k] + '</button>'; }).join('') + '</div>';
      if (st.mode === 'poly') h += '<div class="chips" style="margin-top:8px"><button class="k-btn k-tertiary" type="button" data-a="pm-add"' + (st.n >= 8 ? ' disabled' : '') + '>+ Add a Corner</button><button class="k-btn k-tertiary" type="button" data-a="pm-del"' + (st.n <= 3 ? ' disabled' : '') + '>− Remove a Corner</button></div>';
      if (hid) h += '<p><b>Estimate first:</b> how long is the fence around it? How many squares fit inside? Then tap Reveal the Numbers.</p>';
      h += '<table><tr><th>Side</th><th>Length</th><th>How</th></tr>' + sides.map(function (s) { return '<tr><td>' + s.nm + '</td><td>' + S.num(s.txt) + '</td><td>' + (hid ? '?' : s.how) + '</td></tr>'; }).join('') + '</table>';
      h += '<p class="big">Perimeter ' + (st.pTxt.charAt(0) === '≈' ? '' : '= ') + S.num(st.pTxt) + ' units</p>';
      h += '<p>Add all the sides: ' + sides.map(function (s) { return S.num(s.txt); }).join(' + ') + '.</p>';
      h += '<p class="big">Area = ' + N(st.area) + ' square units</p>';
      if (st.mode === 'rect') {
        var b = sides[0].len, ht = sides[1].len;
        h += '<p>base × height = ' + N(b) + ' × ' + N(ht) + ' = ' + N(st.area) + '</p>';
        h += '<p>Perimeter: 2<i>b</i> + 2<i>h</i> = 2(' + N(b) + ') + 2(' + N(ht) + ') = ' + N(2 * b + 2 * ht) + '</p>';
        if (near(b, ht) && !hid) h += '<p class="chok">All four sides are equal: it is a square.</p>';
      } else if (st.mode === 'tri') {
        var tb = st.base;
        if (tb) h += '<p>Side ' + sides[tb.i].nm + ' is ' + (tb.dir === 'flat' ? 'flat' : 'straight up and down') + ', so use it as the base. The height goes from ' + KEYS[(tb.i + 2) % 3] + ' straight to that line.<br>½ × base × height = ½ × ' + N(tb.base) + ' × ' + N(tb.h) + ' = ' + N(st.area) + '</p>';
        else h += '<p>No side is flat or straight up and down, so the height is hard to measure. Use the <b>box method</b> instead.</p>';
      } else h += '<p>Count the whole squares inside, then put the part squares together. Or use the <b>box method</b>.</p>';
      if (S.opts.box && st.mode !== 'rect') {
        var bx = st.box, bw = bx[1] - bx[0], bh = bx[3] - bx[2], out = bw * bh - st.area;
        h += '<p><b>Box method:</b> the box is ' + N(bw) + ' × ' + N(bh) + ' = ' + N(bw * bh) + '. ';
        if (st.pieces && st.pieces.length) h += 'The shaded corners are right triangles: ' + st.pieces.map(function (pc) { return '½ × ' + N(pc.w) + ' × ' + N(pc.h) + ' = ' + N(pc.a); }).join(', ') + '. Together they are ' + N(out) + '. ';
        else h += 'The shaded pieces outside the shape add up to ' + N(out) + ' (cut them into right triangles and rectangles to find them). ';
        h += 'Area = ' + N(bw * bh) + ' − ' + N(out) + ' = <b>' + N(st.area) + '</b>.</p>';
      } else if (st.mode !== 'rect') h += '<p class="mute">Turn on <b>Box method</b> to find the area by subtracting.</p>';
      if (S.opts.formula) h += '<p class="rule"><b>Perimeter</b> = the distance around: add all the sides (units). Use the Distance Formula for slanted sides.<br><b>Area</b> = the squares inside (square units). Rectangle: <i>bh</i>. Square: <i>s</i>². Triangle: ½<i>bh</i>, where the height makes a right angle with the base.</p>';
      return h;
    },
    predict: { q: 'A 6 × 4 rectangle has a perimeter of 20. You reshape it into a 5 × 5 square, and the perimeter is still 20. What happens to the area?', c: ['It stays 24', 'It goes up to 25', 'It goes down'], a: 1,
      why: '6 × 4 = 24, but 5 × 5 = 25. The same fence can hold a different amount of carpet. Perimeter and area measure different things.' },
    challenges: [
      { text: 'Rectangle: keep the perimeter at 20 units, but change the area.', setup: function (S) { pmSet(S, 'rect', cp(PSHAPES.rect)); },
        check: function (S) { var s = S.state; return s.mode === 'rect' && near(s.per, 20) && !near(s.area, 24); }, hint: 'Make it 1 wider and 1 shorter, like 7 × 3.', why: '7 × 3 = 21, 8 × 2 = 16, and 9 × 1 = 9. Same fence, different carpet: perimeter and area measure different things.' },
      { text: 'Rectangle: with a perimeter of 20, make the biggest area you can.', setup: function (S) { pmSet(S, 'rect'); },
        check: function (S) { var s = S.state; return s.mode === 'rect' && near(s.per, 20) && near(s.area, 25); }, hint: 'Try making all four sides the same length.', why: 'A 5 × 5 square has an area of 25. With the same perimeter, a square holds more area than any other rectangle.' },
      { text: 'Rectangle: make the area 12 square units and the perimeter 14 units.', setup: function (S) { pmSet(S, 'rect'); },
        check: function (S) { var s = S.state; return s.mode === 'rect' && near(s.area, 12) && near(s.per, 14); }, hint: 'List the rectangles with area 12: 1 × 12, 2 × 6, and 3 × 4. Which one has a perimeter of 14?', why: '3 × 4 = 12, and 3 + 4 + 3 + 4 = 14.' },
      { text: 'Triangle: make a triangle with an area of 6 square units.', setup: function (S) { pmSet(S, 'tri'); },
        check: function (S) { var s = S.state; return s.mode === 'tri' && near(s.area, 6); }, hint: '½ × base × height = 6, so base × height = 12. Try a flat base of 4 and a height of 3.', why: '½ × 4 × 3 = 6. A base of 6 and a height of 2 works too, and so does a base of 3 and a height of 4.' },
      { text: 'Triangle: make a right triangle with legs of 3 and 4. What is its perimeter?', setup: function (S) { pmSet(S, 'tri'); },
        check: function (S) { var s = S.state; if (s.mode !== 'tri') return false; var L = s.sides.map(function (x) { return x.len; }).sort(function (a, b) { return a - b; }); return near(L[0], 3) && near(L[1], 4) && near(L[2], 5); },
        hint: 'Make one side flat and 3 long, and one side straight up and 4 long, meeting at a corner.', why: 'The slanted side is √(3² + 4²) = √25 = 5, so the perimeter is 3 + 4 + 5 = 12 units.' },
      { text: 'Any polygon: make a shape with an area of exactly 10 square units.', setup: function (S) { pmSet(S, 'poly'); },
        check: function (S) { var s = S.state; return s.mode === 'poly' && near(s.area, 10); }, hint: 'Turn on Box method. The box area minus the shaded corners is the area.', why: 'Lots of different shapes have the same area. Area counts the squares inside, no matter the shape.' }
    ]
  });

  /* =====================================================================
     4. Angle Maker (Unit 1, lesson 1.5)
     The vertex O is at (0, 0). Ray OA is the base: it points right (0°), or left (180°) with
     "Base ray on the left". state.th is the direction of ray OB in degrees (0 to 360, counterclockwise).
     ===================================================================== */
  var AR = 4.2;
  var KIND = { zero: ['zero', 'the two rays are on top of each other'], acute: ['acute', 'less than 90°'], right: ['right', 'exactly 90°'],
    obtuse: ['obtuse', 'more than 90° and less than 180°'], straight: ['straight', 'exactly 180°, so the two rays make a line'], reflex: ['reflex', 'more than 180° and less than 360°'] };
  function norm(t) { t = t % 360; if (t < 0) t += 360; if (t >= 359.9999) t = 0; return t; }
  function amView(S) { var nar = (window.innerWidth || 1000) < 600; if (nar) return S.opts.full ? [-5, 5, -5.5, 5.5] : [-5, 5, -3, 5.5]; return S.opts.full ? [-5.6, 5.6, -5.6, 5.6] : [-5.6, 5.6, -3.4, 5.6]; }
  function amMeas(S) { return S.opts.flip ? norm(180 - S.state.th) : S.state.th; }
  function amKind(m, tol) { if (m < tol || m > 360 - tol) return 'zero'; if (Math.abs(m - 90) < tol) return 'right'; if (m < 90) return 'acute'; if (Math.abs(m - 180) < tol) return 'straight'; if (m < 180) return 'obtuse'; return 'reflex'; }
  /* where the ray's handle sits: just outside the protractor, but never off the picture */
  function amPos(S, th) {
    var V = amView(S), r = AR + 0.75, s = Math.sin(th * Math.PI / 180), c = Math.cos(th * Math.PI / 180);
    if (s < -1e-9) r = Math.min(r, (-V[2] - 0.5) / -s);
    if (Math.abs(c) > 1e-9) r = Math.min(r, (V[1] - 0.5) / Math.abs(c));
    return M.polar([0, 0], r, th);
  }
  function amSet(S, th, flip) { S.state.th = th; if (flip != null) S.opts.flip = flip; }
  /* an arc around c of radius rpx pixels, from direction a0 turning sweep degrees (positive = counterclockwise) */
  function arcP(S, c, rpx, a0, sweep, col, o) {
    o = o || {};
    if (Math.abs(sweep) < 0.01) return;
    if (Math.abs(sweep) > 359.9) sweep = sweep > 0 ? 359.9 : -359.9;
    var r = rpx / S.sc(), p1 = pxs(S, M.polar(c, r, a0)), p2 = pxs(S, M.polar(c, r, a0 + sweep)), lg = Math.abs(sweep) > 180 ? 1 : 0, sw = sweep > 0 ? 0 : 1, R = f1(rpx);
    if (o.fill) S.raw('<path d="M' + pxs(S, c) + ' L' + p1 + ' A' + R + ' ' + R + ' 0 ' + lg + ' ' + sw + ' ' + p2 + ' Z" fill="' + S.color(col) + '" fill-opacity=".2" stroke="none"/>');
    S.raw('<path d="M' + p1 + ' A' + R + ' ' + R + ' 0 ' + lg + ' ' + sw + ' ' + p2 + '" fill="none" stroke="' + S.color(col) + '" stroke-width="' + (o.w || 3) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>');
  }
  function drawProt(S) {
    var O = [0, 0], sc = S.sc(), full = S.opts.full, flip = S.opts.flip, Rp = AR * sc, th = S.state.th, k;
    if (full) S.circle(O, AR, 'e', { fill: 'e', fop: 0.08, w: 2 });
    else S.raw('<path d="M' + pxs(S, [AR, 0]) + ' A' + f1(Rp) + ' ' + f1(Rp) + ' 0 0 0 ' + pxs(S, [-AR, 0]) + ' Z" fill="' + S.color('e') + '" fill-opacity=".08" stroke="' + S.color('e') + '" stroke-width="2"/>');
    S.seg([-AR, 0], [AR, 0], 'e', { w: 1.5, op: 0.8 });
    S.seg([0, -10 / sc], [0, 10 / sc], 'e', { w: 1.5 });
    var top = full ? 359 : 180, perDeg = Rp * Math.PI / 180, tstep = perDeg >= 3 ? 1 : 5;
    for (k = 0; k <= top; k += tstep) {
      var len = k % 10 === 0 ? 13 : k % 5 === 0 ? 8 : 5, p1 = M.polar(O, AR, k), p2 = M.polar(O, AR - len / sc, k);
      S.seg(p1, p2, 'e', { w: k % 10 === 0 ? 1.5 : 1, op: k % 10 === 0 ? 1 : 0.8 });
    }
    var ro = Rp - 25, ri = Rp - 47;
    arcP(S, O, Rp - 36, 0, full ? 359.9 : 180, 'e', { w: 1, dash: '2 4' });
    var hl = S.opts.hl, act = flip ? 'o' : 'i';
    [['i', ri], ['o', ro]].forEach(function (sk) {
      var r = sk[1], per10 = r * Math.PI / 18, step = per10 >= 26 ? 10 : per10 >= 13 ? 20 : 30, on = sk[0] === act;
      var col = hl ? (on ? 'b' : 'mute') : 'ink', size = hl ? (on ? 13 : 11) : 12;
      for (var a = 0; a <= (full ? 350 : 180); a += step) {
        var lab = sk[0] === 'i' ? a : norm(180 - a);
        S.text(M.polar(O, r / sc, a), String(Math.round(lab)), col, { size: size, bold: hl ? on : false });
      }
    });
    if (S.opts.meas && (full || th <= 180)) S.circle(M.polar(O, (act === 'i' ? ri : ro) / sc, th), 15 / sc, 'c', { w: 2.5 });
    return { ri: ri, ro: ro };
  }
  GEO.labs.anglemaker = GEO.sim.make({
    id: 'anglemaker', defaults: { grid: false }, u: 1, lesson: '1.5', name: 'Angle Maker',
    blurb: 'Swing a ray around a protractor to build any angle from 0° to 360°. Learn which scale to read, and watch the angle’s name change.',
    view: function (S) { return amView(S); }, show: ['meas', 'labels', 'grid', 'marks', 'formula', 'snap', 'trace', 'estimate'],
    opts: [{ k: 'prot', label: 'Protractor', on: true, tip: 'Turn it off to estimate the angle by eye' },
      { k: 'full', label: 'Full-circle protractor', on: false, tip: 'A 360° protractor instead of a half circle' },
      { k: 'flip', label: 'Base ray on the left', on: false, tip: 'Ray OA points left, so the angle opens the other way' },
      { k: 'hl', label: 'Highlight the scale to read', on: true, tip: 'Brighten the scale that starts at 0 on ray OA' }],
    points: { B: [3, 3] },
    handleName: function () { return 'Ray OB'; },
    init: function (S, rand) { S.state.th = rand ? rnd(5, 355) : 40; var p = amPos(S, S.state.th); S.P.B[0] = p[0]; S.P.B[1] = p[1]; },
    random: function () { return { B: [3, 3] }; },
    move: function (S, n, q, snap) { var t = M.deg(M.dir([0, 0], q)); if (snap) t = Math.round(t); S.state.th = norm(t); return amPos(S, S.state.th); },
    keyMove: function (S, n, d, sh) {
      var dir = (d[0] || d[1]) > 0 ? 1 : -1, step = (S.opts.snap ? 1 : 0.5) * (sh ? 5 : 1), t = S.state.th + dir * step * (S.opts.flip ? -1 : 1);
      S.state.th = norm(S.opts.snap ? Math.round(t) : t); return amPos(S, S.state.th);
    },
    draw: function (S) {
      var O = [0, 0], st = S.state, P = S.P, sc = S.sc(), V = amView(S), th = st.th, flip = S.opts.flip, b0 = flip ? 180 : 0, hid = S.hidden();
      var m = amMeas(S), kind = amKind(m, S.opts.snap ? 1e-6 : 0.25), Rp = AR * sc;
      st.m = m; st.kind = kind;
      var pB = amPos(S, th); P.B[0] = pB[0]; P.B[1] = pB[1];
      var sk = { ri: Rp - 47 };
      if (S.opts.prot && !hid) sk = drawProt(S);
      var A = M.polar(O, Math.min(AR + 0.9, V[1] - 0.45), b0);
      S.ray(O, A, 'a', { w: 3.5 }); S.ray(O, P.B, 'e', { w: 3.5 });
      /* the angle itself */
      var rArc = Math.min(46, sk.ri - 44), sweep = flip ? -m : m;
      if (kind === 'right') S.arc(A, O, P.B, 'c', false, { r: 18 });
      else if (S.opts.marks) arcP(S, O, rArc, b0, sweep, 'c', { fill: true });
      if (kind === 'reflex' && !S.opts.full && S.opts.prot) {
        arcP(S, O, Math.max(18, rArc - 18), b0, flip ? 360 - m : -(360 - m), 'mute', { w: 2, dash: '4 5' });
        if (S.opts.meas && !hid) S.text(M.polar(O, (Math.max(18, rArc - 18) + 22) / sc, b0 + (flip ? 360 - m : -(360 - m)) / 2), S.deg(360 - m), 'mute', { size: 13 });
      }
      if (S.opts.meas && kind !== 'zero') { var lr = Math.min(m < 30 || m > 330 ? 96 : 74, sk.ri - 30); S.text(M.polar(O, lr / sc, b0 + sweep / 2), S.num(S.deg(m)), 'c', { size: 17 }); }
      S.dot(O, 'ink', 5); S.dot(A, 'a', 5);
      if (S.opts.labels) {
        S.text([0, -20 / sc], 'O', 'ink');
        S.text(M.add(A, [0, -20 / sc]), 'A', 'a');
        S.text(M.add(P.B, M.polar([0, 0], 24 / sc, th + (flip ? -90 : 90))), 'B', 'e');
      }
      if (sc >= 36) S.text([V[0] + 12 / sc, V[3] - 18 / sc], 'm∠AOB = ' + S.num(S.deg(m)), 'ink', { anchor: 'start', size: 17 });
      if (sc >= 36) S.text([V[0] + 12 / sc, V[3] - 42 / sc], hid ? '?' : KIND[kind][0] + (kind === 'zero' ? ' angle' : ''), 'c', { anchor: 'start', size: 16 });
      return { alt: 'Angle AOB with vertex O. Ray OA points ' + (flip ? 'left' : 'right') + '. Angle AOB measures ' + S.deg(m) + ', so it is ' + KIND[kind][0] + '.' + (S.opts.prot ? ' A protractor is centered on O.' : ''),
        say: S.fmt(m) + ' degrees, ' + KIND[kind][0] + '.' };
    },
    side: function (S) {
      var st = S.state, m = st.m, k = st.kind, hid = S.hidden(), flip = S.opts.flip, h = '';
      h += '<p class="big">m∠AOB = ' + S.num(S.deg(m)) + '</p>';
      if (hid) h += '<p><b>Estimate first:</b> about how many degrees is it? Is it acute, right, obtuse, straight, or reflex? Then tap Reveal the Numbers.</p>';
      else h += '<p>It is ' + (k === 'zero' ? 'a <b>zero angle</b>' : (k === 'acute' || k === 'obtuse' ? 'an' : 'a') + ' <b>' + KIND[k][0] + ' angle</b>') + ': ' + KIND[k][1] + '.</p>';
      h += '<table><tr><th>Name</th><th>Size</th></tr>' + ['acute', 'right', 'obtuse', 'straight', 'reflex'].map(function (x) { var on = !hid && x === k; return '<tr' + (on ? ' style="font-weight:800"' : '') + '><td>' + (on ? '✓ ' : '') + KIND[x][0] + '</td><td>' + KIND[x][1] + '</td></tr>'; }).join('') + '</table>';
      if (S.opts.prot) {
        h += '<p><b>Which scale do you read?</b> The one that starts at 0 on your base ray. ' + (flip ? 'Ray OA points <b>left</b>, to the 0 on the <b>outer</b> scale, so read the outer scale.' : 'Ray OA points <b>right</b>, to the 0 on the <b>inner</b> scale, so read the inner scale.') + '</p>';
        if (!hid && m > 0 && m < 180) {
          if (Math.abs(m - 90) < 1e-6) h += '<p>At 90°, both scales say 90.</p>';
          else h += '<p>The other scale says ' + S.deg(180 - m) + ' at the same spot. That is the angle on the other side of ray OB (' + S.fmt(m) + ' + ' + S.fmt(180 - m) + ' = 180). Check with your eyes: this angle is ' + (m < 90 ? 'smaller than a square corner, so it has to be the smaller number.' : 'bigger than a square corner, so it has to be the bigger number.') + '</p>';
        }
        if (!hid && k === 'reflex') h += S.opts.full ? '<p>A full-circle protractor keeps going past 180°, so just keep reading the same scale.</p>'
          : '<p>A half protractor stops at 180°. Measure the small angle on the other side instead: ' + S.deg(360 - m) + '. Then subtract it from a full turn: 360° − ' + S.deg(360 - m) + ' = ' + S.deg(m) + '.</p>';
      } else h += '<p class="mute">The protractor is off. Guess the size, then turn it back on to check.</p>';
      if (S.opts.formula) h += '<p class="rule"><b>Measuring an angle:</b> put the center of the protractor on the vertex and line up one ray with 0. Read the scale that starts at 0 on that ray.<br>Name the angle with the vertex in the middle: ∠AOB or ∠BOA.</p>';
      return h;
    },
    predict: { q: 'The base ray of an angle lines up with the 0 on the outer scale. The other ray crosses 50 on the inner scale and 130 on the outer scale. What is the angle?', c: ['50°', '130°', '180°', 'You can’t tell'], a: 1,
      why: 'Read the scale that starts at 0 on the base ray. That is the outer scale, so the angle is 130°. Check with your eyes: it opens wider than a square corner, so it is obtuse.' },
    challenges: [
      { text: 'Make an angle of exactly 65°.', setup: function (S) { amSet(S, 20, false); },
        check: function (S) { return near(S.state.m, 65); }, hint: 'Start at 0 on ray OA. Count up by tens to 60, then 5 small marks more.', why: '65° is less than 90°, so it is an acute angle.' },
      { text: 'Make a right angle.', check: function (S) { return S.state.kind === 'right'; }, hint: 'A right angle is a square corner.', why: 'A right angle is exactly 90°. The little square in the corner means “right angle.”' },
      { text: 'The base ray is now on the left. Make an angle of 40°. Which scale do you read?', setup: function (S) { amSet(S, 150, true); },
        check: function (S) { return S.opts.flip && near(S.state.m, 40); }, hint: 'Ray OA points to the 0 on the outer scale, so count on the outer scale.', why: 'With the base ray on the left, the 0 is on the outer scale. The inner scale says 140° at the same spot, but this angle is clearly smaller than a square corner.' },
      { text: 'Make an obtuse angle of 135°.', setup: function (S) { amSet(S, 60, false); },
        check: function (S) { return near(S.state.m, 135); }, hint: 'Go to 90, then 45 more.', why: '135° is between 90° and 180°, so it is obtuse.' },
      { text: 'Make a reflex angle of 250°.', setup: function (S) { amSet(S, 120, false); },
        check: function (S) { return near(S.state.m, 250); }, hint: 'Go past the straight angle (180°), then 70° more. On a half protractor, the small angle on the other side should be 360 − 250 = 110°.', why: 'A reflex angle is more than 180° and less than 360°. 250° and the 110° on the other side make a full turn: 250 + 110 = 360.' },
      { text: 'Make a straight angle.', check: function (S) { return S.state.kind === 'straight'; }, hint: 'Point the two rays in opposite directions.', why: 'A straight angle is 180°. Its two rays make a line.' }
    ]
  });
})();
