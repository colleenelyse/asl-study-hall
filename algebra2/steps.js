/* asl.cool/algebra2 — Step-by-Step solving (2026-12-11, Colleen: "show step by step solving that first shows what to do, then make it like a
   choose your own adventure where students answer what they want to do next (which could allow for various orders of completion)").
   Each skill is a small state machine: a state is one line of math; moves(state) lists what a student could do next. A move is either
   ok (it leads to a new state; several can be ok, so any sensible order works) or a common mistake (it explains why it doesn't work and
   the student picks again). Every number is computed, so every step and answer is right for the numbers shown.
   Show Me follows the class's method (skill.pref); My Turn lets the student choose; the summary compares their path with the shortest one.
   GEO.steps = { id: skill }, GEO.stepsLesson = { lessonId: skillId }, GEO.stepsRender(el, id). Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};

  /* ---------- math and display helpers ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function gcdN(arr) { return arr.reduce(function (g, x) { return gcd(g, x); }, 0); }
  function mn(n) { return n < 0 ? '−' + (-n) : String(n); }
  function sup(n) { return n === 1 ? '' : '<sup>' + n + '</sup>'; }
  function xp(v, n) { return n === 0 ? '' : v + sup(n); }
  function coef(a, s) { return a === 1 ? s : a === -1 ? '−' + s : mn(a) + s; }
  function xh(h) { return h === 0 ? 'x' : h > 0 ? 'x − ' + h : 'x + ' + (-h); }
  function plusK(k) { return k === 0 ? '' : k > 0 ? ' + ' + k : ' − ' + (-k); }
  function par(n) { return n < 0 ? '(' + mn(n) + ')' : String(n); }
  function lin(m, u) { return coef(m, 'x') + plusK(u); }
  function terms(list) {      // [[coefficient, 'x²'], ...] → "2x² − 3x + 5"
    var out = '';
    list.forEach(function (t) { var c = t[0], v = t[1] || ''; if (!c) return; var mag = Math.abs(c), body = v ? (mag === 1 ? '' : mag) + v : String(mag);
      out += out ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body; });
    return out || '0';
  }
  function poly(cs) { var d = cs.length - 1; return terms(cs.map(function (c, k) { var p = d - k; return [c, p === 0 ? '' : p === 1 ? 'x' : 'x' + sup(p)]; })); }
  function isSq(n) { if (n < 0) return false; var r = Math.round(Math.sqrt(n)); return r * r === n; }
  function sqParts(n) { n = Math.abs(n); var a = 1, b = n; for (var k = Math.floor(Math.sqrt(n)); k > 1; k--) if (n % (k * k) === 0) { a = k; b = n / (k * k); break; } return [a, b]; }
  function rootPart(ra, rb, neg) { var c = ra === 1 && (rb !== 1 || neg) ? '' : String(ra); return rb === 1 ? c + (neg ? 'i' : '') : c + (neg ? 'i' : '') + '√' + rb; }
  function simpRoot(R) { var p = sqParts(R); return rootPart(p[0], p[1], R < 0); }
  function needSimp(R) { return R < 0 || sqParts(R)[0] > 1; }
  function frac(p, q) { if (q < 0) { p = -p; q = -q; } var g = gcd(p, q) || 1; p /= g; q /= g; return q === 1 ? mn(p) : mn(p) + '/' + q; }
  function fr(top, bot) { return '<span class="sfr"><span>' + top + '</span><span>' + bot + '</span></span>'; }
  function eqLine(s) { return poly([s.A, s.B, s.C]) + ' = ' + mn(s.D); }
  function ok(label, to, why, tag) { return { label: label, ok: true, to: to, why: why, tag: tag || '' }; }
  function no(label, why) { return { label: label, ok: false, why: why }; }

  /* =====================================================================================================
     QUADRATIC EQUATIONS (Unit 3): one machine for factoring, GCF, split the middle, the square root method, and the formula.
     States: eq {A,B,C,D}: Ax² + Bx + C = D · vx {a,h,k,d}: a(x − h)² + k = d · iso {a,h,R}: a(x − h)² = R · pm {h,R,simp,mv}: x − h = ±√R
     split {A,p,q,C} · fac {g,m1,u1,m2,u2} · zp (same) · qf1 {A,B,C} · qf2 {A,B,Dc} · qf3 {nB,ra,rb,neg,den} · ans {txt}
     ===================================================================================================== */
  function E(A, B, C, D) { return { t: 'eq', A: A, B: B, C: C, D: D }; }
  function rootsOf(A, B, C) { var d = Math.sqrt(B * B - 4 * A * C); return [(-B - d) / (2 * A), (-B + d) / (2 * A)]; }
  function intFactors(A, B, C) {      // A x² + Bx + C = (m1 x + u1)(m2 x + u2) with whole numbers (A > 0, gcd 1)
    if (C === 0) return [1, 0, A, B];      // x(Ax + B)
    for (var m1 = 1; m1 <= A; m1++) { if (A % m1) continue; var m2 = A / m1;
      for (var u1 = -Math.abs(C) - 1; u1 <= Math.abs(C) + 1; u1++) { if (u1 === 0 ? C !== 0 : C % u1) continue; var u2 = u1 === 0 ? 0 : C / u1;
        if (m1 * u2 + m2 * u1 === B) return [m1, u1, m2, u2]; } }
    return null;
  }
  function splitPQ(A, B, C) { var N = A * C, lim = Math.abs(N) + Math.abs(B) + 1; for (var p = -lim; p <= lim; p++) { var q = B - p; if (p * q === N && p !== 0 && q !== 0) return Math.abs(p) >= Math.abs(q) ? [p, q] : [q, p]; } return null; }
  function grouping(A, p, q, C) {      // A x² + p x + q x + C → (g1 x + w)(m x + u), trying both orders of p and q
    var tries = [[p, q], [q, p]];
    for (var i = 0; i < 2; i++) { var P = tries[i][0], Qq = tries[i][1], g1 = gcd(A, P); if (A < 0) g1 = -g1; var m = A / g1, u = P / g1;
      if (Qq % m === 0 && C === (Qq / m) * u) return { first: P, second: Qq, g1: g1, m: m, u: u, w: Qq / m }; }
    return null;
  }
  function ansTxt(vals) { return vals.map(function (v) { return 'x = ' + v; }).filter(function (v, k, a) { return a.indexOf(v) === k; }).join(' or '); }
  function QuadView(s) {
    switch (s.t) {
      case 'eq': return eqLine(s);
      case 'vx': return coef(s.a, '(' + xh(s.h) + ')²') + plusK(s.k) + ' = ' + mn(s.d);
      case 'iso': return coef(s.a, s.h ? '(' + xh(s.h) + ')²' : 'x²') + ' = ' + mn(s.R);
      case 'pm': var r = s.simp ? simpRoot(s.R) : '√(' + mn(s.R) + ')';
        return s.mv || !s.h ? 'x = ' + (s.h ? mn(s.h) + ' ± ' : '±') + r : xh(s.h) + ' = ±' + r;
      case 'split': return terms([[s.A, 'x²'], [s.p, 'x'], [s.q, 'x'], [s.C, '']]) + ' = 0';
      case 'fac': return (s.g > 1 ? s.g : '') + '(' + lin(s.m1, s.u1) + ')(' + lin(s.m2, s.u2) + ') = 0';
      case 'zp': return lin(s.m1, s.u1) + ' = 0 &nbsp;or&nbsp; ' + lin(s.m2, s.u2) + ' = 0';
      case 'dsc': return eqLine(E(s.A, s.B, s.C, 0)) + '<br>b² − 4ac = ' + mn(s.B * s.B - 4 * s.A * s.C);
      case 'qf1': return 'x = ' + fr('−' + par(s.B) + ' ± √(' + par(s.B) + '² − 4' + '(' + mn(s.A) + ')(' + mn(s.C) + '))', '2(' + mn(s.A) + ')');
      case 'qf2': return 'x = ' + fr((s.B ? mn(-s.B) + ' ' : '') + '± √(' + mn(s.Dc) + ')', String(2 * s.A));
      case 'qf3': var top = (s.nB ? mn(s.nB) + ' ± ' : '±') + rootPart(s.ra, s.rb, s.neg); return 'x = ' + (s.den === 1 ? top : fr(top, String(s.den)));
      case 'ans': return s.txt;
    }
    return '';
  }
  function QuadMoves(s) {
    var M = [];
    if (s.t === 'eq') {
      var g = gcdN([s.A, s.B, s.C, s.D]), disc = s.B * s.B - 4 * s.A * s.C;
      if (s.D !== 0) M.push(ok(s.D > 0 ? 'Subtract ' + s.D + ' from both sides' : 'Add ' + (-s.D) + ' to both sides', E(s.A, s.B, s.C - s.D, 0), 'MUST = 0! Factoring and the quadratic formula only work when one side is 0, so move the ' + mn(s.D) + ' over.', 'move'));
      if (g > 1) M.push(ok('Divide every term by ' + g, E(s.A / g, s.B / g, s.C / g, s.D / g), 'Every number shares the factor ' + g + ' (the GCF). Dividing both sides by it makes the numbers smaller, and the solutions stay the same.', 'gcf'));
      if (s.B === 0 && s.C !== 0) M.push(ok('Get x² alone: move the ' + mn(s.C) + ' to the other side', { t: 'iso', a: s.A, h: 0, R: s.D - s.C }, 'There is no x term, so the square root method is fastest. First get the squared part alone: ' + (s.C > 0 ? 'subtract ' + s.C : 'add ' + (-s.C)) + ' on both sides.', 'sqrt'));
      if (s.D === 0) {
        if (s.B !== 0 && isSq(disc)) {
          if (g === 1 && s.A === 1) { var f = intFactors(1, s.B, s.C); M.push(ok('Factor: find two numbers that multiply to ' + mn(s.C) + ' and add to ' + mn(s.B), { t: 'fac', g: 1, m1: 1, u1: f[1], m2: 1, u2: f[3] }, mn(f[1]) + ' × ' + par(f[3]) + ' = ' + mn(s.C) + ' and ' + mn(f[1]) + ' + ' + par(f[3]) + ' = ' + mn(s.B) + ', so the factors are (' + lin(1, f[1]) + ')(' + lin(1, f[3]) + ').', 'factor')); }
          else if (g > 1 && s.A === g) { var f2 = intFactors(1, s.B / g, s.C / g); M.push(ok('Factor out the GCF ' + g + ', then factor what is left', { t: 'fac', g: g, m1: 1, u1: f2[1], m2: 1, u2: f2[3] }, 'Take out ' + g + ': ' + g + '(' + poly([1, s.B / g, s.C / g]) + '). Then two numbers multiply to ' + mn(s.C / g) + ' and add to ' + mn(s.B / g) + ': ' + mn(f2[1]) + ' and ' + mn(f2[3]) + '.', 'factor')); }
          else if (g === 1 && s.A !== 1 && s.A > 0) { var pq = splitPQ(s.A, s.B, s.C);
            if (pq) { M.push(ok('Split the middle: find two numbers that multiply to a·c = ' + mn(s.A * s.C) + ' and add to b = ' + mn(s.B), { t: 'split', A: s.A, p: pq[0], q: pq[1], C: s.C }, 'a·c = ' + s.A + ' × ' + par(s.C) + ' = ' + mn(s.A * s.C) + '. The numbers ' + mn(pq[0]) + ' and ' + mn(pq[1]) + ' multiply to that and add to ' + mn(s.B) + ', so ' + mn(s.B) + 'x becomes ' + mn(pq[0]) + 'x + ' + par(pq[1]) + 'x.', 'factor'));
              M.push(no('Find two numbers that multiply to ' + mn(s.C) + ' and add to ' + mn(s.B), 'That shortcut only works when a = 1. Here a = ' + s.A + ', so split the middle with a·c = ' + mn(s.A * s.C) + '.')); } }
          else if (g > 1) M.push(no('Factor it right away', 'Take out the GCF ' + g + ' first. Smaller numbers are much easier to factor.'));
        } else if (s.B !== 0 && g === 1) M.push(no('Factor it', 'This one doesn’t factor with whole numbers: b² − 4ac = ' + mn(disc) + ' is not a perfect square. Use the quadratic formula.'));
        if (s.B !== 0 && !isSq(disc)) M.push(ok('Find the discriminant b² − 4ac first', { t: 'dsc', A: s.A, B: s.B, C: s.C }, 'Working out b² − 4ac by itself first keeps the formula short: ' + par(s.B) + '² − 4(' + mn(s.A) + ')(' + mn(s.C) + ') = ' + mn(disc) + '. ' + (disc < 0 ? 'It is negative, so the answers will be imaginary.' : 'It is positive but not a perfect square, so the answers will have a square root.'), 'disc'));
        if (s.B !== 0 || s.C !== 0) M.push(ok('Use the quadratic formula with a = ' + mn(s.A) + ', b = ' + mn(s.B) + ', c = ' + mn(s.C), { t: 'qf1', A: s.A, B: s.B, C: s.C }, 'The quadratic formula x = (−b ± √(b² − 4ac)) ÷ 2a works for every quadratic once it equals 0. Put the numbers in, with parentheses.', 'formula'));
      } else {
        if (s.B !== 0) M.push(no('Factor the left side and set each factor equal to ' + mn(s.D), 'MUST = 0! The zero product rule only works when one side is 0. Move the ' + mn(s.D) + ' first.'));
        if (s.B !== 0) M.push(no('Use the quadratic formula with c = ' + mn(s.C), 'Not yet: the formula needs the equation to equal 0. Right now the ' + mn(s.D) + ' on the right isn’t counted in c.'));
      }
      M.push(no('Divide both sides by x', 'Never divide by x: it can throw away a solution, and x would still be in the equation.'));
    } else if (s.t === 'vx') {
      if (s.k !== 0) M.push(ok(s.k > 0 ? 'Subtract ' + s.k + ' from both sides' : 'Add ' + (-s.k) + ' to both sides', { t: 'iso', a: s.a, h: s.h, R: s.d - s.k }, 'Undo the steps in reverse order: the ' + mn(s.k) + ' was added last, so it comes off first. That gets the squared part alone.', 'sqrt'));
      if (s.a !== 1) { if (s.k % s.a === 0 && s.d % s.a === 0) M.push(ok('Divide every term by ' + s.a, { t: 'vx', a: 1, h: s.h, k: s.k / s.a, d: s.d / s.a }, 'Every term divides evenly by ' + s.a + ', so this works too.', 'gcf'));
        else M.push(no('Divide both sides by ' + s.a + ' first', 'Reverse order of operations: undo the ' + mn(s.k) + ' first, then the × ' + s.a + '. Dividing now would make fractions.')); }
      M.push(ok('Multiply out (' + xh(s.h) + ')² and use standard form', E(s.a, -2 * s.a * s.h, s.a * s.h * s.h + s.k, s.d), 'This works too, but it is longer. When x shows up only once, the square root method is faster.', 'expand'));
      M.push(no('Take the square root of both sides now', 'Get the squared part alone first. The ' + mn(s.k) + (s.a !== 1 ? ' and the ' + s.a : '') + ' are in the way.'));
    } else if (s.t === 'iso') {
      if (s.a !== 1) { M.push(ok('Divide both sides by ' + s.a, { t: 'iso', a: 1, h: s.h, R: s.R / s.a }, 'The square is multiplied by ' + s.a + '. Divide to get it completely alone: ' + mn(s.R) + ' ÷ ' + s.a + ' = ' + mn(s.R / s.a) + '.', 'sqrt'));
        M.push(no('Take the square root of both sides', 'Get the square completely alone first: divide by ' + s.a + '.')); }
      else { var sq = s.h ? '(' + xh(s.h) + ')²' : 'x²';
        M.push(ok('Take the square root of both sides (with ±)', { t: 'pm', h: s.h, R: s.R, simp: !needSimp(s.R), mv: false }, 'Undo a square with a square root. Two numbers square to ' + mn(s.R) + ' (a positive and a negative), so write ±.' + (s.R < 0 ? ' The number is negative, so the answers will be imaginary (i).' : ''), 'sqrt'));
        M.push(no('Take the square root of both sides (positive only)', 'You lose an answer! A negative number squared is positive too, so ' + sq + ' = ' + mn(s.R) + ' has two solutions: write ±.')); }
    } else if (s.t === 'pm') {
      if (!s.simp) { var pp = sqParts(s.R), why = s.R < 0 ? '√(' + mn(s.R) + ') = √' + (-s.R) + ' · √(−1) = ' + simpRoot(s.R) + '. (√(−1) = i.)' : isSq(s.R) ? '√' + s.R + ' = ' + Math.sqrt(s.R) + ' because ' + Math.sqrt(s.R) + ' × ' + Math.sqrt(s.R) + ' = ' + s.R + '.' : s.R + ' = ' + pp[0] * pp[0] + ' × ' + pp[1] + ', and √' + pp[0] * pp[0] + ' = ' + pp[0] + ', so √' + s.R + ' = ' + simpRoot(s.R) + '.';
        M.push(ok('Simplify √(' + mn(s.R) + ')', { t: 'pm', h: s.h, R: s.R, simp: true, mv: s.mv }, why, 'simp')); }
      if (s.h && !s.mv) M.push(ok(s.h > 0 ? 'Add ' + s.h + ' to both sides' : 'Subtract ' + (-s.h) + ' from both sides', { t: 'pm', h: s.h, R: s.R, simp: s.simp, mv: true }, 'Get x alone: undo the ' + (s.h > 0 ? '− ' + s.h : '+ ' + (-s.h)) + '. The ± part stays as it is.', 'mvh'));
      if (s.simp && (!s.h || s.mv) && s.R >= 0 && isSq(s.R)) { var r0 = Math.sqrt(s.R); M.push(ok('Write the two answers (one with +, one with −)', { t: 'ans', txt: ansTxt([mn(s.h + r0), mn(s.h - r0)]) }, s.h ? mn(s.h) + ' + ' + r0 + ' = ' + mn(s.h + r0) + ' and ' + mn(s.h) + ' − ' + r0 + ' = ' + mn(s.h - r0) + '.' : '±' + r0 + ' means x = ' + r0 + ' or x = −' + r0 + '.', 'fin')); }
      if (s.h && !s.mv) M.push(no('Square both sides again', 'That undoes the step you just did. Keep going toward x alone.'));
    } else if (s.t === 'split') {
      var G = grouping(s.A, s.p, s.q, s.C);
      M.push(ok('Factor by grouping', { t: 'fac', g: 1, m1: G.g1, u1: G.w, m2: G.m, u2: G.u }, 'Group in pairs and take out what each pair shares: ' + coef(G.g1, 'x') + '(' + lin(G.m, G.u) + ')' + (G.w < 0 ? ' − ' + (-G.w) : ' + ' + G.w) + '(' + lin(G.m, G.u) + '). Both have (' + lin(G.m, G.u) + '), so it comes out: (' + lin(G.g1, G.w) + ')(' + lin(G.m, G.u) + ').', 'factor'));
      M.push(no('Take out an x from all four terms', 'The last term, ' + mn(s.C) + ', has no x. Group the terms in pairs instead.'));
    } else if (s.t === 'fac') {
      M.push(ok('Set each factor equal to 0', { t: 'zp', g: s.g, m1: s.m1, u1: s.u1, m2: s.m2, u2: s.u2 }, 'Zero product rule: if things multiply to 0, one of them must be 0.' + (s.g > 1 ? ' The ' + s.g + ' can never be 0, so it drops out.' : ''), 'zp'));
      M.push(no('Divide both sides by (' + lin(s.m1, s.u1) + ')', 'Dividing by a factor throws away the solution that makes it 0. Set each factor = 0 instead.'));
    } else if (s.t === 'zp') {
      M.push(ok('Solve each small equation', { t: 'ans', txt: ansTxt([frac(-s.u1, s.m1), frac(-s.u2, s.m2)]) }, (s.m1 === 1 ? lin(1, s.u1) + ' = 0 gives x = ' + mn(-s.u1) : lin(s.m1, s.u1) + ' = 0: ' + (s.u1 > 0 ? 'subtract ' + s.u1 : 'add ' + (-s.u1)) + ', then divide by ' + s.m1 + ' to get x = ' + frac(-s.u1, s.m1)) + '. ' + (s.m2 === 1 ? lin(1, s.u2) + ' = 0 gives x = ' + mn(-s.u2) : lin(s.m2, s.u2) + ' = 0 gives x = ' + frac(-s.u2, s.m2)) + '.', 'fin'));
    } else if (s.t === 'dsc') {
      M.push(ok('Put a, b, and the discriminant into the formula', { t: 'qf2', A: s.A, B: s.B, Dc: s.B * s.B - 4 * s.A * s.C }, 'x = (−b ± √(b² − 4ac)) ÷ 2a with −b = ' + mn(-s.B) + ', b² − 4ac = ' + mn(s.B * s.B - 4 * s.A * s.C) + ', and 2a = ' + 2 * s.A + '.', 'formula'));
      M.push(no('Use the discriminant as the answer', 'The discriminant only tells you what kind of answers there are. It goes under the square root in the formula.'));
    } else if (s.t === 'qf1') {
      var Dc = s.B * s.B - 4 * s.A * s.C;
      M.push(ok('Simplify inside the square root: b² − 4ac', { t: 'qf2', A: s.A, B: s.B, Dc: Dc }, par(s.B) + '² − 4(' + mn(s.A) + ')(' + mn(s.C) + ') = ' + s.B * s.B + (4 * s.A * s.C < 0 ? ' + ' + (-4 * s.A * s.C) : ' − ' + 4 * s.A * s.C) + ' = ' + mn(Dc) + '. ' + (Dc < 0 ? 'Negative: the answers will be imaginary.' : '') + ' Also −b = ' + mn(-s.B) + ' and 2a = ' + 2 * s.A + '.', 'formula'));
      M.push(no('Drop the ± and just use +', 'The ± gives the two answers. Without it you lose one of them.'));
    } else if (s.t === 'qf2') {
      if (s.Dc >= 0 && isSq(s.Dc)) { var rr = Math.sqrt(s.Dc);
        M.push(ok('Take the square root and write the two answers', { t: 'ans', txt: ansTxt([frac(-s.B + rr, 2 * s.A), frac(-s.B - rr, 2 * s.A)]) }, '√' + s.Dc + ' = ' + rr + '. Then (' + mn(-s.B) + ' + ' + rr + ') ÷ ' + 2 * s.A + ' = ' + frac(-s.B + rr, 2 * s.A) + ' and (' + mn(-s.B) + ' − ' + rr + ') ÷ ' + 2 * s.A + ' = ' + frac(-s.B - rr, 2 * s.A) + '.', 'fin')); }
      else { var q2 = sqParts(s.Dc);
        M.push(ok('Simplify the square root', { t: 'qf3', nB: -s.B, ra: q2[0], rb: q2[1], neg: s.Dc < 0, den: 2 * s.A }, s.Dc < 0 ? '√(' + mn(s.Dc) + ') = √' + (-s.Dc) + ' · √(−1). ' + (q2[0] > 1 ? (-s.Dc) + ' = ' + q2[0] * q2[0] + ' × ' + q2[1] + ', so it is ' : 'So it is ') + rootPart(q2[0], q2[1], true) + '.' : q2[0] > 1 ? s.Dc + ' = ' + q2[0] * q2[0] + ' × ' + q2[1] + ', and √' + q2[0] * q2[0] + ' = ' + q2[0] + '. So √' + s.Dc + ' = ' + rootPart(q2[0], q2[1], false) + '.' : '√' + s.Dc + ' has no perfect square factor, so it stays √' + s.Dc + '.', 'formula')); }
      M.push(no('Divide only the −b by 2a', 'The fraction bar is under the WHOLE top. Divide every term on top by ' + 2 * s.A + ', or leave it as one fraction.'));
    } else if (s.t === 'qf3') {
      var g3 = gcdN([s.nB, s.ra, s.den]);
      if (g3 > 1) { M.push(ok('Divide every term by ' + g3, { t: 'qf3', nB: s.nB / g3, ra: s.ra / g3, rb: s.rb, neg: s.neg, den: s.den / g3 }, mn(s.nB) + ', ' + s.ra + ', and ' + s.den + ' all share the factor ' + g3 + '. Divide every term on top and the bottom by ' + g3 + '.', 'red'));
        M.push(no('Divide only the first number on top by ' + s.den, 'Every term on top has to be divided, not just one. ' + g3 + ' goes into all of them.')); }
    }
    return M;
  }
  function QuadDone(s) {
    if (s.t === 'ans') return true;
    if (s.t === 'pm') return s.simp && (!s.h || s.mv) && !(s.R >= 0 && isSq(s.R));
    if (s.t === 'qf3') return gcdN([s.nB, s.ra, s.den]) === 1;
    return false;
  }
  function quadSkill(o) { return { id: o.id, name: o.name, u: 3, lesson: o.lesson, blurb: o.blurb, goal: 'Solve for x.', gen: o.gen, pref: o.pref, view: QuadView, moves: QuadMoves, done: QuadDone }; }
  function nz(a, b) { var v; do { v = rint(a, b); } while (v === 0); return v; }
  function genFactor1() { var r1 = nz(-7, 7), r2; do { r2 = nz(-7, 7); } while (r2 === r1 || r2 === -r1); var D = pick([0, 0, nz(-9, 9)]); return E(1, -(r1 + r2), r1 * r2 + D, D); }
  function genGcf() { var g = rint(2, 4), r1 = nz(-6, 6), r2; do { r2 = nz(-6, 6); } while (r2 === r1 || r2 === -r1); var D = pick([0, g * nz(-3, 3)]); return E(g, -g * (r1 + r2), g * r1 * r2 + D, D); }
  function genSplit() { for (;;) { var m = pick([2, 3, 5]), u = nz(-7, 7), v = nz(-6, 6); if (gcd(m, u) !== 1) continue; var B = m * v + u; if (!B) continue; var D = pick([0, 0, nz(-6, 6)]); return E(m, B, u * v + D, D); } }
  function genSqrt() {
    var r = rint(1, 6), kind = pick(['p', 'p', 'b', 'n']), R = kind === 'p' ? r * r : kind === 'b' ? r * r * pick([2, 3, 5]) : -r * r; if (kind === 'b' && r === 1) R = pick([8, 12, 18, 20, 27]);
    if (Math.random() < 0.55) { var a = pick([1, 2, 3]), h = nz(-6, 6), k = nz(-9, 9); return { t: 'vx', a: a, h: h, k: k, d: a * R + k }; }
    var A = pick([1, 2, 3]), C = nz(-12, 12); return E(A, 0, C, A * R + C);
  }
  function genFormula() { for (;;) { var A = pick([1, 1, 2, 3]), B = rint(-8, 8), C = nz(-6, 6), d = B * B - 4 * A * C; if (isSq(d) || gcdN([A, B, C]) !== 1 || !B) continue; return E(A, B, C, 0); } }

  var S = {};
  S.factor1 = quadSkill({ id: 'factor1', name: 'Solve by Factoring', lesson: '3.1', blurb: 'MUST = 0, then two numbers that multiply to c and add to b.', gen: genFactor1, pref: ['move', 'gcf', 'factor', 'zp', 'fin', 'sqrt', 'formula'] });
  S.gcf = quadSkill({ id: 'gcf', name: 'Factor Out the GCF, Then Solve', lesson: '3.2', blurb: 'Take out the greatest common factor first.', gen: genGcf, pref: ['move', 'gcf', 'factor', 'zp', 'fin', 'formula'] });
  S.split = quadSkill({ id: 'split', name: 'Split the Middle (a > 1)', lesson: '3.3', blurb: 'a·c, split the middle term, factor by grouping.', gen: genSplit, pref: ['move', 'gcf', 'factor', 'zp', 'fin', 'formula'] });
  S.sqrt = quadSkill({ id: 'sqrt', name: 'The Square Root Method', lesson: '3.4', blurb: 'Get the square alone, take the root with ±, simplify (even with i).', gen: genSqrt, pref: ['sqrt', 'move', 'gcf', 'simp', 'mvh', 'fin', 'factor', 'formula', 'expand'] });
  S.formula = quadSkill({ id: 'formula', name: 'The Quadratic Formula', lesson: '3.5', blurb: 'Substitute, simplify the discriminant, simplify the root, reduce.', gen: genFormula, pref: ['move', 'gcf', 'formula', 'red'] });
  S.best = quadSkill({ id: 'best', name: 'Choose the Best Method', lesson: '3.6', blurb: 'A mix: decide whether to factor, use square roots, or use the formula.', gen: function () { return pick([genFactor1, genGcf, genSplit, genSqrt, genFormula])(); }, pref: ['move', 'gcf', 'sqrt', 'factor', 'zp', 'simp', 'mvh', 'fin', 'formula', 'red'] });

  /* =====================================================================================================
     2.3 VERTEX FORM → STANDARD FORM: y = a(x − h)² + k
     ===================================================================================================== */
  S.tostd = { id: 'tostd', name: 'Vertex Form to Standard Form', u: 2, lesson: '2.3', blurb: 'Square the binomial, distribute, combine.', goal: 'Write in standard form, y = ax² + bx + c.',
    gen: function () { return { st: 0, a: pick([1, 2, 3, -1, -2]), h: nz(-6, 6), k: nz(-9, 9) }; },
    pref: ['foil', 'sq', 'dist', 'comb'],
    view: function (s) { var a = s.a, h = s.h, k = s.k;
      if (s.st === 0) return 'y = ' + coef(a, '(' + xh(h) + ')²') + plusK(k);
      if (s.st === 5) return 'y = ' + coef(a, '(' + xh(h) + ')(' + xh(h) + ')') + plusK(k);
      if (s.st === 1) return 'y = ' + coef(a, '(' + poly([1, -2 * h, h * h]) + ')') + plusK(k);
      if (s.st === 2) return 'y = ' + terms([[a, 'x²'], [-2 * a * h, 'x'], [a * h * h, '']]) + plusK(k);
      return 'y = ' + poly([a, -2 * a * h, a * h * h + k]); },
    moves: function (s) { var a = s.a, h = s.h, k = s.k, M = [];
      if (s.st === 0) {
        M.push(ok('Square the binomial: (' + xh(h) + ')² = ' + poly([1, -2 * h, h * h]), { st: 1, a: a, h: h, k: k }, 'Use the pattern (x − h)² = x² − 2hx + h²: the middle term is 2 × x × ' + mn(-h) + ' = ' + mn(-2 * h) + 'x, and the last term is ' + par(-h) + '² = ' + h * h + '.', 'sq'));
        M.push(ok('Write (' + xh(h) + ')² as (' + xh(h) + ')(' + xh(h) + ')', { st: 5, a: a, h: h, k: k }, 'A square means a binomial times itself. Writing it out twice gets it ready to FOIL.', 'foil'));
        M.push(no('Square each part: (' + xh(h) + ')² = x² + ' + h * h, 'Squaring a binomial has a MIDDLE term: (' + xh(h) + ')(' + xh(h) + ') = x² ' + (h > 0 ? '− ' : '+ ') + Math.abs(2 * h) + 'x + ' + h * h + '. Don’t forget it.'));
        if (a !== 1) M.push(no('Multiply ' + a + ' into (' + xh(h) + ') first, then square', 'Exponents come before multiplying (order of operations). Square the binomial first, then multiply by ' + a + '.'));
      } else if (s.st === 5) {
        M.push(ok('FOIL: multiply the two binomials', { st: 1, a: a, h: h, k: k }, 'First x·x = x², Outer + Inner ' + mn(-h) + 'x + ' + par(-h) + 'x = ' + mn(-2 * h) + 'x, Last ' + par(-h) + ' × ' + par(-h) + ' = ' + h * h + '.', 'sq'));
        M.push(no('Multiply just the firsts and the lasts', 'That skips the Outer and Inner terms, which make the middle term ' + mn(-2 * h) + 'x.'));
      } else if (s.st === 1) {
        if (a !== 1) M.push(ok('Distribute the ' + a + ' to every term in the parentheses', { st: 2, a: a, h: h, k: k }, a + ' × x² = ' + coef(a, 'x²') + ', ' + a + ' × ' + par(-2 * h) + 'x = ' + mn(-2 * a * h) + 'x, ' + a + ' × ' + h * h + ' = ' + mn(a * h * h) + '. The ' + mn(k) + ' is outside, so it is not multiplied.', 'dist'));
        else M.push(ok('Combine the numbers: ' + h * h + plusK(k), { st: 3, a: a, h: h, k: k }, h * h + plusK(k) + ' = ' + mn(h * h + k) + '. Now it is in standard form.', 'comb'));
        M.push(no('Add the ' + mn(k) + ' inside the parentheses', 'The ' + mn(k) + ' is outside the parentheses' + (a !== 1 ? ' and does not get multiplied by ' + a + '. Distribute first, then combine.' : '. You can add it to the number, but not to the x terms.')));
      } else if (s.st === 2) {
        M.push(ok('Combine the numbers: ' + mn(a * h * h) + plusK(k), { st: 3, a: a, h: h, k: k }, mn(a * h * h) + plusK(k) + ' = ' + mn(a * h * h + k) + '. Now it is in standard form.', 'comb'));
        M.push(no('Combine ' + mn(-2 * a * h) + 'x and ' + mn(a * h * h), 'Only like terms combine: an x term and a plain number are different kinds of terms.'));
      }
      return M; },
    done: function (s) { return s.st === 3; } };

  /* =====================================================================================================
     2.4 VERTEX FROM STANDARD FORM: y = ax² + bx + c
     ===================================================================================================== */
  S.vertex = { id: 'vertex', name: 'Find the Vertex from Standard Form', u: 2, lesson: '2.4', blurb: 'x = −b ÷ 2a, then plug in for y.', goal: 'Find the vertex.',
    gen: function () { var a = pick([1, 1, 2, -1, -2, 3]), h = nz(-5, 5), c = rint(-9, 9); return { st: 0, a: a, b: -2 * a * h, c: c }; },
    pref: ['name', 'x', 'y', 'fin'],
    view: function (s) { var h = -s.b / (2 * s.a), k = s.a * h * h + s.b * h + s.c, eq = 'y = ' + poly([s.a, s.b, s.c]);
      if (s.st === 0) return eq; if (s.st === 1) return eq + '<br>a = ' + mn(s.a) + ', b = ' + mn(s.b) + ', c = ' + mn(s.c);
      if (s.st === 2) return 'x = −b ÷ 2a = ' + mn(h); if (s.st === 3) return 'x = ' + mn(h) + ', y = ' + mn(k);
      return 'Vertex (' + mn(h) + ', ' + mn(k) + ') · axis of symmetry x = ' + mn(h); },
    moves: function (s) { var a = s.a, b = s.b, c = s.c, h = -b / (2 * a), k = a * h * h + b * h + c, M = [];
      if (s.st === 0) { M.push(ok('Name a, b, and c', { st: 1, a: a, b: b, c: c }, 'a goes with x², b with x, and c is the number alone. Keep the signs.', 'name'));
        M.push(ok('Go straight to x = −b ÷ 2a', { st: 2, a: a, b: b, c: c }, 'x = −(' + mn(b) + ') ÷ (2 × ' + par(a) + ') = ' + mn(-b) + ' ÷ ' + mn(2 * a) + ' = ' + mn(h) + '. This skips naming a, b, c.', 'x'));
        M.push(no('The vertex is (0, ' + mn(c) + ')', 'That point is the y-intercept (where x = 0), not the vertex, unless b = 0.')); }
      else if (s.st === 1) { M.push(ok('Find x with x = −b ÷ 2a', { st: 2, a: a, b: b, c: c }, 'x = −(' + mn(b) + ') ÷ (2 × ' + par(a) + ') = ' + mn(-b) + ' ÷ ' + mn(2 * a) + ' = ' + mn(h) + '.', 'x'));
        M.push(no('Use x = b ÷ 2a', 'Don’t lose the negative: the formula is x = −b ÷ 2a. Here that gives ' + mn(h) + ', not ' + mn(-h) + '.')); }
      else if (s.st === 2) { M.push(ok('Plug x = ' + mn(h) + ' into the equation to find y', { st: 3, a: a, b: b, c: c }, 'y = ' + mn(a) + '(' + mn(h) + ')² ' + (b * h < 0 ? '− ' + Math.abs(b) + '(' + mn(h) + ')' : '+ ' + Math.abs(b) + '(' + mn(h) + ')') + plusK(c) + ' = ' + mn(a * h * h) + ' ' + (b * h < 0 ? '− ' + (-b * h) : '+ ' + b * h) + plusK(c) + ' = ' + mn(k) + '.', 'y'));
        M.push(no('Use y = c = ' + mn(c), 'c is the y-intercept. The vertex’s y comes from plugging the vertex’s x into the equation.')); }
      else if (s.st === 3) M.push(ok('Write the vertex and the axis of symmetry', { st: 4, a: a, b: b, c: c }, 'The vertex is the point (x, y) = (' + mn(h) + ', ' + mn(k) + '). The axis of symmetry is the vertical line through it, x = ' + mn(h) + '. a = ' + mn(a) + ' is ' + (a > 0 ? 'positive, so the vertex is the minimum.' : 'negative, so the vertex is the maximum.'), 'fin'));
      return M; },
    done: function (s) { return s.st === 4; } };

  /* =====================================================================================================
     1.4 COMPOSITE FUNCTIONS: f(g(k)), inside first or build f(g(x)) first
     ===================================================================================================== */
  S.comp = { id: 'comp', name: 'Composite Functions', u: 1, lesson: '1.4', blurb: 'Inside first, or build f(g(x)) first: both work.', goal: '',
    gen: function () { return { st: 0, m: pick([2, 3, -2, 4]), b: nz(-6, 6), c: nz(-5, 5), k: nz(-3, 3) }; },
    pref: ['in', 'plug'],
    view: function (s) { var m = s.m, b = s.b, c = s.c, k = s.k, g = k * k + c, F = 'f(x) = ' + poly([m, b]) + ', g(x) = ' + poly([1, 0, c]) + '. Find f(g(' + mn(k) + ')).';
      if (s.st === 0) return F; if (s.st === 1) return 'g(' + mn(k) + ') = ' + mn(g) + ', so f(g(' + mn(k) + ')) = f(' + mn(g) + ')';
      if (s.st === 2) return 'f(g(x)) = ' + m + '(' + poly([1, 0, c]) + ')' + plusK(b); if (s.st === 3) return 'f(g(x)) = ' + poly([m, 0, m * c + b]);
      return 'f(g(' + mn(k) + ')) = ' + mn(m * g + b); },
    moves: function (s) { var m = s.m, b = s.b, c = s.c, k = s.k, g = k * k + c, M = [], o = function (st) { return { st: st, m: m, b: b, c: c, k: k }; };
      if (s.st === 0) { M.push(ok('Find g(' + mn(k) + ') first (inside first)', o(1), 'g(' + mn(k) + ') = (' + mn(k) + ')²' + plusK(c) + ' = ' + k * k + plusK(c) + ' = ' + mn(g) + '. The inside function always goes first.', 'in'));
        M.push(ok('Build f(g(x)) first: put g(x) in for x in f', o(2), 'Everywhere f has x, write (' + poly([1, 0, c]) + '). This works too, and gives a rule you could reuse.', 'build'));
        M.push(no('Find f(' + mn(k) + ') first', 'f(g(' + mn(k) + ')) works from the inside out: g gets ' + mn(k) + ' first, then f gets g’s answer.'));
        M.push(no('Multiply f(' + mn(k) + ') × g(' + mn(k) + ')', 'f(g(x)) is not multiplying. It means: put g’s output into f.')); }
      else if (s.st === 1) M.push(ok('Plug ' + mn(g) + ' into f', o(4), 'f(' + mn(g) + ') = ' + m + '(' + mn(g) + ')' + plusK(b) + ' = ' + mn(m * g) + plusK(b) + ' = ' + mn(m * g + b) + '.', 'plug'));
      else if (s.st === 2) { M.push(ok('Distribute and combine', o(3), m + ' × x² = ' + coef(m, 'x²') + ', ' + m + ' × ' + par(c) + ' = ' + mn(m * c) + ', then ' + mn(m * c) + plusK(b) + ' = ' + mn(m * c + b) + '.', 'build'));
        M.push(ok('Plug in x = ' + mn(k) + ' now', o(4), m + '((' + mn(k) + ')²' + plusK(c) + ')' + plusK(b) + ' = ' + m + '(' + mn(g) + ')' + plusK(b) + ' = ' + mn(m * g + b) + '.', 'plug')); }
      else if (s.st === 3) M.push(ok('Plug in x = ' + mn(k), o(4), mn(m) + '(' + mn(k) + ')²' + plusK(m * c + b) + ' = ' + mn(m * k * k) + plusK(m * c + b) + ' = ' + mn(m * g + b) + '.', 'plug'));
      return M; },
    done: function (s) { return s.st === 4; } };

  /* =====================================================================================================
     4.3 / 4.6 SYNTHETIC DIVISION: test zeros, divide, factor completely (any zero can go first)
     ===================================================================================================== */
  function synRow(cs, k) { var row = [cs[0]]; for (var i = 1; i < cs.length; i++) row.push(cs[i] + row[i - 1] * k); return row; }
  function evalP(cs, x) { return cs.reduce(function (a, c) { return a * x + c; }, 0); }
  function synTable(cs, k) { var row = synRow(cs, k);
    return '<table class="syn"><tr><td class="bx">' + mn(k) + '</td>' + cs.map(function (c) { return '<td>' + mn(c) + '</td>'; }).join('') + '</tr><tr><td></td><td></td>' + row.slice(0, -1).map(function (r) { return '<td>' + mn(r * k) + '</td>'; }).join('') + '</tr><tr class="bot"><td></td>' + row.map(function (r, i) { return '<td' + (i === row.length - 1 ? ' class="rem"' : '') + '>' + mn(r) + '</td>'; }).join('') + '</tr></table>'; }
  function facStr(fs) { var m = {}; fs.forEach(function (r) { m[r] = (m[r] || 0) + 1; }); return Object.keys(m).map(Number).sort(function (a, b) { return a - b; }).map(function (r) { return '(' + xh(r) + ')' + sup(m[r]); }).join(''); }
  S.synth = { id: 'synth', name: 'Synthetic Division: Factor Completely', u: 4, lesson: '4.3', blurb: 'Test possible zeros, divide, then factor what is left. Any zero can go first.', goal: 'Factor completely and find every zero.',
    gen: function () { var rs = shuffle([-4, -3, -2, -1, 1, 2, 3, 4]).slice(0, 3); if (Math.random() < 0.25) rs[2] = rs[1];
      var cs = [1]; rs.forEach(function (r) { var nx = cs.concat([0]); for (var i = cs.length; i > 0; i--) nx[i] -= r * cs[i - 1]; cs = nx; });
      return { cs: cs, fs: [], orig: cs, roots: rs.slice().sort(function (a, b) { return a - b; }), fin: false }; },
    pref: ['div', 'quad', 'fin'],
    view: function (s) { var left = s.cs.length > 1 ? (s.cs.length === 2 ? '(' + lin(s.cs[0], s.cs[1]) + ')' : '(' + poly(s.cs) + ')') : ''; if (s.cs.length === 2 && s.cs[0] === 1) { left = ''; }
      var fs = s.cs.length === 2 && s.cs[0] === 1 ? s.fs.concat([-s.cs[1]]) : s.fs;
      return (s.fs.length || left === '' ? 'f(x) = ' + facStr(fs) + left : 'f(x) = ' + poly(s.cs)) + (s.fin ? '<br>Zeros: ' + fs.filter(function (r, k) { return fs.indexOf(r) === k; }).sort(function (a, b) { return a - b; }).map(mn).join(', ') : ''); },
    moves: function (s) { var M = [], deg = s.cs.length - 1, self = this;
      if (deg >= 2) {
        var real = s.roots.filter(function (r, k) { return s.roots.indexOf(r) === k && evalP(s.cs, r) === 0; }), fake = shuffle([-4, -3, -2, -1, 1, 2, 3, 4].filter(function (r) { return evalP(s.cs, r) !== 0 && s.cs[s.cs.length - 1] % r === 0; })).slice(0, deg >= 3 ? 2 : 1);
        real.forEach(function (r) { var row = synRow(s.cs, r); M.push(ok('Divide by (' + xh(r) + '): test x = ' + mn(r), { cs: row.slice(0, -1), fs: s.fs.concat([r]), orig: s.orig, roots: s.roots, fin: false }, 'Put ' + mn(r) + ' in the box. Drop the first number like it’s hot, multiply, add, repeat:' + synTable(s.cs, r) + 'The remainder is 0, so (' + xh(r) + ') is a factor and x = ' + mn(r) + ' is a zero. The bottom row, ' + row.slice(0, -1).map(mn).join(', ') + ', is the quotient ' + poly(row.slice(0, -1)) + '.', 'div')); });
        fake.forEach(function (r) { var row = synRow(s.cs, r); M.push(no('Divide by (' + xh(r) + '): test x = ' + mn(r), 'Try it:' + synTable(s.cs, r) + 'The remainder is ' + mn(row[row.length - 1]) + ', not 0, so x = ' + mn(r) + ' is NOT a zero. Pick another number (a factor of the last term, ' + mn(s.cs[s.cs.length - 1]) + ').')); });
        if (deg === 2) { var f = intFactors(s.cs[0], s.cs[1], s.cs[2]);
          if (f) M.push(ok('Factor the quadratic ' + poly(s.cs), { cs: [1], fs: s.fs.concat([-f[1], -f[3]]), orig: s.orig, roots: s.roots, fin: false }, 'Two numbers that multiply to ' + mn(s.cs[2]) + ' and add to ' + mn(s.cs[1]) + ': ' + mn(f[1]) + ' and ' + mn(f[3]) + '. So ' + poly(s.cs) + ' = (' + lin(1, f[1]) + ')(' + lin(1, f[3]) + ').', 'quad')); }
        if (deg === 3) M.push(no('Factor the cubic like a quadratic', 'A cubic doesn’t factor with the “two numbers” trick. Find one zero with synthetic division first.'));
      } else if (!s.fin) M.push(ok('Write the factors and the zeros', { cs: [1], fs: s.cs.length === 2 ? s.fs.concat([-s.cs[1]]) : s.fs, orig: s.orig, roots: s.roots, fin: true }, 'Each factor (x − r) gives the zero x = r: set each factor = 0.' + (s.roots[1] === s.roots[2] || s.roots[0] === s.roots[1] ? ' A factor that shows up twice is a double zero (multiplicity 2): the graph bounces there.' : ''), 'fin'));
      return M; },
    done: function (s) { return s.fin; } };

  /* =====================================================================================================
     5.1 EXPONENT RULES: (c1 x^a y^b)^n · c2 x^d y^e ÷ (c3 x^f y^g) — power first or divide first
     ===================================================================================================== */
  function mono(c, x, y) { var v = (x ? 'x' + sup(x) : '') + (y ? 'y' + sup(y) : ''); return c === 1 && v ? v : c === -1 && v ? '−' + v : mn(c) + v; }
  S.expo = { id: 'expo', name: 'Simplify with Exponent Rules', u: 5, lesson: '5.1', blurb: 'Power, multiply, divide: more than one order works.', goal: 'Simplify.',
    gen: function () { var c3 = pick([2, 3, 4]); return { P: { c: pick([2, 3]), x: rint(2, 4), y: rint(1, 2), n: pick([2, 3]) }, Q: { c: c3 * rint(1, 3), x: rint(4, 7), y: rint(1, 3) }, R: { c: c3, x: rint(2, 3), y: 1 } }; },
    pref: ['pow', 'mul', 'div'],
    view: function (s) { var P = s.P, top = (P.n > 1 ? '(' + mono(P.c, P.x, P.y) + ')' + sup(P.n) : mono(P.c, P.x, P.y)) + (s.Q ? ' · ' + mono(s.Q.c, s.Q.x, s.Q.y) : '');
      return s.R ? fr(top, mono(s.R.c, s.R.x, s.R.y)) : top; },
    moves: function (s) { var P = s.P, Q = s.Q, R = s.R, M = [], cp = function (o) { return JSON.parse(JSON.stringify(o)); };
      if (P.n > 1) { var pc = Math.pow(P.c, P.n), n2 = cp(s); n2.P = { c: pc, x: P.x * P.n, y: P.y * P.n, n: 1 };
        M.push(ok('Apply the power ' + P.n + ' to every part of the parentheses', n2, 'Power of a product: each part gets the power. ' + P.c + sup(P.n) + ' = ' + pc + ', (x' + sup(P.x) + ')' + sup(P.n) + ' = x' + sup(P.x * P.n) + ' (multiply the exponents), (y' + sup(P.y) + ')' + sup(P.n) + ' = y' + sup(P.y * P.n) + '.', 'pow'));
        M.push(no('Raise only x and y to the power ' + P.n, 'The number inside the parentheses gets the power too: ' + P.c + sup(P.n) + ' = ' + pc + ', not ' + P.c + '.'));
        M.push(no('Add ' + P.n + ' to each exponent inside', 'A power of a power MULTIPLIES the exponents: (x' + sup(P.x) + ')' + sup(P.n) + ' = x' + sup(P.x * P.n) + ', not x' + sup(P.x + P.n) + '.')); }
      if (Q && R) { var n3 = cp(s); n3.Q = { c: Q.c / R.c, x: Q.x - R.x, y: Q.y - R.y }; n3.R = null;
        M.push(ok('Divide ' + mono(Q.c, Q.x, Q.y) + ' by the bottom first', n3, 'Divide the numbers (' + Q.c + ' ÷ ' + R.c + ' = ' + Q.c / R.c + ') and SUBTRACT the exponents (x: ' + Q.x + ' − ' + R.x + ' = ' + (Q.x - R.x) + ', y: ' + Q.y + ' − ' + R.y + ' = ' + (Q.y - R.y) + '). Multiplying and dividing can go in any order.', 'div')); }
      if (Q) { if (P.n === 1) { var n4 = cp(s); n4.P = { c: P.c * Q.c, x: P.x + Q.x, y: P.y + Q.y, n: 1 }; n4.Q = null;
          M.push(ok('Multiply the top: multiply the numbers, add the exponents', n4, P.c + ' × ' + Q.c + ' = ' + P.c * Q.c + '; x: ' + P.x + ' + ' + Q.x + ' = ' + (P.x + Q.x) + '; y: ' + P.y + ' + ' + Q.y + ' = ' + (P.y + Q.y) + '. Same base, multiplying: add the exponents.', 'mul'));
          M.push(no('Multiply the top and multiply the exponents', 'When you multiply powers of the same base, ADD the exponents: x' + sup(P.x) + ' · x' + sup(Q.x) + ' = x' + sup(P.x + Q.x) + '.')); }
        else M.push(no('Multiply the two parts on top now', 'Do the power first: exponents come before multiplying (order of operations).')); }
      if (!Q && R) { if (P.n === 1) { var n5 = cp(s); n5.P = { c: P.c / R.c, x: P.x - R.x, y: P.y - R.y, n: 1 }; n5.R = null;
          M.push(ok('Divide: divide the numbers, subtract the exponents', n5, P.c + ' ÷ ' + R.c + ' = ' + P.c / R.c + '; x: ' + P.x + ' − ' + R.x + ' = ' + (P.x - R.x) + '; y: ' + P.y + ' − ' + R.y + ' = ' + (P.y - R.y) + '.', 'div'));
          M.push(no('Divide the numbers and divide the exponents', 'Dividing powers of the same base SUBTRACTS the exponents: x' + sup(P.x) + ' ÷ x' + sup(R.x) + ' = x' + sup(P.x - R.x) + '.')); }
        else M.push(no('Divide by the bottom now', 'Do the power first: the parentheses part has to be raised to the ' + P.n + ' before it can be divided.')); }
      return M; },
    done: function (s) { return s.P.n === 1 && !s.Q && !s.R; } };

  /* =====================================================================================================
     5.3 SIMPLIFY A SQUARE ROOT: √(n x^p) — the biggest perfect square at once, or smaller ones a few at a time
     ===================================================================================================== */
  function sqDiv(n) { var out = []; for (var k = 2; k * k <= n; k++) if (n % (k * k) === 0) out.push(k); return out; }
  S.roots = { id: 'roots', name: 'Simplify Square Roots', u: 5, lesson: '5.3', blurb: 'Pull out perfect squares and pairs of x. Big squares or small ones: both work.', goal: 'Simplify.',
    gen: function () { var s = pick([4, 6, 2, 3, 5]), b = pick([2, 3, 5, 6, 7]), p = pick([3, 5, 7, 4, 2]); return { o: 1, n: s * s * b, ox: 0, ix: p }; },
    pref: ['big', 'x', 'small'],
    view: function (s) { var out = (s.o === 1 && (s.ox || s.n > 1 || s.ix) ? '' : String(s.o)) + xp('x', s.ox), inn = (s.n > 1 ? String(s.n) : '') + xp('x', s.ix);
      return inn ? out + '√(' + inn + ')' : (out || '1'); },
    moves: function (s) { var M = [], ks = sqDiv(s.n), cp = function (o) { return JSON.parse(JSON.stringify(o)); };
      ks.forEach(function (k, j) { if (j < ks.length - 2) return; var n2 = cp(s); n2.o = s.o * k; n2.n = s.n / (k * k);
        M.push(ok('Take out the perfect square ' + k * k, n2, s.n + ' = ' + k * k + ' × ' + s.n / (k * k) + ', and √' + k * k + ' = ' + k + '. The ' + k + ' comes out front' + (s.o > 1 ? ' and multiplies the ' + s.o + ' already there' : '') + '; ' + s.n / (k * k) + ' stays inside.' + (sqDiv(s.n / (k * k)).length ? ' There is still a perfect square inside, so keep going.' : ''), j === ks.length - 1 ? 'big' : 'small')); });
      if (s.ix >= 2) { var n3 = cp(s); n3.ox = s.ox + Math.floor(s.ix / 2); n3.ix = s.ix % 2;
        M.push(ok('Take out the pairs of x', n3, 'x' + sup(s.ix) + ' = ' + (s.ix % 2 ? 'x' + sup(s.ix - 1) + ' · x' : 'x' + sup(s.ix)) + '. Every pair of x’s comes out as one x: x' + sup(s.ix - s.ix % 2) + ' comes out as x' + sup(Math.floor(s.ix / 2)) + '.' + (s.ix % 2 ? ' One x has no partner, so it stays inside.' : ''), 'x'));
        if (s.ix % 2) M.push(no('Take out x' + sup(s.ix) + ' as x' + sup(s.ix / 2), 'You can only take out PAIRS. x' + sup(s.ix) + ' has ' + (s.ix - 1) / 2 + ' pairs and one extra x that stays inside.')); }
      if (s.n % 2 === 0 && s.n > 2) M.push(no('Take out a 2', '2 isn’t a perfect square. Only perfect squares come out: 4, 9, 16, 25, 36…'));
      if (s.n > 1 && !ks.length && s.ix < 2) M.push(no('Take out ' + s.n, s.n + ' has no perfect square factor, so it stays inside.'));
      return M; },
    done: function (s) { return !sqDiv(s.n).length && s.ix < 2; } };

  /* =====================================================================================================
     5.5 RADICAL EQUATIONS: isolate, square, solve, CHECK (some answers are fake)
     ===================================================================================================== */
  S.radeq = { id: 'radeq', name: 'Solve a Radical Equation', u: 5, lesson: '5.5', blurb: 'Get the root alone, square both sides, solve, and always check.', goal: 'Solve for x.',
    gen: function () {
      if (Math.random() < 0.45) { var a = rint(-5, 9), b = nz(-6, 6), v = rint(2, 6); return { k: 'A', st: 0, a: a, b: b, c: v + b }; }
      for (;;) { var c = nz(-3, 2), r1 = rint(Math.max(2 - c, -3), 6), r2 = 1 - 2 * c - r1, A = c * c - r1 * r2; if (r2 === r1 || r2 + c >= 0) continue; return { k: 'B', st: 0, a: A, c: c, r1: r1, r2: r2 }; } },
    pref: ['iso', 'sq', 'move', 'fac', 'zp', 'chk'],
    view: function (s) {
      if (s.k === 'A') { var v = s.c - s.b; return ['√(' + xh(-s.a) + ')' + plusK(s.b) + ' = ' + mn(s.c), '√(' + xh(-s.a) + ') = ' + mn(v), xh(-s.a) + ' = ' + v * v, 'x = ' + mn(v * v - s.a), 'x = ' + mn(v * v - s.a) + ' ✓ (check: √' + v * v + ' = ' + v + ')'][s.st]; }
      var c = s.c, A = s.a, B = 2 * c - 1, C0 = c * c - A;
      return ['√(' + xh(-A) + ') = ' + lin(1, c), xh(-A) + ' = ' + poly([1, 2 * c, c * c]), poly([1, B, C0]) + ' = 0', '(' + xh(s.r1) + ')(' + xh(s.r2) + ') = 0', 'x = ' + mn(s.r1) + ' or x = ' + mn(s.r2), 'x = ' + mn(s.r1) + ' ✓ &nbsp; (x = ' + mn(s.r2) + ' is extraneous ✗)'][s.st]; },
    moves: function (s) { var M = [], o = function (st) { var n = JSON.parse(JSON.stringify(s)); n.st = st; return n; };
      if (s.k === 'A') { var v = s.c - s.b, x = v * v - s.a;
        if (s.st === 0) { M.push(ok(s.b > 0 ? 'Subtract ' + s.b + ' from both sides' : 'Add ' + (-s.b) + ' to both sides', o(1), 'Get the square root alone before squaring.', 'iso'));
          M.push(no('Square both sides now', 'With the ' + mn(s.b) + ' still there, squaring gives (√(' + xh(-s.a) + ')' + plusK(s.b) + ')², which has a messy middle term. Get the root alone first.')); }
        else if (s.st === 1) { M.push(ok('Square both sides', o(2), 'Squaring undoes a square root: (√(' + xh(-s.a) + '))² = ' + xh(-s.a) + ', and ' + v + '² = ' + v * v + '.', 'sq'));
          M.push(no('Take the square root of both sides', 'To undo a square root, SQUARE. Taking another root goes the wrong way.')); }
        else if (s.st === 2) M.push(ok(s.a > 0 ? 'Subtract ' + s.a + ' from both sides' : 'Add ' + (-s.a) + ' to both sides', o(3), 'Get x alone: x = ' + v * v + ' ' + (s.a > 0 ? '− ' + s.a : '+ ' + (-s.a)) + ' = ' + mn(x) + '.', 'move'));
        else if (s.st === 3) { M.push(ok('Check it in the original equation', o(4), '√(' + mn(x) + plusK(s.a) + ')' + plusK(s.b) + ' = √' + v * v + plusK(s.b) + ' = ' + v + plusK(s.b) + ' = ' + mn(s.c) + ' ✓. It works.', 'chk'));
          M.push(no('Stop: that’s the answer', 'Always check a radical equation. Squaring both sides can create answers that don’t really work.')); }
      } else { var c = s.c, A = s.a, B = 2 * c - 1, C0 = c * c - A;
        if (s.st === 0) { M.push(ok('Square both sides', o(1), 'The root is already alone, so square both sides. The left side becomes ' + xh(-A) + '. The right side: (' + lin(1, c) + ')² = (' + lin(1, c) + ')(' + lin(1, c) + ') = ' + poly([1, 2 * c, c * c]) + '.', 'sq'));
          M.push(no('Square both sides: (' + lin(1, c) + ')² = x² + ' + c * c, 'Squaring a binomial has a middle term: (' + lin(1, c) + ')² = ' + poly([1, 2 * c, c * c]) + '.')); }
        else if (s.st === 1) { M.push(ok('Move everything to one side (MUST = 0)', o(2), 'Subtract ' + xh(-A) + ' from both sides so one side is 0: ' + poly([1, 2 * c, c * c]) + ' − x' + (A < 0 ? ' + ' + (-A) : ' − ' + A) + ' becomes ' + poly([1, B, C0]) + ' = 0.', 'move'));
          M.push(no('Factor the right side now', 'MUST = 0! Get everything on one side before factoring.')); }
        else if (s.st === 2) M.push(ok('Factor', o(3), 'Two numbers that multiply to ' + mn(C0) + ' and add to ' + mn(B) + ': ' + mn(-s.r1) + ' and ' + mn(-s.r2) + '.', 'fac'));
        else if (s.st === 3) M.push(ok('Set each factor equal to 0', o(4), 'Zero product rule: x = ' + mn(s.r1) + ' or x = ' + mn(s.r2) + '.', 'zp'));
        else if (s.st === 4) { M.push(ok('Check both answers in the original equation', o(5), 'x = ' + mn(s.r1) + ': √(' + mn(s.r1 + A) + ') = ' + (s.r1 + c) + ' and ' + mn(s.r1) + plusK(c) + ' = ' + (s.r1 + c) + ' ✓. x = ' + mn(s.r2) + ': √(' + mn(s.r2 + A) + ') = ' + Math.sqrt(s.r2 + A) + ', but ' + mn(s.r2) + plusK(c) + ' = ' + mn(s.r2 + c) + ' ✗. A square root can’t be negative, so x = ' + mn(s.r2) + ' is extraneous (a fake answer from squaring).', 'chk'));
          M.push(no('Stop: both are answers', 'Always check! Squaring both sides can create answers that don’t really work.')); }
      }
      return M; },
    done: function (s) { return s.k === 'A' ? s.st === 4 : s.st === 5; } };

  GEO.steps = S;
  GEO.stepsOrder = ['comp', 'tostd', 'vertex', 'factor1', 'gcf', 'split', 'sqrt', 'formula', 'best', 'synth', 'expo', 'roots', 'radeq'];
  GEO.stepsLesson = { '1.4': 'comp', '2.3': 'tostd', '2.4': 'vertex', '3.1': 'factor1', '3.2': 'gcf', '3.3': 'split', '3.4': 'sqrt', '3.5': 'formula', '3.6': 'best', '4.3': 'synth', '4.5': 'synth', '5.1': 'expo', '5.3': 'roots', '5.5': 'radeq' };

  /* =====================================================================================================
     ENGINE: Show Me path (class method), shortest path (breadth-first search), My Turn options
     ===================================================================================================== */
  function key(s) { return JSON.stringify(s); }
  function okMoves(sk, s) { return sk.moves(s).filter(function (m) { return m.ok; }); }
  function prefRank(sk, m) { var i = (sk.pref || []).indexOf(m.tag); return i < 0 ? 99 : i; }
  function showPath(sk, s0) { var path = [], s = s0;
    for (var n = 0; n < 25 && !sk.done(s); n++) { var ms = okMoves(sk, s); if (!ms.length) break; ms.sort(function (a, b) { return prefRank(sk, a) - prefRank(sk, b); }); path.push(ms[0]); s = ms[0].to; }
    return path; }
  function shortest(sk, s0) { var q = [[s0, []]], seen = {}; seen[key(s0)] = 1;
    while (q.length) { var cur = q.shift(); if (sk.done(cur[0])) return cur[1]; if (cur[1].length > 14) continue;
      okMoves(sk, cur[0]).forEach(function (m) { var k = key(m.to); if (!seen[k]) { seen[k] = 1; q.push([m.to, cur[1].concat([m])]); } }); }
    return null; }
  function options(sk, s) { var ms = sk.moves(s), good = ms.filter(function (m) { return m.ok; }), bad = shuffle(ms.filter(function (m) { return !m.ok; })).slice(0, Math.max(1, 4 - good.length)); return shuffle(good.concat(bad)); }
  GEO.stepsApi = { showPath: showPath, shortest: shortest, options: options };

  /* =====================================================================================================
     PAGE: GEO.stepsRender(el, id, mode) — the problem, Show Me (one step at a time), then My Turn
     ===================================================================================================== */
  var CSS = '.stp{display:grid;gap:12px}.stp .prob{font-size:clamp(22px,3vw,30px);font-weight:800;line-height:1.5}.stp .goal{color:var(--k-mute);font-weight:700;margin:0 0 4px}' +
    '.stp .stline{font-size:clamp(20px,2.6vw,26px);font-weight:700;line-height:1.6;overflow-x:auto}.stp .sfr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 4px}.stp .sfr>span:first-child{border-bottom:2px solid currentColor;padding:0 4px}.stp .sfr>span{padding:0 4px}' +
    '.stp sup{font-size:.68em}.stp .step{background:var(--k-surface);border:1px solid var(--k-line);border-left:6px solid var(--k-accent);border-radius:12px;padding:12px 16px;animation:stpin .35s ease both}.stp .step .n{font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--k-mute)}' +
    '.stp .step .do{font-weight:800;font-size:18px;margin:2px 0}.stp .step .why{color:var(--k-ink);opacity:.9;margin:4px 0 8px}.stp .step.start{border-left-color:var(--k-mute)}.stp .step.end{border-left-color:#3ecf8e;background:rgba(62,207,142,.08)}' +
    '.stp .alt{display:inline-block;font-size:13px;font-weight:800;color:#ffe49a;background:rgba(245,197,55,.13);border-radius:999px;padding:2px 10px;margin-left:6px}' +
    '.stp .opts{display:grid;gap:8px}.stp .opts button{text-align:left;min-height:48px;padding:10px 14px;border-radius:12px;border:2px solid var(--k-line);background:var(--k-surface2);color:var(--k-ink);font:inherit;font-size:17px;font-weight:700;cursor:pointer}.stp .opts button:hover{border-color:var(--k-accent)}.stp .opts button[disabled]{opacity:.45;cursor:default;text-decoration:line-through}' +
    '.stp .nope{border:2px solid #e0466e;background:rgba(242,102,139,.12);border-radius:12px;padding:10px 14px}.stp .tabs{display:flex;gap:8px;flex-wrap:wrap}.stp .tabs .on{background:var(--k-accent);border-color:var(--k-accent);color:var(--k-accent-ink)}' +
    '.stp .sum{display:flex;gap:12px;flex-wrap:wrap}.stp .sum div{flex:1;min-width:150px;background:var(--k-surface2);border-radius:12px;padding:10px;text-align:center}.stp .sum b{display:block;font-size:28px}' +
    '.stp table.syn{border-collapse:collapse;margin:8px 0;font-size:17px}.stp table.syn td{padding:2px 10px;text-align:right}.stp table.syn .bx{border-right:2px solid currentColor;border-bottom:2px solid currentColor}.stp table.syn tr.bot td{border-top:2px solid currentColor;font-weight:800}.stp table.syn tr.bot td:first-child{border-top:0}.stp table.syn .rem{color:#ffe49a}' +
    '.stp ol.path{margin:6px 0;padding-left:1.4em}.stp ol.path li{margin:2px 0}@keyframes stpin{from{opacity:0;transform:translateY(8px)}}@media (prefers-reduced-motion:reduce){.stp .step{animation:none}}';
  function css() { if (document.getElementById('stpcss')) return; var st = document.createElement('style'); st.id = 'stpcss'; st.textContent = CSS; document.head.appendChild(st); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function stepBox(n, m, line, cls, extra) { return '<div class="step' + (cls ? ' ' + cls : '') + '"><div class="n">Step ' + n + '</div><div class="do">' + m.label + (extra || '') + '</div><div class="why">' + m.why + '</div><div class="stline">' + line + '</div></div>'; }
  GEO.stepsRender = function (el, id, mode, onDone) {
    css(); var sk = S[id]; if (!sk) { el.innerHTML = ''; return; }
    var s0 = sk.gen(), path = null;
    function head(active) { return '<div class="tabs" role="group" aria-label="Mode"><button class="k-btn k-secondary' + (active === 'show' ? ' on' : '') + '" data-m="show" aria-pressed="' + (active === 'show') + '">Show Me</button><button class="k-btn k-secondary' + (active === 'play' ? ' on' : '') + '" data-m="play" aria-pressed="' + (active === 'play') + '">My Turn</button><button class="k-btn k-tertiary" data-new="1">New Problem</button></div>' +
      '<div class="card"><p class="goal">' + (sk.goal ? esc(sk.goal) : '') + '</p><div class="prob">' + sk.view(s0) + '</div></div>'; }
    function wire(active) { [].forEach.call(el.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { mode = b.getAttribute('data-m'); draw(); }; });
      el.querySelector('[data-new]').onclick = function () { s0 = sk.gen(); path = null; draw(); }; }
    function draw() { if (mode === 'play') play(); else show(); if (onDone) onDone(mode); }
    function show() {
      path = path || showPath(sk, s0); var shown = 0;
      function paint() {
        var h = '<div class="stp">' + head('show') + '<div id="stl">', s = s0;
        for (var i = 0; i < shown; i++) { var m = path[i]; s = m.to; h += stepBox(i + 1, m, sk.view(s), i === path.length - 1 ? 'end' : ''); }
        h += '</div>' + (shown < path.length ? '<div class="row"><button class="k-btn k-primary" id="stnext">Next Step</button><button class="k-btn k-secondary" id="stall">Show All Steps</button><span class="mute">' + shown + ' of ' + path.length + ' steps</span></div>'
          : '<div class="k-next"><p class="k-why">Done in ' + path.length + ' steps. Now you choose the steps: some problems can be solved in more than one order.</p><div class="row"><button class="k-btn k-primary" id="stgo">Try One: My Turn</button><button class="k-btn k-secondary" id="stagain">Show Me Another</button></div></div>') + '</div>';
        el.innerHTML = h; wire('show');
        var nx = el.querySelector('#stnext'); if (nx) { nx.onclick = function () { shown++; paint(); var last = el.querySelectorAll('.step'); if (last.length) last[last.length - 1].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); var b = el.querySelector('#stnext') || el.querySelector('#stgo'); if (b) b.focus(); }; }
        var al = el.querySelector('#stall'); if (al) al.onclick = function () { shown = path.length; paint(); };
        var go = el.querySelector('#stgo'); if (go) go.onclick = function () { mode = 'play'; s0 = sk.gen(); path = null; draw(); };
        var ag = el.querySelector('#stagain'); if (ag) ag.onclick = function () { s0 = sk.gen(); path = null; draw(); };
      }
      paint();
    }
    function play() {
      var hist = [s0], taken = [], wrong = 0, hints = 0, note = '', dis = {}, opts = null;
      function cur() { return hist[hist.length - 1]; }
      function paint() {
        var s = cur(), fin = sk.done(s), h = '<div class="stp">' + head('play'), si = s0;
        taken.forEach(function (t, i) { si = t.m.to; h += stepBox(i + 1, t.m, sk.view(si), fin && i === taken.length - 1 ? 'end' : '', (t.alt ? '<span class="alt">Another way that works</span>' : '') + (t.hint ? '<span class="alt">Shown as a hint</span>' : '')); });
        if (!fin) {
          if (!opts) opts = options(sk, s);
          h += '<div class="card"><div style="font-weight:700;color:var(--k-mute)">Now: <span style="color:var(--k-ink)">' + sk.view(s) + '</span></div><p style="font-weight:800;font-size:19px;margin:6px 0 10px">What should you do next?</p><div class="opts">' + opts.map(function (m, i) { return '<button data-o="' + i + '"' + (dis[i] ? ' disabled' : '') + '>' + m.label + '</button>'; }).join('') + '</div>' + note +
            '<div class="row" style="margin-top:10px"><button class="k-btn k-tertiary" id="sthint">Stuck? Show the next step</button>' + (taken.length ? '<button class="k-btn k-tertiary" id="stundo">↩ Undo last step</button>' : '') + '</div></div>';
        } else {
          var best = shortest(sk, s0) || [], mine = taken.length;
          h += '<div class="card"><h3>✅ Solved!</h3><div class="sum"><div><b>' + mine + '</b>your steps</div><div><b>' + best.length + '</b>shortest way</div><div><b>' + wrong + '</b>tries that didn’t work</div></div>' +
            (mine > best.length ? '<p>You found a way that works. A shorter path:</p><ol class="path">' + best.map(function (m) { return '<li>' + m.label + '</li>'; }).join('') + '</ol>' : '<p>' + (mine === best.length ? 'That is the shortest way. ' : '') + (hints ? '' : 'Nicely done.') + '</p>') +
            '<div class="row"><button class="k-btn k-primary" id="stmore">Next Problem</button><button class="k-btn k-secondary" id="stshow">Show Me One</button><button class="k-btn k-tertiary" id="stredo">↩ Solve this one a different way</button></div></div>';
        }
        el.innerHTML = h + '</div>'; wire('play');
        [].forEach.call(el.querySelectorAll('[data-o]'), function (b) { b.onclick = function () { var i = +b.getAttribute('data-o'), m = opts[i];
          if (!m.ok) { wrong++; dis[i] = 1; note = '<div class="nope" role="status"><b>Not this step.</b> ' + m.why + '</div>'; paint(); return; }
          var sp = showPath(sk, s); take(m, sp.length && sp[0].label !== m.label); }; });
        var hb = el.querySelector('#sthint'); if (hb) hb.onclick = function () { var sp = showPath(sk, cur()); if (sp.length) { hints++; take(sp[0], false, true); } };
        var ub = el.querySelector('#stundo'); if (ub) ub.onclick = function () { hist.pop(); taken.pop(); reset(); paint(); };
        var mb = el.querySelector('#stmore'); if (mb) mb.onclick = function () { s0 = sk.gen(); play(); };
        var sb = el.querySelector('#stshow'); if (sb) sb.onclick = function () { mode = 'show'; s0 = sk.gen(); path = null; draw(); };
        var rb = el.querySelector('#stredo'); if (rb) rb.onclick = function () { hist = [s0]; taken = []; wrong = 0; hints = 0; reset(); paint(); };
        var steps = el.querySelectorAll('.step'); if (steps.length && taken.length) steps[steps.length - 1].scrollIntoView({ block: 'nearest' });
      }
      function reset() { note = ''; dis = {}; opts = null; }
      function take(m, alt, hint) { hist.push(m.to); taken.push({ m: m, alt: alt, hint: hint }); reset(); paint(); var f = el.querySelector('.opts button:not([disabled])') || el.querySelector('#stmore'); if (f) f.focus({ preventScroll: true }); }
      paint();
    }
    draw();
  };
})();
