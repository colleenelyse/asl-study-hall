/* Calc: the math engine. No page code here, so it can be tested with node (test/engine.test.js).
   An expression is a "row": an array of tokens. A token is a string ('7', '+', 'sin', 'x') or a box
   { t: 'frac' | 'sup' | 'sqrt' | 'root' | 'abs' | 'logb' | 'mixed' | 'sum', a: [rows] }.
   Exact answers are sums of terms: fraction × √r2 × ∛r3 × π^p × i^k. Anything else falls back to decimals. */
(function (root) {
'use strict';
class MathErr extends Error {}
const err = m => { throw new MathErr(m); };
const INEXACT = { inexact: true };
const inexact = () => { throw INEXACT; };

/* ---------- fractions (BigInt) ---------- */
const abs = n => n < 0n ? -n : n;
const gcd = (a, b) => { a = abs(a); b = abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
const LIM = 10n ** 80n;
function rat(n, d = 1n) {
  if (d === 0n) err('You can’t divide by 0.');
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d) || 1n; n /= g; d /= g;
  if (abs(n) > LIM || d > LIM) inexact();
  return [n, d];
}
const R0 = [0n, 1n], R1 = [1n, 1n];
const rAdd = (a, b) => rat(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const rMul = (a, b) => rat(a[0] * b[0], a[1] * b[1]);
const rDiv = (a, b) => rat(a[0] * b[1], a[1] * b[0]);
const rNeg = a => [-a[0], a[1]];
const rNum = a => Number(a[0]) / Number(a[1]);
const rInt = a => a[1] === 1n;
function rPow(a, n) {               // n: Number, a whole number
  if (n < 0) { if (a[0] === 0n) err('You can’t divide by 0.'); return rPow(rat(a[1], a[0]), -n); }
  const size = Math.max(String(abs(a[0])).length, String(a[1]).length);
  if (size * n > 400 && !(abs(a[0]) <= 1n && a[1] === 1n)) inexact();
  if (abs(a[0]) <= 1n && a[1] === 1n) return [n % 2 ? a[0] : a[0] * a[0], 1n];
  return rat(a[0] ** BigInt(n), a[1] ** BigInt(n));
}
function ratFromString(s) {         // '1.25', '.5', '3E-4'
  let [m, e] = s.split('E'); let [w, f] = m.split('.'); f = f || '';
  if (!(w + f)) err('Check the decimal point.');
  let r = rat(BigInt((w + f) || '0'), 10n ** BigInt(f.length));
  if (e) { const k = Number(e); if (Math.abs(k) > 70) inexact(); r = k >= 0 ? rMul(r, [10n ** BigInt(k), 1n]) : rDiv(r, [10n ** BigInt(-k), 1n]); }
  return r;
}
/* n = out^k × inside, with nothing left to pull out of inside */
function pull(n, k) {
  if (n === 0n) return [0n, 1n];
  const approx = BigInt(Math.round(Math.pow(Number(n), 1 / k)));
  for (const c of [approx - 1n, approx, approx + 1n]) if (c > 0n && c ** BigInt(k) === n) return [c, 1n];
  if (n > 1000000000000n) inexact();
  let m = Number(n), out = 1;
  for (let f = 2; f ** k <= m; f++) { const p = f ** k; while (m % p === 0) { m /= p; out *= f; } }
  return [BigInt(out), BigInt(m)];
}

/* ---------- exact values: { 'r2|r3|pi|i': fraction } ---------- */
const key = (r2, r3, p, i) => r2 + '|' + r3 + '|' + p + '|' + i;
const unkey = k => { const a = k.split('|'); return { r2: BigInt(a[0]), r3: BigInt(a[1]), p: +a[2], i: +a[3] }; };
const ONE = '1|1|0|0';
const eRat = r => r[0] === 0n ? {} : { [ONE]: r };
const eInt = n => eRat([BigInt(n), 1n]);
const asRat = e => { const ks = Object.keys(e); return !ks.length ? R0 : ks.length === 1 && ks[0] === ONE ? e[ONE] : null; };
const needRat = e => asRat(e) || inexact();
function eAdd(a, b) {
  const o = Object.assign({}, a);
  for (const k in b) { const s = o[k] ? rAdd(o[k], b[k]) : b[k]; if (s[0] === 0n) delete o[k]; else o[k] = s; }
  return o;
}
const eNeg = a => { const o = {}; for (const k in a) o[k] = rNeg(a[k]); return o; };
const eSub = (a, b) => eAdd(a, eNeg(b));
function termMul(k1, c1, k2, c2) {
  const a = unkey(k1), b = unkey(k2); let c = rMul(c1, c2);
  const g = gcd(a.r2, b.r2), r2 = (a.r2 / g) * (b.r2 / g); c = rMul(c, [g, 1n]);
  let r3 = a.r3 * b.r3; if (r3 !== 1n) { const [o, i] = pull(r3, 3); c = rMul(c, [o, 1n]); r3 = i; }
  let i = a.i + b.i; if (i === 2) { i = 0; c = rNeg(c); }
  if (r2 > 1000000000000n) inexact();
  return { [key(r2, r3, a.p + b.p, i)]: c };
}
function eMul(a, b) {
  let o = {}; const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length * kb.length > 60) inexact();
  for (const x of ka) for (const y of kb) o = eAdd(o, termMul(x, a[x], y, b[y]));
  return o;
}
function eInv(a) {
  const ks = Object.keys(a);
  if (!ks.length) err('You can’t divide by 0.');
  if (ks.length === 1) {
    const t = unkey(ks[0]); let c = rDiv(R1, a[ks[0]]);
    c = rDiv(c, [t.r2, 1n]);
    let o = { [key(t.r2, 1n, -t.p, t.i)]: t.i ? rNeg(c) : c };
    if (t.r3 !== 1n) { const [out, ins] = pull(t.r3 * t.r3, 3); o = eMul(o, { [key(1n, ins, 0, 0)]: rat(out, t.r3) }); }
    return o;
  }
  if (ks.length === 2) {              // multiply by the conjugate
    const [x, y] = ks, conj = { [x]: a[x], [y]: rNeg(a[y]) }, d = asRat(eMul(a, conj));
    if (d && d[0] !== 0n) return eMul(conj, eRat(rDiv(R1, d)));
  }
  inexact();
}
const eDiv = (a, b) => eMul(a, eInv(b));
function eRoot(a, k, env) {
  const ks = Object.keys(a);
  if (!ks.length) return {};
  if (ks.length > 1) inexact();
  const t = unkey(ks[0]); let c = a[ks[0]];
  if (t.r2 !== 1n || t.r3 !== 1n || t.i || t.p % k) inexact();
  let neg = c[0] < 0n, out;
  if (neg && k % 2 === 0) {
    if (!env || !env.complex) err(k === 2 ? 'The square root of a negative number is not a real number.' : 'An even root of a negative number is not a real number.');
    if (k !== 2) inexact();
  }
  const n = abs(c[0]), d = c[1];
  if (k === 2 || k === 3) {
    const [o, i] = pull(n * d ** BigInt(k - 1), k);
    out = { [k === 2 ? key(i, 1n, t.p / k, neg ? 1 : 0) : key(1n, i, t.p / k, 0)]: rat(o, d) };
    return neg && k === 3 ? eNeg(out) : out;
  }
  const [o1, i1] = pull(n, k), [o2, i2] = pull(d, k);
  if (i1 !== 1n || i2 !== 1n) inexact();
  return { [key(1n, 1n, t.p / k, 0)]: rat(neg ? -o1 : o1, o2) };
}
function ePow(a, r, env) {
  const zero = !Object.keys(a).length;
  if (r[0] === 0n) { if (zero) err('0 to the power 0 is undefined.'); return eInt(1); }
  if (zero) { if (r[0] < 0n) err('You can’t divide by 0.'); return {}; }
  if (!rInt(r)) {
    if (r[1] > 20n) inexact();
    return ePow(eRoot(a, Number(r[1]), env), [r[0], 1n], env);
  }
  if (abs(r[0]) > 2000n) { const q = asRat(a); if (q && abs(q[0]) === 1n && q[1] === 1n) return eInt(r[0] % 2n && q[0] < 0n ? -1 : 1); inexact(); }
  const n = Number(r[0]), q = asRat(a);
  if (q) return eRat(rPow(q, n));
  if (n < 0) return eInv(ePow(a, [-r[0], 1n], env));
  if (n > (Object.keys(a).length > 1 ? 12 : 60)) inexact();
  let o = eInt(1); for (let i = 0; i < n; i++) o = eMul(o, a);
  return o;
}
function eNum(e) {                    // to { re, im }
  let re = 0, im = 0;
  for (const k in e) {
    const t = unkey(k), v = rNum(e[k]) * Math.sqrt(Number(t.r2)) * Math.cbrt(Number(t.r3)) * Math.pow(Math.PI, t.p);
    if (t.i) im += v; else re += v;
  }
  return { re, im };
}
const sameE = (a, b) => !Object.keys(eSub(a, b)).length;

/* ---------- reading a row into a tree ---------- */
const VARS = ['x', 'y', 'n', 'a', 'b', 'c', 'h', 'k', 'm', 'A', 'B', 'C', 'D', 'M'];
const CALLS = ['f', 'g', 'p', 'q'];
const FUNCS = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'asin', 'acos', 'atan', 'ln', 'log', 'gcf', 'lcm'];
const RELS = ['=', '<', '>', '≤', '≥'];
const isDigit = t => typeof t === 'string' && t.length === 1 && t >= '0' && t <= '9';
function parse(row, opt = {}) {
  let i = 0;
  const T = row, box = t => t && typeof t === 'object';
  const sub = r => { if (!r.length) err('Fill in the empty box.'); return parse(r, { inner: true }); };
  const N = (k, a, b) => ({ k, a, b });
  function starts(t) { return t !== undefined && (isDigit(t) || t === '.' || t === '(' || t === 'π' || t === 'e' || t === 'i' || t === 'Ans' || VARS.includes(t) || CALLS.includes(t) || FUNCS.includes(t) || (box(t) && t.t !== 'sup')); }
  function expr() {
    let l = term();
    while (T[i] === '+' || T[i] === '-') {
      const op = T[i++], r = term();
      if (r.k === 'pct') l = N('mul', l, N(op === '+' ? 'add' : 'sub', num('1'), r));   // 50 + 10% = 55, the way a pocket calculator does it
      else l = N(op === '+' ? 'add' : 'sub', l, r);
    }
    return l;
  }
  function chain() {                  // left to right, no order of operations (an old-style 4-function calculator)
    let l = unary();
    while (['+', '-', '*', '/'].includes(T[i])) {
      const op = T[i++], r = unary();
      if (r.k === 'pct' && (op === '+' || op === '-')) l = N('mul', l, N(op === '+' ? 'add' : 'sub', num('1'), r));
      else l = N({ '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }[op], l, r);
    }
    return l;
  }
  function term() {
    let l = unary();
    for (;;) {
      if (T[i] === '*') { i++; l = N('mul', l, unary()); }
      else if (T[i] === '/') { i++; l = N('div', l, unary()); }
      else if (starts(T[i])) l = N('mul', l, perm());
      else return l;
    }
  }
  function unary() {
    if (T[i] === '-') { i++; return N('neg', unary()); }
    if (T[i] === '+') { i++; return unary(); }
    return perm();
  }
  function perm() {
    let l = post();
    while (T[i] === 'nPr' || T[i] === 'nCr') { const op = T[i++]; l = { k: 'fn', n: op, a: [l, post()] }; }
    return l;
  }
  function post() {
    let l = atom();
    for (;;) {
      if (box(T[i]) && T[i].t === 'sup') { l = N('pow', l, sub(T[i].a[0])); i++; }
      else if (T[i] === '!') { l = { k: 'fn', n: 'fact', a: [l] }; i++; }
      else if (T[i] === '%') { l = N('pct', l); i++; }
      else return l;
    }
  }
  const num = s => ({ k: 'num', s, dec: s.includes('.') });
  function args() {                   // after '('
    const a = [expr()];
    while (T[i] === ',') { i++; a.push(expr()); }
    if (T[i] === ')') i++; else if (i < T.length) err('Check the parentheses.');
    return a;
  }
  function atom() {
    const t = T[i];
    if (t === undefined) err(i === 0 ? 'Type something first.' : 'Something is missing at the end.');
    if (isDigit(t) || t === '.') {
      let s = '';
      while (isDigit(T[i]) || T[i] === '.') s += T[i++];
      if ((s.match(/\./g) || []).length > 1 || s === '.') err('Check the decimal point.');
      if (T[i] === 'E') {
        i++; let e = ''; if (T[i] === '-') { e = '-'; i++; } else if (T[i] === '+') i++;
        let d = ''; while (isDigit(T[i])) d += T[i++];
        if (!d) err('Type the power of 10 after EE.');
        return { k: 'num', s: s + 'E' + e + d, dec: true };
      }
      return num(s);
    }
    if (t === '(') { i++; const a = args(); if (a.length > 1) err('A comma doesn’t belong there.'); return a[0].k === 'pct' ? N('mul', a[0], num('1')) : a[0]; }
    if (box(t)) {
      if (t.t === 'sup') err('Type a number before the exponent.');
      i++;
      if (t.t === 'frac') return N('div', sub(t.a[0]), sub(t.a[1]));
      if (t.t === 'mixed') return N('add', sub(t.a[0]), N('div', sub(t.a[1]), sub(t.a[2])));
      if (t.t === 'sqrt') return N('root', sub(t.a[0]), num('2'));
      if (t.t === 'root') return N('root', sub(t.a[1]), sub(t.a[0]));
      if (t.t === 'abs') return { k: 'fn', n: 'abs', a: [sub(t.a[0])] };
      if (t.t === 'sum') return { k: 'sum', lo: sub(t.a[0]), hi: sub(t.a[1]), body: sub(t.a[2]) };
      if (t.t === 'logb') {
        if (T[i] !== '(') err('Type the number in parentheses after log.');
        i++; const a = args(); return { k: 'fn', n: 'logb', a: [a[0], sub(t.a[0])] };
      }
    }
    if (t === 'π' || t === 'e' || t === 'i') { i++; return { k: 'const', n: t }; }
    if (t === 'Ans') { i++; return { k: 'ans' }; }
    if (CALLS.includes(t)) {
      i++; if (T[i] !== '(') err('Type ' + t + '( and then the input.');
      i++; const a = args(); return { k: 'call', n: t, a: a[0] };
    }
    if (VARS.includes(t)) { i++; return { k: 'var', n: t }; }
    if (FUNCS.includes(t)) {
      i++; let p = null;
      if (box(T[i]) && T[i].t === 'sup') { p = T[i].a[0]; i++; }
      let a; if (T[i] === '(') { i++; a = args(); } else a = [post()];
      let n = t;
      if (p && p.length === 2 && p[0] === '-' && p[1] === '1' && ['sin', 'cos', 'tan'].includes(n)) { n = 'a' + n; p = null; }
      if ((n === 'gcf' || n === 'lcm') ? a.length < 2 : a.length > 1) err(n === 'gcf' || n === 'lcm' ? 'Type two numbers with a comma between them.' : 'A comma doesn’t belong there.');
      const f = { k: 'fn', n, a }; return p ? N('pow', f, sub(p)) : f;
    }
    if (t === ')') err('Check the parentheses.');
    if (RELS.includes(t)) err('An equals or inequality sign doesn’t belong there.');
    err('Something is missing before ' + ({ '*': '×', '/': '÷' }[t] || t) + '.');
  }
  if (!T.length) err('Type something first.');
  const out = opt.chain ? chain() : expr();
  if (i < T.length) err(T[i] === ')' ? 'Check the parentheses.' : 'Check what you typed near ' + (typeof T[i] === 'string' ? T[i] : 'the end') + '.');
  return out;
}

/* ---------- exact evaluation ---------- */
const S = { 0: eInt(0), 30: eRat([1n, 2n]), 45: { '2|1|0|0': [1n, 2n] }, 60: { '3|1|0|0': [1n, 2n] }, 90: eInt(1) };
function sinDeg(d) {                  // d: a fraction in degrees
  let n = ((d[0] % (360n * d[1])) + 360n * d[1]) % (360n * d[1]); const r = rat(n, d[1]);
  if (!rInt(r)) inexact();
  let a = Number(r[0]), s = 1; if (a >= 180) { a -= 180; s = -1; } if (a > 90) a = 180 - a;
  if (!S[a]) inexact();
  return s < 0 ? eNeg(S[a]) : S[a];
}
function toDeg(e, env) {
  if (env.deg) return needRat(e);
  const ks = Object.keys(e); if (!ks.length) return R0;
  if (ks.length === 1 && ks[0] === '1|1|1|0') return rMul(e[ks[0]], [180n, 1n]);
  inexact();
}
const fromDeg = (d, env) => env.deg ? eInt(d) : d === 0 ? {} : { '1|1|1|0': rat(BigInt(d), 180n) };
const TAN = [[0, eInt(0)], [30, { '3|1|0|0': [1n, 3n] }], [45, eInt(1)], [60, { '3|1|0|0': [1n, 1n] }]];
function trigE(n, e, env) {
  if (n === 'asin' || n === 'acos') {
    const q = eNum(e).re; if (Math.abs(q) > 1 + 1e-12) err((n === 'asin' ? 'sin⁻¹' : 'cos⁻¹') + ' only works for numbers from −1 to 1.');
    for (const a of [0, 30, 45, 60, 90]) for (const s of [1, -1]) if (sameE(e, s < 0 ? eNeg(S[a]) : S[a])) return fromDeg(n === 'asin' ? s * a : 90 - s * a, env);
    inexact();
  }
  if (n === 'atan') { for (const [a, v] of TAN) for (const s of [1, -1]) if (sameE(e, s < 0 ? eNeg(v) : v)) return fromDeg(s * a, env); inexact(); }
  const d = toDeg(e, env), s = () => sinDeg(d), c = () => sinDeg(rAdd(d, [90n, 1n]));
  const over = (a, b, what) => { if (!Object.keys(b).length) err(what + ' is undefined at that angle.'); return eDiv(a, b); };
  return n === 'sin' ? s() : n === 'cos' ? c() : n === 'tan' ? over(s(), c(), 'tan') : n === 'csc' ? over(eInt(1), s(), 'csc') : n === 'sec' ? over(eInt(1), c(), 'sec') : over(c(), s(), 'cot');
}
const whole = (e, what) => { const r = asRat(e); if (!r || !rInt(r) || r[0] < 0n) err(what + ' needs whole numbers that are 0 or more.'); return r[0]; };
function logE(x, b) {
  const X = needRat(x), B = needRat(b);
  if (X[0] <= 0n) err('You can only take the log of a positive number.');
  if (B[0] <= 0n || (B[0] === 1n && B[1] === 1n)) err('The base of a log must be positive and not 1.');
  const v = Math.log(rNum(X)) / Math.log(rNum(B));
  for (let q = 1; q <= 6; q++) { const p = Math.round(v * q); if (Math.abs(v * q - p) < 1e-9 && Math.abs(p) < 400) { const l = rPow(X, q), r = rPow(B, p); if (l[0] === r[0] && l[1] === r[1]) return eRat(rat(BigInt(p), BigInt(q))); } }
  inexact();
}
function fnE(n, a, env) {
  if (n === 'abs') {
    const v = eNum(a[0]);
    if (Object.keys(a[0]).some(k => unkey(k).i)) { let re = {}, im = {}; for (const k in a[0]) { const t = unkey(k); if (t.i) im[key(t.r2, t.r3, t.p, 0)] = a[0][k]; else re[k] = a[0][k]; } return eRoot(eAdd(eMul(re, re), eMul(im, im)), 2, env); }
    return v.re < 0 ? eNeg(a[0]) : a[0];
  }
  if (n === 'fact') { const k = whole(a[0], 'The ! key'); if (k > 170n) err('That factorial is too big.'); let o = 1n; for (let j = 2n; j <= k; j++) o *= j; return eRat(rat(o)); }
  if (n === 'nPr' || n === 'nCr') {
    const N = whole(a[0], n), r = whole(a[1], n); if (r > N) return {};
    if (r > 2000n) inexact();
    let o = 1n; for (let j = 0n; j < r; j++) o *= N - j;
    if (n === 'nCr') { let d = 1n; for (let j = 2n; j <= r; j++) d *= j; o /= d; } return eRat(rat(o));
  }
  if (n === 'gcf' || n === 'lcm') { let o = whole(a[0], n.toUpperCase()); for (const e of a.slice(1)) { const w = whole(e, n.toUpperCase()); o = n === 'gcf' ? gcd(o, w) : (o && w ? o / gcd(o, w) * w : 0n); } return eRat(rat(o)); }
  if (n === 'log') return logE(a[0], eInt(10));
  if (n === 'logb') return logE(a[0], a[1]);
  if (n === 'ln') { const r = asRat(a[0]); if (r && r[0] <= 0n) err('You can only take the ln of a positive number.'); if (r && r[0] === 1n && r[1] === 1n) return {}; inexact(); }
  return trigE(n, a[0], env);
}
const EMPTYNAME = { x: 'x has no number yet. Use Graph, Table, or Solve for x.', y: 'y has no number yet. Use Graph for equations with y.' };
function varE(n, env) {
  if (env.vals && env.vals[n] !== undefined) return env.vals[n];
  if (env.vars && env.vars[n] !== undefined) { const v = env.vars[n]; if (typeof v === 'number') inexact(); return v; }
  err(EMPTYNAME[n] || n + ' has no number saved in it yet.');
}
function getFn(n, env) {
  const F = env.fns && env.fns[n];
  if (!F) err(n + '(x) isn’t set up yet. Type it on the Graph screen.');
  if ((env.depth || 0) > 12) err(n + '(x) uses itself, so it never ends.');
  return F;
}
function ex(t, env) {
  switch (t.k) {
    case 'num': return eRat(ratFromString(t.s));
    case 'const': if (t.n === 'π') return { '1|1|1|0': R1 }; if (t.n === 'i') { if (!env.complex) err('i is turned off on this calculator.'); return { '1|1|0|1': R1 }; } return inexact();
    case 'ans': if (env.ans === undefined || env.ans === null) err('There is no last answer yet.'); if (env.ans.e) return env.ans.e; return inexact();
    case 'var': return varE(t.n, env);
    case 'add': return eAdd(ex(t.a, env), ex(t.b, env));
    case 'sub': return eSub(ex(t.a, env), ex(t.b, env));
    case 'mul': return eMul(ex(t.a, env), ex(t.b, env));
    case 'div': return eDiv(ex(t.a, env), ex(t.b, env));
    case 'neg': return eNeg(ex(t.a, env));
    case 'pct': return eMul(ex(t.a, env), eRat([1n, 100n]));
    case 'pow': return ePow(ex(t.a, env), needRat(ex(t.b, env)), env);
    case 'root': { const k = needRat(ex(t.b, env)); if (!rInt(k) || k[0] < 1n || k[0] > 60n) { if (k[0] === 0n) err('The root number can’t be 0.'); inexact(); } return eRoot(ex(t.a, env), Number(k[0]), env); }
    case 'fn': return fnE(t.n, t.a.map(a => ex(a, env)), env);
    case 'sum': {
      const lo = needRat(ex(t.lo, env)), hi = needRat(ex(t.hi, env)); if (!rInt(lo) || !rInt(hi)) err('Σ needs whole numbers for the start and end.');
      if (hi[0] - lo[0] > 5000n) err('Σ can add up to 5,000 terms.');
      let o = {}; for (let n = lo[0]; n <= hi[0]; n++) o = eAdd(o, ex(t.body, Object.assign({}, env, { vals: Object.assign({}, env.vals, { n: eRat([n, 1n]) }) }))); return o;
    }
    case 'call': {
      const F = getFn(t.n, env), v = ex(t.a, env), e2 = Object.assign({}, env, { depth: (env.depth || 0) + 1, vals: { x: v } });
      if (F.conds && F.conds.length) { const x = eNum(v).re; if (!F.conds.every(c => compileCond(c, env)(x, NaN))) err('That input is outside the domain of ' + t.n + '(x).'); }
      return ex(F.ast, e2);
    }
  }
  err('Something went wrong.');
}

/* ---------- decimals: complex numbers for the calculator, fast functions for the graph ---------- */
function factN(n) { if (n < 0 || n !== Math.floor(n)) return NaN; if (n > 170) return Infinity; let o = 1; for (let i = 2; i <= n; i++) o *= i; return o; }
function powN(b, e, q) {              // q: the exponent as a fraction, when we know it
  if (b < 0 && q && q[1] !== 1n) { if (q[1] % 2n === 0n) return NaN; const v = Math.pow(-b, e); return q[0] % 2n ? -v : v; }
  if (b === 0 && e === 0) return NaN;
  if (b === 0 && e < 0) return NaN;
  return Math.pow(b, e);
}
const clean = (v, a, b) => Math.abs(v) < 4e-15 * Math.max(Math.abs(a), Math.abs(b)) ? 0 : v;
function hasVar(t) { if (!t || typeof t !== 'object') return false; if (t.k === 'var' || t.k === 'call') return true; for (const k in t) { const v = t[k]; if (Array.isArray(v) ? v.some(hasVar) : typeof v === 'object' && hasVar(v)) return true; } return false; }
function constRat(t, env) { if (hasVar(t)) return null; try { return asRat(ex(t, env)); } catch (e) { return null; } }
const D2R = Math.PI / 180;
function trigN(n, v, deg) {
  if (n[0] === 'a') { const r = n === 'asin' ? Math.asin(v) : n === 'acos' ? Math.acos(v) : Math.atan(v); return deg ? r / D2R : r; }
  let s, c;
  if (deg) { const m = ((v % 360) + 360) % 360; s = m === 0 || m === 180 ? 0 : Math.sin(m * D2R); c = m === 90 || m === 270 ? 0 : Math.cos(m * D2R); }
  else { s = clean(Math.sin(v), 1, v * .1); c = clean(Math.cos(v), 1, v * .1); }
  const d = (a, b) => b === 0 ? NaN : a / b;
  return n === 'sin' ? s : n === 'cos' ? c : n === 'tan' ? d(s, c) : n === 'csc' ? d(1, s) : n === 'sec' ? d(1, c) : d(c, s);
}
function fnN(n, a, env) {
  switch (n) {
    case 'abs': return Math.abs(a[0]);
    case 'fact': return factN(a[0]);
    case 'nPr': return a[1] > a[0] ? 0 : factN(a[0]) / factN(a[0] - a[1]);
    case 'nCr': return a[1] > a[0] ? 0 : Math.round(factN(a[0]) / factN(a[0] - a[1]) / factN(a[1]));
    case 'ln': return a[0] > 0 ? Math.log(a[0]) : NaN;
    case 'log': return a[0] > 0 ? Math.log10(a[0]) : NaN;
    case 'logb': return a[0] > 0 && a[1] > 0 && a[1] !== 1 ? Math.log(a[0]) / Math.log(a[1]) : NaN;
    case 'gcf': case 'lcm': return a.reduce((p, q) => { let x = Math.abs(p), y = Math.abs(q); while (y) { const t = x % y; x = y; y = t; } return n === 'gcf' ? x : p * q / x; });
  }
  return trigN(n, a[0], env.deg);
}
/* a tree as a fast function of (x, y); gives NaN where there is no real answer */
function compile(t, env) {
  const c = u => compile(u, env);
  switch (t.k) {
    case 'num': { const v = Number(t.s); return () => v; }
    case 'const': { if (t.n === 'i') err('i can’t be graphed.'); const v = t.n === 'π' ? Math.PI : Math.E; return () => v; }
    case 'ans': { if (!env.ans) err('There is no last answer yet.'); const v = env.ans.re; return () => v; }
    case 'var': {
      if (env.vals && env.vals[t.n] !== undefined) { const v = env.vals[t.n]; const u = typeof v === 'number' ? v : eNum(v).re; return () => u; }
      if (env.loop && t.n in env.loop) { const L = env.loop; return () => L.n; }
      if (env.free && t.n === 'x') return x => x;
      if (env.free && t.n === 'y') return (x, y) => y;
      if (env.vars && env.vars[t.n] !== undefined) { const v = env.vars[t.n], u = typeof v === 'number' ? v : eNum(v).re; return () => u; }
      return err(EMPTYNAME[t.n] || t.n + ' has no number saved in it yet.');
    }
    case 'add': { const a = c(t.a), b = c(t.b); return (x, y) => { const p = a(x, y), q = b(x, y); return clean(p + q, p, q); }; }
    case 'sub': { const a = c(t.a), b = c(t.b); return (x, y) => { const p = a(x, y), q = b(x, y); return clean(p - q, p, q); }; }
    case 'mul': { const a = c(t.a), b = c(t.b); return (x, y) => a(x, y) * b(x, y); }
    case 'div': { const a = c(t.a), b = c(t.b); return (x, y) => { const d = b(x, y); return d === 0 ? NaN : a(x, y) / d; }; }
    case 'neg': { const a = c(t.a); return (x, y) => -a(x, y); }
    case 'pct': { const a = c(t.a); return (x, y) => a(x, y) / 100; }
    case 'pow': { const a = c(t.a), b = c(t.b), q = constRat(t.b, env); return (x, y) => powN(a(x, y), b(x, y), q); }
    case 'root': { const a = c(t.a), b = c(t.b); return (x, y) => { const v = a(x, y), k = b(x, y); return k === 2 ? (v < 0 ? NaN : Math.sqrt(v)) : k === 3 ? Math.cbrt(v) : v < 0 ? (k % 2 === 1 || k % 2 === -1 ? -Math.pow(-v, 1 / k) : NaN) : k === 0 ? NaN : Math.pow(v, 1 / k); }; }
    case 'fn': { const a = t.a.map(c); return (x, y) => fnN(t.n, a.map(f => f(x, y)), env); }
    case 'sum': { const lo = c(t.lo), hi = c(t.hi), L = { n: 0 }, b = compile(t.body, Object.assign({}, env, { loop: L })); return (x, y) => { const p = lo(x, y), q = hi(x, y); if (!(q - p <= 5000)) return NaN; let s = 0; for (let n = p; n <= q; n++) { L.n = n; s += b(x, y); } return s; }; }
    case 'call': {
      const F = getFn(t.n, env), a = c(t.a), e2 = Object.assign({}, env, { depth: (env.depth || 0) + 1, free: true, vals: undefined });
      const f = compile(F.ast, e2), cs = (F.conds || []).map(k => compileCond(k, e2));
      return (x, y) => { const v = a(x, y); return cs.every(k => k(v, NaN)) ? f(v, NaN) : NaN; };
    }
  }
}
/* complex decimals, only for + − × ÷ powers and roots */
const cM = (a, b) => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const cD = (a, b) => { const d = b.re * b.re + b.im * b.im; if (!d) err('You can’t divide by 0.'); return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }; };
function cx(t, env) {
  const real = v => ({ re: v, im: 0 });
  switch (t.k) {
    case 'const': if (t.n === 'i') return { re: 0, im: 1 }; break;
    case 'ans': return { re: env.ans.re, im: env.ans.im || 0 };
    case 'var': { const v = (env.vals && env.vals[t.n]) || (env.vars && env.vars[t.n]); if (v && typeof v === 'object') return eNum(v); break; }
    case 'add': case 'sub': { const a = cx(t.a, env), b = cx(t.b, env), s = t.k === 'add' ? 1 : -1; return { re: clean(a.re + s * b.re, a.re, b.re), im: clean(a.im + s * b.im, a.im, b.im) }; }
    case 'mul': return cM(cx(t.a, env), cx(t.b, env));
    case 'div': return cD(cx(t.a, env), cx(t.b, env));
    case 'neg': { const a = cx(t.a, env); return { re: -a.re, im: -a.im }; }
    case 'root': { const k = cx(t.b, env).re, a = cx(t.a, env); if (k === 2) { const r = Math.hypot(a.re, a.im), p = Math.sqrt((r + a.re) / 2), q = Math.sqrt((r - a.re) / 2); return { re: clean(p, r, 1), im: a.im < 0 ? -q : q }; } if (a.im) err('That root of an imaginary number isn’t supported.'); break; }
    case 'pow': {
      const a = cx(t.a, env), b = cx(t.b, env);
      if (!b.im && Number.isInteger(b.re) && Math.abs(b.re) <= 200) { let o = real(1); for (let j = 0; j < Math.abs(b.re); j++) o = cM(o, a); return b.re < 0 ? cD(real(1), o) : o; }
      if (a.im || b.im) err('That power of an imaginary number isn’t supported.');
      break;
    }
    case 'fn': if (t.n === 'abs') { const a = cx(t.a[0], env); return real(Math.hypot(a.re, a.im)); } if (t.a.some(a => cx(a, env).im)) err('That button doesn’t work with imaginary numbers.'); break;
  }
  return real(compile(t, env)());
}

/* ---------- answers as rows, so they can be drawn and typed back in ---------- */
const chars = s => String(s).split('');
function termRow(k, n) {              // n: positive BigInt
  const t = unkey(k), o = [], bare = t.r2 === 1n && t.r3 === 1n && !t.p && !t.i;
  if (n !== 1n || bare) o.push(...chars(n));
  if (t.p > 0) { o.push('π'); if (t.p > 1) o.push({ t: 'sup', a: [chars(t.p)] }); }
  if (t.i) o.push('i');
  if (t.r2 !== 1n) o.push({ t: 'sqrt', a: [chars(t.r2)] });
  if (t.r3 !== 1n) o.push({ t: 'root', a: [['3'], chars(t.r3)] });
  return o;
}
function exactRow(e) {
  const ks = Object.keys(e).sort((a, b) => { const x = unkey(a), y = unkey(b); return x.i - y.i || (y.p - x.p) || Number(x.r3 - y.r3) || Number(x.r2 - y.r2); });
  if (!ks.length) return ['0'];
  const lcm = ks.reduce((m, k) => m / gcd(m, e[k][1]) * e[k][1], 1n);
  const nums = ks.map(k => e[k][0] * (lcm / e[k][1]));
  const minP = Math.min(0, ...ks.map(k => unkey(k).p)), den = lcm === 1n ? [] : chars(lcm);
  if (minP < 0) { den.push('π'); if (minP < -1) den.push({ t: 'sup', a: [chars(-minP)] }); }
  const flip = ks.length === 1 && nums[0] < 0n, row = [];
  ks.forEach((k, j) => {
    let n = nums[j]; if (flip) n = -n; const t = unkey(k);
    if (n < 0n) row.push('-'); else if (j) row.push('+');
    row.push(...termRow(key(t.r2, t.r3, t.p - minP, t.i), abs(n)));
  });
  const out = den.length ? [{ t: 'frac', a: [row, den] }] : row;
  return flip ? ['-', ...out] : out;
}
function decString(v, sig = 10) {
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e10 && a < 1e15 && Number.isInteger(v)) return String(v);
  let s = v.toPrecision(sig);
  if (a >= 1e10 || a < 1e-6) { let [m, e] = Number(s).toExponential().split('e'); return m + 'E' + Number(e); }
  s = String(Number(s)); if (s.includes('e')) s = Number(s).toFixed(16).replace(/0+$/, '');
  return s;
}
function decRow(v, sig) {
  const [m, e] = decString(v, sig).split('E');
  const o = chars(m); if (e !== undefined) o.push('*', '1', '0', { t: 'sup', a: [chars(e)] }); return o;
}
function numRow(z, sig) {
  const im = z.im || 0; if (!im) return decRow(z.re, sig);
  const o = z.re ? decRow(z.re, sig) : [], i = Math.abs(im);
  if (im < 0) o.push('-'); else if (o.length) o.push('+');
  if (decString(i, sig) !== '1') o.push(...decRow(i, sig)); o.push('i'); return o;
}
function terminates(r) { let d = r[1]; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; return d === 1n && String(abs(r[0])).length <= 14 && String(r[1]).length <= 11 && Math.abs(Number(decString(rNum(r))) - rNum(r)) <= Math.abs(rNum(r)) * 1e-15; }
function mixedRow(r) { const n = abs(r[0]), o = r[0] < 0n ? ['-'] : []; return [...o, { t: 'mixed', a: [chars(n / r[1]), chars(n % r[1]), chars(r[1])] }]; }
const hasDec = row => row.some(t => typeof t === 'object' ? t.a.some(hasDec) : t === '.' || t === '%' || t === 'E');

/* every way to show one value. show: { frac, rad } says which exact forms this calculator may use */
function forms(e, z, show = {}, preferDec = false) {
  const F = []; let main = 0;
  const r = e && asRat(e);
  if (r && rInt(r)) { const s = String(abs(r[0])); if (s.length <= 14) return { list: [{ k: 'int', row: exactRow(e) }], main: 0 }; }
  const dec = { k: 'dec', row: numRow(z), approx: !(e && Object.keys(e).every(k => (k === ONE || k === '1|1|0|1') && terminates(e[k]))) };
  if (e && Object.keys(e).length <= 4) {
    const big = Object.values(e).some(c => abs(c[0]) > 999999999n || c[1] > 999999n);
    const root = Object.keys(e).some(k => { const t = unkey(k); return t.r2 !== 1n || t.r3 !== 1n || t.p; });
    const whole = Object.values(e).every(rInt);
    if (!big && (root ? show.rad : (show.frac || whole))) F.push({ k: root ? 'rad' : r ? 'frac' : 'cx', row: exactRow(e) });
    if (F.length && r && show.frac && abs(r[0]) > r[1] && r[1] !== 1n) F.push({ k: 'mixed', row: mixedRow(r) });
  }
  if (r && rInt(r) && !F.length && String(abs(r[0])).length <= 25) F.push({ k: 'int', row: exactRow(e) });
  if (F.length && String(F[0].row) === String(dec.row) && F[0].row.every(t => typeof t === 'string')) return { list: [dec], main: 0 };
  if (preferDec || !F.length || F[0].k === 'int') { F.unshift(dec); main = 0; } else F.splice(1, 0, dec);
  return { list: F, main };
}
function evaluate(row, env = {}) {
  const t = parse(row, { chain: env.chain }); let e = null, z;
  try { e = ex(t, env); } catch (x) { if (x !== INEXACT) throw x; }
  if (e) z = eNum(e);
  else {
    const f = compileSafe(t, env); let v = f ? f() : NaN;
    if (Number.isNaN(v) && env.complex) { z = cx(t, env); v = z.re; } else z = { re: v, im: 0 };
    if (Number.isNaN(z.re) || Number.isNaN(z.im)) err('That has no real answer.');
    if (!isFinite(z.re) || !isFinite(z.im)) err('That number is too big.');
    const near = Math.round(z.re); if (near && Math.abs(z.re - near) < 1e-12 * Math.abs(near)) z.re = near;
  }
  if (!isFinite(z.re)) err('That number is too big.');
  return Object.assign({ e, re: z.re, im: z.im || 0 }, forms(e, z, env.show, hasDec(row)));
}
const compileSafe = (t, env) => { try { return compile(t, env); } catch (e) { if (env.complex && !(e.message || '').includes('has no') && !(e.message || '').includes('isn’t set')) return null; throw e; } };

/* ---------- Round it for me: the rounded number and why ---------- */
const PLACES = { 6: 'million', 5: 'hundred thousand', 4: 'ten thousand', 3: 'thousand', 2: 'hundred', 1: 'ten', 0: 'whole number', '-1': 'tenth', '-2': 'hundredth', '-3': 'thousandth', '-4': 'ten-thousandth' };
const PLACE_DIGIT = { 7: 'ten millions', 6: 'millions', 5: 'hundred thousands', 4: 'ten thousands', 3: 'thousands', 2: 'hundreds', 1: 'tens', 0: 'ones', '-1': 'tenths', '-2': 'hundredths', '-3': 'thousandths', '-4': 'ten-thousandths', '-5': 'hundred-thousandths' };
function digits(v) {                  // v: an answer { e, re }. Uses the exact value when there is one.
  const r = v.e && asRat(v.e), D = 12;
  if (r) { const n = abs(r[0]), w = n / r[1]; let rem = n % r[1], f = ''; for (let i = 0; i < D && rem; i++) { rem *= 10n; f += rem / r[1]; rem %= r[1]; } return { neg: r[0] < 0n, w: String(w), f, more: !!rem }; }
  const a = Math.abs(v.re); if (a >= 1e15) return null;
  let s = a < 1e-6 ? a.toFixed(D) : Number(a.toPrecision(15)).toFixed(D); const [w, f] = s.split('.');
  return { neg: v.re < 0, w, f: f.replace(/0+$/, ''), more: true };
}
function roundWhy(v, p) {             // p: 0 = ones, -1 = tenths, 2 = hundreds
  if (v.im) err('Rounding works on real numbers only.');
  const d = digits(v); if (!d) err('That number is too big to round here.');
  const w = d.w.padStart(Math.max(d.w.length, p + 1), '0'), f = d.f.padEnd(Math.max(d.f.length, 1 - p), '0'), all = w + f;
  const at = w.length - 1 - p, dig = +all[at], next = +all[at + 1] || 0, up = next >= 5, sign = d.neg ? '-' : '';
  const units = BigInt(all.slice(0, at + 1)), lo = units, hi = units + 1n, res = up ? hi : lo;
  const show = u => { if (p >= 0) return String(u * 10n ** BigInt(p)); const s = String(u).padStart(1 - p, '0'); return s.slice(0, p) + '.' + s.slice(p); };
  const zero = res === 0n, text = (zero ? '' : sign) + show(res), rest = all.slice(at + 1), done = /^0*$/.test(rest) && !(d.more && !(v.e && asRat(v.e)));
  const name = PLACE_DIGIT[p], right = PLACE_DIGIT[p - 1], steps = [];
  if (done) {
    steps.push('Find the ' + name + ' digit: ' + dig + '.');
    steps.push(p < 0 && d.f.length < -p ? 'There is nothing after that place to round. Write zeros to fill the places up to the ' + name + ' place. The value stays the same.' : 'Every digit after that place is 0, so there is nothing to round. The number stays the same.');
  } else {
    steps.push('Find the ' + name + ' digit: ' + dig + '.');
    steps.push('Look one digit to the right. The ' + right + ' digit is ' + next + '.');
    if (!up) steps.push(next + ' is less than 5, so round down. The ' + dig + ' stays the same.');
    else if (dig < 9) steps.push(next + ' is 5 or more, so round up. The ' + dig + ' goes up to ' + (dig + 1) + '.');
    else {
      let k = at; while (k >= 0 && all[k] === '9') k--;
      const nines = at - k;
      steps.push(next + ' is 5 or more, so round up. 9 goes up to 10, so write 0 and carry 1 to the left.' + (nines > 1 ? ' The next digit is 9 too, so it turns into 0 and you carry again.' : ''));
      steps.push(k < 0 ? 'There is no digit left to add to, so the 1 goes in front.' : 'The ' + PLACE_DIGIT[w.length - 1 - k] + ' digit goes from ' + all[k] + ' to ' + (+all[k] + 1) + '.');
    }
    if (p > 0) steps.push('Change every digit to the right of the ' + name + ' place to 0.' + (d.f ? ' Drop the decimal part.' : ''));
    else if (p === 0) steps.push('Drop the decimal part.');
    else steps.push('Drop everything after the ' + name + ' place.' + (text.endsWith('0') ? ' Keep the 0 at the end. It shows you rounded to the nearest ' + PLACES[p] + '.' : ''));
    if (sign) steps.push(zero ? 'The answer is 0, so it needs no negative sign.' : 'Keep the negative sign.');
  }
  const vis = Math.max(at + 4, w.length + (d.f ? 1 : 0)), cut = all.length > vis || d.more, shown = all.slice(0, vis);
  const frac = Math.min(1, Math.max(0, Number('0.' + (rest || '0'))));
  return { text, steps, up, done, p, dig, next, at, point: w.length, sign, shown: done && !d.f && p >= 0 ? w : shown, more: cut && !done && /[1-9]/.test(all.slice(vis) + (d.more ? '1' : '')), lo: sign + show(lo), hi: sign + show(hi), frac, place: PLACES[p] };
}

/* ---------- graph lines: 2x + 1,  y < x²,  2x + 3y = 6,  x = 3,  x² {x < 2} ---------- */
const CMP = { '<': (a, b) => a < b, '>': (a, b) => a > b, '≤': (a, b) => a <= b, '≥': (a, b) => a >= b, '=': (a, b) => Math.abs(a - b) < 1e-9 };
function compileCond(c, env) { const e2 = Object.assign({}, env, { free: true, vals: undefined }), f = c.parts.map(p => compile(p, e2)); return (x, y) => c.rels.every((r, j) => CMP[r](f[j](x, y), f[j + 1](x, y))); }
function parseLine(row) {
  let body = [], conds = [], i = 0;
  while (i < row.length) {
    if (row[i] === '{') {
      let j = i + 1, part = [], parts = [], rels = [];
      while (j < row.length && row[j] !== '}') { if (RELS.includes(row[j])) { parts.push(parse(part)); part = []; rels.push(row[j]); } else part.push(row[j]); j++; }
      parts.push(parse(part)); if (!rels.length) err('Inside { } type a rule like x < 2.');
      conds.push({ parts, rels }); i = j + 1;
    } else if (row[i] === '}') err('Check the { } braces.'); else body.push(row[i++]);
  }
  const at = body.findIndex(t => RELS.includes(t));
  if (at < 0) return { type: 'fn', ast: parse(body), conds };
  if (body.slice(at + 1).some(t => RELS.includes(t))) err('Use one equals or inequality sign. Put extra rules in { }.');
  const rel = body[at], L = body.slice(0, at), R = body.slice(at + 1);
  if (!L.length || !R.length) err('Something is missing next to ' + rel + '.');
  if (L.length === 1 && L[0] === 'y' && !R.includes('y')) { const ast = parse(R); return rel === '=' ? { type: 'fn', ast, conds } : { type: 'ineq', rel, ast, conds }; }
  if (L.length === 4 && CALLS.includes(L[0]) && L[1] === '(' && L[2] === 'x' && L[3] === ')' && rel === '=') return { type: 'fn', name: L[0], ast: parse(R), conds };
  return { type: 'rel', rel, l: parse(L), r: parse(R), conds };
}
function freeVars(t, set = new Set()) {
  if (!t || typeof t !== 'object') return set;
  if (Array.isArray(t)) { t.forEach(u => freeVars(u, set)); return set; }
  if (t.k === 'var') set.add(t.n); for (const k in t) if (typeof t[k] === 'object') freeVars(t[k], set); return set;
}

/* ---------- solving ---------- */
function toPoly(t, env) {             // coefficients [c0, c1, …] as fractions, or null
  const trim = p => { while (p.length > 1 && p[p.length - 1][0] === 0n) p.pop(); return p; };
  const add = (a, b, s) => { const o = []; for (let i = 0; i < Math.max(a.length, b.length); i++) o.push(rAdd(a[i] || R0, s < 0 ? rNeg(b[i] || R0) : b[i] || R0)); return trim(o); };
  const mul = (a, b) => { const o = Array(a.length + b.length - 1).fill(R0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] = rAdd(o[i + j], rMul(x, y)); })); return trim(o); };
  function go(u) {
    if (!freeVars(u).has('x') && u.k !== 'call') { const r = asRat(ex(u, env)); if (!r) inexact(); return [r]; }
    switch (u.k) {
      case 'var': return [R0, R1];
      case 'add': return add(go(u.a), go(u.b), 1);
      case 'sub': return add(go(u.a), go(u.b), -1);
      case 'neg': return add([R0], go(u.a), -1);
      case 'mul': return mul(go(u.a), go(u.b));
      case 'div': { const d = go(u.b); if (d.length > 1) inexact(); return go(u.a).map(c => rDiv(c, d[0])); }
      case 'pow': { const b = go(u.a), p = go(u.b); if (p.length > 1 || !rInt(p[0]) || p[0][0] < 0n || p[0][0] > 12n) inexact(); let o = [R1]; for (let i = 0n; i < p[0][0]; i++) o = mul(o, b); return o; }
      case 'call': { const F = getFn(u.n, env); if (F.conds && F.conds.length) inexact(); const a = go(u.a), p = toPoly(F.ast, Object.assign({}, env, { depth: (env.depth || 0) + 1 })); if (!p) inexact(); let o = [R0]; for (let i = p.length - 1; i >= 0; i--) o = add(mul(o, a), [p[i]], 1); return o; }
    }
    inexact();
  }
  try { return go(t); } catch (e) { if (e === INEXACT) return null; throw e; }
}
function toInts(p) { const l = p.reduce((m, c) => m / gcd(m, c[1]) * c[1], 1n); let q = p.map(c => c[0] * (l / c[1])); const g = q.reduce((a, c) => gcd(a, c), 0n) || 1n; return q.map(c => c / g); }
function quadE(a, b, c) {             // exact roots, with i when needed. a, b, c: fractions
  const d = rAdd(rMul(b, b), rNeg(rMul([4n, 1n], rMul(a, c)))), s = eRoot(eRat(d), 2, { complex: true }), two = eInv(eRat(rMul([2n, 1n], a)));
  const m = eNeg(eRat(b)), r = [eMul(eSub(m, s), two), eMul(eAdd(m, s), two)];
  if (d[0] >= 0n && eNum(r[0]).re > eNum(r[1]).re) r.reverse();
  return { disc: d, roots: d[0] === 0n ? [r[0]] : r };
}
function divisors(n) { n = abs(n); if (n > 1000000n) return null; const m = Number(n), o = []; for (let i = 1; i * i <= m; i++) if (m % i === 0) { o.push(BigInt(i)); if (i * i !== m) o.push(BigInt(m / i)); } return o; }
function solvePoly(p) {               // → [{ e, z, mult }]
  let q = toInts(p); const out = [];
  const add = (e, z) => { const hit = out.find(o => Math.hypot(o.z.re - z.re, o.z.im - z.im) < 1e-9 && !!o.e === !!e); if (hit) hit.mult++; else out.push({ e, z, mult: 1 }); };
  const addE = e => add(e, eNum(e));
  while (q.length > 1 && q[0] === 0n) { addE({}); q = q.slice(1); }
  const at = (c, n, d) => { let s = 0n, dn = 1n; for (let i = 0; i < c.length; i++) dn *= d; let np = 1n; for (let i = 0; i < c.length; i++) { dn /= d; s += c[i] * np * dn; np *= n; } return s; };
  let again = q.length > 3;
  while (again && q.length > 3) {
    again = false; const P = divisors(q[0]), Q = divisors(q[q.length - 1]); if (!P || !Q || P.length * Q.length > 4000) break;
    search: for (const d of Q) for (const n0 of P) for (const n of [n0, -n0]) if (gcd(n, d) === 1n && at(q, n, d) === 0n) {
      addE(eRat(rat(n, d)));
      const r = q.map(c => [c, 1n]), res = Array(r.length - 1); let carry = R0;
      for (let i = r.length - 1; i > 0; i--) { carry = rAdd(rMul(carry, rat(n, d)), r[i]); res[i - 1] = carry; }
      q = toInts(res); again = true; break search;
    }
  }
  if (q.length === 2) addE(eRat(rat(-q[0], q[1])));
  else if (q.length === 3) { const r = quadE([q[2], 1n], [q[1], 1n], [q[0], 1n]); r.roots.forEach(e => { addE(e); if (r.roots.length === 1) addE(e); }); }
  else if (q.length > 3) {
    let done = false;
    if (q.length === 5 && !q[1] && !q[3]) {      // a quadratic in x²
      try { const us = quadE([q[4], 1n], [q[2], 1n], [q[0], 1n]).roots, rs = []; for (const u of us) { const s = eRoot(eRat(asRat(u) || inexact()), 2, { complex: true }); rs.push(eNeg(s), s); } rs.forEach(addE); done = true; } catch (e) { if (e !== INEXACT) throw e; }
    }
    if (!done) numRoots(q.map(Number)).forEach(z => add(null, z));
  }
  return out.sort((a, b) => (Math.abs(a.z.im) > 1e-9) - (Math.abs(b.z.im) > 1e-9) || a.z.re - b.z.re || a.z.im - b.z.im);
}
function numRoots(c) {                // Durand–Kerner, then tidy
  const n = c.length - 1, lead = c[n], p = c.map(v => v / lead), R = 1 + Math.max(...p.slice(0, n).map(Math.abs)); let z = [];
  for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n + .4; z.push({ re: R * .5 * Math.cos(a), im: R * .5 * Math.sin(a) }); }
  const val = x => { let s = { re: 0, im: 0 }; for (let k = n; k >= 0; k--) { s = cM(s, x); s.re += p[k]; } return s; };
  for (let it = 0; it < 800; it++) { let mv = 0; z = z.map((x, i) => { let d = { re: 1, im: 0 }; z.forEach((w, j) => { if (j !== i) d = cM(d, { re: x.re - w.re, im: x.im - w.im }); }); if (!d.re && !d.im) return x; const s = cD(val(x), d); mv = Math.max(mv, Math.hypot(s.re, s.im)); return { re: x.re - s.re, im: x.im - s.im }; }); if (mv < 1e-14 * R) break; }
  return z.map(x => ({ re: Math.abs(x.re) < 1e-10 ? 0 : x.re, im: Math.abs(x.im) < 1e-8 ? 0 : x.im }));
}
function bisect(f, a, b, fa) { for (let i = 0; i < 100; i++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) return m; if (Number.isNaN(fm)) return NaN; if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m; if (m === a && m === b) break; } return (a + b) / 2; }
function golden(f, a, b) { const g = (Math.sqrt(5) - 1) / 2; let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d); for (let i = 0; i < 80; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); } } return (a + b) / 2; }
/* snap 1.9999999997 to 2 and 0.33333333331 to 1/3 */
function snap(x) { if (Math.abs(x) < 1e-9) return 0; for (let d = 1; d <= 60; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-7 * Math.max(1, Math.abs(x))) return n / d; } return x; }
function zeros(f, lo, hi, N = 2000, warp) {
  const X = i => warp ? warp(i / N) : lo + (hi - lo) * i / N, out = [];
  const push = r => { const s = snap(r), v = f(s); const use = v === 0 || Math.abs(v) <= Math.abs(f(r)) * 1.5 + 1e-11 ? s : r; if (!out.some(o => Math.abs(o - use) < 1e-7 * Math.max(1, Math.abs(use)))) out.push(use); };
  let x0 = X(0), y0 = f(x0), xp = x0, yp = NaN;
  if (y0 === 0) push(x0);
  for (let i = 1; i <= N; i++) {
    const x1 = X(i), y1 = f(x1);
    if (y1 === 0) push(x1);
    else if (y0 * y1 < 0) { const r = bisect(f, x0, x1, y0); if (Number.isFinite(r) && Math.abs(f(r)) <= Math.min(Math.abs(y0), Math.abs(y1)) + 1e-9 && Math.abs(f(r)) < 1e-4 * (1 + Math.abs(y0 - y1))) push(r); }
    else if (i > 1 && y0 !== 0 && Math.abs(y0) <= Math.abs(yp) && Math.abs(y0) <= Math.abs(y1)) { const r = golden(x => { const v = Math.abs(f(x)); return Number.isNaN(v) ? Infinity : v; }, xp, x1); const v = Math.abs(f(r)), s = snap(r); if (v < 1e-10 || Math.abs(f(s)) < 1e-12) push(Math.abs(f(s)) <= v ? s : r); }
    else if (Number.isNaN(y0) !== Number.isNaN(y1)) {      // the edge of the domain, like √(x − 2) at 2
      let a = Number.isNaN(y0) ? x1 : x0, b = Number.isNaN(y0) ? x0 : x1; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (Number.isNaN(f(m))) b = m; else a = m; }
      const s = snap(a); if (Math.abs(f(s)) < 1e-9) push(s); else { const fa = f(a), in0 = Number.isNaN(y0) ? y1 : y0; if (fa * in0 < 0) { const r = bisect(f, a, Number.isNaN(y0) ? x1 : x0, fa); if (Math.abs(f(r)) < 1e-6) push(r); } }
    }
    xp = x0; yp = y0; x0 = x1; y0 = y1;
  }
  return out.sort((a, b) => a - b);
}
function solveEq(l, r, env) {         // rows for the two sides
  const L = parse(l), Rr = parse(r), d = { k: 'sub', a: L, b: Rr }, e2 = Object.assign({}, env, { free: true });
  if (!freeVars(d).has('x') && !JSON.stringify(d).includes('"call"')) err('Type an equation with x in it.');
  const p = toPoly(d, env);
  if (p) {
    if (p.length === 1) return { kind: p[0][0] === 0n ? 'all' : 'none', roots: [] };
    const roots = solvePoly(p), real = roots.filter(o => Math.abs(o.z.im) < 1e-9);
    return { kind: roots.length && !real.length ? 'imaginary' : 'roots', roots, degree: p.length - 1 };
  }
  const f = compile(d, e2), w = u => { const s = (u - .5) * 2, t = 9; return 1000 * Math.sinh(s * t) / Math.sinh(t); };
  const zs = zeros(f, -1000, 1000, 6000, w);
  if (zs.length > 40) return { kind: env.free ? 'many' : 'many', roots: zs.slice(0, 40).map(x => ({ e: null, z: { re: x, im: 0 }, mult: 1 })) };
  return { kind: zs.length ? 'roots' : 'nonefound', numeric: true, roots: zs.map(x => ({ e: exactGuess(x), z: { re: x, im: 0 }, mult: 1 })) };
}
function exactGuess(x) { for (let d = 1; d <= 60; d++) { const n = Math.round(x * d); if (n / d === x && Math.abs(n) < 1e9) return eRat(rat(BigInt(n), BigInt(d))); } return null; }
/* systems: rows of fractions [a, b, (c), = d] */
function solveSystem(M) {
  const n = M.length, A = M.map(r => r.slice()); let row = 0; const piv = [];
  for (let c = 0; c < n && row < n; c++) {
    const p = A.findIndex((r, i) => i >= row && r[c][0] !== 0n); if (p < 0) continue;
    [A[row], A[p]] = [A[p], A[row]]; const k = A[row][c]; A[row] = A[row].map(v => rDiv(v, k));
    for (let i = 0; i < n; i++) if (i !== row && A[i][c][0] !== 0n) { const m = A[i][c]; A[i] = A[i].map((v, j) => rAdd(v, rNeg(rMul(m, A[row][j])))); }
    piv.push(c); row++;
  }
  if (A.some(r => r.slice(0, n).every(v => v[0] === 0n) && r[n][0] !== 0n)) return { kind: 'none' };
  if (row < n) return { kind: 'many' };
  return { kind: 'one', x: A.map(r => r[n]) };
}

