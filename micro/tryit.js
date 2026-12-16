/* asl.cool/micro — "Try it": every must-know graph becomes a working model (Colleen 2026-12-09:
   "make these graphs interactive so students can manipulate the facts of the situation or the data
   and see how that impacts the graph"). Sliders and what-if buttons change the facts; the graph and the
   numbers redraw from real math. MI.tryit.mount(el, graphId). */
(function () {
  var C = MI.C, F = MI.FILL, Plot = MI.Plot, svg = MI.svg;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function m2(x) { return '$' + (Math.round(x * 100) / 100).toFixed(2); }
  function big(x) { return (x < 0 ? '−$' : '$') + Math.round(Math.abs(x) * 1000).toLocaleString('en-US'); }   // areas: price × thousands of units
  function q1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  function integ(f, a, b) { if (b <= a) return 0; var n = 200, h = (b - a) / n, s = 0; for (var i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; }
  function cl(f) { return function (q) { return Math.max(0, Math.min(10, f(q))); }; }
  function dir(a, b, up, down) { return Math.abs(a - b) < 0.005 ? 'stays the same' : (b > a ? up : down); }
  function solve(f, a, b) { var fa = f(a); for (var i = 0; i < 400; i++) { var x = a + (b - a) * (i + 1) / 400, fx = f(x); if (fa === 0) return a; if ((fa < 0) !== (fx < 0)) { var lo = x - (b - a) / 400, hi = x; for (var k = 0; k < 40; k++) { var mid = (lo + hi) / 2; if ((f(lo) < 0) !== (f(mid) < 0)) hi = mid; else lo = mid; } return (lo + hi) / 2; } fa = fx; } return null; }

  /* ================= market model (supply and demand, controls, trade, externalities, labor) ================= */
  // Demand: P = A + b·dS − b·Q with A = 5 + 5b (passes through 5,5 when b changes). Supply: P = 2 − 0.6·sS + 0.6·Q.
  function market(v, o) {
    var b = v.slope || 1, A = 5 + 5 * b + b * v.dS, c = 2 - 0.6 * v.sS, lab = o.labor;
    var D = function (q) { return A - b * q; }, S = function (q) { return c + 0.6 * q; };
    var Qd = function (pr) { return (A - pr) / b; }, Qs = function (pr) { return (pr - c) / 0.6; };
    var Qe = (A - c) / (b + 0.6), Pe = D(Qe);
    var p = Plot({ w: 420, h: 340 });
    p.axes(lab ? 'Wage' : 'Price', lab ? 'Workers (thousands)' : 'Quantity (thousands)');
    var r = { lines: [], note: '' }, Pw = lab ? 'wage' : 'price';
    var cs = 0, ps = 0, dwl = 0;
    var shade = function (top, bot, a, z, fill, l) { top = cl(top); bot = cl(bot); if (z - a > 0.02) p.fnArea(top, bot, a, z, fill, l, (a + z) / 2, (top((a + z) / 2) + bot((a + z) / 2)) / 2); };
    if (v.ext) {   // negative externality: MSC = S + external cost
      var MSC = function (q) { return S(q) + v.ext; }, Qo = (A - c - v.ext) / (b + 0.6), Qm = v.fix ? Qo : Qe;
      if (!v.fix) shade(MSC, D, Qo, Qe, F.dwl, 'DWL');
      p.fn(D, 0, 10, C.d, 'D = MSB', { labAt: 6, lx: 6, ly: -6 }); p.fn(S, 0, 10, C.s, v.fix ? 'MPC' : 'S = MPC'); p.fn(MSC, 0, 10, C.soc, 'MSC');
      if (v.fix) p.fn(function (q) { return S(q) + v.ext; }, 0, 10, C.mr, 'MPC + tax', { dash: true, labAt: 30, lx: -70, ly: -6 });
      p.guide(Qe, D(Qe), 'Qmkt', ''); p.guide(Qo, D(Qo), 'Qopt', '');
      p.dot(Qm, D(Qm), v.fix ? 'With the tax' : 'Market');
      r.lines = [['External cost per unit', m2(v.ext)], ['Market makes', q1(Qm) + ' thousand'], ['Best for society (MSB = MSC)', q1(Qo) + ' thousand'], ['Deadweight loss', v.fix ? '$0' : big(0.5 * v.ext * (Qe - Qo))]];
      r.note = v.ext < 0.01 ? 'With no external cost, MPC and MSC are the same line, and the market makes the right amount.' : v.fix ? 'A per-unit tax equal to the external cost (' + m2(v.ext) + ') makes sellers count the harm. Output falls to the optimal ' + q1(Qo) + ' thousand, and the deadweight loss disappears.' : 'Sellers ignore the ' + m2(v.ext) + ' of harm per unit, so the market makes too much: ' + q1(Qe) + ' thousand instead of ' + q1(Qo) + ' thousand. The yellow triangle is the deadweight loss. Try the tax button.';
      return { svg: svg(p.html(), p.W, p.H, 'Negative externality'), r: r };
    }
    if (v.extb) {  // positive externality: MSB = D + external benefit
      var MSB = function (q) { return D(q) + v.extb; }, Qo2 = (A + v.extb - c) / (b + 0.6), Qm2 = v.fix ? Qo2 : Qe;
      if (!v.fix) shade(MSB, S, Qe, Qo2, F.dwl, 'DWL');
      p.fn(D, 0, 10, C.d, 'D = MPB', { labAt: 6, lx: 6, ly: 14 }); p.fn(MSB, 0, 10, C.atc, 'MSB', { labAt: 8, lx: 6, ly: -6 }); p.fn(S, 0, 10, C.s, 'S = MSC');
      if (v.fix) p.fn(function (q) { return S(q) - v.extb; }, 0, 10, C.mr, 'S with subsidy', { dash: true });
      p.guide(Qe, D(Qe), 'Qmkt', ''); p.guide(Qo2, S(Qo2), 'Qopt', '');
      p.dot(Qm2, v.fix ? S(Qo2) - v.extb : D(Qe), v.fix ? 'With the subsidy' : 'Market');
      r.lines = [['External benefit per unit', m2(v.extb)], ['Market makes', q1(Qm2) + ' thousand'], ['Best for society (MSB = MSC)', q1(Qo2) + ' thousand'], ['Deadweight loss', v.fix ? '$0' : big(0.5 * v.extb * (Qo2 - Qe))]];
      r.note = v.extb < 0.01 ? 'With no external benefit, MPB and MSB are the same line.' : v.fix ? 'A per-unit subsidy equal to the external benefit (' + m2(v.extb) + ') raises output to the optimal ' + q1(Qo2) + ' thousand.' : 'Buyers count only their own benefit, so the market makes too little: ' + q1(Qe) + ' thousand instead of ' + q1(Qo2) + ' thousand. Try the subsidy button.';
      return { svg: svg(p.html(), p.W, p.H, 'Positive externality'), r: r };
    }
    var Q = Qe, Pb = Pe, Ps = Pe, extra = [];
    if (v.tax > 0) {
      Q = (A - c - v.tax) / (b + 0.6); Pb = D(Q); Ps = Pb - v.tax;
      shade(function () { return Pb; }, function () { return Ps; }, 0, Q, F.rev, 'Tax revenue');
      dwl = 0.5 * v.tax * (Qe - Q); shade(D, S, Q, Qe, F.dwl, '');
      p.fn(function (q) { return S(q) + v.tax; }, 0, 10, C.s, 'S + tax', { dash: true, labAt: 40, lx: -64, ly: -6 });
      p.hguide(Q, Pb, 'Pb'); p.hguide(Q, Ps, 'Ps'); p.vguide(Q, Pb, 'Qt');
      extra = [['Buyers pay', m2(Pb)], ['Sellers keep', m2(Ps)], ['Tax revenue', big(v.tax * Q)], ['Buyers’ share of the tax', m2(Pb - Pe)], ['Sellers’ share of the tax', m2(Pe - Ps)]];
    } else if (v.ceil && v.ceil < Pe) {
      Q = Qs(v.ceil); Pb = Ps = v.ceil;
      dwl = integ(function (q) { return D(q) - S(q); }, Q, Qe); shade(D, S, Q, Qe, F.dwl, '');
      p.brace(Q, Math.min(10, Qd(v.ceil)), Math.max(0.3, v.ceil - 0.6), 'Shortage', '#ffe14d');
      extra = [['Quantity supplied', q1(Qs(v.ceil)) + ' thousand'], ['Quantity demanded', q1(Qd(v.ceil)) + ' thousand'], ['Shortage', q1(Qd(v.ceil) - Qs(v.ceil)) + ' thousand']];
    } else if (v.floor && v.floor > Pe) {
      Q = Qd(v.floor); Pb = Ps = v.floor;
      dwl = integ(function (q) { return D(q) - S(q); }, Q, Qe); shade(D, S, Q, Qe, F.dwl, '');
      p.brace(Q, Math.min(10, Qs(v.floor)), Math.min(9.6, v.floor + 0.5), lab ? 'Unemployment' : 'Surplus', '#ffe14d');
      extra = [[lab ? 'Workers who want jobs' : 'Quantity supplied', q1(Qs(v.floor)) + ' thousand'], [lab ? 'Jobs offered' : 'Quantity demanded', q1(Qd(v.floor)) + ' thousand'], [lab ? 'Unemployment' : 'Surplus (extra unsold)', q1(Qs(v.floor) - Qd(v.floor)) + ' thousand']];
    } else if (v.world && v.world < Pe) {
      var pw = Math.min(Pe, v.world + (v.tariff || 0)), qs = Qs(pw), qd = Qd(pw); Q = qd; Pb = Ps = pw;
      if (v.tariff > 0) {
        shade(function () { return pw; }, function () { return v.world; }, qs, qd, F.rev, 'Tariff revenue');
        shade(function () { return pw; }, S, Qs(v.world), qs, F.dwl, ''); shade(D, function () { return pw; }, qd, Qd(v.world), F.dwl, '');
        dwl = 0.5 * (pw - v.world) * ((qs - Qs(v.world)) + (Qd(v.world) - qd));
        p.line(0, pw, 9.8, pw, C.soc, 'Pw + tariff', { lx: -86, ly: -6 });
      }
      p.line(0, v.world, 9.8, v.world, C.p, 'Pw', { lx: -26, ly: 14 });
      p.vguide(qs, pw, 'Qs'); p.vguide(Math.min(qd, 10), pw, 'Qd');
      extra = [['Price at home', m2(pw)], ['Made at home', q1(qs) + ' thousand'], ['Bought at home', q1(qd) + ' thousand'], ['Imports', q1(qd - qs) + ' thousand']].concat(v.tariff > 0 ? [['Tariff revenue', big(v.tariff * (qd - qs))]] : []);
      ps = integ(function (q) { return pw - S(q); }, 0, qs); cs = integ(function (q) { return D(q) - pw; }, 0, qd);
    } else if (v.world && v.world > Pe + 0.005) {   // exports: the world price is above the price at home
      var pe2 = v.world, xs = Qs(pe2), xd = Qd(pe2); Q = Math.min(xs, 10); Pb = Ps = pe2;
      p.line(0, pe2, 9.8, pe2, C.p, 'Pw', { lx: -26, ly: -6 });
      p.vguide(Math.max(0, xd), pe2, 'Qd'); p.vguide(Math.min(xs, 10), pe2, 'Qs');
      if (xs - xd > 0.3) p.brace(Math.max(0, xd), Math.min(xs, 10), Math.min(9.6, pe2 + 1), 'Exports', '#5ee0e0');
      extra = [['Price at home', m2(pe2)], ['Made at home', q1(xs) + ' thousand'], ['Bought at home', q1(Math.max(0, xd)) + ' thousand'], ['Exports', q1(xs - Math.max(0, xd)) + ' thousand']];
      ps = integ(function (q) { return pe2 - S(q); }, 0, xs); cs = integ(function (q) { return Math.max(0, D(q) - pe2); }, 0, Math.max(0, xd));
    }
    var trade = v.world && Math.abs(v.world - Pe) > 0.005;
    if (!trade) {
      cs = integ(function (q) { return D(q) - Pb; }, 0, Q); ps = integ(function (q) { return Ps - S(q); }, 0, Q);
      if (o.surplus || v.tax || v.ceil || v.floor) { shade(D, function () { return Pb; }, 0, Q, F.cs, o.surplus ? 'CS' : ''); shade(function () { return Ps; }, S, 0, Q, F.ps, o.surplus ? 'PS' : ''); }
    } else { shade(D, function () { return Pb; }, 0, Math.max(0, Qd(Pb)), F.cs, ''); shade(function () { return Pb; }, S, 0, Math.min(10, Qs(Pb)), F.ps, ''); }
    var moved = v.dS || v.sS;
    if (moved) { var A0 = 5 + 5 * b; p.fn(function (q) { return A0 - b * q; }, 0, 10, C.ax, '', { dash: true, w: 1.6 }); p.fn(function (q) { return 2 + 0.6 * q; }, 0, 10, C.ax, '', { dash: true, w: 1.6 }); p.dot(5, 5, 'start', C.ax, 7, 14); }
    p.fn(D, 0, 10, C.d, lab ? 'D (MRP)' : 'D', { labAt: 4, lx: 6, ly: -4 }); p.fn(S, 0, 10, C.s, 'S');
    if (v.ceil && v.ceil < Pe) p.line(0, v.ceil, 9.8, v.ceil, C.soc, 'Ceiling', { lx: -50, ly: 16 });
    if (v.ceil && v.ceil >= Pe) p.line(0, v.ceil, 9.8, v.ceil, C.ax, 'Ceiling (not binding)', { lx: -128, ly: -6, dash: true });
    if (v.floor && v.floor > Pe) p.line(0, v.floor, 9.8, v.floor, C.soc, lab ? 'Minimum wage' : 'Floor', { lx: lab ? -96 : -40, ly: -6 });
    if (v.floor && v.floor <= Pe) p.line(0, v.floor, 9.8, v.floor, C.ax, (lab ? 'Minimum wage' : 'Floor') + ' (not binding)', { lx: -150, ly: 16, dash: true });
    if (!v.tax && !trade) { p.guide(Qe, Pe, moved ? 'Q2' : 'Qe', moved ? (lab ? 'W2' : 'P2') : (lab ? 'We' : 'Pe')); p.dot(Qe, Pe, '', '#fff'); }
    var pol = v.tax > 0 || (v.ceil && v.ceil < Pe) || (v.floor && v.floor > Pe) || trade;
    var base = pol ? [[(lab ? 'Wage' : 'Price') + ' with no policy', m2(Pe)], ['Quantity with no policy', q1(Qe) + ' thousand'], ['Quantity traded now', q1(Q) + ' thousand']]
      : [[lab ? 'Equilibrium wage' : 'Equilibrium price', m2(Pe)], [lab ? 'Equilibrium workers' : 'Equilibrium quantity', q1(Qe) + ' thousand']];
    r.lines = base.concat(extra).concat([['Consumer surplus' + (lab ? ' (employers)' : ''), big(cs)], ['Producer surplus' + (lab ? ' (workers)' : ''), big(ps)]]).concat(dwl > 0.0005 ? [['Deadweight loss', big(dwl)]] : []);
    var n = [];
    if (moved) n.push((v.dS ? (lab ? 'Labor demand' : 'Demand') + (v.dS > 0 ? ' increased (shifted right)' : ' decreased (shifted left)') : '') + (v.dS && v.sS ? ' and ' : '') + (v.sS ? (lab ? 'labor supply' : 'supply') + (v.sS > 0 ? ' increased (shifted right)' : ' decreased (shifted left)') : '') + '. Compared with the start (gray dashed lines), the equilibrium ' + Pw + ' ' + dir(5, Pe, 'rose', 'fell') + ' to ' + m2(Pe) + ' and the quantity ' + dir(5, Qe, 'rose', 'fell') + ' to ' + q1(Qe) + ' thousand.');
    if (v.tax > 0) n.push('A ' + m2(v.tax) + ' tax on sellers shifts supply up by the tax. Buyers pay ' + m2(Pb - Pe) + ' of it and sellers ' + m2(Pe - Ps) + '. ' + (b > 0.6 ? 'Demand is steeper than supply here, so buyers pay more of the tax.' : b < 0.6 ? 'Demand is flatter than supply here, so sellers pay more of the tax.' : 'The curves are equally steep, so the tax is split evenly.') + ' Fewer units trade, which makes the deadweight loss.');
    if (v.ceil) n.push(v.ceil < Pe ? 'The ceiling is below equilibrium, so it is binding: buyers want ' + q1(Qd(v.ceil)) + ' thousand but sellers offer only ' + q1(Qs(v.ceil)) + ' thousand.' : 'The ceiling is at or above equilibrium, so it is NOT binding: nothing changes.');
    if (v.floor) n.push(v.floor > Pe ? (lab ? 'The minimum wage is above equilibrium, so it is binding: more people want jobs than employers will hire.' : 'The floor is above equilibrium, so it is binding: sellers offer more than buyers want.') : (lab ? 'The minimum wage is at or below equilibrium, so it is NOT binding.' : 'The floor is at or below equilibrium, so it is NOT binding: nothing changes.'));
    if (v.world) n.push(v.world < Pe ? 'At the world price, buyers here buy ' + q1(Qd(Math.min(Pe, v.world + (v.tariff || 0)))) + ' thousand but home sellers make only ' + q1(Qs(Math.min(Pe, v.world + (v.tariff || 0)))) + ' thousand; imports fill the gap.' + (v.tariff > 0 ? ' The tariff raises the home price, so home sellers make more, buyers buy less, imports fall, and two deadweight-loss triangles appear.' : ' Try adding a tariff.') : v.world > Pe + 0.005 ? 'The world price (' + m2(v.world) + ') is above the price at home without trade (' + m2(Pe) + '), so home sellers sell to the world: they make ' + q1(Qs(v.world)) + ' thousand, home buyers buy only ' + q1(Math.max(0, Qd(v.world))) + ' thousand, and the rest is exported. Home buyers pay more and lose consumer surplus, but home sellers gain even more producer surplus, so total surplus at home rises.' + (v.tariff > 0 ? ' (A tariff on imports does nothing here: this country is not importing.)' : '') : 'The world price equals the price at home, so there is nothing to gain from trade: no imports and no exports.');
    if (!n.length) n.push('Change a fact with a button or slider and watch the curves, the shaded areas, and the numbers.');
    r.note = n.join(' ');
    return { svg: svg(p.html(), p.W, p.H, lab ? 'Labor market' : 'Market'), r: r };
  }

  /* ================= elasticity ================= */
  function elastic(v) {
    var p = Plot({ w: 420, h: 340 }), kind = v.kind || 'line', b = v.b, P1 = 5, Q1 = 5, P2 = v.p2, Q2, r = { lines: [] };
    p.axes('Price', 'Quantity (thousands)');
    if (kind === 'flat') { p.line(0, 5, 9.8, 5, C.d, 'D (perfectly elastic)', { lx: -150, ly: -8 }); P2 = 5; Q2 = 5; }
    else if (kind === 'vert') { p.line(5, 0.2, 5, 9.8, C.d, 'D (perfectly inelastic)', { labAt: 1, lx: 6, ly: 10 }); Q2 = 5; }
    else { p.fn(function (q) { return 5 + b * (5 - q); }, 0, 10, C.d, 'D', { labAt: 3, lx: 6 }); Q2 = 5 - (P2 - 5) / b; if (Q2 < 0) { Q2 = 0; P2 = 5 + 5 * b; } if (Q2 > 10) { Q2 = 10; P2 = 5 - 5 * b; } }
    if (kind !== 'flat') {
      p.area([[0, 0], [Q1, 0], [Q1, P1], [0, P1]], 'rgba(166,133,242,.22)');
      p.area([[0, 0], [Q2, 0], [Q2, P2], [0, P2]], 'rgba(94,224,224,.22)');
      p.guide(Q1, P1, 'Q1', 'P1'); p.guide(Q2, P2, 'Q2', 'P2'); p.dot(Q1, P1, 'A'); p.dot(Q2, P2, 'B');
    } else { p.guide(5, 5, '', 'P'); }
    var TR1 = P1 * Q1, TR2 = P2 * Q2;
    if (kind === 'flat') { r.lines = [['Price', '$5.00 (set by the market)'], ['Elasticity', 'Perfectly elastic (infinite)']]; r.note = 'Perfectly elastic demand is flat: at any price above $5.00, buyers buy NONE. A firm here can sell all it wants at $5.00 but nothing at a higher price (like a perfectly competitive firm).'; }
    else {
      var pq = Math.abs(Q2 - Q1) / ((Q1 + Q2) / 2), pp = Math.abs(P2 - P1) / ((P1 + P2) / 2), ed = pp ? pq / pp : 0;
      var word = kind === 'vert' ? 'perfectly inelastic' : ed > 1.005 ? 'elastic' : ed < 0.995 ? 'inelastic' : 'unit elastic';
      r.lines = [['Price', m2(P1) + ' → ' + m2(P2)], ['Quantity', q1(Q1) + ' → ' + q1(Q2) + ' thousand'], ['% change in quantity (midpoint)', Math.round(pq * 100) + '%'], ['% change in price (midpoint)', Math.round(pp * 100) + '%'], ['Elasticity', (Math.round(ed * 100) / 100).toFixed(2) + ' (' + word + ')'], ['Total revenue', big(TR1) + ' → ' + big(TR2)]];
      r.note = P2 === P1 ? 'Move the new-price slider to change the price from $5.00.' : kind === 'vert' ? 'Perfectly inelastic: buyers buy the same amount at any price, so revenue moves with the price.' : 'Demand is ' + word + ' here: quantity changes by ' + (ed > 1.005 ? 'MORE' : ed < 0.995 ? 'LESS' : 'the same') + ' percent than price. Total revenue test: the price ' + (P2 > P1 ? 'rose' : 'fell') + ' and revenue ' + dir(TR1, TR2, 'rose', 'fell') + (ed > 1.005 ? ', so demand is elastic (price and revenue move opposite ways).' : ed < 0.995 ? ', so demand is inelastic (price and revenue move the same way).' : '.') + ' Purple box = old revenue, teal box = new revenue. Every slope here pivots through the same starting point ($5), so a steeper line is more inelastic at that point.';
    }
    return { svg: svg(p.html(), p.W, p.H, 'Elasticity'), r: r };
  }

  /* ================= PPC ================= */
  function ppc(v) {
    var p = Plot({ w: 420, h: 340 }), xm = v.xm, ym = v.ym, straight = v.shape === 'line';
    var Y = function (x) { return x >= xm ? 0 : straight ? ym * (1 - x / xm) : ym * Math.sqrt(1 - x * x / (xm * xm)); };
    p.axes('Robots', 'Pizzas');
    p.fn(function (x) { return x >= 8 ? 0 : straight ? 8 * (1 - x / 8) : 8 * Math.sqrt(1 - x * x / 64); }, 0, 8, C.ax, '', { dash: true, w: 1.6 });
    p.fn(Y, 0, xm, C.d, 'PPC', { labAt: 20, lx: 4, ly: -6 });
    var x = Math.min(v.x, xm), y = Y(x) * (1 - v.slack / 100), x2 = Math.min(xm, x + 1), oc = Y(x) - Y(x2);
    p.guide(x, y, '', ''); p.dot(x, y, v.slack ? 'Inside: unused resources' : 'On the curve', v.slack ? '#f5c537' : '#3ecf8e');
    var r = { lines: [['Most pizzas possible', q1(xm * 10) + ' a day'], ['Most robots possible', q1(ym * 10) + ' a day'], ['Making', q1(x * 10) + ' pizzas and ' + q1(y * 10) + ' robots'], ['Cost of 10 more pizzas', x >= xm ? 'not possible' : q1(oc * 10) + ' robots']] };
    r.note = (v.slack ? 'Unemployment or unused resources put the economy INSIDE the PPC: it could make more of both. The curve itself does not move. ' : 'Every point on the curve is efficient. ') + (straight ? 'A straight PPC means the same opportunity cost every step.' : 'The curve is bowed out, so each extra 10 pizzas costs MORE robots than the last (increasing opportunity cost). Slide the point right to watch the cost grow.') + (xm !== 8 || ym !== 8 ? ' The gray dashed line is where the PPC started. ' + (xm !== 8 && ym === 8 ? 'Only the pizza end moved ' + (xm > 8 ? 'out' : 'in') + ': the change affects making pizzas, not robots, so the most robots possible stays the same.' : ym !== 8 && xm === 8 ? 'Only the robot end moved ' + (ym > 8 ? 'out' : 'in') + ': the change affects making robots, not pizzas.' : xm >= 8 && ym >= 8 ? 'The whole curve moved out (growth): more of both is possible.' : xm <= 8 && ym <= 8 ? 'The whole curve moved in: fewer resources means less of both is possible.' : 'It moved unevenly.') : '');
    return { svg: svg(p.html(), p.W, p.H, 'Production possibilities'), r: r };
  }

  /* ================= total and marginal product ================= */
  function tp(v) {
    var k = v.k, L = v.L;
    var TP = function (x) { return k * (3 * x * x - 0.2 * x * x * x) / 10; }, MP = function (x) { return k * (6 * x - 0.6 * x * x) / 10; }, AP = function (x) { return k * (3 * x - 0.2 * x * x) / 10; };
    var a = Plot({ w: 330, ymax: 20 }), b = Plot({ w: 330, x: 330, ymax: 3.2 });
    a.axes('Total product', 'Workers', 'Total product'); a.fn(TP, 0, 10, C.d, 'TP', { labAt: 40, lx: -20, ly: -8 }); a.guide(L, TP(L), '', ''); a.dot(L, TP(L), '');
    b.axes('Output per worker', 'Workers', 'Marginal and average product'); b.fn(MP, 0, 10, C.mc, 'MP', { labAt: 50, lx: 4 }); b.fn(AP, 0, 10, C.atc, 'AP', { labAt: 60, lx: 4, ly: -6 }); b.vguide(L, Math.max(MP(L), AP(L)), ''); b.dot(L, MP(L), ''); b.dot(L, AP(L), '', C.atc);
    var stage = L < 5 ? 'Increasing marginal returns: each new worker adds MORE than the last (specialization).' : L < 10 ? 'Diminishing marginal returns: each new worker adds LESS, because they share the same fixed kitchen.' : 'MP is zero: total product is at its peak. One more worker would add nothing (or get in the way).';
    var r = { lines: [['Workers', q1(L)], ['Total product', q1(TP(L) * 10) + ' pizzas'], ['Marginal product', q1(MP(L) * 10) + ' pizzas'], ['Average product', q1(AP(L) * 10) + ' pizzas per worker'], ['Ovens (fixed capital)', String(Math.round(k * 2))]], note: stage + ' MP crosses AP at AP’s highest point (7.5 workers).' + (k !== 1 ? ' More ovens raise every worker’s output, so all three curves shift up.' : '') };
    return { svg: svg(a.html() + b.html(), 660, a.H, 'Production'), r: r };
  }

  /* ================= perfectly competitive firm and cost curves ================= */
  function firm(v, o) {
    var m = v.m, FC = v.F, P = v.P;
    var MC = function (q) { return m * (6 - 2.4 * q + 0.3 * q * q); }, AVC = function (q) { return m * (6 - 1.2 * q + 0.1 * q * q); }, AFC = function (q) { return FC / q; }, ATC = function (q) { return AVC(q) + FC / q; };
    var minAVC = AVC(6), best = 99, bq = 6; for (var x = 0.5; x < 12; x += 0.01) { if (ATC(x) < best) { best = ATC(x); bq = x; } }
    var p = Plot({ w: 420, h: 340 }), r = { lines: [] };
    p.axes(o.costs ? 'Cost per unit' : 'Price, cost', 'Output (q)');
    var q = 0; if (o.price && P >= minAVC) { var a = 0.3 * m, bb = -2.4 * m, cc = 6 * m - P; q = (-bb + Math.sqrt(bb * bb - 4 * a * cc)) / (2 * a); }
    if (o.price && q > 0) {
      var at = ATC(q), prof = (P - at) * q;
      p.area([[0, P], [q, P], [q, at], [0, at]], prof >= 0 ? F.profit : F.loss, prof >= 0 ? 'Profit' : 'Loss', q / 2, (P + at) / 2);
    }
    p.fn(MC, 1, 10, C.mc, 'MC'); p.fn(ATC, 1.2, 10, C.atc, 'ATC', { labAt: 60 }); p.fn(AVC, 0.5, 10, C.avc, 'AVC', { labAt: 60, ly: 14 });
    if (o.costs) p.fn(AFC, 1, 10, C.afc, 'AFC', { labAt: 60, ly: 6 });
    if (o.supply) p.fn(MC, 6, 10, '#ffffff', 'Firm’s supply', { w: 5, labAt: 0, lx: -110, ly: -12 });
    p.dot(6, minAVC, 'min AVC', C.avc, 6, 16); p.dot(bq, best, 'min ATC', C.atc, 6, -8);
    if (!o.price) {
      r.lines = [['Fixed cost', '$' + Math.round(FC)], ['Lowest AVC', m2(minAVC) + ' at q = 6'], ['Lowest ATC', m2(best) + ' at q = ' + q1(bq)]];
      r.note = 'MC crosses AVC and ATC at their lowest points. Raise the fixed cost: ATC and AFC move up, but MC and AVC do NOT move (fixed cost doesn’t change with output). Raise the variable cost: MC, AVC, and ATC all move up.';
      return { svg: svg(p.html(), p.W, p.H, 'Cost curves'), r: r };
    }
    p.line(0, P, 9.8, P, C.p, 'P = MR = D', { lx: -96, ly: -6 });
    if (q > 0) { p.guide(q, P, 'q*', ''); p.dot(q, P, ''); }
    var tr = P * q, tc = q > 0 ? ATC(q) * q : FC, pr = q > 0 ? tr - tc : -FC;
    r.lines = [['Market price', m2(P)], ['Best output (MR = MC)', q > 0 ? q1(q) : '0 (shut down)'], ['Total revenue', '$' + (Math.round(tr * 100) / 100).toFixed(2)], ['Total cost', '$' + (Math.round(tc * 100) / 100).toFixed(2)], ['Profit', (pr < 0 ? '−$' : '$') + Math.abs(Math.round(pr * 100) / 100).toFixed(2)], ['Shutdown point (min AVC)', m2(minAVC)], ['Break-even point (min ATC)', m2(best)]];
    var lr = pr > 0.01 ? ' In the long run, new firms enter, market supply rises, and the price falls toward ' + m2(best) + ' (min ATC). Try the long-run button.' : pr < -0.01 ? ' In the long run, some firms leave, market supply falls, and the price rises toward ' + m2(best) + '. Try the long-run button.' : ' This is long-run equilibrium: zero economic profit.';
    r.note = P < minAVC ? 'The price is below the lowest AVC (' + m2(minAVC) + '): the firm can’t even cover its variable costs, so it SHUTS DOWN and loses only its fixed cost ($' + Math.round(FC) + ').' + lr
      : pr < -0.01 ? 'The price is between min AVC and min ATC: the firm takes a loss but KEEPS PRODUCING, because the loss (' + '$' + Math.abs(pr).toFixed(2) + ') is smaller than its fixed cost ($' + Math.round(FC) + ').' + lr
      : pr > 0.01 ? 'The price is above ATC at q*, so the firm earns an economic profit (the green box).' + lr : 'Price equals min ATC: zero economic profit (a normal profit).' + lr;
    return { svg: svg(p.html(), p.W, p.H, 'Perfectly competitive firm'), r: r, minATC: best };
  }

  /* ================= monopoly family ================= */
  function monoCalc(v, o) {
    var A = v.A, t = v.t || 0, nat = o.nat, m = v.m || 1, FC = v.F;
    var D = function (q) { return A - q; }, MR = function (q) { return A - 2 * q; };
    var MC = nat ? function () { return v.c; } : function (q) { return m * (6 - 2.4 * q + 0.3 * q * q); };
    var VC = nat ? function (q) { return v.c * q; } : function (q) { return m * (6 * q - 1.2 * q * q + 0.1 * q * q * q); };
    var ATC = function (q) { return (VC(q) + FC) / q; };
    var mct = function (q) { return MC(q) + t; };
    var Qm = solve(function (q) { return MR(q) - mct(q); }, 0.05, A / 2) || 0.05;
    var Qso = solve(function (q) { return D(q) - MC(q); }, 0.05, A) || A;
    var Q = Qm, P = D(Qm), how = 'MR = MC';
    if (v.disc) { Q = solve(function (q) { return D(q) - mct(q); }, 0.05, A) || A; how = 'perfect price discrimination: every buyer pays the most they will'; }
    else if (v.reg === 'mc') { Q = Qso; P = D(Q); how = 'regulated: P = MC (socially optimal)'; }
    else if (v.reg === 'atc') { var qa = null; for (var x = A - 0.01; x > 0.1; x -= 0.01) { if (D(x) >= ATC(x) + t) { qa = x; break; } } Q = qa || Qm; P = D(Q); how = 'regulated: P = ATC (fair return)'; }
    var rev = v.disc ? integ(D, 0, Q) : P * Q, cost = VC(Q) + FC + t * Q, prof = rev - cost;
    var cs = v.disc ? 0 : integ(function (q) { return D(q) - P; }, 0, Q);
    var dwl = Q < Qso ? integ(function (q) { return D(q) - MC(q); }, Q, Qso) : 0;
    return { D: D, MR: MR, MC: MC, ATC: ATC, Q: Q, P: P, Qm: Qm, Qso: Qso, prof: prof, cs: cs, dwl: dwl, how: how };
  }
  function mono(v, o) {
    var k = monoCalc(v, o), p = Plot({ w: 420, h: 340 }), t = v.t || 0;
    p.axes('Price, cost', 'Quantity');
    var at = k.ATC(k.Q) + t;
    if (!v.disc) {
      if (k.dwl > 0.001) p.fnArea(cl(k.D), cl(function (q) { return k.MC(q); }), k.Q, k.Qso, F.dwl, '', 0, 0);
      p.area([[0, k.P], [k.Q, k.P], [k.Q, at], [0, at]], k.prof >= 0 ? F.profit : F.loss, k.prof >= 0 ? 'Profit' : 'Loss', k.Q / 2, (k.P + at) / 2);
      p.fnArea(cl(k.D), function () { return k.P; }, 0, k.Q, F.cs, '', 0, 0);
    } else p.fnArea(cl(k.D), cl(function (q) { return k.MC(q) + t; }), 0, k.Q, F.profit, 'Profit (all of it)', k.Q / 3, Math.min(9, k.P + 1));
    p.fn(k.D, 0, 10, C.d, 'D', { labAt: 50, lx: 4, ly: -6 }); if (!v.disc) p.fn(k.MR, 0, 10, C.mr, 'MR', { labAt: 40, lx: 4, ly: 12 }); else p.fn(k.D, 0, 10, C.d, '', {});
    p.fn(k.MC, o.nat ? 0 : 0.8, 10, C.mc, 'MC'); if (t) p.fn(function (q) { return k.MC(q) + t; }, o.nat ? 0 : 0.8, 10, C.mc, 'MC + tax', { dash: true, labAt: 40, lx: 4 });
    p.fn(k.ATC, o.nat ? 0.9 : 1.1, 10, C.atc, 'ATC', { labAt: 59 });
    p.guide(k.Q, k.P, o.nat && v.reg ? 'Q' : 'Qm', o.nat && v.reg ? 'P' : 'Pm'); p.dot(k.Q, k.P, '');
    if (!v.disc && !v.reg) p.dot(k.Q, k.MR(k.Q), 'MR = MC', '#ffe14d', 6, 14);
    var r = { lines: [['How output is chosen', k.how], ['Quantity', q1(k.Q) + ' thousand'], ['Price', m2(k.P)], ['ATC at that quantity', m2(at)], ['Profit', big(k.prof)], ['Consumer surplus', big(k.cs)], ['Deadweight loss', big(k.dwl)], ['Socially optimal quantity (P = MC)', q1(k.Qso) + ' thousand']] };
    var n = [];
    if (v.disc) n.push('With perfect price discrimination, the monopoly sells to every buyer whose value is at least MC, so it makes the efficient amount (no deadweight loss), but it takes ALL the consumer surplus as profit.');
    else if (v.reg === 'mc') n.push('Forcing P = MC gives the efficient amount (no deadweight loss).' + (k.prof < 0 ? ' But price is below ATC, so the firm takes a loss and would need a subsidy to stay open.' : ''));
    else if (v.reg === 'atc') n.push('At P = ATC the firm earns zero economic profit (a fair return). Output is higher than the monopoly’s choice, but some deadweight loss is left.');
    else n.push('The monopoly makes the quantity where MR = MC, then charges the highest price buyers will pay for it (up to the demand curve). It makes less and charges more than the efficient amount, so there is deadweight loss (yellow).');
    if (t) n.push('A per-unit tax shifts MC up, so the monopoly makes less and charges more.');
    if (v.F !== o.F0 && !v.disc) n.push('A change in FIXED cost (a lump-sum tax) moves only ATC, so the price and quantity stay the same; only profit changes.');
    if (o.mc && !v.reg && !v.disc) n.push(Math.abs(k.prof) < 0.02 ? 'Zero economic profit: demand just touches ATC. This is long-run equilibrium in monopolistic competition, with excess capacity (the firm is not at min ATC).' : k.prof > 0 ? 'In the long run, new firms with similar products enter, each firm’s demand shifts left, and profit falls toward zero. Try the long-run button.' : 'With losses, some firms leave in the long run, and each remaining firm’s demand shifts right.');
    r.note = n.join(' ');
    return { svg: svg(p.html(), p.W, p.H, o.nat ? 'Natural monopoly' : o.mc ? 'Monopolistic competition' : 'Monopoly'), r: r };
  }

  /* ================= monopsony ================= */
  function mpsy(v) {
    var p = Plot({ w: 420, h: 340 }), a = v.mrp, mw = v.mw;
    var S = function (L) { return 1 + 0.8 * L; }, MRC = function (L) { return 1 + 1.6 * L; }, MRP = function (L) { return a - 0.8 * L; };
    var Lm = (a - 1) / 2.4, Wm = S(Lm), Lc = (a - 1) / 1.6, Wc = S(Lc), L = Lm, W = Wm;
    if (mw > Wm) { L = Math.min((mw - 1) / 0.8, (a - mw) / 0.8); W = mw; }
    p.axes('Wage', 'Workers');
    p.fn(S, 0, 10, C.s, 'S = AFC'); p.fn(MRC, 0, 10, C.mr, 'MRC'); p.fn(MRP, 0, 10, C.d, 'MRP = D', { labAt: 55, lx: -10, ly: -10 });
    if (mw > Wm) p.line(0, mw, 9.8, mw, C.soc, 'Minimum wage', { lx: -100, ly: -6 });
    p.guide(Lc, Wc, '', ''); p.dot(Lc, Wc, 'competitive', C.ax, 6, 14);
    p.guide(L, W, 'L', 'W'); p.dot(L, W, mw > Wm ? 'with min wage' : 'monopsony', '#ffe14d');
    if (!(mw > Wm)) p.dot(Lm, MRC(Lm), 'MRP = MRC', '#fff', 6, -6);
    var r = { lines: [['Workers hired', q1(L) + ' thousand'], ['Wage paid', m2(W)], ['A competitive market would hire', q1(Lc) + ' thousand at ' + m2(Wc)]] };
    r.note = mw > Wm ? 'A minimum wage above the monopsony wage (but not too high) makes MRC flat at the minimum wage, so the firm hires MORE workers at a HIGHER wage. ' + (mw > Wc ? 'Push it above the competitive wage and hiring starts to fall again.' : '')
      : 'The monopsony hires where MRP = MRC, then pays the lowest wage those workers will accept (down to the supply curve): fewer workers and a lower wage than a competitive market. Try raising the minimum wage.';
    return { svg: svg(p.html(), p.W, p.H, 'Monopsony'), r: r };
  }

  /* ================= Lorenz curve ================= */
  function lorenz(v) {
    var k = v.k, p = Plot({ w: 420, h: 340 }), Lc = function (x) { return 10 * Math.pow(x / 10, k); };
    p.axes('% of income', '% of households');
    p.fnArea(function (x) { return x; }, Lc, 0, 10, 'rgba(245,197,55,.28)', '', 0, 0);
    p.line(0, 0, 10, 10, C.ax, 'Perfect equality', { lx: -110, ly: -8 }); p.fn(Lc, 0, 10, C.d, 'Lorenz curve', { labAt: 45, lx: 6, ly: 14 });
    var sh = [1, 2, 3, 4, 5].map(function (i) { return Math.pow(i / 5, k) - Math.pow((i - 1) / 5, k); }), g = (k - 1) / (k + 1);
    var r = { lines: [['Gini coefficient', (Math.round(g * 100) / 100).toFixed(2)], ['Poorest 20% get', Math.round(sh[0] * 100) + '% of income'], ['Middle 20% get', Math.round(sh[2] * 100) + '% of income'], ['Richest 20% get', Math.round(sh[4] * 100) + '% of income']] };
    r.note = k <= 1.001 ? 'Every household has the same income: the Lorenz curve IS the line of equality, and the Gini is 0.' : 'The farther the Lorenz curve bows from the diagonal, the more unequal the incomes and the higher the Gini (0 = equal, 1 = one household has everything). Progressive taxes and transfers move the curve toward the diagonal.';
    return { svg: svg(p.html(), p.W, p.H, 'Lorenz curve'), r: r };
  }

  /* ================= long-run average total cost ================= */
  function lrc(v) {
    var L = MI.lratc, mes = v.mes, s = v.s, q = v.q, lr = L.LR(q, s, mes), e = mes + 3, p = Plot({ w: 420, h: 340 });
    p.axes('Average cost ($)', 'Output (thousands)');
    p.fn(L.SR(q, s, mes), Math.max(0.2, q - 2), Math.min(9.9, q + 2), C.avc, 'SRATC', { w: 2, labAt: 0, lx: 4, ly: -4 });
    p.fn(function (x) { return L.LR(x, s, mes); }, 0.3, 9.9, C.atc, 'LRATC', { w: 3.4 });
    p.vguide(mes, 3.2 + s, 'MES');
    p.guide(q, lr, 'Q', ''); p.dot(q, lr, 'this plant', '#ffe14d', 8, -6);
    var st = q < mes - 0.01 ? 'Economies of scale' : q <= e + 0.01 ? 'Constant returns to scale' : 'Diseconomies of scale';
    var r = { lines: [['Plant size chosen', q1(q) + ' thousand units'], ['Long-run average cost', m2(lr)], ['Minimum efficient scale', q1(mes) + ' thousand units'], ['Lowest possible average cost', m2(3.2 + s)], ['Stage', st]] };
    r.note = (q < mes - 0.01 ? 'Growing would LOWER the cost of each unit (economies of scale: specialized workers, bulk buying, bigger machines). This firm is smaller than the minimum efficient scale.'
      : q <= e + 0.01 ? 'Average cost is as low as it gets and stays flat as the firm grows (constant returns to scale). Any size from the MES to ' + q1(e) + ' thousand is equally efficient.'
      : 'The firm has grown too big: average cost RISES (diseconomies of scale, because a huge firm is hard to manage and coordinate).') +
      ' The purple curve is the short-run ATC of the best plant for this output. LRATC shows the lowest average cost possible at each output when the firm can choose any plant size.';
    return { svg: svg(p.html(), p.W, p.H, 'Long-run average total cost'), r: r };
  }
  /* ================= price elasticity of supply ================= */
  function pesf(v) {
    var k = v.k, p = Plot({ w: 420, h: 340 }), A = 10 + v.dS;
    var S = function (q) { return 5 + k * (q - 5); }, D = function (q) { return A - q; }, Qe = (A - 5 + 5 * k) / (1 + k), Pe = D(Qe);
    p.axes('Price', 'Quantity (thousands)');
    if (v.dS) p.line(1, 9, 9.5, 0.5, C.d, 'D1', { dash: true, labAt: 1, lx: 4, ly: 14 });
    p.fn(D, 0, 10, C.d, v.dS ? 'D2' : 'D', { labAt: 4, lx: 6, ly: 4 });
    p.fn(S, 0, 10, C.s, 'S', { labAt: 60 });
    if (v.dS) p.dot(5, 5, '', '#fff');
    p.guide(Qe, Pe, 'Q', 'P'); p.dot(Qe, Pe);
    var es = v.dS ? (Math.abs(Qe - 5) / ((Qe + 5) / 2)) / (Math.abs(Pe - 5) / ((Pe + 5) / 2)) : null;
    var r = { lines: [['Equilibrium price', m2(Pe)], ['Equilibrium quantity', q1(Qe) + ' thousand'], ['Elasticity of supply (midpoint)', es === null ? 'shift demand to measure it' : (Math.round(es * 100) / 100).toFixed(2) + (es > 1.005 ? ' (elastic)' : es < 0.995 ? ' (inelastic)' : ' (unit elastic)')]] };
    r.note = !v.dS ? 'Shift demand to see how supply responds. Then change how much time sellers have and shift it again.'
      : (k > 1 ? 'Supply is steep (inelastic): sellers cannot make much more quickly, so most of the demand change shows up in the PRICE.' : 'Supply is flat (elastic): sellers can easily change how much they make, so most of the demand change shows up in the QUANTITY, and the price moves only a little.') + ' Supply is usually more elastic in the long run, with time to build, hire, and find inputs.';
    return { svg: svg(p.html(), p.W, p.H, 'Price elasticity of supply'), r: r };
  }

  /* 2026-12-10: a what-if that shifts demand or supply ADDS to the shift already on the graph (it used to set it, so
     "A substitute gets pricier" after "Incomes rise" lowered demand). If the slider is already at its end, start that shift over. */
  var SHIFT = { dS: 1, sS: 1 };
  function setEv(vv, e) {
    Object.keys(e).forEach(function (k) {
      if (!SHIFT[k]) { vv[k] = e[k]; return; }
      if (!e[k]) return;
      var cur = vv[k] || 0, nx = Math.max(-3, Math.min(3, cur + e[k]));
      if (nx === cur) nx = Math.max(-3, Math.min(3, e[k]));
      vv[k] = nx;
    });
    return vv;
  }
  /* ================= controls ================= */
  var R = function (id, label, min, max, step, fmt) { return { id: id, label: label, min: min, max: max, step: step, fmt: fmt }; };
  var sh = function (x) { return x === 0 ? 'no change' : (x > 0 ? 'increase ' : 'decrease ') + Math.abs(x).toFixed(1); };
  var C_MKT = { dS: R('dS', 'Demand (shift)', -3, 3, 0.5, sh), sS: R('sS', 'Supply (shift)', -3, 3, 0.5, sh), slope: R('slope', 'How steep is demand?', 0.3, 3, 0.1, function (x) { return x < 0.6 ? 'flat (elastic)' : x > 1.6 ? 'steep (inelastic)' : 'medium'; }),
    ceil: R('ceil', 'Price ceiling', 1, 9, 0.25, m2), floor: R('floor', 'Price floor', 1, 9, 0.25, m2), tax: R('tax', 'Per-unit tax on sellers', 0, 4, 0.25, m2), world: R('world', 'World price', 1, 9, 0.25, m2), tariff: R('tariff', 'Tariff per unit', 0, 3, 0.25, m2),
    ext: R('ext', 'External cost per unit', 0, 3, 0.25, m2), extb: R('extb', 'External benefit per unit', 0, 3, 0.25, m2) };
  var EV_MKT = [['📈 Incomes rise (normal good)', { dS: 2 }], ['☕ A substitute gets pricier', { dS: 1.5 }], ['🌭 A complement gets pricier', { dS: -1.5 }], ['🧾 Input costs rise', { sS: -2 }], ['🤖 Better technology', { sS: 2 }], ['🚚 More sellers join', { sS: 1.5 }], ['📈 + 🤖 Both at once', { dS: 2, sS: 2 }]];
  var EV_LAB = [['🧁 The product’s price rises', { dS: 2 }], ['🛠️ Workers get more productive', { dS: 1.5 }], ['📉 Demand for the product falls', { dS: -2 }], ['🎓 More trained workers', { sS: 2 }], ['💼 Other jobs pay more', { sS: -2 }]];
  /* ================= 2026-12-13 hands-on for lessons that had no graph ================= */
  /* 1.6 spend a budget: pizza slices vs juice boxes; satisfaction is highest when MU per dollar is equal */
  var MUA = [24, 20, 16, 12, 8, 4, 2], MUB = [12, 10, 8, 6, 5, 4, 3, 2, 1, 1, 1, 1, 1, 1, 1, 1];
  function budgetf(v) {
    var pa = v.pa, M = v.M, amax = Math.min(7, Math.floor(M / pa));
    function plan(a) { var b = Math.min(16, Math.floor(M - a * pa)), tu = 0, i; for (i = 0; i < a; i++) tu += MUA[i]; for (i = 0; i < b; i++) tu += MUB[i]; return { a: a, b: b, tu: tu, left: M - a * pa - b }; }
    var all = [], best = null; for (var a = 0; a <= amax; a++) { var pl = plan(a); all.push(pl); if (!best || pl.tu > best.tu) best = pl; }
    var cur = plan(Math.min(Math.round(v.a), amax)), top = Math.max.apply(null, all.map(function (x) { return x.tu; })) * 1.22;
    var p = Plot({ w: 420, h: 340, xmax: 8, ymax: top });
    p.axes('Total satisfaction (utils)', 'Pizza slices bought');
    all.forEach(function (pl) {
      var x = pl.a + 0.6, on = pl.a === cur.a, isBest = pl.a === best.a;
      p.area([[x - 0.32, 0], [x + 0.32, 0], [x + 0.32, pl.tu], [x - 0.32, pl.tu]], on ? 'rgba(245,197,55,.85)' : isBest ? 'rgba(62,207,142,.6)' : 'rgba(139,145,184,.35)');
      p.text(x, -top * 0.045, String(pl.a), C.txt, 'middle', 11);
      if (on || isBest) p.text(x, pl.tu + top * 0.035, String(pl.tu), on ? '#ffe14d' : C.atc, 'middle', 11.5);
    });
    p.text(best.a + 0.6, best.tu + top * 0.1, '★ most', C.atc, 'middle', 11.5);
    var la = cur.a ? MUA[cur.a - 1] / pa : null, lb = cur.b ? MUB[cur.b - 1] : null;
    var r = { lines: [['Pizza slices (' + m2(pa) + ' each)', String(cur.a)], ['Juice boxes ($1.00 each)', String(cur.b)], ['Money left over', m2(cur.left)],
      ['Last slice: utils per dollar', la == null ? 'none bought' : q1(la)], ['Last juice: utils per dollar', lb == null ? 'none bought' : q1(lb)], ['Total satisfaction', cur.tu + ' utils (best possible: ' + best.tu + ')']] };
    r.note = cur.a === best.a ? 'This is the best way to spend ' + m2(M) + '. The last dollar on each good adds about the same satisfaction (MU ÷ price as close to equal as whole items allow), so moving a dollar from one good to the other could not make you happier.'
      : cur.a < best.a ? 'Buy one more slice. The next slice gives ' + q1(MUA[cur.a] / pa) + ' utils per dollar, more than the juice you would give up. Keep switching until the utils per dollar match.'
      : 'Too much pizza. Your last slice gave only ' + q1(la) + ' utils per dollar; spending that money on juice would add more. Rule: MU of pizza ÷ its price = MU of juice ÷ its price.';
    return { svg: svg(p.html(), p.W, p.H, 'Total satisfaction for each way of spending the budget'), r: r };
  }
  /* 2.5 income elasticity: incomes change, and the good's type decides which way demand moves */
  function incomef(v) {
    var e = v.e, dI = v.dI, pct = e * dI, sh = Math.max(-4, Math.min(4, pct * 0.18)), p = Plot({ w: 420, h: 340 });
    p.axes('Price', 'Quantity demanded (each year)');
    var moved = Math.abs(sh) > 0.05;
    p.fn(function (q) { return 10 - q; }, 0.5, 9.5, moved ? C.ax : C.d, 'D₁', { lx: 4, ly: -6, w: moved ? 1.8 : 2.7 });
    if (moved) p.fn(function (q) { return 10 - (q - sh); }, Math.max(0.3, sh + 0.5), 9.8, C.d, 'D₂', { labAt: 0, lx: 8, ly: 6 });
    p.hguide(Math.max(5, 5 + sh), 5, '$5'); p.dot(5, 5, '', C.ax); if (Math.abs(sh) > 0.05) { p.dot(5 + sh, 5, '', '#ffe14d'); p.arrow(5 + (sh > 0 ? 0.25 : -0.25), 5.6, 5 + sh - (sh > 0 ? 0.25 : -0.25), 5.6, '#ffe14d'); }
    var type = e < 0 ? 'Inferior good' : e < 1 ? 'Normal good (a necessity)' : 'Normal good (a luxury)';
    var q0 = 500, q2 = Math.round(q0 * (1 + pct / 100));
    var r = { lines: [['Income elasticity', (e > 0 ? '+' : '') + (Math.round(e * 10) / 10).toFixed(1)], ['Type of good', type], ['Change in income', (dI > 0 ? '+' : '') + dI + '%'], ['Change in quantity demanded', (pct > 0 ? '+' : '') + q1(pct) + '%'], ['Bought at $5', q0 + ' → ' + q2 + ' a year']] };
    r.note = (e < 0 ? 'A negative income elasticity means an inferior good: when incomes rise, people buy LESS (they switch to something they like better).' : e < 1 ? 'Between 0 and 1: a necessity. People buy a bit more when incomes rise, but much less than the income change.' : 'Above 1: a luxury. Purchases change by MORE than the income change.')
      + ' Income elasticity = % change in quantity demanded ÷ % change in income = ' + q1(pct) + '% ÷ ' + dI + '%. ' + (dI ? 'Demand shifts ' + (sh > 0 ? 'right.' : sh < 0 ? 'left.' : 'only a little.') : 'Move the income slider to see demand shift.');
    return { svg: svg(p.html(), p.W, p.H, 'Demand shifts when income changes'), r: r };
  }
  /* 3.4 accounting vs economic profit: same revenue, two ways to count cost */
  function profitf(v) {
    var R = v.R, ex = v.ex, im = v.im, ap = R - ex, ep = R - ex - im, top = Math.max(R, ex + im) * 1.25, p = Plot({ w: 420, h: 340, xmax: 10, ymax: top });
    p.axes('Dollars (thousands)', '');
    function bar(x, y0, y1, fill, lab) { if (y1 - y0 < 0.001) return; p.area([[x - 1.1, y0], [x + 1.1, y0], [x + 1.1, y1], [x - 1.1, y1]], fill, (y1 - y0) > top * 0.07 ? lab : '', x, (y0 + y1) / 2 - top * 0.015); }
    bar(1.8, 0, R, 'rgba(94,224,224,.45)', 'Revenue');
    bar(5, 0, Math.min(ex, R), 'rgba(139,145,184,.55)', 'Explicit'); if (ap > 0) bar(5, ex, R, F.profit, 'Acct. profit'); else bar(5, R, ex, F.loss, 'Loss');
    bar(8.2, 0, Math.min(ex, top), 'rgba(139,145,184,.55)', 'Explicit'); bar(8.2, ex, ex + im, 'rgba(166,133,242,.6)', 'Implicit');
    if (ep > 0) bar(8.2, ex + im, R, F.profit, 'Econ. profit'); else if (ep < 0) bar(8.2, R, ex + im, 'rgba(242,102,139,.75)', 'Econ. loss');
    p.line(0.4, R, 9.6, R, C.p, '', { dash: true, w: 1.6 });
    if (ep < 0) p.text(8.2, ex + im + top * 0.04, 'costs > revenue', C.s, 'middle', 11);
    p.text(1.8, -top * 0.05, 'What came in', C.txt, 'middle', 11); p.text(5, -top * 0.05, 'Accountant', C.txt, 'middle', 11); p.text(8.2, -top * 0.05, 'Economist', C.txt, 'middle', 11);
    var k = function (x) { return (x < 0 ? '−$' : '$') + Math.abs(Math.round(x)) + 'k'; };
    var r = { lines: [['Revenue', k(R)], ['Explicit costs (money paid out)', k(ex)], ['Implicit costs (the best job you gave up)', k(im)], ['Accounting profit = revenue − explicit', k(ap)], ['Economic profit = revenue − explicit − implicit', k(ep)]] };
    r.note = ep > 0.5 ? 'Positive economic profit: this business beats the owner’s next-best choice. In a competitive market, that attracts new firms.'
      : ep >= -0.5 ? 'Economic profit is zero: a NORMAL profit. The owner earns exactly what they could earn elsewhere, so they stay. The accountant still reports ' + k(ap) + ' of profit.'
      : 'The books show ' + k(ap) + ' of accounting profit, but the economist sees an economic LOSS of ' + k(-ep) + ': the owner could earn more in their next-best job. In the long run, they would leave.';
    return { svg: svg(p.html(), p.W, p.H, 'Accounting profit compared with economic profit'), r: r };
  }
  /* ================= 2026-12-15: 1.5 sunk costs, 4.1 why MR < P, 6.3 free riders ================= */
  function box(p, x, w, y0, y1, fill, lab, top) { if (y1 - y0 < 0.001) return; p.area([[x - w, y0], [x + w, y0], [x + w, y1], [x - w, y1]], fill, (y1 - y0) > top * 0.07 ? lab : '', x, (y0 + y1) / 2 - top * 0.015); }
  function d0(x) { return (x < 0 ? '−$' : '$') + Math.abs(Math.round(x)); }
  /* 1.5 the ticket is already paid for: only what happens NEXT counts */
  function sunkf(v) {
    var cost = v.ex + v.w, net = v.b - cost, top = Math.max(v.b, cost, v.t, 20) * 1.25, p = Plot({ w: 420, h: 340, xmax: 10, ymax: top });
    p.axes('Dollars', '');
    box(p, 1.8, 1.1, 0, v.t, 'rgba(139,145,184,.28)', 'Sunk', top);
    p.raw('<path d="M' + p.X(0.7) + ' ' + p.Y(0) + ' V' + p.Y(v.t) + ' H' + p.X(2.9) + ' V' + p.Y(0) + '" fill="none" stroke="' + C.ax + '" stroke-width="1.6" stroke-dasharray="5 4"/>');
    box(p, 5, 1.1, 0, v.b, F.profit, 'Benefit', top);
    box(p, 8.2, 1.1, 0, v.ex, 'rgba(242,102,139,.55)', 'Ride, food', top); box(p, 8.2, 1.1, v.ex, cost, 'rgba(166,133,242,.6)', 'Lost pay', top);
    p.text(1.8, -top * 0.05, 'Ticket (paid)', C.txt, 'middle', 11); p.text(5, -top * 0.05, 'If you go', C.txt, 'middle', 11); p.text(8.2, -top * 0.05, 'Costs from now on', C.txt, 'middle', 11);
    p.line(3.7, v.b, 9.5, v.b, C.atc, '', { dash: true, w: 1.6 });
    var r = { lines: [['Ticket, already paid (sunk)', d0(v.t)], ['Benefit of going tonight', d0(v.b)], ['Costs from now on', d0(cost)], ['Net benefit of going', d0(net)], ['Best choice', net > 0 ? 'Go' : net < 0 ? 'Stay home' : 'Either one']] };
    r.note = (net > 0 ? 'Go. The benefit (' + d0(v.b) + ') is bigger than the costs you have not paid yet (' + d0(cost) + ').' : net < 0 ? 'Stay home. Going would cost ' + d0(cost) + ' more and give you only ' + d0(v.b) + ' of benefit.' : 'It is a tie: going and staying home leave you equally well off.')
      + ' The ' + d0(v.t) + ' ticket is a sunk cost: you cannot get it back either way, so it does not belong in the decision. Slide the ticket price and watch: the net benefit never changes.';
    return { svg: svg(p.html(), p.W, p.H, 'Sunk cost set aside; benefit compared with the costs from now on'), r: r };
  }
  /* 4.1 one more unit: gain its price, lose the price cut on all the others. Passes through the lesson's example: 10 at $8, 11 at $7.50 */
  function mrf(v) {
    var n = Math.round(v.n), sl = v.sl, P = function (q) { return 8 + sl * (10 - q); }, mr = P(n) - (n - 1) * sl, p = Plot({ w: 420, h: 340, xmax: 18, ymax: 14 });
    p.axes('Price', 'Units sold');
    if (n > 1 && sl) p.area([[0, P(n)], [n - 1, P(n)], [n - 1, P(n - 1)], [0, P(n - 1)]], 'rgba(242,102,139,.7)', '', 0, 0);
    p.area([[n - 1, 0], [n, 0], [n, P(n)], [n - 1, P(n)]], 'rgba(62,207,142,.65)', '', 0, 0);
    p.fn(P, 0, 16, C.d, sl ? 'D' : 'D = MR', { lx: 5, ly: sl ? 4 : -8, anchor: sl ? null : 'end' });
    if (sl) for (var q = 1; q <= 16; q++) { var m = P(q) - (q - 1) * sl; if (m >= 0) p.dot(q - 0.5, m, '', q === n ? '#ffe14d' : C.mr); }
    p.hguide(n, P(n), m2(P(n))); p.text(n - 0.5, -0.65, String(n), C.txt, 'middle', 11.5);
    if (sl) { p.text(16.6, 12.9, '● MR of each unit', C.mr, 'end', 12); }
    var r = { lines: [['Unit being sold', 'number ' + n], ['Price', m2(P(n))], ['Gained: the price of this unit', m2(P(n))], ['Lost: price cut on the other ' + (n - 1), m2((n - 1) * sl)], ['Marginal revenue', (mr < 0 ? '−' : '') + m2(Math.abs(mr))], ['Total revenue', m2(P(n) * n)]] };
    r.note = !sl ? 'This firm is a price taker: it can sell more without cutting its price, so nothing is lost on the other units and MR equals the price.'
      : n === 1 ? 'For the very first unit there are no other units to cut the price on, so MR equals the price. Slide to the right and watch MR fall below it.'
      : 'Green is what unit ' + n + ' brings in (' + m2(P(n)) + '). Pink is what the firm loses by cutting the price ' + m2(sl) + ' on the other ' + (n - 1) + ' (' + m2((n - 1) * sl) + '). MR = green − pink = ' + (mr < 0 ? '−' : '') + m2(Math.abs(mr)) + ', less than the price.' + (mr < 0 ? ' MR is negative: selling this unit makes total revenue FALL.' : '');
    return { svg: svg(p.html(), p.W, p.H, 'Marginal revenue: what one more unit gains and loses'), r: r };
  }
  /* 6.3 ten households, one fireworks show: add up the benefits, then see who actually pays */
  function riderf(v) {
    var N = 10, f = Math.round(v.f), tot = N * v.b, paid = (N - f) * v.b, top = Math.max(tot, v.C) * 1.25, p = Plot({ w: 420, h: 340, xmax: 10, ymax: top }), i;
    p.axes('Dollars', '');
    for (i = 0; i < N; i++) {
      box(p, 2.2, 1.5, i * v.b + top * 0.004, (i + 1) * v.b - top * 0.004, 'rgba(74,176,245,.6)', '', top);
      if (i < N - f) box(p, 6.4, 1.5, i * v.b + top * 0.004, (i + 1) * v.b - top * 0.004, 'rgba(62,207,142,.65)', '', top);
      else p.raw('<rect x="' + p.X(4.9) + '" y="' + p.Y((i + 1) * v.b) + '" width="' + (p.X(7.9) - p.X(4.9)) + '" height="' + (p.Y(0) - p.Y(v.b)) + '" fill="none" stroke="' + C.s + '" stroke-width="1.2" stroke-dasharray="4 4"/>');
    }
    p.line(0.3, v.C, 9.9, v.C, '#ffe14d', '', { dash: true, w: 2.4 }); p.text(9.95, v.C + top * 0.02, 'Cost ' + d0(v.C), '#ffe14d', 'end', 12);
    p.text(2.2, -top * 0.05, 'Total benefit', C.txt, 'middle', 11.5); p.text(6.4, -top * 0.05, 'Money chipped in', C.txt, 'middle', 11.5);
    var worth = tot >= v.C, happens = paid >= v.C;
    var r = { lines: [['Total benefit (10 households × ' + d0(v.b) + ')', d0(tot)], ['Cost of the show', d0(v.C)], ['Free riders', f + ' of 10'], ['Most the town can collect', d0(paid)], ['Worth having?', worth ? 'Yes' : 'No'], ['Happens if people pay by choice?', happens ? 'Yes' : 'No']] };
    r.note = !worth ? 'The total benefit is less than the cost, so this show is not worth providing, even if everyone paid.'
      : happens ? 'The show is worth it, and enough people chip in. But each household can watch without paying, so each one is tempted to stop. Add free riders and see when the show disappears.'
      : 'This is the free-rider problem. The show is worth ' + d0(tot) + ' and costs only ' + d0(v.C) + ', but people who can watch for free do not pay, so only ' + d0(paid) + ' comes in and the show does not happen. A tax of ' + d0(v.C / N) + ' per household would pay for it, and every household would still come out ahead or even.';
    return { svg: svg(p.html(), p.W, p.H, 'Total benefit of a public good compared with the money people chip in'), r: r };
  }
  function mk(o) { return o; }
  var CONF = {
    sd: mk({ f: market, v: { dS: 0, sS: 0 }, c: ['dS', 'sS'], ev: EV_MKT, ctl: C_MKT }),
    'sd-d-up': mk({ f: market, v: { dS: 2, sS: 0 }, c: ['dS', 'sS'], ev: EV_MKT, ctl: C_MKT }),
    'sd-d-down': mk({ f: market, v: { dS: -2, sS: 0 }, c: ['dS', 'sS'], ev: EV_MKT, ctl: C_MKT }),
    'sd-s-up': mk({ f: market, v: { dS: 0, sS: 2 }, c: ['dS', 'sS'], ev: EV_MKT, ctl: C_MKT }),
    'sd-s-down': mk({ f: market, v: { dS: 0, sS: -2 }, c: ['dS', 'sS'], ev: EV_MKT, ctl: C_MKT }),
    'sd-surplus-areas': mk({ f: market, o: { surplus: true }, v: { dS: 0, sS: 0 }, c: ['dS', 'sS'], ev: EV_MKT, ctl: C_MKT }),
    'sd-ceiling': mk({ f: market, v: { dS: 0, sS: 0, ceil: 3.5 }, c: ['ceil', 'dS', 'sS'], ev: [['🏠 Rent cap set low', { ceil: 3 }], ['🙂 Ceiling above equilibrium', { ceil: 7 }]].concat([EV_MKT[0], EV_MKT[3], EV_MKT[4]]), ctl: C_MKT }),
    'sd-floor': mk({ f: market, v: { dS: 0, sS: 0, floor: 6.5 }, c: ['floor', 'dS', 'sS'], ev: [['🥛 Milk price floor set high', { floor: 7 }], ['🙂 Floor below equilibrium', { floor: 3.5 }]].concat([EV_MKT[0], EV_MKT[3], EV_MKT[4]]), ctl: C_MKT }),
    'sd-tax': mk({ f: market, v: { dS: 0, sS: 0, tax: 1.5, slope: 1 }, c: ['tax', 'slope', 'dS'], ev: [['💊 Inelastic good (steep demand)', { slope: 2.6 }], ['🥤 Elastic good (flat demand)', { slope: 0.35 }], ['💲 Double the tax', { tax: 3 }]], ctl: C_MKT }),
    'sd-world': mk({ f: market, v: { dS: 0, sS: 0, world: 3, tariff: 0 }, c: ['world', 'tariff', 'dS'], ev: [['🌍 World price falls', { world: 2 }], ['🛃 Add a $1 tariff', { tariff: 1 }]], ctl: C_MKT }),
    'sd-export': mk({ f: market, v: { dS: 0, sS: 0, world: 7, tariff: 0 }, c: ['world', 'dS', 'sS'], ev: [['🌍 World price rises', { world: 8 }], ['🌍 World price falls (still above home)', { world: 6 }], ['🤖 Better technology for home sellers', { sS: 1.5 }], ['📈 Home buyers want more', { dS: 1.5 }]], ctl: C_MKT }),
    'sd-tariff': mk({ f: market, v: { dS: 0, sS: 0, world: 3, tariff: 1 }, c: ['tariff', 'world', 'dS'], ev: [['🛃 Bigger tariff', { tariff: 1.75 }], ['🚫 Remove the tariff', { tariff: 0 }]], ctl: C_MKT }),
    elasticity: mk({ f: elastic, v: { b: 1, p2: 6, kind: 'line' }, c: ['b', 'p2'], ev: [['🧂 Inelastic (steep)', { b: 3, kind: 'line' }], ['🍕 Elastic (flat)', { b: 0.35, kind: 'line' }], ['⬆️ Raise the price', { p2: 6.5 }], ['⬇️ Cut the price', { p2: 4 }]], ctl: { b: R('b', 'How steep is demand?', 0.25, 4, 0.05, function (x) { return x.toFixed(2); }), p2: R('p2', 'New price', 2, 8, 0.25, m2) } }),
    'elasticity-extremes': mk({ f: elastic, v: { b: 1, p2: 6, kind: 'vert' }, c: ['b', 'p2'], ev: [['↕️ Perfectly inelastic (vertical)', { kind: 'vert' }], ['↔️ Perfectly elastic (flat)', { kind: 'flat' }], ['📉 A regular downward line', { kind: 'line' }]], ctl: { b: R('b', 'How steep is demand?', 0.25, 4, 0.05, function (x) { return x.toFixed(2); }), p2: R('p2', 'New price', 2, 8, 0.25, m2) } }),
    ppc: mk({ f: ppc, v: { xm: 8, ym: 8, x: 5, slack: 0, shape: 'bow' }, c: ['x', 'slack', 'xm', 'ym'], ev: [['🍕 New pizza oven tech', { xm: 9.8 }], ['👷 More workers (both goods)', { xm: 9.5, ym: 9.5 }], ['🌪️ A disaster destroys factories', { xm: 6.5, ym: 6.5 }], ['📉 Recession: unemployment', { slack: 40 }], ['📏 Straight-line PPC', { shape: 'line' }], ['🌈 Bowed-out PPC', { shape: 'bow' }]], ctl: { x: R('x', 'Pizzas made (tens)', 0, 10, 0.25, q1), slack: R('slack', 'Unused resources (%)', 0, 60, 5, function (x) { return x + '%'; }), xm: R('xm', 'Most pizzas possible (tens)', 4, 10, 0.25, q1), ym: R('ym', 'Most robots possible (tens)', 4, 10, 0.25, q1) } }),
    costs: mk({ f: firm, o: { costs: true }, v: { P: 5, F: 10, m: 1 }, c: ['F', 'm'], ev: [['🏠 Rent goes up (fixed)', { F: 16 }], ['🧈 Ingredients cost more (variable)', { m: 1.2 }]], ctl: null }),
    'pc-profit': mk({ f: firm, o: { price: true }, v: { P: 6, F: 10, m: 1 }, c: ['P', 'F', 'm'], ev: null, ctl: null }),
    'pc-loss': mk({ f: firm, o: { price: true }, v: { P: 3.3, F: 10, m: 1 }, c: ['P', 'F', 'm'], ev: null, ctl: null }),
    'pc-shutdown': mk({ f: firm, o: { price: true }, v: { P: 2.2, F: 10, m: 1 }, c: ['P', 'F', 'm'], ev: null, ctl: null }),
    'pc-supply': mk({ f: firm, o: { price: true, supply: true }, v: { P: 5, F: 10, m: 1 }, c: ['P', 'F', 'm'], ev: null, ctl: null }),
    'pc-lr': mk({ f: firm, o: { price: true }, v: { P: 3.93, F: 10, m: 1 }, c: ['P', 'F', 'm'], ev: null, ctl: null }),
    monopoly: mk({ f: mono, o: { F0: 5 }, v: { A: 10, m: 1, F: 5, t: 0, reg: '', disc: false }, c: ['A', 'm', 'F', 't'], ev: 'mono', ctl: null }),
    'natural-monopoly': mk({ f: mono, o: { nat: true, F0: 12 }, v: { A: 10, c: 2, F: 12, t: 0, reg: '', disc: false }, c: ['A', 'c', 'F'], ev: 'nat', ctl: null }),
    'price-disc': mk({ f: mono, o: { F0: 5 }, v: { A: 10, m: 1, F: 5, t: 0, reg: '', disc: true }, c: ['A', 'm', 'F'], ev: 'mono', ctl: null }),
    'monop-comp-sr': mk({ f: mono, o: { mc: true, F0: 5 }, v: { A: 10, m: 1, F: 5, t: 0, reg: '', disc: false }, c: ['A', 'm', 'F'], ev: 'mc', ctl: null }),
    'monop-comp-lr': mk({ f: mono, o: { mc: true, F0: 5 }, v: { A: 0, m: 1, F: 5, t: 0, reg: '', disc: false }, c: ['A', 'm', 'F'], ev: 'mc', ctl: null }),
    'labor-shift': mk({ f: market, o: { labor: true }, v: { dS: 0, sS: 0 }, c: ['dS', 'sS'], ev: [['🧁 The product’s price rises', { dS: 2, sS: 0 }], ['🛠️ Workers get more productive', { dS: 1.5, sS: 0 }], ['📉 Demand for the product falls', { dS: -2, sS: 0 }], ['🤖 Machines that replace workers get cheaper', { dS: -1.5, sS: 0 }], ['🚐 Tools workers use get cheaper', { dS: 1.5, sS: 0 }], ['👪 More people move to town', { dS: 0, sS: 2 }], ['📜 Tougher license rules', { dS: 0, sS: -1.5 }], ['⚠️ The job gets more dangerous', { dS: 0, sS: -1.5 }], ['💼 Other jobs pay more', { dS: 0, sS: -2 }]], ctl: C_MKT }),
    'labor-pc': mk({ f: market, o: { labor: true }, v: { dS: 0, sS: 0 }, c: ['dS', 'sS'], ev: EV_LAB, ctl: C_MKT }),
    'min-wage': mk({ f: market, o: { labor: true }, v: { dS: 0, sS: 0, floor: 6.5 }, c: ['floor', 'dS', 'sS'], ev: [['💵 Raise the minimum wage', { floor: 7.5 }], ['🙂 Minimum wage below equilibrium', { floor: 4 }]].concat(EV_LAB.slice(0, 2)), ctl: C_MKT }),
    monopsony: mk({ f: mpsy, v: { mrp: 9, mw: 0 }, c: ['mw', 'mrp'], ev: [['💵 Minimum wage $4.00', { mw: 4 }], ['💵 Minimum wage $5.50', { mw: 5.5 }], ['🧁 The product’s price rises', { mrp: 10.5 }]], ctl: { mw: R('mw', 'Minimum wage (0 = none)', 0, 8, 0.25, function (x) { return x ? m2(x) : 'none'; }), mrp: R('mrp', 'Worker value (MRP)', 6, 11, 0.25, function (x) { return x === 9 ? 'start' : x > 9 ? 'higher' : 'lower'; }) } }),
    'ext-neg': mk({ f: market, v: { dS: 0, sS: 0, ext: 1.5, fix: false }, c: ['ext', 'dS'], ev: [['💸 Per-unit tax = external cost', { fix: true }], ['🚫 No tax', { fix: false }]], ctl: C_MKT }),
    'ext-pos': mk({ f: market, v: { dS: 0, sS: 0, extb: 1.5, fix: false }, c: ['extb', 'dS'], ev: [['💸 Per-unit subsidy = external benefit', { fix: true }], ['🚫 No subsidy', { fix: false }]], ctl: C_MKT }),
    lorenz: mk({ f: lorenz, v: { k: 2.2 }, c: ['k'], ev: [['🏛️ Progressive taxes + transfers', { k: 1.6 }], ['🧾 Regressive taxes', { k: 2.8 }], ['🟰 Perfect equality', { k: 1 }]], ctl: { k: R('k', 'Income inequality', 1, 4, 0.1, function (x) { return x < 1.5 ? 'low' : x > 2.8 ? 'high' : 'medium'; }) } })
  };
  CONF['ppc-line'] = Object.assign({}, CONF.ppc, { v: { xm: 8, ym: 8, x: 5, slack: 0, shape: 'line' } });
  CONF['ppc-out'] = Object.assign({}, CONF.ppc, { v: { xm: 9.8, ym: 9.8, x: 5, slack: 0, shape: 'bow' } });
  CONF['ppc-onegood'] = Object.assign({}, CONF.ppc, { v: { xm: 9.8, ym: 8, x: 5, slack: 0, shape: 'bow' } });
  CONF['tp-mp'] = mk({ f: tp, v: { L: 4, k: 1 }, c: ['L', 'k'], ev: [['🍕 Add a second oven', { k: 1.5 }], ['👥 Hire up to 8 workers', { L: 8 }]], ctl: { L: R('L', 'Workers', 0, 10, 0.25, q1), k: R('k', 'Ovens (fixed capital)', 0.5, 1.5, 0.5, function (x) { return String(Math.round(x * 2)); }) } });
  CONF.lratc = mk({ f: lrc, v: { q: 2, s: 0, mes: 3.5 }, c: ['q', 'mes', 's'], ev: [['📈 The firm grows (output +2 thousand)', function (v) { v.q = Math.min(9.5, v.q + 2); }], ['📉 The firm shrinks (output −2 thousand)', function (v) { v.q = Math.max(0.5, v.q - 2); }], ['🔬 New technology cuts costs at every size', function (v) { v.s = Math.max(-1, v.s - 0.8); }], ['🏭 Scale economies last longer (MES moves right)', function (v) { v.mes = Math.min(5.5, v.mes + 1.5); }]],
    ctl: { q: R('q', 'Output (plant size)', 0.5, 9.5, 0.25, function (x) { return q1(x) + ' thousand'; }), mes: R('mes', 'Minimum efficient scale', 1.5, 5.5, 0.25, function (x) { return q1(x) + ' thousand'; }), s: R('s', 'Technology (cost shift)', -1, 1, 0.1, function (x) { return Math.abs(x) < 0.05 ? 'start' : x < 0 ? 'better' : 'worse'; }) } });
  CONF.sunk = mk({ f: sunkf, v: { t: 60, b: 50, ex: 15, w: 20 }, c: ['t', 'b', 'ex', 'w'], ev: [['🤒 You feel sick (benefit drops to $20)', { b: 20 }], ['🎟️ The ticket had cost $100', { t: 100 }], ['💼 Your boss offers an $80 shift', { w: 80 }]],
    ctl: { t: R('t', 'Ticket you already bought', 0, 120, 5, d0), b: R('b', 'What tonight is worth to you', 0, 120, 5, d0), ex: R('ex', 'Ride and food', 0, 60, 5, d0), w: R('w', 'Pay you give up by not working', 0, 100, 5, d0) } });
  CONF.mrgap = mk({ f: mrf, v: { n: 11, sl: 0.5 }, c: ['n', 'sl'], ev: [['1️⃣ Sell only the first unit', { n: 1 }], ['📉 Sell a 15th unit', { n: 15 }], ['🌾 A price taker (flat demand)', { sl: 0 }]],
    ctl: { n: R('n', 'Which unit is being sold?', 1, 16, 1, function (x) { return 'number ' + Math.round(x); }), sl: R('sl', 'Price cut needed to sell one more', 0, 0.5, 0.1, m2) } });
  CONF.freeride = mk({ f: riderf, v: { b: 50, C: 300, f: 2 }, c: ['f', 'b', 'C'], ev: [['🙈 Six households stop paying', { f: 6 }], ['🤝 Everyone pays their share', { f: 0 }], ['🎆 A bigger show costs $600', { C: 600 }]],
    ctl: { f: R('f', 'Free riders', 0, 10, 1, function (x) { return Math.round(x) + ' of 10'; }), b: R('b', 'Benefit to each household', 10, 100, 5, d0), C: R('C', 'Cost of the show', 100, 800, 50, d0) } });
  CONF.budget = mk({ f: budgetf, v: { a: 1, pa: 2, M: 12 }, c: ['a', 'pa', 'M'], ev: [['🍕 Pizza goes on sale ($1 a slice)', { pa: 1 }], ['💵 Your budget grows to $16', { M: 16 }], ['🎯 Find the best mix', function (v) { var best = 0, bt = -1; for (var a = 0; a <= Math.min(7, Math.floor(v.M / v.pa)); a++) { var b = Math.min(16, Math.floor(v.M - a * v.pa)), tu = 0, i; for (i = 0; i < a; i++) tu += MUA[i]; for (i = 0; i < b; i++) tu += MUB[i]; if (tu > bt) { bt = tu; best = a; } } v.a = best; }]],
    ctl: { a: R('a', 'Pizza slices you buy', 0, 7, 1, function (x) { return String(Math.round(x)); }), pa: R('pa', 'Price of a slice', 1, 3, 0.5, m2), M: R('M', 'Your budget', 6, 16, 1, m2) } });
  CONF.income = mk({ f: incomef, v: { e: 0.4, dI: 10 }, c: ['dI', 'e'], ev: [['🍜 Instant ramen', { e: -0.8 }], ['🍞 Bread', { e: 0.3 }], ['🛳️ Cruise vacations', { e: 2.2 }], ['📉 A recession: incomes fall 10%', { dI: -10 }]],
    ctl: { dI: R('dI', 'Change in income', -20, 20, 5, function (x) { return (x > 0 ? '+' : '') + x + '%'; }), e: R('e', 'Income elasticity of the good', -1.5, 2.5, 0.1, function (x) { return (x > 0 ? '+' : '') + (Math.round(x * 10) / 10).toFixed(1); }) } });
  CONF.profittypes = mk({ f: profitf, v: { R: 120, ex: 70, im: 30 }, c: ['R', 'ex', 'im'], ev: [['👩‍🍳 Owner could earn $50k elsewhere', { im: 50 }], ['🟰 Make it a normal profit', function (v) { v.im = Math.max(0, v.R - v.ex); }], ['📉 A slow year: revenue $90k', { R: 90 }]],
    ctl: { R: R('R', 'Revenue', 40, 160, 5, function (x) { return '$' + x + 'k'; }), ex: R('ex', 'Explicit costs', 10, 120, 5, function (x) { return '$' + x + 'k'; }), im: R('im', 'Implicit cost (next-best job)', 0, 80, 5, function (x) { return '$' + x + 'k'; }) } });
  CONF.pes = mk({ f: pesf, v: { k: 1.6, dS: 0 }, c: ['dS', 'k'], ev: [['📈 Demand rises', function (v) { v.dS = Math.min(3, v.dS + 2); }], ['📉 Demand falls', function (v) { v.dS = Math.max(-3, v.dS - 2); }], ['⏱️ Sellers have only tonight (steep supply)', { k: 2.6 }], ['📅 Sellers have a year to adjust (flat supply)', { k: 0.3 }]],
    ctl: { dS: R('dS', 'Demand (shift)', -3, 3, 0.5, sh), k: R('k', 'How steep is supply?', 0.2, 3, 0.1, function (x) { return x < 0.8 ? 'flat (elastic)' : x > 1.4 ? 'steep (inelastic)' : 'medium'; }) } });
  var C_FIRM = { P: R('P', 'Market price', 1, 9, 0.05, m2), F: R('F', 'Fixed cost (rent)', 0, 20, 1, function (x) { return '$' + x; }), m: R('m', 'Variable costs (ingredients, wages)', 0.8, 1.3, 0.05, function (x) { return Math.round(x * 100) + '% of start'; }) };
  var EV_FIRM = [['📈 Market demand rises (price up)', { P: 6.5 }], ['📉 Market demand falls (price down)', { P: 3 }], ['🏠 Rent goes up (fixed cost)', { F: 16 }], ['🧈 Ingredients cost more', { m: 1.15 }], ['⏩ Jump to the long run', 'lr']];
  ['costs', 'pc-profit', 'pc-loss', 'pc-shutdown', 'pc-supply', 'pc-lr'].forEach(function (id) { CONF[id].ctl = C_FIRM; if (!CONF[id].ev) CONF[id].ev = EV_FIRM; });
  var C_MONO = { A: R('A', 'Demand (how much buyers want it)', 7, 12, 0.1, function (x) { return x === 10 ? 'start' : x > 10 ? 'stronger' : 'weaker'; }), m: R('m', 'Variable costs', 0.8, 1.3, 0.05, function (x) { return Math.round(x * 100) + '% of start'; }), F: R('F', 'Fixed cost', 0, 24, 1, function (x) { return '$' + x; }), t: R('t', 'Per-unit tax', 0, 2, 0.25, m2), c: R('c', 'Marginal cost', 1, 4, 0.25, m2) };
  var EV_MONO = [['⚖️ Regulate: P = MC', { reg: 'mc', disc: false }], ['⚖️ Regulate: P = ATC', { reg: 'atc', disc: false }], ['🎟️ Perfect price discrimination', { disc: true, reg: '' }], ['👑 Back to a plain monopoly', { reg: '', disc: false }], ['🧾 Lump-sum tax (fixed cost up)', { F: 12 }], ['💲 Per-unit tax', { t: 1 }]];
  var EV_NAT = [['⚖️ Regulate: P = MC', { reg: 'mc' }], ['⚖️ Regulate: P = ATC', { reg: 'atc' }], ['👑 Unregulated', { reg: '' }]];
  var EV_MC = [['⏩ Long run: new firms enter', 'lrmc'], ['📈 Their product gets popular', { A: 11 }]];
  ['monopoly', 'natural-monopoly', 'price-disc', 'monop-comp-sr', 'monop-comp-lr'].forEach(function (id) { var c = CONF[id]; c.ctl = C_MONO; c.ev = c.ev === 'nat' ? EV_NAT : c.ev === 'mc' ? EV_MC : EV_MONO; });
  function lrA(v, o) { var lo = 5, hi = 12; for (var i = 0; i < 40; i++) { var mid = (lo + hi) / 2, k = monoCalc(Object.assign({}, v, { A: mid, reg: '', disc: false }), o); if (k.prof > 0) hi = mid; else lo = mid; } return Math.round(hi * 100) / 100; }

  /* ================= the panel ================= */
  MI.tryit = {
    has: function (id) { return !!CONF[id]; },
    canPredict: function (id) { return !!(CONF[id] && CONF[id].ev) && id !== 'elasticity-extremes'; },
    mount: function (el, id, mode) {
      mode = mode || {};
      var cf = CONF[id], o = cf.o || {}, v0 = JSON.parse(JSON.stringify(cf.v)), v = JSON.parse(JSON.stringify(v0));
      if (id === 'monop-comp-lr') { v0.A = v.A = lrA(v, o); }
      var ctl = cf.ctl;
      el.innerHTML = '<div class="card try"><h3>🎛️ Try it: change the facts</h3><p class="small">Tap a what-if, or drag a slider. The graph and the numbers redraw from the real math.</p>' +
        (cf.ev ? '<div class="chips tev">' + cf.ev.map(function (e, i) { return '<button class="chipbtn" data-e="' + i + '">' + esc(e[0]) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="tgrid"><div class="tg"></div><div><div class="tctl">' + cf.c.map(function (k) { var c = ctl[k]; return '<label class="tsl"><span>' + esc(c.label) + (/\?$/.test(c.label) ? ' ' : ': ') + '<b data-o="' + k + '"></b></span><input type="range" data-k="' + k + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '"></label>'; }).join('') + '</div>' +
        '<div class="tread"></div></div></div><div class="actions"><button class="btn" data-reset="1">↺ Start over</button>' + (cf.ev && id !== 'elasticity-extremes' ? '<button class="btn primary" data-pred="1">🎯 Predict first</button>' : '') + '</div><div class="tpred"></div></div>';
      var g = el.querySelector('.tg'), rd = el.querySelector('.tread');
      function sync() { cf.c.forEach(function (k) { var i = el.querySelector('input[data-k="' + k + '"]'); i.value = v[k] || 0; el.querySelector('[data-o="' + k + '"]').textContent = ctl[k].fmt(+(v[k] || 0)); }); }
      function draw() {
        var out = cf.f(v, o);
        g.innerHTML = out.svg;
        rd.innerHTML = '<table class="sheet tnum">' + out.r.lines.map(function (l) { return '<tr><th>' + esc(l[0]) + '</th><td>' + esc(l[1]) + '</td></tr>'; }).join('') + '</table><div class="msg info tnote">' + esc(out.r.note) + ' ' + MI.ui.sayBtn(out.r.note) + '</div>';
        cf._last = out;
      }
      el.querySelectorAll('input[data-k]').forEach(function (i) { i.addEventListener('input', function () { v[i.dataset.k] = +i.value; el.querySelector('[data-o="' + i.dataset.k + '"]').textContent = ctl[i.dataset.k].fmt(+i.value); draw(); }); });
      function apply(vv, e) {
        if (e === 'lr') { var x = firm(Object.assign({}, vv, { P: 5 }), { price: true }); vv.P = Math.round(x.minATC * 100) / 100; }
        else if (e === 'lrmc') vv.A = lrA(vv, o);
        else if (typeof e === 'function') e(vv);
        else setEv(vv, e);
        return vv;
      }
      var pd = el.querySelector('.tpred');
      el.querySelectorAll('[data-e]').forEach(function (b) {
        b.onclick = function () { pd.innerHTML = ''; apply(v, cf.ev[+b.dataset.e][1]); sync(); draw(); };
      });
      el.querySelector('[data-reset]').onclick = function () { pd.innerHTML = ''; v = JSON.parse(JSON.stringify(v0)); sync(); draw(); };
      /* Predict first: pick a what-if, the student calls each number up / down / same, then the graph moves */
      function num(t) { t = String(t); if (t.indexOf('→') >= 0) t = t.split('→').pop(); var m = t.match(/(−|-)?\$?([\d,]+(\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2].replace(/,/g, '')) : null; }
      var lastPick = -1;
      function predict() {
        var before = cf.f(v, o).r.lines, tries = cf.ev.map(function (e, i) { return i; }).sort(function () { return Math.random() - 0.5; }), pick = null;
        for (var t = 0; t < tries.length && !pick; t++) {
          var i = tries[t]; if (i === lastPick && tries.length > 1) continue;
          var v2 = apply(JSON.parse(JSON.stringify(v)), cf.ev[i][1]), after = cf.f(v2, o).r.lines, qs = [];
          before.forEach(function (l, j) {
            var a = num(l[1]), z = after[j] && after[j][0] === l[0] ? num(after[j][1]) : null;
            if (a === null || z === null || /point|optimal quantity|chosen|^Making|^Market price|^Fixed cost|^External|^Price$/i.test(l[0])) return;
            qs.push({ k: l[0], a: l[1], z: after[j][1], d: Math.abs(z - a) < 0.005 * Math.max(1, Math.abs(a)) ? 'same' : z > a ? 'up' : 'down' });
          });
          var ch = qs.filter(function (q) { return q.d !== 'same'; }), st = qs.filter(function (q) { return q.d === 'same'; });
          if (ch.length) { var list = ch.sort(function () { return Math.random() - 0.5; }).slice(0, 3).sort(function (x, y) { return qs.indexOf(x) - qs.indexOf(y); }); if (st.length && list.length < 3) list.push(st[0]); pick = { i: i, v2: v2, qs: list }; }
        }
        if (!pick && lastPick >= 0) { lastPick = -1; return predict(); }
        if (!pick) { pd.innerHTML = '<div class="msg info">Tap Start over first, then try again.</div>'; return; }
        lastPick = pick.i;
        var W = { up: '⬆️ Goes up', down: '⬇️ Goes down', same: '➡️ Stays the same' };
        pd.innerHTML = '<div class="card shq"><h3>🎯 What if: ' + esc(cf.ev[pick.i][0].replace(/^\S+\s/, '')) + '</h3><p class="small">Before the graph moves, predict each number.</p>' +
          pick.qs.map(function (q, j) { return '<div class="pq" data-j="' + j + '"><b>' + esc(q.k) + '</b> <span class="small">(now ' + esc(q.a) + ')</span><div class="chips">' + ['up', 'down', 'same'].map(function (d) { return '<button class="chipbtn" data-d="' + d + '">' + W[d] + '</button>'; }).join('') + '</div></div>'; }).join('') +
          '<div class="actions"><button class="btn primary" data-chk="1" disabled>Check and show me</button></div><div class="pres"></div></div>';
        var ans = {};
        pd.querySelectorAll('.pq').forEach(function (row) {
          row.querySelectorAll('[data-d]').forEach(function (b) {
            b.onclick = function () { if (pd.dataset.done) return; row.querySelectorAll('[data-d]').forEach(function (x) { x.classList.toggle('on', x === b); }); ans[row.dataset.j] = b.dataset.d; pd.querySelector('[data-chk]').disabled = Object.keys(ans).length < pick.qs.length; };
          });
        });
        pd.dataset.done = '';
        pd.querySelector('[data-chk]').onclick = function () {
          pd.dataset.done = '1'; this.style.display = 'none'; var right = 0;
          pick.qs.forEach(function (q, j) {
            var row = pd.querySelector('.pq[data-j="' + j + '"]'), ok = ans[j] === q.d; if (ok) right++; if (MI.predictTally) MI.predictTally(id, ok);
            row.querySelectorAll('[data-d]').forEach(function (x) { if (x.dataset.d === q.d) x.classList.add('right'); else if (x.dataset.d === ans[j]) x.classList.add('wrong'); });
            row.insertAdjacentHTML('beforeend', '<div class="small">' + (ok ? '✅ ' : '❌ ') + esc(q.k) + ': ' + esc(q.a) + ' → ' + esc(q.z) + '</div>');
          });
          v = pick.v2; sync(); draw();
          pd.querySelector('.pres').innerHTML = '<div class="msg ' + (right === pick.qs.length ? 'good' : 'info') + '">' + right + ' of ' + pick.qs.length + ' right. The graph above now shows this what-if; read why in the blue box.</div><div class="actions"><button class="btn' + (mode.next ? '' : ' primary') + '" data-again="1">🎯 Another one on this graph</button>' + (mode.next ? '<a class="btn primary" href="' + mode.next + '">🎲 Next graph</a>' : '') + '</div>';
          pd.querySelector('[data-again]').onclick = predict;
          var sv = MI.tryit.score = MI.tryit.score || { r: 0, n: 0 }; sv.r += right; sv.n += pick.qs.length;
        };
        pd.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      var pb = el.querySelector('[data-pred]'); if (pb) pb.onclick = predict;
      if (mode.predict && pb) { predict(); el.scrollIntoView({ block: 'start' }); }
      sync(); draw();
    }
  };

  /* ================= graph-prediction quiz questions (drill "Graph predictions", Daily 10, practice final) =================
     Only numbers whose direction theory settles for sure are asked (SAFE); double shifts and the elasticity graphs are left out. */
  var SAFE = /^(Equilibrium (price|quantity|wage|workers)|Quantity traded now|Buyers pay|Sellers keep|Shortage|Surplus \(extra unsold\)|Unemployment|Imports|Made at home|Price at home|Deadweight loss|Best output \(MR = MC\)|Profit|Total revenue|Quantity|Price|Consumer surplus|Workers hired|Wage paid|Most (pizzas|robots) possible|Gini coefficient|Poorest 20% get|Richest 20% get|Total product|Marginal product|Market makes|Long-run average cost|Exports)$/;
  var NOQ = { elasticity: 1, 'elasticity-extremes': 1, pes: 1 };
  function nm(t) { t = String(t); if (t.indexOf('→') >= 0) t = t.split('→').pop(); var m = t.match(/(−|-)?\$?([\d,]+(\.\d+)?)/); return m ? (m[1] ? -1 : 1) * parseFloat(m[2].replace(/,/g, '')) : null; }
  function applyEv(cf, o, vv, e) {
    if (e === 'lr') { var x = firm(Object.assign({}, vv, { P: 5 }), { price: true }); vv.P = Math.round(x.minATC * 100) / 100; }
    else if (e === 'lrmc') vv.A = lrA(vv, o);
    else if (typeof e === 'function') e(vv);
    else setEv(vv, e);
    return vv;
  }
  function makeQ(id) {
    var cf = CONF[id], o = cf.o || {}; if (!cf || !cf.ev || NOQ[id]) return null;
    var v0 = JSON.parse(JSON.stringify(cf.v)); if (id === 'monop-comp-lr') v0.A = lrA(v0, o);
    var evs = cf.ev.filter(function (e) { return !(e[1] && e[1].dS && e[1].sS); });
    var e = evs[Math.floor(Math.random() * evs.length)]; if (!e) return null;
    var b4 = cf.f(v0, o), v1 = applyEv(cf, o, JSON.parse(JSON.stringify(v0)), e[1]), af = cf.f(v1, o), qs = [];
    b4.r.lines.forEach(function (l, j) {
      var l2 = af.r.lines.filter(function (x) { return x[0] === l[0]; })[0]; if (!l2 || !SAFE.test(l[0])) return;
      if (l[0] === 'Consumer surplus' && cf.f !== mono) return;          // CS after a demand shift depends on the curves
      if (l[0] === 'Deadweight loss' && o.mc) return;                     // DWL as firms enter: not settled by theory
      var a = nm(l[1]), z = nm(l2[1]); if (a === null || z === null) return;
      qs.push({ k: l[0], a: l[1], z: l2[1], d: Math.abs(z - a) < 0.005 * Math.max(1, Math.abs(a)) ? 'same' : z > a ? 'up' : 'down' });
    });
    if (!qs.length) return null;
    var ch = qs.filter(function (q) { return q.d !== 'same'; }), st = qs.filter(function (q) { return q.d === 'same'; });
    var q = (st.length && (Math.random() < 0.25 || !ch.length)) ? st[Math.floor(Math.random() * st.length)] : ch[Math.floor(Math.random() * ch.length)];
    if (!q) return null;
    var what = e[0].replace(/^\S+\s/, ''), note = af.r.note.replace(/\s*(Try|Slide|Push|Tap) [^.]*\./g, '').replace(/\s*\(gray dashed lines\)/, ''), lab = q.k.charAt(0).toLowerCase() + q.k.slice(1);
    var moved = q.d === 'same' ? q.k + ' stays at ' + q.a + '.' : q.k + ' goes from ' + q.a + ' to ' + q.z + '.';
    var W = { up: 'It increases', down: 'It decreases', same: 'It stays the same' };
    var chs = ['up', 'down', 'same'].map(function (d) { return { t: W[d], ok: d === q.d, why: d === q.d ? moved + ' ' + note : 'Not this time: ' + moved }; });
    chs.push({ t: 'It can’t be determined from these facts', ok: false, why: 'Here only one thing changed, so the direction IS determined: ' + moved + ' (“Can’t be determined” is the answer only when two curves shift at once and their effects on a number pull opposite ways.)' });
    return { u: MI.graphUnit[id], gid: id, render: predRender, b4: b4.svg, af: af.svg, q: '<b>' + esc(MI.graphNames[id] || id) + '.</b> Start from the graph below. What if: <b>' + esc(what) + '</b>? What happens to <b>' + esc(lab) + '</b> (now ' + esc(q.a) + ')?', ch: chs };
  }
  function predRender(el, it, done, opts) {
    el.innerHTML = '<div class="gwrap small-g">' + it.b4 + '</div><div class="pqm"></div>';
    MI.ui.mcFull(el.querySelector('.pqm'), it, function (ok, c) {
      if (!(opts && opts.test)) el.querySelector('.fb').insertAdjacentHTML('beforeend', '<div class="small" style="margin-top:10px">📊 After the change:</div><div class="gwrap small-g">' + it.af + '</div><a class="small glink" href="#graph/' + it.gid + '">🎛️ Play with this graph</a>');
      if (MI.predictTally) MI.predictTally(it.gid, ok);
      done(ok, c);
    }, opts);
  }
  MI.tryit.drill = {
    name: 'Graph predictions', icon: '🎯', blurb: 'A what-if hits a graph: does the number go up, down, or stay the same?',
    make: function (u, n) {
      var ids = Object.keys(CONF).filter(function (g) { return CONF[g].ev && !NOQ[g] && (!u || MI.graphUnit[g] === u); }), out = [], tries = 0, seen = {};
      while (out.length < n && tries < 200 && ids.length) {
        tries++; var it = makeQ(ids[Math.floor(Math.random() * ids.length)]); if (!it) continue;
        var k = it.q; if (seen[k] && tries < 150) continue; seen[k] = 1; out.push(it);
      }
      return out;
    },
    count: function (u) { return Object.keys(CONF).filter(function (g) { return CONF[g].ev && !NOQ[g] && (!u || MI.graphUnit[g] === u); }).length * 4; }
  };

  /* ================= Set the price: drag the price line on a competitive firm's cost curves ================= */
  var PZ = { profit: 'an economic profit', zero: 'zero economic profit (a normal profit)', loss: 'a loss, but it keeps producing', shut: 'shut down' };
  var SP = [
    ['profit', 'Show a perfectly competitive firm earning an economic profit in the short run.'],
    ['loss', 'Show a firm taking a loss in the short run that should still keep producing.'],
    ['shut', 'Show a firm that should shut down in the short run.'],
    ['zero', 'Show a perfectly competitive firm in long-run equilibrium.'],
    ['zero', 'Show a firm earning a normal profit: zero economic profit.'],
    ['loss', 'A bakery’s sales cover its flour and wages, but not all of its rent. Show where the market price could be.'],
    ['shut', 'At the market price, a car wash can’t even pay for its workers and soap. Show where the price could be.'],
    ['profit', 'New firms are about to rush into this market. Show a price that would attract them.'],
    ['loss', 'Some firms will leave this market in the long run, but this firm stays open for now. Show the price.'],
    ['zero', 'Firms have no reason to enter or leave this market. Show the price.'],
    ['shut', 'This firm’s best choice is to make nothing and lose only its fixed cost. Show the price.'],
    ['profit', 'At the best output, total revenue is greater than total cost. Show the price.'],
    ['loss', 'Price is above average variable cost but below average total cost. Show it.'],
    ['shut', 'Price is below the lowest point of average variable cost. Show it.']
  ];
  function zoneOf(P, k) { var lo = k.minAVC, z = k.minATC; return Math.abs(P - z) <= 0.15 ? 'zero' : P > z ? 'profit' : P >= lo + 0.08 ? 'loss' : P < lo - 0.04 ? 'shut' : 'edge'; }
  function priceRender(el, it, done, opts) {
    var test = opts && opts.test, k = firm({ P: 5, F: 10, m: 1 }, { price: true }), K = { minATC: k.minATC, minAVC: 2.4 };
    var starts = [7.2, 4.6, 3.1, 1.6].filter(function (x) { return zoneOf(x, K) !== it.z; }), P = starts[Math.floor(Math.random() * starts.length)], locked = false, Pl;
    el.innerHTML = '<div class="qtxt">' + esc(it.ev) + ' ' + MI.ui.sayBtn(it.ev) + '</div><p class="lead">Drag the white price line (P = MR = D) up or down, or use the buttons.</p><div class="gwrap mvg" style="touch-action:pan-x;cursor:grab"></div>' +
      '<div class="mvbtn"><span><b>Price</b> <button class="chipbtn" data-p="0.5">▲ Up</button><button class="chipbtn" data-p="-0.5">▼ Down</button><button class="chipbtn" data-p="0.05">▲ a little</button><button class="chipbtn" data-p="-0.05">▼ a little</button></span><span class="small" id="pnow"></span></div>' +
      '<div class="actions"><button class="btn primary" id="spchk">Check my graph</button></div><div class="fb"></div>';
    var box = el.querySelector('.mvg');
    function draw() {
      var p = Plot({ w: 420, h: 340 }); Pl = p;
      var MC = function (q) { return 6 - 2.4 * q + 0.3 * q * q; }, AVC = function (q) { return 6 - 1.2 * q + 0.1 * q * q; }, ATC = function (q) { return AVC(q) + 10 / q; };
      p.axes('Price, cost', 'Output (q)'); p.fn(MC, 1, 10, C.mc, 'MC'); p.fn(ATC, 1.2, 10, C.atc, 'ATC', { labAt: 60 }); p.fn(AVC, 0.5, 10, C.avc, 'AVC', { labAt: 60, ly: 14 });
      p.line(0, P, 9.8, P, '#ffffff', 'P = MR = D', { lx: -96, ly: -6, w: 4 });
      box.innerHTML = svg(p.html(), p.W, p.H, 'Perfectly competitive firm');
      el.querySelector('#pnow').textContent = 'Price now: ' + m2(P);
    }
    function setP(x) { if (locked) return; P = Math.max(0.6, Math.min(9.4, Math.round(x * 100) / 100)); draw(); }
    el.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { setP(P + +b.dataset.p); }; });
    var drag = null;
    function py(e) { var r = box.querySelector('svg').getBoundingClientRect(), sy = (e.clientY - r.top) * Pl.H / r.height, y0 = Pl.Y(0), y1 = Pl.Y(10); return (sy - y0) * 10 / (y1 - y0); }
    box.addEventListener('pointerdown', function (e) { if (locked) return; var y = py(e); if (Math.abs(y - P) > 0.9) return; drag = { y: y, P: P }; box.setPointerCapture(e.pointerId); box.style.cursor = 'grabbing'; e.preventDefault(); });
    box.addEventListener('pointermove', function (e) { if (drag) setP(drag.P + py(e) - drag.y); });
    function up() { drag = null; box.style.cursor = 'grab'; }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    draw();
    el.querySelector('#spchk').onclick = function () {
      locked = true; this.remove(); el.querySelectorAll('[data-p]').forEach(function (b) { b.disabled = true; });
      var zz = zoneOf(P, K), ok = zz === it.z, c = { t: 'Price ' + m2(P) + (zz === 'edge' ? ' (right at the shutdown point)' : ': ' + PZ[zz]), ok: ok, why: '' };
      if (test) { done(ok, c); return; }
      var rule = { profit: 'For a profit, the price must be ABOVE the lowest point of ATC (' + m2(K.minATC) + ').', zero: 'For zero economic profit, the price must equal the lowest point of ATC (' + m2(K.minATC) + '): P = MR = MC = min ATC.', loss: 'For a loss while still producing, the price must be BETWEEN the lowest point of AVC (' + m2(K.minAVC) + ') and the lowest point of ATC (' + m2(K.minATC) + '). The firm covers its variable costs and part of its fixed cost.', shut: 'To shut down, the price must be BELOW the lowest point of AVC (' + m2(K.minAVC) + '): the firm can’t cover even its variable costs, so making nothing loses less.' }[it.z];
      var out = firm({ P: P, F: 10, m: 1 }, { price: true });
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Right!</b> ' : '❌ <b>Not quite.</b> At ' + m2(P) + ', this firm ' + (zz === 'edge' ? 'is right at the shutdown point, which is too close to call' : zz === 'shut' ? 'should shut down' : 'has ' + PZ[zz]) + '. ') + rule + ' ' + MI.ui.sayBtn(rule) + '</div><div class="small" style="margin-top:10px">📊 Your price, with the profit or loss box:</div><div class="gwrap small-g">' + out.svg + '</div><div class="small">' + esc(out.r.note.replace(/\s*Try [^.]*\./g, '')) + '</div><a class="small glink" href="#graph/pc-loss">🎛️ Play with this graph</a>';
      done(ok, c);
    };
  }
  MI.tryit.priceDrill = {
    name: 'Set the price', icon: '🎚️', blurb: 'Drag the price line on a firm’s cost curves to show profit, loss, shut down, or the long run.',
    make: function (u, n) {
      if (u && u !== 3) return [];
      var list = SP.slice().sort(function () { return Math.random() - 0.5; }), out = [];
      for (var i = 0; i < n; i++) { var x = list[i % list.length]; out.push({ u: 3, render: priceRender, z: x[0], ev: x[1], q: esc(x[1]), ch: [{ t: { profit: 'A price above min ATC', zero: 'A price equal to min ATC', loss: 'A price between min AVC and min ATC', shut: 'A price below min AVC' }[x[0]], ok: true, why: '' }] }); }
      return out;
    },
    count: function (u) { return !u || u === 3 ? SP.length : 0; }
  };

  /* ================= Find the point: drag Q and P on a monopoly graph (profit max, socially optimal, fair return) ================= */
  var FG = {
    max: ['the profit-maximizing quantity and price', 'MR = MC gives the quantity. Then go UP to the demand curve for the price.'],
    so: ['the socially optimal (allocatively efficient) quantity and price', 'Socially optimal is where demand meets MC: P = MC.'],
    fair: ['the fair-return quantity and price', 'Fair return is where demand meets ATC: P = ATC, so economic profit is zero.']
  };
  var FP = [
    ['max', 0, 'A town’s only internet provider wants to earn as much profit as it can. Show its quantity and price.'],
    ['max', 0, 'A drug company holds the only patent on a new allergy medicine. Show the profit-maximizing quantity and price.'],
    ['max', 1, 'An unregulated water utility (a natural monopoly) maximizes profit. Show its quantity and price.'],
    ['so', 0, 'The government wants this monopoly to make the allocatively efficient amount. Show that quantity and price.'],
    ['so', 1, 'Regulators force the power company to charge P = MC. Show the quantity and price.'],
    ['fair', 1, 'Regulators set a fair-return price so the water utility breaks even. Show the quantity and price.'],
    ['fair', 1, 'The city wants the bus company to earn zero economic profit without a subsidy. Show the quantity and price.'],
    ['max', 0, 'A one-of-a-kind theme park picks the output where its profit is greatest. Show its quantity and price.'],
    ['so', 0, 'Show where a monopoly would have to produce for there to be NO deadweight loss.'],
    ['so', 1, 'Show the socially optimal point for this natural monopoly.']
  ];
  /* each kind of graph: its curves, the correct point, the rule, and the mistakes worth naming */
  function ptSpec(it) {
    if (it.k === 'mono') {
      var nat = it.nat, o = nat ? { nat: true } : {}, v = nat ? { A: it.A, c: 2, F: 12, t: 0, reg: '', disc: false } : { A: it.A, m: 1, F: 5, t: 0, reg: '', disc: false };
      var k = monoCalc(Object.assign({}, v, { reg: it.g === 'so' ? 'mc' : it.g === 'fair' ? 'atc' : '' }), o);
      return { yl: 'Price, cost', xl: 'Quantity', ql: 'Q', pl: 'P', unit: ' thousand', title: nat ? 'Natural monopoly' : 'Monopoly', link: nat ? 'natural-monopoly' : 'monopoly', Q: k.Q, P: k.P, rule: FG[it.g][1],
        curves: function (p) { p.fn(k.D, 0, 10, C.d, 'D', { labAt: 50, lx: 4, ly: -6 }); p.fn(k.MR, 0, 10, C.mr, 'MR', { labAt: 40, lx: 4, ly: 12 }); p.fn(k.MC, nat ? 0 : 0.8, 10, C.mc, 'MC'); p.fn(k.ATC, nat ? 0.9 : 1.1, 10, C.atc, 'ATC', { labAt: 59 }); },
        mark: function (p) { if (it.g === 'max') p.dot(k.Q, k.MR(k.Q), 'MR = MC', '#ffe14d', 6, 14); },
        oops: function (Q, P, okQ, okP) {
          if (okQ && !okP && it.g === 'max' && Math.abs(P - k.MR(k.Q)) <= 0.35) return '⚠️ The classic mistake: you put the price where MR = MC. That point only gives the QUANTITY. The monopoly charges the most buyers will pay for that quantity, so go straight UP to the demand curve.';
          if (!okQ && it.g === 'max' && Math.abs(Q - k.Qso) <= 0.3) return '⚠️ You found where demand meets MC. That is the socially optimal amount, not what a profit-maximizing monopoly makes. It uses MR = MC, which is a smaller quantity.';
          if (!okQ && it.g !== 'max' && Math.abs(Q - k.Qm) <= 0.3) return '⚠️ You found the monopoly’s own choice (MR = MC). This question asks for the regulated point, which uses the demand curve.';
          return '';
        } };
    }
    if (it.k === 'mpsy') {
      var a = it.A, S = function (L) { return 1 + 0.8 * L; }, MRC = function (L) { return 1 + 1.6 * L; }, MRP = function (L) { return a - 0.8 * L; };
      var Lm = (a - 1) / 2.4, Lc = (a - 1) / 1.6, L = it.g === 'hire' ? Lm : Lc;
      return { yl: 'Wage', xl: 'Workers', ql: 'L', pl: 'W', unit: ' thousand workers', title: 'Monopsony', link: 'monopsony', Q: L, P: S(L),
        rule: it.g === 'hire' ? 'A monopsony hires where MRP = MRC. Then it pays the lowest wage those workers will accept: go DOWN to the supply curve.' : 'A competitive labor market settles where labor demand (MRP) meets labor supply.',
        curves: function (p) { p.fn(S, 0, 10, C.s, 'S = AFC'); p.fn(MRC, 0, 10, C.mr, 'MRC'); p.fn(MRP, 0, 10, C.d, 'MRP = D', { labAt: 55, lx: -10, ly: -10 }); },
        mark: function (p) { if (it.g === 'hire') p.dot(Lm, MRC(Lm), 'MRP = MRC', '#ffe14d', 6, -6); },
        oops: function (Q, P, okQ, okP) {
          if (okQ && !okP && it.g === 'hire' && Math.abs(P - MRC(Lm)) <= 0.35) return '⚠️ The classic mistake: you put the wage where MRP = MRC. That point only gives the NUMBER OF WORKERS. The monopsony pays only what the supply curve says those workers need, so go straight DOWN to the supply curve.';
          if (!okQ && it.g === 'hire' && Math.abs(Q - Lc) <= 0.3) return '⚠️ You found where MRP meets supply. That is the competitive outcome. A monopsony hires FEWER workers, where MRP = MRC.';
          if (!okQ && it.g === 'comp' && Math.abs(Q - Lm) <= 0.3) return '⚠️ You found the monopsony’s choice (MRP = MRC). A competitive market hires where MRP meets supply.';
          return '';
        } };
    }
    // externalities
    var e = it.A, D = function (q) { return 10 - q; }, Sx = function (q) { return 2 + 0.6 * q; }, neg = it.k === 'neg';
    var MSC = function (q) { return Sx(q) + e; }, MSB = function (q) { return D(q) + e; };
    var Qm = 8 / 1.6, Qo = neg ? (8 - e) / 1.6 : (8 + e) / 1.6, mkt = it.g === 'mkt', Qt = mkt ? Qm : Qo, Pt = mkt ? D(Qm) : neg ? D(Qo) : Sx(Qo);
    return { yl: 'Price, cost, benefit', xl: 'Quantity', ql: 'Q', pl: 'P', unit: ' thousand', title: neg ? 'Negative externality' : 'Positive externality', link: neg ? 'ext-neg' : 'ext-pos', Q: Qt, P: Pt,
      rule: mkt ? 'The market ignores the ' + (neg ? 'outside cost' : 'outside benefit') + ': it settles where private demand (MPB) meets private supply (MPC).' : neg ? 'The socially optimal amount is where MSB (here, demand) meets MSC, which includes the harm to others.' : 'The socially optimal amount is where MSB, which includes the benefit to others, meets MSC (here, supply).',
      curves: function (p) {
        if (neg) { p.fn(D, 0, 10, C.d, 'D = MPB = MSB', { labAt: 8, lx: 6, ly: -6 }); p.fn(Sx, 0, 10, C.s, 'S = MPC', { labAt: 42, lx: 10, ly: 22 }); p.fn(MSC, 0, 10, C.soc, 'MSC'); }
        else { p.fn(D, 0, 10, C.d, 'D = MPB', { labAt: 30, lx: -72, ly: 18 }); p.fn(MSB, 0, 10, C.atc, 'MSB', { labAt: 8, lx: 6, ly: -6 }); p.fn(Sx, 0, 10, C.s, 'S = MPC = MSC', { labAt: 40, lx: 10, ly: 22 }); }
      },
      mark: function () {},
      oops: function (Q, P, okQ) {
        var other = mkt ? Qo : Qm;
        if (!okQ && Math.abs(Q - other) <= 0.3) return mkt ? '⚠️ You found the socially optimal amount. The question asks what the MARKET does on its own, ignoring the ' + (neg ? 'harm' : 'benefit') + ' to others.' : '⚠️ You found the market amount. The socially optimal amount counts the ' + (neg ? 'harm' : 'benefit') + ' to others, so it is ' + (neg ? 'SMALLER' : 'LARGER') + '.';
        return '';
      } };
  }
  function pointRender(el, it, done, opts) {
    var test = opts && opts.test, sp = ptSpec(it), locked = false, Pl, u2 = sp.ql === 'L';
    var Q = Math.abs(sp.Q - 1.2) > Math.abs(sp.Q - 8.8) ? 1.2 : 8.8, P = Math.abs(sp.P - 0.8) > Math.abs(sp.P - 9.2) ? 0.8 : 9.2;   // start far from the answer
    el.innerHTML = '<div class="qtxt">' + esc(it.ev) + ' ' + MI.ui.sayBtn(it.ev) + '</div><p class="lead">Drag the <b>dashed ' + sp.ql + ' line</b> sideways and the <b>white ' + sp.pl + ' line</b> up or down (or use the buttons) so they cross at the right point.</p><div class="gwrap mvg" style="touch-action:none;cursor:grab"></div>' +
      '<div class="mvbtn"><span><b>' + sp.ql + '</b> <button class="chipbtn" data-q="-0.5">◀</button><button class="chipbtn" data-q="-0.1">◀ a little</button><button class="chipbtn" data-q="0.1">a little ▶</button><button class="chipbtn" data-q="0.5">▶</button></span><span><b>' + sp.pl + '</b> <button class="chipbtn" data-y="0.5">▲</button><button class="chipbtn" data-y="0.1">▲ a little</button><button class="chipbtn" data-y="-0.1">▼ a little</button><button class="chipbtn" data-y="-0.5">▼</button></span><span class="small" id="pnow"></span></div>' +
      '<div class="actions"><button class="btn primary" id="fpchk">Check my point</button></div><div class="fb"></div>';
    var box = el.querySelector('.mvg');
    function draw() {
      var p = Plot({ w: 420, h: 340 }); Pl = p; p.axes(sp.yl, sp.xl); sp.curves(p);
      p.line(Q, 0.05, Q, 9.8, '#ffffff', sp.ql, { dash: true, w: 3, labAt: 1, lx: 4, ly: 12 }); p.line(0, P, 9.8, P, '#ffffff', sp.pl, { w: 3, lx: -16, ly: -6 }); p.dot(Q, P, '', '#ffe14d');
      box.innerHTML = svg(p.html(), p.W, p.H, sp.title); el.querySelector('#pnow').textContent = sp.ql + ' = ' + q1(Q) + sp.unit + ', ' + sp.pl + ' = ' + m2(P);
    }
    function set(q, pr) { if (locked) return; Q = Math.max(0.2, Math.min(9.8, Math.round(q * 100) / 100)); P = Math.max(0.2, Math.min(9.8, Math.round(pr * 100) / 100)); draw(); }
    el.querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { set(Q + +b.dataset.q, P); }; });
    el.querySelectorAll('[data-y]').forEach(function (b) { b.onclick = function () { set(Q, P + +b.dataset.y); }; });
    var drag = null;
    function pt(e) { var r = box.querySelector('svg').getBoundingClientRect(), sx = (e.clientX - r.left) * Pl.W / r.width, sy = (e.clientY - r.top) * Pl.H / r.height; return { q: (sx - Pl.X(0)) * 10 / (Pl.X(10) - Pl.X(0)), p: (sy - Pl.Y(0)) * 10 / (Pl.Y(10) - Pl.Y(0)) }; }
    box.addEventListener('pointerdown', function (e) {
      if (locked) return; var a = pt(e), dq = Math.abs(a.q - Q), dp = Math.abs(a.p - P);
      var w = dq < 0.3 && dp < 0.3 ? 'both' : dq <= dp ? (dq < 0.7 ? 'q' : null) : (dp < 0.7 ? 'p' : null); if (!w) return;
      drag = { w: w, a: a, Q: Q, P: P }; box.setPointerCapture(e.pointerId); box.style.cursor = 'grabbing'; e.preventDefault();
    });
    box.addEventListener('pointermove', function (e) { if (!drag) return; var a = pt(e); set(drag.w === 'p' ? drag.Q : drag.Q + a.q - drag.a.q, drag.w === 'q' ? drag.P : drag.P + a.p - drag.a.p); });
    function up() { drag = null; box.style.cursor = 'grab'; }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    draw();
    el.querySelector('#fpchk').onclick = function () {
      locked = true; this.remove(); el.querySelectorAll('[data-q],[data-y]').forEach(function (b) { b.disabled = true; });
      var okQ = Math.abs(Q - sp.Q) <= 0.3, okP = Math.abs(P - sp.P) <= 0.3, ok = okQ && okP, c = { t: sp.ql + ' = ' + q1(Q) + ', ' + sp.pl + ' = ' + m2(P), ok: ok, why: '' };
      if (test) { done(ok, c); return; }
      var tip = [], oo = sp.oops(Q, P, okQ, okP); if (oo) tip.push(oo);
      var qn = u2 ? 'number of workers' : 'quantity', pn = u2 ? 'wage' : 'price';
      tip.push(okQ ? '✅ Your ' + qn + ' is right.' : 'Your ' + qn + ' is off: the right ' + qn + ' is ' + q1(sp.Q) + sp.unit + '.');
      tip.push(okP ? '✅ Your ' + pn + ' is right.' : 'Your ' + pn + ' is off: the right ' + pn + ' is ' + m2(sp.P) + '.');
      var p = Plot({ w: 420, h: 340 }); p.axes(sp.yl, sp.xl); sp.curves(p); sp.mark(p);
      p.guide(sp.Q, sp.P, sp.ql, sp.pl); p.dot(sp.Q, sp.P, 'correct', '#3ecf8e', 6, -8); p.dot(Q, P, 'yours', '#ffffff', 6, 14);
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Right!</b> ' : '❌ <b>Not quite.</b> ') + sp.rule + ' ' + MI.ui.sayBtn(sp.rule + ' ' + tip.join(' ')) + '<div style="margin-top:8px">' + tip.join('<br>') + '</div></div><div class="small" style="margin-top:10px">📊 Your point and the correct point:</div><div class="gwrap small-g">' + svg(p.html(), p.W, p.H, sp.title) + '</div><a class="small glink" href="#graph/' + sp.link + '">🎛️ Play with this graph</a>';
      done(ok, c);
    };
  }
  /* [unit, kind, goal, monopoly-is-natural, situation] */
  var FP2 = FP.map(function (x) { return [4, 'mono', x[0], x[1], x[2]]; }).concat([
    [5, 'mpsy', 'hire', 0, 'The only big employer in a small mountain town hires to maximize profit. Show how many workers it hires and the wage it pays.'],
    [5, 'mpsy', 'hire', 0, 'A hospital is the only employer of nurses in its area (a monopsony). Show its hiring and wage.'],
    [5, 'mpsy', 'comp', 0, 'If this labor market were perfectly competitive instead, how many workers would be hired, and at what wage?'],
    [5, 'mpsy', 'hire', 0, 'A monopsony picks the number of workers where MRP = MRC. Show that number and the wage.'],
    [5, 'mpsy', 'comp', 0, 'Show the wage and employment that a competitive market would reach with this same supply and MRP.'],
    [6, 'neg', 'mkt', 0, 'A factory’s smoke harms people downwind, but nobody makes it pay for that. Show how much the market makes, and the price.'],
    [6, 'neg', 'opt', 0, 'Show the socially optimal amount of this polluting good, where MSB = MSC.'],
    [6, 'neg', 'opt', 0, 'Phone use while driving hurts other drivers. Show the amount that is best for society as a whole.'],
    [6, 'pos', 'mkt', 0, 'Flu shots protect people who don’t get one too, but buyers think only about themselves. Show the market amount and price.'],
    [6, 'pos', 'opt', 0, 'Show the socially optimal number of tutoring sessions, counting the benefit to the whole community (MSB = MSC).'],
    [6, 'pos', 'opt', 0, 'Show the amount of this good with a positive externality where there would be no deadweight loss.']
  ]);
  var GOALT = { max: 'The profit-maximizing point', so: 'The socially optimal point (P = MC)', fair: 'The fair-return point (P = ATC)', hire: 'MRP = MRC for workers, wage from supply', comp: 'Where MRP meets supply', mkt: 'Where MPB meets MPC (the market)', opt: 'Where MSB = MSC (socially optimal)' };
  MI.tryit.pointDrill = {
    name: 'Find the point', icon: '📍', blurb: 'Drag the lines to the right point: monopoly pricing, monopsony hiring, or the market vs. the best amount with an externality.',
    make: function (u, n) {
      var pool = FP2.filter(function (x) { return !u || x[0] === u; }); if (!pool.length) return [];
      var list = pool.slice().sort(function () { return Math.random() - 0.5; }), out = [];
      for (var i = 0; i < n; i++) {
        var x = list[i % list.length], A = x[1] === 'mono' ? [9.5, 10, 10.5, 11] : x[1] === 'mpsy' ? [8.5, 9, 9.5, 10] : [1.5, 2, 2.5];
        out.push({ u: x[0], render: pointRender, k: x[1], g: x[2], nat: !!x[3], A: A[Math.floor(Math.random() * A.length)], ev: x[4], q: esc(x[4]), ch: [{ t: GOALT[x[2]], ok: true, why: '' }] });
      }
      return out;
    },
    count: function (u) { return FP2.filter(function (x) { return !u || x[0] === u; }).length; }
  };

  /* ================= Work the PPC: place a point (efficient / inside / outside) or move the curve's ends ================= */
  var PPQ = [
    ['dot', 'on', 'The economy uses all its workers and machines as well as it can. Show a point it could be at.'],
    ['dot', 'on', 'Show a point that is productively efficient.'],
    ['dot', 'in', 'A recession leaves many workers unemployed. Show where the economy could be.'],
    ['dot', 'in', 'Half the pizza ovens sit unused because of a broken supply chain. Show where the economy could be.'],
    ['dot', 'out', 'Show a combination of pizzas and robots this economy can’t make right now with its resources.'],
    ['dot', 'out', 'Show a point the economy could reach only after it grows.'],
    ['ends', [1, 0], 'A new oven design makes pizzas much faster, but making robots doesn’t change. Show the new PPC.'],
    ['ends', [0, 1], 'Engineers find a faster way to build robots. Making pizza doesn’t change. Show the new PPC.'],
    ['ends', [1, 1], 'Many new workers move into the country. Show the new PPC.'],
    ['ends', [-1, -1], 'A hurricane destroys factories, farms, and roads. Show the new PPC.'],
    ['ends', [1, 1], 'Better schools make every worker more skilled. Show the new PPC.'],
    ['ends', [0, 0], 'Unemployment rises during a recession. Show what happens to the PPC itself (not the point).'],
    ['ends', [-1, 0], 'A disease wipes out the wheat used for pizza dough. Robots are unaffected. Show the new PPC.']
  ];
  function ppcRender(el, it, done, opts) {
    var test = opts && opts.test, dot = it.kind === 'dot', st = { x: 1, y: 1.2, xm: 8, ym: 8 }, locked = false, Pl;
    var Y = function (x, xm, ym) { return x >= xm ? 0 : ym * Math.sqrt(1 - x * x / (xm * xm)); };
    if (dot) { st.x = it.a === 'on' ? 1.5 : 7.5; st.y = it.a === 'on' ? 1.5 : 7.5; if (it.a === 'out') { st.x = 3; st.y = 3; } }
    el.innerHTML = '<div class="qtxt">' + esc(it.ev) + ' ' + MI.ui.sayBtn(it.ev) + '</div><p class="lead">' + (dot ? 'Drag the yellow dot (or use the buttons).' : 'Drag the ends of the PPC: the <b>pizza end</b> on the bottom axis and the <b>robot end</b> on the side axis. Leave an end alone if it doesn’t move.') + '</p><div class="gwrap mvg" style="touch-action:none;cursor:grab"></div>' +
      '<div class="mvbtn">' + (dot ? '<span><b>Dot</b> <button class="chipbtn" data-dx="-0.5">◀</button><button class="chipbtn" data-dx="0.5">▶</button><button class="chipbtn" data-dy="0.5">▲</button><button class="chipbtn" data-dy="-0.5">▼</button></span>'
        : '<span><b>Pizza end</b> <button class="chipbtn" data-xm="-1.5">◀ In</button><button class="chipbtn" data-xm="1.5">Out ▶</button></span><span><b>Robot end</b> <button class="chipbtn" data-ym="-1.5">▼ In</button><button class="chipbtn" data-ym="1.5">Out ▲</button></span><button class="chipbtn" data-r="1">↺ Put it back</button>') + '</div>' +
      '<div class="actions"><button class="btn primary" id="ppchk">Check my graph</button></div><div class="fb"></div>';
    var box = el.querySelector('.mvg');
    function draw(final) {
      var p = Plot({ w: 420, h: 340 }); Pl = p; p.axes('Robots', 'Pizzas');
      var moved = st.xm !== 8 || st.ym !== 8;
      if (moved) p.fn(function (x) { return Y(x, 8, 8); }, 0, 8, C.ax, 'PPC1', { dash: true, w: 1.6, labAt: 20, lx: -40, ly: -6 });
      p.fn(function (x) { return Y(x, st.xm, st.ym); }, 0, st.xm, C.d, moved ? 'PPC2' : 'PPC', { w: 4, labAt: 20, lx: 4, ly: -6 });
      if (!dot) { p.dot(st.xm, 0, '', '#ffe14d'); p.dot(0, st.ym, '', '#ffe14d'); }
      if (dot) p.dot(st.x, st.y, '', '#ffe14d');
      box.innerHTML = svg(p.html(), p.W, p.H, 'Production possibilities');
    }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    el.querySelectorAll('[data-dx],[data-dy],[data-xm],[data-ym],[data-r]').forEach(function (b) {
      b.onclick = function () { if (locked) return; var d = b.dataset; if (d.r) { st.xm = 8; st.ym = 8; } st.x = clamp(st.x + +(d.dx || 0), 0.2, 9.6); st.y = clamp(st.y + +(d.dy || 0), 0.2, 9.6); st.xm = clamp(st.xm + +(d.xm || 0), 5, 9.8); st.ym = clamp(st.ym + +(d.ym || 0), 5, 9.8); draw(); };
    });
    var drag = null;
    function pt(e) { var r = box.querySelector('svg').getBoundingClientRect(), sx = (e.clientX - r.left) * Pl.W / r.width, sy = (e.clientY - r.top) * Pl.H / r.height; return { x: (sx - Pl.X(0)) * 10 / (Pl.X(10) - Pl.X(0)), y: (sy - Pl.Y(0)) * 10 / (Pl.Y(10) - Pl.Y(0)) }; }
    box.addEventListener('pointerdown', function (e) {
      if (locked) return; var a = pt(e), w = null;
      if (dot) { if (Math.hypot(a.x - st.x, a.y - st.y) < 1.2) w = 'dot'; }
      else { var dx = Math.hypot(a.x - st.xm, a.y), dy = Math.hypot(a.x, a.y - st.ym); if (Math.min(dx, dy) < 1.4) w = dx <= dy ? 'xm' : 'ym'; }
      if (!w) return; drag = { w: w, a: a, s: JSON.parse(JSON.stringify(st)) }; box.setPointerCapture(e.pointerId); box.style.cursor = 'grabbing'; e.preventDefault();
    });
    box.addEventListener('pointermove', function (e) {
      if (!drag) return; var a = pt(e), s0 = drag.s;
      if (drag.w === 'dot') { st.x = clamp(s0.x + a.x - drag.a.x, 0.2, 9.6); st.y = clamp(s0.y + a.y - drag.a.y, 0.2, 9.6); }
      else if (drag.w === 'xm') st.xm = clamp(s0.xm + a.x - drag.a.x, 5, 9.8); else st.ym = clamp(s0.ym + a.y - drag.a.y, 5, 9.8);
      draw();
    });
    function up() { drag = null; box.style.cursor = 'grab'; }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    draw();
    el.querySelector('#ppchk').onclick = function () {
      locked = true; this.remove(); el.querySelectorAll('.mvbtn button').forEach(function (b) { b.disabled = true; });
      var ok, c, msg = [], rule, p = Plot({ w: 420, h: 340 });
      if (dot) {
        var yc = Y(st.x, 8, 8), r = Math.hypot(st.x / 8, st.y / 8), zone = st.x >= 8 ? 'out' : Math.abs(r - 1) <= 0.05 ? 'on' : r < 1 ? 'in' : 'out';
        ok = zone === it.a; c = { t: { on: 'On the curve', in: 'Inside the curve', out: 'Outside the curve' }[zone], ok: ok, why: '' };
        rule = { on: 'Points ON the PPC are productively efficient: every resource is used as well as it can be.', in: 'Points INSIDE the PPC mean unused or wasted resources (like unemployment). The economy could make more of both goods.', out: 'Points OUTSIDE the PPC can’t be made with today’s resources and technology. Only economic growth (the PPC shifting out) can reach them.' }[it.a];
        msg.push(ok ? '✅ Your dot is ' + c.t.toLowerCase() + '.' : '❌ Your dot is ' + c.t.toLowerCase() + '. It needs to be ' + { on: 'right ON the curve', in: 'INSIDE the curve', out: 'OUTSIDE the curve' }[it.a] + '.');
        p.axes('Robots', 'Pizzas'); p.fn(function (x) { return Y(x, 8, 8); }, 0, 8, C.d, 'PPC', { labAt: 20, lx: 4, ly: -6 });
        p.dot(st.x, st.y, 'yours', ok ? '#3ecf8e' : '#ff6b6b', 6, -8);
        var ex = it.a === 'on' ? [5, Y(5, 8, 8)] : it.a === 'in' ? [3.5, 3.5] : [7, 7]; p.dot(ex[0], ex[1], 'a good answer', '#3ecf8e', 6, 14);
      } else {
        var sx = Math.abs(st.xm - 8) < 0.5 ? 0 : st.xm > 8 ? 1 : -1, sy = Math.abs(st.ym - 8) < 0.5 ? 0 : st.ym > 8 ? 1 : -1, w = it.a;
        ok = sx === w[0] && sy === w[1]; c = { t: 'Pizza end ' + ['in', 'same', 'out'][sx + 1] + ', robot end ' + ['in', 'same', 'out'][sy + 1], ok: ok, why: '' };
        var nm = function (k, v, s) { return s === v ? '✅ The ' + k + ' end ' + (v ? 'moves ' + (v > 0 ? 'out' : 'in') : 'stays put') + '.' : '❌ The ' + k + ' end should ' + (v ? 'move ' + (v > 0 ? 'OUT' : 'IN') : 'stay put') + ' (you ' + (s ? 'moved it ' + (s > 0 ? 'out' : 'in') : 'left it alone') + ').'; };
        msg.push(nm('pizza', w[0], sx)); msg.push(nm('robot', w[1], sy));
        rule = w[0] === 0 && w[1] === 0 ? 'Unemployment does NOT move the PPC. The resources still exist; they just aren’t being used, so the economy moves to a point INSIDE the same curve.' : w[0] && w[1] ? (w[0] > 0 ? 'More or better resources for BOTH goods (workers, skills, capital) shift the whole PPC out: economic growth.' : 'Losing resources that make both goods shifts the whole PPC in.') : 'A change that affects only ONE good moves only that good’s end of the PPC. The other end stays where it is, because making that good didn’t change.';
        p.axes('Robots', 'Pizzas'); p.fn(function (x) { return Y(x, 8, 8); }, 0, 8, C.ax, 'Before', { dash: true, w: 1.6, labAt: 20, lx: -50, ly: -6 });
        var X2 = 8 + 1.6 * w[0], Y2 = 8 + 1.6 * w[1]; p.fn(function (x) { return Y(x, X2, Y2); }, 0, X2, '#3ecf8e', 'Correct', { labAt: 20, lx: 4, ly: -6 });
        p.fn(function (x) { return Y(x, st.xm, st.ym); }, 0, st.xm, '#ffffff', 'Yours', { dash: true, labAt: 35, lx: 4, ly: 14 });
      }
      if (test) { done(ok, c); return; }
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Right!</b> ' : '❌ <b>Not quite.</b> ') + rule + ' ' + MI.ui.sayBtn(rule) + '<div style="margin-top:8px">' + msg.join('<br>') + '</div></div><div class="small" style="margin-top:10px">📊 ' + (dot ? 'Your dot and a good answer:' : 'Your PPC and the correct one:') + '</div><div class="gwrap small-g">' + svg(p.html(), p.W, p.H, 'Production possibilities') + '</div><a class="small glink" href="#graph/ppc">🎛️ Play with this graph</a>';
      done(ok, c);
    };
  }
  MI.tryit.ppcDrill = {
    name: 'Work the PPC', icon: '📐', blurb: 'Drag a dot to show efficient, inside, or outside, or drag the ends of the PPC to show growth and disasters.',
    make: function (u, n) {
      if (u && u !== 1) return [];
      var list = PPQ.slice().sort(function () { return Math.random() - 0.5; }), out = [];
      for (var i = 0; i < n; i++) { var x = list[i % list.length]; out.push({ u: 1, render: ppcRender, kind: x[0], a: x[1], ev: x[2], q: esc(x[2]), ch: [{ t: x[0] === 'dot' ? { on: 'A point ON the PPC', in: 'A point INSIDE the PPC', out: 'A point OUTSIDE the PPC' }[x[1]] : 'Pizza end ' + ['in', 'stays', 'out'][x[1][0] + 1] + ', robot end ' + ['in', 'stays', 'out'][x[1][1] + 1], ok: true, why: '' }] }); }
      return out;
    },
    count: function (u) { return !u || u === 1 ? PPQ.length : 0; }
  };

  /* ---------- Tilt the demand curve (Unit 2): drag demand steeper or flatter to show how elastic it is ---------- */
  // zones by the angle of demand (degrees from flat): pe flat, e fairly flat, mid (can't tell), i fairly steep, pi vertical
  var ELQ = [
    ['pi', 'A life-saving medicine has no substitutes. Patients need the same dose no matter what it costs.'],
    ['pi', 'A town has one source of tap water, and each home needs a set amount to drink and cook, whatever the price.'],
    ['pe', 'Hundreds of farms sell identical corn. One farm can sell all it wants at the market price, but nothing at even a penny more.'],
    ['pe', 'A small shop sells identical bags of ice right next to many other sellers. If it charges a cent above the going price, every buyer walks next door.'],
    ['i', 'Gasoline next week. Drivers still have to get to work, so they cut back only a little when the price rises.'],
    ['i', 'Table salt. It costs very little and has no good substitute, so people buy about the same amount when the price goes up.'],
    ['i', 'Electricity during a heat wave. People keep the air conditioning running, cutting back only a little when the price jumps.'],
    ['i', 'A textbook the teacher requires for class. A few students borrow or share, but most still buy it when the price rises.'],
    ['e', 'One flavor of sparkling water on a shelf full of other flavors and brands.'],
    ['e', 'Dinner at a fancy restaurant. It’s a treat, so families skip it when the price goes up.'],
    ['e', 'Plane tickets for a vacation booked months ahead. Travelers have time to compare, drive instead, or go somewhere else.'],
    ['e', 'One brand of plain white T-shirts at a mall full of stores selling almost the same shirt.']
  ];
  var ELN = { pe: 'perfectly elastic (flat)', e: 'elastic (fairly flat)', mid: 'in between (hard to tell)', i: 'inelastic (fairly steep)', pi: 'perfectly inelastic (vertical)' };
  var ELR = {
    pe: 'Perfectly elastic demand is a FLAT line. At even a tiny bit more than the going price, buyers buy none at all, because identical choices are everywhere.',
    e: 'Elastic demand is fairly FLAT. Buyers change how much they buy a lot when the price changes, usually because there are many substitutes or the good is a luxury.',
    i: 'Inelastic demand is fairly STEEP. Buyers keep buying close to the same amount when the price changes: few substitutes, a need, or a small part of the budget.',
    pi: 'Perfectly inelastic demand is a VERTICAL line. Buyers buy exactly the same amount at any price because they must have it and nothing else will do.'
  };
  function elZone(t) { return t <= 7 ? 'pe' : t < 38 ? 'e' : t <= 52 ? 'mid' : t < 83 ? 'i' : 'pi'; }
  function elRender(el, it, done, opts) {
    var test = opts && opts.test, th = 45, locked = false, Pl, L = 4.6;
    el.innerHTML = '<div class="qtxt">' + esc(it.ev) + ' ' + MI.ui.sayBtn(it.ev) + '</div><p class="lead">Show the demand for it. Drag the yellow end of the demand curve to tip it <b>steeper</b> or <b>flatter</b> (or use the buttons).</p><div class="gwrap mvg" style="touch-action:none;cursor:grab"></div>' +
      '<div class="mvbtn"><span><b>Demand</b> <button class="chipbtn" data-t="13">Steeper ⤴</button><button class="chipbtn" data-t="-13">Flatter ⤵</button></span><button class="chipbtn" data-r="1">↺ Put it back</button></div>' +
      '<div class="actions"><button class="btn primary" id="elchk">Check my graph</button></div><div class="fb"></div>';
    var box = el.querySelector('.mvg');
    function ends(t) { var r = t * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [[5 - L * c, 5 + L * s], [5 + L * c, 5 - L * s]]; }
    function draw() {
      var p = Plot({ w: 420, h: 340 }); Pl = p; p.axes('Price', 'Quantity');
      var e = ends(th); p.line(e[0][0], e[0][1], e[1][0], e[1][1], C.d, 'D', { w: 4, lx: 6, ly: 4 });
      p.dot(e[0][0], e[0][1], '', '#ffe14d');
      box.innerHTML = svg(p.html(), p.W, p.H, 'Demand');
    }
    function clamp(v) { return Math.max(0, Math.min(90, v)); }
    el.querySelectorAll('[data-t],[data-r]').forEach(function (b) { b.onclick = function () { if (locked) return; th = b.dataset.r ? 45 : clamp(th + +b.dataset.t); draw(); }; });
    var drag = false;
    function pt(e) { var r = box.querySelector('svg').getBoundingClientRect(), sx = (e.clientX - r.left) * Pl.W / r.width, sy = (e.clientY - r.top) * Pl.H / r.height; return { x: (sx - Pl.X(0)) * 10 / (Pl.X(10) - Pl.X(0)), y: (sy - Pl.Y(0)) * 10 / (Pl.Y(10) - Pl.Y(0)) }; }
    box.addEventListener('pointerdown', function (e) {
      if (locked) return; var a = pt(e), h = ends(th)[0];
      if (Math.hypot(a.x - h[0], a.y - h[1]) > 1.6) return; drag = true; box.setPointerCapture(e.pointerId); box.style.cursor = 'grabbing'; e.preventDefault();
    });
    box.addEventListener('pointermove', function (e) {
      if (!drag) return; var a = pt(e), dx = 5 - a.x, dy = a.y - 5;
      if (dx <= 0.05 && dy <= 0.05) return; th = clamp(Math.atan2(Math.max(dy, 0), Math.max(dx, 0)) * 180 / Math.PI); draw();
    });
    function up() { drag = false; box.style.cursor = 'grab'; }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    draw();
    el.querySelector('#elchk').onclick = function () {
      locked = true; this.remove(); el.querySelectorAll('.mvbtn button').forEach(function (b) { b.disabled = true; });
      var z = elZone(th), ok = z === it.a, c = { t: 'Demand ' + ELN[z], ok: ok, why: '' }, msg;
      if (ok) msg = '✅ Your demand curve is ' + ELN[z] + '.';
      else if (z === 'mid') msg = '❌ Your curve is in the middle, so it doesn’t show either way. Tip it clearly ' + (it.a === 'i' || it.a === 'pi' ? 'STEEPER' : 'FLATTER') + '.';
      else if ((it.a === 'i' && z === 'pi') || (it.a === 'e' && z === 'pe')) msg = '❌ Too far: you made it ' + ELN[z] + '. That would mean buyers ' + (z === 'pi' ? 'don’t change at ALL' : 'buy NONE above one price') + '. Here they change ' + (z === 'pi' ? 'a little' : 'a lot, but not all the way') + ', so it should be ' + ELN[it.a] + '.';
      else if ((it.a === 'pi' && z === 'i') || (it.a === 'pe' && z === 'e')) msg = '❌ Close, but not all the way. Buyers here ' + (it.a === 'pi' ? 'buy EXACTLY the same amount at any price' : 'buy NOTHING above the going price') + ', so the line should be ' + ELN[it.a] + '.';
      else msg = '❌ You made it ' + ELN[z] + ', but it should be ' + ELN[it.a] + '.';
      if (test) { done(ok, c); return; }
      var p = Plot({ w: 420, h: 340 }), tc = { pe: 0, e: 22, i: 68, pi: 90 }[it.a], g = ends(tc), y = ends(th);
      p.axes('Price', 'Quantity');
      p.line(g[0][0], g[0][1], g[1][0], g[1][1], '#3ecf8e', 'Correct', { lx: 6, ly: -6 });
      p.line(y[0][0], y[0][1], y[1][0], y[1][1], '#ffffff', 'Yours', { dash: true, lx: 6, ly: 14 });
      var rule = ELR[it.a] + (it.a === 'e' || it.a === 'i' ? ' (When two demand curves go through the same point, the steeper one is less elastic. Slope alone is not elasticity: a straight line is elastic at the top and inelastic at the bottom.)' : '');
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Right!</b> ' : '❌ <b>Not quite.</b> ') + rule + ' ' + MI.ui.sayBtn(rule) + '<div style="margin-top:8px">' + msg + '</div></div><div class="small" style="margin-top:10px">📊 Your demand curve and the correct one:</div><div class="gwrap small-g">' + svg(p.html(), p.W, p.H, 'Demand') + '</div><a class="small glink" href="#graph/' + (it.a === 'pe' || it.a === 'pi' ? 'elasticity-extremes' : 'elasticity') + '">🎛️ Play with this graph</a>';
      done(ok, c);
    };
  }
  MI.tryit.elDrill = {
    name: 'Tilt the demand curve', icon: '📏', blurb: 'Read about a good, then tip its demand curve steeper or flatter to show how elastic it is.',
    make: function (u, n) {
      if (u && u !== 2) return [];
      var list = ELQ.slice().sort(function () { return Math.random() - 0.5; }), out = [];
      for (var i = 0; i < n; i++) { var x = list[i % list.length]; out.push({ u: 2, render: elRender, a: x[0], ev: x[1], q: esc(x[1]), ch: [{ t: 'Demand ' + ELN[x[0]], ok: true, why: '' }] }); }
      return out;
    },
    count: function (u) { return !u || u === 2 ? ELQ.length : 0; }
  };

  /* ---------- Place the price control (Unit 2): drag a price ceiling or floor; D: P = 10 - Q, S: P = Q, equilibrium $5 and 5 units ---------- */
  // [type c/f, goal: 'bind' | 'none' | gap size in units, situation]
  var PCQ = [
    ['c', 'bind', 'The city caps apartment rent below the rent that renters and landlords would agree on. Now many renters can’t find an apartment.'],
    ['c', 'bind', 'After a storm, the state says bottled water can’t sell for more than a price that is lower than the market price.'],
    ['c', 'none', 'The town says a movie ticket can’t cost more than $9, but tickets already sell for $5.'],
    ['c', 'none', 'A law says a loaf of bread can’t cost more than $8. Bread sells for $5, and nothing changes.'],
    ['f', 'bind', 'The government promises dairy farmers a milk price above the market price. Unsold milk piles up.'],
    ['f', 'bind', 'The state sets a minimum price for concert tickets that is higher than the market price. Many seats go unsold.'],
    ['f', 'none', 'A rule says gasoline can’t sell for less than $2, but it already sells for $5.'],
    ['f', 'none', 'A city sets a minimum price of $1.50 for a bus ride that already costs $5 in the market. Nothing changes.'],
    ['c', 4, 'Set a price ceiling that causes a shortage of 4 units.'],
    ['c', 6, 'Set a price ceiling that causes a shortage of 6 units.'],
    ['f', 4, 'Set a price floor that causes a surplus of 4 units.'],
    ['f', 6, 'Set a price floor that causes a surplus of 6 units.']
  ];
  function pcRender(el, it, done, opts) {
    var test = opts && opts.test, ceil = it.k === 'c', nm = ceil ? 'Price ceiling' : 'Price floor', locked = false, Pl;
    var hi = typeof it.g === 'number' ? !ceil : (ceil ? it.g === 'none' : it.g === 'bind');   // does the answer sit above $5?
    var y = hi ? 2 : 8;
    var m2 = function (v) { return '$' + v.toFixed(2); };
    el.innerHTML = '<div class="qtxt">' + esc(it.ev) + ' ' + MI.ui.sayBtn(it.ev) + '</div><p class="lead">' + (typeof it.g === 'number' ? '' : 'Show the ' + nm.toLowerCase() + '. ') + 'Drag the yellow <b>' + nm.toLowerCase() + '</b> line up or down (or use the buttons). The market price is <b>$5</b>.</p><div class="gwrap mvg" style="touch-action:none;cursor:grab"></div>' +
      '<div class="mvbtn"><span><b>' + nm + '</b> <button class="chipbtn" data-y="0.5">▲ Up</button><button class="chipbtn" data-y="-0.5">▼ Down</button></span><span class="small" id="pcv"></span></div>' +
      '<div class="actions"><button class="btn primary" id="pcchk">Check my graph</button></div><div class="fb"></div>';
    var box = el.querySelector('.mvg');
    function base(p) { p.axes('Price', 'Quantity'); p.fn(function (q) { return 10 - q; }, 0.5, 9.5, C.d, 'D', { labAt: 59, lx: 4, ly: 4 }); p.fn(function (q) { return q; }, 0.5, 9.5, C.s, 'S', { labAt: 59, lx: 4, ly: 4 }); }
    function draw() {
      var p = Plot({ w: 420, h: 340 }); Pl = p; base(p);
      p.line(0, y, 10, y, '#ffe14d', '', { w: 3.5 }); p.text(5, y + (y > 8.8 ? -0.55 : 0.3), nm, '#ffe14d', 'middle', 12);
      box.innerHTML = svg(p.html(), p.W, p.H, 'Supply and demand with a ' + nm.toLowerCase());
      el.querySelector('#pcv').textContent = nm + ': ' + m2(y);
    }
    function clamp(v) { return Math.max(0.5, Math.min(9.5, v)); }
    el.querySelectorAll('[data-y]').forEach(function (b) { b.onclick = function () { if (locked) return; y = clamp(y + +b.dataset.y); draw(); }; });
    var drag = null;
    function pt(e) { var r = box.querySelector('svg').getBoundingClientRect(), sy = (e.clientY - r.top) * Pl.H / r.height; return (sy - Pl.Y(0)) * 10 / (Pl.Y(10) - Pl.Y(0)); }
    box.addEventListener('pointerdown', function (e) { if (locked) return; var a = pt(e); if (Math.abs(a - y) > 0.9) return; drag = { a: a, y: y }; box.setPointerCapture(e.pointerId); box.style.cursor = 'grabbing'; e.preventDefault(); });
    box.addEventListener('pointermove', function (e) { if (!drag) return; y = clamp(Math.round((drag.y + pt(e) - drag.a) * 4) / 4); draw(); });
    function up() { drag = null; box.style.cursor = 'grab'; }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    draw();
    el.querySelector('#pcchk').onclick = function () {
      locked = true; this.remove(); el.querySelectorAll('.mvbtn button').forEach(function (b) { b.disabled = true; });
      var mid = y > 4.5 && y < 5.5, above = y >= 5.5, binds = ceil ? y <= 4.5 : y >= 5.5, gap = Math.abs(10 - 2 * y), word = ceil ? 'shortage' : 'surplus';
      var Qd = 10 - y, Qs = y, ok, msg, tgt;
      if (typeof it.g === 'number') { tgt = ceil ? (10 - it.g) / 2 : (10 + it.g) / 2; ok = binds && Math.abs(y - tgt) <= 0.3; }
      else { tgt = it.g === 'none' ? (ceil ? 7.5 : 2.5) : (ceil ? 2.5 : 7.5); ok = !mid && (it.g === 'bind' ? binds : !binds); }
      var c = { t: nm + ' at ' + m2(y), ok: ok, why: '' };
      if (ok) msg = '✅ Your ' + nm.toLowerCase() + ' at ' + m2(y) + (binds ? ' binds: buyers want ' + Qd.toFixed(1) + ' units, sellers offer ' + Qs.toFixed(1) + ', a ' + word + ' of ' + gap.toFixed(1) + '.' : ' is ' + (ceil ? 'above' : 'below') + ' $5, so the market stays at $5 and 5 units.');
      else if (mid) msg = '❌ Your line sits at about the market price ($5), so it’s hard to tell what it does. Move it clearly ' + (hi ? 'ABOVE' : 'BELOW') + ' $5.';
      else if (typeof it.g === 'number' && binds) msg = '❌ Your ' + nm.toLowerCase() + ' at ' + m2(y) + ' makes a ' + word + ' of ' + gap.toFixed(1) + ' units (buyers want ' + Qd.toFixed(1) + ', sellers offer ' + Qs.toFixed(1) + '). You needed ' + it.g + '. Move it ' + (y > tgt ? 'DOWN' : 'UP') + ' to ' + m2(tgt) + '.';
      else if (binds) msg = '❌ A ' + nm.toLowerCase() + (ceil ? ' BELOW' : ' ABOVE') + ' $5 binds: it causes a ' + word + '. To have no effect, it must be ' + (ceil ? 'ABOVE' : 'BELOW') + ' the market price.';
      else msg = '❌ A ' + nm.toLowerCase() + (ceil ? ' ABOVE' : ' BELOW') + ' $5 does nothing: the market price is already ' + (ceil ? 'lower' : 'higher') + '. To cause a ' + word + ', it must be ' + (ceil ? 'BELOW' : 'ABOVE') + ' $5.';
      if (test) { done(ok, c); return; }
      var rule = ceil ? 'A price ceiling is a MAXIMUM price. It only matters (binds) when it is set BELOW equilibrium; then buyers want more than sellers offer, a shortage.' : 'A price floor is a MINIMUM price. It only matters (binds) when it is set ABOVE equilibrium; then sellers offer more than buyers want, a surplus.';
      if (typeof it.g === 'number') rule += ' Here demand is P = 10 − Q and supply is P = Q, so the ' + word + ' at price P is ' + (ceil ? '(10 − P) − P' : 'P − (10 − P)') + '.';
      var p = Plot({ w: 420, h: 340 }); base(p);
      if (!ok) p.line(0, tgt, 10, tgt, '#3ecf8e', 'A correct ' + (ceil ? 'ceiling' : 'floor'), { lx: -150, ly: tgt > 5 ? -6 : 16 });
      p.line(0, y, 10, y, '#ffffff', 'Yours', { dash: true, lx: -45, ly: y > 5 ? -6 : 16 });
      if (binds) { p.vguide(Qs, y, ''); p.vguide(Qd, y, ''); p.brace(Math.min(Qs, Qd), Math.max(Qs, Qd), 0.6, word.charAt(0).toUpperCase() + word.slice(1) + ' ' + gap.toFixed(1), ceil ? '#ff9f6b' : '#9fd3ff'); }
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Right!</b> ' : '❌ <b>Not quite.</b> ') + rule + ' ' + MI.ui.sayBtn(rule) + '<div style="margin-top:8px">' + msg + '</div></div><div class="small" style="margin-top:10px">📊 ' + (ok ? 'Your ' + nm.toLowerCase() + ':' : 'Your line and a correct one:') + '</div><div class="gwrap small-g">' + svg(p.html(), p.W, p.H, 'Supply and demand with a ' + nm.toLowerCase()) + '</div><a class="small glink" href="#graph/' + (ceil ? 'sd-ceiling' : 'sd-floor') + '">🎛️ Play with this graph</a>';
      done(ok, c);
    };
  }
  MI.tryit.pcDrill = {
    name: 'Place the price control', icon: '🚧', blurb: 'Drag a price ceiling or floor to the right spot: binding or not, and the exact shortage or surplus.',
    make: function (u, n) {
      if (u && u !== 2) return [];
      var list = PCQ.slice().sort(function () { return Math.random() - 0.5; }), out = [];
      for (var i = 0; i < n; i++) { var x = list[i % list.length]; out.push({ u: 2, render: pcRender, k: x[0], g: x[1], ev: x[2], q: esc(x[2]), ch: [{ t: (x[0] === 'c' ? 'Price ceiling ' : 'Price floor ') + (typeof x[1] === 'number' ? 'making a gap of ' + x[1] : x[1] === 'bind' ? 'that binds' : 'that does nothing'), ok: true, why: '' }] }); }
      return out;
    },
    count: function (u) { return !u || u === 2 ? PCQ.length : 0; }
  };

  /* ---------- Tap the area (Units 2, 3, 4, 6): tap the region that shows consumer surplus, DWL, tax revenue, profit ... ---------- */
  var AREA_NAME = { cs: 'consumer surplus', ps: 'producer surplus', rev: 'tax revenue', dwl: 'deadweight loss', profit: 'profit', tc: 'total cost', trev: 'tariff revenue' };
  var AREA_WHY = {
    cs: 'Consumer surplus is the area BELOW demand and ABOVE the price buyers pay, out to the quantity actually sold.',
    ps: 'Producer surplus is the area ABOVE supply (or MC) and BELOW the price sellers keep, out to the quantity actually sold.',
    rev: 'Tax revenue is the tax per unit (the gap between what buyers pay and what sellers keep) times the quantity sold: a rectangle.',
    dwl: 'Deadweight loss is the triangle of trades that SHOULD happen but don’t. It sits between the quantity sold and the efficient quantity, pointing toward the efficient point.',
    profit: 'Profit is (price − ATC) × quantity: the rectangle between the price and ATC, at the quantity where MR = MC.',
    tc: 'Total cost is ATC × quantity: the rectangle from zero up to ATC, at the quantity the firm makes.',
    trev: 'Tariff revenue is the tariff times the imports: the rectangle between what home firms make and what buyers want, at the new price.'
  };
  var Dl = function (q) { return 10 - q; }, Sl = function (q) { return q; };
  var AREAS = {
    free: { u: 2, g: 'sd-surplus-areas', title: 'A free market', draw: function (p) { p.axes('Price', 'Quantity'); p.fn(Dl, 0, 10, C.d, 'D', { labAt: 59, lx: 4 }); p.fn(Sl, 0, 10, C.s, 'S', { labAt: 59, lx: 4 }); p.guide(5, 5, 'Qe', 'Pe'); },
      r: { cs: [[0, 10], [0, 5], [5, 5]], ps: [[0, 5], [0, 0], [5, 5]] } },
    tax: { u: 2, g: 'sd-tax', title: 'A $2 per-unit tax on sellers', draw: function (p) { p.axes('Price', 'Quantity'); p.fn(Dl, 0, 10, C.d, 'D', { labAt: 59, lx: 4 }); p.fn(Sl, 0, 10, C.s, 'S', { labAt: 59, lx: 4 }); p.fn(function (q) { return q + 2; }, 0, 8, C.s, 'S + tax', { labAt: 59, lx: 4, dash: true }); p.guide(4, 6, 'Q tax', 'Pb'); p.hguide(4, 4, 'Ps'); },
      r: { cs: [[0, 10], [0, 6], [4, 6]], rev: [[0, 6], [4, 6], [4, 4], [0, 4]], ps: [[0, 4], [0, 0], [4, 4]], dwl: [[4, 6], [5, 5], [4, 4]] } },
    ceiling: { u: 2, g: 'sd-ceiling', title: 'A price ceiling at $3', draw: function (p) { p.axes('Price', 'Quantity'); p.fn(Dl, 0, 10, C.d, 'D', { labAt: 59, lx: 4 }); p.fn(Sl, 0, 10, C.s, 'S', { labAt: 59, lx: 4 }); p.line(0, 3, 9.5, 3, '#ffe14d', 'Ceiling', { lx: 4, ly: 4 }); p.vguide(3, 7, 'Qs'); },
      r: { cs: [[0, 10], [0, 3], [3, 3], [3, 7]], ps: [[0, 3], [0, 0], [3, 3]], dwl: [[3, 7], [5, 5], [3, 3]] } },
    tariff: { u: 2, g: 'sd-tariff', title: 'World price $3 plus a $1 tariff', draw: function (p) { p.axes('Price', 'Quantity'); p.fn(Dl, 0, 10, C.d, 'D', { labAt: 59, lx: 4 }); p.fn(Sl, 0, 10, C.s, 'S (home)', { labAt: 59, lx: 4 }); p.line(0, 3, 9.5, 3, C.ax, 'World', { lx: 4, ly: 4, dash: true }); p.line(0, 4, 9.5, 4, '#ffe14d', 'World + tariff', { lx: -90, ly: -6 }); p.vguide(4, 4, ''); p.vguide(6, 4, ''); },
      r: { cs: [[0, 10], [0, 4], [6, 4]], ps: [[0, 4], [0, 0], [4, 4]], trev: [[4, 4], [6, 4], [6, 3], [4, 3]], dwl: [[[3, 3], [4, 4], [4, 3]], [[6, 4], [7, 3], [6, 3]]] } },
    firm: { u: 3, g: 'pc-profit', title: 'A firm in perfect competition, price $7', ymax: 12, draw: function (p) { p.axes('Price and cost', 'Quantity'); p.fn(function (q) { return q; }, 0.6, 9.8, C.mc, 'MC', { labAt: 59, lx: 4 }); p.fn(function (q) { return q / 2 + 12.5 / q; }, 1.5, 9.8, C.atc, 'ATC', { labAt: 59, lx: 4 }); p.line(0, 7, 9.8, 7, C.p, 'P = MR', { lx: 4, ly: 4 }); p.vguide(7, 7, 'q*'); },
      r: { profit: [[0, 7], [7, 7], [7, 5.29], [0, 5.29]], tc: [[0, 5.29], [7, 5.29], [7, 0], [0, 0]] } },
    mono: { u: 4, g: 'monopoly', title: 'A monopoly with MC = $2', draw: function (p) { p.axes('Price', 'Quantity'); p.fn(Dl, 0, 10, C.d, 'D', { labAt: 59, lx: 4 }); p.fn(function (q) { return 10 - 2 * q; }, 0, 5, C.mr, 'MR', { labAt: 59, lx: 4 }); p.line(0, 2, 9.5, 2, C.mc, 'MC', { lx: 4, ly: 4 }); p.guide(4, 6, 'Qm', 'Pm'); },
      r: { cs: [[0, 10], [0, 6], [4, 6]], profit: [[0, 6], [4, 6], [4, 2], [0, 2]], dwl: [[4, 6], [8, 2], [4, 2]] } },
    ext: { u: 6, g: 'ext-neg', title: 'A negative externality ($2 of harm per unit)', draw: function (p) { p.axes('Price', 'Quantity'); p.fn(Dl, 0, 10, C.d, 'D = MSB', { labAt: 59, lx: 4 }); p.fn(Sl, 0, 10, C.s, 'S = MPC', { labAt: 59, lx: 4 }); p.fn(function (q) { return q + 2; }, 0, 8, C.soc, 'MSC', { labAt: 59, lx: 4 }); p.vguide(5, 5, 'Qm'); p.vguide(4, 6, 'Q*'); }, note: 'Q* is the amount best for society. Qm is what the market makes.',
      r: { cs: [[0, 10], [0, 5], [5, 5]], ps: [[0, 5], [0, 0], [5, 5]], dwl: [[4, 6], [5, 7], [5, 5]] } }
  };
  var AQ = [['free', 'cs'], ['free', 'ps'], ['tax', 'cs'], ['tax', 'rev'], ['tax', 'dwl'], ['tax', 'ps'], ['ceiling', 'dwl'], ['ceiling', 'cs'], ['tariff', 'trev'], ['tariff', 'dwl'], ['firm', 'profit'], ['firm', 'tc'], ['mono', 'dwl'], ['mono', 'profit'], ['mono', 'cs'], ['ext', 'dwl']];
  function polys(v) { return typeof v[0][0] === 'number' ? [v] : v; }
  function areaRender(el, it, done, opts) {
    var test = opts && opts.test, sc = AREAS[it.sc], locked = false;
    el.innerHTML = '<div class="qtxt">' + esc(sc.title) + ': tap the <b>' + esc(AREA_NAME[it.k]) + '</b>. ' + MI.ui.sayBtn(sc.title + ': tap the ' + AREA_NAME[it.k] + '.') + '</div><p class="lead">' + (sc.note ? esc(sc.note) + ' ' : '') + 'Tap inside the area on the graph.</p><div class="gwrap mvg tapg"></div><div class="fb"></div>';
    var box = el.querySelector('.mvg');
    function draw(show, picked) {
      var p = Plot({ w: 440, h: 340, ymax: sc.ymax });
      Object.keys(sc.r).forEach(function (k) {
        polys(sc.r[k]).forEach(function (pg) {
          var d = 'M' + pg.map(function (q) { return p.X(q[0]).toFixed(1) + ' ' + p.Y(q[1]).toFixed(1); }).join(' L') + 'Z';
          var fill = show ? (k === it.k ? 'rgba(62,207,142,.55)' : k === picked ? 'rgba(255,107,107,.5)' : 'rgba(255,255,255,.05)') : 'rgba(255,255,255,0)';
          p.raw('<path class="tap" data-k="' + k + '" d="' + d + '" fill="' + fill + '" stroke="' + (show && (k === it.k || k === picked) ? '#fff' : 'none') + '" stroke-width="1.5"/>');
        });
      });
      sc.draw(p);
      if (show) [it.k, picked].forEach(function (k, j) {
        if (!k || (j && k === it.k)) return; var pg = polys(sc.r[k])[0], cx = 0, cy = 0; pg.forEach(function (q) { cx += q[0]; cy += q[1]; });
        p.text(cx / pg.length, cy / pg.length - 0.15, j ? 'you tapped' : AREA_NAME[k], '#fff', 'middle', 11);
      });
      box.innerHTML = svg(p.html(), p.W, p.H, sc.title);
    }
    draw(false);
    box.addEventListener('click', function (e) {
      if (locked) return; var t = e.target.closest('.tap'); if (!t) return;
      locked = true; var k = t.dataset.k, ok = k === it.k, c = { t: 'You tapped the ' + AREA_NAME[k], ok: ok, why: '' };
      if (test) { done(ok, c); return; }
      box.classList.add('done'); draw(true, ok ? null : k);
      var why = AREA_WHY[it.k];
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Right!</b> ' : '❌ <b>Not quite.</b> You tapped the ' + esc(AREA_NAME[k]) + '. The green area is the ' + esc(AREA_NAME[it.k]) + '. ') + why + ' ' + MI.ui.sayBtn(why) + (ok ? '' : '<div style="margin-top:8px">🔴 What you tapped: ' + AREA_WHY[k] + '</div>') + '</div><a class="small glink" href="#graph/' + sc.g + '">🎛️ Play with this graph</a>';
      done(ok, c);
    });
  }
  MI.tryit.areaDrill = {
    name: 'Tap the area', icon: '👆', blurb: 'Tap the part of the graph that shows consumer surplus, deadweight loss, tax revenue, profit, and more.',
    make: function (u, n) {
      var list = AQ.filter(function (x) { return !u || AREAS[x[0]].u === u; }).sort(function () { return Math.random() - 0.5; }), out = [];
      if (!list.length) return [];
      for (var i = 0; i < n; i++) { var x = list[i % list.length]; out.push({ u: AREAS[x[0]].u, render: areaRender, sc: x[0], k: x[1], q: esc(AREAS[x[0]].title + ': tap the ' + AREA_NAME[x[1]]), ch: [{ t: 'The ' + AREA_NAME[x[1]], ok: true, why: AREA_WHY[x[1]] }] }); }
      return out;
    },
    count: function (u) { return AQ.filter(function (x) { return !u || AREAS[x[0]].u === u; }).length; }
  };
  /* ---------- Graph Inspector (all units): a made-up classmate's graph with 0 to 2 mistakes; flag every part that is wrong ---------- */
  var IN_OK = '#3ecf8e', IN_BAD = '#ff6b6b';
  function ppcF(q) { return 10 * Math.sqrt(Math.max(0, 1 - q * q / 81)); }
  var INSPECT = [
    { id: 'ppc', u: 1, g: 'ppc', title: 'Many workers in a country lose their jobs. The country’s resources are not equally good at making both goods.', ask: 'Show the country’s production now.', ex: [],
      parts: [
        { k: 'ax', name: 'The axes', bx: 2.4, by: 10.6, ok: 'Each axis shows how much of one good is made: Pizzas and Robots.', bad: 'A PPC’s axes are amounts of two goods, not Price and Quantity. Price and Quantity are for supply and demand.' },
        { k: 'shape', name: 'The shape of the PPC', bx: 4.5, by: function (b) { return b.shape ? 5.9 : 9.6; }, ok: 'It bows outward, because resources are not equally good at both goods. Each extra robot costs more and more pizza (increasing opportunity cost).', bad: 'A straight line means constant opportunity cost. These resources are NOT equally good at both goods, so the PPC must bow outward.' },
        { k: 'shift', name: 'Whether the PPC moved', bx: 8.4, by: 2.6, ok: 'The PPC stays put. Losing jobs doesn’t change how much the country COULD make with all its resources.', bad: 'Unemployment does NOT shift the PPC. The country could still make the same amounts if everyone worked. It only moves production inside the curve.' },
        { k: 'pt', name: 'The point for today', bx: 3.2, by: 4.9, ok: 'Point U is INSIDE the PPC: with jobless workers, the country makes less than it could.', bad: 'With unemployment, production is INSIDE the PPC, not on it. A point on the curve means every resource is used fully and efficiently.' }
      ],
      draw: function (p, b) {
        p.axes(b.ax ? 'Price' : 'Robots', b.ax ? 'Quantity' : 'Pizzas');
        var f = b.shape ? function (q) { return 10 - 10 * q / 9; } : ppcF;
        p.fn(f, 0, 9, C.d, 'PPC', { labAt: 30, lx: 8, ly: -4 });
        if (b.shift) { p.fn(function (q) { return 0.75 * f(q / 0.75); }, 0, 6.75, C.s, 'PPC after job losses', { labAt: 10, lx: 6, ly: 16, dash: true }); }
        if (b.pt) p.dot(5.4, f(5.4), 'U', '#ffe14d', 8, -8); else p.dot(3.4, 3.6, 'U (today)', '#ffe14d', 8, -8);
      } },
    { id: 'sd', u: 2, g: 'sd-d-up', title: 'A popular video makes many more teens want electric scooters. Nothing changes for scooter makers.', ask: 'Show the scooter market after the video.', ex: [],
      parts: [
        { k: 'ax', name: 'The axes', bx: 2.4, by: 10.6, ok: 'Price is on the vertical axis and Quantity on the horizontal axis.', bad: 'The axes are switched. In AP Micro, Price always goes on the vertical axis and Quantity on the horizontal axis.' },
        { k: 'dir', name: 'Which way demand shifted', bx: 7.6, by: 5.4, ok: 'More buyers want scooters at every price, so demand shifts RIGHT (D₁ to D₂).', bad: 'More people want scooters, so demand shifts RIGHT, not left. Left would mean buyers want fewer at every price.' },
        { k: 'sup', name: 'The supply curve', bx: 7.8, by: 9.7, ok: 'Supply stays put. The video changes buyers, not makers.', bad: 'Supply should NOT move. Nothing changed for scooter makers. A change in price moves along the supply curve; it doesn’t shift it.' },
        { k: 'lab', name: 'The new equilibrium labels', bx: 5.7, by: 0.9, ok: 'The new price P₂ and quantity Q₂ are marked where D₂ crosses S, so the change is easy to see.', bad: 'The new equilibrium has no labels. On the AP exam, mark the new price and quantity (P₂ and Q₂) on the axes, or you lose the point.' }
      ],
      draw: function (p, b) {
        p.axes(b.ax ? 'Quantity' : 'Price', b.ax ? 'Price' : 'Quantity');
        var d2 = b.dir ? -2 : 2, s2 = b.sup ? -2 : 0;
        p.fn(function (q) { return 9 - q; }, 0, 9, C.d, 'D₁', { labAt: 59, lx: 4 });
        p.fn(function (q) { return 9 + d2 - q; }, 0, Math.min(9.8, 9 + d2), C.d, 'D₂', { labAt: 59, lx: 4, dash: true });
        p.fn(function (q) { return 1 + q * 0.9; }, 0, 9.5, C.s, 'S₁', { labAt: 59, lx: 4 });
        if (s2) p.fn(function (q) { return 1 + (q - s2) * 0.9; }, 2, 9.8, C.s, 'S₂', { labAt: 59, lx: 4, dash: true });
        var q1 = 8 / 1.9, p1 = 9 - q1; p.guide(q1, p1, 'Q₁', 'P₁');
        var q2 = (8 + d2 + 0.9 * s2) / 1.9, p2 = 9 + d2 - q2;
        if (b.lab) p.dot(q2, p2, '', '#fff'); else p.guide(q2, p2, 'Q₂', 'P₂');
      } },
    { id: 'firm', u: 3, g: 'pc-profit', title: 'A firm in a perfectly competitive market. The market price is $7.', ask: 'Show the firm’s profit-maximizing quantity and its profit.', ymax: 12, ex: [['q', 'prof']],
      parts: [
        { k: 'dem', name: 'The firm’s demand curve', bx: 0.9, by: 7.9, ok: 'In perfect competition the firm is a price taker: its demand is a flat line at the market price, P = MR = D.', bad: 'A perfectly competitive firm is a price taker, so its demand is a FLAT line at the market price, not a downward-sloping curve. A sloped demand is for a monopoly or monopolistic competition.' },
        { k: 'atc', name: 'Where MC crosses ATC', bx: 5.1, by: 3.5, ok: 'MC crosses ATC at the lowest point of ATC. When MC is below ATC it pulls the average down; above, it pulls it up.', bad: 'MC must cross ATC at ATC’s LOWEST point. Here it crosses on the way down. Any time MC is below ATC, ATC is still falling.' },
        { k: 'q', name: 'The quantity it makes (q*)', bx: 7.7, by: 0.9, ok: 'q* is where MR = MC (the price line meets MC), at 7 units.', bad: 'The firm makes the quantity where MR = MC, not where ATC is lowest. Profit is highest where the last unit’s extra revenue equals its extra cost.' },
        { k: 'prof', name: 'The shaded profit', bx: 0.9, by: 6.1, ok: 'Profit is the rectangle between the price and ATC, at q*: (P − ATC) × q.', bad: 'The shading goes all the way down to zero. That rectangle is total REVENUE (P × q). Profit is only the part between the price and ATC.' }
      ],
      draw: function (p, b) {
        p.axes('Price and cost', 'Quantity');
        var atc = b.atc ? function (q) { var t = q - 1.5; return t / 2 + 12.5 / t; } : function (q) { return q / 2 + 12.5 / q; };
        var q = b.q ? (b.atc ? 6.5 : 5) : 7, a = atc(q);
        if (b.prof) p.area([[0, 7], [q, 7], [q, 0], [0, 0]], 'rgba(62,207,142,.28)'); else p.area([[0, 7], [q, 7], [q, a], [0, a]], 'rgba(62,207,142,.38)');
        p.text(q / 2, b.prof ? 3 : (7 + a) / 2 - 0.2, 'Profit', '#fff', 'middle', 12);
        p.fn(function (x) { return x; }, 0.6, 9.8, C.mc, 'MC', { labAt: 59, lx: 4 });
        p.fn(atc, b.atc ? 2.6 : 1.5, 9.8, C.atc, 'ATC', { labAt: 59, lx: 4 });
        if (b.dem) p.fn(function (x) { return 11 - 0.6 * x; }, 0, 9.8, C.d, 'D', { labAt: 59, lx: 4 }); else p.line(0, 7, 9.8, 7, C.p, 'P = MR = D', { lx: -96, ly: -6 });
        p.vguide(q, b.dem ? 11 - 0.6 * q : 7, 'q*');
      } },
    { id: 'mono', u: 4, g: 'monopoly', title: 'A monopoly with a constant marginal cost of $2.', ask: 'Show its price, its quantity, and the deadweight loss.', ex: [['q', 'pr'], ['q', 'dwl']],
      parts: [
        { k: 'mr', name: 'The MR curve', bx: 4.6, by: 0.6, ok: 'MR starts at the same point as demand and falls twice as fast, so it hits the axis halfway to demand’s end.', bad: 'MR must start at the SAME point as demand and fall twice as fast. Here it runs parallel to demand, starting lower, which is wrong for a single-price monopoly with a straight-line demand curve.' },
        { k: 'q', name: 'The monopoly quantity (Qm)', bx: 2.9, by: 0.8, ok: 'Qm is where MR = MC: 4 units.', bad: 'Qm is where MR = MC. This mark is where DEMAND meets MC, which is the efficient amount, not what a monopoly makes.' },
        { k: 'pr', name: 'The monopoly price (Pm)', bx: -0.9, by: 4.0, ok: 'From Qm, go straight UP to demand for the price: $6.', bad: 'The price is read UP on the demand curve, not at the height where MR = MC. $2 is the marginal cost, not what buyers pay.' },
        { k: 'dwl', name: 'The shaded deadweight loss', bx: 4.6, by: 4.8, ok: 'DWL is the triangle between demand and MC, from Qm out to where demand meets MC.', bad: 'Deadweight loss is to the RIGHT of Qm: the units buyers value above MC that are never made. This shading is part of the monopoly’s profit and buyers’ surplus.' }
      ],
      draw: function (p, b) {
        p.axes('Price', 'Quantity');
        if (b.dwl) p.area([[0, 6], [4, 6], [4, 2], [0, 2]], 'rgba(255,225,77,.3)'); else p.area([[4, 6], [8, 2], [4, 2]], 'rgba(255,225,77,.35)');
        p.text(b.dwl ? 2 : 5.3, 3.4, 'DWL', '#fff', 'middle', 12);
        p.fn(function (q) { return 10 - q; }, 0, 10, C.d, 'D', { labAt: 59, lx: 4 });
        if (b.mr) p.fn(function (q) { return 6 - q; }, 0, 6, C.mr, 'MR', { labAt: 59, lx: 4 }); else p.fn(function (q) { return 10 - 2 * q; }, 0, 5, C.mr, 'MR', { labAt: 59, lx: 4 });
        p.line(0, 2, 9.5, 2, C.mc, 'MC', { lx: 4, ly: 4 });
        var q = b.q ? 8 : 4, pr = b.pr ? 2 : 10 - q;
        if (b.pr) { p.vguide(q, 10 - q, 'Qm'); p.hguide(q, 2, 'Pm'); p.dot(q, 2, ''); } else p.guide(q, pr, 'Qm', 'Pm');
      } },
    { id: 'mpsy', u: 5, g: 'monopsony', title: 'A town has only one big employer, so it is a monopsony in the labor market.', ask: 'Show how many workers it hires and the wage it pays.', ex: [['L', 'w']],
      parts: [
        { k: 'ax', name: 'The axes', bx: 2.4, by: 10.6, ok: 'A labor market shows the Wage and the Number of workers.', bad: 'This is a labor market, so the axes are Wage and Number of workers, not Price and Quantity of the product.' },
        { k: 'mfc', name: 'The MFC curve', bx: 4.5, by: 10.4, ok: 'MFC (marginal factor cost) starts where supply starts and rises twice as fast: to hire one more worker, the firm must raise the wage for everyone.', bad: 'MFC must start at the SAME point as labor supply and rise twice as fast. Each new hire raises the wage for everyone, so the gap between MFC and the wage grows as the firm hires more. A parallel line misses that.' },
        { k: 'L', name: 'The number hired', bx: 3.0, by: 0.8, ok: 'It hires where MRP = MFC: 4 workers.', bad: 'A monopsony hires where MRP = MFC. This mark is where MRP meets SUPPLY, which is what a competitive labor market would hire.' },
        { k: 'w', name: 'The wage', bx: -0.9, by: 5.0, ok: 'From the hiring point, go DOWN to the supply curve for the wage: $4.', bad: 'The wage is read DOWN on the labor supply curve, not at the height where MRP = MFC. Workers only need $4 to supply 4 workers.' }
      ],
      draw: function (p, b) {
        p.axes(b.ax ? 'Price' : 'Wage', b.ax ? 'Quantity' : 'Number of workers');
        p.fn(function (l) { return 12 - l; }, 0, 10, C.d, 'MRP = D', { labAt: 59, lx: -40, ly: -12 });
        p.fn(function (l) { return l; }, 0, 9.8, C.s, 'S', { labAt: 59, lx: 4 });
        if (b.mfc) p.fn(function (l) { return l + 4; }, 0, 6.6, C.mc, 'MFC', { labAt: 59, lx: 4 }); else p.fn(function (l) { return 2 * l; }, 0, 5.4, C.mc, 'MFC', { labAt: 59, lx: 4 });
        var L = b.L ? 6 : 4, w = b.w ? 12 - L : L;
        p.vguide(L, Math.max(12 - L, L), 'L'); p.hguide(L, w, 'W'); p.dot(L, w, '');
      } },
    { id: 'ext', u: 6, g: 'ext-neg', title: 'A factory’s smoke harms neighbors: $2 of harm for every unit it makes.', ask: 'Show the market amount, the amount best for society, and the deadweight loss.', ex: [],
      parts: [
        { k: 'fix', name: 'The policy to fix it', bx: 4.0, by: 9.4, ok: 'A $2 per-unit TAX equal to the harm moves the firm’s cost up to MSC, so the market makes Q*.', bad: 'A SUBSIDY would lower the firm’s cost and make even more. Too much is made, so the fix is a per-unit TAX equal to the $2 of harm.' },
        { k: 'lab', name: 'The labels Qm and Q*', bx: 5.9, by: 0.9, ok: 'The market makes Qm, where demand meets the firm’s own cost (MPC). The best amount for society, Q*, is smaller, where demand meets MSC.', bad: 'The labels are switched. The market ignores the harm, so it makes MORE (Qm, where demand meets MPC). Q*, the best amount for society, is smaller.' },
        { k: 'dwl', name: 'The shaded deadweight loss', bx: 5.8, by: 6.2, ok: 'DWL is the triangle between MSC and demand, from Q* to Qm: units whose social cost is more than they’re worth.', bad: 'DWL comes from the EXTRA units the market makes beyond Q*, so it sits between MSC and demand, from Q* to Qm, pointing back toward Q*.' }
      ],
      draw: function (p, b) {
        p.axes('Price', 'Quantity');
        if (b.dwl) p.area([[4, 6], [5, 5], [4, 4]], 'rgba(255,225,77,.38)'); else p.area([[4, 6], [5, 7], [5, 5]], 'rgba(255,225,77,.38)');
        p.fn(function (q) { return 10 - q; }, 0, 10, C.d, 'D = MSB', { labAt: 59, lx: 4 });
        p.fn(function (q) { return q; }, 0, 10, C.s, 'S = MPC', { labAt: 59, lx: 4 });
        p.fn(function (q) { return q + 2; }, 0, 8, C.soc, 'MSC', { labAt: 59, lx: 4 }); p.text(4, 8.4, b.fix ? 'Fix: a $2 per-unit subsidy' : 'Fix: a $2 per-unit tax', '#ffe14d', 'middle', 12);
        p.vguide(5, 5, b.lab ? 'Q*' : 'Qm'); p.vguide(4, 6, b.lab ? 'Qm' : 'Q*');
      } }
  ];
  function inPickBad(cs) {
    var ks = cs.parts.map(function (x) { return x.k; }), r = Math.random(), n = r < 0.2 ? 0 : r < 0.62 ? 1 : 2;
    for (var tries = 0; tries < 40; tries++) {
      var pick = ks.slice().sort(function () { return Math.random() - 0.5; }).slice(0, n);
      if (!cs.ex.some(function (e) { return pick.indexOf(e[0]) >= 0 && pick.indexOf(e[1]) >= 0; })) return pick;
    }
    return ks.slice(0, Math.min(n, 1));
  }
  function inDraw(cs, bad, flags, show) {
    var b = {}; bad.forEach(function (k) { b[k] = 1; });
    var p = Plot({ w: 440, h: 340, ymax: cs.ymax }); cs.draw(p, b);
    cs.parts.forEach(function (pt, i) {
      var L = String.fromCharCode(65 + i), on = flags[pt.k], isBad = bad.indexOf(pt.k) >= 0;
      var col = show ? (isBad ? IN_BAD : IN_OK) : (on ? IN_BAD : '#a685f2');
      var x = p.X(pt.bx), y = p.Y(typeof pt.by === 'function' ? pt.by(b) : pt.by);
      p.raw('<g class="tap" data-k="' + pt.k + '" style="cursor:pointer"><circle cx="' + x + '" cy="' + y + '" r="12" fill="' + col + '" stroke="#fff" stroke-width="1.5"/><text x="' + x + '" y="' + (y + 4.5) + '" fill="#10131a" font-size="13" font-weight="800" text-anchor="middle">' + L + '</text></g>');
    });
    return p;
  }
  function inspectRender(el, it, done, opts) {
    var test = opts && opts.test, cs = INSPECT.filter(function (c) { return c.id === it.cs; })[0], flags = {}, locked = false;
    var intro = 'Your classmate drew this graph. ' + cs.title + ' ' + cs.ask + ' Flag every part that is wrong. Some graphs have no mistakes.';
    el.innerHTML = '<div class="qtxt">🔍 ' + esc(cs.title) + ' <b>' + esc(cs.ask) + '</b> ' + MI.ui.sayBtn(intro) + '</div><p class="lead">A classmate drew this graph. Tap a letter (or its button) to flag a part as a mistake. Some graphs have no mistakes at all.</p><div class="gwrap mvg tapg"></div><div class="inparts"></div><div class="actions"><button class="btn primary inchk">Check my inspection</button></div><div class="fb"></div>';
    var box = el.querySelector('.mvg'), list = el.querySelector('.inparts'), chk = el.querySelector('.inchk');
    function paint() {
      var p = inDraw(cs, it.bad, flags, false); box.innerHTML = svg(p.html(), p.W, p.H, 'A classmate’s graph to inspect');
      list.innerHTML = cs.parts.map(function (pt, i) { var on = !!flags[pt.k]; return '<button class="btn inrow' + (on ? ' on' : '') + '" data-k="' + pt.k + '" aria-pressed="' + on + '" style="display:block;width:100%;text-align:left;margin:6px 0;' + (on ? 'border-color:' + IN_BAD + ';background:rgba(255,107,107,.15)' : '') + '"><b>' + String.fromCharCode(65 + i) + '</b> · ' + esc(pt.name) + ' <span style="float:right">' + (on ? '🚩 Mistake' : '👍 Looks right') + '</span></button>'; }).join('');
      var n = Object.keys(flags).filter(function (k) { return flags[k]; }).length;
      chk.textContent = n ? 'Check my inspection (' + n + ' flagged)' : 'Check: I found no mistakes';
    }
    function tog(k) { if (locked || !k) return; flags[k] = !flags[k]; paint(); }
    box.addEventListener('click', function (e) { var t = e.target.closest('.tap'); if (t) tog(t.dataset.k); });
    list.addEventListener('click', function (e) { var t = e.target.closest('.inrow'); if (t) tog(t.dataset.k); });
    paint();
    chk.addEventListener('click', function () {
      if (locked) return; locked = true; chk.disabled = true;
      var miss = 0, wrongFlag = 0;
      var rows = cs.parts.map(function (pt, i) {
        var isBad = it.bad.indexOf(pt.k) >= 0, f = !!flags[pt.k], L = String.fromCharCode(65 + i);
        if (isBad && !f) miss++; if (!isBad && f) wrongFlag++;
        var tag = isBad ? (f ? '✅ <b>Caught it!</b>' : '❌ <b>Missed this mistake.</b>') : (f ? '❌ <b>This part was right.</b>' : '✅ Right: it was fine.');
        return '<li style="margin:6px 0"><b>' + L + ' · ' + esc(pt.name) + ':</b> ' + tag + ' ' + (isBad ? pt.bad : pt.ok) + '</li>';
      });
      var ok = !miss && !wrongFlag, c = { t: ok ? 'Inspection right' : 'Inspection not quite', ok: ok, why: '' };
      if (test) { done(ok, c); return; }
      box.classList.add('done');
      var p = inDraw(cs, it.bad, flags, true); box.innerHTML = svg(p.html(), p.W, p.H, 'The classmate’s graph, checked');
      list.innerHTML = '';
      var head = ok ? (it.bad.length ? '✅ <b>Great inspecting!</b> You found every mistake and left the right parts alone.' : '✅ <b>Right!</b> This graph had no mistakes. Leaving a correct graph alone is a skill too.') : '❌ <b>Not quite.</b> ' + (it.bad.length ? 'This graph had ' + it.bad.length + ' mistake' + (it.bad.length > 1 ? 's' : '') + '.' : 'This graph had no mistakes.') + (miss ? ' You missed ' + miss + '.' : '') + (wrongFlag ? ' You flagged ' + wrongFlag + ' part' + (wrongFlag > 1 ? 's' : '') + ' that ' + (wrongFlag > 1 ? 'were' : 'was') + ' right.' : '');
      var sayText = cs.parts.map(function (pt) { return pt.name + ': ' + (it.bad.indexOf(pt.k) >= 0 ? pt.bad : pt.ok); }).join(' ');
      var fixed = '';
      if (it.bad.length) { var q = inDraw(cs, [], {}, true); fixed = '<div class="small" style="margin-top:10px">📊 The graph drawn correctly:</div><div class="gwrap small-g">' + svg(q.html(), q.W, q.H, 'The correct graph') + '</div>'; }
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + head + ' ' + MI.ui.sayBtn(sayText) + '<ul style="margin:8px 0 0;padding-left:18px">' + rows.join('') + '</ul></div>' + fixed + '<a class="small glink" href="#graph/' + cs.g + '">🎛️ Play with this graph</a>';
      done(ok, c);
    });
  }
  MI.tryit.inspectDrill = {
    name: 'Graph Inspector', icon: '🔍', blurb: 'A classmate drew a graph. Find every mistake (labels, shifts, shading, the wrong curve), and leave the right parts alone. Some graphs are perfect.',
    make: function (u, n) {
      var list = INSPECT.filter(function (c) { return !u || c.u === u; }), out = [], last = '';
      if (!list.length) return [];
      for (var i = 0; i < n; i++) {
        if (i % list.length === 0) list.sort(function () { return Math.random() - 0.5; });
        var cs = list[i % list.length], bad = inPickBad(cs), key = cs.id + bad.slice().sort().join();
        if (key === last) bad = inPickBad(cs); last = cs.id + bad.slice().sort().join();
        out.push({ u: cs.u, render: inspectRender, cs: cs.id, bad: bad, dk: 'inspect', q: esc('🔍 ' + cs.title + ' ' + cs.ask), ch: [{ t: bad.length ? 'Mistakes: ' + bad.map(function (k) { return cs.parts.filter(function (x) { return x.k === k; })[0].name; }).join('; ') : 'No mistakes', ok: true, why: '' }] });
      }
      return out;
    },
    count: function (u) { return INSPECT.filter(function (c) { return !u || c.u === u; }).length * 4; }
  };

  /* ---------- Market and firm (Unit 3): one event, the market graph and one firm side by side, short run to long run ---------- */
  var MF_MC = function (q) { return 0.15 * q * q - 1.2 * q + 4; }, MF_AVC = function (q) { return 0.05 * q * q - 0.6 * q + 4; };
  var MF_Q0 = (1.2 + Math.sqrt(1.44 + 0.6)) / 0.3, MF_F = (5 - MF_AVC(MF_Q0)) * MF_Q0;
  var MF_ATC = function (q) { return MF_AVC(q) + MF_F / q; };
  function mfQ(P) { return (1.2 + Math.sqrt(1.44 - 0.6 * (4 - P))) / 0.3; }
  var MF_STORIES = [
    ['up', 'bagels', 'a bagel shop', 'A health report says bagels are a great breakfast, and many more people want them.'],
    ['up', 'tomatoes', 'a tomato farm', 'A salsa recipe goes viral, and many more people want tomatoes.'],
    ['up', 'phone cases', 'a phone-case maker', 'A popular new phone comes out, and everyone who buys one wants a case.'],
    ['up', 'sunscreen', 'a sunscreen maker', 'The summer is extra hot and sunny, and many more people want sunscreen.'],
    ['down', 'bagels', 'a bagel shop', 'Cream cheese, which people eat with bagels, gets much more expensive.'],
    ['down', 'tomatoes', 'a tomato farm', 'A false rumor scares people away from eating tomatoes.'],
    ['down', 'phone cases', 'a phone-case maker', 'New phones come with a tough shell built in, so fewer people want a case.'],
    ['down', 'sunscreen', 'a sunscreen maker', 'The summer is cool and rainy, and fewer people want sunscreen.']
  ];
  function mfRender(el, it, done, opts) {
    var test = opts && opts.test, up = it.dir === 'up', P2 = up ? 7 : 4, stage = 0, firstTry = [], fy = 5, FP, locked = false, dragOn = false;
    var m2 = function (v) { return '$' + v.toFixed(2); };
    el.innerHTML = '<div class="qtxt">' + esc(it.ev) + ' ' + MI.ui.sayBtn(it.ev) + '</div><p class="lead">Left: the whole market for ' + esc(it.good) + '. Right: ' + esc(it.firm) + ', one of many small firms in perfect competition. They start in long-run equilibrium at $5. Assume a constant-cost industry (costs don’t change as firms enter or leave).</p>' +
      '<div class="mfrow" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center"><div style="flex:1 1 280px;max-width:360px"><div class="small" style="text-align:center;font-weight:700">🏬 The market</div><div class="gwrap small-g mfm"></div></div><div style="flex:1 1 280px;max-width:360px"><div class="small" style="text-align:center;font-weight:700">🏪 One firm</div><div class="gwrap small-g mff" style="touch-action:none"></div></div></div>' +
      '<div class="mfstep" style="margin-top:10px"></div><div class="fb"></div>';
    var mb = el.querySelector('.mfm'), fb = el.querySelector('.mff'), sb = el.querySelector('.mfstep'), fbk = el.querySelector('.fb');
    function drawMarket() {
      var p = Plot({ w: 320, h: 270, xmax: 20, ymax: 10 });
      p.axes('Price', 'Quantity (thousands)');
      p.fn(function (q) { return 9 - q / 2; }, 0, 18, C.d, 'D₁', { labAt: 59, lx: 4, ly: up ? 4 : 14 });
      p.fn(function (q) { return q / 2 + 1; }, 0, 18, C.s, 'S₁', { labAt: 59, lx: 4 });
      if (stage >= 1) {
        p.fn(function (q) { return (up ? 13 : 7) - q / 2; }, 0, up ? 20 : 14, C.d, 'D₂', { labAt: 59, lx: 4, dash: true });
        var q2 = up ? 12 : 6; p.guide(q2, P2, '', 'P₂ ' + m2(P2).replace('.00', '')); p.dot(q2, P2, '');
      }
      if (stage >= 4) {
        p.fn(function (q) { return q / 2 + (up ? -3 : 3); }, up ? 6 : 0, up ? 20 : 14, C.s, 'S₂', { labAt: 59, lx: 4, dash: true });
        p.dot(up ? 16 : 4, 5, 'LR', '#3ecf8e', 6, -8);
      }
      p.hguide(8, 5, '$5'); p.dot(8, 5, '');
      mb.innerHTML = svg(p.html(), p.W, p.H, 'The market for ' + it.good);
    }
    function drawFirm() {
      var p = Plot({ w: 320, h: 270, xmax: 12, ymax: 10 }); FP = p;
      p.axes('Price, cost', 'Quantity (q)');
      var P = dragOn ? fy : stage >= 4 ? 5 : stage >= 2 ? P2 : 5, q = mfQ(P);
      if (stage === 3) { var a = MF_ATC(q); p.area([[0, P], [q, P], [q, a], [0, a]], up ? 'rgba(62,207,142,.4)' : 'rgba(255,107,107,.4)'); p.text(q / 2, (P + a) / 2 - 0.15, up ? 'Profit' : 'Loss', '#fff', 'middle', 11); }
      p.fn(MF_MC, 1.2, 11.39, C.mc, 'MC', { labAt: 59, lx: 4 });
      p.fn(MF_ATC, 2.6, 12, C.atc, 'ATC', { labAt: 59, lx: -30, ly: -6 });
      p.fn(MF_AVC, 0.5, 12, C.avc, 'AVC', { labAt: 59, lx: -32, ly: 14 });
      p.dot(6, MF_AVC(6), 'min AVC $2.20', C.avc, -44, 28);
      if (dragOn) { p.line(0, P, 12, P, '#ffe14d', '', { w: 3.5 }); p.text(0.3, P + (P > 9 ? -0.5 : 0.3), 'P = MR = D  ' + m2(P), '#ffe14d', 'start', 11); }
      else { p.line(0, P, 12, P, C.p, ''); p.text(0.3, P + (stage === 3 && !up ? -0.6 : 0.3), 'P = MR = D', C.p, 'start', 11); p.vguide(q, P, 'q ≈ ' + q.toFixed(1)); }
      fb.innerHTML = svg(p.html(), p.W, p.H, 'One firm’s cost curves and price');
    }
    function draw() { drawMarket(); drawFirm(); }
    var STEPS = [
      { q: 'Step 1 of 4: What happens in the MARKET?', ch: [['dr', 'Market demand shifts right'], ['dl', 'Market demand shifts left'], ['sr', 'Market supply shifts right'], ['sl', 'Market supply shifts left']], ans: up ? 'dr' : 'dl',
        why: function () { return (up ? 'More buyers want ' + it.good + ' at every price, so market DEMAND shifts RIGHT.' : 'Fewer buyers want ' + it.good + ' at every price, so market DEMAND shifts LEFT.') + ' Supply doesn’t shift yet: nothing changed for sellers. The market price ' + (up ? 'rises' : 'falls') + ' from $5 to ' + m2(P2) + '.'; } },
      { drag: true, q: 'Step 2 of 4: The firm is a price taker. Drag its yellow price line (or use the buttons) to its new price.',
        why: function () { return 'A perfectly competitive firm takes the MARKET price, so its price line (P = MR = D) moves to the new market price, ' + m2(P2) + '. The firm’s line is flat because it can sell all it wants at that price.'; } },
      { q: 'Step 3 of 4: In the short run, how is the firm doing?', ch: [['profit', 'It earns an economic profit'], ['loss', 'It takes a loss but keeps producing'], ['zero', 'It earns zero economic profit'], ['shut', 'It shuts down']], ans: up ? 'profit' : 'loss',
        why: function () { return up ? 'At $7 the firm makes more (where P = MR = MC, about 10 units). The price is ABOVE ATC there, so it earns an economic profit: the green rectangle.' : 'At $4 the firm makes less (where P = MR = MC, 8 units). The price is BELOW ATC there, so it takes a loss (the red rectangle). But $4 is above the lowest AVC ($2.20), so it keeps producing in the short run: it covers its variable costs and part of its fixed cost.'; } },
      { q: 'Step 4 of 4: What happens in the LONG RUN?', ch: [['in', 'Firms enter; market supply shifts right'], ['out', 'Firms leave; market supply shifts left'], ['none', 'Nothing: the ' + (up ? 'profit' : 'loss') + ' lasts'], ['dback', 'Market demand shifts back']], ans: up ? 'in' : 'out',
        why: function () { return up ? 'Economic profit attracts NEW firms. Entry shifts market SUPPLY RIGHT until the price falls back to the lowest ATC ($5). Each firm is back to zero economic profit, making about 8.8 units. The market sells more in total because there are more firms.' : 'Losses make some firms LEAVE. Exit shifts market SUPPLY LEFT until the price rises back to the lowest ATC ($5). The firms that stay are back to zero economic profit, making about 8.8 units. The market sells less in total because there are fewer firms.'; } }
    ];
    function showStep() {
      var s = STEPS[stage];
      if (!s) { finish(); return; }
      if (s.drag) {
        dragOn = true; drawFirm();
        sb.innerHTML = '<div class="qtxt" style="font-size:1rem">' + esc(s.q) + ' ' + MI.ui.sayBtn(s.q) + '</div><div class="mvbtn"><span><b>Firm’s price</b> <button class="chipbtn" data-y="0.5">▲ Up</button><button class="chipbtn" data-y="-0.5">▼ Down</button></span></div><div class="actions"><button class="btn primary mfchk">Check the firm’s price</button></div>';
        sb.querySelectorAll('[data-y]').forEach(function (b) { b.onclick = function () { if (locked) return; fy = Math.max(0.5, Math.min(9.5, fy + +b.dataset.y)); drawFirm(); }; });
        sb.querySelector('.mfchk').onclick = function () { answer(Math.abs(fy - P2) <= 0.25, 'You set ' + m2(fy) + '.'); };
      } else {
        sb.innerHTML = '<div class="qtxt" style="font-size:1rem">' + esc(s.q) + ' ' + MI.ui.sayBtn(s.q) + '</div><div class="choices">' + (stage === 0 ? s.ch.slice().sort(function () { return Math.random() - 0.5; }) : s.ch).map(function (c, i) { return '<button class="choice mfc" data-k="' + c[0] + '"><b>' + 'ABCD'[i] + '</b><span>' + esc(c[1]) + '</span></button>'; }).join('') + '</div>';
        sb.querySelectorAll('.mfc').forEach(function (b) { b.onclick = function () { if (locked) return; sb.querySelectorAll('.mfc').forEach(function (x) { x.disabled = true; if (!test && x.dataset.k === s.ans) x.classList.add('right'); }); if (test) b.style.borderColor = 'var(--purple)'; else if (b.dataset.k !== s.ans) b.classList.add('wrong'); answer(b.dataset.k === s.ans, 'You picked: ' + b.querySelector('span').textContent + '.'); }; });
      }
    }
    function answer(ok, said) {
      locked = true; firstTry.push(ok); var s = STEPS[stage];
      if (s.drag) { fy = P2; dragOn = false; sb.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); }
      stage++; draw();
      var why = s.why();
      fbk.innerHTML = test ? '' : '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Right!</b> ' : '❌ <b>Not quite.</b> ' + esc(said) + ' ') + why + ' ' + MI.ui.sayBtn(why) + '</div>';
      var last = stage >= STEPS.length;
      fbk.insertAdjacentHTML('beforeend', '<div class="actions"><button class="btn primary mfnext">' + (last ? 'See how I did' : 'Next step →') + '</button></div>');
      fbk.querySelector('.mfnext').onclick = function () { locked = false; fbk.innerHTML = ''; showStep(); };
    }
    function finish() {
      var ok = firstTry.every(Boolean), n = firstTry.filter(Boolean).length, c = { t: n + ' of 4 steps right', ok: ok, why: '' };
      sb.innerHTML = '';
      if (test) { done(ok, c); return; }
      var sum = up ? 'The whole story: demand rises → price rises → firms profit → new firms enter → supply rises → price falls back to min ATC, with zero economic profit again.' : 'The whole story: demand falls → price falls → firms take losses → some firms leave → supply falls → price rises back to min ATC, with zero economic profit again.';
      fbk.innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>All 4 steps right!</b> ' : '❌ <b>' + n + ' of 4 steps right.</b> ') + sum + ' ' + MI.ui.sayBtn(sum) + '</div><a class="small glink" href="#graph/pc-lr">🎛️ Play with this graph</a>';
      done(ok, c);
    }
    var drag = null;
    function ptY(e) { var r = fb.querySelector('svg').getBoundingClientRect(), sy = (e.clientY - r.top) * FP.H / r.height; return (sy - FP.Y(0)) * 10 / (FP.Y(10) - FP.Y(0)); }
    fb.addEventListener('pointerdown', function (e) { if (!dragOn || locked) return; var a = ptY(e); if (Math.abs(a - fy) > 0.9) return; drag = { a: a, y: fy }; fb.setPointerCapture(e.pointerId); e.preventDefault(); });
    fb.addEventListener('pointermove', function (e) { if (!drag) return; fy = Math.max(0.5, Math.min(9.5, Math.round((drag.y + ptY(e) - drag.a) * 4) / 4)); drawFirm(); });
    function upd() { drag = null; } fb.addEventListener('pointerup', upd); fb.addEventListener('pointercancel', upd);
    draw(); showStep();
  }
  MI.tryit.mfDrill = {
    name: 'Market and firm', icon: '🏪', blurb: 'One event, two graphs side by side: shift the market, move the firm’s price, judge its profit, then play out the long run.',
    make: function (u, n) {
      if (u && u !== 3) return [];
      var list = MF_STORIES.slice().sort(function () { return Math.random() - 0.5; }), out = [];
      for (var i = 0; i < n; i++) { var x = list[i % list.length]; out.push({ u: 3, render: mfRender, dir: x[0], good: x[1], firm: x[2], ev: x[3], dk: 'mktfirm', q: esc(x[3]), ch: [{ t: 'Demand ' + (x[0] === 'up' ? 'right, profit, firms enter' : 'left, loss, firms leave'), ok: true, why: '' }] }); }
      return out;
    },
    count: function (u) { return !u || u === 3 ? MF_STORIES.length : 0; }
  };

  /* ---------- Spend It Wisely (Unit 1): fill a basket to get the most total utility for a budget (MU per dollar) ---------- */
  var SPEND = [
    { at: 'at a food truck', B: 10, g: [['🍕', 'pizza slice', 'pizza slices', 2, [16, 12, 10, 8, 4, 2]], ['🥤', 'soda', 'sodas', 1, [9, 8, 6, 5, 4, 2]]] },
    { at: 'at the county fair', B: 12, g: [['🎟️', 'ride ticket', 'ride tickets', 3, [30, 24, 18, 15, 9, 3]], ['🧁', 'cupcake', 'cupcakes', 1, [9, 8, 6, 5, 4, 2]]] },
    { at: 'on books and music', B: 12, g: [['📚', 'used book', 'used books', 4, [32, 24, 20, 12, 8, 4]], ['🎵', 'song download', 'song downloads', 1, [10, 8, 7, 6, 5, 2]]] },
    { at: 'at lunch', B: 10, g: [['🌮', 'taco', 'tacos', 3, [18, 15, 12, 9, 6, 3]], ['🍪', 'cookie', 'cookies', 1, [8, 7, 6, 5, 4, 2]]] },
    { at: 'at the mall', B: 16, g: [['🧋', 'bubble tea', 'bubble teas', 4, [36, 28, 20, 12, 8, 4]], ['🎮', 'arcade token', 'arcade tokens', 1, [8, 7, 6, 5, 3, 1]]] },
    { at: 'at the fun park', B: 16, g: [['⛳', 'mini-golf round', 'mini-golf rounds', 4, [40, 32, 24, 16, 8, 4]], ['✨', 'sticker pack', 'sticker packs', 1, [9, 8, 7, 6, 4, 2]]] },
    { at: 'at a clothing sale', B: 24, g: [['🧢', 'cap', 'caps', 6, [48, 42, 30, 18, 12, 6]], ['🧦', 'pair of fun socks', 'pairs of fun socks', 2, [18, 14, 10, 8, 6, 2]]] },
    { at: 'at the bakery', B: 9, g: [['🥯', 'bagel', 'bagels', 2, [16, 12, 10, 6, 4, 2]], ['🧃', 'juice box', 'juice boxes', 1, [7, 6, 5, 3, 2, 1]]] }
  ];
  function spTU(g, n) { var t = 0; for (var i = 0; i < n; i++) t += g[4][i]; return t; }
  function spBest(sc) {
    var best = -1, bx = 0, by = 0, a = sc.g[0], b = sc.g[1];
    for (var x = 0; x <= 6; x++) for (var y = 0; y <= 6; y++) { if (x * a[3] + y * b[3] > sc.B) continue; var t = spTU(a, x) + spTU(b, y); if (t > best) { best = t; bx = x; by = y; } }
    return { x: bx, y: by, tu: best };
  }
  function spRender(el, it, done, opts) {
    var test = opts && opts.test, sc = SPEND[it.si], n = [0, 0], locked = false, best = spBest(sc);
    var cnt = function (g, k) { return k + ' ' + (k === 1 ? g[1] : g[2]); };
    var intro = 'You have $' + sc.B + ' to spend ' + sc.at + '. The tables show the marginal utility (MU): the extra satisfaction, in utils, from each one you buy. Fill your basket to get the MOST total utility without going over $' + sc.B + '.';
    el.innerHTML = '<style>.sptab td,.sptab th{padding:5px 8px;text-align:center}@media (max-width:480px){.sptab{font-size:12px!important}.sptab td,.sptab th{padding:4px 3px}.sptab th:first-child{padding:4px 1px}}</style><div class="qtxt">🛒 ' + esc(intro) + ' ' + MI.ui.sayBtn(intro) + '</div><div class="sprows"></div><div class="spstat" style="margin:10px 0;font-weight:700"></div><div class="actions"><button class="btn primary spchk">Check my basket</button></div><div class="fb"></div>';
    var rows = el.querySelector('.sprows'), stat = el.querySelector('.spstat');
    function spent() { return n[0] * sc.g[0][3] + n[1] * sc.g[1][3]; }
    function table(g, k, show) {
      var h = '<table class="dt sptab" style="margin:6px 0;font-size:15px"><tr><th>' + g[0] + '</th>' + g[4].map(function (v, i) { return '<th>' + (i + 1) + '</th>'; }).join('') + '</tr><tr><th>MU</th>' + g[4].map(function (v, i) { return '<td style="' + (i < n[k] ? 'background:rgba(166,133,242,.35);font-weight:800' : '') + '">' + v + '</td>'; }).join('') + '</tr>';
      if (show) h += '<tr><th>MU/$</th>' + g[4].map(function (v, i) { var inBest = i < (k ? best.y : best.x); return '<td style="' + (inBest ? 'outline:2px solid #3ecf8e;outline-offset:-2px;' : '') + (i < n[k] ? 'background:rgba(166,133,242,.35);' : '') + '">' + (Math.round(v / g[3] * 100) / 100) + '</td>'; }).join('') + '</tr>';
      return h + '</table>';
    }
    function paint(show) {
      rows.innerHTML = sc.g.map(function (g, k) {
        return '<div class="card" style="margin:8px 0;padding:10px 8px"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between"><b style="font-size:17px">' + g[0] + ' ' + esc(g[2].charAt(0).toUpperCase() + g[2].slice(1)) + ': $' + g[3] + ' each</b>' +
          (show ? '<span class="small">You bought ' + n[k] + '</span>' : '<span><button class="chipbtn spb" data-k="' + k + '" data-d="-1" aria-label="One fewer ' + esc(g[1]) + '"' + (n[k] ? '' : ' disabled') + '>−</button> <b style="display:inline-block;min-width:24px;text-align:center">' + n[k] + '</b> <button class="chipbtn spb" data-k="' + k + '" data-d="1" aria-label="One more ' + esc(g[1]) + '"' + (n[k] < 6 && spent() + g[3] <= sc.B ? '' : ' disabled') + '>+</button></span>') +
          '</div><div style="overflow-x:auto">' + table(g, k, show) + '</div></div>';
      }).join('');
      var s = spent(), tu = spTU(sc.g[0], n[0]) + spTU(sc.g[1], n[1]);
      stat.innerHTML = '💵 Spent $' + s + ' of $' + sc.B + ' · left $' + (sc.B - s) + ' · 😊 Total utility: ' + tu + ' utils';
    }
    rows.addEventListener('click', function (e) {
      var b = e.target.closest('.spb'); if (!b || locked || b.disabled) return;
      var k = +b.dataset.k, d = +b.dataset.d, g = sc.g[k];
      if (d > 0 && (n[k] >= 6 || spent() + g[3] > sc.B)) return;
      n[k] = Math.max(0, n[k] + d); paint(false);
    });
    paint(false);
    el.querySelector('.spchk').onclick = function () {
      if (locked) return; locked = true; this.remove();
      var tu = spTU(sc.g[0], n[0]) + spTU(sc.g[1], n[1]), ok = tu === best.tu, c = { t: 'Your basket: ' + cnt(sc.g[0], n[0]) + ' and ' + cnt(sc.g[1], n[1]) + ' (' + tu + ' utils)', ok: ok, why: '' };
      if (test) { paint(true); rows.querySelectorAll('tr:last-child').forEach(function (r) { r.remove(); }); done(ok, c); return; }
      paint(true);
      var a = sc.g[0], b = sc.g[1], r = a[4][best.x - 1] / a[3];
      var rule = 'The best basket is ' + cnt(a, best.x) + ' and ' + cnt(b, best.y) + ' for ' + best.tu + ' utils. Buy each next unit by its MU PER DOLLAR (MU ÷ price), not its MU. At the best basket, the last dollar spent on each good gives the same MU per dollar (' + r + ' = ' + r + '), and all $' + sc.B + ' is spent.';
      var tips = [];
      if (!ok) {
        var left = sc.B - spent();
        var more = sc.g.filter(function (g, k) { return n[k] < 6 && g[3] <= left; }).map(function (g) { var k = sc.g.indexOf(g); return 'another ' + g[1] + ' would have added ' + g[4][n[k]] + ' more utils'; });
        if (more.length) tips.push('You left $' + left + ' unspent: ' + more.join(', and ') + '.');
        [[0, 1], [1, 0]].forEach(function (pr) {
          var g = sc.g[pr[0]], h = sc.g[pr[1]], i = n[pr[0]], j = n[pr[1]];
          if (i > 0 && j < 6 && g[4][i - 1] / g[3] < h[4][j] / h[3]) tips.push('Your last ' + g[1] + ' gave only ' + (Math.round(g[4][i - 1] / g[3] * 100) / 100) + ' utils per dollar, but your next ' + h[1] + ' would have given ' + (Math.round(h[4][j] / h[3] * 100) / 100) + ' per dollar. Swap money toward the ' + h[2] + '.');
        });
        if (n[0] * a[3] + n[1] * b[3] <= sc.B && a[4][0] > b[4][0] && n[0] > best.x) tips.push('A ' + a[1] + ' gives more utils than a ' + b[1] + ', but it also costs ' + a[3] + ' times as much. Compare MU per dollar, not MU.');
      }
      var say = (ok ? 'Right! ' : 'Not quite. Your basket gives ' + tu + ' utils. ') + rule + ' ' + tips.join(' ');
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Best basket!</b> ' : '❌ <b>Not the best.</b> Your basket gives ' + tu + ' utils. ') + rule + ' ' + MI.ui.sayBtn(say) + (tips.length ? '<ul style="margin:8px 0 0;padding-left:18px">' + tips.slice(0, 2).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') + '<div class="small" style="margin-top:6px">Purple = what you bought. Green outline = the best basket.</div></div>';
      done(ok, c);
    };
  }
  MI.tryit.spendDrill = {
    name: 'Spend It Wisely', icon: '🛒', blurb: 'Fill a shopping basket on a budget to get the most total utility. Compare MU per dollar, not just MU.',
    make: function (u, n) {
      if (u && u !== 1) return [];
      var list = SPEND.map(function (x, i) { return i; }).sort(function () { return Math.random() - 0.5; }), out = [];
      for (var i = 0; i < n; i++) { var si = list[i % list.length], sc = SPEND[si], b = spBest(sc); out.push({ u: 1, render: spRender, si: si, dk: 'spend', q: esc('🛒 You have $' + sc.B + ' to spend ' + sc.at + '. Get the most total utility.'), ch: [{ t: 'Best basket: ' + b.x + ' ' + sc.g[0][2] + ' and ' + b.y + ' ' + sc.g[1][2] + ' (' + b.tu + ' utils)', ok: true, why: '' }] }); }
      return out;
    },
    count: function (u) { return !u || u === 1 ? SPEND.length : 0; }
  };

  /* ---------- Explain it (all units): build a 3-part free-response explanation (what, why, rule); hints fade as you go ---------- */
  // each: [unit, situation, ask, [what, ...wrong], [why, ...wrong], [rule, ...wrong]]  (first in each list is right)
  var EXPL = [
    [1, 'A country makes only cars and wheat. It moves more and more workers from farming into car factories.', 'Explain why each extra car costs more wheat than the one before.',
      ['Each extra car costs more and more wheat.', 'Each extra car costs the same amount of wheat.', 'Each extra car costs less wheat than the one before.'],
      ['Resources are not equally good at both goods, so the workers moved last are the best farmers.', 'Workers get lazier as more of them are hired.', 'Cars become more popular, so their price rises.'],
      ['That is increasing opportunity cost, which is why the PPC bows outward.', 'That is why the PPC shifts outward over time.', 'That is why the PPC is a straight line.']],
    [1, 'In one day, Ana can make 10 scarves or 5 hats. Ben can make 4 scarves or 4 hats.', 'Explain who should make the hats.',
      ['Ben should make the hats.', 'Ana should make the hats.', 'They should each make half the hats.'],
      ['Each hat costs Ben only 1 scarf, but it costs Ana 2 scarves.', 'Ana can make more hats in a day than Ben can.', 'Ben is slower at everything, so he should do the easier job.'],
      ['The person with the lower opportunity cost has the comparative advantage.', 'The person with the absolute advantage should make the good.', 'Trade only helps the person who is faster.']],
    [2, 'People eat peanut butter and jelly together. The price of peanut butter rises.', 'Explain what happens to the equilibrium price of jelly.',
      ['The equilibrium price of jelly falls.', 'The equilibrium price of jelly rises.', 'The equilibrium price of jelly stays the same.'],
      ['Jelly is a complement, so the demand for jelly decreases (shifts left).', 'Jelly is a substitute, so the demand for jelly increases.', 'The supply of jelly decreases.'],
      ['With supply unchanged, lower demand means a lower equilibrium price and quantity.', 'A change in demand never changes the price.', 'Lower demand raises the price because sellers need more money.']],
    [2, 'A bus company raises its fares. Riders’ demand for the bus is price inelastic.', 'Explain what happens to the company’s total revenue.',
      ['Total revenue rises.', 'Total revenue falls.', 'Total revenue stays exactly the same.'],
      ['Demand is inelastic, so the percent drop in riders is smaller than the percent rise in price.', 'Fewer people ride, so the company must earn less.', 'Inelastic means riders don’t notice the price at all.'],
      ['When demand is inelastic, price and total revenue move in the same direction.', 'Price and total revenue always move in opposite directions.', 'Total revenue only depends on the number of riders.']],
    [2, 'The city sets a rent ceiling below the equilibrium rent.', 'Explain what happens in the apartment market.',
      ['There is a shortage of apartments.', 'There is a surplus of apartments.', 'Nothing changes in the apartment market.'],
      ['At the lower rent, the quantity demanded rises and the quantity supplied falls.', 'Landlords offer more apartments at a lower rent.', 'The ceiling shifts the demand curve to the left.'],
      ['A binding ceiling (below equilibrium) stops the price from rising to clear the market.', 'A ceiling only matters when it is set above equilibrium.', 'A ceiling always raises the market price.']],
    [2, 'A $1 per-unit tax is put on a medicine. Buyers’ demand for it is very inelastic, and supply is elastic.', 'Explain who pays most of the tax.',
      ['Buyers pay most of the tax.', 'Sellers pay most of the tax, because the government collects it from them.', 'Buyers and sellers always split it exactly in half.'],
      ['Buyers can’t easily cut back, so the price they pay rises by most of the tax.', 'Buyers can easily switch to another medicine.', 'Sellers can’t raise their price at all.'],
      ['The less elastic side of the market bears more of a tax.', 'Whoever the law says pays the tax bears all of it.', 'The more elastic side of the market bears more of a tax.']],
    [3, 'A perfectly competitive bakery gets a per-unit subsidy for each loaf it makes.', 'Explain what happens to its profit-maximizing quantity in the short run.',
      ['Its quantity increases.', 'Its quantity stays the same.', 'Its quantity decreases.'],
      ['The per-unit subsidy lowers its marginal cost (MC shifts down).', 'The bakery gets more money.', 'The subsidy raises the market price of bread.'],
      ['MR = MC now happens at a greater quantity.', 'A firm makes more whenever its total revenue rises.', 'The firm now makes the quantity where ATC is lowest.']],
    [3, 'The rent for a perfectly competitive firm’s shop (a fixed cost) doubles.', 'Explain what happens to its profit-maximizing quantity in the short run.',
      ['Its quantity stays the same.', 'Its quantity falls.', 'Its quantity rises.'],
      ['Rent is a fixed cost, so it doesn’t change marginal cost.', 'Higher costs always mean the firm makes less.', 'Higher rent raises the market price.'],
      ['MR and MC don’t change, so MR = MC is at the same quantity; only profit falls.', 'The firm now makes the quantity where ATC is lowest.', 'The firm must shut down when any cost rises.']],
    [3, 'Firms in a perfectly competitive industry are earning economic profits.', 'Explain what happens to the market price in the long run.',
      ['The market price falls.', 'The market price rises.', 'The market price stays where it is.'],
      ['Profits attract new firms, which shifts market supply to the right.', 'Firms raise their prices to keep their profits.', 'Buyers lose interest, so demand shifts left.'],
      ['Entry continues until price equals minimum ATC and economic profit is zero.', 'Profits last forever because firms are price takers.', 'Entry continues until accounting profit is zero.']],
    [3, 'The market price falls below a perfectly competitive firm’s minimum average variable cost (AVC).', 'Explain what the firm should do in the short run.',
      ['It should shut down (make nothing).', 'It should keep producing to help pay its fixed costs.', 'It should raise its price above the market price.'],
      ['Its revenue would not even cover its variable costs.', 'The price is below ATC.', 'It is losing customers to other firms.'],
      ['Shutting down keeps its loss to just its fixed cost.', 'A firm should shut down whenever it has any loss.', 'A firm should always make the quantity where MR = MC, even below AVC.']],
    [4, 'A single-price monopoly maximizes its profit.', 'Explain why it is not allocatively efficient.',
      ['It makes less than the amount that is best for society.', 'It makes more than the amount that is best for society.', 'It makes exactly the amount that is best for society.'],
      ['It makes the quantity where MR = MC, and its price there (on the demand curve) is above MC.', 'It makes the quantity where demand equals MC.', 'Its ATC is always rising.'],
      ['Allocative efficiency needs P = MC; because P > MC, there is deadweight loss.', 'Allocative efficiency means making the quantity where ATC is lowest.', 'Any firm that earns a profit is inefficient.']],
    [4, 'Two coffee shops each choose a high or a low price. For Shop A, the low price gives a bigger payoff no matter what Shop B does.', 'Explain what Shop A will do.',
      ['Shop A will choose the low price.', 'Shop A will choose the high price to cooperate.', 'Shop A will copy whatever Shop B did last time.'],
      ['Low is better for Shop A whether Shop B picks high or low.', 'Low prices always bring the most customers.', 'Shop B will surely pick high.'],
      ['A strategy that is best no matter what the other player does is a dominant strategy.', 'Players always choose the outcome with the biggest total payoff for both.', 'Every game has a dominant strategy for every player.']],
    [5, 'A new machine makes each factory worker more productive. The price of the product doesn’t change.', 'Explain what happens to the demand for these workers.',
      ['The demand for these workers increases (shifts right).', 'The demand for these workers decreases.', 'The demand for these workers doesn’t change.'],
      ['Marginal product rises, so each worker’s MRP (MP × price) rises.', 'Workers ask for higher wages.', 'Machines always replace workers.'],
      ['Firms hire where MRP = the wage (MRC), so they want more workers at every wage.', 'Firms hire until the wage equals the product’s price.', 'Labor demand only depends on the number of workers looking for jobs.']],
    [5, 'A monopsony employer pays a wage below the competitive wage. A minimum wage is set between the monopsony wage and the competitive wage.', 'Explain what happens to employment.',
      ['Employment increases.', 'Employment decreases, like it does with any minimum wage.', 'Employment stays exactly the same.'],
      ['The minimum wage makes the marginal factor cost (MFC) flat at the minimum wage, below the old MFC.', 'The higher wage means the firm can afford fewer workers.', 'More workers move to town.'],
      ['The firm hires where MRP = MFC, which is now at a larger number of workers.', 'A minimum wage always causes a surplus of labor.', 'The firm hires where MRP equals the old wage.']],
    [6, 'A factory’s smoke harms its neighbors. No one makes the factory pay for the harm.', 'Explain whether the market makes the amount that is best for society.',
      ['The market makes too much.', 'The market makes too little.', 'The market makes exactly the best amount.'],
      ['The factory ignores the harm, so the marginal social cost is above its private cost (MSC > MPC).', 'The smoke raises the factory’s own costs.', 'Buyers don’t want things made near smoke.'],
      ['The market makes the quantity where demand meets MPC, beyond where demand meets MSC, so there is deadweight loss.', 'Markets always make the efficient amount.', 'The best amount for society is always zero pollution.']],
    [6, 'Everyone in town can see a big fireworks show, whether they paid or not.', 'Explain why a private firm might not put on the show.',
      ['Too little would be provided, maybe none at all.', 'Firms would put on too many shows.', 'The show would be provided at exactly the right amount.'],
      ['It is non-excludable, so people can watch without paying (free riders).', 'It is rival: one person watching leaves less for others.', 'Fireworks are too dangerous to sell.'],
      ['A firm can’t collect enough to cover its cost, so markets underprovide public goods.', 'A public good is any good the government provides.', 'Public goods always earn large profits.']]
  ];
  var EX_PART = [['what', '1. What happens?'], ['why', '2. Why does it happen?'], ['rule', '3. What economic rule connects them?']];
  function exShuf(a) { return a.slice().sort(function () { return Math.random() - 0.5; }); }
  function exRender(el, it, done, opts) {
    var test = opts && opts.test, x = EXPL[it.ei], lvl = test && it.lvl === 3 ? 2 : it.lvl, locked = false;
    var right = [x[3][0], x[4][0], x[5][0]], model = right.join(' ');
    var head = '<div class="qtxt">✍️ ' + esc(x[1]) + ' <b>' + esc(x[2]) + '</b> ' + MI.ui.sayBtn(x[1] + ' ' + x[2]) + '</div>';
    var hint = { 1: '🪜 <b>Full hints:</b> build the explanation one part at a time.', 2: '🪜 <b>Fewer hints:</b> pick the THREE sentences that make a complete explanation. Some are wrong or only partly right.', 3: '🪜 <b>No hints:</b> write your own explanation, then check it against a model answer.' }[lvl];
    el.innerHTML = '<style>.exchk:disabled{opacity:.45;cursor:not-allowed}</style>' + head + '<p class="lead">' + hint + '</p><div class="exbody"></div><div class="actions"><button class="btn primary exchk" disabled>Check my explanation</button></div><div class="fb"></div>';
    var body = el.querySelector('.exbody'), chk = el.querySelector('.exchk');
    var lists = [x[3], x[4], x[5]].map(exShuf), pick = [null, null, null], pool, chosen = [];
    function why(ok, parts) {
      return '<div class="small" style="margin-top:8px"><b>A complete explanation:</b> ' + EX_PART.map(function (p, i) { return '<b>' + ['What', 'Why', 'Rule'][i] + ':</b> ' + esc(right[i]); }).join(' ') + '</div>';
    }
    if (lvl === 1) {
      body.innerHTML = EX_PART.map(function (p, i) { return '<div style="margin:10px 0"><div style="font-weight:800;margin-bottom:6px">' + p[1] + '</div><div class="choices">' + lists[i].map(function (s, j) { return '<button class="choice exc" data-p="' + i + '" data-j="' + j + '"><b>' + 'ABC'[j] + '</b><span>' + esc(s) + '</span></button>'; }).join('') + '</div></div>'; }).join('');
      body.addEventListener('click', function (e) {
        var b = e.target.closest('.exc'); if (!b || locked) return; var i = +b.dataset.p;
        pick[i] = lists[i][+b.dataset.j];
        body.querySelectorAll('.exc[data-p="' + i + '"]').forEach(function (z) { z.style.borderColor = z === b ? 'var(--purple)' : ''; z.style.background = z === b ? 'rgba(166,133,242,.18)' : ''; });
        chk.disabled = pick.some(function (v) { return v === null; });
      });
    } else if (lvl === 2) {
      pool = exShuf([].concat(x[3], x[4], x[5]));
      var paintPool = function () {
        body.innerHTML = '<div class="card" style="padding:10px 12px;margin:8px 0;min-height:48px"><div class="small" style="font-weight:700;margin-bottom:4px">Your explanation (' + chosen.length + ' of 3):</div>' + (chosen.length ? chosen.map(function (s) { return esc(s); }).join(' ') : '<span class="small">Tap sentences below to add them. Tap again to remove.</span>') + '</div><div class="choices">' + pool.map(function (s, j) { var on = chosen.indexOf(s) >= 0; return '<button class="choice exp" data-j="' + j + '" aria-pressed="' + on + '" style="' + (on ? 'border-color:var(--purple);background:rgba(166,133,242,.18)' : '') + '"><span>' + (on ? '✔ ' : '') + esc(s) + '</span></button>'; }).join('') + '</div>';
        chk.disabled = chosen.length !== 3;
      };
      body.addEventListener('click', function (e) {
        var b = e.target.closest('.exp'); if (!b || locked) return; var s = pool[+b.dataset.j], k = chosen.indexOf(s);
        if (k >= 0) chosen.splice(k, 1); else if (chosen.length < 3) chosen.push(s);
        paintPool();
      });
      paintPool();
    } else {
      body.innerHTML = '<textarea class="exta" rows="5" style="width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:10px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:inherit" placeholder="Write 2 or 3 sentences: what happens, why, and the rule that connects them." aria-label="Your explanation"></textarea>';
      var ta = body.querySelector('.exta');
      ta.addEventListener('input', function () { chk.disabled = ta.value.trim().split(/\s+/).length < 6; });
      chk.textContent = 'Compare with a model answer';
    }
    chk.onclick = function () {
      if (locked) return;
      if (lvl === 3) {
        locked = true; chk.remove(); body.querySelector('.exta').readOnly = true;
        var fbx = el.querySelector('.fb');
        fbx.innerHTML = '<div class="msg"><b>Model answer:</b> ' + esc(model) + ' ' + MI.ui.sayBtn(model) + '<div style="margin-top:10px;font-weight:700">Check yours honestly. Did your explanation…</div>' + EX_PART.map(function (p, i) { return '<label style="display:flex;gap:8px;align-items:flex-start;margin:8px 0"><input type="checkbox" class="exck" style="width:22px;height:22px;margin-top:2px"><span><b>' + ['say what happens', 'say why (the cause)', 'name the economic rule'][i] + '</b>: “' + esc(right[i]) + '”</span></label>'; }).join('') + '<div class="small">Your words can be different. What matters is that each idea is there.</div></div><div class="actions"><button class="btn primary exself">Done checking</button></div>';
        fbx.querySelector('.exself').onclick = function () {
          var n = [].filter.call(fbx.querySelectorAll('.exck'), function (c) { return c.checked; }).length, ok = n === 3;
          fbx.querySelectorAll('.exck').forEach(function (c) { c.disabled = true; }); this.remove();
          fbx.insertAdjacentHTML('beforeend', '<div class="msg ' + (ok ? 'good' : 'bad') + '" style="margin-top:8px">' + (ok ? '✅ <b>Complete explanation!</b> You had all three parts.' : '📝 <b>' + n + ' of 3 parts.</b> On the AP exam, a missing “why” or rule can cost the point even when the answer is right. Try adding the missing part next time.') + '</div>');
          done(ok, { t: n + ' of 3 parts (self-checked)', ok: ok, why: '' });
        };
        return;
      }
      locked = true; chk.remove();
      var got = lvl === 1 ? pick : chosen, ok, rows = [];
      if (lvl === 1) { ok = pick.every(function (v, i) { return v === right[i]; }); }
      else { ok = right.every(function (s) { return chosen.indexOf(s) >= 0; }); }
      var c = { t: ok ? 'Complete explanation' : 'Explanation not complete', ok: ok, why: '' };
      if (test) { body.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); done(ok, c); return; }
      body.querySelectorAll('button').forEach(function (b) {
        b.disabled = true; var s = b.querySelector('span').textContent.replace(/^✔ /, '');
        if (right.indexOf(s) >= 0) { b.classList.add('right'); b.style.borderColor = ''; b.style.background = ''; }
        else if (got.indexOf(s) >= 0) { b.classList.add('wrong'); b.style.borderColor = ''; b.style.background = ''; }
      });
      got.forEach(function (s, i) {
        if (right.indexOf(s) >= 0) return;
        var part = [x[3], x[4], x[5]].map(function (l) { return l.indexOf(s) >= 0; }).indexOf(true);
        rows.push('<li>“' + esc(s) + '” ' + (part === 0 ? 'gets the result wrong.' : part === 1 ? 'is not the real cause.' : 'is not the rule that explains it.') + '</li>');
      });
      var missing = right.filter(function (s) { return got.indexOf(s) < 0; }).map(function (s) { return ['the result', 'the cause', 'the rule'][right.indexOf(s)]; });
      var say = (ok ? 'Right! ' : 'Not quite. ') + 'A complete explanation: ' + model;
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Complete explanation!</b> It says what happens, why, and the rule that connects them.' : '❌ <b>Not complete yet.</b> ' + (missing.length ? 'It is missing ' + missing.join(' and ') + '.' : '')) + ' ' + MI.ui.sayBtn(say) + (rows.length ? '<ul style="margin:8px 0 0;padding-left:18px">' + rows.join('') + '</ul>' : '') + why() + '</div>';
      done(ok, c);
    };
  }
  MI.tryit.explainDrill = {
    name: 'Explain it', icon: '✍️', blurb: 'Build free-response explanations: what happens, why, and the rule. The hints fade as you go, until you write your own.',
    make: function (u, n) {
      var list = EXPL.map(function (x, i) { return i; }).filter(function (i) { return !u || EXPL[i][0] === u; }), out = [];
      if (!list.length) return [];
      list = exShuf(list);
      for (var i = 0; i < n; i++) { var ei = list[i % list.length], lv = i < n * 0.4 ? 1 : i < n * 0.7 ? 2 : 3; out.push({ u: EXPL[ei][0], render: exRender, ei: ei, lvl: lv === 3 ? 3 : lv, dk: 'explain', q: esc('✍️ ' + EXPL[ei][1] + ' ' + EXPL[ei][2]), ch: [{ t: EXPL[ei][3][0] + ' ' + EXPL[ei][4][0] + ' ' + EXPL[ei][5][0], ok: true, why: '' }] }); }
      return out;
    },
    count: function (u) { return EXPL.filter(function (x) { return !u || x[0] === u; }).length; }
  };

  /* ---------- Elasticity sorter (topics 2.4 and 2.5): calculate the elasticity, then sort it (fresh numbers every time) ---------- */
  var ES_CTX = {
    s: [['lumber', 'mills'], ['handmade candles', 'candle makers'], ['fresh flowers', 'flower farms'], ['phone cases', 'phone-case makers'], ['bike rentals', 'rental shops'], ['concert T-shirts', 'printers']],
    i: ['bus rides', 'restaurant meals', 'store-brand cereal', 'concert tickets', 'toothpaste', 'new cars', 'used clothing', 'streaming subscriptions'],
    c: [['tea', 'coffee', 1], ['train tickets', 'bus tickets', 1], ['Brand B sports drink', 'Brand A sports drink', 1], ['ink cartridges', 'printers', -1], ['hot dog buns', 'hot dogs', -1], ['video games', 'game consoles', -1], ['pencils', 'socks', 0], ['umbrellas', 'movie tickets', 0]]
  };
  var ES_BINS = {
    s: [['0', 'Perfectly inelastic (E = 0)'], ['in', 'Inelastic (between 0 and 1)'], ['unit', 'Unit elastic (E = 1)'], ['el', 'Elastic (greater than 1)']],
    i: [['inf', 'Inferior good (negative)'], ['nec', 'Normal good: a necessity (between 0 and 1)'], ['lux', 'Normal good: a luxury (greater than 1)']],
    c: [['sub', 'Substitutes (positive)'], ['comp', 'Complements (negative)'], ['none', 'Unrelated (about zero)']]
  };
  function esF(x) { x = Math.round(x * 100) / 100; return (x < 0 ? '−' : '') + String(Math.abs(x)); }
  function esPick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function esMake(kind) {
    var p = esPick([5, 10, 20, 25, 40]) * (Math.random() < 0.3 ? -1 : 1), r, ctx, txt, bin, nm;
    if (kind === 's') {
      r = esPick([0, 0.25, 0.5, 0.5, 1, 1.5, 2, 3]); ctx = esPick(ES_CTX.s);
      var q = p * r; if (Math.abs(q % 1) > 1e-9) return null;
      txt = 'The price of ' + ctx[0] + ' ' + (p > 0 ? 'rises' : 'falls') + ' ' + Math.abs(p) + '%. ' + (q === 0 ? 'The quantity supplied does not change (' + ctx[1] + ' cannot make any more or any fewer right now).' : 'The quantity supplied by ' + ctx[1] + ' ' + (q > 0 ? 'rises' : 'falls') + ' ' + Math.abs(q) + '%.');
      bin = r === 0 ? '0' : r < 1 ? 'in' : r === 1 ? 'unit' : 'el'; nm = 'price elasticity of supply';
      return { kind: 's', p: p, q: q, e: r, txt: txt, bin: bin, nm: nm, top: '% change in quantity supplied', bot: '% change in price' };
    }
    if (kind === 'i') {
      r = esPick([-1.5, -0.5, -0.4, 0.4, 0.5, 0.8, 1.5, 2, 2.5]); ctx = esPick(ES_CTX.i);
      var qi = p * r; if (Math.abs(qi % 1) > 1e-9) return null;
      txt = 'Incomes ' + (p > 0 ? 'rise' : 'fall') + ' ' + Math.abs(p) + '%, and the quantity of ' + ctx + ' people buy ' + (qi > 0 ? 'rises' : 'falls') + ' ' + Math.abs(qi) + '%.';
      return { kind: 'i', p: p, q: qi, e: r, txt: txt, bin: r < 0 ? 'inf' : r < 1 ? 'nec' : 'lux', nm: 'income elasticity of demand', top: '% change in quantity demanded', bot: '% change in income' };
    }
    ctx = esPick(ES_CTX.c);
    r = ctx[2] === 0 ? 0 : ctx[2] * esPick([0.5, 1.5, 2]);
    var qc = p * r; if (Math.abs(qc % 1) > 1e-9) return null;
    txt = 'The price of ' + ctx[1] + ' ' + (p > 0 ? 'rises' : 'falls') + ' ' + Math.abs(p) + '%. ' + (qc === 0 ? 'The quantity of ' + ctx[0] + ' people buy does not change.' : 'The quantity of ' + ctx[0] + ' people buy ' + (qc > 0 ? 'rises' : 'falls') + ' ' + Math.abs(qc) + '%.');
    return { kind: 'c', p: p, q: qc, e: r, txt: txt, bin: r > 0 ? 'sub' : r < 0 ? 'comp' : 'none', nm: 'cross-price elasticity of demand for ' + ctx[0], top: '% change in quantity of ' + ctx[0], bot: '% change in the price of ' + ctx[1] };
  }
  function esChoices(x) {
    var out = [{ v: x.e, ok: true, why: 'Right. ' + x.top + ' ÷ ' + x.bot + ' = ' + esF(x.q) + '% ÷ ' + esF(x.p) + '% = ' + esF(x.e) + '.' }];
    var add = function (v, why) { v = Math.round(v * 100) / 100; if (!isFinite(v) || out.some(function (o) { return Math.abs(o.v - v) < 0.005; })) return; out.push({ v: v, why: why }); };
    if (x.q !== 0) add(x.p / x.q, 'This divides upside down. Put the QUANTITY change on top: ' + x.top + ' ÷ ' + x.bot + '.');
    if (x.e !== 0) add(-x.e, 'Check the sign. ' + (x.q * x.p > 0 ? 'Both changes go the same direction, so the answer is positive.' : 'The two changes go opposite directions, so the answer is negative.'));
    add(x.q - x.p, 'This subtracts the percentages. Elasticity DIVIDES them.');
    [x.e + 0.5, x.e * 2 + 1, 1, -1, 0.5].forEach(function (v) { if (out.length < 4) add(v, 'Recalculate: ' + x.top + ' ÷ ' + x.bot + '.'); });
    return MI.ui.shuffle(out.slice(0, 4));
  }
  function esBinWhy(x) {
    var e = esF(x.e);
    if (x.kind === 's') return x.e === 0 ? 'The quantity supplied did not change at all, so supply is perfectly inelastic (a vertical supply curve).' : x.e < 1 ? e + ' is between 0 and 1: the quantity supplied changed by a SMALLER percent than the price, so supply is inelastic.' : x.e === 1 ? 'The quantity changed by exactly the same percent as the price: unit elastic.' : e + ' is greater than 1: the quantity supplied changed by a BIGGER percent than the price, so supply is elastic.';
    if (x.kind === 'i') return x.e < 0 ? e + ' is negative: people buy LESS as income rises (or more as income falls), so it is an inferior good.' : x.e < 1 ? e + ' is positive but less than 1: purchases move in the same direction as income, but by a smaller percent. A normal good that is a necessity.' : e + ' is greater than 1: purchases move in the same direction as income, by a bigger percent. A normal good that is a luxury.';
    return x.e > 0 ? e + ' is positive: the price of one good and the purchases of the other move in the SAME direction (pricier coffee, more tea). Substitutes.' : x.e < 0 ? e + ' is negative: the price of one good and the purchases of the other move in OPPOSITE directions (cheaper hot dogs, more buns). Complements, used together.' : 'The price change had no effect on buying the other good, so the cross-price elasticity is zero: unrelated goods.';
  }
  function esRender(el, it, done, opts) {
    var test = opts && opts.test, x = it.x, chs = esChoices(x), first = null, s1 = null, locked = false;
    var bins = ES_BINS[x.kind], intro = x.txt + ' Find the ' + x.nm + ', then sort it.';
    el.innerHTML = '<div class="qtxt">📏 ' + esc(x.txt) + ' ' + MI.ui.sayBtn(intro) + '</div>' +
      '<div style="font-weight:800;margin:10px 0 6px">Step 1. Calculate the ' + esc(x.nm) + '.</div><div class="small" style="margin-bottom:6px">Formula: ' + esc(x.top) + ' ÷ ' + esc(x.bot) + '</div>' +
      '<div class="choices es1">' + chs.map(function (c, i) { return '<button class="choice" data-i="' + i + '"><b>' + 'ABCD'[i] + '</b><span>' + esF(c.v) + '</span></button>'; }).join('') + '</div><div class="es1f"></div><div class="es2"></div><div class="fb"></div>';
    el.querySelectorAll('.es1 .choice').forEach(function (b) {
      b.onclick = function () {
        if (s1 !== null) return; var c = chs[+b.dataset.i]; s1 = c;
        el.querySelectorAll('.es1 .choice').forEach(function (z) { z.disabled = true; if (!test) { if (chs[+z.dataset.i].ok) z.classList.add('right'); else if (z === b) z.classList.add('wrong'); } else if (z === b) z.style.outline = '2px solid #8b91b8'; });
        if (!test) el.querySelector('.es1f').innerHTML = '<div class="msg ' + (c.ok ? 'good' : 'bad') + '">' + (c.ok ? '✅ ' : '❌ ') + esc(c.ok ? c.why : c.why + ' The right answer is ' + esF(x.e) + '.') + '</div>';
        el.querySelector('.es2').innerHTML = '<div style="font-weight:800;margin:12px 0 6px">Step 2. ' + (test ? 'Using your number, sort it.' : 'The ' + esc(x.nm) + ' is ' + esF(x.e) + '. Sort it.') + '</div><div class="choices">' + bins.map(function (bn, i) { return '<button class="choice" data-b="' + bn[0] + '"><b>' + 'ABCD'[i] + '</b><span>' + esc(bn[1]) + '</span></button>'; }).join('') + '</div>';
        el.querySelectorAll('.es2 .choice').forEach(function (bb) {
          bb.onclick = function () {
            if (locked) return; locked = true;
            var okb = bb.dataset.b === x.bin, ok = !!s1.ok && okb, right = bins.filter(function (bn) { return bn[0] === x.bin; })[0][1];
            el.querySelectorAll('.es2 .choice').forEach(function (z) { z.disabled = true; if (!test) { if (z.dataset.b === x.bin) z.classList.add('right'); else if (z === bb) z.classList.add('wrong'); } else if (z === bb) z.style.outline = '2px solid #8b91b8'; });
            var c = { t: esF(s1.v) + ', ' + bins.filter(function (bn) { return bn[0] === bb.dataset.b; })[0][1], ok: ok, why: '' };
            if (!test) { var why = esBinWhy(x); el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : okb ? 'info' : 'bad') + '">' + (okb ? '✅ <b>' + esc(right) + '.</b> ' : '❌ <b>It is: ' + esc(right) + '.</b> ') + esc(why) + (ok ? '' : okb ? ' (Both steps must be right on the first try to count.)' : '') + ' ' + MI.ui.sayBtn(why) + '</div>'; }
            done(ok, c);
          };
        });
      };
    });
  }
  MI.tryit.esortDrill = {
    name: 'Elasticity sorter', icon: '📏', blurb: 'Supply, income, and cross-price elasticity: calculate it, then sort it. New numbers every time.',
    make: function (u, n) {
      if (u && u !== 2) return [];
      var out = [], kinds = ['s', 'i', 'c'], t = 0;
      while (out.length < n && t++ < 5000) {
        var x = esMake(kinds[out.length % 3]); if (!x) continue;
        out.push({ u: 2, t: x.kind === 's' ? '2.4' : '2.5', render: esRender, x: x, dk: 'esort', q: esc('📏 ' + x.txt + ' Find and sort the ' + x.nm + '.'), ch: [{ t: esF(x.e) + ', ' + ES_BINS[x.kind].filter(function (bn) { return bn[0] === x.bin; })[0][1], ok: true, why: esBinWhy(x) }] });
      }
      return MI.ui.shuffle(out);
    },
    count: function (u) { return !u || u === 2 ? 60 : 0; }
  };

})();
