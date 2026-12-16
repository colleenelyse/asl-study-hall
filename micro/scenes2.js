/* AP Micro: more "Watch it step by step" walkthroughs (2026-12-16), so the animation matches what the question asks.
   1. Any question with a 2 × 2 payoff table gets a walkthrough of ITS OWN table (payScene).
   2. New scenes: long-run entry, exit, a tax, and new technology; efficiency; MR vs. MC; monopoly taxes, elasticity, and regulation; least-cost inputs;
      paying for a public good; overused resources; a subsidy.
   3. MAP: question key → the scene to show first. Uses the drawing kit in graphs.js and the player in explain.js. */
(function () {
  var MI = window.MI, X = MI.explain, k = X.kit, rect = k.rect, C = k.C, F = k.F, GOOD = k.GOOD, WARN = k.WARN, BAD = k.BAD, WHITE = k.WHITE, K = MI.cost;
  var none = function () {};

  /* ---------- 1. payoff tables ---------- */
  /* t = { a, b: player names, r: [row names], c: [column names], v: [[ [a,b],[a,b] ],[ ... ]] } */
  function payScene(t, title, end) {
    var v = t.v, cx = [4, 8], cy = [7, 3], cells = [];
    function ring(p, r, c, who, col) { var x = cx[c] + (who ? 0.75 : -0.75), y = cy[r]; p.path([[x - 0.6, y - 0.75], [x + 0.6, y - 0.75], [x + 0.6, y + 0.95], [x - 0.6, y + 0.95], [x - 0.6, y - 0.75]], col, '', { w: 3 }); }
    /* best replies: A picks a row for each column, B picks a column for each row (a tie rings both) */
    function bestA(c) { return v[0][c][0] === v[1][c][0] ? [0, 1] : v[0][c][0] > v[1][c][0] ? [0] : [1]; }
    function bestB(r) { return v[r][0][1] === v[r][1][1] ? [0, 1] : v[r][0][1] > v[r][1][1] ? [0] : [1]; }
    function capA(c) { var b = bestA(c), h = 'If ' + t.b + ' picks ' + t.c[c] + ', ' + t.a + ' compares ' + v[0][c][0] + ' (' + t.r[0] + ') with ' + v[1][c][0] + ' (' + t.r[1] + '). '; return h + (b.length > 1 ? 'They are the same.' : t.r[b[0]] + ' is better.'); }
    function capB(r) { var b = bestB(r), h = 'If ' + t.a + ' picks ' + t.r[r] + ', ' + t.b + ' compares ' + v[r][0][1] + ' (' + t.c[0] + ') with ' + v[r][1][1] + ' (' + t.c[1] + '). '; return h + (b.length > 1 ? 'They are the same.' : t.c[b[0]] + ' is better.'); }
    function dom(x, y, names, who) { return x.length === 1 && y.length === 1 && x[0] === y[0] ? ' ' + names[x[0]] + ' wins both times, so it is ' + who + '’s dominant strategy.' : ' ' + who + '’s best choice ' + (x.length === 1 && y.length === 1 ? 'changes, so it has no dominant strategy.' : 'is not strictly better both times, so it has no strictly dominant strategy.'); }
    [0, 1].forEach(function (r) { [0, 1].forEach(function (c) { if (bestA(c).indexOf(r) >= 0 && bestB(r).indexOf(c) >= 0) cells.push([r, c]); }); });
    var nm = function (q) { return '(' + t.r[q[0]] + ', ' + t.c[q[1]] + ')'; };
    var fin = cells.length === 1 ? 'Only one box has both numbers outlined: ' + nm(cells[0]) + '. Neither player would switch alone, so it is the Nash equilibrium.'
      : cells.length ? 'These boxes have both numbers outlined: ' + cells.map(nm).join(' and ') + '. Each one is a Nash equilibrium, because neither player would switch alone.'
      : 'No box has both numbers outlined. In every box, someone would want to switch, so there is no Nash equilibrium here.';
    return { title: title || 'This payoff table, one choice at a time', noAxes: true, steps: [
      { cap: 'In each box, the first number is ' + t.a + '’s payoff and the second is ' + t.b + '’s.', draw: function (p) {
        [0, 1].forEach(function (r) { [0, 1].forEach(function (c) { rect(p, cx[c] - 2, cy[r] - 2, cx[c] + 2, cy[r] + 2, 'rgba(255,255,255,.06)');
          p.text(cx[c] - 0.75, cy[r] - 0.2, String(v[r][c][0]), C.d, 'middle', 23); p.text(cx[c], cy[r] - 0.2, ',', WHITE, 'middle', 23); p.text(cx[c] + 0.75, cy[r] - 0.2, String(v[r][c][1]), C.s, 'middle', 23); }); });
        p.path([[2, 9], [10, 9], [10, 1], [2, 1], [2, 9]], C.ax, '', { w: 1.6 }); p.line(6, 9, 6, 1, C.ax, '', { w: 1.6 }); p.line(2, 5, 10, 5, C.ax, '', { w: 1.6 });
        p.text(6, 10.1, t.b, C.s, 'middle', 15); [0, 1].forEach(function (c) { p.text(cx[c], 9.25, t.c[c], C.s, 'middle', 15); });
        p.text(1.8, 4.9, t.a, C.d, 'end', 15); [0, 1].forEach(function (r) { p.text(1.8, cy[r], t.r[r], C.d, 'end', t.r[r].length > 11 ? 12 : 15); }); } },
      { cap: capA(0), draw: function (p) { bestA(0).forEach(function (r) { ring(p, r, 0, 0, C.d); }); } },
      { cap: capA(1) + dom(bestA(0), bestA(1), t.r, t.a), draw: function (p) { bestA(1).forEach(function (r) { ring(p, r, 1, 0, C.d); }); } },
      { cap: 'Now ' + t.b + '. ' + capB(0), draw: function (p) { bestB(0).forEach(function (c) { ring(p, 0, c, 1, C.s); }); } },
      { cap: capB(1) + dom(bestB(0), bestB(1), t.c, t.b), draw: function (p) { bestB(1).forEach(function (c) { ring(p, 1, c, 1, C.s); }); } },
      { cap: fin + (end ? ' ' + end : ''), draw: function (p) { cells.forEach(function (q) { p.path([[cx[q[1]] - 1.85, cy[q[0]] - 1.85], [cx[q[1]] + 1.85, cy[q[0]] - 1.85], [cx[q[1]] + 1.85, cy[q[0]] + 1.85], [cx[q[1]] - 1.85, cy[q[0]] + 1.85], [cx[q[1]] - 1.85, cy[q[0]] - 1.85]], WARN, '', { w: 3 }); p.text(cx[q[1]], cy[q[0]] + 1.25, '★ Nash', WARN, 'middle', 12.5); }); } }
    ] };
  }
  function parse(q) {
    var m = /<table class="pay">([\s\S]*?)<\/table>/.exec(q || ''); if (!m) return null;
    var th = [], td = []; m[1].replace(/<th>([\s\S]*?)<\/th>/g, function (_, x) { if (x) th.push(x.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')); return _; }).replace(/<td>([\s\S]*?)<\/td>/g, function (_, x) { td.push(x.replace(/<[^>]+>/g, '').replace(/[()$\s]/g, '').replace(/−/g, '-').split(',').map(Number)); return _; });
    if (th.length !== 4 || td.length !== 4 || td.some(function (x) { return x.length !== 2 || isNaN(x[0]) || isNaN(x[1]); })) return null;
    var sp = th.map(function (x) { return x.split(/:\s*/); }); if (sp.some(function (x) { return x.length !== 2; })) return null;
    return { b: sp[0][0], c: [sp[0][1], sp[1][1]], a: sp[2][0], r: [sp[2][1], sp[3][1]], v: [[td[0], td[1]], [td[2], td[3]]] };
  }
  X.add('nash', payScene({ a: 'Shop A', b: 'Shop B', r: ['Early', 'Late'], c: ['Early', 'Late'], v: [[[5, 5], [1, 1]], [[1, 1], [4, 4]]] }, 'Finding a Nash equilibrium', 'A game can have one, two, or none.'));
  X.add('cartel', payScene({ a: 'Firm A', b: 'Firm B', r: ['Agree', 'Cheat'], c: ['Agree', 'Cheat'], v: [[[20, 20], [5, 30]], [[30, 5], [10, 10]]] }, 'Why cartels fall apart', 'Both would earn more by keeping the deal (20 each), but each one gains by secretly cheating.'));

  /* ---------- 2. the long run: the market on the left, one firm on the right ---------- */
  var m0 = K.minATC, q0 = K.minATCq, I0 = 9, J0 = 9 - 2 * (9 - m0);   /* demand P = I − Q; supply P = Q + J. They start where P = the lowest ATC. */
  var L = function (Q) { return 0.43 * Q; }, R = function (q) { return 5.5 + 0.43 * q; };
  function mD(p, I, lab, o) { var a = Math.max(0.4, I - 9.4), b = Math.min(9, I - 0.4); p.line(L(a), I - a, L(b), I - b, (o && o.col) || C.d, lab, { w: 2.8, dash: o && o.dash, lx: 3, ly: 8 }); }
  function mS(p, J, lab, o) { var a = Math.max(0.2, 0.3 - J), b = Math.min(9, 9.2 - J); p.line(L(a), a + J, L(b), b + J, (o && o.col) || C.s, lab, { w: 2.8, dash: o && o.dash, lx: 2, ly: -4 }); }
  function firm(p, t, dash) { p.fn(function (x) { return K.MC((x - 5.5) / 0.43) + t; }, R(2.2), R(9.4), C.mc, dash ? '' : 'MC', { w: 2.6, dash: dash, lx: -10, ly: -5 }); p.fn(function (x) { return K.ATC((x - 5.5) / 0.43) + t; }, R(1.9), R(9.6), C.atc, dash ? 'ATC₂' : 'ATC', { w: 2.6, dash: dash, lx: 2, ly: 4 }); }
  function price(p, P, col, lab) { p.line(0, P, L((I0 + 3 - P) > 9 ? 9 : 8.8), P, col, '', { w: 1.6, dash: true }); p.line(5.5, P, 9.7, P, col, lab, { w: 2.6, labAt: 0, lx: -4, ly: 4, anchor: 'end' }); }
  function frame(p) { [[0, 'The market'], [5.5, 'One firm']].forEach(function (a) { p.line(a[0], 0, a[0] + 4.2, 0, C.ax, '', { w: 2 }); p.line(a[0], 0, a[0], 9.6, C.ax, '', { w: 2 }); p.text(a[0] + 2.1, 10.2, a[1], WHITE, 'middle', 13.5); p.text(a[0] + 4.2, -0.75, 'Quantity', C.txt, 'end', 11.5); }); }
  function gap(p, P, t) { var q = K.qForP(P - t), a = K.ATC(q) + t; rect(p, R(0), Math.min(P, a), R(q), Math.max(P, a), P > a ? F.profit : F.loss, P > a ? 'Profit' : 'Loss'); }
  /* I1 = new demand, t = change in every firm's costs. The short run uses the old firms; the long run returns to the lowest ATC. */
  function longrun(title, I1, t, c) {
    var J1 = J0 + t, Ps = (I1 + J1) / 2, Pl = m0 + t, J2 = Pl - (I1 - Pl);
    return { title: title, noAxes: true, steps: [
      { cap: 'Start in long-run equilibrium. The market sets the price, and it just touches the lowest point of the firm’s ATC. Economic profit is zero.', draw: function (p) { frame(p); mD(p, I0, 'D'); mS(p, J0, 'S'); firm(p, 0); price(p, m0, C.p, 'P₁'); } },
      { cap: c[0], draw: function (p) { if (t) { firm(p, t, true); mS(p, J1, 'S₂', { col: WARN }); } else mD(p, I1, 'D₂', { col: WARN }); } },
      { cap: c[1], draw: function (p) { price(p, Ps, WARN, 'P₂'); gap(p, Ps, t); } },
      { cap: c[2], draw: function (p) { mS(p, J2, t ? 'S₃' : 'S₂', { col: GOOD, dash: true }); } },
      { cap: c[3], draw: function (p) { if (Math.abs(Pl - m0) > 0.01) price(p, Pl, GOOD, 'P₃'); p.dot(L(I1 - Pl), Pl, '', GOOD); p.dot(R(q0), Pl, t ? '' : 'zero profit', GOOD, -30, 20); } }
    ] };
  }
  X.add('entry', longrun('Long run: profit brings new firms in', 12, 0, ['Market demand rises, so the demand curve shifts right.', 'In the short run, the price jumps. Each firm makes a little more and earns economic profit: the green box.', 'Profit attracts new firms. As they enter, market supply shifts right and the price falls.', 'Entry stops when the price is back at the lowest ATC. Profit is zero again, each firm makes its old amount, and the market makes more because it has more firms. (If entry raises input costs, the price ends up higher than it started. If entry lowers them, it ends up lower.)']));
  X.add('exitlr', longrun('Long run: losses push firms out', 6.5, 0, ['Market demand falls, so the demand curve shifts left.', 'In the short run, the price drops. Each firm makes less and takes a loss: the pink box.', 'Losses push some firms out. As they exit, market supply shifts left and the price rises.', 'Exit stops when the price is back at the lowest ATC. The firms that stayed earn zero economic profit again, and the market is smaller.']));
  X.add('taxlr', longrun('Long run: a per-unit tax on every firm', I0, 1.5, ['The tax raises every firm’s MC and ATC. With higher costs, market supply shifts left (up).', 'In the short run, the price rises, but by less than the tax. Each firm now takes a loss.', 'Losses push some firms out, so supply shifts left again and the price keeps rising.', 'Exit stops when the price reaches the new lowest ATC. The price is higher, fewer firms are left, and profit is zero again.']));
  X.add('techlr', longrun('Long run: new technology lowers costs', I0, -1.2, ['New technology lowers every firm’s MC and ATC. With lower costs, market supply shifts right (down).', 'In the short run, the price falls, but by less than costs did. Each firm earns economic profit.', 'Profit attracts new firms, so supply shifts right again and the price keeps falling.', 'Entry stops when the price reaches the new, lower lowest ATC. Buyers pay less, and profit is zero again.']));

  X.add('effic', { title: 'Two kinds of efficiency', y: 'Price and cost', x: 'Quantity', steps: [
    { cap: 'Here is one firm in perfect competition, in the long run. The price line just touches the lowest point of ATC.', draw: function (p) { p.fn(K.MC, 1, 9.4, C.mc, 'MC', { lx: -8, ly: -6 }); p.fn(K.ATC, 1.6, 9.6, C.atc, 'ATC', { lx: 4, ly: 2 }); p.line(0, m0, 9.6, m0, C.p, 'P = MR', { w: 2.8, lx: 2, ly: 16, anchor: 'end' }); } },
    { cap: 'Allocative efficiency: P = MC. What buyers would pay for the last unit equals what it cost to make. That is the right AMOUNT for society.', draw: function (p) { p.dot(q0, m0, '', WHITE); p.vguide(q0, m0, 'Q', WHITE); p.text(2.7, 9.4, 'Allocative: P = MC', C.mc, 'start', 14); } },
    { cap: 'Productive efficiency: P = the lowest ATC. Each unit is made at the lowest possible COST.', draw: function (p) { p.text(2.7, 8.6, 'Productive: P = lowest ATC', C.atc, 'start', 14); } },
    { cap: 'Perfect competition gets both in the long run. Monopolies and monopolistically competitive firms charge more than MC, so they are not allocatively efficient.', draw: none }
  ] });

  X.add('mrmc', { title: 'Make more or make less? MR vs. MC', y: 'Dollars', x: 'Quantity', steps: [
    { cap: 'Marginal revenue (MR) is what one more unit brings in: here, $6. Marginal cost (MC) is what one more unit costs to make, and it rises.', draw: function (p) { p.line(0, 6, 9.4, 6, C.mr, 'MR', { w: 3 }); p.line(0, 1, 8.6, 9.6, C.mc, 'MC', { w: 3 }); } },
    { cap: 'At 3 units, the next unit brings in $6 and costs $4. That adds $2 to profit, so make MORE.', draw: function (p) { p.line(3, 4, 3, 6, GOOD, '', { w: 5 }); p.vguide(3, 4, '3', GOOD); p.text(2.8, 6.5, 'Make more →', GOOD, 'middle', 12.5); } },
    { cap: 'At 7 units, the last unit brought in $6 but cost $8. It lost $2, so make LESS.', draw: function (p) { p.line(7, 6, 7, 8, BAD, '', { w: 5 }); p.vguide(7, 6, '7', BAD); p.text(6.8, 8.3, '← Make less', BAD, 'end', 12.5); } },
    { cap: 'Profit is highest where they meet: MR = MC, at 5 units. This rule works for every kind of firm.', draw: function (p) { p.dot(5, 6, '', WHITE); p.vguide(5, 6, '5: most profit', WHITE); } }
  ] });

  /* ---------- 3. monopoly: demand P = 10 − Q, MR = 10 − 2Q, MC = 2 ---------- */
  function mono(p, mc) { p.line(0, 10, 9.6, 0.4, C.d, 'D', { w: 3, lx: 4, ly: 2 }); p.line(0, 10, 5, 0, C.mr, 'MR', { w: 3, lx: 6, ly: -8 }); if (mc != null) p.line(0, mc, 9.2, mc, C.mc, 'MC', { w: 2.8, lx: 5, ly: 4 }); }
  X.add('lumptax', { title: 'A lump-sum tax on a monopoly', y: 'Price and cost', x: 'Quantity', steps: [
    { cap: 'The monopoly makes 4 units, where MR = MC, and charges $6. Its ATC there is $3.50.', draw: function (p) { mono(p, 2); p.fn(function (q) { return 2 + 6 / q; }, 0.8, 9.4, C.atc, 'ATC', { w: 2.6, lx: 3, ly: -6 }); p.vguide(4, 6, '4', WHITE); p.dot(4, 6, '$6', WHITE); } },
    { cap: 'Profit is ($6 − $3.50) × 4 = $10.', draw: function (p) { p.area([[0, 3.5], [4, 3.5], [4, 6], [0, 6]], F.profit, 'Profit $10', 1.6, 5.2); } },
    { cap: 'Now a lump-sum tax of $4: one flat fee, no matter how much it makes. It acts like a fixed cost, so ATC goes up.', draw: function (p) { p.fn(function (q) { return 2 + 10 / q; }, 1.3, 9.4, WARN, 'ATC₂', { w: 2.6, dash: true, lx: 3, ly: -10 }); } },
    { cap: 'One more unit still costs $2 to make, so MC does not move. MR = MC is still at 4 units, and the price is still $6.', draw: function (p) { p.dot(4, 2, 'MC is the same', WHITE, 8, 18); } },
    { cap: 'Only profit changes: it falls by the $4 tax, from $10 to $6.', draw: function (p) { p.area([[0, 3.5], [4, 3.5], [4, 4.5], [0, 4.5]], 'rgba(176,60,96,.95)', '$4 tax', 2, 3.85); } }
  ] });
  X.add('unittax', { title: 'A per-unit tax on a monopoly', y: 'Price and cost', x: 'Quantity', steps: [
    { cap: 'The monopoly makes 4 units, where MR = MC, and charges $6.', draw: function (p) { mono(p, 2); p.vguide(4, 6, '4', WHITE); p.hguide(4, 6, '$6', WHITE); p.dot(4, 6, '', WHITE); } },
    { cap: 'Now a tax of $2 on EVERY unit. One more unit costs $2 more, so MC shifts up from $2 to $4.', draw: function (p) { p.line(0, 4, 9.2, 4, WARN, 'MC₂', { w: 2.8, dash: true, lx: 5, ly: 4 }); p.arrow(8, 2.2, 8, 3.8, WARN); } },
    { cap: 'MR meets the new MC at 3 units, so the monopoly makes less.', draw: function (p) { p.dot(3, 4, '', GOOD); p.vguide(3, 7, '3', GOOD); } },
    { cap: 'Go up to demand: the price rises to $7. It went up $1, less than the $2 tax. The monopoly made too little before, so the deadweight loss gets bigger.', draw: function (p) { p.hguide(3, 7, '$7', GOOD); p.dot(3, 7, 'New price: $7', GOOD); } }
  ] });
  X.add('elasmono', { title: 'A monopoly stays on the elastic part of demand', y: 'Price', x: 'Quantity', steps: [
    { cap: 'A monopoly’s demand and marginal revenue. On a straight demand line, MR reaches zero halfway along.', draw: function (p) { mono(p); p.vguide(5, 5, '5', WHITE); p.dot(5, 5, 'unit elastic', WHITE); } },
    { cap: 'On the top half, demand is elastic: cutting the price raises total revenue, so MR is above zero.', draw: function (p) { p.line(0, 10, 5, 5, GOOD, '', { w: 6 }); p.text(2.9, 8.6, 'Elastic: MR > 0', GOOD, 'start', 13); } },
    { cap: 'On the bottom half, demand is inelastic: cutting the price lowers total revenue, so MR is below zero.', draw: function (p) { p.line(5, 5, 9.6, 0.4, BAD, '', { w: 6 }); p.text(7.2, 3.9, 'Inelastic: MR < 0', BAD, 'start', 13); } },
    { cap: 'Making one more unit costs something, so MC is above zero. MR = MC can happen only where MR is above zero, too: on the elastic half.', draw: function (p) { p.line(0, 2, 9.2, 2, C.mc, 'MC', { w: 2.8, lx: 5, ly: 4 }); p.dot(4, 2, 'MR = MC', WHITE, -62, 18); p.vguide(4, 6, '4', WHITE); p.dot(4, 6, '', WHITE); } }
  ] });
  var nA = function (q) { return 1.5 + 12 / q; }, fq = (8.5 + Math.sqrt(8.5 * 8.5 - 48)) / 2, fp = 10 - fq;
  X.add('natmon', { title: 'Regulating a natural monopoly', y: 'Price and cost', x: 'Quantity', steps: [
    { cap: 'A natural monopoly, like a water company, has huge setup costs. ATC keeps falling all the way across the market, so one firm can serve everyone at a lower cost than two.', draw: function (p) { mono(p, 1.5); p.fn(nA, 1.45, 9.4, C.atc, 'ATC', { w: 2.8, lx: 3, ly: -6 }); } },
    { cap: 'With no rules, it picks MR = MC, then charges the price on the demand curve. The price is high, and it makes too little.', draw: function (p) { p.vguide(4.25, 5.75, 'No rules', WHITE); p.dot(4.25, 5.75, 'Monopoly price', WHITE); } },
    { cap: 'Socially optimal price: P = MC. That is the efficient amount, but the price is below ATC, so the firm loses money. It needs a subsidy to stay open.', draw: function (p) { rect(p, 0, 1.5, 8.5, nA(8.5), F.loss, 'Loss'); p.vguide(8.5, 1.5, 'P = MC', BAD); p.dot(8.5, 1.5, '', BAD); } },
    { cap: 'Fair-return price: P = ATC. The firm earns zero economic profit, so it can stay open with no subsidy.', draw: function (p) { p.vguide(fq, fp, 'P = ATC', GOOD); p.dot(fq, fp, 'Fair return', GOOD, 8, -8); } },
    { cap: 'Compared with no rules, the fair-return price is lower and more gets made. It still falls a little short of the efficient amount.', draw: none }
  ] });

  /* ---------- 4. inputs, public goods, shared resources, subsidy ---------- */
  function bar(p, x, h, col, lab) { rect(p, x - 0.75, 0, x + 0.75, h, col, lab); }
  X.add('leastcost', { title: 'The cheapest mix of workers and machines', y: 'Extra output per $1', x: '', steps: [
    { cap: 'The last worker adds 30 units and costs $10: 30 ÷ 10 = 3 units per dollar.', draw: function (p) { p.text(1.5, -0.8, 'Workers', C.d, 'middle', 13); bar(p, 1.5, 6, 'rgba(74,176,245,.8)', '3 per $1'); } },
    { cap: 'The last machine adds 40 units and costs $20: 40 ÷ 20 = 2 units per dollar. It adds more in all, but less per dollar.', draw: function (p) { p.text(3.6, -0.8, 'Machines', C.s, 'middle', 13); bar(p, 3.6, 4, 'rgba(242,102,139,.8)', '2 per $1'); } },
    { cap: 'A dollar buys more from workers right now. So use more workers and fewer machines.', draw: function (p) { p.text(3.4, 8.2, 'More workers, fewer machines', GOOD, 'middle', 13); } },
    { cap: 'As it adds workers, each new one adds less. With fewer machines, the last one adds more. The bars move toward each other.', draw: function (p) { p.arrow(4.8, 5, 6, 5, WHITE); } },
    { cap: 'Stop when they match: MP ÷ price is the same for both inputs. That is the least-cost rule.', draw: function (p) { bar(p, 7, 5, 'rgba(74,176,245,.8)', '2.5'); bar(p, 9.1, 5, 'rgba(242,102,139,.8)', '2.5'); p.text(7, -0.8, 'Workers', C.d, 'middle', 13); p.text(9.1, -0.8, 'Machines', C.s, 'middle', 13); p.text(8, 5.6, 'Equal', WARN, 'middle', 14); } },
    { cap: 'If the wage rises, workers give less per dollar, so the firm switches toward machines. And for the most PROFIT, each input’s MRP must also equal its own price.', draw: none }
  ] });
  X.add('pgood', { title: 'Is a public good worth its cost?', y: 'Dollars', x: '', steps: [
    { cap: 'Three neighbors want a path light. It costs $24. Once it is on, everyone can use it.', draw: function (p) { p.line(0, 24 / 3.2, 9.6, 24 / 3.2, BAD, 'Cost: $24', { w: 2.8, labAt: 0, lx: 8, ly: -7 }); } },
    { cap: 'Rosa values it at $12, Dev at $10, and Lin at $8. Alone, none of them would pay $24.', draw: function (p) { [[1, 12, 'Rosa', 'rgba(74,176,245,.8)'], [2.8, 10, 'Dev', 'rgba(242,102,139,.8)'], [4.6, 8, 'Lin', 'rgba(166,133,242,.85)']].forEach(function (b) { bar(p, b[0], b[1] / 3.2, b[3], '$' + b[1]); p.text(b[0], -0.8, b[2], WHITE, 'middle', 13); }); } },
    { cap: 'They all enjoy the SAME light, so add their values: $12 + $10 + $8 = $30.', draw: function (p) { rect(p, 6.7, 0, 8.7, 12 / 3.2, 'rgba(74,176,245,.8)', '$12'); rect(p, 6.7, 12 / 3.2, 8.7, 22 / 3.2, 'rgba(242,102,139,.8)', '$10'); rect(p, 6.7, 22 / 3.2, 8.7, 30 / 3.2, 'rgba(166,133,242,.85)', '$8'); p.text(7.7, -0.8, 'Total: $30', WHITE, 'middle', 13); } },
    { cap: '$30 is more than $24, so the light is worth building.', draw: function (p) { p.text(7.7, 9.6, '$30 > $24 ✓', GOOD, 'middle', 14); } },
    { cap: 'But each neighbor can wait for someone else to pay and still enjoy it: a free rider. So the market often does not build it, and the town may pay for it with taxes.', draw: none }
  ] });
  var fish = [100, 180, 230, 240, 220];
  X.add('commons', { title: 'The tragedy of the commons', y: 'Fish caught in all', x: '', steps: [
    { cap: 'Anyone can fish this lake (nonexcludable), but a fish I catch is gone for you (rival). That makes it a common resource.', draw: function (p) { bar(p, 1.2, 100 / 28, 'rgba(74,176,245,.8)', '100'); p.text(1.2, -0.6, '1', WHITE); p.text(5, -1.15, 'Boats on the lake', C.txt, 'middle', 12); } },
    { cap: 'More boats come. The total goes up, but by less each time: 100, 180, 230, 240.', draw: function (p) { [1, 2, 3].forEach(function (i) { bar(p, 1.2 + i * 1.85, fish[i] / 28, 'rgba(74,176,245,.8)', String(fish[i])); p.text(1.2 + i * 1.85, -0.65, String(i + 1), WHITE); }); } },
    { cap: 'If the boats share the catch equally, a 5th boat still takes home 220 ÷ 5 = 44 fish. If that covers its costs, it comes.', draw: function (p) { bar(p, 8.6, 220 / 28, 'rgba(255,107,107,.8)', '220'); p.text(8.6, -0.65, '5', WHITE); } },
    { cap: 'But the total FELL from 240 to 220. The 5th boat hurt all the others and didn’t have to pay for it. So the lake gets overused.', draw: function (p) { p.arrow(6.9, 9.2, 8.5, 8.3, BAD); p.text(7.8, 9.5, 'The total falls by 20', BAD, 'middle', 13); } },
    { cap: 'The fix is to limit use: permits, catch limits, a fee for each boat, or giving someone ownership of the lake.', draw: function (p) { p.text(0.5, 9.5, 'Permits, limits, or a fee', GOOD, 'start', 13.5); } }
  ] });
  X.add('subsidy', { title: 'A subsidy in a market that already works', y: 'Price', x: 'Quantity', steps: [
    { cap: 'With no externalities, this market is already efficient: $5 and 5 units.', draw: function (p) { p.line(0, 10, 9.5, 0.5, C.d, 'D', { w: 3 }); p.line(0, 0, 9.2, 9.2, C.s, 'S', { w: 3 }); p.dot(5, 5, '', WHITE); p.vguide(5, 5, '5', WHITE); } },
    { cap: 'The government pays sellers $2 for each unit. That lowers their costs, so supply shifts down by $2.', draw: function (p) { p.line(2, 0, 9.6, 7.6, GOOD, 'S₂', { w: 3, dash: true }); p.arrow(8, 7.8, 8, 6.2, GOOD); } },
    { cap: 'Now 6 units sell. Buyers pay $4. Sellers get $4 plus the $2 subsidy: $6.', draw: function (p) { p.vguide(6, 6, '6', GOOD); p.hguide(6, 4, '$4', GOOD); p.hguide(6, 6, '$6', GOOD); p.dot(6, 4, '', GOOD); } },
    { cap: 'The 6th unit costs more to make than buyers think it is worth. That is too MUCH output, so there is deadweight loss.', draw: function (p) { p.area([[5, 5], [6, 6], [6, 4]], F.dwl); p.text(6.5, 4.85, 'DWL', WARN, 'start', 13); } },
    { cap: 'The government spends $2 × 6 = $12. A subsidy helps only when the market was making too little, as with a positive externality.', draw: none }
  ] });

  /* ---------- which scenes go with which lesson and question ---------- */
  var T = X.topics;
  T['3.5'] = ['pc', 'mrmc']; T['3.7'] = ['entry', 'exitlr', 'effic']; T['4.2'] = ['monopoly', 'elasmono', 'lumptax', 'unittax', 'natmon'];
  T['4.5'] = ['game', 'nash', 'cartel']; T['5.3'] = ['mrp', 'leastcost']; T['6.3'] = ['pubgoods', 'pgood', 'commons']; T['6.4'] = ['tax', 'unittax', 'lumptax', 'natmon', 'subsidy'];
  var MAP = { mrmc: '3:38 3:41 3:42 4:24', pc: '3:56 3:57 3:67', structures: '3:58', entry: '3:59 3:60 3:61 3:62 3:70 3:78', exitlr: '3:69', taxlr: '3:68', techlr: '3:66', effic: '3:63 3:64 3:65',
    lumptax: '4:16 6:41', unittax: '4:17 6:42', elasmono: '4:18', natmon: '4:20 4:21 4:22 6:43 6:44', cartel: '4:41 4:44', nash: '4:43', game: '4:42 4:57', monopoly: '6:45',
    leastcost: '5:41 5:42 5:43 5:44 5:45 5:46 5:47 5:48', pgood: '6:28 6:29 6:30 6:63', commons: '6:25 6:31 6:64', subsidy: '6:46' }, BY = {};
  Object.keys(MAP).forEach(function (id) { MAP[id].split(' ').forEach(function (q) { BY[q] = id; }); });
  var old = X.forItem;
  X.forItem = function (it) {
    if (it.pairs) return null;
    var t = parse(it.q);
    if (t) { X.add('pay', payScene(t)); return ['pay']; }   /* one slot, refilled for each question */
    var list = old(it), id = it.key && BY[it.key];
    if (id) list = [id].concat((list || []).filter(function (x) { return x !== id && (T[it.t] || []).indexOf(x) >= 0; }));
    return list && list.length ? list.slice(0, 3) : list;
  };
  X.pay = { parse: parse, scene: payScene }; X.map = BY;
})();
