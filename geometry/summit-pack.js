/* asl.cool/geometry — Summit or Sea Floor: the Geometry problem set (2026-12-11).
   The game (kit/summit-core.js) asks: "make a problem whose answer is the point T, for a player standing at P".
   Every problem has 4 coordinate choices; each wrong choice is a real mistake with its own explanation. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  function f(n) { return n < 0 ? '−' + (-n) : '' + n; }
  function pt(a) { return '(' + f(a[0]) + ', ' + f(a[1]) + ')'; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }
  function isInt(n) { return Math.abs(n - Math.round(n)) < 1e-9; }
  function sgn(n) { return n < 0 ? ' − ' + (-n) : ' + ' + n; }
  function rule(dx, dy) { return '(x' + (dx ? sgn(dx) : '') + ', y' + (dy ? sgn(dy) : '') + ')'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function frac(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g; return d === 1 ? f(n) : (n < 0 ? '−' : '') + Math.abs(n) + '/' + d; }
  function small(a) { return Math.abs(a[0]) <= 16 && Math.abs(a[1]) <= 16; }

  var REFL = {
    x: { name: 'over the x-axis', go: function (a) { return [a[0], -a[1]]; }, back: function (a) { return [a[0], -a[1]]; }, rule: '(x, y) → (x, −y): y changes sign' },
    y: { name: 'over the y-axis', go: function (a) { return [-a[0], a[1]]; }, back: function (a) { return [-a[0], a[1]]; }, rule: '(x, y) → (−x, y): x changes sign' },
    yx: { name: 'over the line y = x', go: function (a) { return [a[1], a[0]]; }, back: function (a) { return [a[1], a[0]]; }, rule: '(x, y) → (y, x): the coordinates swap' },
    o: { name: 'through the origin', go: function (a) { return [-a[0], -a[1]]; }, back: function (a) { return [-a[0], -a[1]]; }, rule: '(x, y) → (−x, −y): both change sign' }
  };
  var ROT = {
    ccw: { name: '90° counterclockwise', go: function (a) { return [-a[1], a[0]]; }, back: function (a) { return [a[1], -a[0]]; }, rule: '(x, y) → (−y, x)' },
    cw: { name: '90° clockwise', go: function (a) { return [a[1], -a[0]]; }, back: function (a) { return [-a[1], a[0]]; }, rule: '(x, y) → (y, −x)' },
    h: { name: '180°', go: function (a) { return [-a[0], -a[1]]; }, back: function (a) { return [-a[0], -a[1]]; }, rule: '(x, y) → (−x, −y)' }
  };

  /* each maker returns { text, ans, why, wrong:[[pt, why], ...] } or null when it can't make this target */
  var MAKE = {
    trans: function (P, T, hard, L) {
      if (hard) return compose(T, L, 'trans');
      var dx = T[0] - P[0], dy = T[1] - P[1];
      if (!dx && !dy) return null;
      return { text: 'From your spot ' + pt(P) + ', follow the translation rule ' + rule(dx, dy) + '.', ans: T,
        why: 'Apply the rule to your spot: ' + (dx ? 'x: ' + f(P[0]) + sgn(dx) + ' = ' + f(T[0]) : 'x stays ' + f(T[0])) + ', and ' + (dy ? 'y: ' + f(P[1]) + sgn(dy) + ' = ' + f(T[1]) : 'y stays ' + f(T[1])) + '.',
        wrong: [[[P[0] - dx, P[1] - dy], 'That moves the opposite way. In the rule, ' + (dx ? 'x' + sgn(dx) : 'y' + sgn(dy)) + ' means ' + ((dx || dy) > 0 ? 'add' : 'subtract') + '.'],
          [[P[0] + dy, P[1] + dx], 'You mixed up the changes: the first number in the rule changes x, the second changes y.'],
          [[T[1], T[0]], 'You swapped the coordinates. Write x first, then y.'],
          [[P[0] + dx, P[1] - dy], 'Check the sign of the y change.']] };
    },
    refl: function (P, T, hard, L) {
      if (hard) {
        var h = ri(-4, 4), vert = Math.random() < 0.5, A;
        if (vert) { A = [2 * h - T[0], T[1]]; if (!small(A) || A[0] === T[0]) return compose(T, L, 'refl'); return { text: 'Reflect ' + L + ' at ' + pt(A) + ' over the line x = ' + f(h) + '.', ans: T,
          why: L.charAt(0).toUpperCase() + L.slice(1) + ' is ' + Math.abs(A[0] - h) + ' units ' + (A[0] < h ? 'left' : 'right') + ' of x = ' + f(h) + ', so its image is ' + Math.abs(A[0] - h) + ' units on the other side: x = ' + f(T[0]) + '. The y stays ' + f(T[1]) + '.',
          wrong: [[[-A[0], A[1]], 'That is a reflection over the y-axis. This mirror line is x = ' + f(h) + '.'], [[A[0], 2 * h - A[1]], 'A vertical mirror line (x = ' + f(h) + ') changes x, not y.'], [[A[0] + 2 * h, A[1]], 'Count the distance to the line x = ' + f(h) + ', then go the same distance past it.'], [[T[1], T[0]], 'You swapped the coordinates.']] }; }
        A = [T[0], 2 * h - T[1]]; if (!small(A) || A[1] === T[1]) return compose(T, L, 'refl');
        return { text: 'Reflect ' + L + ' at ' + pt(A) + ' over the line y = ' + f(h) + '.', ans: T,
          why: L.charAt(0).toUpperCase() + L.slice(1) + ' is ' + Math.abs(A[1] - h) + ' units ' + (A[1] < h ? 'below' : 'above') + ' y = ' + f(h) + ', so its image is ' + Math.abs(A[1] - h) + ' units on the other side: y = ' + f(T[1]) + '. The x stays ' + f(T[0]) + '.',
          wrong: [[[A[0], -A[1]], 'That is a reflection over the x-axis. This mirror line is y = ' + f(h) + '.'], [[2 * h - A[0], A[1]], 'A horizontal mirror line (y = ' + f(h) + ') changes y, not x.'], [[A[0], A[1] + 2 * h], 'Count the distance to the line y = ' + f(h) + ', then go the same distance past it.'], [[T[1], T[0]], 'You swapped the coordinates.']] };
      }
      var k = pick(['x', 'y', 'yx', 'o']), R = REFL[k], A = R.back(T);
      if (same(A, T)) return null;
      var wr = [];
      ['x', 'y', 'yx', 'o'].forEach(function (j) { if (j !== k) wr.push([REFL[j].go(A), 'That is a reflection ' + REFL[j].name + ': ' + REFL[j].rule + '.']); });
      wr.push([[A[0], A[1]], 'That is where ' + L + ' already is. Reflect it to find the image.']);
      return { text: 'Reflect ' + L + ' at ' + pt(A) + ' ' + R.name + '.', ans: T, why: 'Reflecting ' + R.name + ': ' + R.rule + '. ' + pt(A) + ' → ' + pt(T) + '.', wrong: wr };
    },
    rot: function (P, T, hard, L) {
      var k = pick(['ccw', 'cw', 'h']), R = ROT[k], wr = [];
      if (hard) {
        var A = [P[0] + R.back([T[0] - P[0], T[1] - P[1]])[0], P[1] + R.back([T[0] - P[0], T[1] - P[1]])[1]];
        if (same(A, T) || !small(A) || (P[0] === 0 && P[1] === 0)) return compose(T, L, 'rot');
        ['ccw', 'cw', 'h'].forEach(function (j) { if (j !== k) { var v = ROT[j].go([A[0] - P[0], A[1] - P[1]]); wr.push([[P[0] + v[0], P[1] + v[1]], 'That turns ' + ROT[j].name + ', not ' + R.name + '.']); } });
        wr.push([R.go(A), 'You rotated about the origin. This turn is about YOUR spot ' + pt(P) + ': subtract your spot, turn, then add it back.']);
        return { text: 'Rotate ' + L + ' at ' + pt(A) + ' ' + R.name + ' about your spot ' + pt(P) + '.', ans: T,
          why: 'Treat your spot as the center. ' + L.charAt(0).toUpperCase() + L.slice(1) + ' is ' + pt([A[0] - P[0], A[1] - P[1]]) + ' from you. Turn that ' + R.name + ' with ' + R.rule + ' to get ' + pt([T[0] - P[0], T[1] - P[1]]) + ', then add your spot back: ' + pt(T) + '.', wrong: wr };
      }
      var A2 = R.back(T); if (same(A2, T)) return null;
      ['ccw', 'cw', 'h'].forEach(function (j) { if (j !== k) wr.push([ROT[j].go(A2), 'That is a ' + ROT[j].name + ' turn: ' + ROT[j].rule + '.']); });
      wr.push([REFL.yx.go(A2), 'Swapping alone is a reflection over y = x. A 90° turn swaps AND changes one sign.']);
      return { text: 'Rotate ' + L + ' at ' + pt(A2) + ' ' + R.name + ' about the origin.', ans: T, why: 'A ' + R.name + ' rotation about the origin: ' + R.rule + '. ' + pt(A2) + ' → ' + pt(T) + '.', wrong: wr };
    },
    dil: function (P, T, hard, L) {
      var opts = [];
      if (hard) {
        var d = [T[0] - P[0], T[1] - P[1]];
        if (d[0] % 2 === 0 && d[1] % 2 === 0 && (d[0] || d[1])) {
          var A = [P[0] + d[0] / 2, P[1] + d[1] / 2];
          return { text: 'Dilate ' + L + ' at ' + pt(A) + ' by a scale factor of 2, centered at your spot ' + pt(P) + '.', ans: T,
            why: L.charAt(0).toUpperCase() + L.slice(1) + ' is ' + pt([A[0] - P[0], A[1] - P[1]]) + ' from you. Double that: ' + pt(d) + '. Add it to your spot: ' + pt(T) + '.',
            wrong: [[[2 * A[0], 2 * A[1]], 'You used the origin as the center. The center here is your spot ' + pt(P) + '.'], [[A[0] + 2, A[1] + 2], 'A scale factor multiplies distances from the center. It does not add 2.'], [[2 * A[0] + P[0], 2 * A[1] + P[1]], 'Doubling ' + L + '’s spot doubles your spot too. The image is 2 × (' + L + ') − (your spot), not plus.'], [[T[1], T[0]], 'You swapped the coordinates.']] };
        }
        return compose(T, L, 'dil');
      }
      if (T[0] % 2 === 0 && T[1] % 2 === 0) opts.push(2);
      if (T[0] % 3 === 0 && T[1] % 3 === 0) opts.push(3);
      if (small([T[0] * 2, T[1] * 2])) opts.push(0.5);
      if (!opts.length || (T[0] === 0 && T[1] === 0)) return null;
      var k = pick(opts), A2 = [T[0] / k, T[1] / k], ks = k === 0.5 ? '1/2' : '' + k;
      return { text: 'Dilate ' + L + ' at ' + pt(A2) + ' by a scale factor of ' + ks + ', centered at the origin.', ans: T,
        why: 'Centered at the origin, multiply both coordinates by ' + ks + ': ' + pt(A2) + ' → ' + pt(T) + '.',
        wrong: [[[A2[0] / k, A2[1] / k], 'You divided by ' + ks + '. A scale factor multiplies.'], [[A2[0] + k, A2[1] + k], 'A scale factor multiplies. It does not add.'], [[A2[0] * k, A2[1]], 'Multiply BOTH coordinates.'], [[T[1], T[0]], 'You swapped the coordinates.']].filter(function (w) { return isInt(w[0][0]) && isInt(w[0][1]); }) };
    },
    mid: function (P, T, hard, L) {
      if (hard && (P[0] + T[0]) % 2 === 0 && (P[1] + T[1]) % 2 === 0 && !same(P, T)) {
        var M = [(P[0] + T[0]) / 2, (P[1] + T[1]) / 2], wr = [[[2 * P[0] - M[0], 2 * P[1] - M[1]], 'You went the wrong way: the ledge is past M, on the other side from you.'], [[M[0] + P[0], M[1] + P[1]], 'Adding gives twice the midpoint only if you then subtract your spot: 2·M − you.'], [[T[1], T[0]], 'You swapped the coordinates.']];
        if ((P[0] + M[0]) % 2 === 0 && (P[1] + M[1]) % 2 === 0) wr.push([[(P[0] + M[0]) / 2, (P[1] + M[1]) / 2], 'That is halfway between you and M. M is ALREADY the midpoint: the ledge is twice as far.']);
        return { text: 'You are at ' + pt(P) + '. The point exactly halfway between you and the next ledge is ' + pt(M) + '. Where is the ledge?', ans: T,
          why: 'Midpoint = average, so the ledge = 2·M − you: 2·' + f(M[0]) + ' − ' + (P[0] < 0 ? '(' + f(P[0]) + ')' : f(P[0])) + ' = ' + f(T[0]) + ' and 2·' + f(M[1]) + ' − ' + (P[1] < 0 ? '(' + f(P[1]) + ')' : f(P[1])) + ' = ' + f(T[1]) + '.', wrong: wr };
      }
      var two = Math.random() < 0.45 || same(P, T), A = two ? [T[0] + ri(-6, 6), T[1] + ri(-5, 5)] : P, B = [2 * T[0] - A[0], 2 * T[1] - A[1]];
      if (same(A, B)) { A = [A[0] + 3, A[1] - 2]; B = [2 * T[0] - A[0], 2 * T[1] - A[1]]; }
      var who = two ? L + ' at ' + pt(A) + ' and the flag at ' + pt(B) : 'you and ' + L + ' at ' + pt(B);
      var w2 = [[[A[0] + B[0], A[1] + B[1]], 'You added but forgot to divide by 2.'], [[T[1], T[0]], 'You swapped the coordinates.']];
      if ((B[0] - A[0]) % 2 === 0 && (B[1] - A[1]) % 2 === 0) w2.push([[(B[0] - A[0]) / 2, (B[1] - A[1]) / 2], 'You subtracted. The midpoint ADDS the coordinates, then divides by 2.']);
      w2.push([[T[0], (A[1] + B[1])], 'Divide both sums by 2, the y as well as the x.']);
      return { text: 'Go to the point exactly halfway between ' + who + '.', ans: T,
        why: 'Midpoint: average the x’s and average the y’s. (' + f(A[0]) + ' + ' + (B[0] < 0 ? '(' + f(B[0]) + ')' : f(B[0])) + ') ÷ 2 = ' + f(T[0]) + ' and (' + f(A[1]) + ' + ' + (B[1] < 0 ? '(' + f(B[1]) + ')' : f(B[1])) + ') ÷ 2 = ' + f(T[1]) + '.', wrong: w2 };
    },
    slope: function (P, T, hard) {
      var dx = T[0] - P[0], dy = T[1] - P[1];
      if (!dx) return null;
      var m = frac(dy, dx), wr = [[[T[1], T[0]], 'You swapped the coordinates.'], [[T[0], P[1] - dy], 'Check the direction: ' + (dy / dx > 0 ? 'positive slope goes UP as x increases' : 'negative slope goes DOWN as x increases') + '.']];
      if (dy && isInt(dx * dx / dy)) wr.push([[T[0], P[1] + dx * dx / dy], 'That uses run ÷ rise. Slope is rise ÷ run.']);
      if (Math.abs(dx) !== 1 && isInt(dy / dx)) wr.push([[T[0], P[1] + dy / dx], 'You added the slope once, but x changed by ' + Math.abs(dx) + ', so the rise is ' + Math.abs(dx) + ' times the slope.']);
      if (hard && dy) {
        var pm = frac(-dx, dy), c = ri(-5, 5);
        if (isInt(-dx * dx / dy)) wr.push([[T[0], P[1] - dx * dx / dy], 'That walks along the GIVEN line’s slope. Perpendicular means the opposite reciprocal.']);
        if (isInt(dx * dx / dy)) wr.push([[T[0], P[1] + dx * dx / dy], 'You flipped the fraction but kept the sign. Perpendicular slopes have opposite signs too.']);
        return { text: 'From your spot ' + pt(P) + ', walk along a line PERPENDICULAR to y = ' + (pm === '1' ? '' : pm === '−1' ? '−' : pm) + 'x' + (c ? sgn(c) : '') + '. Stop when x = ' + f(T[0]) + '.', ans: T,
          why: 'Perpendicular slope = opposite reciprocal of ' + pm + ', which is ' + m + '. x changes by ' + f(dx) + ', so y changes by ' + m + ' × ' + (dx < 0 ? '(' + f(dx) + ')' : f(dx)) + ' = ' + f(dy) + ': ' + f(P[1]) + sgn(dy) + ' = ' + f(T[1]) + '.', wrong: wr };
      }
      return { text: 'From your spot ' + pt(P) + ', walk along a line with slope ' + m + '. Stop when x = ' + f(T[0]) + '.', ans: T,
        why: 'x changes by ' + f(dx) + '. Slope = rise ÷ run, so the rise is ' + m + ' × ' + (dx < 0 ? '(' + f(dx) + ')' : f(dx)) + ' = ' + f(dy) + '. y = ' + f(P[1]) + sgn(dy) + ' = ' + f(T[1]) + '.', wrong: wr };
    },
    eq: function (P, T, hard) {
      function one(v, name) {
        var a, b, c, d, txt, mis = [];
        if (!hard) {
          a = ri(2, 5); c = ri(-9, 9) || 4; d = a * v + c;
          txt = a + name + sgn(c) + ' = ' + f(d);
          if (isInt((d + c) / a)) mis.push([(d + c) / a, 'To undo ' + sgn(c).trim() + ', ' + (c > 0 ? 'subtract' : 'add') + ' ' + Math.abs(c) + ' on both sides.']);
          mis.push([d - c, 'After moving the ' + Math.abs(c) + ', divide both sides by ' + a + '.']);
          return { txt: txt, mis: mis, how: a + name + ' = ' + f(d - c) + ', so ' + name + ' = ' + f(v) };
        }
        if (Math.random() < 0.5) {
          a = ri(2, 4); c = ri(-6, 6) || -3; d = a * (v + c);
          txt = a + '(' + name + sgn(c) + ') = ' + f(d);
          if (isInt(d / a - c) && d / a - c !== v) mis.push([d / a - c + 0, 'After dividing by ' + a + ', undo ' + sgn(c).trim() + ' with the opposite operation.']);
          if (isInt((d - c) / a)) mis.push([(d - c) / a, 'Distribute first: ' + a + '·' + name + sgn(a * c) + '. The ' + a + ' multiplies BOTH terms.']);
          return { txt: txt, mis: mis, how: 'divide by ' + a + ': ' + name + sgn(c) + ' = ' + f(d / a) + ', so ' + name + ' = ' + f(v) };
        }
        a = ri(4, 7); b = ri(1, a - 1); c = ri(-9, 9) || 5; d = (a - b) * v + c;
        txt = a + name + sgn(c) + ' = ' + (b === 1 ? '' : b) + name + sgn(d);
        if (isInt((d - c) / (a + b))) mis.push([(d - c) / (a + b), 'To move ' + (b === 1 ? '' : b) + name + ', SUBTRACT it from both sides: ' + (a - b) + name + ', not ' + (a + b) + name + '.']);
        if (a - b > 1) mis.push([d - c, 'After getting ' + (a - b) + name + ' = ' + f(d - c) + ', divide by ' + (a - b) + '.']); else mis.push([d + c, 'To undo ' + sgn(c).trim() + ', ' + (c > 0 ? 'subtract' : 'add') + ' ' + Math.abs(c) + ' on both sides.']);
        return { txt: txt, mis: mis, how: 'subtract ' + (b === 1 ? '' : b) + name + ' from both sides: ' + (a - b === 1 ? '' : a - b) + name + sgn(c) + ' = ' + f(d) + ', then ' + (a - b === 1 ? name + ' = ' + f(v) : (a - b) + name + ' = ' + f(d - c) + ', so ' + name + ' = ' + f(v)) };
      }
      var X = one(T[0], 'x'), Y = one(T[1], 'y'), wr = [[[T[1], T[0]], 'You swapped the coordinates: the x equation gives the first number.']];
      X.mis.forEach(function (m) { if (m[0] !== T[0]) wr.push([[m[0], T[1]], 'Check x: ' + m[1]]); });
      Y.mis.forEach(function (m) { if (m[0] !== T[1]) wr.push([[T[0], m[0]], 'Check y: ' + m[1]]); });
      return { text: 'Your next spot is (x, y), where x solves ' + X.txt + ' and y solves ' + Y.txt + '.', ans: T, why: 'x: ' + X.how + '. y: ' + Y.how + '.', wrong: wr };
    }
  };
  /* two-step: a reflection or rotation of a landmark, then a translation (hard signs) */
  function compose(T, L, from) {
    var ops = [['refl', 'x'], ['refl', 'y'], ['rot', 'ccw'], ['rot', 'h'], ['rot', 'cw']], o = pick(ops), R = o[0] === 'refl' ? REFL[o[1]] : ROT[o[1]];
    var dx = ri(-4, 4) || 2, dy = ri(-4, 4) || -3, I = [T[0] - dx, T[1] - dy], A = R.back(I);
    if (!small(A)) return null;
    var other = o[0] === 'refl' ? REFL[o[1] === 'x' ? 'y' : 'x'] : ROT[o[1] === 'ccw' ? 'cw' : 'ccw'], O = other.go(A);
    var tf = R.go([A[0] + dx, A[1] + dy]);
    return { text: 'Start with the point where ' + L + ' is, ' + pt(A) + '. ' + (o[0] === 'refl' ? 'Reflect that point ' : 'Rotate that point ') + R.name + (o[0] === 'rot' ? ' about the origin' : '') + ', then translate it ' + rule(dx, dy) + '.', ans: T,
      why: 'Step 1: ' + R.rule + ' gives ' + pt(I) + '. Step 2: ' + rule(dx, dy) + ' gives ' + pt(T) + '. Order matters: do the steps in the order given.',
      wrong: [[tf, 'You translated first. Do the ' + (o[0] === 'refl' ? 'reflection' : 'rotation') + ' first, then the translation.'], [I, 'You stopped after step 1. Now translate ' + rule(dx, dy) + '.'], [[O[0] + dx, O[1] + dy], 'Step 1 used the wrong rule: ' + other.rule + ' is ' + (o[0] === 'refl' ? 'a reflection ' : 'a turn ') + other.name + '.'], [[T[1], T[0]], 'You swapped the coordinates.']] };
  }

  GEO.summitPack = {
    id: 'geometry',
    types: [
      { id: 'mid', name: 'Midpoints', lesson: '1.3' },
      { id: 'eq', name: 'Solving equations', lesson: '2.4' },
      { id: 'slope', name: 'Slope walks', lesson: '3.5' },
      { id: 'trans', name: 'Translations', lesson: '4.1' },
      { id: 'refl', name: 'Reflections', lesson: '4.2' },
      { id: 'rot', name: 'Rotations', lesson: '4.3' },
      { id: 'dil', name: 'Dilations', lesson: '4.5' }
    ],
    /* opts: { types:[ids], hard:bool, landmark:'the ranger hut' } */
    make: function (P, T, opts) {
      var ids = (opts.types && opts.types.length ? opts.types : ['trans']).slice(), tries = 0, q = null, kind;
      while (!q && tries++ < 20) { kind = pick(ids); try { q = MAKE[kind](P, T, !!opts.hard, opts.landmark || 'the landmark'); } catch (e) { q = null; } }
      if (!q) { kind = 'trans'; q = MAKE.trans(P, T, false) || MAKE.eq(P, T, false); }
      var seen = {}, ch = [{ p: T, ok: true }]; seen[T.join()] = 1;
      q.wrong.forEach(function (w) { var k = w[0].join(); if (ch.length < 4 && !seen[k] && isInt(w[0][0]) && isInt(w[0][1])) { seen[k] = 1; ch.push({ p: w[0], why: w[1] }); } });
      [[1, 0], [0, -1], [-1, 1], [2, 0], [0, 2], [-2, -1]].forEach(function (d) { var p = [T[0] + d[0], T[1] + d[1]], k = p.join(); if (ch.length < 4 && !seen[k]) { seen[k] = 1; ch.push({ p: p, why: 'Check your arithmetic one step at a time.' }); } });
      for (var i = ch.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = ch[i]; ch[i] = ch[j]; ch[j] = t; }
      return { kind: kind, text: q.text, ans: T, why: q.why, choices: ch };
    },
    fmt: pt
  };
})();
