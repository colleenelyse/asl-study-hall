/* AP Micro: worked solutions with the question's own numbers (2026-12-12).
   A Number crunch question carries it.ws = { k: kind, ...its numbers }. MI.explain.work(ws) builds a
   step-by-step animated scene from those numbers and returns its id, so the player shows the student's
   own problem being solved: picture first, then each piece of the formula lights up.
   Every scene is drawn in a 0..10 space; sx()/sy() scale the real numbers into it. */
(function () {
  if (!window.MI || !MI.explain) return;
  var X = MI.explain, k = X.kit, C = k.C, F = k.F, GOOD = k.GOOD, WARN = k.WARN, BAD = k.BAD, WHITE = k.WHITE, rect = k.rect;
  var n = 0;
  function m(v) { v = Math.round(v * 100) / 100; return (v < 0 ? '−$' : '$') + Math.abs(v).toLocaleString('en-US'); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function nice(v) { return Math.ceil(v / 10) * 10 || 10; }

  var B = {
    /* opportunity cost between two points on a PPC */
    ppc: function (w) {
      var XM = (w.x1 + w.dx) * 1.35, YM = w.y1 * 1.3, sx = 10 / XM, sy = 10 / YM, ax = w.x1 * sx, ay = w.y1 * sy, bx = (w.x1 + w.dx) * sx, by = w.y2 * sy;
      return { title: 'Worked out: opportunity cost', y: 'Robots', x: 'Pizzas', steps: [
        { cap: 'Point A: ' + w.x1 + ' pizzas and ' + w.y1 + ' robots. Point B: ' + (w.x1 + w.dx) + ' pizzas and ' + w.y2 + ' robots.', draw: function (p) { p.dot(ax, ay, 'A', WHITE, -16, -8); p.dot(bx, by, 'B', WHITE, 8, -8); p.guide(ax, ay, String(w.x1), String(w.y1)); p.guide(bx, by, String(w.x1 + w.dx), String(w.y2)); } },
        { cap: 'Moving from A to B, the economy gains ' + w.dx + ' pizzas.', draw: function (p) { p.arrow(ax, ay + 1, bx, ay + 1, GOOD); p.text((ax + bx) / 2, ay + 1.3, '+' + w.dx + ' pizzas', GOOD, 'middle', 12.5); } },
        { cap: 'It gives up ' + w.y1 + ' − ' + w.y2 + ' = ' + (w.y1 - w.y2) + ' robots.', draw: function (p) { p.arrow(bx + 0.5, ay, bx + 0.5, by, BAD); p.text(bx + 0.7, (ay + by) / 2, '−' + (w.y1 - w.y2) + ' robots', BAD, 'start', 12.5); } },
        { cap: 'Opportunity cost of ONE pizza = what you give up ÷ what you gain = ' + (w.y1 - w.y2) + ' ÷ ' + w.dx + ' = ' + w.per + ' robots per pizza.', draw: function (p) { p.text(0.4, 0.8, (w.y1 - w.y2) + ' ÷ ' + w.dx + ' = ' + w.per + ' robots each', WARN, 'start', 14); } }
      ] };
    },
    /* utility per dollar (also used for the least-cost rule) */
    perdollar: function (w) {
      var YM = Math.max(w.ma, w.mb) * 1.25, sy = 10 / YM, L = w.la || 'Tacos', R = w.lb || 'Smoothies', unit = w.unit || 'utils';
      return { title: 'Worked out: ' + (w.least ? 'output per dollar' : 'utility per dollar'), y: w.least ? 'Extra output' : 'Extra utility', x: '', steps: [
        { cap: 'The next ' + L.toLowerCase().replace(/s$/, '') + ' adds ' + w.ma + ' ' + unit + '. The next ' + R.toLowerCase().replace(/s$/, '') + ' adds ' + w.mb + '. The bigger bar is tempting…', draw: function (p) { rect(p, 1, 0, 3, w.ma * sy, 'rgba(74,176,245,.55)', String(w.ma)); rect(p, 6, 0, 8, w.mb * sy, 'rgba(242,102,139,.55)', String(w.mb)); p.text(2, -0.6, L, C.d, 'middle', 12.5); p.text(7, -0.6, R, C.s, 'middle', 12.5); } },
        { cap: '…but they cost different amounts: ' + L.toLowerCase() + ' $' + w.pa + ', ' + R.toLowerCase() + ' $' + w.pb + '. Compare what you get for EACH dollar.', draw: function (p) { p.text(2, w.ma * sy + 0.45, 'costs $' + w.pa, WHITE, 'middle', 12.5); p.text(7, w.mb * sy + 0.45, 'costs $' + w.pb, WHITE, 'middle', 12.5); } },
        { cap: L + ': ' + w.ma + ' ÷ $' + w.pa + ' = ' + w.ra + ' per dollar. ' + R + ': ' + w.mb + ' ÷ $' + w.pb + ' = ' + w.rb + ' per dollar.', draw: function (p) { rect(p, 3.2, 0, 4.4, w.ra * sy, 'rgba(74,176,245,.95)', ''); rect(p, 8.2, 0, 9.4, w.rb * sy, 'rgba(242,102,139,.95)', ''); p.text(3.8, w.ra * sy + 0.35, w.ra + '/$', C.d, 'middle', 12.5); p.text(8.8, w.rb * sy + 0.35, w.rb + '/$', C.s, 'middle', 12.5); } },
        { cap: 'More per dollar wins: ' + w.best + '. Keep going until the per-dollar amounts are equal.', draw: function (p) { var x = w.ra > w.rb ? 3.8 : 8.8, y = Math.max(w.ra, w.rb) * sy; p.text(x, y + 1.1, '✓ best', GOOD, 'middle', 14); } }
      ] };
    },
    /* midpoint elasticity */
    elas: function (w) {
      var XM = Math.max(w.q1, w.q2) * 1.35, YM = w.p2 * 1.45, sx = 10 / XM, sy = 10 / YM, aQ = (w.q1 + w.q2) / 2, aP = (w.p1 + w.p2) / 2, pq = r2((w.q2 - w.q1) / aQ * 100), pp = r2((w.p2 - w.p1) / aP * 100);
      return { title: 'Worked out: midpoint elasticity', y: 'Price', x: 'Quantity', steps: [
        { cap: 'Price rises from $' + w.p1 + ' to $' + w.p2 + ', and quantity demanded falls from ' + w.q1 + ' to ' + w.q2 + '.', draw: function (p) { p.line(w.q1 * sx, w.p1 * sy, w.q2 * sx, w.p2 * sy, C.d, 'D', { w: 3, lx: 6, ly: -4 }); p.dot(w.q1 * sx, w.p1 * sy, '', WHITE); p.dot(w.q2 * sx, w.p2 * sy, '', WHITE); p.guide(w.q1 * sx, w.p1 * sy, String(w.q1), '$' + w.p1); p.guide(w.q2 * sx, w.p2 * sy, String(w.q2), '$' + w.p2); } },
        { cap: '% change in quantity = change ÷ the MIDPOINT: ' + (w.q2 - w.q1) + ' ÷ ' + aQ + ' = ' + pq + '%.', draw: function (p) { p.text(0.4, 9.6, '%ΔQ = ' + (w.q2 - w.q1) + ' ÷ ' + aQ + ' = ' + pq + '%', C.d, 'start', 13.5); } },
        { cap: '% change in price = ' + (w.p2 - w.p1) + ' ÷ ' + aP + ' = ' + pp + '%.', draw: function (p) { p.text(0.4, 8.8, '%ΔP = ' + (w.p2 - w.p1) + ' ÷ ' + aP + ' = ' + pp + '%', C.s, 'start', 13.5); } },
        { cap: 'Elasticity = %ΔQ ÷ %ΔP = ' + Math.abs(pq) + ' ÷ ' + pp + ' = ' + r2(w.e) + ' (drop the minus sign). ' + (w.e > 1 ? 'Bigger than 1, so demand is elastic.' : w.e < 1 ? 'Less than 1, so demand is inelastic.' : 'Exactly 1: unit elastic.'), draw: function (p) { p.text(0.4, 8, '= ' + r2(w.e) + ' → ' + w.kind, WARN, 'start', 14.5); } }
      ] };
    },
    /* consumer or producer surplus */
    surplus: function (w) {
      var XM = w.Qe * 2, YM = w.a * 1.15, sx = 10 / XM, sy = 10 / YM, sd = (w.a - w.Pe) / w.Qe, ss = (w.Pe - w.b) / w.Qe, h = w.cs ? w.a - w.Pe : w.Pe - w.b, v = w.Qe * h / 2;
      var q2 = Math.min(XM * 0.95, (w.a) / sd);
      return { title: 'Worked out: ' + (w.cs ? 'consumer' : 'producer') + ' surplus', y: 'Price', x: 'Quantity', steps: [
        { cap: 'Demand starts at $' + w.a + ' and supply starts at $' + w.b + '. They meet at $' + w.Pe + ' and ' + w.Qe + ' units.', draw: function (p) { p.line(0, w.a * sy, q2 * sx, (w.a - sd * q2) * sy, C.d, 'D', { w: 3, lx: 4, ly: 4 }); var qs = Math.min(XM * 0.95, (YM * 0.95 - w.b) / ss); p.line(0, w.b * sy, qs * sx, (w.b + ss * qs) * sy, C.s, 'S', { w: 3, lx: 4, ly: 4 }); p.dot(w.Qe * sx, w.Pe * sy, '', WHITE); p.guide(w.Qe * sx, w.Pe * sy, String(w.Qe), '$' + w.Pe); } },
        { cap: (w.cs ? 'Consumer surplus is the triangle ABOVE the price and below demand.' : 'Producer surplus is the triangle BELOW the price and above supply.'), draw: function (p) { var t = w.cs ? w.a : w.b; p.area([[0, t * sy], [w.Qe * sx, w.Pe * sy], [0, w.Pe * sy]], w.cs ? F.cs : F.ps, w.cs ? 'CS' : 'PS', w.Qe * sx / 3, (t + 2 * w.Pe) / 3 * sy - 0.15); } },
        { cap: 'Base = ' + w.Qe + ' units. Height = ' + (w.cs ? '$' + w.a + ' − $' + w.Pe : '$' + w.Pe + ' − $' + w.b) + ' = $' + h + '.', draw: function (p) { var t = w.cs ? w.a : w.b; p.line(-0.25, t * sy, -0.25, w.Pe * sy, WARN, '', { w: 4 }); p.text(0.15, (t + w.Pe) / 2 * sy, '$' + h, WARN, 'start', 12.5); } },
        { cap: 'It is a triangle, so use ½ × base × height: ½ × ' + w.Qe + ' × $' + h + ' = ' + m(v) + '.', draw: function (p) { p.text(5.2, 9.3, '½ × ' + w.Qe + ' × $' + h + ' = ' + m(v), WARN, 'start', 14); } }
      ] };
    },
    /* tax revenue or deadweight loss */
    tax: function (w) {
      /* drawn to a fixed shape (not to scale) so the wedge is always easy to see; the labels carry the real numbers */
      var qe = 6.4, qt = 4.2, sl = 0.75, P0 = 4.6, gap = 2 * sl * (qe - qt), Pb = P0 + gap / 2, Ps = P0 - gap / 2;
      var rev = w.t * w.Qt, dwl = w.t * (w.Qe - w.Qt) / 2;
      var D = function (p) { p.line(0, P0 + sl * qe, 9.4, P0 + sl * qe - sl * 9.4, C.d, 'D', { w: 3, lx: 4, ly: 4 }); };
      var Sx = function (p, up, col, lab, o) { var y0 = P0 - sl * qe + up, x0 = Math.max(0, -y0 / sl); p.line(x0, y0 + sl * x0, 9.4, y0 + sl * 9.4, col, lab, o || { w: 3, lx: 4, ly: 4 }); };
      var st = [
        { cap: 'Before the tax, the market sells ' + w.Qe + ' units.', draw: function (p) { D(p); Sx(p, 0, C.s, 'S'); p.dot(qe, P0, '', WHITE); p.vguide(qe, P0, String(w.Qe)); } },
        { cap: 'A $' + w.t + ' tax lifts supply by $' + w.t + '. Now only ' + w.Qt + ' units sell. Buyers pay more and sellers keep less: the gap between them is the $' + w.t + ' tax.', draw: function (p) { Sx(p, gap, C.mc, 'S + tax', { w: 3, dash: true, lx: 4, ly: 4 }); p.dot(qt, Pb, '', WHITE); p.vguide(qt, Ps, String(w.Qt)); p.line(qt, Ps, qt, Pb, WARN, '', { w: 4 }); p.text(qt - 0.2, P0 - 0.1, '$' + w.t, WARN, 'end', 13); } }
      ];
      if (w.rev) st.push(
        { cap: 'Tax revenue is a rectangle: the tax (height) times the units that STILL sell (width).', draw: function (p) { rect(p, 0, Ps, qt, Pb, 'rgba(245,197,55,.45)', 'Revenue'); } },
        { cap: '$' + w.t + ' × ' + w.Qt + ' = ' + m(rev) + '. No tax is collected on the ' + (w.Qe - w.Qt) + ' units that stopped selling.', draw: function (p) { p.text(0.4, 9.5, '$' + w.t + ' × ' + w.Qt + ' = ' + m(rev), WARN, 'start', 14); } });
      else st.push(
        { cap: 'Deadweight loss is the triangle of sales that no longer happen, between ' + w.Qt + ' and ' + w.Qe + ' units.', draw: function (p) { p.area([[qt, Pb], [qt, Ps], [qe, P0]], F.dwl, 'DWL', (2 * qt + qe) / 3 + 0.15, P0 - 0.15); } },
        { cap: 'Base = the tax, $' + w.t + '. Height = the lost units, ' + w.Qe + ' − ' + w.Qt + ' = ' + (w.Qe - w.Qt) + '. ½ × $' + w.t + ' × ' + (w.Qe - w.Qt) + ' = ' + m(dwl) + '.', draw: function (p) { p.text(0.4, 9.5, '½ × $' + w.t + ' × ' + (w.Qe - w.Qt) + ' = ' + m(dwl), WARN, 'start', 14); } });
      return { title: 'Worked out: ' + (w.rev ? 'tax revenue' : 'deadweight loss of a tax'), y: 'Price', x: 'Quantity (not to scale)', steps: st };
    },
    /* shortage from a table */
    shortage: function (w) {
      var XM = Math.max.apply(null, w.qd.concat(w.qs)) * 1.15, YM = 8.5, sx = 10 / XM, sy = 10 / YM, c = w.prices[w.ci], e = w.eq;
      var pts = function (arr) { return w.prices.map(function (pr, i) { return [arr[i] * sx, pr * sy]; }); };
      return { title: 'Worked out: a price ceiling from a table', y: 'Price', x: 'Quantity', steps: [
        { cap: 'Plot the table: each price with its quantity demanded (blue) and quantity supplied (red).', draw: function (p) { p.path(pts(w.qd), C.d, 'D', { w: 3 }); p.path(pts(w.qs), C.s, 'S', { w: 3 }); } },
        { cap: 'Equilibrium is where Qd = Qs: $' + w.prices[e] + ', with ' + w.qd[e] + ' units.', draw: function (p) { p.dot(w.qd[e] * sx, w.prices[e] * sy, '', WHITE); p.hguide(w.qd[e] * sx, w.prices[e] * sy, '$' + w.prices[e]); } },
        { cap: 'The ceiling of $' + c + ' is BELOW equilibrium, so it binds: the price can’t rise to clear the market.', draw: function (p) { p.line(0, c * sy, 9.8, c * sy, WARN, '', { w: 2.6 }); p.text(9.8, c * sy + 0.3, 'Ceiling $' + c, WARN, 'end', 12.5); } },
        { cap: 'At $' + c + ', buyers want ' + w.qd[w.ci] + ' but sellers offer only ' + w.qs[w.ci] + '. Shortage = ' + w.qd[w.ci] + ' − ' + w.qs[w.ci] + ' = ' + (w.qd[w.ci] - w.qs[w.ci]) + '.', draw: function (p) { p.dot(w.qs[w.ci] * sx, c * sy, '', C.s); p.dot(w.qd[w.ci] * sx, c * sy, '', C.d); p.brace(w.qs[w.ci] * sx, w.qd[w.ci] * sx, c * sy - 0.9, 'Shortage ' + (w.qd[w.ci] - w.qs[w.ci]), BAD); } }
      ] };
    },
    /* income elasticity */
    incel: function (w) {
      var e = r2(w.qc / w.inc), x = Math.max(-2.9, Math.min(2.9, e));
      return { title: 'Worked out: income elasticity', noAxes: true, steps: [
        { cap: 'Income elasticity = % change in quantity ÷ % change in income.', draw: function (p) { p.text(5, 8.6, '%ΔQ ÷ %ΔIncome', WHITE, 'middle', 18); } },
        { cap: 'Plug in: ' + w.qc + '% ÷ ' + w.inc + '% = ' + e + '.', draw: function (p) { p.text(5, 7.2, w.qc + '% ÷ ' + w.inc + '% = ' + e, WARN, 'middle', 18); } },
        { cap: 'Keep the sign! ' + (e > 0 ? 'Positive: people buy MORE as income rises, so it is a normal good' + (e > 1 ? ', and above 1 means a luxury.' : '.') : 'Negative: people buy LESS as income rises, so it is an inferior good.'), draw: function (p) { k.nline(p, 3.6, 'Income elasticity'); k.zone(p, 3.6, -3, 0, BAD, 'Inferior', ''); k.zone(p, 3.6, 0, 3, GOOD, 'Normal', ''); p.dot(5 + 1.4 * x, 3.6, String(e), WHITE, -8, -26); } }
      ] };
    },
    /* profit from P, Q, ATC */
    profit: function (w) {
      var XM = w.Q * 1.5, YM = Math.max(w.P, w.atc) * 1.45, sx = 10 / XM, sy = 10 / YM, pf = (w.P - w.atc) * w.Q, up = w.P > w.atc;
      return { title: 'Worked out: profit or loss', y: 'Price and cost', x: 'Quantity', steps: [
        { cap: 'The firm sells each unit for $' + w.P + '.', draw: function (p) { p.line(0, w.P * sy, 9.8, w.P * sy, C.d, 'P = $' + w.P, { w: 2.6, lx: -4, ly: -6, anchor: 'end' }); } },
        { cap: 'At ' + w.Q + ' units, each unit costs $' + w.atc + ' on average (ATC).', draw: function (p) { p.dot(w.Q * sx, w.atc * sy, 'ATC $' + w.atc, C.atc, 8, up ? 16 : -8); p.vguide(w.Q * sx, Math.min(w.P, w.atc) * sy, String(w.Q)); } },
        { cap: (up ? 'Profit' : 'Loss') + ' on each unit = $' + w.P + ' − $' + w.atc + ' = ' + m(w.P - w.atc) + '.', draw: function (p) { p.line(w.Q * sx + 0.3, w.atc * sy, w.Q * sx + 0.3, w.P * sy, up ? GOOD : BAD, '', { w: 4 }); p.text(w.Q * sx + 0.5, (w.P + w.atc) / 2 * sy, m(w.P - w.atc) + ' each', up ? GOOD : BAD, 'start', 12.5); } },
        { cap: 'Times ' + w.Q + ' units: the rectangle. (' + '$' + w.P + ' − $' + w.atc + ') × ' + w.Q + ' = ' + m(pf) + (up ? ' profit.' : ', a loss.'), draw: function (p) { rect(p, 0, w.atc * sy, w.Q * sx, w.P * sy, up ? F.profit : (F.loss || 'rgba(255,107,107,.45)'), m(pf)); } }
      ] };
    },
    /* marginal cost from total cost */
    mc: function (w) {
      var YM = w.tc2 * 1.2, sy = 10 / YM;
      return { title: 'Worked out: marginal cost', y: 'Total cost', x: '', steps: [
        { cap: 'Total cost of ' + w.q + ' units: $' + w.tc1 + '.', draw: function (p) { rect(p, 1.5, 0, 3.8, w.tc1 * sy, 'rgba(242,102,139,.6)', '$' + w.tc1); p.text(2.65, -0.6, w.q + ' units', WHITE, 'middle', 12.5); } },
        { cap: 'Total cost of ' + (w.q + 1) + ' units: $' + w.tc2 + '.', draw: function (p) { rect(p, 6, 0, 8.3, w.tc1 * sy, 'rgba(242,102,139,.6)', ''); p.text(7.15, w.tc2 * sy + 0.35, '$' + w.tc2, WHITE, 'middle', 12.5); p.text(7.15, -0.6, (w.q + 1) + ' units', WHITE, 'middle', 12.5); } },
        { cap: 'Marginal cost is only the EXTRA piece: $' + w.tc2 + ' − $' + w.tc1 + ' = $' + w.mc + '.', draw: function (p) { rect(p, 6, w.tc1 * sy, 8.3, w.tc2 * sy, 'rgba(245,197,55,.9)', ''); p.text(8.45, (w.tc1 + w.tc2) / 2 * sy - 0.1, 'MC = $' + w.mc, WARN, 'start', 13); p.line(3.8, w.tc1 * sy, 6, w.tc1 * sy, WHITE, '', { w: 1.6, dash: true }); } }
      ] };
    },
    /* total fixed cost from ATC and AVC */
    fc: function (w) {
      var XM = w.Q * 1.5, YM = w.atc * 1.45, sx = 10 / XM, sy = 10 / YM;
      return { title: 'Worked out: total fixed cost', y: 'Cost per unit', x: 'Quantity', steps: [
        { cap: 'At ' + w.Q + ' units: ATC = $' + w.atc + ' and AVC = $' + w.avc + '.', draw: function (p) { p.dot(w.Q * sx, w.atc * sy, 'ATC $' + w.atc, C.atc, 8, -6); p.dot(w.Q * sx, w.avc * sy, 'AVC $' + w.avc, C.avc, 8, 14); p.vguide(w.Q * sx, w.avc * sy, String(w.Q)); } },
        { cap: 'The gap between them is average fixed cost: $' + w.atc + ' − $' + w.avc + ' = $' + w.afc + ' per unit.', draw: function (p) { p.line(w.Q * sx, w.avc * sy, w.Q * sx, w.atc * sy, WARN, '', { w: 4 }); } },
        { cap: 'Total fixed cost is that gap times the quantity: $' + w.afc + ' × ' + w.Q + ' = ' + m(w.afc * w.Q) + '.', draw: function (p) { rect(p, 0, w.avc * sy, w.Q * sx, w.atc * sy, 'rgba(245,197,55,.55)', 'TFC ' + m(w.afc * w.Q)); rect(p, 0, 0, w.Q * sx, w.avc * sy, 'rgba(166,133,242,.25)', 'TVC'); } }
      ] };
    },
    /* accounting vs economic profit with her numbers */
    econ: function (w) {
      var YM = w.rev * 1.15, sy = 10 / YM, K = function (v) { return m(v); }, acct = w.rev - w.exp, ec = acct - w.imp;
      return { title: 'Worked out: ' + (w.econ ? 'economic' : 'accounting') + ' profit', y: 'Dollars per year', x: '', steps: [
        { cap: 'Revenue: ' + K(w.rev) + '.', draw: function (p) { rect(p, 0.6, 0, 2.4, w.rev * sy, 'rgba(166,133,242,.75)', K(w.rev)); p.text(1.5, -0.6, 'Revenue', C.avc, 'middle', 12.5); } },
        { cap: 'Explicit costs (bills paid): ' + K(w.exp) + '. Accounting profit = ' + K(w.rev) + ' − ' + K(w.exp) + ' = ' + K(acct) + '.', draw: function (p) { rect(p, 3.3, 0, 5.1, w.exp * sy, 'rgba(242,102,139,.75)', 'Explicit'); p.text(4.2, -0.6, 'Costs', C.s, 'middle', 12.5); rect(p, 6, 0, 7.8, Math.max(0, acct) * sy, 'rgba(62,207,142,.4)', ''); p.text(6.9, -0.6, 'Profit', GOOD, 'middle', 12.5); p.text(6, Math.max(0, acct) * sy + 0.35, 'Accounting ' + K(acct), GOOD, 'start', 11.5); } },
        { cap: 'Implicit cost: the ' + K(w.imp) + ' salary Sam gave up. Economic profit subtracts it too: ' + K(acct) + ' − ' + K(w.imp) + ' = ' + K(ec) + '.', draw: function (p) { rect(p, 3.3, w.exp * sy, 5.1, (w.exp + w.imp) * sy, 'rgba(245,197,55,.75)', 'Implicit'); if (ec >= 0) { rect(p, 6, 0, 7.8, w.imp * sy, 'rgba(245,197,55,.5)', ''); p.text(7.95, (w.imp + acct) / 2 * sy - 0.15, 'Economic ' + K(ec), WHITE, 'start', 11.5); } else p.text(6.9, acct * sy + 0.6, 'Economic ' + K(ec) + ' (a loss)', BAD, 'middle', 11.5); } },
        { cap: 'The question asked for ' + (w.econ ? 'economic' : 'accounting') + ' profit: ' + K(w.econ ? ec : acct) + '.', draw: function (p) { p.text(5, 9.5, (w.econ ? 'Economic' : 'Accounting') + ' profit = ' + K(w.econ ? ec : acct), WARN, 'middle', 14); } }
      ] };
    },
    /* monopoly marginal revenue from a price cut */
    mr: function (w) {
      /* heights not to scale: the price cut is drawn big enough to see */
      var sx = 10 / ((w.q + 1) * 1.45), drop = w.p1 - w.p2, h1 = 7.6, h2 = 7.6 - Math.max(1.5, Math.min(3, drop / w.p1 * 7.6));
      return { title: 'Worked out: marginal revenue', y: 'Price (not to scale)', x: 'Units sold', steps: [
        { cap: 'Selling ' + w.q + ' units at $' + w.p1 + ': total revenue = $' + w.p1 + ' × ' + w.q + ' = $' + (w.p1 * w.q) + ' (the rectangle).', draw: function (p) { rect(p, 0, 0, w.q * sx, h1, 'rgba(74,176,245,.35)', ''); p.guide(w.q * sx, h1, String(w.q), '$' + w.p1); p.text(w.q * sx / 2, h1 + 0.45, 'TR $' + w.p1 * w.q, C.d, 'middle', 12.5); } },
        { cap: 'To sell one more, the monopoly cuts the price to $' + w.p2 + ' for EVERY unit, not just the new one.', draw: function (p) { p.dot((w.q + 1) * sx, h2, '', WHITE); p.guide((w.q + 1) * sx, h2, String(w.q + 1), '$' + w.p2); } },
        { cap: 'Gain: the new unit brings in $' + w.p2 + ' (green).', draw: function (p) { rect(p, w.q * sx, 0, (w.q + 1) * sx, h2, 'rgba(62,207,142,.8)', '+$' + w.p2); } },
        { cap: 'Loss: the first ' + w.q + ' units each sell for $' + drop + ' less: $' + drop + ' × ' + w.q + ' = $' + drop * w.q + ' (red).', draw: function (p) { rect(p, 0, h2, w.q * sx, h1, 'rgba(255,107,107,.75)', '−$' + drop * w.q); } },
        { cap: 'MR = gain − loss = $' + w.p2 + ' − $' + drop * w.q + ' = ' + m(w.mr) + '. That is why a monopoly’s MR is below its price.', draw: function (p) { p.text(0.4, 9.6, 'MR = $' + w.p2 + ' − $' + drop * w.q + ' = ' + m(w.mr), WARN, 'start', 14); } }
      ] };
    },
    /* marginal revenue product from a table */
    mrp: function (w) {
      var YM = w.tp[w.tp.length - 1] * 1.15, sy = 10 / YM, bw = 10 / (w.tp.length + 0.5), mp = w.tp[w.n] - w.tp[w.n - 1];
      return { title: 'Worked out: marginal revenue product', y: 'Total output', x: 'Workers', steps: [
        { cap: 'Total output with each number of workers.', draw: function (p) { w.tp.forEach(function (t, i) { if (i) rect(p, (i - 0.4) * bw, 0, (i + 0.4) * bw, t * sy, i === w.n ? 'rgba(74,176,245,.85)' : 'rgba(74,176,245,.35)', ''); if (i) p.text(i * bw, -0.6, String(i), WHITE, 'middle', 12); }); } },
        { cap: 'Worker ' + w.n + ' adds ' + w.tp[w.n] + ' − ' + w.tp[w.n - 1] + ' = ' + mp + ' units. That is the marginal product (MP).', draw: function (p) { rect(p, (w.n - 0.4) * bw, w.tp[w.n - 1] * sy, (w.n + 0.4) * bw, w.tp[w.n] * sy, 'rgba(245,197,55,.95)', ''); p.text((w.n + 0.5) * bw, (w.tp[w.n] + w.tp[w.n - 1]) / 2 * sy, 'MP ' + mp, WARN, 'start', 13); } },
        { cap: 'Each unit sells for $' + w.P + ', so MRP = MP × P = ' + mp + ' × $' + w.P + ' = $' + mp * w.P + '. Hire worker ' + w.n + ' if the wage is less than that.', draw: function (p) { p.text(0.4, 9.5, 'MRP = ' + mp + ' × $' + w.P + ' = $' + mp * w.P, WARN, 'start', 14); } }
      ] };
    },
    /* externality deadweight loss */
    extdwl: function (w) {
      /* fixed shape (not to scale), real numbers on the labels */
      var qm = 6.6, qo = 4.4, sl = 0.7, P0 = 4.2, up = 2 * sl * (qm - qo), Po = P0 + sl * (qm - qo), dwl = w.mec * (w.qm - w.qo) / 2;
      var D = function (p) { p.line(0, P0 + sl * qm, 9.4, P0 + sl * qm - sl * 9.4, C.d, 'MSB', { w: 3, lx: 4, ly: 4 }); };
      var Sx = function (p, u, col, lab, o) { var y0 = P0 - sl * qm + u, x0 = Math.max(0, -y0 / sl), x1 = Math.min(9.4, (9.6 - y0) / sl); p.line(x0, y0 + sl * x0, x1, y0 + sl * x1, col, lab, o || { w: 3, lx: 4, ly: 4 }); };
      return { title: 'Worked out: deadweight loss from pollution', y: 'Price and cost', x: 'Quantity (not to scale)', steps: [
        { cap: 'The market ignores the pollution and makes ' + w.qm + ' units, where demand (MSB) meets the firm’s own costs (MPC).', draw: function (p) { D(p); Sx(p, 0, C.s, 'MPC'); p.dot(qm, P0, '', WHITE); p.vguide(qm, P0, String(w.qm)); } },
        { cap: 'Each unit also does $' + w.mec + ' of harm to others, so the true cost (MSC) is $' + w.mec + ' higher. Society’s best amount is ' + w.qo + '.', draw: function (p) { Sx(p, up, BAD, 'MSC'); p.dot(qo, Po, '', GOOD); p.vguide(qo, Po, String(w.qo), GOOD); p.line(qm + 0.25, P0, qm + 0.25, P0 + up, WARN, '', { w: 4 }); p.text(qm + 0.45, P0 + up / 2, '$' + w.mec, WARN, 'start', 13); } },
        { cap: 'The extra ' + (w.qm - w.qo) + ' units cost society more than they are worth: the triangle is the deadweight loss.', draw: function (p) { p.area([[qo, Po], [qm, P0 + up], [qm, P0]], F.dwl, 'DWL', (qo + 2 * qm) / 3 - 0.1, (Po + 2 * P0 + up) / 3 - 0.15); } },
        { cap: '½ × harm per unit × extra units = ½ × $' + w.mec + ' × ' + (w.qm - w.qo) + ' = ' + m(dwl) + '.', draw: function (p) { p.text(0.4, 9.6, '½ × $' + w.mec + ' × ' + (w.qm - w.qo) + ' = ' + m(dwl), WARN, 'start', 14); } }
      ] };
    },
    /* progressive / regressive / proportional */
    taxtype: function (w) {
      var YM = Math.max(w.r1, w.r2) * 1.4, sy = 10 / YM;
      return { title: 'Worked out: what kind of tax?', y: 'Share of income paid', x: '', steps: [
        { cap: 'Ana pays ' + m(w.t1) + ' and Ben pays ' + m(w.t2) + '. Ben pays more dollars, but that is not the test.', draw: function (p) { p.text(2.5, 9.3, 'Ana: ' + m(w.t1) + ' of ' + m(w.i1), C.d, 'middle', 12.5); p.text(7.5, 9.3, 'Ben: ' + m(w.t2) + ' of ' + m(w.i2), C.s, 'middle', 12.5); } },
        { cap: 'Compare the PERCENT of income. Ana: ' + m(w.t1) + ' ÷ ' + m(w.i1) + ' = ' + w.r1 + '%. Ben: ' + m(w.t2) + ' ÷ ' + m(w.i2) + ' = ' + w.r2 + '%.', draw: function (p) { rect(p, 1.5, 0, 3.5, w.r1 * sy, 'rgba(74,176,245,.8)', w.r1 + '%'); rect(p, 6.5, 0, 8.5, w.r2 * sy, 'rgba(242,102,139,.8)', w.r2 + '%'); p.text(2.5, -0.6, 'Ana', C.d, 'middle', 12.5); p.text(7.5, -0.6, 'Ben', C.s, 'middle', 12.5); } },
        { cap: w.kind === 'progressive' ? 'The higher earner pays a BIGGER share: progressive.' : w.kind === 'regressive' ? 'The higher earner pays a SMALLER share: regressive, even though he pays more dollars.' : 'Both pay the SAME share: proportional (a flat tax).', draw: function (p) { p.text(5, 8.1, w.kind.charAt(0).toUpperCase() + w.kind.slice(1), WARN, 'middle', 16); } }
      ] };
    }
  };
  X.work = function (ws) {
    var b = B[ws.k]; if (!b) return null;
    try { var d = b(ws); n++; return X.add('w' + n, d); } catch (e) { return null; }
  };
})();