/* ---------- lists ---------- */
function oneVar(a) {
  const s = a.slice().sort((x, y) => x - y), n = s.length, sum = s.reduce((p, q) => p + q, 0), mean = sum / n;
  const med = b => b.length ? (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : NaN;
  const h = Math.floor(n / 2), ss = s.reduce((p, q) => p + (q - mean) ** 2, 0);
  const cnt = {}; s.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; }); const top = Math.max(...Object.values(cnt));
  return { n, sum, mean, sx: n > 1 ? Math.sqrt(ss / (n - 1)) : NaN, ox: Math.sqrt(ss / n), min: s[0], q1: n > 1 ? med(s.slice(0, h)) : s[0], med: med(s), q3: n > 1 ? med(s.slice(n - h)) : s[0], max: s[n - 1], mode: top > 1 ? Object.keys(cnt).filter(k => cnt[k] === top).map(Number).sort((x, y) => x - y) : [] };
}
function gauss(A) { const n = A.length; for (let c = 0; c < n; c++) { let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i; if (Math.abs(A[p][c]) < 1e-12) return null; [A[c], A[p]] = [A[p], A[c]]; for (let i = 0; i < n; i++) if (i !== c) { const m = A[i][c] / A[c][c]; for (let j = c; j <= n; j++) A[i][j] -= m * A[c][j]; } } return A.map((r, i) => r[n] / r[i]); }
function polyFit(x, y, deg) {
  const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, u = x.map(v => v - mx);
  const P = k => u.reduce((s, v) => s + v ** k, 0), A = [];
  for (let i = 0; i <= deg; i++) { const r = []; for (let j = 0; j <= deg; j++) r.push(P(i + j)); r.push(u.reduce((s, v, k) => s + y[k] * v ** i, 0)); A.push(r); }
  const c = gauss(A); if (!c) return null;
  const o = Array(deg + 1).fill(0), C = (a, b) => { let r = 1; for (let i = 0; i < b; i++) r = r * (a - i) / (i + 1); return r; };
  c.forEach((v, i) => { for (let j = 0; j <= i; j++) o[j] += v * C(i, j) * (-mx) ** (i - j); });
  return o.map(v => Math.abs(v - Math.round(v)) < 1e-11 * Math.max(1, Math.abs(v)) ? Math.round(v) : v);
}
function regress(kind, x, y) {
  const need = kind === 'quad' ? 3 : 2;
  if (x.length < need || new Set(x).size < need) err('Enter at least ' + need + ' points with different x values.');
  const my = y.reduce((a, b) => a + b, 0) / y.length;
  const r2 = f => { const t = y.reduce((s, v) => s + (v - my) ** 2, 0), e = y.reduce((s, v, i) => s + (v - f(x[i])) ** 2, 0); return t ? 1 - e / t : 1; };
  if (kind === 'exp') {
    if (y.some(v => v <= 0)) err('An exponential fit needs y values that are all more than 0.');
    const c = polyFit(x, y.map(Math.log), 1), a = Math.exp(c[0]), b = Math.exp(c[1]), ly = y.map(Math.log), m = ly.reduce((p, q) => p + q, 0) / ly.length;
    const t = ly.reduce((s, v) => s + (v - m) ** 2, 0), e = ly.reduce((s, v, i) => s + (v - c[0] - c[1] * x[i]) ** 2, 0);
    return { a, b, r2: t ? 1 - e / t : 1 };
  }
  const c = polyFit(x, y, kind === 'quad' ? 2 : 1); if (!c) err('Those points don’t make a fit.');
  const f = v => c.reduce((s, k, i) => s + k * v ** i, 0), R = r2(f);
  return kind === 'quad' ? { a: c[2], b: c[1], c: c[0], r2: R } : { a: c[1], b: c[0], r2: R, r: Math.sign(c[1]) * Math.sqrt(Math.max(0, R)) };
}

