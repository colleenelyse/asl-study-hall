/* asl.cool/geometry: hands-on labs for lessons 3.7, 5.9, and Unit 7 (2026-12-15). Ideas and math from Colleen's batch 5 pack, rebuilt on sim.js.
   quad (7.1 to 7.5), crooklab (3.7), polygon (7.8), overlap (5.9) are drag labs; provepar (7.7) and quadsort (7.6) are card rounds drawn with GEO.fig.
   Plain ES5, no backticks, no slash-star inside strings. */
(function () {
  var GEO = window.GEO, M = GEO.m, esc = GEO.sim.esc;
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function tr(t) { return String(t).replace(/\.0+(?=\D|$)/g, ''); }
  function near(a, b) { return Math.abs(a - b) < 1e-6; }
  function chip(a, t, on) { return '<button class="k-btn k-secondary" type="button" data-a="' + a + '" aria-pressed="' + !!on + '">' + t + '</button>'; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- Quadrilateral Lab (7.1 to 7.5) ---------- */
  var QN = { par: 'Parallelogram', rect: 'Rectangle', rhom: 'Rhombus', sq: 'Square', kite: 'Kite', trap: 'Trapezoid', iso: 'Isosceles trapezoid' };
  var FACT = [['opp', 'Opposite sides congruent'], ['all4', 'All four sides congruent'], ['r4', 'Four right angles'], ['dc', 'Diagonals congruent'], ['dp', 'Diagonals perpendicular'], ['db', 'Diagonals bisect each other']];
  var ALWAYS = { par: ['opp', 'db'], rect: ['opp', 'r4', 'dc', 'db'], rhom: ['opp', 'all4', 'dp', 'db'], sq: ['opp', 'all4', 'r4', 'dc', 'dp', 'db'], kite: ['dp'], trap: [], iso: ['dc'] };
  var START = { par: [[-3, 2], [5, 2], [3, -2], [-5, -2]], rect: [[-4, 3], [4, 3], [4, -2], [-4, -2]], rhom: [[0, 3], [5, 0], [0, -3], [-5, 0]], sq: [[-3, 3], [3, 3], [3, -3], [-3, -3]], kite: [[0, 4], [3, 2], [0, -4], [-3, 2]], trap: [[-2, 2], [2, 2], [5, -2], [-5, -2]], iso: [[-2, 2], [2, 2], [5, -2], [-5, -2]] };
  START.trap = [[-3, 2], [1, 2], [5, -2], [-5, -2]];
  var HAND = { par: ['A', 'C'], rect: ['B'], rhom: ['A', 'B'], sq: ['B'], kite: ['A', 'B', 'C'], trap: ['A', 'B', 'C'], iso: ['B', 'C'] };
  function setQ(S, t) { S.state.t = t; 'ABCD'.split('').forEach(function (n, i) { S.P[n] = START[t][i].slice(); }); }
  function metr(P) {
    var A = P.A, B = P.B, C = P.C, D = P.D, s = [M.d(A, B), M.d(B, C), M.d(C, D), M.d(D, A)], g = [M.ang(D, A, B), M.ang(A, B, C), M.ang(B, C, D), M.ang(C, D, A)];
    function par(p, q, r, t) { var u = M.unit(M.sub(q, p)), v = M.unit(M.sub(t, r)); return Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-6; }
    var u = M.sub(C, A), v = M.sub(D, B), m1 = M.mid(A, C), m2 = M.mid(B, D);
    return { s: s, g: g, d: [M.d(A, C), M.d(B, D)], p1: par(A, B, D, C), p2: par(B, C, A, D), opp: near(s[0], s[2]) && near(s[1], s[3]), all4: near(s[0], s[1]) && near(s[1], s[2]) && near(s[2], s[3]),
      r4: g.every(function (x) { return Math.abs(x - 90) < 1e-4; }), dc: near(M.d(A, C), M.d(B, D)), dp: Math.abs(u[0] * v[0] + u[1] * v[1]) < 1e-6, db: M.d(m1, m2) < 1e-6, rts: g.filter(function (x) { return Math.abs(x - 90) < 1e-4; }).length };
  }
  function inT(S, t) { return S.state.t === t; }
  GEO.labs.quad = GEO.sim.make({
    id: 'quad', u: 7, lesson: '7.1', name: 'Quadrilateral Lab',
    blurb: 'Pick a shape and drag its corners. It always stays that kind of shape, so you can see which facts are always true and which are true only sometimes.',
    view: [-7, 7, -5, 5], show: ['meas', 'labels', 'grid', 'marks', 'snap', 'estimate'], round: 1,
    opts: [{ k: 'diag', label: 'Diagonals', on: true, tip: 'Draw both diagonals' }],
    points: { A: [-3, 2], B: [5, 2], C: [3, -2], D: [-5, -2] },
    init: function (S) { setQ(S, S.state.t || 'par'); },
    handles: function (S) { return HAND[S.state.t]; }, handleName: function (n) { return 'Corner ' + n; },
    predict: { q: 'You stretch a parallelogram into lots of different parallelograms. Which fact stays true every time?', c: ['The diagonals bisect each other', 'The diagonals are congruent', 'All four sides are congruent'], a: 0, why: 'The diagonals of every parallelogram cut each other in half. The other two facts are true only for special parallelograms. Try it and see.' },
    move: function (S, n, q, sn) {
      var t = S.state.t, P = S.P, x = sn ? Math.round(q[0]) : q[0], y = sn ? Math.round(q[1]) : q[1];
      if (t === 'par') { if (n === 'C') { var lim = 6 - Math.max(0, P.A[0] - P.D[0]); return [cl(x, -2, lim), -2]; } return [cl(x, -6, 6 - (P.C[0] - P.D[0])), cl(y, 0, 4)]; }
      if (t === 'rect') return [cl(x, -2, 6), cl(y, 0, 4)];
      if (t === 'rhom') return n === 'A' ? [0, cl(y, 1, 4)] : [cl(x, 1, 6), 0];
      if (t === 'sq') { var k = cl((x + y) / 2, 1, 4); if (sn) k = Math.round(k); return [k, k]; }
      if (t === 'kite') { if (n === 'A') return [0, cl(y, P.B[1] + 1, 4)]; if (n === 'C') return [0, cl(y, -4, -1)]; return [cl(x, 1, 5), 2]; }
      if (t === 'trap') {
        if (n === 'C') { x = cl(x, -2, 6); if (Math.abs((x + 5) - (P.B[0] - P.A[0])) < 0.5) return null; return [x, -2]; }
        x = n === 'A' ? cl(x, -6, P.B[0] - 1) : cl(x, P.A[0] + 1, 6); y = cl(y, 0, 4);
        var w = n === 'A' ? P.B[0] - x : x - P.A[0]; if (Math.abs(w - (P.C[0] + 5)) < 0.5) return null; return [x, y];
      }
      x = cl(x, 1, 6); if (Math.abs(x - (n === 'B' ? P.C[0] : P.B[0])) < 0.5) return null;
      return n === 'B' ? [x, cl(y, 0, 4)] : [x, -2];
    },
    draw: function (S) {
      var P = S.P, t = S.state.t, o = S.opts;
      if (t === 'par') { P.D = [-5, -2]; P.B = [P.A[0] + P.C[0] - P.D[0], P.A[1]]; }
      if (t === 'rect') { P.D = [-4, -2]; P.A = [-4, P.B[1]]; P.C = [P.B[0], -2]; }
      if (t === 'rhom') { P.C = [0, -P.A[1]]; P.D = [-P.B[0], 0]; }
      if (t === 'sq') { var k = P.B[0]; P.A = [-k, k]; P.C = [k, -k]; P.D = [-k, -k]; }
      if (t === 'kite') P.D = [-P.B[0], P.B[1]];
      if (t === 'trap') { P.D = [-5, -2]; var h = P.A[1] !== S.state.ty ? P.A[1] : P.B[1]; P.A[1] = P.B[1] = h; S.state.ty = h; }
      if (t === 'iso') { P.A = [-P.B[0], P.B[1]]; P.D = [-P.C[0], -2]; }
      var m = S.state.m = metr(P), A = P.A, B = P.B, C = P.C, D = P.D, g = [(A[0] + B[0] + C[0] + D[0]) / 4, (A[1] + B[1] + C[1] + D[1]) / 4];
      S.poly([A, B, C, D], 'a', { fill: 'a' });
      if (o.diag) { S.seg(A, C, 'd', { dash: '8 6' }); S.seg(B, D, 'f', { dash: '8 6' }); }
      if (o.marks) {
        if (m.all4) [[A, B], [B, C], [C, D], [D, A]].forEach(function (e) { S.ticks(e[0], e[1], 1, 'b'); });
        else if (t === 'kite') { S.ticks(A, B, 1, 'b'); S.ticks(A, D, 1, 'b'); S.ticks(B, C, 2, 'b'); S.ticks(D, C, 2, 'b'); }
        else if (m.opp) { S.ticks(A, B, 1, 'b'); S.ticks(D, C, 1, 'b'); S.ticks(B, C, 2, 'b'); S.ticks(A, D, 2, 'b'); }
        else if (t === 'iso' || (t === 'trap' && near(m.s[1], m.s[3]))) { S.ticks(B, C, 1, 'b'); S.ticks(A, D, 1, 'b'); }
        if (m.p1) { S.arrows(M.add(A, M.mul(M.sub(B, A), 0.5)), B, 1, 'e'); S.arrows(M.add(D, M.mul(M.sub(C, D), 0.5)), C, 1, 'e'); }
        if (m.p2) { S.arrows(M.mid(A, D), A, 2, 'e'); S.arrows(M.mid(B, C), B, 2, 'e'); }
      }
      S.arc(D, A, B, 'c', null, { r: 22 }); S.arc(A, B, C, 'c', null, { r: 22 }); S.arc(B, C, D, 'c', null, { r: 22 }); S.arc(C, D, A, 'c', null, { r: 22 });
      ['A', 'B', 'C', 'D'].forEach(function (n) { S.dot(P[n], 'ink', 4); S.name(n, g); });
      var lens = 'A B is ' + S.len(m.s[0]) + ', B C is ' + S.len(m.s[1]) + ', C D is ' + S.len(m.s[2]) + ', and D A is ' + S.len(m.s[3]) + '.';
      return { alt: QN[t] + ' A B C D. ' + (S.hidden() ? '' : lens), say: lens };
    },
    side: function (S) {
      var t = S.state.t, m = S.state.m, al = ALWAYS[t], P = S.P, sp = '';
      var h = '<div class="label">Shape</div><div class="chips">' + Object.keys(QN).map(function (k) { return chip('q' + k, QN[k], k === t); }).join('') + '</div>';
      if (t === 'par') sp = m.all4 && m.r4 ? 'a square' : m.r4 ? 'a rectangle' : m.all4 ? 'a rhombus' : '';
      if (t === 'rect' && m.all4) sp = 'a square'; if (t === 'rhom' && m.r4) sp = 'a square';
      if (t === 'trap' && near(m.s[1], m.s[3])) sp = 'an isosceles trapezoid';
      if (sp) h += '<p class="chok">Right now it is also ' + sp + '.</p>';
      h += '<table><tr><th>Fact</th><th>This one</th><th>Every ' + QN[t].toLowerCase() + '</th></tr>' + FACT.map(function (f) { return '<tr><td>' + f[1] + '</td><td>' + (S.hidden() ? '?' : m[f[0]] ? '✓ Yes' : 'No') + '</td><td>' + (S.hidden() ? '?' : al.indexOf(f[0]) >= 0 ? '<b>Always</b>' : 'Not always') + '</td></tr>'; }).join('') + '</table>';
      h += '<p>Sides: AB = ' + S.num(S.len(m.s[0])) + ', BC = ' + S.num(S.len(m.s[1])) + ', CD = ' + S.num(S.len(m.s[2])) + ', DA = ' + S.num(S.len(m.s[3])) + '</p><p>Diagonals: AC = ' + S.num(S.len(m.d[0])) + ', BD = ' + S.num(S.len(m.d[1])) + '</p>';
      if (t === 'trap' || t === 'iso') h += '<p class="rule">In this course, a trapezoid has exactly one pair of parallel sides.</p>';
      return h;
    },
    action: function (S, a) { var k = a.slice(1); if (a.charAt(0) !== 'q' || !QN[k]) return false; setQ(S, k); return true; },
    challenges: [
      { text: 'Drag the parallelogram until it is a <b>rectangle</b>.', hint: 'Put A straight above D.', why: 'A rectangle is a parallelogram with four right angles.', setup: function (S) { setQ(S, 'par'); }, check: function (S) { return inT(S, 'par') && S.state.m && S.state.m.r4; } },
      { text: 'Drag the rectangle until its diagonals are <b>perpendicular</b>.', hint: 'What special rectangle has four congruent sides?', why: 'A rectangle with perpendicular diagonals is a square.', setup: function (S) { setQ(S, 'rect'); }, check: function (S) { return inT(S, 'rect') && S.state.m && S.state.m.dp && S.state.m.r4; } },
      { text: 'Drag the rhombus until its diagonals are <b>congruent</b>.', hint: 'Make A and B the same distance from the center.', why: 'A rhombus with congruent diagonals is a square.', setup: function (S) { setQ(S, 'rhom'); }, check: function (S) { return inT(S, 'rhom') && S.state.m && S.state.m.dc && S.state.m.all4; } },
      { text: 'Drag the trapezoid until it has exactly <b>two right angles</b>.', hint: 'Put A straight above D.', why: 'One leg can be perpendicular to both bases. Then it has two right angles.', setup: function (S) { setQ(S, 'trap'); }, check: function (S) { return inT(S, 'trap') && S.state.m && S.state.m.rts === 2; } }
    ]
  });
  GEO.labs.quad.also = ['7.2', '7.3', '7.4', '7.5'];

  /* ---------- Crook Lab (3.7) ---------- */
  var CA = [-5, 3], CC = [-3.5, -3];
  function bendAt(a, b) { var ta = Math.tan(M.rad(a)), tb = Math.tan(M.rad(b)), x = (6 + CA[0] * ta + CC[0] * tb) / (ta + tb); return [x, 3 - (x - CA[0]) * ta]; }
  function crk(B) { return { a: M.deg(Math.atan2(3 - B[1], B[0] - CA[0])), b: M.deg(Math.atan2(B[1] + 3, B[0] - CC[0])) }; }
  function okB(B) { return B[0] > -2.4 && B[0] < 6.2 && B[1] < 2.6 && B[1] > -2.6; }
  GEO.labs.crooklab = GEO.sim.make({
    id: 'crooklab', u: 3, lesson: '3.7', name: 'Crook Lab',
    blurb: 'Drag the bend between two parallel lines. Turn on the helper line to see why the bend is the two outside angles added together.',
    view: [-7, 7, -4.2, 4.2], show: ['meas', 'labels', 'marks', 'formula', 'snap', 'estimate'],
    opts: [{ k: 'help', label: 'Helper line through B', on: false, tip: 'A line through the bend, parallel to the other two' }],
    points: { B: bendAt(35, 45) },
    random: function () { for (var i = 0; i < 99; i++) { var p = bendAt(20 + Math.floor(Math.random() * 45), 20 + Math.floor(Math.random() * 45)); if (okB(p)) return { B: p }; } return { B: bendAt(35, 45) }; },
    handleName: function () { return 'The bend, B'; },
    predict: { q: 'The two outside angles are 30° and 40°. How big is the angle at the bend?', c: ['70°', '110°', '10°'], a: 0, why: 'A line through the bend, parallel to the others, splits it into a 30° piece and a 40° piece. 30 + 40 = 70.' },
    move: function (S, n, q, sn) { var p = [cl(q[0], -2.3, 6.1), cl(q[1], -2.5, 2.5)]; if (sn) { var k = crk(p), r = bendAt(Math.round(k.a), Math.round(k.b)); if (okB(r)) p = r; else return null; } return p; },
    keyMove: function (S, n, d, sh) { var k = crk(S.P.B), s = sh ? 5 : 1, a = Math.round(k.a), b = Math.round(k.b); if (d[1]) { a -= d[1] > 0 ? s : -s; b += d[1] > 0 ? s : -s; } else { a -= d[0] > 0 ? s : -s; b -= d[0] > 0 ? s : -s; } var r = a > 3 && b > 3 ? bendAt(a, b) : null; return r && okB(r) ? r : null; },
    draw: function (S) {
      var B = S.P.B, L = [-9, 3], R = [9, 3], k = S.state.k = crk(B), o = S.opts;
      S.line([0, 3], [1, 3], 'ink'); S.line([0, -3], [1, -3], 'ink'); S.arrows([5.6, 3], [6.6, 3], 1, 'ink'); S.arrows([5.6, -3], [6.6, -3], 1, 'ink');
      S.seg(CA, B, 'a', { w: 4 }); S.seg(CC, B, 'b', { w: 4 });
      S.arc([9, 3], CA, B, 'a', null, { r: 44, right: false }); S.arc([9, -3], CC, B, 'b', null, { r: 44, right: false });
      if (o.help) { S.line(B, [B[0] + 1, B[1]], 'mute', { dash: '8 6' }); S.arrows([-6.6, B[1]], [-5.6, B[1]], 1, 'mute'); S.arc(CA, B, [-9, B[1]], 'a', null, { r: 48, right: false }); S.arc(CC, B, [-9, B[1]], 'b', null, { r: 48, right: false }); }
      else S.arc(CA, B, CC, 'd', null, { r: 40, right: false });
      S.dot(CA, 'ink'); S.dot(CC, 'ink'); if (o.labels) { S.text([CA[0], 3.55], 'A', 'ink'); S.text([CC[0], -3.55], 'C', 'ink'); S.text([B[0] + 0.55, B[1] + (o.help ? 0.35 : 0)], 'B', 'ink'); }
      var t = 'Outside angles ' + S.deg(k.a) + ' and ' + S.deg(k.b) + '. The bend is ' + S.deg(k.a + k.b) + '.';
      return { alt: 'Two parallel lines with a bent path from A on the top line, to B between the lines, to C on the bottom line. ' + (S.hidden() ? '' : t), say: t };
    },
    side: function (S) {
      var k = S.state.k, o = S.opts;
      var h = '<table><tr><th>Angle</th><th>Size</th></tr><tr><td>Outside angle at A</td><td>' + S.num(S.deg(k.a)) + '</td></tr><tr><td>Outside angle at C</td><td>' + S.num(S.deg(k.b)) + '</td></tr><tr><td>The bend, ∠ABC</td><td>' + S.num(S.deg(k.a + k.b)) + '</td></tr></table>';
      h += '<p class="big">' + S.num(S.deg(k.a)) + ' + ' + S.num(S.deg(k.b)) + ' = ' + S.num(S.deg(k.a + k.b)) + '</p>';
      h += o.help ? '<p>The helper line is parallel to both lines. Each outside angle matches a piece of the bend, because they are <b>alternate interior angles</b>.</p>' : '<p class="mute">Turn on the <b>helper line</b> below to see why.</p>';
      if (o.formula) h += '<p class="rule">The bend = the two outside angles added together.</p>';
      if (!o.snap) h += '<p class="mute">With Snap off, rounded angles can look 1° off.</p>';
      return h;
    },
    challenges: [
      { text: 'Make the bend exactly <b>90°</b>.', hint: 'The two outside angles have to add to 90°.', check: function (S) { var k = S.state.k; return k && Math.abs(k.a + k.b - 90) < 0.3; } },
      { text: 'Make the two outside angles <b>the same size</b>.', hint: 'Match the angle at A to the angle at C.', why: 'Then the helper line cuts the bend exactly in half.', check: function (S) { var k = S.state.k; return k && Math.abs(k.a - k.b) < 0.3; } },
      { text: 'Make the bend <b>bigger than 110°</b>.', hint: 'Drag B to the left, toward A and C.', check: function (S) { var k = S.state.k; return k && k.a + k.b > 110.2; } }
    ]
  });

  /* ---------- Polygon Angle Lab (7.8) ---------- */
  var PNAME = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 11: '11-gon', 12: '12-gon' }, PR = 4, PC = ['a', 'b', 'd', 'f', 'e', 'c'];
  function ring(S, reg) { var st = S.state, n = st.n, k, off, a; st.th = []; for (k = 0; k < n; k++) { off = reg ? 0 : [0, 10, -8, 12, -10, 6, -6, 8, -10, 6, -8, 4][k] * 5 / Math.max(5, n); a = 90 - k * 360 / n + off; st.th.push(reg ? a : Math.round(a / 2) * 2); } st.reg = reg; sync(S); }
  function sync(S) { for (var k in S.P) delete S.P[k]; S.state.th.forEach(function (a, i) { S.P['V' + i] = M.polar([0, 0], PR, a); }); }
  function maxS(st) { return st.md === 'tri' ? st.n - 2 : st.n; }
  GEO.labs.polygon = GEO.sim.make({
    id: 'polygon', u: 7, lesson: '7.8', name: 'Polygon Angle Lab',
    blurb: 'Change the number of sides. Split the polygon into triangles to find the interior sum, or walk around the outside to see one full turn.',
    view: [-6.4, 6.4, -5.6, 5.6], round: 1, show: ['meas', 'labels', 'marks', 'formula', 'snap', 'estimate'], points: {},
    init: function (S) { var st = S.state; st.n = st.n || 6; st.md = st.md || 'tri'; st.k = 0; ring(S, st.reg !== false); },
    handles: function (S) { return S.state.reg ? [] : Object.keys(S.P); }, handleName: function (n) { return 'Corner ' + 'ABCDEFGHIJKL'.charAt(+n.slice(1)); },
    predict: { q: 'You draw every diagonal from ONE corner of a hexagon (6 sides). How many triangles do you get?', c: ['4', '6', '3'], a: 0, why: 'It is always 2 less than the number of sides: 6 − 2 = 4.' },
    move: function (S, nm, q, sn) {
      var st = S.state, i = +nm.slice(1), n = st.n, a = M.deg(Math.atan2(q[1], q[0])), hi = st.th[(i + n - 1) % n], lo = st.th[(i + 1) % n], c = st.th[i];
      while (hi < c) hi += 360; while (lo > c) lo -= 360; while (a < c - 180) a += 360; while (a > c + 180) a -= 360;
      if (sn) a = Math.round(a / 2) * 2; a = cl(a, lo + 10, hi - 10); st.th[i] = a; return M.polar([0, 0], PR, a);
    },
    keyMove: function (S, nm, d, sh) { var i = +nm.slice(1), a = S.state.th[i] - (d[0] + d[1] > 0 ? 2 : -2) * (sh ? 5 : 1); return this.move(S, nm, M.polar([0, 0], PR, a), S.opts.snap); },
    draw: function (S) {
      var st = S.state, n = st.n, V = [], i; for (i = 0; i < n; i++) V.push(S.P['V' + i]);
      S.poly(V, 'ink', { fill: 'e', fop: 0.1 }); st.inn = []; var ext = st.md === 'ext';
      for (i = 0; i < n; i++) st.inn.push(M.ang(V[(i + n - 1) % n], V[i], V[(i + 1) % n]));
      if (!ext) for (i = 1; i <= st.k; i++) { var c = PC[(i - 1) % 6], T = [V[0], V[i], V[i + 1]]; S.poly(T, c, { fill: c, fop: 0.25, w: 2.5 }); S.text([(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3], String(i), c, { size: n > 9 ? 14 : 18 }); }
      else for (i = 0; i < st.k; i++) { var p = V[(i + n - 1) % n], v = V[i], w = V[(i + 1) % n], e = M.add(v, M.mul(M.unit(M.sub(v, p)), 1.5)); S.seg(v, e, 'b', { dash: '6 6', w: 2.5 }); S.arc(e, v, w, 'b', S.num(tr(S.deg(180 - st.inn[i]))), { r: 24, right: false, lr: 26 }); }
      if (!ext && st.k === 0) for (i = 0; i < n; i++) S.arc(V[(i + n - 1) % n], V[i], V[(i + 1) % n], 'a', n > 9 ? false : S.num(tr(S.deg(st.inn[i]))), { r: 20, right: false });
      if (S.opts.labels) for (i = 0; i < n; i++) if (!(ext && i < st.k)) S.text(M.mul(V[i], 1.14), 'ABCDEFGHIJKL'.charAt(i), 'ink');
      var t = (st.reg ? 'Regular ' : 'Irregular ') + PNAME[n] + '. ' + (ext ? st.k + ' of ' + n + ' outside turns shown.' : st.k + ' of ' + (n - 2) + ' triangles shown.');
      return { alt: t, say: t };
    },
    side: function (S) {
      var st = S.state, n = st.n, ext = st.md === 'ext', sum = 0, i, full = st.k === maxS(st);
      for (i = 0; i < st.k; i++) sum += ext ? 180 - st.inn[i] : 180;
      var h = '<div class="row" style="align-items:center"><button class="k-btn k-secondary" type="button" data-a="pless" aria-label="One less side"' + (n < 4 ? ' disabled' : '') + '>−</button><b style="font-size:20px">' + n + ' sides (' + PNAME[n] + ')</b><button class="k-btn k-secondary" type="button" data-a="pmore" aria-label="One more side"' + (n > 11 ? ' disabled' : '') + '>+</button></div>';
      h += '<div class="chips">' + chip('ptri', 'Interior angles', !ext) + chip('pext', 'Exterior angles', ext) + '</div><div class="chips">' + chip('preg', 'Regular', st.reg) + chip('pirr', 'Irregular (drag corners)', !st.reg) + '</div>';
      h += '<div class="row">' + (full ? '<button class="k-btn k-secondary" type="button" data-a="pzero">Start Over</button>' : '<button class="k-btn k-primary" type="button" data-a="pstep">' + (ext ? 'Add a Turn' : 'Add a Triangle') + '</button>') + '</div>';
      h += '<p class="big">' + (ext ? 'Turns so far: ' : 'Triangles: ' + st.k + ' × 180° = ') + S.num(tr(S.deg(sum))) + '</p>';
      if (full) h += ext ? '<p class="chok">All the way around: 360°. It is 360° no matter how many sides there are.</p>' : '<p class="chok">' + n + ' sides make ' + (n - 2) + ' triangle' + (n > 3 ? 's' : '') + ', so the interior angles add to ' + (n - 2) * 180 + '°.</p>';
      if (S.opts.formula) h += '<p class="rule">' + (ext ? 'Exterior angles of a convex polygon, one at each corner, add to 360°.' : 'Interior sum = (n − 2) × 180°') + '</p>';
      if (st.reg && full) h += '<p>Regular, so every angle matches: ' + (ext ? '360° ÷ ' + n + ' = ' + S.num(tr(S.deg(360 / n))) : (n - 2) * 180 + '° ÷ ' + n + ' = ' + S.num(tr(S.deg((n - 2) * 180 / n)))) + ' each' + ((ext ? 360 : (n - 2) * 180) % n ? ' (rounded)' : '') + '.</p>';
      return h;
    },
    action: function (S, a) {
      var st = S.state;
      if (a === 'pless' || a === 'pmore') { st.n = cl(st.n + (a === 'pmore' ? 1 : -1), 3, 12); st.k = 0; ring(S, st.reg); }
      else if (a === 'ptri' || a === 'pext') { st.md = a.slice(1); st.k = 0; }
      else if (a === 'preg' || a === 'pirr') { st.k = 0; ring(S, a === 'preg'); }
      else if (a === 'pstep') st.k = Math.min(maxS(st), st.k + 1); else if (a === 'pzero') st.k = 0; else return false;
      return true;
    },
    challenges: [
      { text: 'Show a polygon whose interior angles add to <b>900°</b>, with every triangle drawn.', hint: '900 ÷ 180 = 5 triangles. How many sides is that?', why: '5 triangles means 5 + 2 = 7 sides.', check: function (S) { var t = S.state; return t.md === 'tri' && t.n === 7 && t.k === 5; } },
      { text: 'Show a <b>regular</b> polygon with exterior angles of <b>45°</b>, with every turn drawn.', hint: '360 ÷ 45 = ?', why: '360° ÷ 45° = 8 sides, an octagon.', check: function (S) { var t = S.state; return t.md === 'ext' && t.reg && t.n === 8 && t.k === 8; } },
      { text: 'Make a <b>regular</b> polygon with interior angles of <b>108°</b>, with every triangle drawn.', hint: 'Its exterior angles are 180 − 108 = 72°.', why: '360° ÷ 72° = 5 sides, a pentagon.', check: function (S) { var t = S.state; return t.md === 'tri' && t.reg && t.n === 5 && t.k === 3; } }
    ]
  });

  /* ---------- Pull Apart the Triangles (5.9) ---------- */
  GEO.labs.overlap = GEO.sim.make({
    id: 'overlap', u: 5, lesson: '5.9', name: 'Pull Apart the Triangles',
    blurb: 'Two triangles overlap and share a side. Slide them apart without changing them, and see which parts match.',
    view: [-7.6, 7.6, -4.2, 4], round: 1, show: ['meas', 'labels', 'marks', 'snap'],
    points: { C: [-2, 2.5], T: [0, -3.4] },
    init: function (S) { S.state.c = [-2, 2.5]; },
    handles: function (S) { return S.P.T[0] < 0.01 ? ['T', 'C'] : ['T']; }, handleName: function (n) { return n === 'T' ? 'Pull-apart slider' : 'Point C (D moves to match)'; },
    predict: { q: 'Triangles ACB and BDA overlap. Which side belongs to BOTH triangles?', c: ['AB', 'AC', 'CD'], a: 0, why: 'AB is the bottom of both triangles, so AB ≅ AB by the Reflexive Property.' },
    move: function (S, n, q, sn) { if (n === 'T') { var t = cl(q[0], 0, 3.8); return [sn && t < 0.4 ? 0 : t, -3.4]; } var c = [cl(sn ? Math.round(q[0] * 2) / 2 : q[0], -2.5, -0.5), cl(sn ? Math.round(q[1] * 2) / 2 : q[1], 0.5, 3)]; S.state.c = c; return c; },
    keyMove: function (S, n, d, sh) { var P = S.P[n], k = sh ? 2 : 1; if (n === 'T') return [cl(P[0] + (d[0] + d[1] > 0 ? 0.5 : -0.5) * k, 0, 3.8), -3.4]; return this.move(S, n, [P[0] + (d[0] > 0 ? 0.5 : d[0] < 0 ? -0.5 : 0) * k, P[1] + (d[1] > 0 ? 0.5 : d[1] < 0 ? -0.5 : 0) * k], S.opts.snap); },
    draw: function (S) {
      var s = S.P.T[0], c = S.state.c, o = S.opts, y = -2, A1 = [-3 - s, y], B1 = [3 - s, y], C = [c[0] - s, c[1]], A2 = [-3 + s, y], B2 = [3 + s, y], D = [-c[0] + s, c[1]]; S.P.C = C;
      S.poly([A1, C, B1], 'a', { fill: 'a' }); S.poly([B2, D, A2], 'b', { fill: 'b' });
      S.ticks(A1, C, 1, 'ink'); S.ticks(B2, D, 1, 'ink'); S.ticks(C, B1, 2, 'ink'); S.ticks(D, A2, 2, 'ink');
      if (s > 3.2) { S.ticks(A1, B1, 3, 'f'); S.ticks(A2, B2, 3, 'f'); } else if (s < 0.01) S.ticks(A1, B1, 3, 'f');
      S.dot(C, 'ink'); S.dot(D, 'ink'); S.dot(A1, 'ink'); S.dot(B1, 'ink'); S.dot(A2, 'ink'); S.dot(B2, 'ink');
      if (o.labels) { S.text([C[0], C[1] + 0.6], 'C', 'ink'); S.text([D[0], D[1] + 0.6], 'D', 'ink'); if (s < 0.01 || s > 0.5) { S.text([A1[0], y - 0.55], 'A', 'ink'); S.text([B2[0], y - 0.55], 'B', 'ink'); } if (s > 0.5) { S.text([B1[0], y - 0.55], 'B', 'ink'); S.text([A2[0], y - 0.55], 'A', 'ink'); } }
      S.seg([0, -3.4], [3.8, -3.4], 'mute', { w: 4 }); S.text([-0.3, -3.4], 'Pull apart', 'mute', { anchor: 'end', size: 15 });
      S.state.s = [M.d(A1, C), M.d(C, B1), 6];
      return { alt: 'Triangles A C B and B D A ' + (s < 0.01 ? 'overlapping on shared side A B.' : s > 3.2 ? 'pulled apart, side by side.' : 'partly pulled apart.'), say: s > 3.2 ? 'The triangles are apart.' : '' };
    },
    side: function (S) {
      var l = S.state.s, s = S.P.T[0], me = S.opts.meas;
      function v(x) { return me ? '<td>' + S.len(x) + '</td>' : ''; }
      return '<div class="row"><button class="k-btn k-primary" type="button" data-a="' + (s > 3.2 ? 'oback">Put Them Back' : 'oapart">Pull Them Apart') + '</button></div>' +
        '<table><tr><th>△ACB</th><th>△BDA</th>' + (me ? '<th>Length</th>' : '') + '<th>Why they match</th></tr><tr><td>AC</td><td>BD</td>' + v(l[0]) + '<td>Given</td></tr><tr><td>CB</td><td>DA</td>' + v(l[1]) + '<td>Given</td></tr><tr><td>AB</td><td>BA</td>' + v(l[2]) + '<td>Shared side (Reflexive Property)</td></tr></table>' +
        '<p class="rule">Three pairs of sides match, so △ACB ≅ △BDA by <b>SSS</b>.</p><p>Read the letters in matching order: A goes with B, C goes with D, and B goes with A.</p><p class="mute">Put them back together to drag C into a new spot.</p>';
    },
    action: function (S, a) { if (a === 'oapart') S.P.T = [3.8, -3.4]; else if (a === 'oback') S.P.T = [0, -3.4]; else return false; return true; }
  });

  /* ---------- card rounds ---------- */
  var SH = {
    par: { A: [1.6, 4], B: [8.1, 4], C: [6.5, 0], D: [0, 0] }, rect: { A: [0, 4], B: [7, 4], C: [7, 0], D: [0, 0] }, rhom: { A: [4, 5.6], B: [8, 2.8], C: [4, 0], D: [0, 2.8] }, sq: { A: [0, 5], B: [5, 5], C: [5, 0], D: [0, 0] },
    kite: { A: [3, 6], B: [6, 4], C: [3, 0], D: [0, 4] }, trap: { A: [1.4, 4], B: [5, 4], C: [8, 0], D: [0, 0] }, iso: { A: [2, 4], B: [6, 4], C: [8, 0], D: [0, 0] }, gen: { A: [0.8, 5], B: [6, 4.2], C: [7.6, 0], D: [0, 0.8] }
  };
  function X(P) { var a = P.A, b = P.B, c = P.C, d = P.D, r = [c[0] - a[0], c[1] - a[1]], s = [d[0] - b[0], d[1] - b[1]], k = ((b[0] - a[0]) * s[1] - (b[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]); return [a[0] + k * r[0], a[1] + k * r[1]]; }
  function qf(sh, mk, alt) {
    var P = {}, k, f = { alt: alt, s: ['ABCDA'], poly: [['ABCD', 'a', 0.14]], tick: [], par: [], ang: [], rt: [] }; for (k in SH[sh]) P[k] = SH[sh][k]; f.P = P;
    if (/diag|perp|bis/.test(mk)) { P.E = X(P); f.s = ['ABCDA', ['AC', 'd'], ['BD', 'f']]; }
    if (mk === 'par2') f.par = [['AB', 1], ['DC', 1], ['DA', 2], ['CB', 2]]; if (mk === 'par1') f.par = [['AB', 1], ['DC', 1]];
    if (mk === 'eq2') f.tick = [['AB', 1], ['DC', 1], ['AD', 2], ['BC', 2]]; if (mk === 'leg') f.tick = [['AD', 1], ['BC', 1]];
    if (mk === 'same') { f.par = [['AB', 1, 0.3], ['DC', 1, 0.3]]; f.tick = [['AB', 1], ['DC', 1]]; }
    if (mk === 'ang2') f.ang = [['DAB', '', 1], ['BCD', '', 1], ['ABC', '', 2], ['CDA', '', 2]]; if (mk === 'ang1') f.ang = [['ABC', '', 1], ['CDA', '', 1]];
    if (mk === 'perp') f.rt = ['AEB']; if (mk === 'bis2') f.tick = [['AE', 1], ['EC', 1], ['BE', 2], ['ED', 2]]; if (mk === 'bis1') f.tick = [['BE', 1], ['ED', 1]];
    if (mk === 'all4') f.tick = [['AB', 1], ['BC', 1], ['CD', 1], ['DA', 1]]; if (mk === 'rt4' || mk === 'sq') f.rt = ['DAB', 'ABC', 'BCD', 'CDA']; if (mk === 'sq') f.tick = [['AB', 1], ['BC', 1], ['CD', 1], ['DA', 1]];
    if (mk === 'kite') f.tick = [['AB', 1], ['AD', 1], ['BC', 2], ['CD', 2]]; if (mk === 'iso') { f.par = [['AB', 1], ['DC', 1]]; f.tick = [['AD', 1], ['BC', 1]]; }
    return f;
  }
  function rounds(def) {      // a shuffled set of cards: answer, explanation, next, results
    return { u: def.u, lesson: def.lesson, name: def.name, blurb: def.blurb, render: function (el) {
      var L = shuf(def.cards), i = 0, right = 0;
      function go(c, html, fig2) { var f = el.querySelector('[data-fb]'); if (c) right++; f.innerHTML = '<div class="k-fb ' + (c ? 'k-ok' : 'k-no') + '"><p class="k-head">' + (c ? '✓ Right!' : 'Not quite.') + '</p>' + html + '</div><div class="row"><button type="button" class="k-btn k-primary" data-go>' + (i === L.length - 1 ? 'See My Results' : 'Next Card') + '</button></div>';
        if (fig2) el.querySelector('[data-fig]').innerHTML = GEO.fig(fig2); var b = f.querySelector('[data-go]'); b.focus({ preventScroll: true }); b.onclick = function () { i++; if (i < L.length) show(); else end(); }; }
      function show() { var c = L[i]; el.innerHTML = '<p class="k-prog">Card ' + (i + 1) + ' of ' + L.length + '</p><div class="st-g"><div data-fig>' + GEO.fig(c.f) + '</div><div><p class="st-q" data-f tabindex="-1">' + def.ask(c) + '</p>' + def.ui(c) + '<div data-fb aria-live="polite"></div></div></div>'; def.wire(el, c, go); if (i) el.querySelector('[data-f]').focus({ preventScroll: true }); }
      function end() { el.innerHTML = '<h3>You got ' + right + ' of ' + L.length + ' right.</h3><p>' + (right === L.length ? 'A perfect round!' : def.tip) + '</p><button type="button" class="k-btn k-primary" data-go>Practice Again</button>'; el.querySelector('[data-go]').onclick = function () { L = shuf(def.cards); i = right = 0; show(); }; }
      show();
    } };
  }
  function off(el) { Array.prototype.forEach.call(el.querySelectorAll('[data-v],input'), function (b) { b.disabled = true; }); }
  /* Every card first shows a parallelogram, so the drawing never gives the answer away. A "not enough" card then shows a counterexample. */
  var ALTP = 'Quadrilateral ABCD. The marks show: ';
  function pc(say, yes, sh, mk, why, cs, calt) { return { t: say, yes: yes, why: why, f: qf(sh, mk, ALTP + say), f2: cs ? qf(cs, mk, calt) : null }; }
  GEO.labs.provepar = rounds({
    u: 7, lesson: '7.7', name: 'Is It Enough? Prove a Parallelogram', blurb: 'Each card gives you one fact. Is it enough to prove the shape is a parallelogram? Every "not enough" card shows you a shape that breaks it.',
    tip: 'Remember the five tests: both pairs parallel, both pairs congruent, one pair that is both, opposite angles congruent, or diagonals that bisect each other.',
    cards: [
      pc('Both pairs of opposite sides are parallel.', 1, 'par', 'par2', 'That is the definition of a parallelogram.'),
      pc('Both pairs of opposite sides are congruent.', 1, 'par', 'eq2', 'If both pairs of opposite sides are congruent, then it is a parallelogram.'),
      pc('One pair of opposite sides is both parallel and congruent.', 1, 'par', 'same', 'One pair is enough when the SAME pair is both parallel and congruent.'),
      pc('Both pairs of opposite angles are congruent.', 1, 'par', 'ang2', 'If both pairs of opposite angles are congruent, then it is a parallelogram.'),
      pc('The diagonals bisect each other.', 1, 'par', 'bis2', 'If the diagonals cut each other in half, then it is a parallelogram.'),
      pc('One pair of opposite sides is parallel.', 0, 'par', 'par1', 'A trapezoid also has one pair of parallel sides. You need to know more.', 'trap', 'Trapezoid ABCD with one pair of parallel sides.'),
      pc('One pair of opposite sides is congruent.', 0, 'par', 'leg', 'An isosceles trapezoid has congruent legs, and it is not a parallelogram.', 'iso', 'Isosceles trapezoid ABCD with congruent legs.'),
      pc('The diagonals are congruent (AC ≅ BD).', 0, 'rect', 'diag', 'An isosceles trapezoid has congruent diagonals too.', 'iso', 'Isosceles trapezoid ABCD with congruent diagonals.'),
      pc('The diagonals are perpendicular.', 0, 'rhom', 'perp', 'A kite has perpendicular diagonals, and it is not a parallelogram.', 'kite', 'Kite ABCD with perpendicular diagonals.'),
      pc('One diagonal bisects the other.', 0, 'par', 'bis1', 'In a kite, one diagonal cuts the other in half, but not the other way around.', 'kite', 'Kite ABCD. Diagonal AC cuts BD in half.'),
      pc('One pair of opposite angles is congruent.', 0, 'par', 'ang1', 'A kite has one pair of congruent opposite angles.', 'kite', 'Kite ABCD with angles B and D congruent.')
    ],
    ask: function (c) { return 'Fact: <b>' + c.t + '</b><br>Is that enough to prove ABCD is a parallelogram?'; },
    ui: function () { return '<p class="mute">Go by the fact, not by how the picture looks.</p><div class="st-ch"><button type="button" class="k-btn k-secondary" data-v="1">Yes, that is enough</button><button type="button" class="k-btn k-secondary" data-v="0">No, not enough</button></div>'; },
    wire: function (el, c, go) { Array.prototype.forEach.call(el.querySelectorAll('[data-v]'), function (b) { b.onclick = function () { off(el); go(+b.getAttribute('data-v') === c.yes, '<p><b>' + (c.yes ? 'Enough.' : 'Not enough.') + '</b> ' + c.why + (c.f2 ? ' Look at the new picture: the same fact is true, but it is not a parallelogram.' : '') + '</p>', c.f2); }; }); }
  });
  var FN = ['Quadrilateral', 'Parallelogram', 'Rectangle', 'Rhombus', 'Square', 'Kite', 'Trapezoid', 'Isosceles trapezoid'];
  function fc(g, sh, mk, ans, best, why, nk) { return { t: g, f: qf(sh, mk, 'Four-sided figure ABCD. ' + g), ans: ans, best: best, why: why, nk: nk }; }
  GEO.labs.quadsort = rounds({
    u: 7, lesson: '7.6', name: 'Quadrilateral Family Sorter', blurb: 'Look at the given facts and check every name that fits. Some shapes have five names!',
    tip: 'Start at the top of the family, then add a name only when the facts prove it.',
    cards: [
      fc('ABCD has four sides.', 'gen', '', [0], 'quadrilateral', 'Four sides make it a quadrilateral. No other facts are given, so you can’t say more.'),
      fc('Both pairs of opposite sides are parallel.', 'par', 'par2', [0, 1], 'parallelogram', 'Two pairs of parallel sides make a parallelogram. No right angles or equal sides are promised.'),
      fc('All four angles are right angles.', 'rect', 'rt4', [0, 1, 2], 'rectangle', 'Four right angles make a rectangle, and every rectangle is a parallelogram.'),
      fc('All four sides are congruent.', 'rhom', 'all4', [0, 1, 3], 'rhombus', 'Four congruent sides make a rhombus, and every rhombus is a parallelogram.', 1),
      fc('All four sides are congruent, and all four angles are right angles.', 'sq', 'sq', [0, 1, 2, 3, 4], 'square', 'A square is also a rectangle, a rhombus, a parallelogram, and a quadrilateral.', 1),
      fc('Two pairs of sides that touch are congruent, and the two pairs have different lengths.', 'kite', 'kite', [0, 5], 'kite', 'Two pairs of congruent sides that touch make a kite.'),
      fc('Exactly one pair of sides is parallel.', 'trap', 'par1', [0, 6], 'trapezoid', 'Exactly one pair of parallel sides makes a trapezoid.'),
      fc('Exactly one pair of sides is parallel, and the legs are congruent.', 'iso', 'iso', [0, 6, 7], 'isosceles trapezoid', 'Congruent legs make it isosceles, and it is still a trapezoid.')
    ],
    ask: function (c) { return 'Given: <b>' + c.t + '</b><br>Check <b>every</b> name that has to be true.'; },
    ui: function (c) { return '<div class="st-ck">' + FN.map(function (n, i) { return c.nk && i === 5 ? '' : '<label><input type="checkbox" value="' + i + '"> ' + n + '</label>'; }).join('') + '</div><div class="row"><button type="button" class="k-btn k-primary" data-v="c">Check Answer</button></div>'; },
    wire: function (el, c, go) { el.querySelector('[data-v]').onclick = function () { var got = Array.prototype.filter.call(el.querySelectorAll('input'), function (x) { return x.checked; }).map(function (x) { return +x.value; }); if (!got.length) { el.querySelector('[data-fb]').innerHTML = '<p>Check at least one name first.</p>'; return; } off(el); this.hidden = true; go(got.join() === c.ans.join(), '<p><b>Names that fit:</b> ' + c.ans.map(function (i) { return FN[i].toLowerCase(); }).join(', ') + '.</p><p>' + c.why + ' The best single name is <b>' + c.best + '</b>.</p>'); }; }
  });
})();
