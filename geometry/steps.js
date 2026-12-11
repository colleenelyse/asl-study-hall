/* asl.cool/geometry — Step-by-Step solving (2026-12-11). Same engine and layout as /algebra2 (kit/steps-core.js, Colleen's sample:
   one column of work with the equals signs lined up, what we do to both sides written under each side, arrows when distributing, the answer boxed).
   Most Geometry "find x" problems are one machine: choose the right theorem (the equation), solve it (any sensible order), then find the
   measures (plug in, or use what you already found). Plus: distance, midpoint, slope, equations of lines, and transformations.
   GEO.steps = { id: skill }, GEO.stepsOrder, GEO.stepsLesson, GEO.stepsRender(el, id, mode). Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function nz(a, b) { var v; do { v = rint(a, b); } while (v === 0); return v; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function mn(n) { n = Math.round(n * 1000) / 1000; return n < 0 ? '−' + (-n) : String(n); }
  function par(n) { return n < 0 ? '(' + mn(n) + ')' : mn(n); }
  function plusK(k) { return k === 0 ? '' : k > 0 ? ' + ' + mn(k) : ' − ' + mn(-k); }
  function coef(a, v) { return a === 1 ? v : a === -1 ? '−' + v : mn(a) + v; }
  function lin(a, b) { return a === 0 ? mn(b) : coef(a, 'x') + plusK(b); }
  function addOp(n) { return n < 0 ? '+' + mn(-n) : '−' + mn(n); }
  function xOp(c) { return c < 0 ? '+' + coef(-c, 'x') : '−' + coef(c, 'x'); }
  function both(t) { return [t, t]; }
  function fr(t, b) { return '<span class="sfr"><span>' + t + '</span><span>' + b + '</span></span>'; }
  function rat(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return [n / g, d / g]; }
  function ratS(r) { return r[1] === 1 ? mn(r[0]) : (r[0] < 0 ? '−' : '') + fr(Math.abs(r[0]), r[1]); }
  function ratX(r) { return r[1] === 1 ? coef(r[0], 'x') : (r[0] < 0 ? '−' : '') + fr(Math.abs(r[0]), r[1]) + 'x'; }
  function sq(n) { var a = 1, b = n; for (var k = Math.floor(Math.sqrt(n)); k > 1; k--) if (n % (k * k) === 0) { a = k; b = n / (k * k); break; } return [a, b]; }
  function deg(t) { return t * Math.PI / 180; }
  function pt(o, ang, r) { return [Math.round((o[0] + r * Math.cos(deg(ang))) * 100) / 100, Math.round((o[1] + r * Math.sin(deg(ang))) * 100) / 100]; }
  function ok(label, to, why, tag, op, arrows) { return { label: label, ok: true, to: to, why: why, tag: tag || '', op: op, arrows: arrows }; }
  function no(label, why) { return { label: label, ok: false, why: why }; }
  function cp(s, patch) { var o = {}, k; for (k in s) o[k] = k === '_p' ? s[k] : JSON.parse(JSON.stringify(s[k] === undefined ? null : s[k])); for (k in patch) o[k] = patch[k]; return o; }
  function figHTML(f) { if (!f || !GEO.fig) return ''; try { return GEO.fig(f); } catch (e) { return ''; } }
  function T(k, a, b) { return { k: k, a: a, b: b }; }

  /* =====================================================================================================
     THE "CHOOSE THE THEOREM, SOLVE, FIND" MACHINE
     problem _p: { txt, fig, rels: [{ lab, ok, why, L: [terms], R: [terms], tag }], finds: [{ n, e: [a, b], unit, target, alt: [...] }], deg }
     term { k, a, b } = k(ax + b).  States: { ph: 'set' } → { ph: 'eq', L, R } → { ph: 'find', x, got, row }
     ===================================================================================================== */
  function tStr(t, multi, first) {
    var inner, sign = '';
    if (t.k === 1) { inner = lin(t.a, t.b); return (multi && t.a && t.b ? '(' + inner + ')' : inner); }
    var kk = t.k === 0.5 ? '½' : t.k === -1 ? '−' : mn(t.k);
    var dts = (t.a ? '<span class="dt">' + coef(t.a, 'x') + '</span>' : '') + (t.b ? (t.a ? (t.b < 0 ? ' − ' : ' + ') : (t.b < 0 ? '−' : '')) + '<span class="dt">' + mn(Math.abs(t.b)) + '</span>' : '');
    if (t.k === -1) return '<span class="df">−</span> (' + dts + ')';
    return '<span class="df">' + kk + '</span>(' + dts + ')';
  }
  function sideStr(ts) {
    var multi = ts.length > 1, out = '';
    ts.forEach(function (t, i) { var s = tStr(t, multi, i === 0); if (i === 0) out = s; else if (t.k === -1) out += ' ' + s.replace('>−<', '>−<'); else if (t.k === 1 && !(multi && t.a && t.b) && (t.a < 0 || (!t.a && t.b < 0))) out += ' − ' + s.replace(/^−/, ''); else out += ' + ' + s; });
    return out || '0';
  }
  function single(ts) { return ts.length === 1 && ts[0].k === 1; }
  function solvedX(L, R) { if (single(L) && single(R)) { var l = L[0], r = R[0]; if (l.a === 1 && l.b === 0 && r.a === 0) return r.b; if (r.a === 1 && r.b === 0 && l.a === 0) return l.b; } return null; }
  function eqTo(s, L, R) { var x = solvedX(L, R); if (x !== null) return { ph: 'find', x: x, got: {}, row: 'x = ' + mn(x), _p: s._p }; return { ph: 'eq', L: L, R: R, _p: s._p }; }
  function sideName(i) { return i === 0 ? 'left' : 'right'; }
  function relMoves(s) {
    var P = s._p, M = [];
    if (s.ph === 'set') {
      P.rels.forEach(function (r) { if (r.ok) M.push(ok(r.lab, eqTo(s, r.L, r.R), r.why, r.tag || 'set')); else M.push(no(r.lab, r.why)); });
      return M;
    }
    if (s.ph === 'eq') {
      var sides = [s.L, s.R];
      sides.forEach(function (ts, si) {
        ts.forEach(function (t, ti) {
          if (t.k !== 1) {
            var nt = T(1, t.k * t.a, t.k * t.b), ns = ts.slice(); ns[ti] = nt;
            var kk = t.k === 0.5 ? '½' : t.k === -1 ? 'minus sign' : mn(t.k);
            M.push(ok('Distribute the ' + kk + (t.k === -1 ? ' (subtract each part)' : ''), eqTo(s, si ? s.L : ns, si ? ns : s.R),
              '<b>Distributive Property.</b> ' + (t.k === -1 ? 'Subtracting a group means subtracting each part: ' : 'Multiply each term inside by ' + kk + ': ') + (t.a ? (t.k === -1 ? '' : kk + ' × ' + coef(t.a, 'x') + ' = ') + coef(t.k * t.a, 'x') : '') + (t.a && t.b ? ', ' : '') + (t.b ? (t.k === -1 ? '' : kk + ' × ' + par(t.b) + ' = ') + mn(t.k * t.b) : '') + '.', 'dist', null, true));
            var other = si ? s.L : s.R;
            if (ts.length === 1 && single(other)) {
              var o = other[0];
              if (t.k >= 2 && t.k % 1 === 0 && o.a % t.k === 0 && o.b % t.k === 0) { var no1 = [T(1, o.a / t.k, o.b / t.k)], ns2 = [T(1, t.a, t.b)];
                M.push(ok('Divide both sides by ' + t.k, eqTo(s, si ? no1 : ns2, si ? ns2 : no1), '<b>Division Property of Equality.</b> Both sides divide evenly by ' + t.k + ', and that undoes the ' + t.k + ' in front of the parentheses.', 'divk', both('÷ ' + t.k))); }
              if (t.k === 0.5) { var no2 = [T(1, 2 * o.a, 2 * o.b)], ns3 = [T(1, t.a, t.b)];
                M.push(ok('Multiply both sides by 2', eqTo(s, si ? no2 : ns3, si ? ns3 : no2), '<b>Multiplication Property of Equality.</b> Doubling both sides undoes the ½ and gets rid of the fraction.', 'mul2', both('× 2'))); }
            }
          }
        });
        if (ts.length > 1 && ts.every(function (t) { return t.k === 1; })) {
          var A = 0, B = 0; ts.forEach(function (t) { A += t.a; B += t.b; });
          var xs = ts.filter(function (t) { return t.a; }).map(function (t) { return coef(t.a, 'x'); }), cs = ts.filter(function (t) { return t.b; }).map(function (t) { return mn(t.b); });
          M.push(ok('Combine like terms on the ' + sideName(si), eqTo(s, si ? s.L : [T(1, A, B)], si ? [T(1, A, B)] : s.R), '<b>Simplify.</b> ' + (xs.length ? 'The x terms: ' + xs.join(' + ') + ' = ' + coef(A, 'x') + '. ' : '') + (cs.length ? 'The numbers: ' + cs.join(' + ') + ' = ' + mn(B) + '.' : ''), 'comb'));
        }
      });
      if (single(s.L) && single(s.R)) {
        var a = s.L[0].a, b = s.L[0].b, c = s.R[0].a, d = s.R[0].b;
        if (a !== 0 && c !== 0) {
          var keepL = Math.abs(a) >= Math.abs(c) ? (a - c > 0) : !(c - a > 0);
          M.push(ok((c > 0 ? 'Subtract ' + coef(c, 'x') + ' from' : 'Add ' + coef(-c, 'x') + ' to') + ' both sides', eqTo(s, [T(1, a - c, b)], [T(1, 0, d)]), '<b>' + (c > 0 ? 'Subtraction' : 'Addition') + ' Property of Equality.</b> Get the x terms on one side: ' + coef(a, 'x') + ' ' + (c > 0 ? '−' : '+') + ' ' + coef(Math.abs(c), 'x') + ' = ' + coef(a - c, 'x') + '.', a - c > 0 ? 'movex' : 'movex2', both(xOp(c))));
          M.push(ok((a > 0 ? 'Subtract ' + coef(a, 'x') + ' from' : 'Add ' + coef(-a, 'x') + ' to') + ' both sides', eqTo(s, [T(1, 0, b)], [T(1, c - a, d)]), '<b>' + (a > 0 ? 'Subtraction' : 'Addition') + ' Property of Equality.</b> This keeps the x terms on the right side instead: ' + coef(c, 'x') + ' ' + (a > 0 ? '−' : '+') + ' ' + coef(Math.abs(a), 'x') + ' = ' + coef(c - a, 'x') + '.', c - a > 0 ? 'movex' : 'movex2', both(xOp(a))));
        }
        if (a !== 0 && b !== 0) M.push(ok((b > 0 ? 'Subtract ' + mn(b) + ' from' : 'Add ' + mn(-b) + ' to') + ' both sides', eqTo(s, [T(1, a, 0)], [T(1, c, d - b)]), '<b>' + (b > 0 ? 'Subtraction' : 'Addition') + ' Property of Equality.</b> Undo the ' + (b > 0 ? '+ ' + mn(b) : '− ' + mn(-b)) + ' to get the x term alone: ' + mn(d) + ' ' + (b > 0 ? '−' : '+') + ' ' + mn(Math.abs(b)) + ' = ' + mn(d - b) + '.', 'movec', both(addOp(b))));
        if (c !== 0 && d !== 0) M.push(ok((d > 0 ? 'Subtract ' + mn(d) + ' from' : 'Add ' + mn(-d) + ' to') + ' both sides', eqTo(s, [T(1, a, b - d)], [T(1, c, 0)]), '<b>' + (d > 0 ? 'Subtraction' : 'Addition') + ' Property of Equality.</b> Undo the ' + (d > 0 ? '+ ' + mn(d) : '− ' + mn(-d)) + ' on the side with x: ' + mn(b) + ' ' + (d > 0 ? '−' : '+') + ' ' + mn(Math.abs(d)) + ' = ' + mn(b - d) + '.', 'movec', both(addOp(d))));
        var xa = null, val = null; if (a !== 0 && b === 0 && c === 0) { xa = a; val = d; } else if (c !== 0 && d === 0 && a === 0) { xa = c; val = b; }
        if (xa !== null && xa !== 1) M.push(ok('Divide both sides by ' + mn(xa), eqTo(s, a ? [T(1, 1, 0)] : [T(1, 0, val / xa)], a ? [T(1, 0, val / xa)] : [T(1, 1, 0)]), '<b>Division Property of Equality.</b> x is multiplied by ' + mn(xa) + ', so divide: ' + mn(val) + ' ÷ ' + par(xa) + ' = ' + mn(val / xa) + '.', 'div', both('÷ ' + par(xa))));
        if (a !== 0 && b !== 0 && Math.abs(a) !== 1) M.push(no('Divide only the x term by ' + mn(a), 'Whatever you do, do it to EVERY term on both sides. Get the x term alone first, then divide.'));
        if (a !== 0 && b > 0) M.push(no('Add ' + mn(b) + ' to both sides', 'To undo + ' + mn(b) + ', SUBTRACT ' + mn(b) + '. Adding makes it + ' + mn(2 * b) + '.'));
        else if (a !== 0 && b < 0) M.push(no('Subtract ' + mn(-b) + ' from both sides', 'To undo − ' + mn(-b) + ', ADD ' + mn(-b) + '. Subtracting makes it − ' + mn(-2 * b) + '.'));
      }
      return M;
    }
    // find phase
    var got = s.got, any = Object.keys(got).length;
    P.finds.forEach(function (f) {
      if (got[f.n] != null) return;
      if (f.e) { var v = f.e[0] * s.x + f.e[1], work = f.e[0] === 1 ? par(s.x) + plusK(f.e[1]) : (f.e[0] === -1 ? '−' : mn(f.e[0])) + '(' + mn(s.x) + ')' + plusK(f.e[1]), trivial = f.e[0] === 1 && f.e[1] === 0, exS = f.unit === '°' && f.e[1] !== 0 ? '(' + lin(f.e[0], f.e[1]) + ')°' : lin(f.e[0], f.e[1]) + (f.unit || '');
        var g1 = cp(got, {}); g1[f.n] = v;
        M.push(ok('Plug x = ' + mn(s.x) + ' into ' + f.n + ' = ' + exS, { ph: 'find', x: s.x, got: g1, row: f.n + ' = ' + (trivial ? '' : work + ' = ') + mn(v) + (f.unit || ''), _p: P }, '<b>Substitute.</b> Replace x with ' + mn(s.x) + (trivial ? ': ' + f.n + ' = ' + mn(v) + '.' : ' and simplify: ' + work + ' = ' + mn(v) + (f.unit || '') + '.'), f.target ? 'plug' : 'plugh')); }
      (f.alt || []).forEach(function (al) {
        if (!al.need.every(function (n) { return got[n] != null; })) return;
        var v2 = al.f(got), g2 = cp(got, {}); g2[f.n] = v2;
        M.push(ok(al.lab, { ph: 'find', x: s.x, got: g2, row: f.n + ' = ' + al.work(got) + ' = ' + mn(v2) + (f.unit || ''), _p: P }, al.why, f.target ? 'alt' : 'alth'));
      });
    });
    if (!any) M.push(no('Stop: x = ' + mn(s.x) + ' is the answer', 'x is only a stepping stone. The question asks for ' + P.finds.filter(function (f) { return f.target; }).map(function (f) { return f.n; }).join(' and ') + '. Plug x back in.'));
    return M;
  }
  function relView(s) { if (s.ph === 'set') return null; if (s.ph === 'eq') return sideStr(s.L) + ' = ' + sideStr(s.R); return s.row; }
  function relDone(s) { return s.ph === 'find' && s._p.finds.every(function (f) { return !f.target || s.got[f.n] != null; }); }
  function relAnswer(s) { var P = s._p, t = P.finds.filter(function (f) { return f.target; }); return { full: t.length ? t.map(function (f) { return f.n + ' = ' + mn(s.got[f.n]) + (f.unit || ''); }).join(', &nbsp;') : 'x = ' + mn(s.x) }; }
  function relCard(s) { var P = s._p; return '<div class="prob" style="font-size:clamp(18px,2.2vw,22px);font-weight:700">' + P.txt + '</div>' + (P.fig ? '<div class="pfig">' + figHTML(P.fig) + '</div>' : ''); }
  function relSkill(o) { return { id: o.id, name: o.name, u: o.u, lesson: o.lesson, blurb: o.blurb, goal: o.goal && o.showStart ? o.goal : '', gen: function () { var P = o.gen(); return P.start ? cp(P.start, { _p: P }) : { ph: 'set', _p: P }; },
    pref: o.pref || ['set', 'set2', 'dist', 'divk', 'mul2', 'comb', 'movex', 'movec', 'movex2', 'div', 'plug', 'alt', 'plugh', 'alth'], view: relView, moves: relMoves, done: relDone, answer: relAnswer, card: o.card || relCard, noStart: !o.showStart }; }
  function F(n, e, target, unit, alt) { return { n: n, e: e, target: !!target, unit: unit || '', alt: alt || [] }; }
  function A(lab, need, f, work, why) { return { lab: lab, need: need, f: f, work: work, why: why }; }
  /* expression for a value v at x0 with coefficient a: b = v − a·x0 */
  function ex(a, v, x0) { return [a, v - a * x0]; }
  function eS(e) { return lin(e[0], e[1]); }

  var S = {};

  /* ---- 1.2 Segment Addition ---- */
  S.seg = relSkill({ id: 'seg', name: 'Segment Addition', u: 1, lesson: '1.2', blurb: 'The parts add up to the whole: AB + BC = AC.', goal: 'Find AB and BC.',
    gen: function () { for (;;) { var x0 = rint(2, 9), e1 = [rint(2, 5), rint(-5, 8)], e2 = [rint(1, 4), rint(-4, 9)], AB = e1[0] * x0 + e1[1], BC = e2[0] * x0 + e2[1]; if (AB < 4 || BC < 4) continue; var S0 = AB + BC;
      return { txt: 'Point B is on <span class="ov">AC</span>. AB = ' + eS(e1) + ', BC = ' + eS(e2) + ', and AC = ' + S0 + '. Find AB and BC.',
        fig: { alt: 'Segment AC with point B between A and C. AB is labeled ' + eS(e1) + ', BC is labeled ' + eS(e2) + ', and AC is ' + S0 + '.', P: { A: [0, 0], B: [Math.round(10 * AB / S0 * 10) / 10, 0], C: [10, 0] }, s: ['AC'], sl: [['AB', eS(e1)], ['BC', eS(e2)], ['AC', String(S0), -1]], nts: true },
        rels: [{ lab: 'AB + BC = AC', ok: true, why: '<b>Segment Addition Postulate.</b> B is between A and C, so the two parts add up to the whole: (' + eS(e1) + ') + (' + eS(e2) + ') = ' + S0 + '.', L: [T(1, e1[0], e1[1]), T(1, e2[0], e2[1])], R: [T(1, 0, S0)] },
          { lab: 'AB = BC', ok: false, why: 'That is only true if B is the midpoint, and nothing says it is. The parts add up to the whole.' },
          { lab: 'AB + AC = BC', ok: false, why: 'AC is the whole segment. The two parts, AB and BC, add up to AC.' }],
        finds: [F('AB', e1, 1, '', [A('Subtract: AB = AC − BC', ['BC'], function (g) { return S0 - g.BC; }, function (g) { return S0 + ' − ' + g.BC; }, '<b>Segment Addition.</b> The whole minus one part is the other part.')]),
          F('BC', e2, 1, '', [A('Subtract: BC = AC − AB', ['AB'], function (g) { return S0 - g.AB; }, function (g) { return S0 + ' − ' + g.AB; }, '<b>Segment Addition.</b> The whole minus one part is the other part. (Plugging in works too.)')])] }; } } });

  /* ---- 1.3 Midpoint (algebra) ---- */
  S.mid = relSkill({ id: 'mid', name: 'Midpoint: Find x and the Length', u: 1, lesson: '1.3', blurb: 'A midpoint makes two equal halves.', goal: 'Find AB.',
    gen: function () { for (;;) { var x0 = rint(2, 9), v = rint(5, 20), a1 = rint(1, 5), a2 = rint(1, 5); if (a1 === a2) continue; var e1 = ex(a1, v, x0), e2 = ex(a2, v, x0);
      return { txt: 'M is the midpoint of <span class="ov">AB</span>. AM = ' + eS(e1) + ' and MB = ' + eS(e2) + '. Find AB.',
        fig: { alt: 'Segment AB with midpoint M. Tick marks show AM and MB are equal. AM is ' + eS(e1) + ' and MB is ' + eS(e2) + '.', P: { A: [0, 0], M: [5, 0], B: [10, 0] }, s: ['AB'], tick: [['AM', 1], ['MB', 1]], sl: [['AM', eS(e1)], ['MB', eS(e2)]] },
        rels: [{ lab: 'AM = MB', ok: true, why: '<b>Definition of midpoint.</b> A midpoint cuts a segment into two equal parts.', L: [T(1, e1[0], e1[1])], R: [T(1, e2[0], e2[1])] },
          { lab: 'AM = 2 · MB', ok: false, why: 'A midpoint makes two EQUAL halves, not one twice as long as the other.' },
          { lab: 'AM + MB = 180', ok: false, why: '180 is for angles on a straight line. These are lengths, and a midpoint makes them equal.' }],
        finds: [F('AM', e1), F('MB', e2, 0, '', [A('MB = AM (the halves are equal)', ['AM'], function (g) { return g.AM; }, function (g) { return 'AM'; }, '<b>Definition of midpoint.</b> The two halves are equal.')]),
          F('AB', null, 1, '', [A('Double it: AB = 2 · AM', ['AM'], function (g) { return 2 * g.AM; }, function (g) { return '2(' + g.AM + ')'; }, 'AB is two halves, so double AM.'), A('Add the halves: AB = AM + MB', ['AM', 'MB'], function (g) { return g.AM + g.MB; }, function (g) { return g.AM + ' + ' + g.MB; }, '<b>Segment Addition.</b> The two halves add up to the whole.'),
            A('Double it: AB = 2 · MB', ['MB'], function (g) { return 2 * g.MB; }, function (g) { return '2(' + g.MB + ')'; }, 'AB is two halves, so double MB.')])] }; } } });

  /* ---- 1.5 Angle bisector ---- */
  S.bisect = relSkill({ id: 'bisect', name: 'Angle Bisector', u: 1, lesson: '1.5', blurb: 'A bisector splits an angle into two equal angles.', goal: 'Find m∠ABC.',
    gen: function () { for (;;) { var x0 = rint(2, 12), th = rint(25, 60), a1 = rint(1, 5), a2 = rint(1, 5); if (a1 === a2) continue; var e1 = ex(a1, th, x0), e2 = ex(a2, th, x0); if (Math.abs(e1[1]) > 50 || Math.abs(e2[1]) > 50) continue;
      var B = [1, 0.5], C = pt(B, 4, 8), D = pt(B, 4 + th, 8), Aa = pt(B, 4 + 2 * th, 8);
      return { txt: '<span class="ray">BD</span> bisects ∠ABC. m∠ABD = (' + eS(e1) + ')° and m∠DBC = (' + eS(e2) + ')°. Find m∠ABC.',
        fig: { alt: 'Angle ABC with ray BD inside it. Each half has one arc mark, so they are equal. Angle ABD is (' + eS(e1) + ') degrees and angle DBC is (' + eS(e2) + ') degrees.', P: { B: B, A: Aa, D: D, C: C }, r: ['BA', 'BD', 'BC'], ang: [['ABD', '(' + eS(e1) + ')°', 1], ['DBC', '(' + eS(e2) + ')°', 1]] },
        rels: [{ lab: 'm∠ABD = m∠DBC', ok: true, why: '<b>Definition of angle bisector.</b> A bisector splits the angle into two equal angles.', L: [T(1, e1[0], e1[1])], R: [T(1, e2[0], e2[1])] },
          { lab: 'm∠ABD + m∠DBC = 90', ok: false, why: 'Nothing says ∠ABC is a right angle. A bisector makes two EQUAL angles.' },
          { lab: 'm∠ABD + m∠DBC = 180', ok: false, why: 'That would mean ∠ABC is a straight angle. A bisector makes two EQUAL angles.' }],
        finds: [F('m∠ABD', e1, 0, '°'), F('m∠DBC', e2, 0, '°', [A('m∠DBC = m∠ABD (the halves are equal)', ['m∠ABD'], function (g) { return g['m∠ABD']; }, function () { return 'm∠ABD'; }, 'The bisector makes the two halves equal.')]),
          F('m∠ABC', null, 1, '°', [A('Double it: m∠ABC = 2 · m∠ABD', ['m∠ABD'], function (g) { return 2 * g['m∠ABD']; }, function (g) { return '2(' + g['m∠ABD'] + '°)'; }, 'The whole angle is two equal halves.'), A('Add the halves: m∠ABD + m∠DBC', ['m∠ABD', 'm∠DBC'], function (g) { return g['m∠ABD'] + g['m∠DBC']; }, function (g) { return g['m∠ABD'] + '° + ' + g['m∠DBC'] + '°'; }, '<b>Angle Addition Postulate.</b> The two parts add up to the whole angle.')])] }; } } });

  /* ---- 1.6 Angle pairs ---- */
  S.angpair = relSkill({ id: 'angpair', name: 'Angle Pairs: Find the Angles', u: 1, lesson: '1.6', blurb: 'Vertical angles are equal; a linear pair adds to 180°; complementary angles add to 90°.', goal: 'Find both angle measures.',
    gen: function () { for (;;) {
      var kind = pick(['vert', 'lin', 'comp']), x0 = rint(2, 14), th = kind === 'vert' ? rint(30, 75) : kind === 'lin' ? rint(40, 140) : rint(20, 70), v2 = kind === 'vert' ? th : kind === 'lin' ? 180 - th : 90 - th;
      var a1 = rint(1, 6), a2 = rint(1, 6); if (kind === 'vert' && a1 === a2) continue; var e1 = ex(a1, th, x0), e2 = ex(a2, v2, x0); if (Math.abs(e1[1]) > 60 || Math.abs(e2[1]) > 60 || v2 < 15) continue;
      var O = [5, 3], f, n1, n2, txt, rels;
      var eq = { lab: '', ok: true, L: [T(1, e1[0], e1[1])], R: [T(1, e2[0], e2[1])] }, s180 = { L: [T(1, e1[0], e1[1]), T(1, e2[0], e2[1])], R: [T(1, 0, 180)] }, s90 = { L: [T(1, e1[0], e1[1]), T(1, e2[0], e2[1])], R: [T(1, 0, 90)] };
      if (kind === 'vert') { n1 = 'm∠AOB'; n2 = 'm∠COD'; var p1 = pt(O, 15, 4.5), p2 = pt(O, 15 + th, 4.5);
        f = { alt: 'Two lines cross at O, making vertical angles AOB and COD across from each other. Angle AOB is (' + eS(e1) + ') degrees and angle COD is (' + eS(e2) + ') degrees.', P: { O: O, A: p1, B: p2, C: pt(O, 195, 4.5), D: pt(O, 195 + th, 4.5) }, l: ['AC', 'BD'], ang: [['AOB', '(' + eS(e1) + ')°'], ['COD', '(' + eS(e2) + ')°']] };
        txt = 'Lines <span class="line">AC</span> and <span class="line">BD</span> cross at O. m∠AOB = (' + eS(e1) + ')° and m∠COD = (' + eS(e2) + ')°. Find both angles.';
        rels = [{ lab: 'Vertical angles are congruent: set them equal', ok: true, why: '<b>Vertical Angles Congruence Theorem.</b> Angles across from each other at an X are equal.', L: eq.L, R: eq.R },
          { lab: 'Vertical angles are supplementary: they add to 180°', ok: false, why: 'Vertical angles are across from each other. They are congruent (equal), not supplementary. The angles NEXT to each other make 180°.' },
          { lab: 'They are complementary: they add to 90°', ok: false, why: 'Nothing here is a right angle. Vertical angles are congruent.' }]; }
      else if (kind === 'lin') { n1 = 'm∠AOB'; n2 = 'm∠BOC';
        f = { alt: 'Line AC with point O on it and ray OB going up, making a linear pair: angle AOB is (' + eS(e1) + ') degrees and angle BOC is (' + eS(e2) + ') degrees.', P: { A: [0, 0], O: [5, 0], C: [10, 0], B: pt([5, 0], 180 - th, 4.5) }, l: ['AC'], r: ['OB'], ang: [['BOA', '(' + eS(e1) + ')°'], ['COB', '(' + eS(e2) + ')°']] };
        txt = '∠AOB and ∠BOC form a linear pair. m∠AOB = (' + eS(e1) + ')° and m∠BOC = (' + eS(e2) + ')°. Find both angles.';
        rels = [{ lab: 'A linear pair is supplementary: they add to 180°', ok: true, why: '<b>Linear Pair Postulate.</b> Together the two angles make a straight line, which is 180°.', L: s180.L, R: s180.R },
          { lab: 'Set the two angles equal', ok: false, why: 'They are only equal if each is 90°. A linear pair makes a straight line: they ADD to 180°.' },
          { lab: 'They add to 90°', ok: false, why: '90° is a right angle. These two angles make a straight line, which is 180°.' }]; }
      else { n1 = 'm∠AOB'; n2 = 'm∠BOC';
        f = { alt: 'Right angle AOC with ray OB inside it. Angle AOB is (' + eS(e1) + ') degrees and angle BOC is (' + eS(e2) + ') degrees.', P: { O: [1, 0.5], A: [9, 0.5], C: [1, 8.5], B: pt([1, 0.5], th, 7) }, r: ['OA', 'OB', 'OC'], rt: ['AOC'], ang: [['AOB', '(' + eS(e1) + ')°'], ['BOC', '(' + eS(e2) + ')°']] };
        txt = '∠AOC is a right angle and <span class="ray">OB</span> is inside it. m∠AOB = (' + eS(e1) + ')° and m∠BOC = (' + eS(e2) + ')°. Find both angles.';
        rels = [{ lab: 'They are complementary: they add to 90°', ok: true, why: '<b>Angle Addition + definition of a right angle.</b> The two parts fill the right angle, so they add to 90°.', L: s90.L, R: s90.R },
          { lab: 'They add to 180°', ok: false, why: 'Together they make a right angle (the box), which is 90°, not a straight line.' },
          { lab: 'Set the two angles equal', ok: false, why: 'Nothing says OB cuts the angle in half. The parts add to 90°.' }]; }
      var rest = kind === 'vert' ? null : kind === 'lin' ? 180 : 90;
      function altOf(me, other) { return rest === null ? A(me + ' = ' + other + ' (vertical angles are equal)', [other], function (g) { return g[other]; }, function () { return other; }, 'Vertical angles are congruent.')
        : A('Subtract: ' + me + ' = ' + rest + '° − ' + other, [other], function (g) { return rest - g[other]; }, function (g) { return rest + '° − ' + g[other] + '°'; }, 'The two angles add to ' + rest + '°, so the other one is what is left.'); }
      return { txt: txt, fig: f, rels: rels, finds: [F(n1, e1, 1, '°', [altOf(n1, n2)]), F(n2, e2, 1, '°', [altOf(n2, n1)])] }; } } });

  /* ---- 2.4 Algebraic reasoning: solve and name the property ---- */
  S.algprop = relSkill({ id: 'algprop', name: 'Solve and Justify (Properties of Equality)', u: 2, lesson: '2.4', blurb: 'Each step has a reason: Distributive, Subtraction, Division Property…', goal: 'Solve for x. Each step names its reason.', showStart: true,
    gen: function () { for (;;) { var x0 = rint(-6, 9), k = rint(2, 5), p = nz(-6, 6), c = Math.random() < 0.4 ? k * pick([-1, 2]) : rint(-3, k - 1); if (c === k || c === 0) continue; var d = k * (x0 + p) - c * x0;
      var st = { ph: 'eq', L: [T(k, 1, p)], R: [T(1, c, d)] };
      return { start: st, txt: '', rels: [], finds: [] }; } },
    card: function (s) { return '<div class="prob">' + sideStr(s.L).replace(/<span class="d[ft]">|<\/span>/g, '') + ' = ' + sideStr(s.R) + '</div>'; } });

  /* ---- 3.2 Parallel lines and a transversal ---- */
  var POS = { UL: 0, UR: 1, LL: 2, LR: 3 };
  var PAIRS = [['corresponding', 'eq', ['P', 'UL'], ['Q', 'UL']], ['corresponding', 'eq', ['P', 'UR'], ['Q', 'UR']], ['corresponding', 'eq', ['P', 'LL'], ['Q', 'LL']], ['corresponding', 'eq', ['P', 'LR'], ['Q', 'LR']],
    ['alternate interior', 'eq', ['P', 'LL'], ['Q', 'UR']], ['alternate interior', 'eq', ['P', 'LR'], ['Q', 'UL']], ['alternate exterior', 'eq', ['P', 'UL'], ['Q', 'LR']], ['alternate exterior', 'eq', ['P', 'UR'], ['Q', 'LL']],
    ['consecutive interior', 'sup', ['P', 'LL'], ['Q', 'UL']], ['consecutive interior', 'sup', ['P', 'LR'], ['Q', 'UR']]];
  function angName(w) { var at = w[0], ps = w[1]; if (at === 'P') return { UL: '_aP_t', UR: '_tP_b', LL: '_aPQ', LR: 'QP_b' }[ps]; return { UL: '_cQP', UR: 'PQ_d', LL: '_cQ_u', LR: '_uQ_d' }[ps]; }
  S.parallel = relSkill({ id: 'parallel', name: 'Parallel Lines: Find the Angles', u: 3, lesson: '3.2', blurb: 'Name the angle pair, write the equation, solve, find both angles.', goal: 'Find m∠1 and m∠2.',
    gen: function () { for (;;) {
      var pr = pick(PAIRS), th = rint(45, 75), val = function (w) { return w[1] === 'UR' || w[1] === 'LL' ? th : 180 - th; }, v1 = val(pr[2]), v2 = val(pr[3]);
      var x0 = rint(3, 16), a1 = rint(1, 6), a2 = rint(1, 6); if (pr[1] === 'eq' && a1 === a2) continue; var e1 = ex(a1, v1, x0), e2 = ex(a2, v2, x0); if (Math.abs(e1[1]) > 70 || Math.abs(e2[1]) > 70) continue;
      var qx = 3, Q = [qx, 0], dx = 4 / Math.tan(deg(th)), Pp = [Math.round((qx + dx) * 100) / 100, 4], dir = [dx / Math.hypot(dx, 4), 4 / Math.hypot(dx, 4)];
      var f = { alt: 'Two parallel lines m and n (arrow marks) are cut by a transversal. Angle 1 is (' + eS(e1) + ') degrees and angle 2 is (' + eS(e2) + ') degrees; they are ' + pr[0] + ' angles.', P: { _a: [0, 4], _b: [10, 4], _c: [0, 0], _d: [10, 0], P: Pp, Q: Q, _t: [Pp[0] + 2 * dir[0], Pp[1] + 2 * dir[1]], _u: [Q[0] - 2 * dir[0], Q[1] - 2 * dir[1]] },
        l: ['_a_b', '_c_d', 'QP'], par: [['_a_b', 1], ['_c_d', 1]], hide: 'PQ', ang: [[angName(pr[2]), '1'], [angName(pr[3]), '2']], txt: [[10.3, 4.4, 'm'], [10.3, 0.4, 'n']] };
      var eqR = pr[1] === 'eq', name = pr[0];
      var rels = [{ lab: (name.charAt(0).toUpperCase() + name.slice(1)) + ' angles are congruent: set them equal', ok: eqR, why: eqR ? '<b>' + name.replace(/\b\w/g, function (c) { return c.toUpperCase(); }) + ' Angles Theorem.</b> When the lines are parallel, ' + name + ' angles are equal.' : 'When the lines are parallel, ' + name + ' angles are SUPPLEMENTARY (they add to 180°), not equal. Look: one is acute and one is obtuse.', L: [T(1, e1[0], e1[1])], R: [T(1, e2[0], e2[1])] },
        { lab: (name.charAt(0).toUpperCase() + name.slice(1)) + ' angles are supplementary: they add to 180°', ok: !eqR, why: !eqR ? '<b>Consecutive Interior Angles Theorem.</b> When the lines are parallel, consecutive (same-side) interior angles add to 180°.' : 'When the lines are parallel, ' + name + ' angles are CONGRUENT (equal), not supplementary. Look: they are the same size.', L: [T(1, e1[0], e1[1]), T(1, e2[0], e2[1])], R: [T(1, 0, 180)] },
        { lab: 'They are complementary: they add to 90°', ok: false, why: 'Nothing here is a right angle. Parallel lines make angle pairs that are either equal or add to 180°.' }];
      function altOf(me, other) { return eqR ? A(me + ' = ' + other + ' (' + name + ' angles are equal)', [other], function (g) { return g[other]; }, function () { return other; }, 'The two angles are congruent.')
        : A('Subtract: ' + me + ' = 180° − ' + other, [other], function (g) { return 180 - g[other]; }, function (g) { return '180° − ' + g[other] + '°'; }, 'The two angles add to 180°.'); }
      return { txt: 'Line m ∥ line n. m∠1 = (' + eS(e1) + ')° and m∠2 = (' + eS(e2) + ')°. Find m∠1 and m∠2.', fig: f, rels: rels, finds: [F('m∠1', e1, 1, '°', [altOf('m∠1', 'm∠2')]), F('m∠2', e2, 1, '°', [altOf('m∠2', 'm∠1')])] }; } } });

  /* ---- 5.1 Triangle Sum and Exterior Angle ---- */
  function triPts(A0, B0) { var tA = Math.tan(deg(A0)), tB = Math.tan(deg(B0)), x = 8 * tB / (tA + tB); return [Math.round(x * 100) / 100, Math.round(x * tA * 100) / 100]; }
  S.tri = relSkill({ id: 'tri', name: 'Triangle Sum and Exterior Angles', u: 5, lesson: '5.1', blurb: 'Inside angles add to 180°. An exterior angle equals the two far inside angles.', goal: '',
    gen: function () { for (;;) {
      var Aa = rint(35, 75), Bb = rint(35, 75), Cc = 180 - Aa - Bb; if (Cc < 30) continue; var x0 = rint(2, 12), C = triPts(Aa, Bb); if (C[1] > 7) continue;
      if (Math.random() < 0.5) { var eA = ex(rint(1, 5), Aa, x0), eB = ex(rint(1, 5), Bb, x0), eC = ex(rint(1, 5), Cc, x0); if ([eA, eB, eC].some(function (e) { return Math.abs(e[1]) > 50; })) continue;
        function al3(me, o1, o2) { return A('Subtract: ' + me + ' = 180° − ' + o1 + ' − ' + o2, [o1, o2], function (g) { return 180 - g[o1] - g[o2]; }, function (g) { return '180° − ' + g[o1] + '° − ' + g[o2] + '°'; }, '<b>Triangle Sum Theorem.</b> Whatever is left of 180° is the third angle.'); }
        return { txt: 'In △ABC, m∠A = (' + eS(eA) + ')°, m∠B = (' + eS(eB) + ')°, and m∠C = (' + eS(eC) + ')°. Find all three angles.',
          fig: { alt: 'Triangle ABC with angle A (' + eS(eA) + ') degrees, angle B (' + eS(eB) + ') degrees, and angle C (' + eS(eC) + ') degrees.', P: { A: [0, 0], B: [8, 0], C: C }, s: ['ABCA'], ang: [['CAB', '(' + eS(eA) + ')°'], ['ABC', '(' + eS(eB) + ')°'], ['BCA', '(' + eS(eC) + ')°']] },
          rels: [{ lab: 'The three angles add to 180°', ok: true, why: '<b>Triangle Sum Theorem.</b> The angles inside any triangle add to 180°.', L: [T(1, eA[0], eA[1]), T(1, eB[0], eB[1]), T(1, eC[0], eC[1])], R: [T(1, 0, 180)] },
            { lab: 'The three angles add to 360°', ok: false, why: '360° is for a quadrilateral (4 sides). A triangle’s angles add to 180°.' },
            { lab: 'The three angles add to 90°', ok: false, why: 'Only the two acute angles of a RIGHT triangle add to 90°. All three angles add to 180°.' }],
          finds: [F('m∠A', eA, 1, '°', [al3('m∠A', 'm∠B', 'm∠C')]), F('m∠B', eB, 1, '°', [al3('m∠B', 'm∠A', 'm∠C')]), F('m∠C', eC, 1, '°', [al3('m∠C', 'm∠A', 'm∠B')])] }; }
      var E0 = Aa + Cc, eA2 = ex(rint(1, 4), Aa, x0), eC2 = ex(rint(1, 4), Cc, x0), eE = ex(rint(2, 7), E0, x0); if ([eA2, eC2, eE].some(function (e) { return Math.abs(e[1]) > 60; }) || eE[0] === eA2[0] + eC2[0]) continue;
      return { txt: 'In △ABC, <span class="ov">AB</span> is extended to D. m∠A = (' + eS(eA2) + ')°, m∠C = (' + eS(eC2) + ')°, and the exterior angle m∠CBD = (' + eS(eE) + ')°. Find m∠CBD.',
        fig: { alt: 'Triangle ABC with side AB extended past B to D. Angle A is (' + eS(eA2) + ') degrees, angle C is (' + eS(eC2) + ') degrees, and exterior angle CBD is (' + eS(eE) + ') degrees.', P: { A: [0, 0], B: [8, 0], C: C, D: [11, 0] }, s: ['ABCA', 'BD'], ang: [['CAB', '(' + eS(eA2) + ')°'], ['BCA', '(' + eS(eC2) + ')°'], ['DBC', '(' + eS(eE) + ')°']] },
        rels: [{ lab: 'The exterior angle equals the two remote inside angles added', ok: true, why: '<b>Exterior Angle Theorem.</b> m∠CBD = m∠A + m∠C.', L: [T(1, eE[0], eE[1])], R: [T(1, eA2[0], eA2[1]), T(1, eC2[0], eC2[1])] },
          { lab: 'Use the linear pair first: inside ∠B = 180° − m∠CBD, then add all three inside angles to 180°', ok: true, tag: 'set2', why: '<b>Linear Pair + Triangle Sum.</b> This works too, just longer: m∠A + m∠C + (180 − m∠CBD) = 180.', L: [T(1, eA2[0], eA2[1]), T(1, eC2[0], eC2[1]), T(1, 0, 180), T(-1, eE[0], eE[1])], R: [T(1, 0, 180)] },
          { lab: 'The exterior angle plus the two inside angles add to 180°', ok: false, why: 'The exterior angle is outside the triangle, so it isn’t one of the three inside angles. It EQUALS the two remote inside angles added.' },
          { lab: 'The exterior angle equals m∠A', ok: false, why: 'It equals BOTH remote inside angles added: m∠A + m∠C.' }],
        finds: [F('m∠A', eA2), F('m∠C', eC2), F('m∠CBD', eE, 1, '°', [A('Add: m∠CBD = m∠A + m∠C', ['m∠A', 'm∠C'], function (g) { return g['m∠A'] + g['m∠C']; }, function (g) { return g['m∠A'] + '° + ' + g['m∠C'] + '°'; }, '<b>Exterior Angle Theorem.</b> Add the two remote inside angles.')])] }; } } });

  /* ---- 5.4 Isosceles triangles ---- */
  S.iso = relSkill({ id: 'iso', name: 'Isosceles Triangles: Base Angles', u: 5, lesson: '5.4', blurb: 'Base angles are equal; then the Triangle Sum finds the top angle.', goal: 'Find m∠C.',
    gen: function () { for (;;) { var b0 = rint(35, 72), x0 = rint(2, 12), a1 = rint(1, 5), a2 = rint(1, 5); if (a1 === a2) continue; var e1 = ex(a1, b0, x0), e2 = ex(a2, b0, x0); if (Math.abs(e1[1]) > 50 || Math.abs(e2[1]) > 50) continue;
      var h = Math.min(7, 4 * Math.tan(deg(b0)));
      return { txt: 'In △ABC, <span class="ov">CA</span> ≅ <span class="ov">CB</span>. m∠A = (' + eS(e1) + ')° and m∠B = (' + eS(e2) + ')°. Find m∠C.',
        fig: { alt: 'Isosceles triangle ABC. Tick marks show sides CA and CB are equal. Angle A is (' + eS(e1) + ') degrees and angle B is (' + eS(e2) + ') degrees.', P: { A: [0, 0], B: [8, 0], C: [4, Math.round(h * 100) / 100] }, s: ['ABCA'], tick: [['CA', 1], ['CB', 1]], ang: [['CAB', '(' + eS(e1) + ')°'], ['ABC', '(' + eS(e2) + ')°']], nts: h >= 7 },
        rels: [{ lab: 'The base angles are congruent: set m∠A = m∠B', ok: true, why: '<b>Base Angles Theorem.</b> If two sides of a triangle are congruent, the angles opposite them are congruent.', L: [T(1, e1[0], e1[1])], R: [T(1, e2[0], e2[1])] },
          { lab: 'The base angles add to 180°', ok: false, why: 'All THREE angles add to 180°. The two base angles are equal to each other.' },
          { lab: 'The base angles add to 90°', ok: false, why: 'That only happens in a right isosceles triangle. Here the base angles are equal to each other.' }],
        finds: [F('m∠A', e1, 0, '°'), F('m∠B', e2, 0, '°', [A('m∠B = m∠A (base angles are equal)', ['m∠A'], function (g) { return g['m∠A']; }, function () { return 'm∠A'; }, 'The base angles are congruent.')]),
          F('m∠C', null, 1, '°', [A('m∠C = 180° − 2 · m∠A', ['m∠A'], function (g) { return 180 - 2 * g['m∠A']; }, function (g) { return '180° − 2(' + g['m∠A'] + '°)'; }, '<b>Triangle Sum Theorem.</b> The two equal base angles take 2 × ' + '' + 'm∠A; the top angle is what is left of 180°.'),
            A('m∠C = 180° − m∠A − m∠B', ['m∠A', 'm∠B'], function (g) { return 180 - g['m∠A'] - g['m∠B']; }, function (g) { return '180° − ' + g['m∠A'] + '° − ' + g['m∠B'] + '°'; }, '<b>Triangle Sum Theorem.</b> The three angles add to 180°.')])] }; } } });

  /* ---- 6.1 Perpendicular bisector ---- */
  S.perpbis = relSkill({ id: 'perpbis', name: 'Perpendicular Bisector Theorem', u: 6, lesson: '6.1', blurb: 'A point on the perpendicular bisector is the same distance from both ends.', goal: 'Find PA and PB.',
    gen: function () { for (;;) { var x0 = rint(2, 9), v = rint(6, 20), a1 = rint(1, 5), a2 = rint(1, 5); if (a1 === a2) continue; var e1 = ex(a1, v, x0), e2 = ex(a2, v, x0);
      return { txt: 'Point P is on the perpendicular bisector of <span class="ov">AB</span>. PA = ' + eS(e1) + ' and PB = ' + eS(e2) + '. Find PA and PB.',
        fig: { alt: 'Segment AB with its perpendicular bisector through midpoint M (right angle mark). Point P is on the bisector. PA is ' + eS(e1) + ' and PB is ' + eS(e2) + '.', P: { A: [0, 0], B: [8, 0], M: [4, 0], P: [4, 5] }, s: ['AB', 'PA', 'PB', 'PM'], rt: ['PMB'], tick: [['AM', 1], ['MB', 1]], sl: [['PA', eS(e1)], ['PB', eS(e2), -1]], nts: true },
        rels: [{ lab: 'PA = PB', ok: true, why: '<b>Perpendicular Bisector Theorem.</b> Any point on the perpendicular bisector is the same distance from A and from B.', L: [T(1, e1[0], e1[1])], R: [T(1, e2[0], e2[1])] },
          { lab: 'PA + PB = AB', ok: false, why: 'P is not on <span class="ov">AB</span>, so PA and PB don’t add up to AB. The theorem says they are EQUAL.' },
          { lab: 'PA = 2 · PB', ok: false, why: 'The theorem says the two distances are EQUAL.' }],
        finds: [F('PA', e1, 1, '', [A('PA = PB (they are equal)', ['PB'], function (g) { return g.PB; }, function () { return 'PB'; }, 'The two distances are equal.')]), F('PB', e2, 1, '', [A('PB = PA (they are equal)', ['PA'], function (g) { return g.PA; }, function () { return 'PA'; }, 'The two distances are equal.')])] }; } } });

  /* ---- 6.3 Centroid ---- */
  S.centroid = relSkill({ id: 'centroid', name: 'Centroid: the 2 : 1 Rule', u: 6, lesson: '6.3', blurb: 'The centroid is 2/3 of the way down each median: AG = 2 · GD.', goal: 'Find AD.',
    gen: function () { for (;;) { var x0 = rint(2, 8), v = rint(3, 10), a2 = rint(1, 3), a1 = pick([2, 4, 6]); if (a1 === 2 * a2) continue; var e2 = ex(a2, v, x0), e1 = ex(a1, 2 * v, x0); if (e1[1] % 2) continue;
      var Aa = [2, 7], D = [5, 0], G = [Math.round((2 + 2 / 3 * 3) * 100) / 100, Math.round((7 - 2 / 3 * 7) * 100) / 100];
      return { txt: 'G is the centroid of △ABC, and <span class="ov">AD</span> is a median. AG = ' + eS(e1) + ' and GD = ' + eS(e2) + '. Find AD.',
        fig: { alt: 'Triangle ABC with median AD to the midpoint D of BC (tick marks). The centroid G is on AD. AG is ' + eS(e1) + ' and GD is ' + eS(e2) + '.', P: { A: Aa, B: [0, 0], C: [10, 0], D: D, G: G }, s: ['ABCA', 'AD'], tick: [['BD', 1], ['DC', 1]], sl: [['AG', eS(e1)], ['GD', eS(e2)]], nts: true },
        rels: [{ lab: 'AG = 2 · GD', ok: true, why: '<b>Centroid Theorem.</b> The centroid is two-thirds of the way from the vertex, so the vertex part is twice the midpoint part.', L: [T(1, e1[0], e1[1])], R: [T(2, e2[0], e2[1])] },
          { lab: 'GD = ½ · AG', ok: true, tag: 'set2', why: '<b>Centroid Theorem.</b> Same rule, written the other way: the short part is half the long part.', L: [T(1, e2[0], e2[1])], R: [T(0.5, e1[0], e1[1])] },
          { lab: 'AG = GD', ok: false, why: 'The centroid is NOT the midpoint of the median. It is 2/3 of the way down: AG is twice GD.' },
          { lab: 'GD = 2 · AG', ok: false, why: 'Backwards: the part from the VERTEX (AG) is the long one, twice GD.' }],
        finds: [F('AG', e1, 0, '', [A('AG = 2 · GD', ['GD'], function (g) { return 2 * g.GD; }, function (g) { return '2(' + g.GD + ')'; }, '<b>Centroid Theorem.</b>')]), F('GD', e2, 0, '', [A('GD = ½ · AG', ['AG'], function (g) { return g.AG / 2; }, function (g) { return '½(' + g.AG + ')'; }, '<b>Centroid Theorem.</b>')]),
          F('AD', null, 1, '', [A('Add: AD = AG + GD', ['AG', 'GD'], function (g) { return g.AG + g.GD; }, function (g) { return g.AG + ' + ' + g.GD; }, '<b>Segment Addition.</b> The median is the two parts together.'), A('AD = 3 · GD', ['GD'], function (g) { return 3 * g.GD; }, function (g) { return '3(' + g.GD + ')'; }, 'AG is two GDs, so the whole median is three GDs.')])] }; } } });

  /* ---- 6.4 Midsegment ---- */
  S.midseg = relSkill({ id: 'midseg', name: 'Triangle Midsegment', u: 6, lesson: '6.4', blurb: 'A midsegment is half as long as the side it is parallel to.', goal: 'Find DE and BC.',
    gen: function () { for (;;) { var x0 = rint(2, 9), v = rint(4, 15), a1 = rint(1, 3), a2 = pick([2, 4, 6]); if (a2 === 2 * a1) continue; var e1 = ex(a1, v, x0), e2 = ex(a2, 2 * v, x0); if (e2[1] % 2) continue;
      return { txt: 'D and E are the midpoints of <span class="ov">AB</span> and <span class="ov">AC</span>, so <span class="ov">DE</span> is a midsegment. DE = ' + eS(e1) + ' and BC = ' + eS(e2) + '. Find DE and BC.',
        fig: { alt: 'Triangle ABC with D the midpoint of AB and E the midpoint of AC (tick marks). Midsegment DE is parallel to BC. DE is ' + eS(e1) + ' and BC is ' + eS(e2) + '.', P: { A: [3, 6], B: [0, 0], C: [10, 0], D: [1.5, 3], E: [6.5, 3] }, s: ['ABCA', 'DE'], tick: [['AD', 1], ['DB', 1], ['AE', 2], ['EC', 2]], par: [['DE', 1], ['BC', 1]], sl: [['DE', eS(e1)], ['BC', eS(e2), -1]], nts: true },
        rels: [{ lab: 'DE = ½ · BC', ok: true, why: '<b>Triangle Midsegment Theorem.</b> The midsegment is half as long as the third side.', L: [T(1, e1[0], e1[1])], R: [T(0.5, e2[0], e2[1])] },
          { lab: '2 · DE = BC', ok: true, tag: 'set2', why: '<b>Triangle Midsegment Theorem.</b> Same rule, written without a fraction: the third side is twice the midsegment.', L: [T(2, e1[0], e1[1])], R: [T(1, e2[0], e2[1])] },
          { lab: 'DE = BC', ok: false, why: 'They are parallel, but not the same length: the midsegment is HALF of BC.' },
          { lab: 'DE = 2 · BC', ok: false, why: 'Backwards: the midsegment is the SHORT one, half of BC.' }],
        finds: [F('DE', e1, 1, '', [A('DE = ½ · BC', ['BC'], function (g) { return g.BC / 2; }, function (g) { return '½(' + g.BC + ')'; }, '<b>Midsegment Theorem.</b> Half of BC.')]), F('BC', e2, 1, '', [A('BC = 2 · DE', ['DE'], function (g) { return 2 * g.DE; }, function (g) { return '2(' + g.DE + ')'; }, '<b>Midsegment Theorem.</b> Twice DE.')])] }; } } });

  /* =====================================================================================================
     COORDINATE SKILLS: distance, midpoint, slope, equations of lines, transformations
     ===================================================================================================== */
  function P2(n, p) { return n + '(' + mn(p[0]) + ', ' + mn(p[1]) + ')'; }
  function gridFig(pts, extra) { var xs = [], ys = [], P = {}, L = {}; pts.forEach(function (q) { P[q[0]] = q[1]; L[q[0]] = P2(q[0], q[1]); xs.push(q[1][0]); ys.push(q[1][1]); });
    var x0 = Math.min(-1, Math.min.apply(null, xs) - 1), x1 = Math.max(1, Math.max.apply(null, xs) + 1), y0 = Math.min(-1, Math.min.apply(null, ys) - 1), y1 = Math.max(1, Math.max.apply(null, ys) + 1);
    var f = { alt: 'Coordinate grid with ' + pts.map(function (q) { return P2(q[0], q[1]); }).join(' and ') + '.', P: P, L: L, grid: [x0, x1, y0, y1] }; for (var k in extra || {}) f[k] = extra[k]; return f; }
  function coordCard(txt, fig) { return '<div class="prob" style="font-size:clamp(18px,2.2vw,22px);font-weight:700">' + txt + '</div>' + (fig ? '<div class="pfig" style="max-width:380px">' + figHTML(fig) + '</div>' : ''); }
  function twoPts(spread) { for (;;) { var a = [rint(-5, 5), rint(-5, 5)], b = [rint(-5, 5), rint(-5, 5)]; if (a[0] !== b[0] && a[1] !== b[1] && Math.abs(a[0] - b[0]) >= (spread || 2)) return [a, b]; } }

  /* ---- 1.3 Distance formula ---- */
  S.dist = { id: 'dist', name: 'The Distance Formula', u: 1, lesson: '1.3', blurb: 'Change in x, change in y, square, add, square root.', goal: '', noStart: true,
    gen: function () { var pp = Math.random() < 0.5 ? (function () { for (;;) { var t = pick([[3, 4], [6, 8], [5, 12], [4, 3], [8, 6]]), a = [rint(-5, 2), rint(-5, 1)], b = [a[0] + t[0], a[1] + t[1] * pick([1, -1])]; if (Math.abs(b[0]) <= 7 && Math.abs(b[1]) <= 7) return [a, b]; } })() : twoPts(2);
      return { dx: null, dy: null, sq: false, sum: false, rt: false, _p: { A: pp[0], B: pp[1] } }; },
    card: function (s) { var P = s._p; return coordCard('Find the distance between ' + P2('A', P.A) + ' and ' + P2('B', P.B) + '. Use d = √((x₂ − x₁)² + (y₂ − y₁)²).', gridFig([['A', P.A], ['B', P.B]], { s: ['AB'] })); },
    pref: ['dx', 'dy', 'sq', 'sum', 'rt'],
    view: function (s) { return s.row || null; },
    moves: function (s) { var P = s._p, M = [], A0 = P.A, B0 = P.B, dx = B0[0] - A0[0], dy = B0[1] - A0[1];
      if (s.dx === null) M.push(ok('Find the change in x: x₂ − x₁', cp(s, { dx: dx, row: 'x₂ − x₁ = ' + mn(B0[0]) + ' − ' + par(A0[0]) + ' = ' + mn(dx) }), 'Subtract the x-coordinates (B minus A). It can come out negative; squaring will fix that.', 'dx'));
      if (s.dy === null) M.push(ok('Find the change in y: y₂ − y₁', cp(s, { dy: dy, row: 'y₂ − y₁ = ' + mn(B0[1]) + ' − ' + par(A0[1]) + ' = ' + mn(dy) }), 'Subtract the y-coordinates in the same order (B minus A).', 'dy'));
      if (s.dx !== null && s.dy !== null && !s.sq) { M.push(ok('Square both changes', cp(s, { sq: true, row: { full: par(dx) + '² = ' + dx * dx + ' &nbsp;&nbsp; ' + par(dy) + '² = ' + dy * dy } }), 'The changes are the legs of a right triangle. Squaring makes both positive. (A negative times a negative is positive.)', 'sq'));
        M.push(no('Add the changes: ' + mn(dx) + ' + ' + par(dy), 'The changes are the legs of a right triangle, so this is the Pythagorean Theorem: square them first, then add.')); }
      if (s.sq && !s.sum) { M.push(ok('Add the squares under the square root', cp(s, { sum: true, row: 'd = √(' + dx * dx + ' + ' + dy * dy + ') = √' + (dx * dx + dy * dy) }), 'd = √(' + dx * dx + ' + ' + dy * dy + '). Add first, then take the square root.', 'sum'));
        M.push(no('Take the square root of each square, then add', '√(' + dx * dx + ' + ' + dy * dy + ') is NOT √' + dx * dx + ' + √' + dy * dy + '. That would give ' + (Math.abs(dx) + Math.abs(dy)) + ', which is too long. Add first, then take one square root.')); }
      if (s.sum && !s.rt) { var n = dx * dx + dy * dy, q = sq(n), r = Math.sqrt(n);
        M.push(ok(q[1] === 1 ? 'Take the square root' : 'Simplify the square root', cp(s, { rt: true, row: 'd = √' + n + ' = ' + (q[1] === 1 ? q[0] : (q[0] > 1 ? q[0] : '') + '√' + q[1] + ' ≈ ' + (Math.round(r * 10) / 10)) }), q[1] === 1 ? '√' + n + ' = ' + q[0] + ' because ' + q[0] + ' × ' + q[0] + ' = ' + n + '.' : q[0] > 1 ? n + ' = ' + q[0] * q[0] + ' × ' + q[1] + ', and √' + q[0] * q[0] + ' = ' + q[0] + '. So √' + n + ' = ' + q[0] + '√' + q[1] + ', about ' + (Math.round(r * 10) / 10) + '.' : n + ' has no perfect-square factor, so it stays √' + n + ', about ' + (Math.round(r * 10) / 10) + '.', 'rt')); }
      return M; },
    done: function (s) { return s.rt; },
    answer: function (s) { var n = (s._p.B[0] - s._p.A[0]) * (s._p.B[0] - s._p.A[0]) + (s._p.B[1] - s._p.A[1]) * (s._p.B[1] - s._p.A[1]), q = sq(n); return { full: 'AB = ' + (q[1] === 1 ? q[0] : (q[0] > 1 ? q[0] : '') + '√' + q[1] + ' ≈ ' + Math.round(Math.sqrt(n) * 10) / 10) }; } };

  /* ---- 1.3 Midpoint formula (and the missing endpoint) ---- */
  S.midpt = { id: 'midpt', name: 'The Midpoint Formula', u: 1, lesson: '1.3', blurb: 'Average the x’s, average the y’s. Or find a missing endpoint.', goal: '', noStart: true,
    gen: function () { var pp = twoPts(2), kind = Math.random() < 0.6 ? 'mid' : 'end'; var M0 = [(pp[0][0] + pp[1][0]) / 2, (pp[0][1] + pp[1][1]) / 2];
      if (kind === 'end') { pp = (function () { for (;;) { var a = [rint(-5, 5), rint(-5, 5)], m = [rint(-4, 4), rint(-4, 4)], b = [2 * m[0] - a[0], 2 * m[1] - a[1]]; if (Math.abs(b[0]) <= 8 && Math.abs(b[1]) <= 8 && a[0] !== m[0] && a[1] !== m[1]) return [a, b, m]; } })(); M0 = pp[2]; }
      return { x: null, y: null, _p: { kind: kind, A: pp[0], B: pp[1], M: M0 } }; },
    card: function (s) { var P = s._p; return P.kind === 'mid' ? coordCard('Find the midpoint M of ' + P2('A', P.A) + ' and ' + P2('B', P.B) + '.', gridFig([['A', P.A], ['B', P.B]], { s: ['AB'] }))
      : coordCard('M' + '(' + mn(P.M[0]) + ', ' + mn(P.M[1]) + ') is the midpoint of <span class="ov">AB</span>, and ' + P2('A', P.A) + '. Find B.', gridFig([['A', P.A], ['M', P.M]], { s: ['AM'] })); },
    pref: ['x', 'y'],
    view: function (s) { return s.row || null; },
    moves: function (s) { var P = s._p, M = [];
      if (P.kind === 'mid') {
        if (s.x === null) M.push(ok('Average the x’s: (x₁ + x₂) ÷ 2', cp(s, { x: P.M[0], row: 'x = (' + mn(P.A[0]) + ' + ' + par(P.B[0]) + ') ÷ 2 = ' + mn(P.A[0] + P.B[0]) + ' ÷ 2 = ' + mn(P.M[0]) }), 'The midpoint is halfway, so its x is the average of the two x’s: add them, then divide by 2.', 'x'));
        if (s.y === null) M.push(ok('Average the y’s: (y₁ + y₂) ÷ 2', cp(s, { y: P.M[1], row: 'y = (' + mn(P.A[1]) + ' + ' + par(P.B[1]) + ') ÷ 2 = ' + mn(P.A[1] + P.B[1]) + ' ÷ 2 = ' + mn(P.M[1]) }), 'Its y is the average of the two y’s.', 'y'));
        if (s.x === null || s.y === null) M.push(no('Subtract the coordinates and divide by 2', 'Midpoint AVERAGES: add, then divide by 2. Subtracting is for distance and slope.'));
      } else {
        if (s.x === null) M.push(ok('Find B’s x: double M’s x, then subtract A’s x', cp(s, { x: P.B[0], row: 'x = 2(' + mn(P.M[0]) + ') − ' + par(P.A[0]) + ' = ' + mn(P.B[0]) }), 'M is the average, so A’s x + B’s x = 2 × M’s x. B’s x = 2(' + mn(P.M[0]) + ') − ' + par(P.A[0]) + '. (Or count: B is as far past M as A is before it.)', 'x'));
        if (s.y === null) M.push(ok('Find B’s y: double M’s y, then subtract A’s y', cp(s, { y: P.B[1], row: 'y = 2(' + mn(P.M[1]) + ') − ' + par(P.A[1]) + ' = ' + mn(P.B[1]) }), 'Same idea for y: B’s y = 2(' + mn(P.M[1]) + ') − ' + par(P.A[1]) + '.', 'y'));
        if (s.x === null || s.y === null) M.push(no('Average A and M', 'That finds the point halfway between A and M. M is already the middle; B is as far past M as A is before it.'));
      }
      return M; },
    done: function (s) { return s.x !== null && s.y !== null; },
    answer: function (s) { var P = s._p; return { full: P.kind === 'mid' ? P2('M', P.M) : P2('B', P.B) }; } };

  /* ---- 3.5 Slope ---- */
  S.slope = { id: 'slope', name: 'Slope from Two Points', u: 3, lesson: '3.5', blurb: 'Rise over run, subtracting in the same order. Either order works if you keep it.', goal: '', noStart: true,
    gen: function () { var pp = twoPts(1); return { r: null, u: null, o: 0, m: false, _p: { A: pp[0], B: pp[1] } }; },
    card: function (s) { var P = s._p; return coordCard('Find the slope of the line through ' + P2('A', P.A) + ' and ' + P2('B', P.B) + '.', gridFig([['A', P.A], ['B', P.B]], { l: ['AB'] })); },
    pref: ['r', 'u', 'm'],
    view: function (s) { return s.row || null; },
    moves: function (s) { var P = s._p, M = [], A0 = P.A, B0 = P.B;
      function rise(o) { return o === 1 ? B0[1] - A0[1] : A0[1] - B0[1]; } function run(o) { return o === 1 ? B0[0] - A0[0] : A0[0] - B0[0]; }
      if (s.r === null) { M.push(ok('Find the rise: y₂ − y₁ (B minus A)', cp(s, { r: rise(1), o: s.o || 1, row: 'rise = ' + mn(B0[1]) + ' − ' + par(A0[1]) + ' = ' + mn(rise(1)) }), 'Rise is the change in y. Here we subtract B minus A.', s.o === 2 ? 'x' : 'r'));
        M.push(ok('Find the rise: y₁ − y₂ (A minus B)', cp(s, { r: rise(2), o: s.o || 2, row: 'rise = ' + mn(A0[1]) + ' − ' + par(B0[1]) + ' = ' + mn(rise(2)) }), 'This order works too, as long as the run uses the SAME order (A minus B).', s.o === 2 ? 'r' : 'r2')); }
      if (s.u === null) { M.push(ok('Find the run: x₂ − x₁ (B minus A)', cp(s, { u: run(1), o: s.o || 1, row: 'run = ' + mn(B0[0]) + ' − ' + par(A0[0]) + ' = ' + mn(run(1)) }), 'Run is the change in x, subtracted in the same order as the rise.', 'u'));
        M.push(ok('Find the run: x₁ − x₂ (A minus B)', cp(s, { u: run(2), o: s.o || 2, row: 'run = ' + mn(A0[0]) + ' − ' + par(B0[0]) + ' = ' + mn(run(2)) }), 'Run is the change in x, in the same order as the rise (A minus B).', 'u2')); }
      if (s.o) M = M.filter(function (m) { var o2 = /B minus A/.test(m.label) ? 1 : 2; if (o2 !== s.o) { m.ok = false; m.why = 'Keep the SAME order for both: you did ' + (s.o === 1 ? 'B minus A' : 'A minus B') + ' already. Mixing the order flips the sign of the slope.'; delete m.to; } return true; });
      if (s.r !== null && s.u !== null && !s.m) { var q = rat(s.r, s.u);
        M.push(ok('Divide: slope = rise ÷ run', cp(s, { m: true, row: 'm = ' + fr(mn(s.r), mn(s.u)) + ' = ' + ratS(q) }), 'Slope is rise over run: ' + mn(s.r) + ' ÷ ' + par(s.u) + (q[1] !== Math.abs(s.u) || q[0] !== s.r ? ', reduced' : '') + '. ' + (q[0] > 0 ? 'Positive: the line goes up to the right.' : 'Negative: the line goes down to the right.'), 'm'));
        M.push(no('Divide: run ÷ rise', 'Slope is RISE over run: the change in y goes on top.')); }
      return M; },
    done: function (s) { return s.m; },
    answer: function (s) { var P = s._p; return { full: 'm = ' + ratS(rat(P.B[1] - P.A[1], P.B[0] - P.A[0])) }; } };

  /* ---- 3.6 Equation of a parallel or perpendicular line ---- */
  S.lineq = { id: 'lineq', name: 'Parallel and Perpendicular Lines', u: 3, lesson: '3.6', blurb: 'Find the slope, use it (same or opposite reciprocal), then point-slope form or y = mx + b.', goal: '', noStart: true,
    gen: function () { for (;;) { var m0 = nz(-4, 4), b0 = rint(-6, 6), kind = pick(['par', 'perp']), std = Math.random() < 0.4, Bc = std ? pick([1, 2, 3, -1]) : 1, Ac = -m0 * Bc, Cc = b0 * Bc;
      var m1 = kind === 'par' ? [m0, 1] : rat(-1, m0), x1 = kind === 'par' ? rint(-5, 5) : m1[1] * nz(-2, 2), y1 = rint(-6, 6), b1 = y1 - m1[0] * x1 / m1[1]; if (b1 % 1) continue; if (kind === 'par' && b1 === b0) continue;
      return { st: 'g', _p: { m0: m0, b0: b0, kind: kind, std: std, A: Ac, B: Bc, C: Cc, m1: m1, x1: x1, y1: y1, b1: b1 } }; } },
    card: function (s) { var P = s._p, given = P.std ? terms2(P.A, P.B) + ' = ' + mn(P.C) : 'y = ' + coef(P.m0, 'x') + plusK(P.b0);
      return '<div class="prob" style="font-size:clamp(18px,2.2vw,22px);font-weight:700">Write the equation of the line through (' + mn(P.x1) + ', ' + mn(P.y1) + ') that is ' + (P.kind === 'par' ? 'parallel' : 'perpendicular') + ' to ' + given + '.</div>'; },
    pref: ['solve', 'read', 'm1', 'ps', 'pd', 'pa', 'pb', 'pm', 'ps2', 'pw'],
    view: function (s) { return s.row || null; },
    moves: function (s) { var P = s._p, M = [], m1 = P.m1, x1 = P.x1, y1 = P.y1;
      var mxS = ratX(m1), mS = ratS(m1);
      if (s.st === 'g') {
        if (P.std) { M.push(ok('Solve the given line for y', { st: 'm0', row: 'y = ' + coef(P.m0, 'x') + plusK(P.b0), _p: P }, '<b>Get y alone:</b> subtract ' + coef(P.A, 'x') + ' from both sides, then divide every term by ' + mn(P.B) + '. Now the number in front of x is the slope: ' + mn(P.m0) + '.', 'solve'));
          M.push(no('The slope is ' + mn(P.A) + ' (the number with x)', 'Only in y = mx + b form is the x number the slope. Solve for y first.')); }
        else { M.push(ok('Read the slope of the given line', { st: 'm0', row: 'm = ' + mn(P.m0), _p: P }, 'In y = mx + b, the slope m is the number in front of x: ' + mn(P.m0) + '.', 'read'));
          M.push(no('The slope is ' + mn(P.b0), 'That is b, the y-intercept. The slope is the number in front of x.')); }
      } else if (s.st === 'm0') {
        if (P.kind === 'par') { M.push(ok('Parallel lines have the same slope: m = ' + mn(P.m0), { st: 'm1', row: 'new m = ' + mn(P.m0), _p: P }, '<b>Parallel lines have equal slopes.</b> They rise at the same rate, so they never meet.', 'm1'));
          M.push(no('Use the opposite reciprocal: m = ' + ratS(rat(-1, P.m0)), 'The opposite reciprocal is for PERPENDICULAR lines. Parallel lines have the same slope.')); }
        else { M.push(ok('Perpendicular: use the opposite reciprocal, m = ' + mS, { st: 'm1', row: 'new m = ' + mS, _p: P }, '<b>Perpendicular slopes are opposite reciprocals.</b> Flip ' + mn(P.m0) + ' over (reciprocal) and change the sign: ' + mS + '. Check: ' + mn(P.m0) + ' × ' + mS + ' = −1.', 'm1'));
          M.push(no('Use the opposite: m = ' + mn(-P.m0), 'Perpendicular needs BOTH: change the sign AND flip the fraction. ' + mn(-P.m0) + ' only changes the sign.'));
          if (Math.abs(P.m0) !== 1) M.push(no('Use the reciprocal: m = ' + ratS(rat(1, P.m0)), 'Perpendicular needs BOTH: flip the fraction AND change the sign.'));
          M.push(no('Use the same slope: m = ' + mn(P.m0), 'Same slope makes PARALLEL lines. Perpendicular lines use the opposite reciprocal.')); }
      } else if (s.st === 'm1') {
        M.push(ok('Use point-slope form: y − y₁ = m(x − x₁)', { st: 'ps', row: 'y' + plusK(-y1) + ' = <span class="df">' + mS + '</span>(<span class="dt">x</span>' + (x1 ? (x1 > 0 ? ' − ' : ' + ') + '<span class="dt">' + Math.abs(x1) + '</span>' : '') + ')', _p: P }, '<b>Point-slope form.</b> Put in the slope ' + mS + ' and the point (' + mn(x1) + ', ' + mn(y1) + '). Watch the signs: y − (' + mn(y1) + ') and x − (' + mn(x1) + ').', 'ps'));
        M.push(ok('Plug the point into y = mx + b to find b', { st: 'pb', row: mn(y1) + ' = ' + (m1[1] === 1 ? mn(m1[0]) : '(' + mS + ')') + '(' + mn(x1) + ') + b', _p: P }, '<b>Substitute.</b> The point is on the line, so x = ' + mn(x1) + ' and y = ' + mn(y1) + ' make y = mx + b true. Solve for b.', 'pb'));
      } else if (s.st === 'ps') { var c0 = -m1[0] * x1 / m1[1];
        M.push(ok('Distribute the slope', { st: 'ps2', row: 'y' + plusK(-y1) + ' = ' + mxS + plusK(c0), _p: P }, '<b>Distributive Property.</b> ' + mS + ' × x = ' + mxS + ' and ' + mS + ' × ' + par(-x1) + ' = ' + mn(c0) + '.', 'pd', null, true));
      } else if (s.st === 'ps2') { var c1 = -m1[0] * x1 / m1[1];
        if (y1 !== 0) M.push(ok((y1 > 0 ? 'Add ' + y1 + ' to' : 'Subtract ' + (-y1) + ' from') + ' both sides', { st: 'done', row: 'y = ' + mxS + plusK(P.b1), _p: P }, '<b>' + (y1 > 0 ? 'Addition' : 'Subtraction') + ' Property of Equality.</b> Get y alone: ' + mn(c1) + ' ' + (y1 > 0 ? '+ ' + y1 : '− ' + (-y1)) + ' = ' + mn(P.b1) + '.', 'pa', both(y1 > 0 ? '+' + y1 : '−' + (-y1))));
        else M.push(ok('y is already alone', { st: 'done', row: 'y = ' + mxS + plusK(P.b1), _p: P }, 'y₁ = 0, so there is nothing to move.', 'pa'));
      } else if (s.st === 'pb') { var pr = m1[0] * x1 / m1[1];
        M.push(ok('Multiply the slope by x', { st: 'pb2', row: mn(y1) + ' = ' + mn(pr) + ' + b', _p: P }, (m1[1] === 1 ? mn(m1[0]) : mS) + ' × ' + par(x1) + ' = ' + mn(pr) + '.', 'pm'));
      } else if (s.st === 'pb2') { var pr2 = m1[0] * x1 / m1[1];
        M.push(ok(pr2 >= 0 ? 'Subtract ' + mn(pr2) + ' from both sides' : 'Add ' + mn(-pr2) + ' to both sides', { st: 'pb3', row: mn(P.b1) + ' = b', _p: P }, '<b>' + (pr2 >= 0 ? 'Subtraction' : 'Addition') + ' Property of Equality.</b> Get b alone: ' + mn(y1) + ' ' + (pr2 >= 0 ? '− ' + mn(pr2) : '+ ' + mn(-pr2)) + ' = ' + mn(P.b1) + '.', 'ps2', both(addOp(pr2))));
      } else if (s.st === 'pb3') {
        M.push(ok('Write the equation with m and b', { st: 'done', row: 'y = ' + mxS + plusK(P.b1), _p: P }, 'y = mx + b with m = ' + mS + ' and b = ' + mn(P.b1) + '.', 'pw'));
      }
      return M; },
    done: function (s) { return s.st === 'done'; },
    answer: function (s) { var P = s._p; return { full: 'y = ' + ratX(P.m1) + plusK(P.b1) }; } };
  function terms2(A0, B0) { return coef(A0, 'x') + (B0 < 0 ? ' − ' + coef(-B0, 'y') : ' + ' + coef(B0, 'y')); }

  /* ---- 4.1–4.5 Transformations ---- */
  var RULES = {
    rx: { n: 'a reflection in the x-axis', r: '(x, y) → (x, −y)', f: function (p) { return [p[0], -p[1]]; }, bad: [['(x, y) → (−x, y)', 'That rule reflects in the y-axis. Reflecting in the x-axis keeps x and flips the sign of y.'], ['(x, y) → (−x, −y)', 'That is a 180° rotation. Reflecting in the x-axis only changes y.']] },
    ry: { n: 'a reflection in the y-axis', r: '(x, y) → (−x, y)', f: function (p) { return [-p[0], p[1]]; }, bad: [['(x, y) → (x, −y)', 'That rule reflects in the x-axis. Reflecting in the y-axis flips the sign of x.'], ['(x, y) → (y, x)', 'That reflects in the line y = x.']] },
    ryx: { n: 'a reflection in the line y = x', r: '(x, y) → (y, x)', f: function (p) { return [p[1], p[0]]; }, bad: [['(x, y) → (−y, −x)', 'That reflects in y = −x. For y = x, just switch the coordinates.'], ['(x, y) → (−y, x)', 'That is a 90° rotation.']] },
    r90: { n: 'a rotation 90° counterclockwise about the origin', r: '(x, y) → (−y, x)', f: function (p) { return [-p[1], p[0]]; }, bad: [['(x, y) → (y, −x)', 'That is 90° CLOCKWISE (270° counterclockwise).'], ['(x, y) → (−x, −y)', 'That is a 180° rotation.']] },
    r180: { n: 'a rotation 180° about the origin', r: '(x, y) → (−x, −y)', f: function (p) { return [-p[0], -p[1]]; }, bad: [['(x, y) → (−y, x)', 'That is only 90°.'], ['(x, y) → (−x, y)', 'That reflects in the y-axis. A 180° turn changes BOTH signs.']] },
    r270: { n: 'a rotation 270° counterclockwise about the origin', r: '(x, y) → (y, −x)', f: function (p) { return [p[1], -p[0]]; }, bad: [['(x, y) → (−y, x)', 'That is 90° counterclockwise. 270° counterclockwise is the same as 90° clockwise.'], ['(x, y) → (x, −y)', 'That reflects in the x-axis.']] },
    dil: null, tr: null };
  S.transform = { id: 'transform', name: 'Transform a Triangle', u: 4, lesson: '4.3', blurb: 'Pick the rule, then apply it to each vertex in any order.', goal: '', noStart: true,
    gen: function () { for (;;) { var type = pick(['rx', 'ry', 'ryx', 'r90', 'r180', 'r270', 'tr', 'tr', 'dil']), pts = [[rint(1, 5), rint(1, 5)], [rint(-4, 4), rint(-4, 4)], [rint(-4, 4), rint(-4, 4)]];
      var area = Math.abs((pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) - (pts[2][0] - pts[0][0]) * (pts[1][1] - pts[0][1])); if (area < 6) continue;
      var R;
      if (type === 'tr') { var a = nz(-4, 4), b = nz(-4, 4); if (a === b) continue; R = { n: 'a translation ' + Math.abs(a) + ' unit' + (Math.abs(a) > 1 ? 's' : '') + ' ' + (a > 0 ? 'right' : 'left') + ' and ' + Math.abs(b) + ' unit' + (Math.abs(b) > 1 ? 's' : '') + ' ' + (b > 0 ? 'up' : 'down'), r: '(x, y) → (x' + plusK(a) + ', y' + plusK(b) + ')', f: function (p) { return [p[0] + a, p[1] + b]; },
        bad: [['(x, y) → (x' + plusK(b) + ', y' + plusK(a) + ')', 'The numbers are switched: left/right changes x, up/down changes y.'], ['(x, y) → (x' + plusK(-a) + ', y' + plusK(-b) + ')', 'Wrong direction: right and up ADD; left and down SUBTRACT.']] }; }
      else if (type === 'dil') { var k = pick([2, 2, 3]); pts = pts.map(function (p) { return [Math.round(p[0] / 1.5), Math.round(p[1] / 1.5)]; }); area = Math.abs((pts[1][0] - pts[0][0]) * (pts[2][1] - pts[0][1]) - (pts[2][0] - pts[0][0]) * (pts[1][1] - pts[0][1])); if (area < 3) continue;
        R = { n: 'a dilation with scale factor ' + k + ' centered at the origin', r: '(x, y) → (' + k + 'x, ' + k + 'y)', f: function (p) { return [k * p[0], k * p[1]]; }, bad: [['(x, y) → (x + ' + k + ', y + ' + k + ')', 'A dilation MULTIPLIES by the scale factor. Adding is a translation.'], ['(x, y) → (' + k + 'x, y)', 'Both coordinates get multiplied by ' + k + ', or the shape gets stretched out of shape.']] }; }
      else R = RULES[type];
      var img = pts.map(R.f); if (img.some(function (p) { return Math.abs(p[0]) > 9 || Math.abs(p[1]) > 9; })) continue;
      return { rule: false, A: null, B: null, C: null, _p: { type: type, R: R, pts: pts, img: img } }; } },
    card: function (s) { var P = s._p, f = gridFig([['A', P.pts[0]], ['B', P.pts[1]], ['C', P.pts[2]]], { poly: [['ABC', 'a']] });
      return coordCard('Find the image of △ABC after ' + P.R.n + '.', f); },
    pref: ['rule', 'A', 'B', 'C'],
    view: function (s) { if (/^FIG:/.test(s.row || '')) { var P = s._p, f = { alt: 'Triangle ABC and its image A′B′C′ on a grid.', P: {}, L: {}, poly: [['ABC', 'a', 0.18, 'dash'], ["A'B'C'", 'b']] }, xs = [], ys = [];
        ['A', 'B', 'C'].forEach(function (n, i) { f.P[n] = P.pts[i]; f.P[n + "'"] = P.img[i]; f.L[n] = n; f.L[n + "'"] = n + '′'; xs.push(P.pts[i][0], P.img[i][0]); ys.push(P.pts[i][1], P.img[i][1]); });
        f.grid = [Math.min(-1, Math.min.apply(null, xs) - 1), Math.max(1, Math.max.apply(null, xs) + 1), Math.min(-1, Math.min.apply(null, ys) - 1), Math.max(1, Math.max.apply(null, ys) + 1)];
        return { full: s.row.slice(4) + '<div class="wfig">' + figHTML(f) + '</div>' }; } return s.row || null; },
    moves: function (s) { var P = s._p, M = [];
      if (!s.rule) { M.push(ok('Use the rule ' + P.R.r, cp(s, { rule: true, row: { full: 'Rule: ' + P.R.r } }), 'This is the rule for ' + P.R.n + '.', 'rule'));
        P.R.bad.forEach(function (b) { M.push(no('Use the rule ' + b[0], b[1])); }); return M; }
      ['A', 'B', 'C'].forEach(function (n, i) { if (s[n]) return; var p = P.pts[i], q = P.img[i], patch = { row: P2(n, p) + ' → ' + P2(n + '′', q) }; patch[n] = true;
        var left = ['A', 'B', 'C'].filter(function (m) { return !s[m] && m !== n; }); if (!left.length) patch.row = 'FIG:' + patch.row;
        M.push(ok('Apply the rule to ' + P2(n, p), cp(s, patch), 'Put x = ' + mn(p[0]) + ' and y = ' + mn(p[1]) + ' into ' + P.R.r + ': ' + P2(n + '′', q) + '.' + (!left.length ? ' That was the last vertex: here are both triangles.' : ''), n)); });
      return M; },
    done: function (s) { return !!(s.A && s.B && s.C); },
    answer: function (s) { var P = s._p; return { full: ['A', 'B', 'C'].map(function (n, i) { return P2(n + '′', P.img[i]); }).join(', &nbsp;') }; } };

  GEO.steps = S;
  GEO.stepsOrder = ['seg', 'mid', 'dist', 'midpt', 'bisect', 'angpair', 'algprop', 'parallel', 'slope', 'lineq', 'transform', 'tri', 'iso', 'perpbis', 'centroid', 'midseg'];
  GEO.stepsLesson = { '1.2': 'seg', '1.3': 'dist', '1.5': 'bisect', '1.6': 'angpair', '2.4': 'algprop', '3.2': 'parallel', '3.5': 'slope', '3.6': 'lineq', '4.1': 'transform', '4.2': 'transform', '4.3': 'transform', '4.5': 'transform', '5.1': 'tri', '5.4': 'iso', '6.1': 'perpbis', '6.3': 'centroid', '6.4': 'midseg' };
  GEO.stepsApi = window.STEPS;
  GEO.stepsRender = function (el, id, mode) { if (S[id] && window.STEPS) window.STEPS.render(el, S[id], mode || 'show'); else el.innerHTML = ''; };
})();
