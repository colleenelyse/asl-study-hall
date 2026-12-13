/* asl.cool/geometry — animated explanations (2026-12-12, Colleen: "make explanations as visual and animated as possible,
   with clear explanations, when students are learning or when they make a mistake").
   A short step-by-step movie for a figure, built from the figure itself, that SHOWS why:
   • parallel lines + transversal (TV() figures, Unit 3; f.tv):
       corresponding → slide along the transversal · alternate → spin half a turn around the transversal's middle
       vertical → spin around the crossing · linear pair → the two angles sweep a half turn (180°) · others → slide, then linear pair
       lines not known to be parallel (f.tv.par false, Lesson 3.3) → the converse: does the copy FIT? then the lines are parallel
   • triangles (Lesson 5.1): Triangle Sum → the two bottom corners spin up to the top and line up into a straight line (180°)
       Exterior Angle → the two remote corners slide/spin into the exterior angle and fill it exactly
   Students step with Back / Next / Watch Again; nothing moves faster than they choose. Reduced motion = no movement.
   window.GEO.anim = { can(f, pair), player(el, f, opts) }. Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  var S = 40, INK = '#eef0fa', MUTE = '#a4aaca', LINE = '#c9cdea', BG = '#12142a';
  var CG = '#f5c537', CU = '#4fd1c5', CH = '#f2668b', CS = '#3ecf8e', CP = '#a685f2';
  var CORNER = ['top left', 'top right', 'bottom left', 'bottom right'];
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function f1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function unit(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1; return [v[0] / l, v[1] / l]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function isNum(s) { return /^\d+(\.\d+)?°$/.test(s || ''); }
  function num(s) { return parseFloat(s); }

  /* ---------- angles as {V, d1, d2} in screen pixels ---------- */
  function A3(V, P1, P2) { return { V: V, d1: unit(sub(P1, V)), d2: unit(sub(P2, V)) }; }
  function sector(a, r) {
    var V = a.V, p = [V[0] + a.d1[0] * r, V[1] + a.d1[1] * r], q = [V[0] + a.d2[0] * r, V[1] + a.d2[1] * r];
    var sw = a.d1[0] * a.d2[1] - a.d1[1] * a.d2[0] > 0 ? 1 : 0;
    return 'M' + f1(V[0]) + ' ' + f1(V[1]) + 'L' + f1(p[0]) + ' ' + f1(p[1]) + 'A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + f1(q[0]) + ' ' + f1(q[1]) + 'Z';
  }
  function labPos(a, r) { var m = unit([a.d1[0] + a.d2[0], a.d1[1] + a.d2[1]]); return [a.V[0] + m[0] * r, a.V[1] + m[1] * r]; }
  function txt(p, t, c, size) { return '<text x="' + f1(p[0]) + '" y="' + f1(p[1] + 6) + '" text-anchor="middle" fill="' + c + '" font-size="' + (size || 16) + '" font-weight="800" stroke="' + BG + '" stroke-width="5" paint-order="stroke">' + esc(t) + '</text>'; }
  function seg(A, B, w, c, dash) { return '<line x1="' + f1(A[0]) + '" y1="' + f1(A[1]) + '" x2="' + f1(B[0]) + '" y2="' + f1(B[1]) + '" stroke="' + (c || LINE) + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="7 6"' : '') + '/>'; }
  function along(V, d, r) { return [V[0] + d[0] * r, V[1] + d[1] * r]; }
  function rotPt(p, c, deg) { var r = deg * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; }
  function rotDir(d, deg) { return rotPt(d, [0, 0], deg); }
  // move an angle: slide by a vector, or spin 180° around a center; t goes from 0 to 1
  function moved(a, how, t) {
    if (how.by) { var dx = how.by[0] * t, dy = how.by[1] * t; return { V: [a.V[0] + dx, a.V[1] + dy], d1: a.d1, d2: a.d2 }; }
    var deg = 180 * t; return { V: rotPt(a.V, how.c, deg), d1: rotDir(a.d1, deg), d2: rotDir(a.d2, deg) };
  }
  function done(gh) { return { k: gh.k, how: gh.how, done: 1 }; }

  /* ================= scene 1: parallel lines and a transversal ================= */
  function tvGeo(tv) {
    var th = (tv.th || 60) * Math.PI / 180, lean = tv.lean || 1, G = tv.gap || 3, dx = (G / 2) / Math.tan(th);
    var P = { a: [0, G], b: [9, G], e: [0, 0], f: [9, 0], p: [4.5 + lean * dx, G], q: [4.5 - lean * dx, 0] };
    var ux = lean * Math.cos(th) * 1.7, uy = Math.sin(th) * 1.7;
    P.t = [P.p[0] + ux, G + uy]; P.u = [P.q[0] - ux, -uy];
    P.t2 = [P.p[0] + ux * 1.35, G + uy * 1.35]; P.u2 = [P.q[0] - ux * 1.35, -uy * 1.35];
    var C = { 1: ['t', 'p', 'a'], 2: ['b', 'p', 't'], 3: ['a', 'p', 'q'], 4: ['q', 'p', 'b'], 5: ['p', 'q', 'e'], 6: ['f', 'q', 'p'], 7: ['e', 'q', 'u'], 8: ['u', 'q', 'f'] };
    var x0 = Math.min(-0.7, P.u2[0] - 0.3, P.t2[0] - 0.3), x1 = Math.max(10.4, P.t2[0] + 0.6, P.u2[0] + 0.6), y0 = P.u2[1] - 0.5, y1 = P.t2[1] + 0.5;
    var Q = {}; for (var k in P) Q[k] = [(P[k][0] - x0) * S, (y1 - P[k][1]) * S];
    var g = { P: Q, W: (x1 - x0) * S, H: (y1 - y0) * S, M: [(Q.p[0] + Q.q[0]) / 2, (Q.p[1] + Q.q[1]) / 2], acute: lean > 0 ? [2, 3, 6, 7] : [1, 4, 5, 8], ln: tv.ln === false ? null : (tv.ln || ['m', 'n', 't']), par: tv.par !== false };
    g.A = function (k) { var c = C[k]; return A3(Q[c[1]], Q[c[0]], Q[c[2]]); };
    g.base = function (fr) {
      var h = '', pg = fr.parGlow;
      if (fr.band) h += '<rect x="0" y="' + f1(Q.a[1]) + '" width="' + f1(g.W) + '" height="' + f1(Q.e[1] - Q.a[1]) + '" fill="' + CU + '" opacity=".10"/><text x="8" y="' + f1((Q.a[1] + Q.e[1]) / 2 + 5) + '" fill="' + MUTE + '" font-size="13" font-weight="700">between the lines</text>';
      h += seg([0, Q.a[1]], [g.W, Q.a[1]], pg ? 4 : 2.5, pg ? CS : null) + seg([0, Q.e[1]], [g.W, Q.e[1]], pg ? 4 : 2.5, pg ? CS : null) + seg(Q.u2, Q.t2);
      if (g.par || pg) [Q.a[1], Q.e[1]].forEach(function (y) { var x = 0.22 * g.W; h += '<path d="M' + f1(x - 7) + ' ' + f1(y - 6) + 'L' + f1(x + 2) + ' ' + f1(y) + 'L' + f1(x - 7) + ' ' + f1(y + 6) + '" fill="none" stroke="' + (pg ? CS : LINE) + '" stroke-width="2.5" stroke-linejoin="round"/>'; });
      if (g.ln) h += '<text x="' + f1(g.W - 16) + '" y="' + f1(Q.a[1] - 8) + '" fill="' + MUTE + '" font-size="17" font-style="italic" font-weight="700">' + esc(g.ln[0]) + '</text><text x="' + f1(g.W - 16) + '" y="' + f1(Q.e[1] - 8) + '" fill="' + MUTE + '" font-size="17" font-style="italic" font-weight="700">' + esc(g.ln[1]) + '</text><text x="' + f1(Q.t2[0] + 8) + '" y="' + f1(Q.t2[1] + 12) + '" fill="' + MUTE + '" font-size="17" font-style="italic" font-weight="700">' + esc(g.ln[2]) + '</text>';
      return h;
    };
    g.dots = function () { return '<circle cx="' + f1(Q.p[0]) + '" cy="' + f1(Q.p[1]) + '" r="3.5" fill="' + INK + '"/><circle cx="' + f1(Q.q[0]) + '" cy="' + f1(Q.q[1]) + '" r="3.5" fill="' + INK + '"/>'; };
    return g;
  }
  function corner(k) { return (k - 1) % 4; }
  function atP(k) { return k <= 4; }
  function inside(k) { return atP(k) ? corner(k) >= 2 : corner(k) <= 1; }
  function partner(k) { return atP(k) ? k + 4 : k - 4; }
  function kind(i, j) {
    if (atP(i) === atP(j)) return corner(i) + corner(j) === 3 ? 'vertical' : 'linear';
    if (corner(i) === corner(j)) return 'corresponding';
    if (corner(i) + corner(j) === 3) return inside(i) ? 'alt-int' : 'alt-ext';
    if (corner(i) % 2 === corner(j) % 2 && inside(i) === inside(j)) return inside(i) ? 'cons-int' : 'cons-ext';
    return 'other';
  }
  var NAME = { corresponding: 'corresponding angles', 'alt-int': 'alternate interior angles', 'alt-ext': 'alternate exterior angles', 'cons-int': 'consecutive interior angles', 'cons-ext': 'consecutive exterior angles', vertical: 'vertical angles', linear: 'a linear pair' };
  var CONV = { corresponding: 'Corresponding Angles Converse', 'alt-int': 'Alternate Interior Angles Converse', 'alt-ext': 'Alternate Exterior Angles Converse', 'cons-int': 'Consecutive Interior Angles Converse', 'cons-ext': 'Consecutive Exterior Angles Converse' };
  function lab(a, k) { var g = a[k]; return g == null ? null : String([].concat(g)[0]); }
  function unknown(s, k) { return s == null || s === String(k) || s === '?' || /^[a-z]°?$/.test(s); }
  function tvPair(tv, pair) {
    if (pair && pair.length === 2 && pair[0] !== pair[1]) return pair;
    var m = []; for (var k = 1; k <= 8; k++) if (lab(tv.a, k) != null) m.push(k);
    return m.length === 2 ? m : null;
  }
  // a half turn made by two angles side by side at one vertex
  function halfOf(a, b) {
    var near = function (u, v) { return Math.abs(u[0] - v[0]) + Math.abs(u[1] - v[1]) < 0.01; };
    var sh = near(a.d1, b.d1) || near(a.d1, b.d2) ? a.d1 : a.d2, o1 = sh === a.d1 ? a.d2 : a.d1, o2 = near(b.d1, sh) ? b.d2 : b.d1;
    return { V: a.V, o1: o1, o2: o2, mid: sh };
  }
  function tvMovie(f, pair) {
    var tv = f.tv, pr = tvPair(tv, pair); if (!pr) return null;
    var i = pr[0], j = pr[1], Li = lab(tv.a, i), Lj = lab(tv.a, j);
    if (Li == null) Li = String(i); if (Lj == null) Lj = String(j);
    if (unknown(Li, i) && !unknown(Lj, j)) { var t = i; i = j; j = t; t = Li; Li = Lj; Lj = t; }
    var g = tvGeo(tv), sameSz = (g.acute.indexOf(i) >= 0) === (g.acute.indexOf(j) >= 0), k = kind(i, j), conv = !g.par;
    var bare = unknown(Li, i) && unknown(Lj, j), ask = unknown(Lj, j) && !bare, v = isNum(Li) ? num(Li) : null;
    var ans = !conv && v != null && ask ? (sameSz ? v : 180 - v) : null;
    var A = '∠' + i, B = '∠' + j, show = {};
    show[i] = { t: bare ? String(i) : Li, c: CG }; show[j] = { t: ask ? '?' : bare ? String(j) : Lj, c: CU };
    function S2(extra) { var o = {}, x; for (x in show) o[x] = show[x]; for (x in extra || {}) o[x] = extra[x]; return o; }
    var m0 = g.ln ? g.ln[0] : 'm', n0 = g.ln ? g.ln[1] : 'n';
    var F = [{ show: S2(), cap: 'Here are the two angles: <b>' + A + '</b> (' + (bare ? '' : esc(Li) + ', ') + 'yellow) and <b>' + B + '</b> (' + (ask ? 'the one to find, ' : bare ? '' : esc(Lj) + ', ') + 'blue). ' +
      (conv ? 'We do NOT know yet if lines <i>' + m0 + '</i> and <i>' + n0 + '</i> are parallel. That is the question.' : 'Lines <i>' + m0 + '</i> and <i>' + n0 + '</i> are parallel.') }];
    var slideBy = function (from, to) { return { by: sub(g.A(to).V, g.A(from).V) }; };
    if (conv && (k === 'vertical' || k === 'linear')) {
      F.push({ show: S2(), glow: [i, j], cap: A + ' and ' + B + ' are at the <b>same crossing</b> (' + NAME[k] + '). They are ' + (k === 'vertical' ? 'always equal' : 'always 180° together') + ', no matter which way the lines go. So they tell us <b>nothing</b> about whether <i>' + m0 + '</i> ∥ <i>' + n0 + '</i>.' });
      return { g: g, frames: F };
    }
    if (conv) F.push({ show: S2(), band: k === 'alt-int' || k === 'cons-int', cap: A + ' and ' + B + ' are <b>' + (NAME[k] || 'angles at different crossings') + '</b>. The rule: <b>if</b> ' + (k === 'cons-int' || k === 'cons-ext' ? 'they add to 180°' : 'they are equal') + ', <b>then</b> the lines are parallel' + (CONV[k] ? ' (the <b>' + CONV[k] + '</b>)' : '') + '. Let\'s test it.' });
    var lastGhost = null;
    if (k === 'corresponding') {
      lastGhost = { k: i, how: slideBy(i, j) };
      F.push({ show: S2(), ghost: lastGhost, cap: (conv ? 'Copy ' + A + ' and slide it' : A + ' and ' + B + ' are <b>corresponding angles</b>: both sit in the <b>' + CORNER[corner(i)] + '</b> corner of their crossing. Watch ' + A + ' slide') + ' along the transversal to the other crossing.' });
      if (!conv) F.push({ show: S2(), ghost: done(lastGhost), glow: [j], cap: 'It lands exactly on ' + B + '. Parallel lines make the same angles at both crossings, so <b>corresponding angles are equal</b>.' });
    } else if (k === 'alt-int' || k === 'alt-ext') {
      lastGhost = { k: i, how: { c: g.M } };
      if (!conv) F.push({ show: S2(), band: 1, cap: A + ' and ' + B + ' are <b>' + NAME[k] + '</b>: both are ' + (k === 'alt-int' ? '<b>between</b>' : '<b>outside</b>') + ' the parallel lines, on <b>opposite sides</b> of the transversal (a ' + (k === 'alt-int' ? 'Z' : 'stretched Z') + ' shape).' });
      F.push({ show: S2(), ghost: lastGhost, cap: 'Watch: spin ' + (conv ? 'a copy of ' : '') + A + ' half a turn around the middle point of the transversal.' });
      if (!conv) F.push({ show: S2(), ghost: done(lastGhost), glow: [j], cap: 'It lands exactly on ' + B + '. So <b>' + NAME[k] + ' are equal</b> when the lines are parallel.' });
    } else if (k === 'vertical') {
      lastGhost = { k: i, how: { c: g.A(i).V } };
      F.push({ show: S2(), ghost: lastGhost, cap: A + ' and ' + B + ' are <b>vertical angles</b>: across from each other at the same crossing. Watch ' + A + ' spin half a turn around the crossing point.' });
      F.push({ show: S2(), ghost: done(lastGhost), glow: [j], cap: 'It lands exactly on ' + B + '. <b>Vertical angles are equal.</b>' });
      lastGhost = null;
    } else if (k === 'linear') {
      F.push({ show: S2(), half: halfOf(g.A(i), g.A(j)), cap: A + ' and ' + B + ' sit side by side and make one straight line: a <b>linear pair</b>. Together they fill a half turn, <b>180°</b>.' });
    } else {
      var p2 = partner(i), sh = {}; sh[p2] = { t: show[i].t, c: CG, ghost: 1 };
      var g1 = { k: i, how: slideBy(i, p2) };
      F.push({ show: S2(), ghost: g1, cap: (conv ? '' : k === 'other' ? A + ' and ' + B + ' are not a named pair, but we can still connect them. ' : A + ' and ' + B + ' are <b>' + NAME[k] + '</b>: on the <b>same side</b> of the transversal, ' + (k === 'cons-int' ? 'both between' : 'both outside') + ' the parallel lines. ') + 'First, slide ' + (conv ? 'a copy of ' : '') + A + ' along the transversal to the other crossing.' });
      if (!conv) F.push({ show: S2(sh), glow: [p2], cap: 'It lands on <b>∠' + p2 + '</b> (corresponding angles are equal), so ∠' + p2 + ' is ' + (bare ? 'the same size as ' + A : 'also ' + esc(Li)) + '.' });
      F.push({ show: S2(sh), half: halfOf(g.A(p2), g.A(j)), cap: conv ? 'If the lines are parallel, the copy and ' + B + ' make one straight line: <b>180°</b> together.' : 'Now ∠' + p2 + ' and ' + B + ' sit side by side on one straight line: a <b>linear pair</b>. Together they make <b>180°</b>.' });
    }
    // the conclusion
    var cap, end = {}, fr = { glow: [j] };
    if (conv) {
      var need = (k === 'cons-int' || k === 'cons-ext') ? 'supp' : 'eq', vj = isNum(Lj) ? num(Lj) : null;
      if (v != null && vj != null) {
        var ok = need === 'eq' ? v === vj : v + vj === 180;
        cap = ok ? (need === 'eq' ? 'The copy fits exactly: ' + v + '° = ' + vj + '°.' : v + '° + ' + vj + '° = 180°.') + ' So <b><i>' + m0 + '</i> ∥ <i>' + n0 + '</i></b>, by the ' + (CONV[k] || 'converse') + '.'
          : (need === 'eq' ? 'The copy does NOT fit: ' + v + '° ≠ ' + vj + '°.' : v + '° + ' + vj + '° = ' + (v + vj) + '°, not 180°.') + ' So <i>' + m0 + '</i> and <i>' + n0 + '</i> are <b>NOT parallel</b>. (If they were, the angles would ' + (need === 'eq' ? 'match' : 'add to 180°') + '.)';
        if (ok) fr.parGlow = 1;
      } else if (bare) cap = 'So <b>if</b> ' + A + (need === 'eq' ? ' ≅ ' + B : ' and ' + B + ' add to 180°') + ', <b>then</b> <i>' + m0 + '</i> ∥ <i>' + n0 + '</i>. That is the <b>' + (CONV[k] || 'converse') + '</b>.';
      else cap = 'For <i>' + m0 + '</i> ∥ <i>' + n0 + '</i>, these angles must ' + (need === 'eq' ? 'be <b>equal</b>: ' + esc(Li) + ' = ' + esc(Lj) : '<b>add to 180°</b>: ' + esc(Li) + ' + ' + esc(Lj) + ' = 180') + '. Write that equation and solve for x.';
      if (lastGhost) fr.ghost = done(lastGhost);
    } else {
      if (ans != null) end[j] = { t: ans + '°', c: CS };
      if (bare) cap = sameSz ? 'So ' + A + ' and ' + B + ' are <b>equal</b>.' : 'So ' + A + ' and ' + B + ' <b>add to 180°</b>.';
      else if (sameSz) cap = ans != null ? 'So ' + B + ' = ' + A + ' = <b>' + ans + '°</b>.' : 'So the two angles are <b>equal</b>: ' + esc(Li) + ' = ' + esc(Lj) + '. Write that equation and solve it.';
      else cap = ans != null ? 'So ' + A + ' + ' + B + ' = 180°, and ' + B + ' = 180° − ' + v + '° = <b>' + ans + '°</b>.' : 'So the two angles <b>add to 180°</b>: ' + esc(Li) + ' + ' + esc(Lj) + ' = 180. Write that equation and solve it.';
      cap += sameSz ? ' <span class="ga-rule">Same look, same size: both ' + (g.acute.indexOf(i) >= 0 ? 'small (acute)' : 'big (obtuse)') + '.</span>' : ' <span class="ga-rule">One small angle and one big angle: they add to 180°, they are NOT equal.</span>';
    }
    fr.show = S2(end); fr.cap = cap; F.push(fr);
    return { g: g, frames: F };
  }

  /* ================= scene 2: a triangle (Lesson 5.1) ================= */
  function triGeo(f) {
    var P = f.P, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, k;
    for (k in P) { x0 = Math.min(x0, P[k][0]); x1 = Math.max(x1, P[k][0]); y0 = Math.min(y0, P[k][1]); y1 = Math.max(y1, P[k][1]); }
    x0 -= 1.6; x1 += 1.6; y0 -= 0.9; y1 += 1.4; var sc = Math.min(75, 480 / (x1 - x0), 330 / (y1 - y0));      // drawn at about its real size, so labels stay readable
    var Q = {}; for (k in P) Q[k] = [(P[k][0] - x0) * sc, (y1 - P[k][1]) * sc];
    var g = { P: Q, W: (x1 - x0) * sc, H: (y1 - y0) * sc };
    var ks = Object.keys(Q); g.mid = [0, 0]; ks.forEach(function (n) { g.mid[0] += Q[n][0] / ks.length; g.mid[1] += Q[n][1] / ks.length; });
    g.A = function (key) { return A3(Q[key.charAt(1)], Q[key.charAt(0)], Q[key.charAt(2)]); };
    g.base = function (fr) {
      var h = '';
      (f.s || []).forEach(function (s) { for (var i = 0; i + 1 < s.length; i++) h += seg(Q[s.charAt(i)], Q[s.charAt(i + 1)], 3, LINE); });
      if (fr.par) h += seg(fr.par[0], fr.par[1], 2.5, CP, 1);
      for (var n in Q) { var c = Q[n], o = unit(sub(c, g.mid)); h += '<text x="' + f1(c[0] + o[0] * 18) + '" y="' + f1(c[1] + o[1] * 18 + 6) + '" text-anchor="middle" fill="' + MUTE + '" font-size="16" font-weight="700" font-style="italic">' + esc(n) + '</text>'; }
      return h;
    };
    g.dots = function () { var h = ''; for (var n in Q) h += '<circle cx="' + f1(Q[n][0]) + '" cy="' + f1(Q[n][1]) + '" r="3.5" fill="' + INK + '"/>'; return h; };
    return g;
  }
  function triParts(f) {
    var P = f.P, names = Object.keys(P || {}); if (!f.ang || !f.s || names.length < 3 || names.length > 4) return null;
    if (names.some(function (n) { return n.length !== 1; })) return null;
    var col = function (a, b, c) { var u = sub(P[b], P[a]), v = sub(P[c], P[a]); return Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-6; };
    var ext = null, tri = names;
    if (names.length === 4) {      // the extension point: on the line through two other points, past one of them
      names.forEach(function (d) { var o = names.filter(function (n) { return n !== d; }); for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if (i !== j && col(o[i], o[j], d)) { var u = sub(P[d], P[o[j]]), w = sub(P[o[i]], P[o[j]]); if (u[0] * w[0] + u[1] * w[1] < 0) ext = { D: d, V: o[j], far: o[i], tri: o }; } });
      if (!ext) return null; tri = ext.tri;
    }
    var lab = {}; f.ang.forEach(function (a) { lab[a[0]] = String(a[1]); });
    var key = function (v) { var o = tri.filter(function (n) { return n !== v; }); return o[0] + v + o[1]; };
    var get = function (v) { for (var k in lab) if (k.charAt(1) === v && (!ext || k.indexOf(ext.D) < 0)) return { k: k, t: lab[k] }; return null; };
    var out = { tri: tri, ext: ext, ang: {} };
    tri.forEach(function (v) { var g = get(v); out.ang[v] = g ? g : { k: key(v), t: null }; if (!g && f.rt && JSON.stringify(f.rt).indexOf(v) >= 0) out.ang[v].t = '90°'; });
    if (ext) { var ek = null; for (var k2 in lab) if (k2.indexOf(ext.D) >= 0) ek = k2; if (!ek || ek.charAt(1) !== ext.V) return null; out.extK = ek; out.extT = lab[ek]; }
    else { var nl = tri.filter(function (v) { return out.ang[v].t; }).length; if (nl < 2) return null; }
    if (f.tick && tri.some(function (v) { return !out.ang[v].t || out.ang[v].t === '?'; })) return null;      // isosceles: the matching base angle is the lesson, not a mystery '?'
    return out;
  }
  function triMovie(f) {
    var T = triParts(f); if (!T) return null;
    var g = triGeo(f), cols = [CG, CU, CH], F = [];
    var nm = function (v) { return '∠' + v; };
    if (!T.ext) {
      var top = T.tri.slice().sort(function (a, b) { return g.P[a][1] - g.P[b][1]; })[0], bot = T.tri.filter(function (n) { return n !== top; });
      var L = bot[0], R = bot[1]; if (g.P[L][0] > g.P[R][0]) { var tt = L; L = R; R = tt; }
      var show = {}, order = [L, R, top]; order.forEach(function (v, n) { show[T.ang[v].k] = { t: T.ang[v].t || '?', c: cols[n] }; });
      var dir = unit(sub(g.P[R], g.P[L])), C0 = g.P[top], par = [along(C0, dir, -g.W), along(C0, dir, g.W)];
      var mL = [(g.P[L][0] + C0[0]) / 2, (g.P[L][1] + C0[1]) / 2], mR = [(g.P[R][0] + C0[0]) / 2, (g.P[R][1] + C0[1]) / 2];
      var gL = { k: T.ang[L].k, how: { c: mL } }, gR = { k: T.ang[R].k, how: { c: mR } };
      var vals = order.map(function (v) { return T.ang[v].t; });
      F.push({ show: show, cap: 'The three angles of triangle ' + T.tri.join('') + ': ' + order.map(function (v) { return '<b>' + nm(v) + '</b>' + (T.ang[v].t ? ' (' + esc(T.ang[v].t) + ')' : ''); }).join(', ') + '. Watch them fit together.' });
      F.push({ show: show, par: par, cap: 'Draw a line through the top corner, <b>' + top + '</b>, parallel to the bottom side ' + L + R + ' (purple, dashed).' });
      F.push({ show: show, par: par, ghosts: [gL], cap: 'Spin a copy of ' + nm(L) + ' half a turn around the middle of side ' + L + top + '. It lands at the top, against the new line (alternate interior angles are equal).' });
      F.push({ show: show, par: par, ghosts: [done(gL), gR], cap: 'Do the same with ' + nm(R) + ', spinning around the middle of side ' + R + top + '.' });
      var a1 = moved(g.A(T.ang[L].k), gL.how, 1), a3 = moved(g.A(T.ang[R].k), gR.how, 1);
      var outer = function (a) { return Math.abs(a.d1[0] * dir[0] + a.d1[1] * dir[1]) > 0.99 ? a.d1 : a.d2; };
      var down = [-dir[1], dir[0]]; if (down[1] < 0) down = [-down[0], -down[1]];      // the half turn opens down, into the triangle
      F.push({ show: show, par: par, ghosts: [done(gL), done(gR)], half: { V: C0, o1: outer(a1), o2: outer(a3), mid: down, up: 1 }, cap: 'All three angles sit side by side on one straight line. A straight line is a half turn: <b>the three angles add to 180°</b>.' });
      var known = vals.filter(isNum), unk = vals.filter(function (t) { return !isNum(t); });
      if (unk.length === 1 && known.length === 2 && (!unk[0] || /^\??[a-z]?°?$/.test(unk[0]))) {
        var ans = 180 - num(known[0]) - num(known[1]), end = {}; order.forEach(function (v, n) { end[T.ang[v].k] = isNum(vals[n]) ? show[T.ang[v].k] : { t: ans + '°', c: CS }; });
        F.push({ show: end, cap: 'So the missing angle is 180° − ' + num(known[0]) + '° − ' + num(known[1]) + '° = <b>' + ans + '°</b>. <span class="ga-rule">Every triangle: the three angles add to 180°.</span>' });
      } else if (unk.length) F.push({ show: show, cap: 'So ' + vals.map(function (t) { return esc(t || '?'); }).join(' + ') + ' = 180. Write that equation and solve it. <span class="ga-rule">Every triangle: the three angles add to 180°.</span>' });
      else F.push({ show: show, cap: 'Check: ' + vals.map(num).join('° + ') + '° = ' + vals.map(num).reduce(function (a, b) { return a + b; }, 0) + '°. <span class="ga-rule">Every triangle: the three angles add to 180°.</span>' });
      return { g: g, frames: F };
    }
    // exterior angle at V: side far→V keeps going past V to D
    var E = T.ext, V = E.V, ek = T.extK, far = E.far, other = T.tri.filter(function (n) { return n !== V && n !== far; })[0];
    var sh = {}; sh[T.ang[far].k] = { t: T.ang[far].t || '?', c: CG }; sh[T.ang[other].k] = { t: T.ang[other].t || '?', c: CU }; sh[ek] = { t: T.extT, c: CH, r: 50 };
    var dirFX = unit(sub(g.P[other], g.P[far])), PV = g.P[V], par2 = [along(PV, dirFX, -g.W * 0.15), along(PV, dirFX, g.W)];
    var gF = { k: T.ang[far].k, how: { by: sub(PV, g.P[far]) } }, mO = [(g.P[other][0] + PV[0]) / 2, (g.P[other][1] + PV[1]) / 2], gO = { k: T.ang[other].k, how: { c: mO } };
    var EN = '∠' + ek;
    F.push({ show: sh, cap: '<b>' + EN + '</b> (pink, ' + esc(T.extT) + ') is an <b>exterior angle</b>: side ' + far + V + ' keeps going past ' + V + ' to ' + E.D + '. ' + nm(far) + ' and ' + nm(other) + ' are the two <b>remote interior angles</b>: the corners far away from it.' });
    F.push({ show: sh, par: par2, cap: 'Draw a line through ' + V + ' parallel to side ' + far + other + ' (purple, dashed).' });
    F.push({ show: sh, par: par2, ghosts: [gF], cap: 'Slide a copy of ' + nm(far) + ' along the line to ' + V + ' (corresponding angles are equal).' });
    F.push({ show: sh, par: par2, ghosts: [done(gF), gO], cap: 'Spin a copy of ' + nm(other) + ' half a turn around the middle of side ' + other + V + ' (alternate interior angles are equal).' });
    F.push({ show: sh, par: par2, ghosts: [done(gF), done(gO)], glow: [ek], cap: 'The two copies fill the exterior angle <b>exactly</b>. So ' + EN + ' = ' + nm(far) + ' + ' + nm(other) + '.' });
    var a = T.ang[far].t, b = T.ang[other].t, e = T.extT, cap2;
    if (isNum(a) && isNum(b) && !isNum(e)) cap2 = 'So ' + EN + ' = ' + num(a) + '° + ' + num(b) + '° = <b>' + (num(a) + num(b)) + '°</b>.';
    else if (isNum(e) && isNum(a) && !isNum(b)) cap2 = 'So ' + nm(other) + ' = ' + num(e) + '° − ' + num(a) + '° = <b>' + (num(e) - num(a)) + '°</b>.';
    else if (isNum(e) && isNum(b) && !isNum(a)) cap2 = 'So ' + nm(far) + ' = ' + num(e) + '° − ' + num(b) + '° = <b>' + (num(e) - num(b)) + '°</b>.';
    else if (isNum(e) && isNum(a) && isNum(b)) cap2 = 'Check: ' + num(a) + '° + ' + num(b) + '° = ' + (num(a) + num(b)) + '°, the same as ' + EN + '.';
    else cap2 = 'So ' + esc(a || nm(far)) + ' + ' + esc(b || nm(other)) + ' = ' + esc(e) + '.' + (/x/.test((a || '') + (b || '') + e) ? ' Write that equation and solve for x.' : '');
    F.push({ show: sh, cap: cap2 + ' <span class="ga-rule">Exterior angle = the two far-away (remote interior) angles added together.</span>' });
    return { g: g, frames: F };
  }

  /* ---------- drawing one frame ---------- */
  function svgFrame(g, fr, T) {
    var h = '<svg viewBox="0 0 ' + f1(g.W) + ' ' + f1(g.H) + '" class="ga-svg" aria-hidden="true">' + g.base(fr);
    if (fr.half) {
      var H = fr.half, V = H.V, r = 42, sw = H.o1[0] * H.mid[1] - H.o1[1] * H.mid[0] > 0 ? 1 : 0;
      h += '<path d="M' + f1(V[0]) + ' ' + f1(V[1]) + 'L' + f1(V[0] + H.o1[0] * r) + ' ' + f1(V[1] + H.o1[1] * r) + 'A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + f1(V[0] + H.o2[0] * r) + ' ' + f1(V[1] + H.o2[1] * r) + 'Z" fill="' + CH + '" opacity=".22"/>' +
        '<path class="ga-sweep" pathLength="1" d="M' + f1(V[0] + H.o1[0] * r) + ' ' + f1(V[1] + H.o1[1] * r) + 'A' + r + ' ' + r + ' 0 0 ' + sw + ' ' + f1(V[0] + H.o2[0] * r) + ' ' + f1(V[1] + H.o2[1] * r) + '" fill="none" stroke="' + CH + '" stroke-width="5" stroke-linecap="round"/>' +
        seg(along(V, H.o1, 72), along(V, H.o2, 72), 5, CH);
      h += txt(H.up ? along(V, [-H.mid[0], -H.mid[1]], 22) : along(V, H.mid, 74), '180°', CH, 18);
    }
    var k, sh = fr.show || {};
    for (k in sh) {
      var s = sh[k], a = g.A(isNaN(+k) ? k : +k), glow = (fr.glow || []).map(String).indexOf(String(k)) >= 0;
      h += '<path d="' + sector(a, s.r || 30) + '" fill="' + s.c + '" opacity="' + (s.ghost ? '.30' : s.r ? '.30' : '.42') + '"' + (s.r ? ' stroke="' + s.c + '" stroke-width="3"' : '') + (glow ? ' class="ga-glow"' : '') + '/>';
      h += txt(labPos(a, (s.r ? s.r - 30 : 0) + (s.t.length > 4 ? 54 : 42)), s.t, s.c);
    }
    var gs = (fr.ghosts || []).concat(fr.ghost ? [fr.ghost] : []);
    gs.forEach(function (gh) {
      var a0 = g.A(isNaN(+gh.k) ? gh.k : +gh.k), t = gh.done ? 1 : T, a1 = moved(a0, gh.how, t), lb = sh[gh.k] ? sh[gh.k].t : '', col = sh[gh.k] ? sh[gh.k].c : CG;
      if (gh.how.c && !gh.done) h += '<circle cx="' + f1(gh.how.c[0]) + '" cy="' + f1(gh.how.c[1]) + '" r="5" fill="' + CH + '"/>';
      h += '<g class="ga-ghost"><path d="' + sector(a1, 30) + '" fill="' + col + '" opacity=".75" stroke="' + col + '" stroke-width="2"/>' + seg(a1.V, along(a1.V, a1.d1, 62), 4, col) + seg(a1.V, along(a1.V, a1.d2, 62), 4, col) + '</g>' + txt(labPos(a1, lb.length > 4 ? 56 : 44), lb, col);
    });
    if (fr.draw) h += fr.draw(fr.move && !fr.done ? T : 1);      // scene-specific drawing (anim2.js); T animates when fr.move
    return h + (g.dots ? g.dots() : '') + '</svg>';
  }
  function plainCap(html) { return String(html).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, ' is less than ').replace(/&gt;/g, ' is greater than ').replace(/&amp;/g, ' and ').replace(/∠/g, 'angle ').replace(/∥/g, ' is parallel to ').replace(/≅/g, ' is congruent to ').replace(/≠/g, ' is not equal to ').replace(/°/g, ' degrees').replace(/−/g, ' minus ').replace(/\s+/g, ' ').replace(/ ([.,:)])/g, '$1').trim(); }

  var SCENES = [];      // more scenes register here (anim2.js): function (f, pair, q, H) → movie or null
  function movie(f, pair, q) {
    if (!f) return null; if (f.tv) return f.tv.par === false || tvPair(f.tv, pair) ? tvMovie(f, pair) : null;
    for (var i = 0; i < SCENES.length; i++) { var m = SCENES[i](f, pair, q, H); if (m) return m; }
    return triMovie(f);
  }

  /* ---------- the player ---------- */
  function player(el, f, opts) {
    opts = opts || {};
    var mv = movie(f, opts.pair, opts.q); if (!mv) return null;
    var g = mv.g, F = mv.frames, i = 0, raf = 0;
    el.classList.add('ga');
    el.innerHTML = (opts.title ? '<div class="ga-title">' + opts.title + '</div>' : '') + '<div class="ga-pic" role="img"></div><p class="ga-cap" aria-live="polite"></p>' +
      '<div class="ga-ctl"><button type="button" class="k-btn k-tertiary ga-back">◀ Back</button><span class="ga-n"></span>' +
      '<button type="button" class="k-spk ga-say">🔊 <span>Read</span></button><button type="button" class="k-btn k-primary ga-next">Next ▶</button></div>';
    var pic = el.querySelector('.ga-pic'), cap = el.querySelector('.ga-cap'), nb = el.querySelector('.ga-next'), bb = el.querySelector('.ga-back'), n = el.querySelector('.ga-n'), say = el.querySelector('.ga-say');
    function draw(t) { pic.innerHTML = svgFrame(g, F[i], t); }
    function moving(fr) { return (fr.move && !fr.done) || (fr.ghost && !fr.ghost.done) || (fr.ghosts || []).some(function (x) { return !x.done; }); }
    function go(k, animate) {
      cancelAnimationFrame(raf); i = k; var fr = F[i];
      cap.innerHTML = fr.cap.replace(/([∠∥≅])/g, '<span class="sym">$1</span>'); say.setAttribute('data-say', plainCap(fr.cap));
      pic.setAttribute('aria-label', plainCap(fr.cap));
      n.textContent = 'Step ' + (i + 1) + ' of ' + F.length;
      bb.disabled = i === 0; nb.innerHTML = i === F.length - 1 ? '↺ Watch Again' : 'Next ▶';
      if (moving(fr) && animate && !RM) {
        var t0 = null, dur = fr.dur || 1500;
        var step = function (ts) { if (t0 == null) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; draw(e); if (p < 1) raf = requestAnimationFrame(step); };
        draw(0); raf = requestAnimationFrame(step);
      } else draw(1);
      if (RM) el.classList.add('ga-still');
    }
    nb.onclick = function () { go(i === F.length - 1 ? 0 : i + 1, true); };
    bb.onclick = function () { if (i > 0) go(i - 1, true); };
    go(0, true);
    return { go: go, frames: F };
  }

  var H = { A3: A3, sector: sector, labPos: labPos, txt: txt, seg: seg, along: along, rotPt: rotPt, rotDir: rotDir, unit: unit, sub: sub, moved: moved, done: done, isNum: isNum, num: num, esc: esc, f1: f1, halfOf: halfOf,
    C: { G: CG, U: CU, H: CH, S: CS, P: CP, INK: INK, MUTE: MUTE, LINE: LINE, BG: BG } };
  GEO.anim = {
    can: function (f, pair, q) { try { return !!movie(f, pair, q); } catch (e) { return false; } },
    player: player,
    scene: function (fn, first) { if (first) SCENES.unshift(fn); else SCENES.push(fn); },
    H: H,
    _movie: movie
  };
})();
