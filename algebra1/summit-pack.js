/* asl.cool/algebra1 — Summit or Sea Floor: the Algebra 1 problem set (2026-12-12; "new pack only", engine kit/summit-core.js).
   The game asks: "make a problem whose answer is the point T, for a player standing at P".
   Every problem is made in code from T, then solved again from its own numbers (the re-solve check): a problem that does not
   come back to T is thrown away and made again. Every problem has 4 coordinate choices; each wrong choice is a real mistake
   with its own explanation. Plain text only (the engine escapes it). Types: equations, functions, sequences, slope walks,
   intercepts, systems, and vertices. Hard (★) signs use the harder form of the same skill. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  function f(n) { return n < 0 ? '−' + (-n) : '' + n; }
  function pt(a) { return '(' + f(a[0]) + ', ' + f(a[1]) + ')'; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(n) { return n === 0 ? pick([1, -1]) * ri(1, 5) : n; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function isInt(n) { return Math.abs(n - Math.round(n)) < 1e-9; }
  function near(a, b) { return Math.abs(a - b) < 1e-9; }
  function sgn(n) { return n < 0 ? ' − ' + (-n) : ' + ' + n; }
  function par(n) { return n < 0 ? '(' + f(n) + ')' : f(n); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g; return d === 1 ? f(n) : (n < 0 ? '−' : '') + Math.abs(n) + '/' + d; }
  function term(a, v) { return a === 1 ? v : a === -1 ? '−' + v : f(a) + v; }                          // 3x, x, −x
  function more(a, v) { return a === 0 ? '' : a === 1 ? ' + ' + v : a === -1 ? ' − ' + v : a < 0 ? ' − ' + (-a) + v : ' + ' + a + v; }
  function lin(m, b) { return m === 0 ? f(b) : term(m, 'x') + (b ? sgn(b) : ''); }                   // mx + b
  function linF(n, d, b) { if (n === 0) return f(b); var s = frac(n, d), mt = s === '1' ? 'x' : s === '−1' ? '−x' : /\//.test(s) ? (s.charAt(0) === '−' ? '−(' + s.slice(1) + ')x' : '(' + s + ')x') : s + 'x'; return mt + (b ? sgn(b) : ''); }
  function std(A, B, C) { return term(A, 'x') + more(B, 'y') + ' = ' + f(C); }                     // Ax + By = C
  function quad(a, b, c) { return term(a, 'x²') + more(b, 'x') + (c ? sgn(c) : ''); }
  function ord(n) { return n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th', 'th'][n % 10]); }
  function cm(a, v) { return (a === 1 ? '' : a === -1 ? '−' : f(a)) + '(' + f(v) + ')'; }                 // a times v, shown as 3(−2)
  function cmMore(a, v) { return a < 0 ? ' − ' + cm(-a, v) : ' + ' + cm(a, v); }
  function slv(L, R) { return (R[1] - L[1]) / (L[0] - R[0]); }                                       // solve L0·v + L1 = R0·v + R1

  /* one equation whose answer is v. Returns { txt, how, mis:[[value, why]] } or null when the re-solve check fails */
  function oneEq(v, nm, hard) {
    var a, b, c, d, e, L, R, txt, how, mis = [], k = hard ? pick(['dist', 'both', 'both']) : pick(['two', 'two', 'two', 'div', 'one']);
    if (k === 'div' && v % 2 !== 0 && v % 3 !== 0) k = 'two';
    if (k === 'two') {
      a = ri(2, 6) * pick([1, 1, -1]); c = nz(ri(-9, 9)); d = a * v + c; L = [a, c]; R = [0, d];
      txt = term(a, nm) + sgn(c) + ' = ' + f(d);
      if (isInt((d + c) / a)) mis.push([(d + c) / a, 'To undo ' + sgn(c).trim() + ', ' + (c > 0 ? 'subtract' : 'add') + ' ' + Math.abs(c) + ' on both sides.']);
      mis.push([d - c, 'After moving the ' + Math.abs(c) + ', divide both sides by ' + f(a) + '.']);
      if (a < 0 && v) mis.push([-v, 'Divide by ' + f(a) + ' and keep its minus sign.']);
      how = term(a, nm) + ' = ' + f(d - c) + ', so ' + nm + ' = ' + f(v);
    } else if (k === 'div') {
      a = v % 2 === 0 ? pick(v % 3 === 0 ? [2, 3] : [2]) : 3; if (v === 0) a = pick([2, 3, 4]);
      c = nz(ri(-8, 8)); d = v / a + c; L = [1 / a, c]; R = [0, d];
      txt = nm + '/' + a + sgn(c) + ' = ' + f(d);
      if (isInt((d - c) / a)) mis.push([(d - c) / a, 'Undo dividing by ' + a + ' by MULTIPLYING both sides by ' + a + '.']);
      mis.push([d - c, 'After moving the ' + Math.abs(c) + ', multiply both sides by ' + a + '.']);
      mis.push([(d + c) * a, 'To undo ' + sgn(c).trim() + ', ' + (c > 0 ? 'subtract' : 'add') + ' ' + Math.abs(c) + '.']);
      how = nm + '/' + a + ' = ' + f(d - c) + ', so ' + nm + ' = ' + f(d - c) + ' · ' + a + ' = ' + f(v);
    } else if (k === 'one') {
      if (Math.random() < 0.5) { c = nz(ri(-12, 12)); d = v + c; L = [1, c]; R = [0, d]; txt = nm + sgn(c) + ' = ' + f(d);
        mis.push([d + c, 'To undo ' + sgn(c).trim() + ', ' + (c > 0 ? 'subtract' : 'add') + ' ' + Math.abs(c) + ' on both sides.']);
        how = (c > 0 ? 'subtract ' : 'add ') + Math.abs(c) + ' on both sides: ' + nm + ' = ' + f(v);
      } else { a = pick([2, 3, 4, 5, -2, -3]); d = a * v; L = [a, 0]; R = [0, d]; txt = term(a, nm) + ' = ' + f(d);
        mis.push([d * a, 'Undo multiplying by DIVIDING by ' + f(a) + '.']); mis.push([d - a, 'The ' + f(a) + ' multiplies ' + nm + '. Divide, don’t subtract.']);
        how = 'divide both sides by ' + f(a) + ': ' + nm + ' = ' + f(v);
      }
    } else if (k === 'dist') {
      a = ri(2, 5) * pick([1, 1, -1]); c = nz(ri(-6, 6)); d = a * (v + c); L = [a, a * c]; R = [0, d];
      txt = f(a) + '(' + nm + sgn(c) + ') = ' + f(d);
      if (isInt((d - c) / a)) mis.push([(d - c) / a, 'Distribute first: ' + term(a, nm) + sgn(a * c) + '. The ' + f(a) + ' multiplies BOTH terms.']);
      mis.push([d / a + c, 'After dividing by ' + f(a) + ', undo ' + sgn(c).trim() + ' with the opposite operation.']);
      how = 'divide both sides by ' + f(a) + ': ' + nm + sgn(c) + ' = ' + f(d / a) + ', so ' + nm + ' = ' + f(v);
    } else {
      a = ri(3, 8); b = pick([ri(1, a - 1), -ri(1, 4)]); c = nz(ri(-9, 9)); e = (a - b) * v + c; L = [a, c]; R = [b, e];
      txt = term(a, nm) + sgn(c) + ' = ' + term(b, nm) + (e ? sgn(e) : '');
      if (isInt((e - c) / (a + b)) && a + b) mis.push([(e - c) / (a + b), 'To move ' + term(b, nm) + ', ' + (b > 0 ? 'SUBTRACT' : 'ADD') + ' ' + term(Math.abs(b), nm) + ' on both sides: ' + term(a - b, nm) + ', not ' + term(a + b, nm) + '.']);
      if (a - b !== 1) mis.push([e - c, 'After getting ' + term(a - b, nm) + ' = ' + f(e - c) + ', divide by ' + (a - b) + '.']); else mis.push([e + c, 'To undo ' + sgn(c).trim() + ', ' + (c > 0 ? 'subtract' : 'add') + ' ' + Math.abs(c) + ' on both sides.']);
      how = (b > 0 ? 'subtract ' : 'add ') + term(Math.abs(b), nm) + ' on both sides: ' + term(a - b, nm) + sgn(c) + ' = ' + f(e) + (a - b === 1 ? ', so ' + nm + ' = ' + f(v) : ', then ' + term(a - b, nm) + ' = ' + f(e - c) + ', so ' + nm + ' = ' + f(v));
    }
    if (!near(slv(L, R), v)) return null;                                       // re-solve check
    return { txt: txt, how: how, mis: mis.filter(function (m) { return isInt(m[0]) && m[0] !== v; }) };
  }

  var MAKE = {
    eq: function (P, T, hard) {
      var X = oneEq(T[0], 'x', hard), Y = oneEq(T[1], 'y', hard); if (!X || !Y) return null;
      var wr = [[[T[1], T[0]], 'You swapped the coordinates: the x equation gives the first number.']];
      X.mis.forEach(function (m) { wr.push([[m[0], T[1]], 'Check x: ' + m[1]]); });
      Y.mis.forEach(function (m) { wr.push([[T[0], m[0]], 'Check y: ' + m[1]]); });
      return { text: 'Your next spot is (x, y). Solve ' + X.txt + ' for x, and solve ' + Y.txt + ' for y.', ans: T, why: 'x: ' + X.how + '. y: ' + Y.how + '.', wrong: wr };
    },
    fn: function (P, T, hard) {
      var a = ri(-4, 4), m = nz(ri(-4, 4)), b = T[0] - m * a, c = ri(-4, 4), wr = [[[T[1], T[0]], 'You swapped the coordinates: f gives x, g gives y.']], gtxt, gwhy, gv;
      if (a) wr.push([[b - m * a, T[1]], 'Check f: ' + f(m) + ' · ' + par(a) + ' = ' + f(m * a) + '. Watch the signs when you multiply.']);
      if (b) wr.push([[m * a, T[1]], 'Check f: after multiplying, add the ' + f(b) + ' too.']);
      if (hard) {
        var B = ri(-5, 5), C = T[1] - c * c - B * c; gv = c * c + B * c + C;
        gtxt = quad(1, B, C);
        gwhy = 'g(' + f(c) + ') = (' + f(c) + ')²' + (B ? cmMore(B, c) : '') + (C ? sgn(C) : '') + ' = ' + f(c * c) + (B * c ? sgn(B * c) : '') + (C ? sgn(C) : '') + ' = ' + f(gv);
        if (c) wr.push([[T[0], T[1] - 2 * c * c], 'Check g: ' + par(c) + '² = ' + f(c * c) + '. A square is never negative.']);
        if (B && c) wr.push([[T[0], T[1] - 2 * B * c], 'Check g: ' + f(B) + ' · ' + par(c) + ' = ' + f(B * c) + '. Watch the sign.']);
      } else {
        var M = nz(ri(-3, 3)), K = T[1] - M * c; gv = M * c + K; gtxt = lin(M, K);
        gwhy = 'g(' + f(c) + ') = ' + cm(M, c) + (K ? sgn(K) + ' = ' + f(M * c) + sgn(K) : '') + ' = ' + f(gv);
        if (c) wr.push([[T[0], K - M * c], 'Check g: ' + f(M) + ' · ' + par(c) + ' = ' + f(M * c) + '. Watch the signs when you multiply.']);
      }
      if (m * a + b !== T[0] || gv !== T[1]) return null;                       // re-solve check
      return { text: 'f(x) = ' + lin(m, b) + ' and g(x) = ' + gtxt + '. Your next spot is (f(' + f(a) + '), g(' + f(c) + ')).', ans: T,
        why: 'Plug in with parentheses. f(' + f(a) + ') = ' + cm(m, a) + (b ? sgn(b) + ' = ' + f(m * a) + sgn(b) : '') + ' = ' + f(T[0]) + '. ' + gwhy + '.', wrong: wr };
    },
    seq: function (P, T, hard) {
      function one(v, nm) {
        var d = nz(ri(-5, 5)), mis = [];
        if (hard) {
          var n = ri(6, 10), a1 = v - (n - 1) * d; if (Math.abs(a1) > 40) return null;
          mis.push([v + d, 'Term ' + n + ' is the first term plus ' + (n - 1) + ' jumps, not ' + n + ': a₁ + (n − 1)d.']);
          mis.push([a1 + (n - 1) * -d, 'The jump is ' + f(d) + ' (each term ' + (d > 0 ? 'goes up' : 'goes down') + ').']);
          if (a1 + (n - 1) * d !== v) return null;
          return { txt: 'the ' + ord(n) + ' term of ' + [a1, a1 + d, a1 + 2 * d].map(f).join(', ') + ', …', how: nm + ' = ' + f(a1) + ' + (' + n + ' − 1)(' + f(d) + ') = ' + f(a1) + sgn((n - 1) * d) + ' = ' + f(v), mis: mis };
        }
        var ts = [v - 4 * d, v - 3 * d, v - 2 * d, v - d];
        mis.push([v - 2 * d, 'The jump is ' + f(d) + ': each term ' + (d > 0 ? 'goes up' : 'goes down') + ' by ' + Math.abs(d) + '.']);
        mis.push([v + d, 'That skips a term. The NEXT term is one jump after ' + f(v - d) + '.']);
        if (ts[3] + d !== v) return null;
        return { txt: 'the next term of ' + ts.map(f).join(', ') + ', …', how: 'The jump is ' + f(d) + ', so ' + nm + ' = ' + f(v - d) + sgn(d) + ' = ' + f(v), mis: mis };
      }
      var X = one(T[0], 'x'), Y = one(T[1], 'y'); if (!X || !Y) return null;
      var wr = [[[T[1], T[0]], 'You swapped the coordinates.']];
      X.mis.forEach(function (m) { if (m[0] !== T[0]) wr.push([[m[0], T[1]], 'Check x: ' + m[1]]); });
      Y.mis.forEach(function (m) { if (m[0] !== T[1]) wr.push([[T[0], m[0]], 'Check y: ' + m[1]]); });
      return { text: 'Your next spot is (x, y). x is ' + X.txt + ' and y is ' + Y.txt, ans: T, why: 'An arithmetic sequence adds the same jump every time. ' + X.how + '. ' + Y.how + '.', wrong: wr };
    },
    slope: function (P, T, hard) {
      var dx = T[0] - P[0], dy = T[1] - P[1];
      if (!dx) return null;
      var m = frac(dy, dx), wr = [[[T[1], T[0]], 'You swapped the coordinates.'], [[T[0], P[1] - dy], 'Check the direction: ' + (dy / dx > 0 ? 'a positive slope goes UP as x gets bigger' : dy ? 'a negative slope goes DOWN as x gets bigger' : 'a slope of 0 is flat') + '.']];
      if (dy && isInt(dx * dx / dy)) wr.push([[T[0], P[1] + dx * dx / dy], 'That uses run ÷ rise. Slope is rise ÷ run.']);
      if (Math.abs(dx) !== 1 && isInt(dy / dx)) wr.push([[T[0], P[1] + dy / dx], 'You added the slope once, but x changed by ' + Math.abs(dx) + ', so the rise is ' + Math.abs(dx) + ' times the slope.']);
      var step = 'x changes by ' + f(dx) + '. Slope = rise ÷ run, so the rise is ' + m + ' × ' + par(dx) + ' = ' + f(dy) + '. y = ' + f(P[1]) + sgn(dy) + ' = ' + f(T[1]) + '.';
      if (P[1] + dx * (dy / dx) !== T[1] && !near(P[1] + dx * (dy / dx), T[1])) return null;     // re-solve check
      if (hard) {
        var c = ri(-5, 5);
        if (dy && Math.random() < 0.5) {
          var pm = frac(-dx, dy);
          if (isInt(-dx * dx / dy)) wr.push([[T[0], P[1] - dx * dx / dy], 'That walks along the GIVEN line’s slope. Perpendicular means the opposite reciprocal.']);
          if (isInt(dx * dx / dy)) wr.push([[T[0], P[1] + dx * dx / dy], 'You flipped the fraction but kept the sign. Perpendicular slopes have opposite signs too.']);
          return { text: 'From your spot ' + pt(P) + ', walk along a line PERPENDICULAR to y = ' + linF(-dx, dy, c) + '. Stop when x = ' + f(T[0]) + '.', ans: T,
            why: 'Perpendicular slope = the opposite reciprocal of ' + pm + ', which is ' + m + '. ' + step, wrong: wr };
        }
        var c2 = c;
        if (dy) wr.push([[T[0], P[1] - dy], 'Parallel lines have the SAME slope, ' + m + ', not the opposite.']);
        return { text: 'From your spot ' + pt(P) + ', walk along a line PARALLEL to y = ' + linF(dy, dx, c2) + '. Stop when x = ' + f(T[0]) + '.', ans: T,
          why: 'Parallel lines have the same slope: ' + m + '. ' + step, wrong: wr };
      }
      return { text: 'From your spot ' + pt(P) + ', walk along a line with slope ' + m + '. Stop when x = ' + f(T[0]) + '.', ans: T, why: step, wrong: wr };
    },
    int: function (P, T, hard) {
      var wr = [[[T[1], T[0]], 'You swapped the coordinates. The x-intercept is the first number.']];
      if (hard && T[0] && T[1]) {                                               // one line through (T0, 0) and (0, T1)
        var g = gcd(T[0], T[1]), A = T[1] / g, B = T[0] / g, C = T[0] * T[1] / g;
        if (A < 0) { A = -A; B = -B; C = -C; }
        if (!near(C / A, T[0]) || !near(C / B, T[1])) return null;               // re-solve check
        if (Math.abs(A) !== Math.abs(T[1]) || Math.abs(B) !== Math.abs(T[0])) wr.push([[A, B], 'Those are the numbers in front of x and y. Intercepts come from setting the other variable to 0.']);
        wr.push([[-T[0], -T[1]], 'Check the signs: ' + f(C) + ' ÷ ' + par(A) + ' = ' + f(T[0]) + ' and ' + f(C) + ' ÷ ' + par(B) + ' = ' + f(T[1]) + '.']);
        if (isInt(C / B) && isInt(C / A)) wr.push([[C, C], 'Divide ' + f(C) + ' by the number in front of the variable that is left.']);
        return { text: 'Your next spot is (a, b), where a is the x-intercept and b is the y-intercept of ' + std(A, B, C) + '.', ans: T,
          why: 'x-intercept: put y = 0, so ' + term(A, 'x') + ' = ' + f(C) + ' and x = ' + f(T[0]) + '. y-intercept: put x = 0, so ' + term(B, 'y') + ' = ' + f(C) + ' and y = ' + f(T[1]) + '.', wrong: wr };
      }
      var A1 = ri(1, 5), B1 = nz(ri(-5, 5)), C1 = A1 * T[0], second, why2;
      if (hard) { var B2 = nz(ri(-4, 4)), A2 = nz(ri(-5, 5)), C2 = B2 * T[1]; second = std(A2, B2, C2); why2 = 'put x = 0 in the second line: ' + term(B2, 'y') + ' = ' + f(C2) + ', so y = ' + f(T[1]);
        if (A2 && isInt(C2 / A2) && C2 / A2 !== T[1]) wr.push([[T[0], C2 / A2], 'For the y-intercept, put x = 0 (that one gives the x-intercept).']);
        if (C2 / B2 !== T[1]) return null;
      } else { var m = nz(ri(-4, 4)); second = 'y = ' + lin(m, T[1]); why2 = 'in y = mx + b, the y-intercept is b = ' + f(T[1]);
        if (m !== T[1]) wr.push([[T[0], m], 'That is the slope. The y-intercept is the number added at the end, b.']);
      }
      if (C1 / A1 !== T[0]) return null;                                        // re-solve check
      if (isInt(C1 / B1) && C1 / B1 !== T[0]) wr.push([[C1 / B1, T[1]], 'For the x-intercept, put y = 0 (that one gives the y-intercept).']);
      if (T[0]) wr.push([[-T[0], T[1]], 'Check the sign: ' + f(C1) + ' ÷ ' + A1 + ' = ' + f(T[0]) + '.']);
      return { text: 'Your next spot is (a, b). a is the x-intercept of ' + std(A1, B1, C1) + ', and b is the y-intercept of ' + second + '.', ans: T,
        why: 'x-intercept: put y = 0 in the first line: ' + term(A1, 'x') + ' = ' + f(C1) + (A1 === 1 ? '' : ', so x = ' + f(T[0])) + '. y-intercept: ' + why2 + '.', wrong: wr };
    },
    sys: function (P, T, hard) {
      var wr = [[[T[1], T[0]], 'You swapped the coordinates. Solve for x, then y.']];
      if (hard) {
        for (var tries = 0; tries < 30; tries++) {
          var a1 = nz(ri(-4, 4)), b1 = nz(ri(-4, 4)), a2 = nz(ri(-4, 4)), b2 = nz(ri(-4, 4)), det = a1 * b2 - a2 * b1;
          if (!det || a1 === a2 && b1 === b2) continue;
          var c1 = a1 * T[0] + b1 * T[1], c2 = a2 * T[0] + b2 * T[1], x = (c1 * b2 - c2 * b1) / det, y = (a1 * c2 - a2 * c1) / det;   // Cramer’s rule re-solve
          if (!near(x, T[0]) || !near(y, T[1])) return null;
          if (T[0] && isInt((c1 + a1 * T[0]) / b1)) wr.push([[T[0], (c1 + a1 * T[0]) / b1], 'x is right. When you put x back in, move ' + term(a1, 'x') + ' with the opposite sign.']);
          if (T[0]) wr.push([[-T[0], T[1]], 'Check the sign of x after you add or subtract the equations.']);
          if (isInt((c2 - a2 * T[0]) / b1) && (c2 - a2 * T[0]) / b1 !== T[1]) wr.push([[T[0], (c2 - a2 * T[0]) / b1], 'Plug x into ONE whole equation. Don’t mix the two.']);
          return { text: 'Go to the point where the lines ' + std(a1, b1, c1) + ' and ' + std(a2, b2, c2) + ' cross.', ans: T,
            why: 'Solve the system (elimination or substitution): x = ' + f(T[0]) + ' and y = ' + f(T[1]) + '. Check in both: ' + cm(a1, T[0]) + cmMore(b1, T[1]) + ' = ' + f(c1) + ' ✓ and ' + cm(a2, T[0]) + cmMore(b2, T[1]) + ' = ' + f(c2) + ' ✓', wrong: wr };
        }
        return null;
      }
      var m1 = nz(ri(-3, 3)), m2 = nz(ri(-3, 3)); if (m1 === m2) m2 = m1 === 3 ? -2 : m1 + 1;
      var b1 = T[1] - m1 * T[0], b2 = T[1] - m2 * T[0], xs = (b2 - b1) / (m1 - m2);
      if (!near(xs, T[0]) || !near(m1 * xs + b1, T[1])) return null;              // re-solve check
      if (T[0]) wr.push([[-T[0], m1 * -T[0] + b1], 'Set them equal: ' + lin(m1, b1) + ' = ' + lin(m2, b2) + '. Move the numbers carefully: ' + term(m1 - m2, 'x') + ' = ' + f(b2 - b1) + '.']);
      if (b1 && m1 * T[0] !== T[1]) wr.push([[T[0], m1 * T[0]], 'x is right. Plug it into a WHOLE equation, including the ' + f(b1) + '.']);
      return { text: 'Go to the point where the lines y = ' + lin(m1, b1) + ' and y = ' + lin(m2, b2) + ' cross.', ans: T,
        why: 'Set them equal: ' + lin(m1, b1) + ' = ' + lin(m2, b2) + ', so ' + term(m1 - m2, 'x') + ' = ' + f(b2 - b1) + ' and x = ' + f(T[0]) + '. Then y = ' + cm(m1, T[0]) + (b1 ? sgn(b1) : '') + ' = ' + f(T[1]) + '.', wrong: wr };
    },
    vx: function (P, T, hard) {
      var h = T[0], k = T[1], a = Math.abs(h) > 5 ? pick([1, -1]) : pick([1, 1, -1, 2, -2, 3, -1]), wr = [[[k, h], 'You swapped the coordinates. The vertex is (h, k).']];
      if (hard) {
        var b = -2 * a * h, c = a * h * h + k, hx = -b / (2 * a), ky = a * hx * hx + b * hx + c;
        if (!near(hx, h) || !near(ky, k)) return null;                         // re-solve check
        if (h) wr.push([[-h, a * h * h - b * h + c], 'x = −b ÷ (2a). Keep the minus sign: −(' + f(b) + ') ÷ ' + par(2 * a) + ' = ' + f(h) + '.']);
        if (c !== k) wr.push([[h, c], 'The y of the vertex comes from plugging x = ' + f(h) + ' back in. ' + f(c) + ' is the y-intercept.']);
        return { text: 'Go to the vertex of the parabola y = ' + quad(a, b, c) + '.', ans: T,
          why: 'x = −b ÷ (2a) = ' + f(-b) + ' ÷ ' + par(2 * a) + ' = ' + f(h) + '. Then y = ' + cm(a, h) + '²' + cmMore(b, h) + (c ? sgn(c) : '') + ' = ' + f(k) + '.', wrong: wr };
      }
      var inside = h === 0 ? 'x²' : '(x' + sgn(-h) + ')²', txt = (a === 1 ? '' : a === -1 ? '−' : f(a)) + inside + (k ? sgn(k) : '');
      if (h) wr.push([[-h, k], 'Inside the parentheses the sign flips: (x' + sgn(-h) + ') means h = ' + f(h) + '.']);
      if (k) wr.push([[h, -k], 'Outside the parentheses the sign stays: ' + sgn(k).trim() + ' means k = ' + f(k) + '.']);
      if (h && k) wr.push([[-h, -k], 'Only the number INSIDE flips. The number outside keeps its sign.']);
      return { text: 'Go to the vertex of the parabola y = ' + txt + '.', ans: T, why: 'Vertex form y = a(x − h)² + k has its vertex at (h, k) = ' + pt(T) + '.', wrong: wr };
    }
  };

  GEO.summitPack = {
    id: 'algebra1',
    types: [
      { id: 'eq', name: 'Solving equations', lesson: '1.3' },
      { id: 'fn', name: 'Evaluating functions', lesson: '3.2' },
      { id: 'seq', name: 'Arithmetic sequences', lesson: '3.5' },
      { id: 'slope', name: 'Slope walks', lesson: '4.1' },
      { id: 'int', name: 'Intercepts', lesson: '4.4' },
      { id: 'sys', name: 'Where lines cross', lesson: '5.1' },
      { id: 'vx', name: 'Vertex of a parabola', lesson: '8.2' }
    ],
    /* opts: { types:[ids], hard:bool, landmark:'the ranger hut' } */
    make: function (P, T, opts) {
      var ids = (opts.types && opts.types.length ? opts.types : ['eq']).slice(), tries = 0, q = null, kind;
      while (!q && tries++ < 30) { kind = pick(ids); try { q = MAKE[kind](P, T, !!opts.hard); } catch (e) { q = null; } }
      while (!q) { kind = 'eq'; q = MAKE.eq(P, T, false); }
      var seen = {}, ch = [{ p: T, ok: true }]; seen[T.join()] = 1;
      q.wrong.forEach(function (w) { var k = w[0].join(); if (ch.length < 4 && !seen[k] && isInt(w[0][0]) && isInt(w[0][1])) { seen[k] = 1; ch.push({ p: w[0], why: w[1] }); } });
      [[1, 0], [0, -1], [-1, 1], [2, 0], [0, 2], [-2, -1]].forEach(function (d) { var p = [T[0] + d[0], T[1] + d[1]], k = p.join(); if (ch.length < 4 && !seen[k]) { seen[k] = 1; ch.push({ p: p, why: 'Check your arithmetic one step at a time.' }); } });
      for (var i = ch.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = ch[i]; ch[i] = ch[j]; ch[j] = t; }
      return { kind: kind, text: q.text, ans: T, why: q.why, choices: ch };
    },
    fmt: pt
  };
})();
