/* asl.cool/micro — final-review drills:
   MI.drill.tap   "Read the graph" (tap the area or point)
   MI.drill.which "Which graph?" (match an event to its graph)
   MI.drill.crunch "Number crunch" (fresh numbers every time)
   Each make(unit or 0, n) returns quiz items for the app's quiz runner. */
(function () {
  var C = MI.C, Plot = MI.Plot, svg = MI.svg, cost = MI.cost, D = MI.mkt.D, S = MI.mkt.S, Sq = MI.mkt.Sq, Dq = MI.mkt.Dq;
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { return MI.ui.shuffle(a); }
  function r2(n) { return Math.round(n * 100) / 100; }
  function money(n) { var neg = n < 0; n = Math.abs(n); var s = '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ''); s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return neg ? '−' + s : s; }
  MI.drill = {};

  /* ===================== Read the graph ===================== */
  function bare(fn) { MI.bare = true; try { return fn(); } finally { MI.bare = false; } }
  var SC = {};
  SC.ppc = { u: 1, title: 'Production possibilities curve',
    draw: function (p) {
      p.axes('Robots', 'Pizzas');
      p.fn(function (x) { return x >= 8.5 ? 0 : 8.5 * Math.sqrt(1 - x * x / 72.25); }, 0, 8.5, C.d, 'PPC', { labAt: 20, lx: 4, ly: -6 });
      p.hotDot(8.5 * Math.cos(0.75), 8.5 * Math.sin(0.75), 'on1'); p.hotDot(8.5 * Math.cos(1.25), 8.5 * Math.sin(1.25), 'on2');
      p.hotDot(3.4, 3.2, 'in'); p.hotDot(7.4, 7.3, 'out');
    },
    t: { on1: ['A point on the curve', 'On the curve = efficient: all resources are used fully.'], on2: ['A point on the curve', 'On the curve = efficient.'],
      'in': ['The point inside the curve', 'Inside = attainable but inefficient: some resources sit idle or are wasted.'], out: ['The point outside the curve', 'Outside = not attainable with today’s resources and technology.'] },
    asks: [[['in'], 'Tap a point that is attainable but inefficient.'], [['out'], 'Tap a point the economy cannot reach right now.'], [['on1', 'on2'], 'Tap a point that is efficient.'], [['in'], 'Tap the point that shows unemployment of resources.']] };
  SC.surplus = { u: 2, title: 'Market equilibrium',
    draw: function (p) {
      p.axes('Price', 'Quantity');
      p.hotArea([[0, 10], [5, 5], [0, 5]], 'cs'); p.hotArea([[0, 1], [5, 5], [0, 5]], 'ps');
      p.line(0, 10, 9.5, 0.5, C.d, 'D', { labAt: 1 }); p.line(0, 1, 10, 9, C.s, 'S'); p.guide(5, 5, 'Qe', 'Pe'); p.hotDot(5, 5, 'eq');
    },
    t: { cs: ['Consumer surplus', 'Consumer surplus is below demand and above the price: buyers were willing to pay more than they paid.'], ps: ['Producer surplus', 'Producer surplus is above supply and below the price: sellers would have taken less than they got.'], eq: ['Equilibrium', 'Equilibrium is where supply and demand cross: quantity supplied = quantity demanded.'] },
    asks: [[['cs'], 'Tap consumer surplus.'], [['ps'], 'Tap producer surplus.'], [['eq'], 'Tap the equilibrium.']] };
  SC.tax = { u: 2, title: 'Per-unit tax on sellers',
    draw: function (p) {
      var q = 3.5, pb = 6.5, ps = 3.8;
      p.axes('Price', 'Quantity');
      p.hotArea([[0, 10], [q, pb], [0, pb]], 'cs'); p.hotArea([[0, pb], [q, pb], [q, ps], [0, ps]], 'rev'); p.hotArea([[0, 1], [q, ps], [0, ps]], 'ps'); p.hotArea([[q, pb], [5, 5], [q, ps]], 'dwl');
      p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D', { labAt: 1 }); p.line(0, 1, 10, 9, C.s, 'S'); p.line(0, 3.7, 7.5, 9.7, C.s, 'S + tax', { dash: true });
      p.guide(q, pb, 'Qt', 'P1'); p.hguide(q, ps, 'P2'); p.guide(5, 5, 'Qe', 'Pe');
      p.hotDot(q, pb, 'pb'); p.hotDot(q, ps, 'pss'); p.hotDot(5, 5, 'eq');
    },
    t: { cs: ['Consumer surplus after the tax', 'Below demand, above the price buyers now pay (P1).'], ps: ['Producer surplus after the tax', 'Above supply, below the price sellers now keep (P2).'], rev: ['Tax revenue', 'Tax revenue = tax per unit (P1 − P2) × the new quantity (Qt): the rectangle between the two prices.'],
      dwl: ['Deadweight loss', 'The triangle between Qt and Qe: trades worth making that no longer happen because of the tax.'], pb: ['The price buyers pay', 'Buyers pay P1: where Qt meets demand (and the taxed supply curve).'], pss: ['The price sellers keep', 'Sellers keep P2: where Qt meets the original supply curve. The gap P1 − P2 is the tax.'], eq: ['The old equilibrium', 'Before the tax, the market sat where S and D cross.'] },
    asks: [[['rev'], 'Tap the government’s tax revenue.'], [['dwl'], 'Tap the deadweight loss from the tax.'], [['cs'], 'Tap consumer surplus after the tax.'], [['ps'], 'Tap producer surplus after the tax.'], [['pb'], 'Tap the point that shows the price buyers pay after the tax.'], [['pss'], 'Tap the point that shows the price sellers keep after the tax.'], [['eq'], 'Tap the equilibrium before the tax.']] };
  SC.ceiling = { u: 2, title: 'Price ceiling',
    draw: function (p) {
      p.axes('Price', 'Quantity');
      p.hotArea([[0, 10], [2.5, 7.5], [2.5, 3], [0, 3]], 'cs'); p.hotArea([[0, 1], [2.5, 3], [0, 3]], 'ps'); p.hotArea([[2.5, 7.5], [5, 5], [2.5, 3]], 'dwl');
      p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D', { labAt: 1 }); p.line(0, 1, 10, 9, C.s, 'S'); p.line(0, 3, 9.6, 3, C.soc, 'Ceiling', { lx: -50, ly: 16 });
      p.hotDot(2.5, 3, 'qs'); p.hotDot(7, 3, 'qd'); p.hotDot(5, 5, 'eq');
    },
    t: { cs: ['Consumer surplus', 'Below demand, above the ceiling price, for the units actually sold.'], ps: ['Producer surplus', 'Above supply, below the ceiling price. It shrinks a lot under a ceiling.'], dwl: ['Deadweight loss', 'Units between the amount sold and the old equilibrium no longer trade.'],
      qs: ['Quantity supplied at the ceiling', 'Sellers only offer this much at the low price, so this is how much is actually sold.'], qd: ['Quantity demanded at the ceiling', 'Buyers want this much at the low price. The gap to quantity supplied is the shortage.'], eq: ['The free-market equilibrium', 'Without the ceiling, the market would sit here.'] },
    asks: [[['dwl'], 'Tap the deadweight loss caused by the ceiling.'], [['qs'], 'Tap the point that shows how much is actually bought and sold.'], [['qd'], 'Tap the point that shows quantity demanded at the ceiling price.'], [['ps'], 'Tap producer surplus with the ceiling.'], [['cs'], 'Tap consumer surplus with the ceiling.']] };
  SC.tariff = { u: 2, title: 'Tariff',
    draw: function (p) {
      var pw = 3, pt = 4.5, a = Sq(pt), b = Dq(pt);
      p.axes('Price', 'Quantity');
      p.hotArea([[a, pt], [b, pt], [b, pw], [a, pw]], 'rev'); p.hotArea([[Sq(pw), pw], [a, pt], [a, pw]], 'dwl1'); p.hotArea([[b, pt], [Dq(pw), pw], [b, pw]], 'dwl2');
      p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D', { labAt: 1 }); p.line(0, 1, 10, 9, C.s, 'S');
      p.line(0, pw, 9.6, pw, C.p, 'Pw', { lx: -26, ly: 14 }); p.line(0, pt, 9.6, pt, C.soc, 'Pw + tariff', { lx: -70, ly: -6 });
      p.hotDot(Dq(pw), pw, 'qdw'); p.hotDot(b, pt, 'qdt');
    },
    t: { rev: ['Tariff revenue', 'Tariff per unit × the imports that still come in (the gap between domestic supply and demand at the higher price).'], dwl1: ['A deadweight loss triangle', 'Extra domestic production that costs more than buying it at the world price.'], dwl2: ['A deadweight loss triangle', 'Buyers who would have bought at the world price but don’t at the higher price.'],
      qdw: ['Quantity demanded with free trade', 'At the world price, buyers want this much.'], qdt: ['Quantity demanded with the tariff', 'The tariff raises the price, so buyers want less.'] },
    asks: [[['rev'], 'Tap the government’s tariff revenue.'], [['dwl1', 'dwl2'], 'Tap one of the deadweight loss areas from the tariff.'], [['qdt'], 'Tap the point that shows quantity demanded after the tariff.']] };
  SC.costs = { u: 3, title: 'Cost curves',
    draw: function (p) {
      p.axes('Cost', 'Output');
      p.fn(cost.MC, 1, 9.7, C.mc, 'MC'); p.fn(cost.ATC, 1.6, 10, C.atc, 'ATC', { labAt: 60 }); p.fn(cost.AVC, 0.5, 10, C.avc, 'AVC', { labAt: 60, ly: 14 });
      p.hotDot(4, cost.MC(4), 'mcmin'); p.hotDot(cost.minAVCq, cost.minAVC, 'avcmin'); p.hotDot(cost.minATCq, cost.minATC, 'atcmin');
    },
    t: { mcmin: ['The lowest point of MC', 'MC is lowest here. After this point, diminishing marginal returns make each extra unit cost more.'], avcmin: ['The lowest point of AVC (where MC crosses AVC)', 'This is the shutdown point: if price falls below it, the firm produces nothing.'], atcmin: ['The lowest point of ATC (where MC crosses ATC)', 'This is the break-even point: price here means zero economic profit.'] },
    asks: [[['avcmin'], 'Tap the shutdown point.'], [['atcmin'], 'Tap the break-even point.'], [['mcmin'], 'Tap the point where diminishing marginal returns begin.'], [['atcmin'], 'Tap the output where a firm is productively efficient.']] };
  SC.pcprofit = { u: 3, title: 'Perfectly competitive firm',
    draw: function (p) {
      var P = 6, q = 8, atc = cost.ATC(8);
      p.axes('Price, cost', 'Output');
      p.hotArea([[0, P], [q, P], [q, atc], [0, atc]], 'profit'); p.hotArea([[0, atc], [q, atc], [q, 0], [0, 0]], 'tc');
      p.fn(cost.MC, 1, 9.7, C.mc, 'MC'); p.fn(cost.ATC, 1.6, 10, C.atc, 'ATC', { labAt: 60 }); p.fn(cost.AVC, 0.5, 10, C.avc, 'AVC', { labAt: 60, ly: 14 });
      p.line(0, P, 9.8, P, C.p, 'MR'); p.hotDot(q, P, 'mrmc'); p.hotDot(cost.minATCq, cost.minATC, 'atcmin');
    },
    t: { profit: ['Economic profit', 'Profit = (P − ATC) × Q: the box between the price and ATC at the chosen output.'], tc: ['Total cost', 'Total cost = ATC × Q: the box from zero up to ATC.'], mrmc: ['MR = MC', 'The firm makes the quantity where MR = MC.'], atcmin: ['The lowest point of ATC', 'In the long run, entry pushes price down to this point.'] },
    asks: [[['profit'], 'Tap the firm’s economic profit.'], [['tc'], 'Tap the firm’s total cost.'], [['mrmc'], 'Tap the point that shows how much the firm makes.'], [['atcmin'], 'Tap where price will end up in the long run, after new firms enter.']] };
  SC.pcloss = { u: 3, title: 'Perfectly competitive firm',
    draw: function (p) {
      var P = 3.3, q = cost.qForP(P), atc = cost.ATC(q);
      p.axes('Price, cost', 'Output');
      p.hotArea([[0, atc], [q, atc], [q, P], [0, P]], 'loss'); p.hotArea([[0, P], [q, P], [q, 0], [0, 0]], 'tr');
      p.fn(cost.MC, 1, 9.7, C.mc, 'MC'); p.fn(cost.ATC, 1.6, 10, C.atc, 'ATC', { labAt: 60 }); p.fn(cost.AVC, 0.5, 10, C.avc, 'AVC', { labAt: 60, ly: 14 });
      p.line(0, P, 9.8, P, C.p, 'MR'); p.hotDot(q, P, 'mrmc'); p.hotDot(cost.minAVCq, cost.minAVC, 'avcmin');
    },
    t: { loss: ['The loss', 'Loss = (ATC − P) × Q: the box between ATC and the price.'], tr: ['Total revenue', 'Total revenue = P × Q: the box from zero up to the price.'], mrmc: ['MR = MC', 'Even with a loss, the firm makes the quantity where MR = MC, because P is above AVC.'], avcmin: ['The shutdown point', 'If price fell below this, the firm would shut down.'] },
    asks: [[['loss'], 'Tap the firm’s loss.'], [['tr'], 'Tap the firm’s total revenue.'], [['mrmc'], 'Tap the point that shows how much this firm makes in the short run.'], [['avcmin'], 'Tap the price where this firm would shut down.']] };
  var ATCm = function (q) { return cost.AVC(q) + 5 / q; }, Dm = function (q) { return 10 - q; }, MRm = function (q) { return 10 - 2 * q; };
  var QM = (0.4 + Math.sqrt(4.96)) / 0.6, QS = (1.4 + Math.sqrt(6.76)) / 0.6;
  SC.monopoly = { u: 4, title: 'Monopoly',
    draw: function (p) {
      var pm = Dm(QM), atc = ATCm(QM);
      p.axes('Price, cost', 'Quantity');
      p.hotArea([[0, 10], [QM, pm], [0, pm]], 'cs'); p.hotArea([[0, pm], [QM, pm], [QM, atc], [0, atc]], 'profit'); p.hotFn(Dm, cost.MC, QM, QS, 'dwl');
      p.line(0, 10, 9.6, 0.4, C.d, 'D', { labAt: 1 }); p.line(0, 10, 5, 0, C.mr, 'MR', { lx: 4, ly: -3 });
      p.fn(cost.MC, 1, 9.7, C.mc, 'MC'); p.fn(ATCm, 1.5, 10, C.atc, 'ATC', { labAt: 60 });
      p.hotDot(QM, MRm(QM), 'mrmc'); p.hotDot(QM, pm, 'price'); p.hotDot(QS, Dm(QS), 'eff');
    },
    t: { cs: ['Consumer surplus', 'Below demand, above the monopoly price.'], profit: ['Economic profit', '(P − ATC) × Q at the quantity where MR = MC.'], dwl: ['Deadweight loss', 'Between demand and MC, from the monopoly quantity to the efficient quantity: units worth more to buyers than they cost to make, but not made.'],
      mrmc: ['MR = MC', 'This point sets the QUANTITY. The price is found by going UP to demand.'], price: ['The monopoly price', 'Go up from the MR = MC quantity to the demand curve: that is the price.'], eff: ['The allocatively efficient point (P = MC)', 'Where demand meets MC. A monopoly makes less than this.'] },
    asks: [[['profit'], 'Tap the monopoly’s profit.'], [['dwl'], 'Tap the deadweight loss.'], [['cs'], 'Tap consumer surplus.'], [['mrmc'], 'Tap the point that decides how much the monopoly makes.'], [['price'], 'Tap the point that shows the monopoly’s price and quantity.'], [['eff'], 'Tap the allocatively efficient point.']] };
  SC.natmono = { u: 4, title: 'Natural monopoly',
    draw: function (p) {
      var ATC = function (q) { return 2 + 12 / q; };
      p.axes('Price, cost', 'Quantity');
      p.hotArea([[0, ATC(8)], [8, ATC(8)], [8, 2], [0, 2]], 'loss');
      p.line(0, 10, 9.6, 0.4, C.d, 'D', { labAt: 1 }); p.line(0, 10, 5, 0, C.mr, 'MR', { lx: 4, ly: -3 });
      p.fn(ATC, 1.5, 10, C.atc, 'ATC', { labAt: 50, ly: -6 }); p.line(0, 2, 9.7, 2, C.mc, 'MC', { lx: -26, ly: 15 });
      p.hotDot(4, 6, 'un'); p.hotDot(6, 4, 'fair'); p.hotDot(8, 2, 'so');
    },
    t: { un: ['The unregulated monopoly', 'MR = MC sets the quantity; price comes from demand. Highest price, smallest quantity.'], fair: ['The fair-return price (P = ATC)', 'Where demand meets ATC: the firm earns zero economic profit.'], so: ['The socially optimal price (P = MC)', 'Where demand meets MC: allocatively efficient, but the firm loses money.'], loss: ['The loss at the socially optimal price', 'At P = MC, ATC is above price, so the firm needs a subsidy to stay open.'] },
    asks: [[['fair'], 'Tap the fair-return price and quantity.'], [['so'], 'Tap the socially optimal price and quantity.'], [['un'], 'Tap what an unregulated natural monopoly would choose.'], [['loss'], 'Tap the loss the firm takes if it must charge P = MC.']] };
  SC.mclr = { u: 4, title: 'Monopolistic competition, long run',
    draw: function (p) {
      var q0 = 4.6, a0 = cost.ATC(q0), h = 1e-4, sl = (cost.ATC(q0 + h) - cost.ATC(q0 - h)) / (2 * h);
      var Dl = function (q) { return a0 + sl * (q - q0); }, MR = function (q) { return Dl(0) + 2 * sl * q; };
      p.axes('Price, cost', 'Quantity');
      p.fn(Dl, 0, 9.8, C.d, 'D', { labAt: 40, ly: -6 }); p.fn(MR, 0, 9, C.mr, 'MR', { labAt: 35, ly: 14 });
      p.fn(cost.MC, 1, 9.7, C.mc, 'MC'); p.fn(cost.ATC, 1.6, 10, C.atc, 'ATC', { labAt: 60 });
      p.hotDot(q0, a0, 'tan'); p.hotDot(cost.minATCq, cost.minATC, 'min'); p.hotDot(q0, MR(q0), 'mrmc');
    },
    t: { tan: ['Long-run price and quantity', 'Demand just touches ATC here, so P = ATC: zero economic profit.'], min: ['The lowest point of ATC', 'Productive efficiency would be here. The firm makes less than this: excess capacity.'], mrmc: ['MR = MC', 'This sets the quantity; the price is up on demand.'] },
    asks: [[['tan'], 'Tap the long-run price and quantity.'], [['min'], 'Tap the productively efficient output.'], [['mrmc'], 'Tap the point that decides the quantity.']] };
  SC.monopsony = { u: 5, title: 'Monopsony',
    draw: function (p) {
      var Sl = function (L) { return 1 + 0.8 * L; }, MRC = function (L) { return 1 + 1.6 * L; }, L = 8 / 2.4;
      p.axes('Wage', 'Workers');
      p.line(0, 1, 10, 9, C.s, 'S'); p.fn(MRC, 0, 5.6, C.mr, 'MRC'); p.line(0, 9, 10, 1, C.d, 'MRP', { labAt: 1, lx: -20, ly: -8 });
      p.hotDot(L, MRC(L), 'hire'); p.hotDot(L, Sl(L), 'wage'); p.hotDot(5, 5, 'comp');
    },
    t: { hire: ['MRP = MRC', 'The monopsony hires up to where MRP = MRC.'], wage: ['The wage paid', 'From the MRP = MRC quantity, go DOWN to the supply curve: that is the wage it must pay.'], comp: ['The competitive outcome', 'Where supply meets MRP: more workers and a higher wage than the monopsony chooses.'] },
    asks: [[['hire'], 'Tap the point that decides how many workers the monopsony hires.'], [['wage'], 'Tap the point that shows the wage the monopsony pays.'], [['comp'], 'Tap where a competitive labor market would end up.']] };
  SC.extneg = { u: 6, title: 'Negative externality',
    draw: function (p) {
      var MSC = function (q) { return 3.5 + 0.8 * q; }, qo = 6.5 / 1.8;
      p.axes('Price, cost', 'Quantity');
      p.hotFn(MSC, D, qo, 5, 'dwl');
      p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D = MSB', { labAt: 1, lx: -60, ly: -8 }); p.line(0, 1, 10, 9, C.s, 'MPC', { lx: -40, ly: 16 }); p.fn(MSC, 0, 8, C.soc, 'MSC');
      p.hotDot(5, 5, 'mkt'); p.hotDot(qo, D(qo), 'opt');
    },
    t: { dwl: ['Deadweight loss', 'The triangle between MSC and demand, from the optimal quantity to the market quantity: units that cost society more than they are worth.'], mkt: ['The market outcome', 'The market ignores the outside cost, so it settles where MPC meets demand: too much.'], opt: ['The socially optimal outcome', 'Where MSC = MSB.'] },
    asks: [[['dwl'], 'Tap the deadweight loss.'], [['mkt'], 'Tap the market outcome (no government action).'], [['opt'], 'Tap the socially optimal outcome.']] };
  SC.extpos = { u: 6, title: 'Positive externality',
    draw: function (p) {
      var MSB = function (q) { return 12.5 - q; }, qo = 11.5 / 1.8;
      p.axes('Price, benefit', 'Quantity');
      p.hotFn(MSB, S, 5, qo, 'dwl');
      p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'MPB', { labAt: 1, lx: 4, ly: 12 }); p.fn(MSB, 2.6, 10, C.atc, 'MSB', { labAt: 0 }); p.line(0, 1, 10, 9, C.s, 'S = MSC', { lx: -64, ly: 16 });
      p.hotDot(5, 5, 'mkt'); p.hotDot(qo, S(qo), 'opt');
    },
    t: { dwl: ['Deadweight loss', 'The triangle between MSB and supply, from the market quantity to the optimal quantity: valuable units that never get made.'], mkt: ['The market outcome', 'The market only counts private benefits, so it makes too little.'], opt: ['The socially optimal outcome', 'Where MSB = MSC.'] },
    asks: [[['dwl'], 'Tap the deadweight loss.'], [['mkt'], 'Tap the market outcome.'], [['opt'], 'Tap the socially optimal outcome.']] };

  /* ---- tap the curve: every curve the same color, no labels ---- */
  function cv(u, title, draw, t, asks) { return { u: u, title: title, nolab: true, draw: draw, t: t, asks: asks }; }
  SC.cvppc = cv(1, 'Two PPCs', function (p) {
    p.axes('Good Y', 'Good X');
    p.fn(function (x) { return x >= 6.5 ? 0 : 6.5 * Math.sqrt(1 - x * x / 42.25); }, 0, 6.5, C.d, '', { hot: 'old' });
    p.fn(function (x) { return x >= 9 ? 0 : 9 * Math.sqrt(1 - x * x / 81); }, 0, 9, C.d, '', { hot: 'new' });
  }, { old: ['The inner PPC', 'A PPC closer to the origin means FEWER resources or worse technology. Losses (like war damage) shift it IN.'], 'new': ['The outer PPC', 'Economic growth (more resources or better technology) shifts the PPC OUT, away from the origin.'] },
    [[['new'], 'This economy had economic growth. Tap its PPC AFTER the growth.'], [['old'], 'A war destroyed factories, so this economy’s PPC moved. Tap its PPC AFTER the war.']]);
  SC.cvsd = cv(2, 'Demand shift', function (p) {
    p.axes('Price', 'Quantity');
    p.line(0.5, 9.5, 9.5, 0.5, C.d, '', { hot: 'd1' }); p.line(3, 9.5, 10, 2.5, C.d, '', { hot: 'd2' }); p.line(0, 1, 10, 9, C.s, '', { hot: 's' });
  }, { d1: ['The left demand curve', 'A DECREASE in demand is a shift to the LEFT (less bought at every price).'], d2: ['The right demand curve', 'An INCREASE in demand is a shift to the RIGHT (more bought at every price).'], s: ['The supply curve', 'Supply slopes UP. Nothing changed for sellers here.'] },
    [[['d2'], 'Incomes rose and this is a normal good. Tap the NEW demand curve.'], [['s'], 'Tap the supply curve.'], [['d1'], 'A substitute just got cheaper. The two downward curves are demand before and after. Tap the demand curve AFTER the change.']]);
  SC.cvtax = cv(2, 'Per-unit tax', function (p) {
    p.axes('Price', 'Quantity');
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, '', { hot: 'd' }); p.line(0, 1, 10, 9, C.s, '', { hot: 's' }); p.line(0, 3.7, 7.5, 9.7, C.s, '', { hot: 'st' });
  }, { d: ['The demand curve', 'Demand slopes down. A tax on sellers doesn’t move it.'], s: ['The original supply curve', 'This is supply before the tax.'], st: ['Supply after the tax', 'A per-unit tax on sellers shifts supply UP (left) by the amount of the tax.'] },
    [[['st'], 'A per-unit tax is placed on sellers. Tap the supply curve AFTER the tax.'], [['s'], 'Tap the supply curve BEFORE the tax.']]);
  SC.cvcost = cv(3, 'Cost curves', function (p) {
    p.axes('Cost', 'Output');
    p.fn(cost.MC, 1, 9.7, C.mc, '', { hot: 'mc' }); p.fn(cost.ATC, 1.6, 10, C.atc, '', { hot: 'atc' }); p.fn(cost.AVC, 0.5, 10, C.avc, '', { hot: 'avc' }); p.fn(cost.AFC, 1.1, 10, C.afc, '', { hot: 'afc' });
  }, { mc: ['MC', 'MC is the “swoosh”: it dips, then climbs steeply, crossing AVC and ATC at their lowest points.'], atc: ['ATC', 'ATC is the higher U. It is always above AVC by the amount of AFC.'], avc: ['AVC', 'AVC is the lower U, under ATC. The gap between them shrinks as output grows.'], afc: ['AFC', 'AFC only falls: fixed cost spread over more and more units.'] },
    [[['mc'], 'Tap the marginal cost (MC) curve.'], [['atc'], 'Tap the average total cost (ATC) curve.'], [['avc'], 'Tap the average variable cost (AVC) curve.'], [['afc'], 'Tap the average fixed cost (AFC) curve.']]);
  SC.cvfirm = cv(3, 'Competitive firm', function (p) {
    p.axes('Price, cost', 'Output');
    p.fn(cost.MC, 1, 9.7, C.mc, '', { hot: 'mc' }); p.fn(cost.ATC, 1.6, 10, C.atc, '', { hot: 'atc' }); p.line(0, 6, 9.8, 6, C.p, '', { hot: 'p' });
  }, { mc: ['MC', 'The upward part of MC (above AVC) is the firm’s supply curve.'], atc: ['ATC', 'ATC is the U-shaped average cost curve.'], p: ['P = MR = D', 'A price taker’s demand is a flat line at the market price.'] },
    [[['p'], 'Tap this perfectly competitive firm’s demand curve.'], [['mc'], 'Tap the curve that becomes the firm’s supply curve (above AVC).'], [['p'], 'Tap the firm’s marginal revenue curve.']]);
  SC.cvmono = cv(4, 'Monopoly', function (p) {
    p.axes('Price, cost', 'Quantity');
    p.line(0, 10, 9.6, 0.4, C.d, '', { hot: 'd' }); p.line(0, 10, 5, 0, C.mr, '', { hot: 'mr' });
    p.fn(cost.MC, 1, 9.7, C.mc, '', { hot: 'mc' }); p.fn(ATCm, 1.5, 10, C.atc, '', { hot: 'atc' });
  }, { d: ['Demand', 'Demand is the outer straight line.'], mr: ['MR', 'MR starts at the same point as demand but falls twice as fast, so it is the steeper inner line.'], mc: ['MC', 'MC is the swoosh that dips and then rises steeply.'], atc: ['ATC', 'ATC is the U shape.'] },
    [[['mr'], 'Tap the monopoly’s marginal revenue curve.'], [['d'], 'Tap the monopoly’s demand curve.'], [['mc'], 'Tap the marginal cost curve.']]);
  SC.cvmpsy = cv(5, 'Monopsony', function (p) {
    var MRC = function (L) { return 1 + 1.6 * L; };
    p.axes('Wage', 'Workers');
    p.line(0, 1, 10, 9, C.s, '', { hot: 's' }); p.fn(MRC, 0, 5.6, C.mr, '', { hot: 'mrc' }); p.line(0, 9, 10, 1, C.d, '', { hot: 'mrp' });
  }, { s: ['Labor supply', 'Supply of labor slopes up; it is also the wage the firm must pay (AFC).'], mrc: ['MRC', 'For a monopsony, MRC is ABOVE supply and steeper, because raising the wage for one new worker raises it for everyone.'], mrp: ['MRP (labor demand)', 'MRP slopes down as marginal product falls.'] },
    [[['mrc'], 'Tap the monopsony’s marginal resource cost (MRC) curve.'], [['s'], 'Tap the labor supply curve.'], [['mrp'], 'Tap the firm’s demand for labor (MRP).']]);
  SC.cvext = cv(6, 'Negative externality', function (p) {
    p.axes('Price, cost', 'Quantity');
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, '', { hot: 'd' }); p.line(0, 1, 10, 9, C.s, '', { hot: 'mpc' }); p.fn(function (q) { return 3.5 + 0.8 * q; }, 0, 8, C.soc, '', { hot: 'msc' });
  }, { d: ['Demand (MSB)', 'Demand slopes down.'], mpc: ['MPC (supply)', 'MPC is the lower upward line: only the firm’s own costs.'], msc: ['MSC', 'MSC is the HIGHER upward line: private cost plus the harm to others.'] },
    [[['msc'], 'A factory pollutes. Tap the marginal social cost (MSC) curve.'], [['mpc'], 'Tap the marginal private cost (MPC) curve.']]);
  SC.cvpos = cv(6, 'Positive externality', function (p) {
    p.axes('Price, benefit', 'Quantity');
    p.line(0.5, D(0.5), 9.5, D(9.5), C.d, '', { hot: 'mpb' }); p.fn(function (q) { return 12.5 - q; }, 2.6, 10, C.atc, '', { hot: 'msb' }); p.line(0, 1, 10, 9, C.s, '', { hot: 's' });
  }, { mpb: ['MPB', 'MPB is the lower downward line: only the buyer’s own benefit.'], msb: ['MSB', 'MSB is the HIGHER downward line: private benefit plus the benefit to others.'], s: ['Supply (MSC)', 'Supply slopes up.'] },
    [[['msb'], 'Flu shots help others too. Tap the marginal social benefit (MSB) curve.'], [['mpb'], 'Tap the marginal private benefit (MPB) curve.']]);
  SC.cvlorenz = cv(6, 'Lorenz curves', function (p) {
    p.axes('% of income', '% of households');
    p.line(0, 0, 10, 10, C.ax, '', { hot: 'eq' }); p.fn(function (x) { return 10 * Math.pow(x / 10, 1.6); }, 0, 10, C.d, '', { hot: 'a' }); p.fn(function (x) { return 10 * Math.pow(x / 10, 3.2); }, 0, 10, C.d, '', { hot: 'b' });
  }, { eq: ['The straight diagonal', 'The diagonal is perfect equality: every household has the same income.'], a: ['The middle curve', 'This curve is closer to the diagonal: less unequal.'], b: ['The lowest curve', 'This curve bows farthest from the diagonal: the MOST unequal (highest Gini).'] },
    [[['b'], 'Tap the Lorenz curve for the country with the MOST income inequality.'], [['eq'], 'Tap the line of perfect equality.'], [['a'], 'Tap the Lorenz curve for the country with LESS inequality (the curve, not the diagonal).']]);

  function tapRender(el, it, done, opts) {
    var sc = SC[it.sc], ok = it.ok;
    MI.nolab = !!sc.nolab;
    var graph; try { graph = bare(function () { var p = Plot({ w: 420, h: 330 }); sc.draw(p); return svg(p.html(), p.W, p.H, sc.title); }); } finally { MI.nolab = false; }
    el.innerHTML = '<div class="qtxt">' + it.q + ' ' + MI.ui.sayBtn(it.q) + '</div><div class="gwrap tapg">' + graph + '</div><div class="fb"></div>';
    var hots = el.querySelectorAll('.hot'), answered = false;
    hots.forEach(function (h) {
      h.addEventListener('click', function () {
        if (answered) return; answered = true;
        var id = h.getAttribute('data-t'), good = ok.indexOf(id) >= 0, info = sc.t[id];
        if (opts && opts.test) { h.classList.add('picked'); done(good, { t: info[0], why: info[1] }); return; }
        hots.forEach(function (x) { if (ok.indexOf(x.getAttribute('data-t')) >= 0) x.classList.add('right'); });
        if (!good) h.classList.add('wrong');
        var r = sc.t[ok[0]];
        el.querySelector('.fb').innerHTML = good ? '<div class="msg good">✅ <b>Right: ' + info[0] + '.</b> ' + info[1] + ' ' + MI.ui.sayBtn(info[1]) + '</div>'
          : '<div class="msg bad">❌ <b>You tapped: ' + info[0] + '.</b> ' + info[1] + ' ' + MI.ui.sayBtn(info[0] + '. ' + info[1]) + '<div class="rightans">✅ <b>' + r[0] + '</b> (now green): ' + r[1] + ' ' + MI.ui.sayBtn(r[0] + '. ' + r[1]) + '</div></div>';
        done(good, { t: info[0], why: info[1] });
      });
    });
  }
  MI.drill.tap = {
    name: 'Read the graph', icon: '👆', blurb: 'Tap the area, point, or curve: profit, deadweight loss, the shutdown point, MR, MSC, and more.',
    make: function (u, n) {
      var all = [];
      Object.keys(SC).forEach(function (k) { if (!u || SC[k].u === u) SC[k].asks.forEach(function (a) { all.push({ u: SC[k].u, render: tapRender, sc: k, ok: a[0], q: a[1], ch: [{ t: SC[k].t[a[0][0]][0], ok: true, why: SC[k].t[a[0][0]][1] }] }); }); });
      return shuffle(all).slice(0, n);
    },
    count: function (u) { var c = 0; Object.keys(SC).forEach(function (k) { if (!u || SC[k].u === u) c += SC[k].asks.length; }); return c; }
  };

  /* ===================== Which graph? ===================== */
  var GD = {
    ppc: 'a bowed-out PPC: increasing opportunity cost, because resources are specialized', 'ppc-line': 'a straight-line PPC: the same opportunity cost at every point', 'ppc-out': 'the whole PPC shifting out: more resources or better technology for everything', 'ppc-onegood': 'the PPC pivoting out on one axis: better technology for only one good',
    'sd-d-up': 'demand increasing (shifting right)', 'sd-d-down': 'demand decreasing (shifting left)', 'sd-s-up': 'supply increasing (shifting right)', 'sd-s-down': 'supply decreasing (shifting left)', sd: 'a market in equilibrium with no change',
    'sd-ceiling': 'a binding price ceiling below equilibrium (a shortage)', 'sd-floor': 'a binding price floor above equilibrium (a surplus)', 'sd-tax': 'a per-unit tax on sellers', 'sd-world': 'free trade at a world price below the domestic price (imports)', 'sd-tariff': 'a tariff on imports',
    elasticity: 'flatter (elastic) vs steeper (inelastic) demand', 'elasticity-extremes': 'perfectly elastic (flat) and perfectly inelastic (vertical) demand', 'sd-surplus-areas': 'consumer and producer surplus at equilibrium',
    'tp-mp': 'total and marginal product with diminishing marginal returns', costs: 'short-run cost curves', 'pc-profit': 'a competitive firm earning economic profit (P above ATC)', 'pc-loss': 'a competitive firm with a loss that keeps producing (P between AVC and ATC)', 'pc-shutdown': 'a competitive firm that shuts down (P below AVC)', 'pc-lr': 'long-run equilibrium in perfect competition (P = min ATC)', 'pc-supply': 'a competitive firm’s supply curve (MC above AVC)',
    monopoly: 'a single seller with MR below demand, earning a profit', 'natural-monopoly': 'a natural monopoly: ATC falling across the whole market', 'monop-comp-sr': 'monopolistic competition in the short run (profit)', 'monop-comp-lr': 'monopolistic competition in the long run (demand touching ATC, zero profit)', 'price-disc': 'perfect price discrimination (MR = demand)',
    'labor-pc': 'a competitive labor market and one wage-taking firm', 'labor-shift': 'a shift in the market demand or supply of workers', monopsony: 'a monopsony: one big employer with MRC above labor supply', 'min-wage': 'a minimum wage above the equilibrium wage', 'ext-neg': 'a negative externality: MSC above MPC', 'ext-pos': 'a positive externality: MSB above MPB', lorenz: 'a Lorenz curve showing how income is shared', 'sd-export': 'free trade at a world price ABOVE the domestic price (exports)', lratc: 'a long-run average total cost curve: economies, constant returns, and diseconomies of scale', pes: 'short-run (steep) and long-run (flat) supply with the same demand increase', 'sd-x': ''
  };
  var WH = [
    [1, 'A country builds many new factories and trains more workers.', 'ppc-out', ['ppc-onegood', 'ppc-line', 'ppc']],
    [1, 'Scientists find a faster way to make pizza (the good on the x-axis). Making robots does not change.', 'ppc-onegood', ['ppc-out', 'ppc-line', 'ppc']],
    [1, 'Every worker is equally good at making both goods.', 'ppc-line', ['ppc', 'ppc-out', 'ppc-onegood']],
    [1, 'Resources are specialized, so each extra pizza costs more robots than the one before.', 'ppc', ['ppc-line', 'ppc-out', 'ppc-onegood']],
    [2, 'Market for coffee: the price of tea, a substitute, falls.', 'sd-d-down', ['sd-d-up', 'sd-s-down', 'sd-s-up']],
    [2, 'Market for hot dog buns: hot dogs get cheaper.', 'sd-d-up', ['sd-d-down', 'sd-s-up', 'sd-s-down']],
    [2, 'Market for corn: a drought ruins part of the crop.', 'sd-s-down', ['sd-s-up', 'sd-d-down', 'sd-d-up']],
    [2, 'Market for phones: computer chips become much cheaper to make.', 'sd-s-up', ['sd-s-down', 'sd-d-up', 'sd-d-down']],
    [2, 'Market for instant noodles (an inferior good): incomes rise.', 'sd-d-down', ['sd-d-up', 'sd-s-up', 'sd-s-down']],
    [2, 'Market for umbrellas: forecasters predict a very rainy month.', 'sd-d-up', ['sd-s-up', 'sd-d-down', 'sd-s-down']],
    [2, 'Market for lemonade: twenty new stands open in the park.', 'sd-s-up', ['sd-d-up', 'sd-s-down', 'sd-d-down']],
    [2, 'Market for gasoline: drivers expect prices to jump next week.', 'sd-d-up', ['sd', 'sd-d-down', 'sd-s-up']],
    [2, 'A city caps apartment rents below the market rent.', 'sd-ceiling', ['sd-floor', 'sd-tax', 'sd-tariff']],
    [2, 'The government guarantees dairy farmers a price for milk that is above equilibrium.', 'sd-floor', ['sd-ceiling', 'sd-tax', 'sd-world']],
    [2, 'The government collects $2 from sellers on every gallon sold.', 'sd-tax', ['sd-ceiling', 'sd-floor', 'sd-tariff']],
    [2, 'A country opens up to trade. The world price is lower than its own price.', 'sd-world', ['sd-tariff', 'sd-floor', 'sd-ceiling']],
    [2, 'A country opens up to trade. The world price of its apples is higher than the price at home.', 'sd-export', ['sd-world', 'sd-floor', 'sd-tariff']],
    [2, 'A country puts a tax on imported steel.', 'sd-tariff', ['sd-tax', 'sd-world', 'sd-floor']],
    [2, 'People with diabetes buy the same amount of insulin no matter the price.', 'elasticity-extremes', ['elasticity', 'sd', 'sd-d-up']],
    [3, 'A wheat farm in a perfectly competitive market: the price is above the lowest point of ATC.', 'pc-profit', ['pc-loss', 'pc-shutdown', 'pc-lr']],
    [3, 'A perfectly competitive firm: the price is above AVC but below ATC.', 'pc-loss', ['pc-profit', 'pc-shutdown', 'pc-lr']],
    [3, 'A perfectly competitive firm: the price falls below the lowest point of AVC.', 'pc-shutdown', ['pc-loss', 'pc-profit', 'pc-supply']],
    [3, 'Firms have entered a competitive industry until nobody earns economic profit.', 'pc-lr', ['pc-profit', 'pc-loss', 'monop-comp-lr']],
    [3, 'A café keeps adding cooks to the same small kitchen. Output grows, but more and more slowly.', 'tp-mp', ['costs', 'ppc', 'lorenz']],
    [3, 'A furniture maker builds bigger and bigger factories. At first each chair gets cheaper to make; later the company gets so big that costs per chair rise.', 'lratc', ['costs', 'tp-mp', 'natural-monopoly']],
    [2, 'Concert promoters cannot add seats tonight, but over the next year they can book bigger arenas. Demand for tickets jumps.', 'pes', ['elasticity', 'sd-s-up', 'elasticity-extremes']],
    [4, 'The only company allowed to sell a newly patented drug.', 'monopoly', ['pc-profit', 'monop-comp-lr', 'natural-monopoly']],
    [4, 'One water company can serve a whole town more cheaply than two companies could.', 'natural-monopoly', ['monopoly', 'pc-lr', 'monop-comp-sr']],
    [4, 'Many coffee shops sell slightly different drinks. New shops have stopped opening because no one earns extra profit.', 'monop-comp-lr', ['monop-comp-sr', 'monopoly', 'pc-lr']],
    [4, 'Many nail salons with their own styles. A new trend lets each one earn a profit for now.', 'monop-comp-sr', ['monop-comp-lr', 'pc-lr', 'natural-monopoly']],
    [4, 'A seller charges every customer exactly the most that customer is willing to pay.', 'price-disc', ['monopoly', 'sd-surplus-areas', 'monop-comp-sr']],
    [5, 'Many small farms each hire berry pickers at the going wage.', 'labor-pc', ['monopsony', 'min-wage', 'sd']],
    [5, 'A new hit phone game makes companies want many more app designers. Show what happens to their wage.', 'labor-shift', ['labor-pc', 'min-wage', 'monopsony']],
    [5, 'A mining company is the only big employer in a small town.', 'monopsony', ['labor-pc', 'min-wage', 'monopoly']],
    [5, 'A law sets the lowest legal wage above the wage the market would pay.', 'min-wage', ['sd-ceiling', 'monopsony', 'labor-pc']],
    [6, 'A factory’s smoke makes neighbors sick, and the factory doesn’t pay for that harm.', 'ext-neg', ['ext-pos', 'sd-tax', 'monopoly']],
    [6, 'Flu shots also protect people who never got one.', 'ext-pos', ['ext-neg', 'sd-surplus-areas', 'sd-floor']],
    [6, 'Comparing how equally income is shared in two countries.', 'lorenz', ['ppc', 'tp-mp', 'ext-pos']]
  ];
  function thumb(id) { return bare(function () { return MI.g(id); }); }
  MI.drill.which = {
    name: 'Which graph?', icon: '🖼️', blurb: 'Read an event, then pick the graph that shows it.',
    make: function (u, n) {
      return shuffle(WH.filter(function (w) { return !u || w[0] === u; })).slice(0, n).map(function (w) {
        return { u: w[0], q: w[1] + ' Which graph shows this?', thumbs: true,
          ch: [{ t: '<span class="thumb">' + thumb(w[2]) + '</span>', ok: true, why: 'This graph shows ' + GD[w[2]] + '.' }].concat(w[3].map(function (d) {
            return { t: '<span class="thumb">' + thumb(d) + '</span>', why: 'That graph shows ' + GD[d] + '. It doesn’t match this event.' };
          })) };
      });
    },
    count: function (u) { return WH.filter(function (w) { return !u || w[0] === u; }).length; }
  };

  /* ===================== Number crunch ===================== */
  var WS = null;   /* the numbers of the question being built, for its worked solution (worked.js) */
  function item(u, q, right, wrongs, whyRight, whyWrongs) { var ws = WS; WS = null; return { u: u, ws: ws || undefined, q: q, ch: [{ t: right, ok: true, why: whyRight }].concat(wrongs.map(function (w, i) { return { t: w, why: whyWrongs[i] }; })) }; }
  var GEN = [
    [1, function () { // opportunity cost from a PPC table
      var x1 = rint(2, 8) * 2, dx = rint(1, 3) * 2, y1 = rint(30, 60), per = rint(2, 5), y2 = y1 - dx * per;
      WS = { k: 'ppc', x1: x1, dx: dx, y1: y1, y2: y2, per: per };
      return item(1, 'An economy can make <b>' + x1 + ' pizzas and ' + y1 + ' robots</b>, or <b>' + (x1 + dx) + ' pizzas and ' + y2 + ' robots</b>. Moving between these points, what is the opportunity cost of ONE more pizza?',
        per + ' robots', [r2(1 / per) + ' robots', (dx * per) + ' robots', dx + ' pizzas'],
        'Robots given up ÷ pizzas gained = (' + y1 + ' − ' + y2 + ') ÷ ' + dx + ' = ' + per + ' robots per pizza.',
        ['That is flipped: it is pizzas per robot, not robots per pizza.', 'That is the cost of all ' + dx + ' extra pizzas, not of one.', 'Opportunity cost is measured in what you GIVE UP (robots), not what you gain.']);
    }],
    [1, function () { // MU per dollar
      var pa = rint(2, 5), pb = rint(2, 6), ra = rint(3, 9), rb = rint(3, 9); if (ra === rb) return null;
      var ma = ra * pa, mb = rb * pb, best = ra > rb ? 'Tacos' : 'Smoothies';
      if (ma === mb || (ma > mb) === (ra > rb)) return null; // the bigger-MU good must be the WRONG pick, so the trap choice is clearly wrong
      WS = { k: 'perdollar', pa: pa, pb: pb, ma: ma, mb: mb, ra: ra, rb: rb, best: best };
      return item(1, 'Next taco: MU = <b>' + ma + '</b> utils, price <b>$' + pa + '</b>. Next smoothie: MU = <b>' + mb + '</b> utils, price <b>$' + pb + '</b>. To get the most total utility, which should Jordan buy next?',
        best, [best === 'Tacos' ? 'Smoothies' : 'Tacos', 'Whichever has the bigger MU', 'It doesn’t matter'],
        'Compare MU per dollar: tacos ' + ma + ' ÷ ' + pa + ' = ' + ra + ', smoothies ' + mb + ' ÷ ' + pb + ' = ' + rb + '. Buy the one with more utility per dollar: ' + best.toLowerCase() + '.',
        ['That one gives less utility per dollar (' + Math.min(ra, rb) + ' vs ' + Math.max(ra, rb) + ').', 'Bigger MU alone ignores price. Always divide MU by price.', 'MU per dollar is different (' + ra + ' vs ' + rb + '), so it does matter.']);
    }],
    [2, function () { // midpoint elasticity
      var sets = [[4, 6, 100, 80], [10, 14, 50, 30], [2, 3, 60, 40], [8, 12, 30, 25], [5, 7, 120, 60], [20, 30, 45, 35], [6, 10, 40, 24]];
      var s = pick(sets), p1 = s[0], p2 = s[1], q1 = s[2], q2 = s[3];
      var e = Math.abs(((q2 - q1) / ((q1 + q2) / 2)) / ((p2 - p1) / ((p1 + p2) / 2)));
      var simple = Math.abs(((q2 - q1) / q1) / ((p2 - p1) / p1));
      var kind = e > 1.0001 ? 'elastic' : e < 0.9999 ? 'inelastic' : 'unit elastic';
      var w1 = r2(1 / e), w2 = r2(simple), w3 = r2(Math.abs(q2 - q1) / Math.abs(p2 - p1));
      var lab = function (x) { return x > 1.0001 ? 'elastic' : x < 0.9999 ? 'inelastic' : 'unit elastic'; };
      if (r2(e) === w2 || r2(e) === w1 || w1 === w2 || w3 === r2(e)) return null;
      WS = { k: 'elas', p1: p1, p2: p2, q1: q1, q2: q2, e: e, kind: kind };
      return item(2, 'When the price rises from <b>$' + p1 + '</b> to <b>$' + p2 + '</b>, quantity demanded falls from <b>' + q1 + '</b> to <b>' + q2 + '</b>. Using the midpoint method, what is the price elasticity of demand?',
        r2(e) + ' (' + kind + ')', [w1 + ' (' + lab(w1) + ')', w2 + ' (' + lab(w2) + ')', w3 + ' (' + lab(w3) + ')'],
        '%ΔQ = ' + (q2 - q1) + ' ÷ ' + ((q1 + q2) / 2) + ' = ' + r2((q2 - q1) / ((q1 + q2) / 2) * 100) + '%. %ΔP = ' + (p2 - p1) + ' ÷ ' + ((p1 + p2) / 2) + ' = ' + r2((p2 - p1) / ((p1 + p2) / 2) * 100) + '%. Elasticity = ' + r2(e) + ', so demand is ' + kind + '.',
        ['That is upside down: price change ÷ quantity change. Elasticity puts the QUANTITY change on top.', 'That uses the starting values, not the midpoints. The question asks for the midpoint method.', 'That divides the raw changes (units per dollar). Elasticity uses PERCENT changes.']);
    }],
    [2, function () { // consumer or producer surplus
      var Pe = rint(4, 12), Qe = rint(2, 9) * 10, a = Pe + rint(3, 10), b = Math.max(0, Pe - rint(2, Pe));
      var cs = Qe * (a - Pe) / 2, ps = Qe * (Pe - b) / 2, askCS = Math.random() < 0.5;
      var right = askCS ? cs : ps, other = askCS ? ps : cs;
      if (right === other || right * 2 === other) return null;
      WS = { k: 'surplus', a: a, b: b, Pe: Pe, Qe: Qe, cs: askCS };
      return item(2, 'Demand meets the price axis at <b>$' + a + '</b> and supply meets it at <b>$' + b + '</b> (straight lines). Equilibrium price is <b>$' + Pe + '</b> and quantity is <b>' + Qe + '</b>. What is <b>' + (askCS ? 'consumer' : 'producer') + ' surplus</b>?',
        money(right), [money(right * 2), money(other), money(Pe * Qe / 2)],
        (askCS ? 'Consumer surplus = ½ × ' + Qe + ' × ($' + a + ' − $' + Pe + ')' : 'Producer surplus = ½ × ' + Qe + ' × ($' + Pe + ' − $' + b + ')') + ' = ' + money(right) + '. It is a triangle, so use ½ × base × height.',
        ['That forgot the ½. Surplus is a triangle, not a rectangle.', 'That is ' + (askCS ? 'producer' : 'consumer') + ' surplus.', 'That uses the price as the height. The height is the gap between the price and where the curve hits the axis.']);
    }],
    [2, function () { // tax revenue or DWL
      var t = rint(2, 6), Qe = rint(6, 12) * 10, Qt = Qe - rint(1, 4) * 10, askRev = Math.random() < 0.5;
      var rev = t * Qt, dwl = t * (Qe - Qt) / 2;
      if (rev === dwl) return null;
      WS = { k: 'tax', t: t, Qe: Qe, Qt: Qt, rev: askRev };
      return askRev ? item(2, 'A <b>$' + t + '</b> per-unit tax cuts the quantity sold from <b>' + Qe + '</b> to <b>' + Qt + '</b>. How much tax revenue does the government collect?',
        money(rev), [money(t * Qe), money(dwl), money(t * (Qe - Qt))],
        'Tax revenue = tax × the quantity that still sells = $' + t + ' × ' + Qt + ' = ' + money(rev) + '.',
        ['That uses the OLD quantity. The tax is only paid on units that still sell (' + Qt + ').', 'That is the deadweight loss, not the revenue.', 'That multiplies by the units that STOPPED selling. No tax is collected on those.'])
        : item(2, 'A <b>$' + t + '</b> per-unit tax cuts the quantity sold from <b>' + Qe + '</b> to <b>' + Qt + '</b>. With straight-line supply and demand, what is the deadweight loss?',
        money(dwl), [money(t * (Qe - Qt)), money(rev), money(t * Qe / 2)],
        'DWL is a triangle: ½ × tax × lost quantity = ½ × $' + t + ' × ' + (Qe - Qt) + ' = ' + money(dwl) + '.',
        ['That forgot the ½: the DWL is a triangle.', 'That is the tax revenue (tax × new quantity).', 'The base of the triangle is the LOST quantity (' + (Qe - Qt) + '), not the old quantity.']);
    }],
    [2, function () { // shortage from a table
      var prices = [2, 3, 4, 5, 6, 7], qd = [], qs = [], a = rint(9, 12) * 10, sd = rint(1, 2) * 10, b = rint(1, 3) * 10, ss = rint(1, 2) * 10;
      prices.forEach(function (p) { qd.push(a - sd * p); qs.push(b + ss * (p - 2)); });
      var eq = -1; prices.forEach(function (p, i) { if (qd[i] === qs[i]) eq = i; }); if (eq < 2 || qd.some(function (x) { return x < 0; })) return null;
      var ci = rint(0, eq - 1), c = prices[ci], sh = qd[ci] - qs[ci];
      var tbl = '<table class="dt"><tr><th>Price</th>' + prices.map(function (p) { return '<td>$' + p + '</td>'; }).join('') + '</tr><tr><th>Qd</th>' + qd.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr><tr><th>Qs</th>' + qs.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr></table>';
      WS = { k: 'shortage', prices: prices, qd: qd, qs: qs, eq: eq, ci: ci };
      return item(2, tbl + 'The government sets a price ceiling of <b>$' + c + '</b>. What happens?',
        'A shortage of ' + sh, ['A surplus of ' + sh, 'Nothing: the ceiling is not binding', 'A shortage of ' + qd[ci]],
        'Equilibrium is $' + prices[eq] + ' (Qd = Qs = ' + qd[eq] + '). The ceiling is below it, so it binds: Qd ' + qd[ci] + ' − Qs ' + qs[ci] + ' = a shortage of ' + sh + '.',
        ['A ceiling BELOW equilibrium makes buyers want more than sellers offer: a shortage, not a surplus.', 'It IS binding: $' + c + ' is below the equilibrium price of $' + prices[eq] + '.', 'The shortage is the GAP between Qd and Qs, not Qd alone.']);
    }],
    [2, function () { // income elasticity
      var inc = pick([10, 20, 25]), qc = pick([5, 15, 30, -10, -20, -5]), e = r2(qc / inc), good = e > 0 ? 'normal' : 'inferior';
      if (Math.abs(e) === 1) return null;
      WS = { k: 'incel', inc: inc, qc: qc };
      return item(2, 'Incomes rise by <b>' + inc + '%</b> and the quantity demanded of a good changes by <b>' + (qc > 0 ? '+' : '') + qc + '%</b>. What is the income elasticity, and what kind of good is it?',
        e + ', a' + (good === 'inferior' ? 'n' : '') + ' ' + good + ' good', [(-e) + ', a' + (good === 'inferior' ? '' : 'n') + ' ' + (good === 'normal' ? 'inferior' : 'normal') + ' good', r2(inc / qc) + ', a' + (good === 'inferior' ? 'n' : '') + ' ' + good + ' good', e + ', a substitute'],
        'Income elasticity = %ΔQ ÷ %Δincome = ' + qc + '% ÷ ' + inc + '% = ' + e + '. ' + (e > 0 ? 'Positive → normal good.' : 'Negative → inferior good.'),
        ['The sign is wrong: quantity ' + (qc > 0 ? 'rose' : 'fell') + ' when income rose.', 'That is upside down: quantity change goes on top.', 'Substitutes come from CROSS-price elasticity, not income elasticity.']);
    }],
    [3, function () { // profit from P, Q, ATC
      var P = rint(8, 30), Q = rint(2, 12) * 10, atc = P + pick([-6, -4, -3, -2, 2, 3, 5]), pf = (P - atc) * Q;
      WS = { k: 'profit', P: P, Q: Q, atc: atc };
      return item(3, 'A firm sells <b>' + Q + '</b> units at <b>$' + P + '</b> each. At that output its ATC is <b>$' + atc + '</b>. What is its economic profit (or loss)?',
        money(pf), [money(P * Q), money(-pf), money(P - atc)],
        'Profit = (P − ATC) × Q = ($' + P + ' − $' + atc + ') × ' + Q + ' = ' + money(pf) + (pf < 0 ? ' (a loss).' : '.'),
        ['That is total revenue (P × Q). You still subtract total cost (ATC × Q).', 'The sign is flipped: price is ' + (P > atc ? 'above' : 'below') + ' ATC, so it is a ' + (P > atc ? 'profit' : 'loss') + '.', 'That is profit PER UNIT. Multiply by the quantity.']);
    }],
    [3, function () { // MC from TC
      var q = rint(3, 8), tc1 = rint(20, 80) * 5, mc = rint(4, 20) * 2, tc2 = tc1 + mc;
      WS = { k: 'mc', q: q, tc1: tc1, tc2: tc2, mc: mc };
      return item(3, 'Total cost is <b>$' + tc1 + '</b> at ' + q + ' units and <b>$' + tc2 + '</b> at ' + (q + 1) + ' units. What is the marginal cost of unit ' + (q + 1) + '?',
        '$' + mc, [money(tc2 / (q + 1)), '$' + tc2, money(tc1 / q)],
        'MC = change in total cost = $' + tc2 + ' − $' + tc1 + ' = $' + mc + '.',
        ['That is ATC at ' + (q + 1) + ' units (TC ÷ Q).', 'That is total cost, not the EXTRA cost of one unit.', 'That is ATC at ' + q + ' units.']);
    }],
    [3, function () { // fixed cost from ATC and AVC
      var Q = rint(2, 10) * 10, avc = rint(5, 20), afc = rint(2, 8), atc = avc + afc;
      WS = { k: 'fc', Q: Q, avc: avc, afc: afc, atc: atc };
      return item(3, 'At <b>' + Q + '</b> units, ATC is <b>$' + atc + '</b> and AVC is <b>$' + avc + '</b>. What is the firm’s total fixed cost?',
        money(afc * Q), ['$' + afc, money(atc * Q), money(avc * Q)],
        'AFC = ATC − AVC = $' + afc + '. Total fixed cost = AFC × Q = $' + afc + ' × ' + Q + ' = ' + money(afc * Q) + '.',
        ['$' + afc + ' is fixed cost PER UNIT (AFC). Multiply by the quantity.', 'That is total cost (ATC × Q).', 'That is total variable cost (AVC × Q).']);
    }],
    [3, function () { // economic vs accounting profit
      var rev = rint(8, 20) * 10000, exp = rint(3, 7) * 10000, imp = rint(2, 6) * 10000; if (exp + imp === rev) return null;
      var askEcon = Math.random() < 0.6, econ = rev - exp - imp, acct = rev - exp;
      WS = { k: 'econ', rev: rev, exp: exp, imp: imp, econ: askEcon };
      return item(3, 'Sam’s bakery takes in <b>' + money(rev) + '</b> a year. Explicit costs (flour, rent, wages) are <b>' + money(exp) + '</b>. Sam gave up a <b>' + money(imp) + '</b> salary to run it. What is Sam’s <b>' + (askEcon ? 'economic' : 'accounting') + ' profit</b>?',
        money(askEcon ? econ : acct), [money(askEcon ? acct : econ), money(rev - imp), money(rev)],
        askEcon ? 'Economic profit subtracts BOTH explicit and implicit costs: ' + money(rev) + ' − ' + money(exp) + ' − ' + money(imp) + ' = ' + money(econ) + '.' : 'Accounting profit subtracts only explicit costs: ' + money(rev) + ' − ' + money(exp) + ' = ' + money(acct) + '.',
        [askEcon ? 'That is accounting profit: it leaves out the salary Sam gave up (an implicit cost).' : 'That is economic profit: it also subtracts the implicit cost (the salary Sam gave up).', 'That subtracts only the implicit cost and forgets the explicit costs.', 'That is revenue. Profit subtracts costs.']);
    }],
    [4, function () { // MR from a price table
      var q = rint(2, 6), p1 = rint(10, 20) * 2, drop = rint(1, 3) * 2, p2 = p1 - drop, mr = p2 * (q + 1) - p1 * q;
      if (mr === p2 || mr === -drop) return null;
      WS = { k: 'mr', q: q, p1: p1, p2: p2, mr: mr };
      return item(4, 'A monopoly can sell <b>' + q + '</b> units at <b>$' + p1 + '</b> each, or <b>' + (q + 1) + '</b> units at <b>$' + p2 + '</b> each. What is the marginal revenue of unit ' + (q + 1) + '?',
        money(mr), ['$' + p2, money(p2 * (q + 1)), '−$' + drop],
        'TR goes from $' + p1 + ' × ' + q + ' = $' + p1 * q + ' to $' + p2 + ' × ' + (q + 1) + ' = $' + p2 * (q + 1) + '. MR = ' + money(mr) + '. MR is LESS than the price, because the monopoly lowers the price on every unit to sell one more.',
        ['That is the price. For a monopoly MR is below price.', 'That is total revenue, not the change in it.', 'That is the change in PRICE, not in total revenue.']);
    }],
    [5, function () { // MRP
      var n = rint(2, 5), tp = [0], m = rint(14, 22); for (var i = 0; i < 6; i++) { tp.push(tp[tp.length - 1] + m); m -= rint(2, 3); }
      var P = rint(2, 8), mp = tp[n] - tp[n - 1], mrp = mp * P;
      if (mrp === tp[n] * P || mp === P) return null;
      var tbl = '<table class="dt"><tr><th>Workers</th>' + tp.map(function (x, i) { return '<td>' + i + '</td>'; }).join('') + '</tr><tr><th>Total output</th>' + tp.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr></table>';
      WS = { k: 'mrp', n: n, tp: tp, P: P };
      return item(5, tbl + 'The firm sells its output for <b>$' + P + '</b> each in a perfectly competitive market. What is the marginal revenue product (MRP) of worker ' + n + '?',
        '$' + mrp, ['$' + tp[n] * P, '$' + mp, money(tp[n] * P / n)],
        'MP of worker ' + n + ' = ' + tp[n] + ' − ' + tp[n - 1] + ' = ' + mp + '. MRP = MP × P = ' + mp + ' × $' + P + ' = $' + mrp + '.',
        ['That uses TOTAL output. MRP uses the EXTRA output of that one worker (MP).', 'That is MP in units, not in dollars. Multiply by the price.', 'That is revenue per worker (average), not the extra revenue from worker ' + n + '.']);
    }],
    [5, function () { // least-cost rule
      var pl = rint(10, 25), pk = rint(10, 40), rl = rint(2, 6), rk = rint(2, 6); if (rl === rk) return null;
      var mpl = rl * pl, mpk = rk * pk, more = rl > rk ? 'labor' : 'capital';
      if (mpl === mpk || (mpl > mpk) === (rl > rk)) return null; // bigger MP must point the wrong way
      WS = { k: 'perdollar', least: 1, la: 'Workers', lb: 'Machines', unit: 'units', pa: pl, pb: pk, ma: mpl, mb: mpk, ra: rl, rb: rk, best: 'more ' + more };
      return item(5, 'The last worker adds <b>' + mpl + '</b> units (wage <b>$' + pl + '</b>). The last machine adds <b>' + mpk + '</b> units (rental <b>$' + pk + '</b>). To make the same output at the lowest cost, the firm should use…',
        'more ' + more + ' and less ' + (more === 'labor' ? 'capital' : 'labor'), ['more ' + (more === 'labor' ? 'capital' : 'labor') + ' and less ' + more, 'more of whichever has the bigger MP', 'no change: it is already at least cost'],
        'Compare MP per dollar: labor ' + mpl + ' ÷ ' + pl + ' = ' + rl + ', capital ' + mpk + ' ÷ ' + pk + ' = ' + rk + '. Shift toward ' + more + ', which gives more output per dollar, until MPL ÷ PL = MPK ÷ PK.',
        ['That shifts toward the input with LESS output per dollar.', 'Bigger MP ignores the input’s price. Divide MP by price.', 'MP per dollar is not equal (' + rl + ' vs ' + rk + '), so it is not at least cost yet.']);
    }],
    [6, function () { // externality DWL
      var mec = rint(2, 8), qm = rint(6, 12) * 10, qo = qm - rint(1, 4) * 10, dwl = mec * (qm - qo) / 2;
      WS = { k: 'extdwl', mec: mec, qm: qm, qo: qo };
      return item(6, 'A factory’s pollution causes <b>$' + mec + '</b> of harm per unit (a constant marginal external cost). The market makes <b>' + qm + '</b> units, but the socially optimal amount is <b>' + qo + '</b>. With straight lines, what is the deadweight loss?',
        money(dwl), [money(mec * (qm - qo)), money(mec * qm), money(mec * qo / 2)],
        'DWL = ½ × marginal external cost × the extra units = ½ × $' + mec + ' × ' + (qm - qo) + ' = ' + money(dwl) + '.',
        ['That forgot the ½: the DWL is a triangle.', 'That is the total external harm of ALL units, not the deadweight loss.', 'The base of the triangle is the EXTRA units (' + (qm - qo) + '), not the optimal quantity.']);
    }],
    [6, function () { // tax type
      var i1 = 20000, i2 = 80000, r1 = pick([5, 10, 15, 20]), kind = pick(['progressive', 'regressive', 'proportional']);
      var r2v = kind === 'progressive' ? r1 + pick([5, 10]) : kind === 'regressive' ? r1 - pick([2, 4]) : r1;
      var t1 = i1 * r1 / 100, t2 = i2 * r2v / 100;
      WS = { k: 'taxtype', i1: i1, i2: i2, r1: r1, r2: r2v, t1: t1, t2: t2, kind: kind };
      return item(6, 'Ana earns <b>' + money(i1) + '</b> and pays <b>' + money(t1) + '</b> in tax. Ben earns <b>' + money(i2) + '</b> and pays <b>' + money(t2) + '</b>. This tax is…',
        kind, ['progressive', 'regressive', 'proportional'].filter(function (k) { return k !== kind; }).concat(['a lump-sum tax']),
        'Compare the PERCENT of income: Ana pays ' + r1 + '%, Ben pays ' + r2v + '%. ' + (kind === 'progressive' ? 'Higher earners pay a bigger share → progressive.' : kind === 'regressive' ? 'Higher earners pay a SMALLER share → regressive (even though Ben pays more dollars).' : 'Same share for both → proportional.'),
        ['progressive', 'regressive', 'proportional'].filter(function (k) { return k !== kind; }).map(function (k) { return 'Look at percents, not dollars: Ana ' + r1 + '%, Ben ' + r2v + '%. That is not ' + k + '.'; }).concat(['A lump-sum tax is the same DOLLAR amount for everyone. They pay different amounts.']));
    }]
  ];
  MI.drill.crunch = {
    name: 'Number crunch', icon: '🔢', blurb: 'Surplus, elasticity, profit, MR, MRP, DWL: new numbers every time.',
    make: function (u, n) {
      var gens = GEN.filter(function (g) { return !u || g[0] === u; }), out = [], tries = 0;
      while (out.length < n && tries < 400) {
        tries++;
        var g = gens[out.length % gens.length === 0 ? Math.floor(Math.random() * gens.length) : Math.floor(Math.random() * gens.length)], it = g[1]();
        if (!it) continue;
        var seen = {}, dup = it.ch.some(function (c) { var k = String(c.t); if (seen[k]) return true; seen[k] = 1; });
        if (!dup) out.push(it);
      }
      return out;
    },
    count: function (u) { return GEN.filter(function (g) { return !u || g[0] === u; }).length ? 99 : 0; }
  };
  MI.drillOrder = ['tap', 'which', 'crunch'];
})();
