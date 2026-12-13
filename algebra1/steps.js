/* asl.cool/algebra1 — Step-by-Step solving (2026-12-12; engine copied from /algebra2, Colleen: "show step by step solving that first shows
   what to do, then make it like a choose your own adventure where students answer what they want to do next").
   Each skill is a small state machine: a state is one line of math; moves(state) lists what a student could do next. A move is either
   ok (it leads to a new state; several can be ok, so any sensible order works) or a common mistake (it explains why it doesn't work and
   the student picks again). Every number is computed, so every step and answer is right for the numbers shown.
   Show Me follows skill.pref; My Turn lets the student choose; the summary compares their path with the shortest one.
   One shared machine (LS) solves linear equations and inequalities; substitution, elimination, and absolute value reuse it.
   GEO.steps = { id: skill }, GEO.stepsOrder, GEO.stepsLesson = { lessonId: skillId }, GEO.stepsRender(el, id). Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};

  /* ---------- math and display helpers ---------- */
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nz(a, b) { var v; do { v = rint(a, b); } while (v === 0); return v; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function gcdN(arr) { return arr.reduce(function (g, x) { return gcd(g, x); }, 0); }
  function mn(n) { return n < 0 ? '−' + (-n) : String(n); }
  function sup(n) { return n === 1 ? '' : '<sup>' + n + '</sup>'; }
  function coef(a, s) { return a === 1 ? s : a === -1 ? '−' + s : mn(a) + s; }
  function xh(h) { return h === 0 ? 'x' : h > 0 ? 'x − ' + h : 'x + ' + (-h); }
  function plusK(k) { return k === 0 ? '' : k > 0 ? ' + ' + k : ' − ' + (-k); }
  function par(n) { return n < 0 ? '(' + mn(n) + ')' : String(n); }
  function px(c, v) { return c < 0 ? '(' + coef(c, v) + ')' : coef(c, v); }      // a term to subtract or add: (−3x), x, 4x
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
  function rootPart(ra, rb) { var c = ra === 1 && rb !== 1 ? '' : String(ra); return rb === 1 ? c : c + '√' + rb; }
  function simpRoot(R) { var p = sqParts(R); return rootPart(p[0], p[1]); }
  function needSimp(R) { return sqParts(R)[0] > 1; }
  function frac(p, q) { if (q < 0) { p = -p; q = -q; } var g = gcd(p, q) || 1; p /= g; q /= g; return q === 1 ? mn(p) : mn(p) + '/' + q; }
  function fr(top, bot) { return '<span class="sfr"><span>' + top + '</span><span>' + bot + '</span></span>'; }
  function ok(label, to, why, tag, op, arrows) { return { label: label, ok: true, to: to, why: why, tag: tag || '', op: op, arrows: arrows }; }
  function no(label, why) { return { label: label, ok: false, why: why }; }
  function addOp(n) { return n < 0 ? '+' + (-n) : '−' + n; }      // undo +n: write −n under both sides
  function both(t) { return [t, t]; }
  function df(a, inner) { return '<span class="df">' + a + '</span>(' + inner + ')'; }
  function dts(list) { var out = ''; list.forEach(function (t) { var c = t[0], v = t[1] || ''; if (!c) return; var mag = Math.abs(c), body = v ? (mag === 1 ? '' : mag) + v : String(mag); out += (out ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '−' : '')) + '<span class="dt">' + body + '</span>'; }); return out; }
  function sub(v, n) { return v + '<sub>' + n + '</sub>'; }
  function rat(p, q) { if (q < 0) { p = -p; q = -q; } var g = gcd(p, q) || 1; return [p / g, q / g]; }
  function ratTerm(p, q, v, first) {      // a fraction coefficient as a term: "−<sup>2</sup>/3 x" style with a stacked fraction
    var r = rat(p, q); if (!r[0]) return ''; var neg = r[0] < 0, a = Math.abs(r[0]), body;
    body = r[1] === 1 ? (a === 1 && v ? v : a + v) : fr(String(a), String(r[1])) + v;
    return first ? (neg ? '−' : '') + body : (neg ? ' − ' : ' + ') + body;
  }
  function wrap(ms, f) { return ms.map(function (m) { if (!m.ok) return m; var c = {}; for (var k in m) c[k] = m[k]; c.to = f(m.to); return c; }); }
  function sysTable(rows, notes) {      // two equations stacked with their equals signs lined up
    var td = 'padding:2px 6px;white-space:nowrap';
    return '<table style="border-collapse:collapse;margin:0 auto">' + rows.map(function (r, i) {
      return '<tr><td style="' + td + ';text-align:right">' + r[0] + '</td><td style="' + td + '">=</td><td style="' + td + ';text-align:left">' + r[1] + '</td>' +
        '<td style="' + td + ';color:#ff8fb1;font-size:.8em">' + ((notes && notes[i]) || '') + '</td></tr>'; }).join('') + '</table>';
  }

  /* =====================================================================================================
     LS: LINEAR EQUATIONS AND INEQUALITIES (1.3, 1.4, 1.5, 2.2, 2.3, and inside 2.5, 5.2, 5.3)
     A state is { L: [terms], R: [terms], rel: '=' | '<' | '>' | '≤' | '≥', v: 'x' }.
     A term is { k: 'x', c, q } (c·x/q), { k: 'n', c } (a number), or { k: 'g', m, a, b } (m(ax + b)).
     ===================================================================================================== */
  var REL = { '=': '=', '<': '&lt;', '>': '&gt;', '≤': '≤', '≥': '≥' };
  var FLIP = { '=': '=', '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  var RELW = { '<': 'less than', '>': 'greater than', '≤': 'less than or equal to', '≥': 'greater than or equal to' };
  function Xt(c, q) { return { k: 'x', c: c, q: q || 1 }; }
  function Nt(c) { return { k: 'n', c: c }; }
  function Gt(m, a, b) { return { k: 'g', m: m, a: a, b: b }; }
  function LS(L, R, rel, v) { return { L: L, R: R, rel: rel || '=', v: v || 'x' }; }
  function info(side) { var o = { g: 0, nx: 0, nn: 0, x: 0, q: 1, n: 0 };
    side.forEach(function (t) { if (t.k === 'g') o.g++; else if (t.k === 'x') { o.nx++; o.x += t.c; o.q = t.q; } else { o.nn++; o.n += t.c; } }); return o; }
  function mkSide(x, n, q) { var o = []; if (x) o.push(Xt(x, q)); if (n) o.push(Nt(n)); return o; }
  function isComb(i) { return !i.g && i.nx <= 1 && i.nn <= 1; }
  function xTxt(c, q, v) { var a = Math.abs(c); return q > 1 ? fr(a === 1 ? v : a + v, String(q)) : (a === 1 ? v : a + v); }
  function sideStr(list, v) {
    if (!list.length) return '0';
    var out = '';
    list.forEach(function (t, i) {
      var neg = t.k === 'g' ? t.m < 0 : t.c < 0, body;
      if (t.k === 'g') {
        var inner = dts([[t.a, v], [t.b, '']]);
        if (Math.abs(t.m) === 1) { out += neg ? (i ? ' ' : '') + '<span class="df">−</span>' + (i ? ' ' : '') + '(' + inner + ')' : (i ? ' + ' : '') + '(' + inner.replace(/ class="dt"/g, '') + ')'; return; }
        body = df((i === 0 && neg ? '−' : '') + Math.abs(t.m), inner);
        out += i ? (neg ? ' − ' : ' + ') + body : body;
        return;
      }
      body = t.k === 'x' ? xTxt(t.c, t.q, v) : String(Math.abs(t.c));
      out += i ? (neg ? ' − ' : ' + ') + body : (neg ? '−' : '') + body;
    });
    return out;
  }
  function lsText(s) { return sideStr(s.L, s.v) + ' ' + REL[s.rel] + ' ' + sideStr(s.R, s.v); }
  function lsDone(s) {
    var L = info(s.L), R = info(s.R); if (!isComb(L) || !isComb(R)) return false;
    function one(A, B) { return A.nx === 1 && A.x === 1 && A.q === 1 && A.nn === 0 && B.nx === 0; }
    return one(L, R) || (s.rel === '=' && one(R, L));
  }
  function lsVal(s) { var L = info(s.L), R = info(s.R); return L.nx ? R.n : L.n; }
  function lsAns(s) { return s.v + ' ' + REL[s.rel] + ' ' + mn(lsVal(s)); }
  function lsView(s) { var l = sideStr(s.L, s.v), r = sideStr(s.R, s.v); if (s.rel === '=') return { l: l, r: r }; if (lsDone(s)) return lsAns(s); return { l: l + ' ' + REL[s.rel], r: r }; }
  function opX(c, v) { return c < 0 ? '+' + coef(-c, v) : '−' + coef(c, v); }
  function divOp(a) { return '÷ ' + par(a); }
  function flipNote(a, rel) { return rel !== '=' && a < 0 ? ' Dividing by a NEGATIVE number flips the sign: ' + REL[rel] + ' becomes ' + REL[FLIP[rel]] + '.' : ''; }
  function distSide(side) { var o = []; side.forEach(function (t) { if (t.k === 'g') { o.push(Xt(t.m * t.a)); if (t.b) o.push(Nt(t.m * t.b)); } else o.push(t); }); return o; }
  function lsMoves(s) {
    var M = [], L = info(s.L), R = info(s.R), v = s.v, rel = s.rel, ineq = rel !== '=';
    function S2(l, r, rl) { return LS(l, r, rl || rel, v); }
    /* 1. distribute */
    if (L.g || R.g) {
      var gs = s.L.concat(s.R).filter(function (t) { return t.k === 'g'; });
      var why = gs.map(function (g) { return mn(g.m) + ' × ' + coef(g.a, v) + ' = ' + coef(g.m * g.a, v) + (g.b ? ' and ' + mn(g.m) + ' × ' + par(g.b) + ' = ' + mn(g.m * g.b) : ''); }).join('; ');
      M.push(ok(gs.length > 1 ? 'Distribute (both sets of parentheses)' : Math.abs(gs[0].m) === 1 ? (gs[0].m < 0 ? 'Distribute the minus sign' : 'Remove the parentheses') : 'Distribute the ' + mn(gs[0].m),
        S2(distSide(s.L), distSide(s.R)), 'Distributive property: multiply the number outside by EVERY term inside. ' + why + '.', 'dist', null, true));
      var g0 = gs[0];
      if (g0.b) M.push(no('Multiply ' + mn(g0.m) + ' by ' + coef(g0.a, v) + ' only', 'The ' + mn(g0.m) + ' multiplies everything in the parentheses. The ' + mn(g0.b) + ' gets multiplied too: ' + mn(g0.m) + ' × ' + par(g0.b) + ' = ' + mn(g0.m * g0.b) + '.'));
      if (g0.b && g0.m < 0) M.push(no('Distribute, but keep the sign of the ' + mn(g0.b), 'A negative times ' + (g0.b < 0 ? 'a negative is a POSITIVE: ' : 'a positive is a NEGATIVE: ') + mn(g0.m) + ' × ' + par(g0.b) + ' = ' + mn(g0.m * g0.b) + '.'));
      [['L', 'R'], ['R', 'L']].forEach(function (pr) {      // a group alone = a number: dividing first is a shortcut that also works
        var A = s[pr[0]], B = info(s[pr[1]]);
        if (A.length === 1 && A[0].k === 'g' && Math.abs(A[0].m) > 1 && !B.g && !B.nx && B.nn <= 1 && B.n % A[0].m === 0) {
          var g = A[0], nA = mkSide(g.a, g.b), nB = mkSide(0, B.n / g.m), rl = g.m < 0 ? FLIP[rel] : rel;
          M.push(ok('Divide both sides by ' + mn(g.m) + ' first', pr[0] === 'L' ? S2(nA, nB, rl) : S2(nB, nA, rl), 'This works too: the whole parentheses is multiplied by ' + mn(g.m) + ', so dividing both sides by ' + mn(g.m) + ' undoes it. ' + mn(B.n) + ' ÷ ' + par(g.m) + ' = ' + mn(B.n / g.m) + '.' + flipNote(g.m, rel), 'divg', both(divOp(g.m))));
        }
      });
      return M;
    }
    /* 2. combine like terms */
    if (!isComb(L) || !isComb(R)) {
      [['L', L, 'left'], ['R', R, 'right']].forEach(function (pr) {
        var side = s[pr[0]], I = pr[1]; if (isComb(I)) return;
        var xs = side.filter(function (t) { return t.k === 'x'; }), ns = side.filter(function (t) { return t.k === 'n'; });
        var w = [];
        if (xs.length > 1) w.push(xs.map(function (t) { return coef(t.c, v); }).join(' + ').replace(/\+ −/g, '− ') + ' = ' + coef(I.x, v));
        if (ns.length > 1) w.push(ns.map(function (t) { return mn(t.c); }).join(' + ').replace(/\+ −/g, '− ') + ' = ' + mn(I.n));
        var nside = mkSide(I.x, I.n);
        M.push(ok('Combine like terms on the ' + pr[2] + ' side', pr[0] === 'L' ? S2(nside, s.R) : S2(s.L, nside), 'Like terms are the same kind: ' + v + ' terms with ' + v + ' terms, numbers with numbers. ' + w.join('. ') + '.' + (I.nx > 1 && !I.x ? ' The x terms cancel out.' : ''), 'comb'));
        if (xs.length && ns.length) M.push(no('Add ' + coef(xs[0].c, v) + ' and ' + mn(ns[0].c) + ' to get ' + coef(xs[0].c + ns[0].c, v), 'Only LIKE terms combine. ' + coef(xs[0].c, v) + ' is an ' + v + ' term and ' + mn(ns[0].c) + ' is a plain number, so they stay separate.'));
      });
      return M;
    }
    /* 3. everything is combined: move x terms, move numbers, divide */
    if (L.x && R.x) {
      var smallR = R.x < L.x;
      M.push(ok((R.x > 0 ? 'Subtract ' + coef(R.x, v) + ' from' : 'Add ' + coef(-R.x, v) + ' to') + ' both sides', S2(mkSide(L.x - R.x, L.n), mkSide(0, R.n)),
        'Get the ' + v + ' terms on one side. ' + coef(R.x, v) + ' − ' + px(R.x, v) + ' = 0 on the right, and ' + coef(L.x, v) + ' − ' + px(R.x, v) + ' = ' + coef(L.x - R.x, v) + ' on the left.' + (smallR ? ' Moving the smaller ' + v + ' term keeps the x positive.' : ''), smallR ? 'xs' : 'xb', both(opX(R.x, v))));
      M.push(ok((L.x > 0 ? 'Subtract ' + coef(L.x, v) + ' from' : 'Add ' + coef(-L.x, v) + ' to') + ' both sides', S2(mkSide(0, L.n), mkSide(R.x - L.x, R.n)),
        'Get the ' + v + ' terms on one side. The ' + coef(L.x, v) + ' on the left cancels, and ' + coef(R.x, v) + ' − ' + px(L.x, v) + ' = ' + coef(R.x - L.x, v) + ' on the right.' + (!smallR ? ' Moving the smaller ' + v + ' term keeps the x positive.' : ''), smallR ? 'xb' : 'xs', both(opX(L.x, v))));
      if (L.n && R.n) {
        M.push(ok((L.n > 0 ? 'Subtract ' + L.n + ' from' : 'Add ' + (-L.n) + ' to') + ' both sides', S2(mkSide(L.x, 0), mkSide(R.x, R.n - L.n)), 'Moving the numbers first works too. ' + mn(R.n) + ' ' + addOp(L.n).replace('+', '+ ').replace('−', '− ') + ' = ' + mn(R.n - L.n) + '.', 'n2', both(addOp(L.n))));
        M.push(ok((R.n > 0 ? 'Subtract ' + R.n + ' from' : 'Add ' + (-R.n) + ' to') + ' both sides', S2(mkSide(L.x, L.n - R.n), mkSide(R.x, 0)), 'Moving the numbers first works too. ' + mn(L.n) + ' ' + addOp(R.n).replace('+', '+ ').replace('−', '− ') + ' = ' + mn(L.n - R.n) + '.', 'n2', both(addOp(R.n))));
      }
      M.push(no((R.x > 0 ? 'Add ' + coef(R.x, v) + ' to' : 'Subtract ' + coef(-R.x, v) + ' from') + ' both sides', 'That doubles the ' + v + ' term on the right instead of clearing it. Do the OPPOSITE of ' + coef(R.x, v) + '.'));
      M.push(no((R.x > 0 ? 'Subtract ' + coef(R.x, v) + ' from' : 'Add ' + coef(-R.x, v) + ' to') + ' the right side only', 'An equation is a balance. Whatever you do to one side, do to the other side too.'));
      return M;
    }
    var onL = !!L.x, X = onL ? L : R, O = onL ? R : L, a = X.x, q = X.q, n = X.n, o = O.n;
    function put(xs, os, rl) { return onL ? S2(xs, os, rl) : S2(os, xs, rl); }
    if (n) {
      M.push(ok((n > 0 ? 'Subtract ' + n + ' from' : 'Add ' + (-n) + ' to') + ' both sides', put(mkSide(a, 0, q), mkSide(0, o - n)), 'Undo the ' + (n > 0 ? '+ ' + n : '− ' + (-n)) + ' by doing the opposite, so the ' + v + ' term is alone. ' + mn(o) + ' ' + (n > 0 ? '− ' + n : '+ ' + (-n)) + ' = ' + mn(o - n) + '.', 'n', both(addOp(n))));
      M.push(no((n > 0 ? 'Add ' + n + ' to' : 'Subtract ' + (-n) + ' from') + ' both sides', 'That makes the ' + mn(n) + ' bigger, not gone. To undo ' + (n > 0 ? '+ ' + n + ', subtract ' + n : '− ' + (-n) + ', add ' + (-n)) + '.'));
      if (q === 1 && Math.abs(a) > 1) {
        if (n % a === 0 && o % a === 0) M.push(ok('Divide every term by ' + mn(a) + ' first', put(mkSide(1, n / a), mkSide(0, o / a), a < 0 ? FLIP[rel] : rel), 'This works here because every number divides evenly by ' + mn(a) + ': ' + mn(n) + ' ÷ ' + par(a) + ' = ' + mn(n / a) + ' and ' + mn(o) + ' ÷ ' + par(a) + ' = ' + mn(o / a) + '.' + flipNote(a, rel), 'divf', both(divOp(a))));
        else M.push(no('Divide both sides by ' + mn(a) + ' first', 'Undo adding and subtracting first (order of operations in reverse). Dividing now turns the numbers into fractions, and you would have to divide EVERY term.'));
      }
      if (q > 1) {
        M.push(ok('Multiply every term by ' + q, put(mkSide(a, n * q), mkSide(0, o * q)), 'This works too: multiplying every term by ' + q + ' clears the fraction. ' + mn(n) + ' × ' + q + ' = ' + mn(n * q) + ' and ' + mn(o) + ' × ' + q + ' = ' + mn(o * q) + '.', 'mulf', both('× ' + q)));
        M.push(no('Multiply only the ' + (a < 0 ? '−' : '') + 'x/' + q + ' by ' + q, 'If you multiply, EVERY term on both sides gets multiplied, or the two sides stop being ' + (ineq ? 'in balance' : 'equal') + '.'));
      }
      return M;
    }
    if (q > 1) {
      M.push(ok('Multiply both sides by ' + q, put(mkSide(a, 0), mkSide(0, o * q)), 'x is divided by ' + q + '. Undo dividing by multiplying: ' + mn(o) + ' × ' + q + ' = ' + mn(o * q) + '.', 'mul', both('× ' + q)));
      if (a < 0) M.push(ok('Multiply both sides by −' + q, put(mkSide(1, 0), mkSide(0, -o * q), FLIP[rel]), 'Multiplying by −' + q + ' undoes the fraction AND the minus sign at once: ' + mn(o) + ' × (−' + q + ') = ' + mn(-o * q) + '.' + (ineq ? ' Multiplying by a NEGATIVE flips the sign: ' + REL[rel] + ' becomes ' + REL[FLIP[rel]] + '.' : ''), 'muln', both('× (−' + q + ')')));
      M.push(no('Divide both sides by ' + q, 'x is already divided by ' + q + '. To undo dividing, MULTIPLY by ' + q + '.'));
      if (a < 0 && ineq) M.push(no('Multiply both sides by −' + q + ' and keep the sign', 'When you multiply both sides by a NEGATIVE number, flip the inequality sign. Test a number to see why.'));
      return M;
    }
    if (a !== 1) {
      M.push(ok('Divide both sides by ' + mn(a), put(mkSide(1, 0), mkSide(0, o / a), a < 0 ? FLIP[rel] : rel), coef(a, v) + ' means ' + mn(a) + ' times ' + v + '. Undo multiplying by dividing: ' + mn(o) + ' ÷ ' + par(a) + ' = ' + mn(o / a) + '.' + flipNote(a, rel), 'div', both(divOp(a))));
      M.push(no((a > 0 ? 'Subtract ' + a + ' from' : 'Add ' + (-a) + ' to') + ' both sides', 'The ' + mn(a) + ' is multiplied by ' + v + ', not added. Undo multiplying by DIVIDING.'));
      if (ineq && a < 0) M.push(no('Divide both sides by ' + mn(a) + ' and keep the sign', 'When you multiply or divide both sides by a NEGATIVE number, flip the inequality sign. ' + REL[rel] + ' has to become ' + REL[FLIP[rel]] + '.'));
      if (ineq && a > 0) M.push(no('Divide both sides by ' + a + ' and flip the sign', 'Only flip when you multiply or divide by a NEGATIVE number. ' + a + ' is positive, so the sign stays ' + REL[rel] + '.'));
      return M;
    }
    if (!onL) {      // x alone on the right of an inequality: turn it around
      M.push(ok('Rewrite it with ' + v + ' on the left', LS([Xt(1)], mkSide(0, o), FLIP[rel], v), mn(o) + ' ' + REL[rel] + ' ' + v + ' says the same thing as ' + v + ' ' + REL[FLIP[rel]] + ' ' + mn(o) + '. When you swap the sides, the sign turns around too (the point still faces the smaller side).', 'swap'));
      M.push(no('Rewrite it as ' + v + ' ' + REL[rel] + ' ' + mn(o), 'Swapping the sides also turns the sign around: the open side faces the bigger number. ' + mn(o) + ' ' + REL[rel] + ' ' + v + ' means ' + v + ' ' + REL[FLIP[rel]] + ' ' + mn(o) + '.'));
    }
    return M;
  }
  var LSPREF = ['dist', 'comb', 'xs', 'n', 'muln', 'mul', 'div', 'swap', 'xb', 'n2', 'divg', 'divf', 'mulf'];
  var INEQCSS = '<style>.stp .work>.E:not(.o){color:transparent}</style>';
  function lsSkill(o) {
    return { id: o.id, name: o.name, u: o.u, lesson: o.lesson, blurb: o.blurb, goal: o.goal || 'Solve for x.', gen: o.gen, pref: LSPREF,
      card: function (s0) { return (s0.rel !== '=' ? INEQCSS : '') + '<div class="prob">' + lsText(s0) + '</div>'; },
      view: lsView, moves: lsMoves, done: lsDone, answer: function (s) { return lsAns(s); } };
  }
  /* generators: always a whole-number answer x0 */
  function evalSide(side, x) { return side.reduce(function (t, u) { return t + (u.k === 'g' ? u.m * (u.a * x + u.b) : u.k === 'x' ? u.c * x / u.q : u.c); }, 0); }
  function genTwo(rel) {
    var x0 = rint(-9, 9), k = Math.random(), L, R;
    if (k < 0.18) { var q = rint(2, 5), c = pick([1, 1, -1]); x0 = q * rint(-4, 4); var b = nz(-9, 9); L = pick([[Xt(c, q), Nt(b)], [Nt(b), Xt(c, q)]]); R = [Nt(c * x0 / q + b)]; }
    else if (k < 0.28 && !rel) { var a1 = pick([2, 3, 4, 5, 6, -2, -3, -4]); L = [Xt(a1)]; R = [Nt(a1 * x0)]; }
    else if (k < 0.36 && !rel) { var b1 = nz(-12, 12); L = [Xt(1), Nt(b1)]; R = [Nt(x0 + b1)]; }
    else { var a = pick([2, 3, 4, 5, 6, 7, 8, 9, -2, -3, -4, -5, -6]), b2 = nz(-12, 12); if (rel && Math.random() < 0.55) a = -Math.abs(a); L = pick([[Xt(a), Nt(b2)], [Xt(a), Nt(b2)], [Nt(b2), Xt(a)]]); R = [Nt(a * x0 + b2)]; }
    if (Math.random() < 0.2) { var t = L; L = R; R = t; }
    return LS(L, R, rel || '=');
  }
  function genMulti(rel) {
    var x0 = rint(-6, 8), k = Math.random(), m = pick([2, 3, 4, 5, 6, -2, -3, -4]), b = nz(-6, 6), L, c, d;
    if (k < 0.35) { var a = pick([1, 1, 2]); d = pick([0, nz(-9, 9), nz(-9, 9)]); L = d ? [Gt(m, a, b), Nt(d)] : [Gt(m, a, b)]; }
    else if (k < 0.7) { do { c = nz(-6, 6); } while (m + c === 0); L = pick([[Gt(m, 1, b), Xt(c)], [Xt(c), Gt(m, 1, b)]]); }
    else { var a2 = nz(-7, 7); do { c = nz(-7, 7); } while (a2 + c === 0); d = nz(-9, 9); L = [Xt(a2), Nt(b), Xt(c), Nt(d)]; }
    return LS(L, [Nt(evalSide(L, x0))], rel || '=');
  }
  function genBoth(rel) {
    var x0 = rint(-6, 8), k = Math.random(), a, c, L, R;
    if (k < 0.5) { a = nz(-8, 9); do { c = nz(-8, 9); } while (c === a); L = [Xt(a), Nt(nz(-12, 12))]; R = [Xt(c)]; R.push(Nt(evalSide(L, x0) - c * x0)); if (!R[1].c) R.pop(); }
    else if (k < 0.8) { var m = pick([2, 3, 4, -2, -3]); do { c = nz(-6, 8); } while (c === m); L = [Gt(m, 1, nz(-6, 6))]; R = [Xt(c)]; var dd = evalSide(L, x0) - c * x0; if (dd) R.push(Nt(dd)); }
    else { var m2 = pick([2, 3, 4, -2, -3]); do { a = nz(-6, 8); } while (a === m2); R = [Gt(m2, 1, nz(-6, 6))]; L = [Xt(a)]; var d2 = evalSide(R, x0) - a * x0; if (d2) L.push(Nt(d2)); }
    if (Math.random() < 0.25) { var t = L; L = R; R = t; }
    return LS(L, R, rel || '=');
  }
  function anyRel() { return pick(['<', '>', '≤', '≥']); }

  var S = {};
  S.two = lsSkill({ id: 'two', name: 'One- and Two-Step Equations', u: 1, lesson: '1.3', blurb: 'Undo adding or subtracting first, then undo multiplying or dividing.', gen: function () { return genTwo(); } });
  S.multi = lsSkill({ id: 'multi', name: 'Multi-Step Equations', u: 1, lesson: '1.4', blurb: 'Distribute, combine like terms, then solve like a two-step equation.', gen: function () { return genMulti(); } });
  S.both = lsSkill({ id: 'both', name: 'Variables on Both Sides', u: 1, lesson: '1.5', blurb: 'Get the x terms on one side and the numbers on the other. More than one order works.', gen: function () { return genBoth(); } });
  S.ineq = lsSkill({ id: 'ineq', name: 'Solve an Inequality', u: 2, lesson: '2.2', blurb: 'Solve it like an equation, but flip the sign when you multiply or divide by a negative.', goal: 'Solve the inequality.', gen: function () { return genTwo(anyRel()); } });
  S.ineq2 = lsSkill({ id: 'ineq2', name: 'Multi-Step Inequalities', u: 2, lesson: '2.3', blurb: 'Distribute, combine, move x to one side, and watch for the flip.', goal: 'Solve the inequality.', gen: function () { return Math.random() < 0.5 ? genMulti(anyRel()) : genBoth(anyRel()); } });

  /* =====================================================================================================
     1.6 LITERAL EQUATIONS: solve a formula for one letter (small graphs of steps; some have two good orders)
     node: { r: row, ok: [[label, toNode, why, tag, op]], no: [[label, why]], done: true, ans: answer row }
     ===================================================================================================== */
  var LIT = [
    { f: 'A = lw', v: 'w', s: 'a', N: {
      a: { r: 'A = lw', ok: [['Divide both sides by l', 'b', 'w is multiplied by l. Undo multiplying by dividing: A ÷ l on the left, and the l’s cancel on the right.', 'div', both('÷ l')]], no: [['Subtract l from both sides', 'l and w are multiplied, not added. Undo multiplying by dividing.']] },
      b: { r: { l: fr('A', 'l'), r: 'w' }, done: 1, ans: 'w = ' + fr('A', 'l') } } },
    { f: 'd = rt', v: 't', s: 'a', N: {
      a: { r: 'd = rt', ok: [['Divide both sides by r', 'b', 't is multiplied by r. Divide both sides by r to get t alone.', 'div', both('÷ r')]], no: [['Multiply both sides by r', 'That makes r²t on the right. To undo multiplying, divide.'], ['Divide both sides by t', 'You want t ALONE, so get rid of the r. Dividing by t gets rid of the letter you want.']] },
      b: { r: { l: fr('d', 'r'), r: 't' }, done: 1, ans: 't = ' + fr('d', 'r') } } },
    { f: 'P = 2l + 2w', v: 'w', s: 'a', N: {
      a: { r: 'P = 2l + 2w', ok: [['Subtract 2l from both sides', 'b', 'Undo the + 2l first, so the w term is alone. (Reverse order of operations: adding comes off before multiplying.)', 'sub', both('−2l')], ['Divide every term by 2', 'c', 'This works too, because EVERY term is divided by 2: P ÷ 2, 2l ÷ 2 = l, and 2w ÷ 2 = w.', 'alt', both('÷ 2')]],
        no: [['Divide only the P by 2', 'Whatever you do, do it to the WHOLE side. If you divide, every term on both sides gets divided by 2.'], ['Subtract 2 from both sides', 'The 2 is multiplied by w, not added. And 2l is one term: subtract the whole 2l.']] },
      b: { r: 'P − 2l = 2w', ok: [['Divide both sides by 2', 'd', 'w is multiplied by 2. Divide the WHOLE left side by 2: write P − 2l over 2.', 'div', both('÷ 2')]], no: [['Divide only the P by 2', 'The fraction bar goes under the whole side, P − 2l, not just P.']] },
      c: { r: { l: fr('P', '2'), r: 'l + w' }, ok: [['Subtract l from both sides', 'e', 'Undo the + l so w is alone.', 'sub', both('−l')]], no: [['Subtract 2l from both sides', 'After dividing by 2, the 2l became l. Subtract l.']] },
      d: { r: { l: fr('P − 2l', '2'), r: 'w' }, done: 1, ans: 'w = ' + fr('P − 2l', '2') },
      e: { r: { l: fr('P', '2') + ' − l', r: 'w' }, done: 1, ans: 'w = ' + fr('P', '2') + ' − l' } } },
    { f: 'y = mx + b', v: 'x', s: 'a', N: {
      a: { r: 'y = mx + b', ok: [['Subtract b from both sides', 'b', 'Undo the + b first so the mx term is alone.', 'sub', both('−b')]], no: [['Divide only the y by m', 'If you divide first, EVERY term has to be divided. Subtract b first: it is easier.'], ['Subtract m from both sides', 'm is multiplied by x, not added. Get rid of the + b first.']] },
      b: { r: 'y − b = mx', ok: [['Divide both sides by m', 'c', 'x is multiplied by m. Divide the WHOLE left side by m.', 'div', both('÷ m')]], no: [['Divide only the b by m', 'The whole side y − b gets divided by m. The fraction bar goes under both.']] },
      c: { r: { l: fr('y − b', 'm'), r: 'x' }, done: 1, ans: 'x = ' + fr('y − b', 'm') } } },
    { f: 'y = mx + b', v: 'b', s: 'a', N: {
      a: { r: 'y = mx + b', ok: [['Subtract mx from both sides', 'b', 'b is added to mx. Undo adding by subtracting mx from both sides.', 'sub', both('−mx')]], no: [['Subtract m from both sides', 'mx is one term (m times x). Subtract the whole term mx.'], ['Divide both sides by mx', 'b is added, not multiplied. Undo adding by subtracting.']] },
      b: { r: 'y − mx = b', done: 1, ans: 'b = y − mx' } } },
    { f: 'I = prt', v: 'r', s: 'a', N: {
      a: { r: 'I = prt', ok: [['Divide both sides by pt', 'c', 'r is multiplied by p and t. Divide by both at once: pt.', 'div', both('÷ pt')], ['Divide both sides by p', 'b', 'This works too: one letter at a time.', 'one', both('÷ p')]], no: [['Subtract pt from both sides', 'p, r, and t are all multiplied together. Undo multiplying by dividing.']] },
      b: { r: { l: fr('I', 'p'), r: 'rt' }, ok: [['Divide both sides by t', 'c', 'Now divide by t to get r alone. Dividing by p and then t is the same as dividing by pt.', 'div', both('÷ t')]], no: [['Subtract t from both sides', 'r and t are multiplied. Divide by t.']] },
      c: { r: { l: fr('I', 'pt'), r: 'r' }, done: 1, ans: 'r = ' + fr('I', 'pt') } } },
    { f: 'ax + by = c', v: 'y', s: 'a', N: {
      a: { r: 'ax + by = c', ok: [['Subtract ax from both sides', 'b', 'Get the y term alone first: ax is added to by, so subtract it.', 'sub', both('−ax')]], no: [['Add ax to both sides', 'That gives 2ax on the left. To undo + ax, subtract ax.'], ['Divide both sides by b first', 'You would have to divide EVERY term by b. Moving ax first is simpler.']] },
      b: { r: 'by = c − ax', ok: [['Divide both sides by b', 'c', 'y is multiplied by b. Divide the WHOLE right side by b.', 'div', both('÷ b')]], no: [['Divide only the c by b', 'Divide the whole side: c − ax goes on top of the fraction.']] },
      c: { r: { l: 'y', r: fr('c − ax', 'b') }, done: 1, ans: 'y = ' + fr('c − ax', 'b') } } },
    { f: 'A = ½bh', v: 'h', s: 'a', N: {
      a: { r: 'A = ' + fr('1', '2') + 'bh', ok: [['Multiply both sides by 2', 'b', 'The ½ means “divided by 2.” Undo it by multiplying by 2: 2 × ½ = 1.', 'mul', both('× 2')]], no: [['Divide both sides by 2', 'The ½ already divides by 2. To undo it, MULTIPLY by 2.'], ['Divide both sides by b first, then stop', 'That leaves ½ with the h. Clear the ½ too.']] },
      b: { r: '2A = bh', ok: [['Divide both sides by b', 'c', 'h is multiplied by b. Divide both sides by b.', 'div', both('÷ b')]], no: [['Subtract b from both sides', 'b and h are multiplied. Divide by b.']] },
      c: { r: { l: fr('2A', 'b'), r: 'h' }, done: 1, ans: 'h = ' + fr('2A', 'b') } } },
    { f: 'V = lwh', v: 'h', s: 'a', N: {
      a: { r: 'V = lwh', ok: [['Divide both sides by lw', 'b', 'h is multiplied by l and w. Divide by both at once: lw.', 'div', both('÷ lw')]], no: [['Subtract lw from both sides', 'l, w, and h are multiplied. Undo multiplying by dividing.']] },
      b: { r: { l: fr('V', 'lw'), r: 'h' }, done: 1, ans: 'h = ' + fr('V', 'lw') } } },
    { f: 'C = 2πr', v: 'r', s: 'a', N: {
      a: { r: 'C = 2πr', ok: [['Divide both sides by 2π', 'b', 'r is multiplied by 2 and by π. Divide by 2π.', 'div', both('÷ 2π')]], no: [['Divide both sides by 2 only', 'π is still multiplied by r. Divide by 2π (both of them).']] },
      b: { r: { l: fr('C', '2π'), r: 'r' }, done: 1, ans: 'r = ' + fr('C', '2π') } } },
    { f: 'F = (9/5)C + 32', v: 'C', s: 'a', N: {
      a: { r: 'F = ' + fr('9', '5') + 'C + 32', ok: [['Subtract 32 from both sides', 'b', 'Undo the + 32 first, so the C term is alone.', 'sub', both('−32')]], no: [['Multiply both sides by 5/9 first', 'You would have to multiply the 32 too. Subtract 32 first: it is simpler.']] },
      b: { r: 'F − 32 = ' + fr('9', '5') + 'C', ok: [['Multiply both sides by 5/9', 'c', 'Multiply by the reciprocal (the flipped fraction): ' + fr('5', '9') + ' × ' + fr('9', '5') + ' = 1. The WHOLE left side gets multiplied.', 'mul', both('× ' + fr('5', '9'))]], no: [['Multiply both sides by 9/5', 'That makes it bigger, not 1. Multiply by the reciprocal, 5/9.'], ['Multiply only the F by 5/9', 'The whole side (F − 32) gets multiplied: use parentheses.']] },
      c: { r: { l: fr('5', '9') + '(F − 32)', r: 'C' }, done: 1, ans: 'C = ' + fr('5', '9') + '(F − 32)' } } }
  ];
  S.literal = { id: 'literal', name: 'Solve a Formula for a Letter', u: 1, lesson: '1.6', blurb: 'Treat the other letters like numbers. Undo the steps in reverse order.', goal: 'Solve the formula for the letter named.',
    gen: function () { return { i: rint(0, LIT.length - 1), n: 'a' }; },
    pref: ['sub', 'mul', 'div', 'one', 'alt'],
    card: function (s0) { var F = LIT[s0.i]; return '<div class="prob">Solve ' + STEPS_ROW(F.N.a.r) + ' for <b>' + F.v + '</b>.</div>'; },
    view: function (s) { return LIT[s.i].N[s.n].r; },
    moves: function (s) { var nd = LIT[s.i].N[s.n], M = [];
      (nd.ok || []).forEach(function (m) { M.push(ok(m[0], { i: s.i, n: m[1] }, m[2], m[3], m[4])); });
      (nd.no || []).forEach(function (m) { M.push(no(m[0], m[1])); });
      return M; },
    done: function (s) { return !!LIT[s.i].N[s.n].done; },
    answer: function (s) { return LIT[s.i].N[s.n].ans; } };
  function STEPS_ROW(r) { return typeof r === 'string' ? r : r.l + ' = ' + r.r; }

  /* =====================================================================================================
     2.5 ABSOLUTE VALUE EQUATIONS: get the bars alone, then two cases (or none, or one)
     states: av {a,b,c,d,e}: a|bx + c| + d = e · two {b,c,e,st} · ls (one case) · ans {txt} · none
     ===================================================================================================== */
  function twoRow(b, c, e, st) {
    if (st === 0) return lin(b, c) + ' = ' + mn(e) + ' &nbsp;or&nbsp; ' + lin(b, c) + ' = ' + mn(-e);
    return coef(b, 'x') + ' = ' + mn(e - c) + ' &nbsp;or&nbsp; ' + coef(b, 'x') + ' = ' + mn(-e - c);
  }
  S.absval = { id: 'absval', name: 'Absolute Value Equations', u: 2, lesson: '2.5', blurb: 'Get the absolute value alone. Then split into two cases (or see there is no solution).', goal: 'Solve for x.',
    gen: function () {
      var b = pick([1, 1, 2, 3]), x1, x2;
      do { x1 = rint(-6, 9); x2 = rint(-9, 6); } while (x1 <= x2 || (b * (x1 + x2)) % 2);
      var c = -b * (x1 + x2) / 2, e = b * (x1 - x2) / 2, a = pick([1, 1, 2, 3]), d = pick([0, 0, nz(-9, 9)]), k = Math.random();
      if (k < 0.15) e = -rint(1, 6); else if (k < 0.22) e = 0;
      return { t: 'av', a: a, b: b, c: c, d: d, e: a * e + d };
    },
    pref: ['iso', 'split', 'n', 'div', 'fin', 'dist', 'comb', 'divf'],
    view: function (s) {
      if (s.t === 'av') return { l: (s.a !== 1 ? s.a : '') + '|' + lin(s.b, s.c) + '|' + plusK(s.d), r: mn(s.e) };
      if (s.t === 'two') return twoRow(s.b, s.c, s.e, s.st);
      if (s.t === 'ls') return lsView(s.ls);
      if (s.t === 'none') return 'No solution';
      return s.txt;
    },
    moves: function (s) {
      var M = [];
      if (s.t === 'av') {
        var bars = '|' + lin(s.b, s.c) + '|';
        if (s.d) { M.push(ok((s.d > 0 ? 'Subtract ' + s.d + ' from' : 'Add ' + (-s.d) + ' to') + ' both sides', { t: 'av', a: s.a, b: s.b, c: s.c, d: 0, e: s.e - s.d }, 'Get the absolute value alone first. The ' + mn(s.d) + ' is outside the bars: ' + mn(s.e) + ' ' + (s.d > 0 ? '− ' + s.d : '+ ' + (-s.d)) + ' = ' + mn(s.e - s.d) + '.', 'iso', both(addOp(s.d))));
          M.push(no('Split into two cases now', 'Get the absolute value ALONE first. The ' + mn(s.d) + ' is outside the bars, so it is not part of the inside.')); }
        else if (s.a !== 1) { M.push(ok('Divide both sides by ' + s.a, { t: 'av', a: 1, b: s.b, c: s.c, d: 0, e: s.e / s.a }, 'The ' + s.a + ' multiplies the absolute value. Divide to get the bars alone: ' + mn(s.e) + ' ÷ ' + s.a + ' = ' + mn(s.e / s.a) + '.', 'iso', both('÷ ' + s.a)));
          M.push(no('Split into two cases now', 'Get the absolute value ALONE first: the ' + s.a + ' is multiplying the bars. Divide by ' + s.a + '.')); }
        else if (s.e < 0) { M.push(ok('Stop: there is no solution', { t: 'none' }, 'Absolute value is a distance from 0, so it is never negative. Nothing can make ' + bars + ' equal ' + mn(s.e) + '.', 'fin'));
          M.push(no('Split into two cases: ' + lin(s.b, s.c) + ' = ' + mn(s.e) + ' or ' + lin(s.b, s.c) + ' = ' + (-s.e), 'Check first: an absolute value can never be negative. ' + bars + ' = ' + mn(s.e) + ' is impossible.')); }
        else if (s.e === 0) { M.push(ok('Set the inside equal to 0 (only one case)', { t: 'ls', ls: LS(mkSide(s.b, s.c), []) }, 'Only 0 is 0 away from 0, so the inside must equal 0. (+0 and −0 are the same, so there is just one case.)', 'split'));
          M.push(no('Stop: there is no solution', '0 is allowed: |0| = 0. Set the inside equal to 0.')); }
        else { M.push(ok('Split into two cases: the inside is ' + s.e + ' or −' + s.e, s.b === 1 && !s.c ? { t: 'ans', txt: 'x = ' + s.e + ' or x = ' + mn(-s.e) } : { t: 'two', b: s.b, c: s.c, e: s.e, st: 0 }, 'Two numbers are ' + s.e + ' away from 0: ' + s.e + ' and −' + s.e + '. So the inside can equal either one.', 'split'));
          M.push(no('Drop the bars: ' + lin(s.b, s.c) + ' = ' + s.e, 'That finds only one answer. The inside could also be −' + s.e + ', because −' + s.e + ' is ' + s.e + ' away from 0 too.')); }
      } else if (s.t === 'two') {
        var x1 = (s.e - s.c) / s.b, x2 = (-s.e - s.c) / s.b, fin = { t: 'ans', txt: 'x = ' + mn(x1) + ' or x = ' + mn(x2) };
        if (s.st === 0 && s.c) { M.push(ok((s.c > 0 ? 'Subtract ' + s.c + ' from' : 'Add ' + (-s.c) + ' to') + ' both sides of both equations', s.b === 1 ? fin : { t: 'two', b: s.b, c: s.c, e: s.e, st: 1 }, 'Do the same step in both cases. ' + mn(s.e) + ' ' + (s.c > 0 ? '− ' + s.c : '+ ' + (-s.c)) + ' = ' + mn(s.e - s.c) + ' and ' + mn(-s.e) + ' ' + (s.c > 0 ? '− ' + s.c : '+ ' + (-s.c)) + ' = ' + mn(-s.e - s.c) + '.', 'n'));
          M.push(no('Do it in the first equation only', 'Each case is its own equation. Both need the same steps, or you lose an answer.')); }
        else { M.push(ok('Divide both equations by ' + s.b, fin, mn(s.c ? s.e - s.c : s.e) + ' ÷ ' + s.b + ' = ' + mn(x1) + ' and ' + mn(s.c ? -s.e - s.c : -s.e) + ' ÷ ' + s.b + ' = ' + mn(x2) + '. Check one: |' + lin(s.b, s.c).replace('x', '(' + mn(x2) + ')') + '| = |' + mn(-s.e) + '| = ' + s.e + ' ✓', 'div'));
          M.push(no('Subtract ' + s.b + ' from both sides', 'The ' + s.b + ' is multiplied by x. Undo multiplying by dividing.')); }
      } else if (s.t === 'ls') M = wrap(lsMoves(s.ls), function (t) { return { t: 'ls', ls: t }; });
      return M;
    },
    done: function (s) { return s.t === 'ans' || s.t === 'none' || (s.t === 'ls' && lsDone(s.ls)); },
    answer: function (s) { return s.t === 'ls' ? lsAns(s.ls) : s.t === 'none' ? 'No solution' : s.txt; } };

  /* =====================================================================================================
     4.1 SLOPE FROM TWO POINTS: label, substitute, subtract, simplify (either point can be point 1)
     ===================================================================================================== */
  function ptS(x, y) { return '(' + mn(x) + ', ' + mn(y) + ')'; }
  S.slope = { id: 'slope', name: 'Slope from Two Points', u: 4, lesson: '4.1', blurb: 'm = (y₂ − y₁) ÷ (x₂ − x₁). Either point can go first.', goal: 'Find the slope.',
    gen: function () { var k = Math.random(), x1 = rint(-6, 6), y1 = rint(-6, 6), x2, y2;
      do { x2 = k < 0.08 ? x1 : rint(-6, 6); y2 = k > 0.92 ? y1 : rint(-6, 6); } while ((x2 === x1 && y2 === y1) || (k >= 0.08 && x2 === x1) || (k <= 0.92 && y2 === y1));
      return { st: 0, P: [x1, y1, x2, y2], _p: [x1, y1, x2, y2] }; },
    pref: ['lab', 'sub', 'calc', 'fin', 'lab2'],
    card: function (s0) { var p = s0._p, f = '';
      if (GEO.fig) {
        var spec = { alt: 'The points ' + ptS(p[0], p[1]) + ' and ' + ptS(p[2], p[3]) + ' on a grid.', grid: [-7, 7, -7, 7], pt: [[p[0], p[1], 'closed', ptS(p[0], p[1]), 'b', 'n'], [p[2], p[3], 'closed', ptS(p[2], p[3]), 'b', 's']] };
        if (p[0] === p[2]) spec.vx = [[p[0], '', 'a']]; else spec.fn = [{ e: (function (m, x0, y0) { return function (x) { return y0 + m * (x - x0); }; })((p[3] - p[1]) / (p[2] - p[0]), p[0], p[1]), c: 'a' }];
        f = '<div class="pfig">' + GEO.fig(spec) + '</div>'; }
      return '<div class="prob">Find the slope of the line through ' + ptS(p[0], p[1]) + ' and ' + ptS(p[2], p[3]) + '.</div>' + f; },
    view: function (s) { var P = s.P, rise = P[3] - P[1], run = P[2] - P[0];
      if (s.st === 0) return ptS(P[0], P[1]) + ' and ' + ptS(P[2], P[3]);
      if (s.st === 1) return sub('x', 1) + ' = ' + mn(P[0]) + ', ' + sub('y', 1) + ' = ' + mn(P[1]) + ', ' + sub('x', 2) + ' = ' + mn(P[2]) + ', ' + sub('y', 2) + ' = ' + mn(P[3]);
      if (s.st === 2) return { l: 'm', r: fr(mn(P[3]) + ' − ' + par(P[1]), mn(P[2]) + ' − ' + par(P[0])) };
      if (s.st === 3) return { l: 'm', r: fr(mn(rise), mn(run)) };
      return { l: 'm', r: run === 0 ? 'undefined' : frac(rise, run) }; },
    moves: function (s) { var P = s.P, M = [], rise = P[3] - P[1], run = P[2] - P[0];
      function to(st, Q) { return { st: st, P: Q || P, _p: s._p }; }
      if (s.st === 0) {
        M.push(ok('Call ' + ptS(P[0], P[1]) + ' point 1 and ' + ptS(P[2], P[3]) + ' point 2', to(1), 'Labeling the numbers keeps them in the right places. x₁ and y₁ come from point 1; x₂ and y₂ come from point 2.', 'lab'));
        M.push(ok('Call ' + ptS(P[2], P[3]) + ' point 1 and ' + ptS(P[0], P[1]) + ' point 2', to(1, [P[2], P[3], P[0], P[1]]), 'This works too: either point can be point 1. The slope comes out the same, as long as you subtract in the same order on top and bottom.', 'lab2'));
        M.push(no('Use m = (x₂ − x₁) ÷ (y₂ − y₁)', 'That is upside down. Slope is RISE over RUN: the change in y goes on top.'));
      } else if (s.st === 1) {
        M.push(ok('Put the numbers into m = (y₂ − y₁) ÷ (x₂ − x₁)', to(2), 'The y-values go on top (rise) and the x-values go on the bottom (run). Use parentheses around negatives.', 'sub'));
        M.push(no('Put them in as m = (x₂ − x₁) ÷ (y₂ − y₁)', 'Upside down! Rise (the y change) goes on TOP. Run (the x change) goes on the bottom.'));
        M.push(no('Put them in as m = (y₂ − y₁) ÷ (x₁ − x₂)', 'Subtract in the SAME order on top and bottom: point 2 minus point 1 both times. Mixing the order flips the sign.'));
      } else if (s.st === 2) {
        M.push(ok('Subtract on the top and on the bottom', to(3), 'Top: ' + mn(P[3]) + ' − ' + par(P[1]) + ' = ' + mn(rise) + '. Bottom: ' + mn(P[2]) + ' − ' + par(P[0]) + ' = ' + mn(run) + '.' + (P[1] < 0 || P[0] < 0 ? ' Subtracting a negative is the same as adding.' : ''), 'calc'));
        M.push(no('Add on the top and on the bottom', 'Slope is the CHANGE in y over the CHANGE in x. Change means subtract.'));
        if (P[1] < 0) M.push(no('Top: ' + mn(P[3]) + ' − ' + par(P[1]) + ' = ' + mn(P[3] + P[1]), 'Subtracting a negative is ADDING: ' + mn(P[3]) + ' − ' + par(P[1]) + ' = ' + mn(P[3]) + ' + ' + (-P[1]) + ' = ' + mn(rise) + '.'));
      } else if (s.st === 3) {
        if (run === 0) { M.push(ok('The run is 0, so the slope is undefined', to(4), 'You cannot divide by 0. A run of 0 means the line goes straight up and down: a vertical line.', 'fin'));
          M.push(no('The slope is 0', 'Slope 0 is a flat (horizontal) line, where the RISE is 0. Here the RUN is 0: that is a vertical line, and its slope is undefined.')); }
        else if (rise === 0) { M.push(ok('The rise is 0, so the slope is 0', to(4), '0 divided by any number is 0. The line is flat (horizontal).', 'fin'));
          M.push(no('The slope is undefined', 'Undefined is when the RUN (bottom) is 0. Here the rise (top) is 0, and 0 ÷ ' + mn(run) + ' = 0.')); }
        else { var m = frac(rise, run);
          M.push(ok(m === mn(rise) + '/' + run ? 'Write the slope' : 'Simplify the fraction', to(4), mn(rise) + ' ÷ ' + mn(run) + ' = ' + m + '. ' + (rise / run > 0 ? 'Positive: the line goes UP from left to right.' : 'Negative: the line goes DOWN from left to right.'), 'fin'));
          M.push(no('Flip it: m = ' + frac(run, rise), 'Rise goes on top. The slope is ' + mn(rise) + ' over ' + mn(run) + ', not the other way around.')); }
      }
      return M; },
    done: function (s) { return s.st === 4; } };

  /* =====================================================================================================
     4.3 POINT-SLOPE TO SLOPE-INTERCEPT (or y = mx + b with the point plugged in)
     ===================================================================================================== */
  function yk(k) { return 'y' + (k === 0 ? '' : k > 0 ? ' − ' + k : ' + ' + (-k)); }
  function mGroup(m, h) { var inner = '<span class="dt">x</span>' + (h > 0 ? ' − <span class="dt">' + h + '</span>' : ' + <span class="dt">' + (-h) + '</span>');
    return m === 1 ? '(' + xh(h) + ')' : m === -1 ? '<span class="df">−</span>(' + inner + ')' : df(mn(m), inner); }
  S.pslope = { id: 'pslope', name: 'Point-Slope to Slope-Intercept', u: 4, lesson: '4.3', blurb: 'Write y − y₁ = m(x − x₁), distribute, and get y alone. Or plug the point into y = mx + b.', goal: 'Write the equation in slope-intercept form, y = mx + b.', noStart: true,
    gen: function () { return { st: 0, m: pick([2, 3, 4, -2, -3, -1, 1, 5, -4]), h: nz(-6, 6), k: nz(-6, 6) }; },
    pref: ['ps', 'dist', 'mvk', 'fin', 'mb'],
    card: function (s) { return '<div class="prob">Write the equation of the line with slope ' + mn(s.m) + ' through the point ' + ptS(s.h, s.k) + '.</div>'; },
    view: function (s) { var m = s.m, h = s.h, k = s.k, b = k - m * h;
      switch (s.st) {
        case 1: return { l: yk(k), r: mGroup(m, h) };
        case 2: return { l: yk(k), r: terms([[m, 'x'], [-m * h, '']]) };
        case 3: return { l: 'y', r: terms([[m, 'x'], [b, '']]) };
        case 4: return { l: mn(k), r: mn(m) + '(' + mn(h) + ') + b' };
        case 5: return { l: mn(k), r: mn(m * h) + ' + b' };
        case 6: return { l: mn(b), r: 'b' };
      } return 'slope ' + mn(m) + ', point ' + ptS(h, k); },
    moves: function (s) { var m = s.m, h = s.h, k = s.k, b = k - m * h, M = [], o = function (st) { return { st: st, m: m, h: h, k: k }; };
      if (s.st === 0) {
        M.push(ok('Write point-slope form: y − y₁ = m(x − x₁)', o(1), 'Put in m = ' + mn(m) + ', x₁ = ' + mn(h) + ', and y₁ = ' + mn(k) + '. ' + (k < 0 ? 'y − (' + mn(k) + ') becomes y + ' + (-k) + '. ' : '') + (h < 0 ? 'x − (' + mn(h) + ') becomes x + ' + (-h) + '.' : ''), 'ps'));
        M.push(ok('Put the slope and the point into y = mx + b', o(4), 'This works too: y = ' + mn(k) + ', m = ' + mn(m) + ', and x = ' + mn(h) + '. Then solve for b.', 'mb'));
        if (h !== k) M.push(no('Write ' + yk(h) + ' = ' + coef(m, '') + '(' + xh(k) + ')', 'The x and y got swapped. The point is (x₁, y₁) = ' + ptS(h, k) + ': the y goes with ' + mn(k) + ' and the x goes with ' + mn(h) + '.'));
        M.push(no('Write ' + yk(-k) + ' = ' + coef(m, '') + '(' + xh(-h) + ')', 'Keep the minus signs from the form: y − y₁ and x − x₁. ' + 'With y₁ = ' + mn(k) + ', that is ' + yk(k) + '.'));
      } else if (s.st === 1) {
        M.push(ok(m === 1 ? 'Remove the parentheses' : m === -1 ? 'Distribute the minus sign' : 'Distribute the ' + mn(m), o(2), mn(m) + ' × x = ' + coef(m, 'x') + ' and ' + mn(m) + ' × ' + par(-h) + ' = ' + mn(-m * h) + '.', 'dist', null, true));
        if (Math.abs(m) > 1) M.push(no('Multiply ' + mn(m) + ' by x only', 'The ' + mn(m) + ' multiplies everything inside: ' + mn(m) + ' × ' + par(-h) + ' = ' + mn(-m * h) + ' too.'));
        M.push(no((k > 0 ? 'Add ' + k + ' to' : 'Subtract ' + (-k) + ' from') + ' the inside of the parentheses', 'Distribute first. The ' + mn(-k) + ' is outside the parentheses, on the other side.'));
      } else if (s.st === 2) {
        M.push(ok((k > 0 ? 'Add ' + k + ' to' : 'Subtract ' + (-k) + ' from') + ' both sides', o(3), 'Get y alone: undo the ' + (k > 0 ? '− ' + k : '+ ' + (-k)) + '. ' + mn(-m * h) + ' ' + (k > 0 ? '+ ' + k : '− ' + (-k)) + ' = ' + mn(b) + '. Slope ' + mn(m) + ', y-intercept ' + mn(b) + '.', 'mvk', both(addOp(-k))));
        M.push(no((k > 0 ? 'Subtract ' + k + ' from' : 'Add ' + (-k) + ' to') + ' both sides', 'Do the OPPOSITE of what is next to y. It shows ' + (k > 0 ? '− ' + k + ', so add ' + k : '+ ' + (-k) + ', so subtract ' + (-k)) + '.'));
      } else if (s.st === 4) {
        M.push(ok('Multiply: ' + mn(m) + ' × ' + par(h), o(5), mn(m) + ' × ' + par(h) + ' = ' + mn(m * h) + '.', 'mvk'));
        M.push(no('Put in y = ' + mn(h) + ' and x = ' + mn(k), 'The point is (x, y): x = ' + mn(h) + ' comes first, y = ' + mn(k) + ' second.'));
      } else if (s.st === 5) {
        M.push(ok((m * h > 0 ? 'Subtract ' + m * h + ' from' : 'Add ' + (-m * h) + ' to') + ' both sides', o(6), 'Get b alone: ' + mn(k) + ' ' + (m * h > 0 ? '− ' + m * h : '+ ' + (-m * h)) + ' = ' + mn(b) + '.', 'mvk', both(addOp(m * h))));
        M.push(no((m * h > 0 ? 'Add ' + m * h + ' to' : 'Subtract ' + (-m * h) + ' from') + ' both sides', 'Do the opposite of ' + (m * h > 0 ? '+ ' + m * h : '− ' + (-m * h)) + ' to get b alone.'));
      } else if (s.st === 6) { M.push(ok('Write y = mx + b with m = ' + mn(m) + ' and b = ' + mn(b), o(3), 'Now you know both numbers: slope ' + mn(m) + ' and y-intercept ' + mn(b) + '.', 'fin'));
        M.push(no('Write y = ' + terms([[b, 'x'], [m, '']]), 'The slope goes with x and b is the number alone: y = ' + terms([[m, 'x'], [b, '']]) + '.')); }
      return M; },
    done: function (s) { return s.st === 3; } };

  /* =====================================================================================================
     4.4 STANDARD FORM TO SLOPE-INTERCEPT: Ax + By = C → y = mx + b
     ===================================================================================================== */
  function rhsStr(A, B, C) { var t = ratTerm(-A, B, 'x', true), c = ratTerm(C, B, '', !t); return (t + c) || '0'; }
  S.stdform = { id: 'stdform', name: 'Standard Form to Slope-Intercept', u: 4, lesson: '4.4', blurb: 'Move the x term, then divide EVERY term by the number with y.', goal: 'Write in slope-intercept form, y = mx + b.',
    gen: function () { var B = pick([2, 3, 4, 5, -2, -3, -1]), A = nz(-6, 6), C = nz(-12, 12); if (Math.random() < 0.6) { A = B * nz(-3, 3); C = B * nz(-5, 5); } return { st: 0, A: A, B: B, C: C }; },
    pref: ['mv', 'div', 'divf'],
    view: function (s) { var A = s.A, B = s.B, C = s.C;
      if (s.st === 0) return { l: terms([[A, 'x'], [B, 'y']]), r: mn(C) };
      if (s.st === 1) return { l: coef(B, 'y'), r: terms([[-A, 'x'], [C, '']]) };
      if (s.st === 3) return { l: terms([[A / B, 'x'], [1, 'y']]), r: mn(C / B) };
      return { l: 'y', r: rhsStr(A, B, C) }; },
    moves: function (s) { var A = s.A, B = s.B, C = s.C, M = [], o = function (st) { return { st: st, A: A, B: B, C: C }; }, mm = frac(-A, B), bb = frac(C, B);
      var fin = ' Slope m = ' + mm + ', y-intercept b = ' + bb + '.';
      if (s.st === 0) {
        M.push(ok((A > 0 ? 'Subtract ' + coef(A, 'x') + ' from' : 'Add ' + coef(-A, 'x') + ' to') + ' both sides', o(1), 'Get the y term alone. Write the x term first on the right, so it will look like mx + b.', 'mv', both(opX(A, 'x'))));
        if (A % B === 0 && C % B === 0 && B !== 1) M.push(ok('Divide every term by ' + mn(B) + ' first', o(3), 'This works here because every number divides evenly by ' + mn(B) + ': ' + mn(A) + ' ÷ ' + par(B) + ' = ' + mn(A / B) + ' and ' + mn(C) + ' ÷ ' + par(B) + ' = ' + mn(C / B) + '.', 'divf', both(divOp(B))));
        M.push(no((A > 0 ? 'Add ' + coef(A, 'x') + ' to' : 'Subtract ' + coef(-A, 'x') + ' from') + ' both sides', 'That doubles the x term. Do the OPPOSITE to move it.'));
      } else if (s.st === 1) {
        if (B === 1) M.push(ok('Write it as y = mx + b', o(2), 'y is already alone.' + fin, 'div'));
        else { M.push(ok('Divide every term by ' + mn(B), o(2), 'y is multiplied by ' + mn(B) + '. Divide EVERY term on both sides: ' + coef(-A, 'x') + ' ÷ ' + par(B) + ' and ' + mn(C) + ' ÷ ' + par(B) + '.' + fin, 'div', both(divOp(B))));
          M.push(no('Divide only the x term by ' + mn(B), 'Every term gets divided, including the ' + mn(C) + '. Otherwise the two sides are no longer equal.'));
          M.push(no((B > 0 ? 'Subtract ' + B + ' from' : 'Add ' + (-B) + ' to') + ' both sides', 'The ' + mn(B) + ' is multiplied by y. Undo multiplying by dividing.')); }
      } else if (s.st === 3) {
        M.push(ok((A / B > 0 ? 'Subtract ' + coef(A / B, 'x') + ' from' : 'Add ' + coef(-A / B, 'x') + ' to') + ' both sides', o(2), 'Get y alone. Write the x term first on the right.' + fin, 'mv', both(opX(A / B, 'x'))));
        M.push(no('Divide both sides by ' + mn(A / B), 'You want y alone, not x. Move the x term instead.'));
      }
      return M; },
    done: function (s) { return s.st === 2; },
    answer: function (s) { return 'y = ' + rhsStr(s.A, s.B, s.C); } };

  /* =====================================================================================================
     5.2 SUBSTITUTION: one equation is solved for a letter; put it into the other, solve, plug back in
     ===================================================================================================== */
  function eqStr(a, b, x, y) { return terms([[a, x], [b, y]]); }
  S.subst = { id: 'subst', name: 'Solve a System by Substitution', u: 5, lesson: '5.2', blurb: 'Put one equation into the other, solve, then plug back in for the other letter.', goal: 'Solve the system.',
    gen: function () { for (;;) {
      var x0 = rint(-5, 6), y0 = rint(-5, 6), m = nz(-4, 4), sv = Math.random() < 0.75 ? 'y' : 'x', ov = sv === 'y' ? 'x' : 'y', vs = sv === 'y' ? y0 : x0, vo = sv === 'y' ? x0 : y0;
      var b = vs - m * vo, A = nz(-5, 5), B = nz(-4, 4);      // A·x + B·y = C
      if (!b) continue;
      var cS = sv === 'y' ? B : A, cO = sv === 'y' ? A : B;
      if (cO + cS * m === 0) continue;
      return { ph: 0, _p: { sv: sv, ov: ov, m: m, b: b, A: A, B: B, C: A * x0 + B * y0, x0: x0, y0: y0, cS: cS, cO: cO } }; } },
    pref: ['sub', 'dist', 'comb', 'xs', 'n', 'div', 'muln', 'mul', 'swap', 'plug', 'pt', 'plug2', 'xb', 'n2', 'divg', 'divf'],
    view: function (s) { var p = s._p, solved = coef(p.m, p.ov) + plusK(p.b);
      if (s.ph === 0) return sysTable([[p.sv, solved], [eqStr(p.A, p.B, 'x', 'y'), mn(p.C)]]);
      if (s.ph === 1 || s.ph === 3) return lsView(s.ls);
      if (s.ph === 2) { var vo = p.sv === 'y' ? p.x0 : p.y0, vs = p.sv === 'y' ? p.y0 : p.x0; return { l: p.sv, r: (p.m === 1 ? '' : p.m === -1 ? '−' : mn(p.m)) + '(' + mn(vo) + ')' + plusK(p.b) + ' = ' + mn(vs) }; }
      return ptS(p.x0, p.y0); },
    moves: function (s) { var p = s._p, M = [], solved = coef(p.m, p.ov) + plusK(p.b), vo = p.sv === 'y' ? p.x0 : p.y0, vs = p.sv === 'y' ? p.y0 : p.x0;
      function finish() { M.push(ok('Write the answer as an ordered pair (x, y)', { ph: 4, _p: p }, 'Check it in both equations: ' + eqStr(p.A, p.B, 'x', 'y').replace(/x/, '(' + mn(p.x0) + ')').replace(/y/, '(' + mn(p.y0) + ')') + ' = ' + mn(p.C) + ' ✓. The lines cross at this point.', 'pt'));
        if (p.x0 !== p.y0) M.push(no('Write it as ' + ptS(p.y0, p.x0), 'An ordered pair is (x, y): x always comes first.'));
        else M.push(no('Write just the number ' + mn(p.x0), 'The answer to a system is a POINT with both an x and a y: ' + ptS(p.x0, p.y0) + '.')); }
      if (s.ph === 0) {
        var ls0 = p.sv === 'y' ? LS([Xt(p.A), Gt(p.B, p.m, p.b)], [Nt(p.C)], '=', p.ov) : LS([Gt(p.A, p.m, p.b), Xt(p.B)], [Nt(p.C)], '=', p.ov);
        M.push(ok('Substitute ' + solved + ' for ' + p.sv + ' in the second equation', { ph: 1, ls: ls0, _p: p }, 'The first equation says ' + p.sv + ' is the same as ' + solved + '. Replace ' + p.sv + ' with (' + solved + '). Now there is only one letter.', 'sub'));
        M.push(no('Substitute ' + solved + ' into the first equation', 'That gives ' + solved + ' = ' + solved + ', which goes in a circle. Put it into the OTHER equation.'));
        M.push(no('Add the two equations', 'That is elimination, and nothing cancels here. One equation is already solved for ' + p.sv + ', so substitute.'));
      } else if (s.ph === 1) {
        if (!lsDone(s.ls)) return wrap(lsMoves(s.ls), function (t) { return { ph: 1, ls: t, _p: p }; });
        M.push(ok('Put ' + p.ov + ' = ' + mn(vo) + ' into ' + p.sv + ' = ' + solved, { ph: 2, _p: p }, 'Use the equation that is already solved for ' + p.sv + ': it is the fastest. ' + mn(p.m) + ' × ' + par(vo) + plusK(p.b) + ' = ' + mn(vs) + '.', 'plug'));
        var ls2 = p.sv === 'y' ? LS(p.A * vo ? [Nt(p.A * vo), Xt(p.B)] : [Xt(p.B)], [Nt(p.C)], '=', p.sv) : LS(p.B * vo ? [Xt(p.A), Nt(p.B * vo)] : [Xt(p.A)], [Nt(p.C)], '=', p.sv);
        M.push(ok('Put ' + p.ov + ' = ' + mn(vo) + ' into ' + eqStr(p.A, p.B, 'x', 'y') + ' = ' + mn(p.C), { ph: 3, ls: ls2, _p: p }, 'This works too, but takes a few more steps. ' + mn(p.cO) + ' × ' + par(vo) + ' = ' + mn(p.cO * vo) + '.', 'plug2'));
        M.push(no('Stop: ' + p.ov + ' = ' + mn(vo) + ' is the answer', 'A system’s answer is a POINT. You still need ' + p.sv + '.'));
      } else if (s.ph === 3) {
        if (!lsDone(s.ls)) return wrap(lsMoves(s.ls), function (t) { return { ph: 3, ls: t, _p: p }; });
        finish();
      } else if (s.ph === 2) finish();
      return M; },
    done: function (s) { return s.ph === 4; } };

  /* =====================================================================================================
     5.3 ELIMINATION: add or subtract the equations (multiply one first if needed), solve, plug back in
     ===================================================================================================== */
  var VN = ['x', 'y'];
  function eqRow(e) { return [eqStr(e[0], e[1], 'x', 'y'), mn(e[2])]; }
  S.elim = { id: 'elim', name: 'Solve a System by Elimination', u: 5, lesson: '5.3', blurb: 'Make one letter’s numbers opposites, add the equations, solve, then plug back in.', goal: 'Solve the system.',
    gen: function () { for (;;) {
      var x0 = rint(-5, 5), y0 = rint(-5, 5), t = rint(0, 1), k = Math.random(), c1 = nz(-5, 5), c2, o1 = nz(-5, 5), o2 = nz(-5, 5);
      if (!x0 && !y0) continue;
      if (k < 0.3) c2 = -c1; else if (k < 0.45) c2 = c1; else { if (Math.abs(c1) > 3) continue; c2 = c1 * pick([2, 3, -2, -3]); }
      if (o1 === o2 || o1 === -o2) continue;
      var e1 = [0, 0, 0], e2 = [0, 0, 0]; e1[t] = c1; e2[t] = c2; e1[1 - t] = o1; e2[1 - t] = o2;
      if (e1[0] * e2[1] - e1[1] * e2[0] === 0) continue;
      e1[2] = e1[0] * x0 + e1[1] * y0; e2[2] = e2[0] * x0 + e2[1] * y0;
      if (Math.random() < 0.5) { var tt = e1; e1 = e2; e2 = tt; }
      return { ph: 'sys', E: [e1, e2], note: ['', ''], _p: { E: [e1, e2], x0: x0, y0: y0 } }; } },
    pref: ['add', 'mul', 'dist', 'comb', 'n', 'div', 'b1', 'b2', 'pt', 'xs', 'xb', 'n2', 'divf'],
    view: function (s) { var p = s._p;
      if (s.ph === 'sys') return sysTable([eqRow(s.E[0]), eqRow(s.E[1])], s.note);
      if (s.ph === 'one' || s.ph === 'back') return lsView(s.ls);
      return ptS(p.x0, p.y0); },
    moves: function (s) { var p = s._p, M = [], E = s.E;
      if (s.ph === 'sys') {
        var cancel = false;
        [0, 1].forEach(function (vi) { var c1 = E[0][vi], c2 = E[1][vi], ov = 1 - vi;
          if (c1 === -c2) { cancel = true; var K = E[0][ov] + E[1][ov], N = E[0][2] + E[1][2];
            M.push(ok('Add the equations: the ' + VN[vi] + ' terms cancel', { ph: 'one', ls: LS([Xt(K)], mkSide(0, N), '=', VN[ov]), _p: p }, coef(c1, VN[vi]) + ' + ' + px(c2, VN[vi]) + ' = 0, so ' + VN[vi] + ' is gone. ' + coef(E[0][ov], VN[ov]) + ' + ' + px(E[1][ov], VN[ov]) + ' = ' + coef(K, VN[ov]) + ', and ' + mn(E[0][2]) + ' + ' + par(E[1][2]) + ' = ' + mn(N) + '.', 'add')); }
          if (c1 === c2) { cancel = true; var K2 = E[0][ov] - E[1][ov], N2 = E[0][2] - E[1][2];
            M.push(ok('Subtract the equations (first minus second): the ' + VN[vi] + ' terms cancel', { ph: 'one', ls: LS([Xt(K2)], mkSide(0, N2), '=', VN[ov]), _p: p }, coef(c1, VN[vi]) + ' − ' + px(c2, VN[vi]) + ' = 0. Subtract EVERY term: ' + coef(E[0][ov], VN[ov]) + ' − ' + px(E[1][ov], VN[ov]) + ' = ' + coef(K2, VN[ov]) + ', and ' + mn(E[0][2]) + ' − ' + par(E[1][2]) + ' = ' + mn(N2) + '.', 'add'));
            M.push(no('Add the equations: the ' + VN[vi] + ' terms cancel', coef(c1, VN[vi]) + ' + ' + px(c2, VN[vi]) + ' = ' + coef(2 * c1, VN[vi]) + ', not 0. The numbers are the SAME, so subtract instead.')); }
          if (c1 === -c2) M.push(no('Subtract the equations', coef(c1, VN[vi]) + ' − ' + px(c2, VN[vi]) + ' = ' + coef(2 * c1, VN[vi]) + ', not 0. The numbers are OPPOSITES, so add instead.'));
        });
        if (!cancel) {
          [0, 1].forEach(function (vi) { var c1 = E[0][vi], c2 = E[1][vi];
            [[0, c1, c2], [1, c2, c1]].forEach(function (q) { var i = q[0], mine = q[1], other = q[2];
              if (other % mine !== 0) return; var f = -other / mine; if (Math.abs(f) < 2) return;
              var E2 = [E[0].slice(), E[1].slice()]; E2[i] = E2[i].map(function (v) { return v * f; }); var nt = ['', '']; nt[i] = '← × ' + par(f);
              M.push(ok('Multiply equation ' + (i + 1) + ' by ' + mn(f) + ' so the ' + VN[vi] + ' terms are opposites', { ph: 'sys', E: E2, note: nt, _p: p }, coef(mine, VN[vi]) + ' × ' + par(f) + ' = ' + coef(mine * f, VN[vi]) + ', the opposite of ' + coef(other, VN[vi]) + '. Multiply EVERY term, including the number after the equals sign: ' + mn(E[i][2]) + ' × ' + par(f) + ' = ' + mn(E[i][2] * f) + '.', 'mul'));
              M.push(no('Multiply only the left side of equation ' + (i + 1) + ' by ' + mn(f), 'The number on the right gets multiplied too. If you change only one side, the equation is no longer true.'));
            }); });
          M.push(no('Add the equations as they are', 'Nothing cancels yet: ' + coef(E[0][0] + E[1][0], 'x') + ' and ' + coef(E[0][1] + E[1][1], 'y') + ' would both still be there. Make one letter’s numbers opposites first.'));
        }
      } else if (s.ph === 'one') {
        if (!lsDone(s.ls)) return wrap(lsMoves(s.ls), function (t) { return { ph: 'one', ls: t, _p: p }; });
        var v1 = s.ls.v, val = lsVal(s.ls), vi1 = VN.indexOf(v1), v2 = VN[1 - vi1];
        [0, 1].forEach(function (i) { var e = p.E[i], known = e[vi1] * val, side = vi1 === 0 ? (known ? [Nt(known), Xt(e[1])] : [Xt(e[1])]) : (known ? [Xt(e[0]), Nt(known)] : [Xt(e[0])]);
          M.push(ok('Put ' + v1 + ' = ' + mn(val) + ' into equation ' + (i + 1), { ph: 'back', ls: LS(side, [Nt(e[2])], '=', v2), _p: p }, 'Either ORIGINAL equation works. ' + mn(e[vi1]) + ' × ' + par(val) + ' = ' + mn(known) + '. Now solve for ' + v2 + '.', 'b' + (i + 1))); });
        M.push(no('Stop: ' + v1 + ' = ' + mn(val) + ' is the answer', 'A system’s answer is a POINT. Plug in to find ' + v2 + ' too.'));
      } else if (s.ph === 'back') {
        if (!lsDone(s.ls)) return wrap(lsMoves(s.ls), function (t) { return { ph: 'back', ls: t, _p: p }; });
        var e1 = p.E[0], e2 = p.E[1];
        M.push(ok('Write the answer as an ordered pair (x, y)', { ph: 'pt', _p: p }, 'Check in both equations: ' + mn(e1[0]) + '(' + mn(p.x0) + ') + ' + par(e1[1]) + '(' + mn(p.y0) + ') = ' + mn(e1[2]) + ' ✓ and ' + mn(e2[0]) + '(' + mn(p.x0) + ') + ' + par(e2[1]) + '(' + mn(p.y0) + ') = ' + mn(e2[2]) + ' ✓.', 'pt'));
        if (p.x0 !== p.y0) M.push(no('Write it as ' + ptS(p.y0, p.x0), 'An ordered pair is (x, y): x always comes first.'));
        else M.push(no('Write just the number ' + mn(p.x0), 'The answer to a system is a POINT with both an x and a y: ' + ptS(p.x0, p.y0) + '.'));
      }
      return M; },
    done: function (s) { return s.ph === 'pt'; } };

  /* =====================================================================================================
     6.1 EXPONENT RULES: (c1 x^a y^b)^n · c2 x^d y^e ÷ (c3 x^f y^g) — power first or divide first
     ===================================================================================================== */
  function mono(c, x, y) { var v = (x ? 'x' + sup(x) : '') + (y ? 'y' + sup(y) : ''); return c === 1 && v ? v : c === -1 && v ? '−' + v : mn(c) + v; }
  S.expo = { id: 'expo', name: 'Simplify with Exponent Rules', u: 6, lesson: '6.1', blurb: 'Power, multiply, divide: more than one order works.', goal: 'Simplify.',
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
     7.2 MULTIPLY BINOMIALS: distribute (with arrows), FOIL, or a box. Squares too.
     ===================================================================================================== */
  function bin(a, b) { return '(' + lin(a, b) + ')'; }
  function boxTable(a, b, c, d) {
    var cl = 'border:2px solid #4fd1c5;padding:6px 12px;text-align:center', hd = 'padding:4px 10px;color:#ffe49a;text-align:center';
    return '<table style="border-collapse:collapse;margin:4px auto;font-size:.9em"><tr><td></td><td style="' + hd + '">' + coef(c, 'x') + '</td><td style="' + hd + '">' + mn(d) + '</td></tr>' +
      '<tr><td style="' + hd + '">' + coef(a, 'x') + '</td><td style="' + cl + '">' + coef(a * c, 'x²') + '</td><td style="' + cl + '">' + coef(a * d, 'x') + '</td></tr>' +
      '<tr><td style="' + hd + '">' + mn(b) + '</td><td style="' + cl + '">' + coef(b * c, 'x') + '</td><td style="' + cl + '">' + mn(b * d) + '</td></tr></table>';
  }
  S.binom = { id: 'binom', name: 'Multiply Two Binomials', u: 7, lesson: '7.2', blurb: 'Every term times every term: distribute, FOIL, or a box. Then combine like terms.', goal: 'Multiply and simplify.',
    gen: function () { var sq = Math.random() < 0.25, a = pick([1, 1, 1, 2, 3]), b = nz(-7, 7), c = sq ? a : pick([1, 1, 2]), d = sq ? b : nz(-7, 7); return { st: sq ? 9 : 0, a: a, b: b, c: c, d: d }; },
    pref: ['wr', 'split', 'dist', 'comb', 'foil', 'box', 'pat'],
    view: function (s) { var a = s.a, b = s.b, c = s.c, d = s.d;
      if (s.st === 9) return bin(a, b) + '²';
      if (s.st === 0) return bin(a, b) + bin(c, d);
      if (s.st === 1) { var inner = dts([[c, 'x'], [d, '']]); return df(coef(a, 'x'), inner) + (b < 0 ? ' − ' + df(String(-b), inner) : ' + ' + df(String(b), inner)); }
      if (s.st === 4) return boxTable(a, b, c, d);
      if (s.st === 2) return terms([[a * c, 'x²'], [a * d, 'x'], [b * c, 'x'], [b * d, '']]);
      return poly([a * c, a * d + b * c, b * d]); },
    moves: function (s) { var a = s.a, b = s.b, c = s.c, d = s.d, M = [], o = function (st) { return { st: st, a: a, b: b, c: c, d: d }; }, fin = poly([a * c, a * d + b * c, b * d]);
      if (s.st === 9) {
        M.push(ok('Write it as ' + bin(a, b) + bin(a, b), o(0), 'Squaring means multiplying by itself. Writing it twice shows every term you need to multiply.', 'wr'));
        M.push(ok('Use the pattern (a + b)² = a² + 2ab + b²', o(3), 'First squared: ' + coef(a * a, 'x²') + '. Twice the product: 2 × ' + coef(a, 'x') + ' × ' + par(b) + ' = ' + coef(2 * a * b, 'x') + '. Last squared: ' + par(b) + '² = ' + b * b + '.', 'pat'));
        M.push(no('Square each term: ' + poly([a * a, 0, b * b]), 'A squared binomial has a MIDDLE term. ' + bin(a, b) + bin(a, b) + ' also gives ' + coef(a * b, 'x') + ' + ' + px(a * b, 'x') + ' = ' + coef(2 * a * b, 'x') + '.'));
      } else if (s.st === 0) {
        M.push(ok('Split it: each term of ' + bin(a, b) + ' times ' + bin(c, d), o(1), 'Every term in the first binomial multiplies the WHOLE second binomial: ' + coef(a, 'x') + ' times it, and ' + mn(b) + ' times it.', 'split'));
        M.push(ok('FOIL: First, Outer, Inner, Last', o(2), 'First ' + coef(a, 'x') + ' · ' + coef(c, 'x') + ' = ' + coef(a * c, 'x²') + '. Outer ' + coef(a, 'x') + ' · ' + par(d) + ' = ' + coef(a * d, 'x') + '. Inner ' + par(b) + ' · ' + coef(c, 'x') + ' = ' + coef(b * c, 'x') + '. Last ' + par(b) + ' · ' + par(d) + ' = ' + mn(b * d) + '.', 'foil'));
        M.push(ok('Use a box (area model)', o(4), 'Write one binomial across the top and one down the side. Each box is its row times its column.', 'box'));
        M.push(no('Multiply first times first and last times last: ' + poly([a * c, 0, b * d]), 'That skips the Outer and Inner products. Every term multiplies every term: there are 4 products.'));
      } else if (s.st === 1) {
        M.push(ok('Distribute both', o(2), coef(a, 'x') + ' × ' + coef(c, 'x') + ' = ' + coef(a * c, 'x²') + ', ' + coef(a, 'x') + ' × ' + par(d) + ' = ' + coef(a * d, 'x') + ', ' + mn(b) + ' × ' + coef(c, 'x') + ' = ' + coef(b * c, 'x') + ', ' + mn(b) + ' × ' + par(d) + ' = ' + mn(b * d) + '.', 'dist', null, true));
        M.push(no('Multiply ' + mn(b) + ' by ' + coef(c, 'x') + ' only', 'The ' + mn(b) + ' multiplies BOTH terms in the parentheses: ' + mn(b) + ' × ' + par(d) + ' = ' + mn(b * d) + ' too.'));
      } else if (s.st === 4) {
        M.push(ok('Add up the four boxes and combine like terms', o(3), 'The two middle boxes are like terms: ' + coef(a * d, 'x') + ' + ' + px(b * c, 'x') + ' = ' + coef(a * d + b * c, 'x') + (a * d + b * c === 0 ? ' (they cancel!)' : '') + '.', 'comb'));
        M.push(no('Add only the corner boxes', 'All four boxes are part of the area. Add every box.'));
      } else if (s.st === 2) {
        M.push(ok('Combine like terms: the two x terms', o(3), coef(a * d, 'x') + ' + ' + px(b * c, 'x') + ' = ' + coef(a * d + b * c, 'x') + '.' + (a * d + b * c === 0 ? ' They cancel, so there is no x term.' : '') + ' Answer: ' + fin + '.', 'comb'));
        M.push(no('Combine ' + coef(a * c, 'x²') + ' and ' + coef(a * d, 'x'), 'x² and x are NOT like terms. Only the two x terms combine.'));
      }
      return M; },
    done: function (s) { return s.st === 3; } };

  /* =====================================================================================================
     7.4 FACTOR OUT THE GCF: take out the greatest common factor (all at once, or a piece at a time)
     ===================================================================================================== */
  function xpow(p) { return p === 0 ? '' : p === 1 ? 'x' : 'x' + sup(p); }
  function pterms(t) { return terms(t.map(function (u) { return [u[0], xpow(u[1])]; })); }
  function gfOut(c, p) { return (c === 1 && p ? '' : String(c)) + xpow(p); }
  S.gcfx = { id: 'gcfx', name: 'Factor Out the GCF', u: 7, lesson: '7.4', blurb: 'Find the biggest number and the smallest power of x that every term shares. Take it out front.', goal: 'Factor out the greatest common factor.',
    gen: function () { var G = pick([2, 3, 4, 5, 6, 8]), P = pick([0, 1, 1, 2, 3]), inner;
      for (;;) { var n = pick([2, 3, 3]), pw = n === 2 ? pick([[1, 0], [2, 0], [3, 1], [2, 1]]) : pick([[2, 1, 0], [3, 2, 0], [3, 1, 0], [4, 2, 1]]);
        inner = pw.map(function (p, i) { return [i === 0 ? rint(1, 5) : nz(-7, 7), p]; }); if (gcdN(inner.map(function (u) { return u[0]; })) === 1 && inner[inner.length - 1][1] === 0) break; }
      return { c: 1, p: 0, t: inner.map(function (u) { return [u[0] * G, u[1] + P]; }) }; },
    pref: ['all', 'num', 'xp', 'small'],
    view: function (s) { var out = gfOut(s.c, s.p); return s.c === 1 && !s.p ? pterms(s.t) : out + '(' + pterms(s.t) + ')'; },
    moves: function (s) { var M = [], G = gcdN(s.t.map(function (u) { return u[0]; })), P = Math.min.apply(null, s.t.map(function (u) { return u[1]; })), Pmax = Math.max.apply(null, s.t.map(function (u) { return u[1]; }));
      function take(g, p) { return { c: s.c * g, p: s.p + p, t: s.t.map(function (u) { return [u[0] / g, u[1] - p]; }) }; }
      function mt(c, p) { return p ? coef(c, xpow(p)) : mn(c); }
      function each(g, p) { return s.t.map(function (u) { return mt(u[0], u[1]) + ' ÷ ' + gfOut(g, p) + ' = ' + mt(u[0] / g, u[1] - p); }).join(', '); }
      if (G > 1 && P > 0) M.push(ok('Take out ' + gfOut(G, P) + ' (the whole GCF)', take(G, P), 'Every number divides by ' + G + ', and every term has at least ' + xpow(P) + '. Divide each term: ' + each(G, P) + '.', 'all'));
      if (G > 1) M.push(ok('Take out ' + G, take(G, 0), G + ' is the biggest number that divides ' + s.t.map(function (u) { return mn(u[0]); }).join(', ') + '. ' + each(G, 0) + '.', 'num'));
      if (G > 1) { var sm = 0; for (var f = 2; f < G; f++) if (G % f === 0) { sm = f; break; }
        if (sm) M.push(ok('Take out ' + sm, take(sm, 0), sm + ' is a common factor, but not the greatest one. ' + (G / sm) + ' still divides every term inside, so you will need another step.', 'small')); }
      if (P > 0) M.push(ok('Take out ' + xpow(P), take(1, P), 'Every term has at least ' + xpow(P) + ': use the SMALLEST power. Subtract ' + P + ' from each exponent.', 'xp'));
      if (Pmax > P && P >= 0 && Pmax > 1) M.push(no('Take out ' + xpow(Pmax), 'Only the SMALLEST power is in every term. ' + pterms([s.t[s.t.length - 1]]) + ' does not have ' + xpow(Pmax) + '.'));
      var bad = 0; [2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function (d) { if (!bad && s.t[0][0] % d === 0 && G % d) bad = d; });
      if (bad) M.push(no('Take out ' + bad, bad + ' does not divide every term evenly. A GCF has to go into ALL the terms.'));
      if (!M.some(function (m) { return !m.ok; })) M.push(no('Take out ' + xpow(Pmax + 1), 'No term has ' + xpow(Pmax + 1) + '. A common factor has to be in every term.'));
      return M; },
    done: function (s) { return gcdN(s.t.map(function (u) { return u[0]; })) === 1 && Math.min.apply(null, s.t.map(function (u) { return u[1]; })) === 0; } };

  /* =====================================================================================================
     7.5 / 7.6 FACTOR A TRINOMIAL: GCF first, then two numbers (a = 1) or split the middle (a > 1)
     states: ex {g,A,B,C} · split {g,A,p,q,C} · grp {g,G} · fac {g,m1,u1,m2,u2}
     ===================================================================================================== */
  function intFactors(A, B, C) {      // A x² + Bx + C = (m1 x + u1)(m2 x + u2) with whole numbers (A > 0, gcd 1)
    if (C === 0) return [1, 0, A, B];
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
  function gpre(g) { return g > 1 ? String(g) : ''; }
  function facRow(s) { var f1 = '(' + lin(s.m1, s.u1) + ')', f2 = '(' + lin(s.m2, s.u2) + ')'; return gpre(s.g) + (f1 === f2 ? f1 + '²' : f1 + f2); }
  function FXView(s) {
    if (s.t === 'ex') return s.g > 1 ? s.g + '(' + poly([s.A, s.B, s.C]) + ')' : poly([s.A, s.B, s.C]);
    if (s.t === 'split') return gpre(s.g) + (s.g > 1 ? '(' : '') + terms([[s.A, 'x²'], [s.p, 'x'], [s.q, 'x'], [s.C, '']]) + (s.g > 1 ? ')' : '');
    if (s.t === 'grp') { var G = s.G; return gpre(s.g) + (s.g > 1 ? '[' : '') + coef(G.g1, 'x') + '(' + lin(G.m, G.u) + ')' + (G.w < 0 ? ' − ' + (-G.w) : ' + ' + G.w) + '(' + lin(G.m, G.u) + ')' + (s.g > 1 ? ']' : ''); }
    return facRow(s);
  }
  function FXMoves(s) {
    var M = [];
    if (s.t === 'ex') {
      var gg = gcdN([s.A, s.B, s.C]);
      if (gg > 1) { M.push(ok('Factor out the GCF, ' + gg, { t: 'ex', g: s.g * gg, A: s.A / gg, B: s.B / gg, C: s.C / gg }, 'Every term divides by ' + gg + ': ' + [s.A, s.B, s.C].filter(function (v) { return v; }).map(function (v) { return mn(v) + ' ÷ ' + gg + ' = ' + mn(v / gg); }).join(', ') + '. Smaller numbers are easier to factor, and the GCF stays in the answer.', 'gcf'));
        M.push(no('Factor the trinomial right away', 'Take out the GCF ' + gg + ' first. It makes the numbers smaller, and the answer is not completely factored without it.')); return M; }
      var sqA = isSq(s.A) && s.A > 1, dos = s.B === 0 && s.C < 0 && isSq(s.A) && isSq(-s.C);
      if (dos) { var ra = Math.sqrt(s.A), rc = Math.sqrt(-s.C);
        M.push(ok('Use the difference of squares: a² − b² = (a + b)(a − b)', { t: 'fac', g: s.g, m1: ra, u1: rc, m2: ra, u2: -rc }, coef(s.A, 'x²') + ' = (' + coef(ra, 'x') + ')² and ' + (-s.C) + ' = ' + rc + '². So it is (' + lin(ra, rc) + ')(' + lin(ra, -rc) + ').', 'dos')); }
      if (s.A === 1) { var f = intFactors(1, s.B, s.C);
        M.push(ok('Find two numbers that multiply to ' + mn(s.C) + ' and add to ' + mn(s.B), { t: 'fac', g: s.g, m1: 1, u1: f[1], m2: 1, u2: f[3] }, mn(f[1]) + ' × ' + par(f[3]) + ' = ' + mn(s.C) + ' and ' + mn(f[1]) + ' + ' + par(f[3]) + ' = ' + mn(s.B) + '. Check by FOIL: (' + lin(1, f[1]) + ')(' + lin(1, f[3]) + ') = ' + poly([1, s.B, s.C]) + ' ✓', 'factor'));
        var wrongP = null; for (var u = 1; u <= Math.abs(s.C); u++) { if (s.C % u) continue; [[u, s.C / u], [-u, -s.C / u]].forEach(function (pq) { if (!wrongP && pq[0] + pq[1] !== s.B && pq[0] !== f[1] && pq[0] !== f[3]) wrongP = pq; }); }
        if (wrongP) M.push(no('Use ' + mn(wrongP[0]) + ' and ' + mn(wrongP[1]) + ': (' + lin(1, wrongP[0]) + ')(' + lin(1, wrongP[1]) + ')', mn(wrongP[0]) + ' × ' + par(wrongP[1]) + ' = ' + mn(s.C) + ' ✓, but ' + mn(wrongP[0]) + ' + ' + par(wrongP[1]) + ' = ' + mn(wrongP[0] + wrongP[1]) + ', not ' + mn(s.B) + ' ✗. The pair must do BOTH.'));
        if (s.B === 0) M.push(no('Write it as (' + lin(1, -Math.abs(f[1])) + ')(' + lin(1, -Math.abs(f[1])) + ')', 'That gives ' + poly([1, -2 * Math.abs(f[1]), f[1] * f[1]]) + ', with a middle term and a + at the end. For ' + poly([1, 0, s.C]) + ' the signs must be different: one +, one −.'));
        if (s.B !== 0) M.push(no('Use ' + mn(-f[1]) + ' and ' + mn(-f[3]) + ': (' + lin(1, -f[1]) + ')(' + lin(1, -f[3]) + ')', 'Check the signs: ' + mn(-f[1]) + ' + ' + par(-f[3]) + ' = ' + mn(-s.B) + ', not ' + mn(s.B) + '.'));
      } else {
        var pq = splitPQ(s.A, s.B, s.C);
        if (pq) M.push(ok('Split the middle: find two numbers that multiply to a·c = ' + mn(s.A * s.C) + ' and add to b = ' + mn(s.B), { t: 'split', g: s.g, A: s.A, p: pq[0], q: pq[1], C: s.C }, 'a·c = ' + s.A + ' × ' + par(s.C) + ' = ' + mn(s.A * s.C) + '. The numbers ' + mn(pq[0]) + ' and ' + mn(pq[1]) + ' multiply to that and add to ' + mn(s.B) + ', so ' + coef(s.B, 'x').replace(/^$/, '0x') + ' becomes ' + coef(pq[0], 'x') + ' + ' + px(pq[1], 'x') + '.', 'factor'));
        M.push(no('Find two numbers that multiply to ' + mn(s.C) + ' and add to ' + mn(s.B), 'That shortcut only works when a = 1. Here a = ' + s.A + ', so use a·c = ' + mn(s.A * s.C) + ' to split the middle.'));
        if (sqA && !dos) M.push(no('Write it as (' + coef(Math.sqrt(s.A), 'x') + ' + ?)²', 'That pattern only works when the last term is a perfect square and the middle term is twice the product. Split the middle instead.'));
      }
    } else if (s.t === 'split') {
      var G = grouping(s.A, s.p, s.q, s.C);
      M.push(ok('Group in pairs and take out each pair’s GCF', { t: 'grp', g: s.g, G: G }, '(' + terms([[s.A, 'x²'], [G.first, 'x']]) + ') has ' + coef(G.g1, 'x') + ' in common; (' + terms([[G.second, 'x'], [s.C, '']]) + ') has ' + mn(G.w) + ' in common. Both leave (' + lin(G.m, G.u) + ').', 'factor'));
      M.push(no('Take out an x from all four terms', 'The last term, ' + mn(s.C) + ', has no x. Group the terms in pairs instead.'));
    } else if (s.t === 'grp') {
      var H = s.G;
      M.push(ok('Factor out the shared (' + lin(H.m, H.u) + ')', { t: 'fac', g: s.g, m1: H.g1, u1: H.w, m2: H.m, u2: H.u }, 'Both parts have (' + lin(H.m, H.u) + '). Take it out once; what is left, ' + coef(H.g1, 'x') + (H.w < 0 ? ' − ' + (-H.w) : ' + ' + H.w) + ', is the other factor.', 'factor'));
      M.push(no('Keep both copies: (' + lin(H.g1, H.w) + ')(' + lin(H.m, H.u) + ')(' + lin(H.m, H.u) + ')', 'The shared binomial comes out only ONCE, like a common factor.'));
    }
    return M;
  }
  function fxSkill(o) { return { id: o.id, name: o.name, u: 7, lesson: o.lesson, blurb: o.blurb, goal: 'Factor completely.', gen: o.gen, pref: ['gcf', 'factor', 'dos'], view: FXView, moves: FXMoves, done: function (s) { return s.t === 'fac'; } }; }
  S.fact1x = fxSkill({ id: 'fact1x', name: 'Factor x² + bx + c', lesson: '7.5', blurb: 'Find two numbers that multiply to c and add to b.',
    gen: function () { var r1 = nz(-9, 9), r2 = nz(-9, 9), g = Math.random() < 0.25 ? pick([2, 3]) : 1; return { t: 'ex', g: 1, A: g, B: g * (r1 + r2), C: g * r1 * r2 }; } });
  S.splitx = fxSkill({ id: 'splitx', name: 'Factor ax² + bx + c', lesson: '7.6', blurb: 'GCF first. Then a·c, split the middle, and factor by grouping. Special cases too.',
    gen: function () { var k = Math.random();
      if (k < 0.2) { var a = pick([4, 9, 25, 1]), c = pick([1, 4, 9, 16, 25, 36, 49]); return { t: 'ex', g: 1, A: a, B: 0, C: -c }; }
      if (k < 0.32) { var g = pick([2, 3, 5]), r1 = nz(-6, 6), r2 = nz(-6, 6); return { t: 'ex', g: 1, A: g, B: g * (r1 + r2), C: g * r1 * r2 }; }
      for (;;) { var m = pick([2, 3, 5, 2, 4]), u = nz(-7, 7), n = pick([1, 1, 2, 3]), v = nz(-6, 6); if (gcd(m, u) !== 1 || gcd(n, v) !== 1) continue; var A = m * n, B = m * v + n * u, C = u * v; if (!B || gcdN([A, B, C]) > 1) continue; return { t: 'ex', g: 1, A: A, B: B, C: C }; } } });

  /* =====================================================================================================
     QUADRATIC EQUATIONS (Unit 8): factoring, GCF, split the middle, the square root method, and the formula. REAL answers only.
     States: eq {A,B,C,D}: Ax² + Bx + C = D · vx {a,h,k,d}: a(x − h)² + k = d · iso {a,h,R}: a(x − h)² = R · pm {h,R,simp,mv}: x − h = ±√R
     split {A,p,q,C} · fac {g,m1,u1,m2,u2} · zp (same) · dsc · qf1 {A,B,C} · qf2 {A,B,Dc} · qf3 {nB,ra,rb,den} · ans {txt} · none
     ===================================================================================================== */
  function E(A, B, C, D) { return { t: 'eq', A: A, B: B, C: C, D: D }; }
  function eqLine(s) { return poly([s.A, s.B, s.C]) + ' = ' + mn(s.D); }
  function ansTxt(vals) { return vals.map(function (v) { return 'x = ' + v; }).filter(function (v, k, a) { return a.indexOf(v) === k; }).join(' or '); }
  var NONE = { t: 'none' };
  function QuadView(s) {
    switch (s.t) {
      case 'eq': return eqLine(s);
      case 'vx': return coef(s.a, '(' + xh(s.h) + ')²') + plusK(s.k) + ' = ' + mn(s.d);
      case 'iso': return coef(s.a, s.h ? '(' + xh(s.h) + ')²' : 'x²') + ' = ' + mn(s.R);
      case 'pm': var r = s.simp ? simpRoot(s.R) : '√' + s.R;
        return s.mv || !s.h ? 'x = ' + (s.h ? mn(s.h) + ' ± ' : '±') + r : xh(s.h) + ' = ±' + r;
      case 'split': return terms([[s.A, 'x²'], [s.p, 'x'], [s.q, 'x'], [s.C, '']]) + ' = 0';
      case 'fac': return (s.g > 1 ? s.g : '') + '(' + lin(s.m1, s.u1) + ')(' + lin(s.m2, s.u2) + ') = 0';
      case 'zp': return lin(s.m1, s.u1) + ' = 0 &nbsp;or&nbsp; ' + lin(s.m2, s.u2) + ' = 0';
      case 'dsc': return eqLine(E(s.A, s.B, s.C, 0)) + '<br>b² − 4ac = ' + mn(s.B * s.B - 4 * s.A * s.C);
      case 'qf1': return 'x = ' + fr('−' + par(s.B) + ' ± √(' + par(s.B) + '² − 4' + '(' + mn(s.A) + ')(' + mn(s.C) + '))', '2(' + mn(s.A) + ')');
      case 'qf2': return 'x = ' + fr((s.B ? mn(-s.B) + ' ' : '') + '± √' + (s.Dc < 0 ? '(' + mn(s.Dc) + ')' : s.Dc), String(2 * s.A));
      case 'qf3': var top = (s.nB ? mn(s.nB) + ' ± ' : '±') + rootPart(s.ra, s.rb); return 'x = ' + (s.den === 1 ? top : fr(top, String(s.den)));
      case 'none': return 'No real solutions';
      case 'ans': return s.txt;
    }
    return '';
  }
  function QuadMoves(s) {
    var M = [];
    if (s.t === 'eq') {
      var g = gcdN([s.A, s.B, s.C, s.D]), disc = s.B * s.B - 4 * s.A * s.C;
      if (s.D !== 0) M.push(ok(s.D > 0 ? 'Subtract ' + s.D + ' from both sides' : 'Add ' + (-s.D) + ' to both sides', E(s.A, s.B, s.C - s.D, 0), 'MUST = 0! Factoring and the quadratic formula only work when one side is 0, so move the ' + mn(s.D) + ' over.', 'move', both(addOp(s.D))));
      if (g > 1) M.push(ok('Divide every term by ' + g, E(s.A / g, s.B / g, s.C / g, s.D / g), 'Every number shares the factor ' + g + ' (the GCF). Dividing both sides by it makes the numbers smaller, and the solutions stay the same.', 'gcf', both('÷ ' + g)));
      if (s.B === 0 && s.C !== 0) M.push(ok('Get x² alone: move the ' + mn(s.C) + ' to the other side', { t: 'iso', a: s.A, h: 0, R: s.D - s.C }, 'There is no x term, so the square root method is fastest. First get the squared part alone: ' + (s.C > 0 ? 'subtract ' + s.C : 'add ' + (-s.C)) + ' on both sides.', 'sqrt', both(addOp(s.C))));
      if (s.D === 0) {
        if (s.B !== 0 && isSq(disc)) {
          if (g === 1 && s.A === 1) { var f = intFactors(1, s.B, s.C); M.push(ok('Factor: find two numbers that multiply to ' + mn(s.C) + ' and add to ' + mn(s.B), { t: 'fac', g: 1, m1: 1, u1: f[1], m2: 1, u2: f[3] }, mn(f[1]) + ' × ' + par(f[3]) + ' = ' + mn(s.C) + ' and ' + mn(f[1]) + ' + ' + par(f[3]) + ' = ' + mn(s.B) + ', so the factors are (' + lin(1, f[1]) + ')(' + lin(1, f[3]) + ').', 'factor')); }
          else if (g > 1 && s.A === g) { var f2 = intFactors(1, s.B / g, s.C / g); M.push(ok('Factor out the GCF ' + g + ', then factor what is left', { t: 'fac', g: g, m1: 1, u1: f2[1], m2: 1, u2: f2[3] }, 'Take out ' + g + ': ' + g + '(' + poly([1, s.B / g, s.C / g]) + '). Then two numbers multiply to ' + mn(s.C / g) + ' and add to ' + mn(s.B / g) + ': ' + mn(f2[1]) + ' and ' + mn(f2[3]) + '.', 'factor')); }
          else if (g === 1 && s.A !== 1 && s.A > 0) { var pq = splitPQ(s.A, s.B, s.C);
            if (pq) { M.push(ok('Split the middle: find two numbers that multiply to a·c = ' + mn(s.A * s.C) + ' and add to b = ' + mn(s.B), { t: 'split', A: s.A, p: pq[0], q: pq[1], C: s.C }, 'a·c = ' + s.A + ' × ' + par(s.C) + ' = ' + mn(s.A * s.C) + '. The numbers ' + mn(pq[0]) + ' and ' + mn(pq[1]) + ' multiply to that and add to ' + mn(s.B) + ', so ' + coef(s.B, 'x') + ' becomes ' + coef(pq[0], 'x') + ' + ' + px(pq[1], 'x') + '.', 'factor'));
              M.push(no('Find two numbers that multiply to ' + mn(s.C) + ' and add to ' + mn(s.B), 'That shortcut only works when a = 1. Here a = ' + s.A + ', so split the middle with a·c = ' + mn(s.A * s.C) + '.')); } }
          else if (g > 1) M.push(no('Factor it right away', 'Take out the GCF ' + g + ' first. Smaller numbers are much easier to factor.'));
        } else if (s.B !== 0 && g === 1) M.push(no('Factor it', 'This one doesn’t factor with whole numbers: b² − 4ac = ' + mn(disc) + ' is not a perfect square. Use the quadratic formula.'));
        if (s.B !== 0 && !isSq(disc)) M.push(ok('Find the discriminant b² − 4ac first', { t: 'dsc', A: s.A, B: s.B, C: s.C }, 'Working out b² − 4ac first tells you how many real answers there are: ' + par(s.B) + '² − 4(' + mn(s.A) + ')(' + mn(s.C) + ') = ' + mn(disc) + '. ' + (disc < 0 ? 'It is negative, so there are NO real solutions.' : 'It is positive but not a perfect square, so there are two real answers with a square root.'), 'disc'));
        if (s.B !== 0 || s.C !== 0) M.push(ok('Use the quadratic formula with a = ' + mn(s.A) + ', b = ' + mn(s.B) + ', c = ' + mn(s.C), { t: 'qf1', A: s.A, B: s.B, C: s.C }, 'The quadratic formula x = (−b ± √(b² − 4ac)) ÷ 2a works for every quadratic once it equals 0. Put the numbers in, with parentheses.', 'formula'));
      } else {
        if (s.B !== 0) M.push(no('Factor the left side and set each factor equal to ' + mn(s.D), 'MUST = 0! The zero product rule only works when one side is 0. Move the ' + mn(s.D) + ' first.'));
        if (s.B !== 0) M.push(no('Use the quadratic formula with c = ' + mn(s.C), 'Not yet: the formula needs the equation to equal 0. Right now the ' + mn(s.D) + ' on the right isn’t counted in c.'));
      }
      M.push(no('Divide both sides by x', 'Never divide by x: it can throw away a solution, and x would still be in the equation.'));
    } else if (s.t === 'vx') {
      if (s.k !== 0) M.push(ok(s.k > 0 ? 'Subtract ' + s.k + ' from both sides' : 'Add ' + (-s.k) + ' to both sides', { t: 'iso', a: s.a, h: s.h, R: s.d - s.k }, 'Undo the steps in reverse order: the ' + mn(s.k) + ' was added last, so it comes off first. That gets the squared part alone.', 'sqrt', both(addOp(s.k))));
      if (s.a !== 1) { if (s.k % s.a === 0 && s.d % s.a === 0) M.push(ok('Divide every term by ' + s.a, { t: 'vx', a: 1, h: s.h, k: s.k / s.a, d: s.d / s.a }, 'Every term divides evenly by ' + s.a + ', so this works too.', 'gcf', both('÷ ' + s.a)));
        else M.push(no('Divide both sides by ' + s.a + ' first', 'Reverse order of operations: undo the ' + mn(s.k) + ' first, then the × ' + s.a + '. Dividing now would make fractions.')); }
      M.push(no('Take the square root of both sides now', 'Get the squared part alone first. The ' + mn(s.k) + (s.a !== 1 ? ' and the ' + s.a : '') + ' are in the way.'));
    } else if (s.t === 'iso') {
      var sq = s.h ? '(' + xh(s.h) + ')²' : 'x²';
      if (s.a !== 1) { M.push(ok('Divide both sides by ' + s.a, { t: 'iso', a: 1, h: s.h, R: s.R / s.a }, 'The square is multiplied by ' + s.a + '. Divide to get it completely alone: ' + mn(s.R) + ' ÷ ' + s.a + ' = ' + mn(s.R / s.a) + '.', 'sqrt', both('÷ ' + s.a)));
        M.push(no('Take the square root of both sides', 'Get the square completely alone first: divide by ' + s.a + '.')); }
      else if (s.R < 0) { M.push(ok('Stop: there are no real solutions', NONE, 'A number times itself is never negative. So ' + sq + ' = ' + mn(s.R) + ' has no real solution.', 'fin'));
        M.push(no('Take the square root of both sides (with ±)', 'There is no real square root of a negative number: no real number squared gives ' + mn(s.R) + '.')); }
      else { M.push(ok('Take the square root of both sides (with ±)', { t: 'pm', h: s.h, R: s.R, simp: !needSimp(s.R), mv: false }, 'Undo a square with a square root. Two numbers square to ' + s.R + ' (a positive and a negative), so write ±.', 'sqrt', ['√', '±√']));
        M.push(no('Take the square root of both sides (positive only)', 'You lose an answer! A negative number squared is positive too, so ' + sq + ' = ' + s.R + ' has two solutions: write ±.')); }
    } else if (s.t === 'pm') {
      if (!s.simp) { var pp = sqParts(s.R), why = isSq(s.R) ? '√' + s.R + ' = ' + Math.sqrt(s.R) + ' because ' + Math.sqrt(s.R) + ' × ' + Math.sqrt(s.R) + ' = ' + s.R + '.' : s.R + ' = ' + pp[0] * pp[0] + ' × ' + pp[1] + ', and √' + pp[0] * pp[0] + ' = ' + pp[0] + ', so √' + s.R + ' = ' + simpRoot(s.R) + '.';
        M.push(ok('Simplify √' + s.R, { t: 'pm', h: s.h, R: s.R, simp: true, mv: s.mv }, why, 'simp')); }
      if (s.h && !s.mv) M.push(ok(s.h > 0 ? 'Add ' + s.h + ' to both sides' : 'Subtract ' + (-s.h) + ' from both sides', { t: 'pm', h: s.h, R: s.R, simp: s.simp, mv: true }, 'Get x alone: undo the ' + (s.h > 0 ? '− ' + s.h : '+ ' + (-s.h)) + '. The ± part stays as it is.', 'mvh', both(addOp(-s.h))));
      if (s.simp && (!s.h || s.mv) && isSq(s.R)) { var r0 = Math.sqrt(s.R); M.push(ok('Write the two answers (one with +, one with −)', { t: 'ans', txt: ansTxt([mn(s.h + r0), mn(s.h - r0)]) }, s.h ? mn(s.h) + ' + ' + r0 + ' = ' + mn(s.h + r0) + ' and ' + mn(s.h) + ' − ' + r0 + ' = ' + mn(s.h - r0) + '.' : '±' + r0 + ' means x = ' + r0 + ' or x = −' + r0 + '.' + (r0 === 0 ? ' (±0 is just 0: one answer.)' : ''), 'fin')); }
      if (s.h && !s.mv) M.push(no('Square both sides again', 'That undoes the step you just did. Keep going toward x alone.'));
      if (!M.some(function (m) { return !m.ok; })) M.push(no('Drop the ±', 'The ± gives the two answers. Without it you lose one.'));
    } else if (s.t === 'split') {
      var G = grouping(s.A, s.p, s.q, s.C);
      M.push(ok('Factor by grouping', { t: 'fac', g: 1, m1: G.g1, u1: G.w, m2: G.m, u2: G.u }, 'Group in pairs and take out what each pair shares: ' + coef(G.g1, 'x') + '(' + lin(G.m, G.u) + ')' + (G.w < 0 ? ' − ' + (-G.w) : ' + ' + G.w) + '(' + lin(G.m, G.u) + '). Both have (' + lin(G.m, G.u) + '), so it comes out: (' + lin(G.g1, G.w) + ')(' + lin(G.m, G.u) + ').', 'factor'));
      M.push(no('Take out an x from all four terms', 'The last term, ' + mn(s.C) + ', has no x. Group the terms in pairs instead.'));
    } else if (s.t === 'fac') {
      M.push(ok('Set each factor equal to 0', { t: 'zp', g: s.g, m1: s.m1, u1: s.u1, m2: s.m2, u2: s.u2 }, 'Zero product rule: if things multiply to 0, one of them must be 0.' + (s.g > 1 ? ' The ' + s.g + ' can never be 0, so it drops out.' : ''), 'zp'));
      M.push(no('Divide both sides by (' + lin(s.m1, s.u1) + ')', 'Dividing by a factor throws away the solution that makes it 0. Set each factor = 0 instead.'));
    } else if (s.t === 'zp') {
      M.push(ok('Solve each small equation', { t: 'ans', txt: ansTxt([frac(-s.u1, s.m1), frac(-s.u2, s.m2)]) }, (s.m1 === 1 ? lin(1, s.u1) + ' = 0 gives x = ' + mn(-s.u1) : lin(s.m1, s.u1) + ' = 0: ' + (s.u1 > 0 ? 'subtract ' + s.u1 : 'add ' + (-s.u1)) + ', then divide by ' + s.m1 + ' to get x = ' + frac(-s.u1, s.m1)) + '. ' + (s.m2 === 1 ? lin(1, s.u2) + ' = 0 gives x = ' + mn(-s.u2) : lin(s.m2, s.u2) + ' = 0 gives x = ' + frac(-s.u2, s.m2)) + '.', 'fin'));
      M.push(no('Stop: x = ' + frac(-s.u1, s.m1) + ' is the answer', 'There are TWO factors, so there can be two answers. Solve both small equations.'));
    } else if (s.t === 'dsc') {
      var Dd = s.B * s.B - 4 * s.A * s.C;
      if (Dd < 0) M.push(ok('Stop: the discriminant is negative, so there are no real solutions', NONE, 'The formula would need √(' + mn(Dd) + '), and no real number squared is negative. The parabola never touches the x-axis.', 'fin'));
      M.push(ok('Put a, b, and the discriminant into the formula', { t: 'qf2', A: s.A, B: s.B, Dc: Dd }, 'x = (−b ± √(b² − 4ac)) ÷ 2a with −b = ' + mn(-s.B) + ', b² − 4ac = ' + mn(Dd) + ', and 2a = ' + 2 * s.A + '.', 'formula'));
      M.push(no('Use the discriminant as the answer', 'The discriminant only tells you how many real answers there are. It goes under the square root in the formula.'));
    } else if (s.t === 'qf1') {
      var Dc = s.B * s.B - 4 * s.A * s.C;
      M.push(ok('Simplify inside the square root: b² − 4ac', { t: 'qf2', A: s.A, B: s.B, Dc: Dc }, par(s.B) + '² − 4(' + mn(s.A) + ')(' + mn(s.C) + ') = ' + s.B * s.B + (4 * s.A * s.C < 0 ? ' + ' + (-4 * s.A * s.C) : ' − ' + 4 * s.A * s.C) + ' = ' + mn(Dc) + '. ' + (Dc < 0 ? 'Negative: there will be no real solutions. ' : '') + 'Also −b = ' + mn(-s.B) + ' and 2a = ' + 2 * s.A + '.', 'formula'));
      M.push(no('Drop the ± and just use +', 'The ± gives the two answers. Without it you lose one of them.'));
    } else if (s.t === 'qf2') {
      if (s.Dc < 0) { M.push(ok('The number under the square root is negative: no real solutions', NONE, '√(' + mn(s.Dc) + ') is not a real number, because no real number squared is negative.', 'fin'));
        M.push(no('Take the square root of ' + (-s.Dc) + ' instead', 'You can’t just drop the minus sign. The discriminant is ' + mn(s.Dc) + ', so there are no real solutions.')); }
      else if (isSq(s.Dc)) { var rr = Math.sqrt(s.Dc);
        M.push(ok('Take the square root and write the two answers', { t: 'ans', txt: ansTxt([frac(-s.B + rr, 2 * s.A), frac(-s.B - rr, 2 * s.A)]) }, '√' + s.Dc + ' = ' + rr + '. Then (' + mn(-s.B) + ' + ' + rr + ') ÷ ' + 2 * s.A + ' = ' + frac(-s.B + rr, 2 * s.A) + ' and (' + mn(-s.B) + ' − ' + rr + ') ÷ ' + 2 * s.A + ' = ' + frac(-s.B - rr, 2 * s.A) + '.' + (rr === 0 ? ' The discriminant is 0, so there is just one answer.' : ''), 'fin')); }
      else { var q2 = sqParts(s.Dc);
        M.push(ok('Simplify the square root', { t: 'qf3', nB: -s.B, ra: q2[0], rb: q2[1], den: 2 * s.A }, q2[0] > 1 ? s.Dc + ' = ' + q2[0] * q2[0] + ' × ' + q2[1] + ', and √' + q2[0] * q2[0] + ' = ' + q2[0] + '. So √' + s.Dc + ' = ' + rootPart(q2[0], q2[1]) + '.' : '√' + s.Dc + ' has no perfect square factor, so it stays √' + s.Dc + '. (Your calculator can give decimals: x ≈ ' + (Math.round((-s.B + Math.sqrt(s.Dc)) / (2 * s.A) * 100) / 100) + ' and x ≈ ' + (Math.round((-s.B - Math.sqrt(s.Dc)) / (2 * s.A) * 100) / 100) + '.)', 'formula')); }
      if (s.Dc >= 0) M.push(no('Divide only the −b by 2a', 'The fraction bar is under the WHOLE top. Divide every term on top by ' + 2 * s.A + ', or leave it as one fraction.'));
    } else if (s.t === 'qf3') {
      var g3 = gcdN([s.nB, s.ra, s.den]);
      if (g3 > 1) { M.push(ok('Divide every term by ' + g3, { t: 'qf3', nB: s.nB / g3, ra: s.ra / g3, rb: s.rb, den: s.den / g3 }, mn(s.nB) + ', ' + s.ra + ', and ' + s.den + ' all share the factor ' + g3 + '. Divide every term on top and the bottom by ' + g3 + '.', 'red'));
        M.push(no('Divide only the first number on top by ' + s.den, 'Every term on top has to be divided, not just one. ' + g3 + ' goes into all of them.')); }
    }
    return M;
  }
  function QuadDone(s) {
    if (s.t === 'ans' || s.t === 'none') return true;
    if (s.t === 'pm') return s.simp && (!s.h || s.mv) && !isSq(s.R);
    if (s.t === 'qf3') return gcdN([s.nB, s.ra, s.den]) === 1;
    return false;
  }
  function quadSkill(o) { return { id: o.id, name: o.name, u: 8, lesson: o.lesson, blurb: o.blurb, goal: 'Solve for x.', gen: o.gen, pref: o.pref, view: QuadView, moves: QuadMoves, done: QuadDone }; }
  function genFactor1() { var r1 = nz(-7, 7), r2; do { r2 = nz(-7, 7); } while (r2 === r1 || r2 === -r1); var D = pick([0, 0, nz(-9, 9)]); return E(1, -(r1 + r2), r1 * r2 + D, D); }
  function genGcf() { var g = rint(2, 4), r1 = nz(-6, 6), r2; do { r2 = nz(-6, 6); } while (r2 === r1 || r2 === -r1); var D = pick([0, g * nz(-3, 3)]); return E(g, -g * (r1 + r2), g * r1 * r2 + D, D); }
  function genSplit() { for (;;) { var m = pick([2, 3, 5]), u = nz(-7, 7), v = nz(-6, 6); if (gcd(m, u) !== 1) continue; var B = m * v + u; if (!B) continue; var D = pick([0, 0, nz(-6, 6)]); return E(m, B, u * v + D, D); } }
  function genSqrt() {
    var r = rint(1, 6), kind = pick(['p', 'p', 'p', 'b', 'n']), R = kind === 'p' ? r * r : kind === 'b' ? r * r * pick([2, 3, 5]) : -r * r; if (kind === 'b' && r === 1) R = pick([8, 12, 18, 20, 27]);
    if (Math.random() < 0.5) { var a = pick([1, 2, 3]), h = nz(-6, 6), k = nz(-9, 9); return { t: 'vx', a: a, h: h, k: k, d: a * R + k }; }
    var A = pick([1, 2, 3]), C = nz(-12, 12); return E(A, 0, C, A * R + C);
  }
  function genFormula() { var want = pick(['irr', 'irr', 'irr', 'sq', 'sq', 'neg']);
    for (;;) { var A = pick([1, 1, 2, 3]), B = nz(-8, 8), C = nz(-6, 6), d = B * B - 4 * A * C; if (gcdN([A, B, C]) !== 1) continue;
      if ((want === 'irr' && d > 0 && !isSq(d)) || (want === 'sq' && isSq(d)) || (want === 'neg' && d < 0)) return E(A, B, C, 0); } }

  S.factor1 = quadSkill({ id: 'factor1', name: 'Solve by Factoring', lesson: '8.3', blurb: 'MUST = 0, then two numbers that multiply to c and add to b, then each factor = 0.', gen: genFactor1, pref: ['move', 'gcf', 'factor', 'zp', 'fin', 'sqrt', 'formula'] });
  S.gcf = quadSkill({ id: 'gcf', name: 'Factor Out the GCF, Then Solve', lesson: '8.3', blurb: 'Take out the greatest common factor first, then factor and solve.', gen: genGcf, pref: ['move', 'gcf', 'factor', 'zp', 'fin', 'formula'] });
  S.split = quadSkill({ id: 'split', name: 'Solve by Factoring When a Is Not 1', lesson: '8.3', blurb: 'a·c, split the middle term, factor by grouping, then each factor = 0.', gen: genSplit, pref: ['move', 'gcf', 'factor', 'zp', 'fin', 'formula'] });
  S.sqrt = quadSkill({ id: 'sqrt', name: 'The Square Root Method', lesson: '8.4', blurb: 'Get the square alone, take the root with ±, and simplify. A negative means no real solutions.', gen: genSqrt, pref: ['sqrt', 'move', 'gcf', 'simp', 'mvh', 'fin', 'factor', 'formula'] });
  S.formula = quadSkill({ id: 'formula', name: 'The Quadratic Formula', lesson: '8.5', blurb: 'Substitute, find the discriminant, simplify the root, reduce.', gen: genFormula, pref: ['move', 'gcf', 'formula', 'fin', 'red'] });
  S.best = quadSkill({ id: 'best', name: 'Choose the Best Method', lesson: '8.5', blurb: 'A mix: decide whether to factor, use square roots, or use the formula.', gen: function () { return pick([genFactor1, genGcf, genSplit, genSqrt, genFormula])(); }, pref: ['move', 'gcf', 'sqrt', 'factor', 'zp', 'simp', 'mvh', 'fin', 'formula', 'red'] });

  GEO.steps = S;
  GEO.stepsOrder = ['two', 'multi', 'both', 'literal', 'ineq', 'ineq2', 'absval', 'slope', 'pslope', 'stdform', 'subst', 'elim', 'expo', 'binom', 'gcfx', 'fact1x', 'splitx', 'factor1', 'gcf', 'split', 'sqrt', 'formula', 'best'];
  GEO.stepsLesson = { '1.3': 'two', '1.4': 'multi', '1.5': 'both', '1.6': 'literal', '2.2': 'ineq', '2.3': 'ineq2', '2.5': 'absval', '4.1': 'slope', '4.3': 'pslope', '4.4': 'stdform',
    '5.2': 'subst', '5.3': 'elim', '6.1': 'expo', '7.2': 'binom', '7.3': 'binom', '7.4': 'gcfx', '7.5': 'fact1x', '7.6': 'splitx', '8.3': 'factor1', '8.4': 'sqrt', '8.5': 'formula' };

  /* Engine and display: kit/steps-core.js (shared with /algebra2 and /geometry; layout from Colleen's sample, 2026-12-11). */
  GEO.stepsApi = window.STEPS;
  GEO.stepsRender = function (el, id, mode) { if (S[id]) window.STEPS.render(el, S[id], mode || 'show'); else el.innerHTML = ''; };
})();