/* "Did you mean?": −3² squares the 3 first. Finds a typed negative number with an even power and returns the row with parentheses added */
function didYouMean(row) {
  let found = null;
  const before = ['(', '+', '-', '*', '/', '=', '<', '>', '≤', '≥', ','], digit = t => typeof t === 'string' && /^[0-9.]$/.test(t);
  const walk = r => {
    const o = [];
    for (let i = 0; i < r.length; i++) {
      const t = r[i];
      if (t === '-' && (!i || before.includes(r[i - 1]))) {
        let j = i + 1; while (digit(r[j])) j++;
        const p = r[j], e = p && p.t === 'sup' ? p.a[0] : null;
        if (j > i + 1 && e && e.length && e.every(c => typeof c === 'string' && /^[0-9]$/.test(c)) && +e.join('') > 0 && +e.join('') % 2 === 0) {
          const num = r.slice(i + 1, j);
          if (!found) found = { num: num.join(''), pow: +e.join('') };
          o.push('(', '-', ...num, ')', p); i = j; continue;
        }
      }
      o.push(t && typeof t === 'object' ? { t: t.t, a: t.a.map(walk) } : t);
    }
    return o;
  };
  const fixed = walk(row);
  return found && Object.assign(found, { row: fixed });
}
const api = { didYouMean, MathErr, hasDec, roundWhy, PLACES, evaluate, parse, parseLine, compile, compileCond, freeVars, zeros, golden, snap, solveEq, solvePoly, solveSystem, quadE, oneVar, regress, forms, exactRow, numRow, decRow, decString, rat, rAdd, rMul, rDiv, rNeg, rNum, rInt, asRat, eRat, eInt, eAdd, eSub, eMul, eDiv, eNeg, eRoot, eNum, hasVar, VARS, CALLS, FUNCS, RELS, isDigit, INEXACT };
if (typeof module !== 'undefined') module.exports = api; else root.ENG = api;
})(this);
