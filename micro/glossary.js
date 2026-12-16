/* AP Micro tap-a-word definitions (2026-12-16).
   Key terms in the lessons, the traps, and the answer explanations get a dotted underline. Tap one: a plain definition, an everyday example,
   the graph (when there is one), read aloud, and a link to its lesson. The same list is the Word list page (#words).
   Questions themselves are never marked (a definition there could give the answer away).
   Row: [name, 'other|spellings', definition, example, lesson, graph id]. Spellings in CAPITALS only match in capitals. */
(function () {
  var MI = window.MI = window.MI || {};
  var T = [
    ['Scarcity', '', 'Wants are unlimited but resources are limited, so people have to choose.', 'You have one Saturday and three things you want to do.', '1.1'],
    ['Opportunity cost', 'opportunity costs', 'The value of the next best choice you gave up.', 'You skip a $60 shift to go to a game. The game’s opportunity cost includes that $60.', '1.1'],
    ['Factors of production', 'factor of production', 'The resources used to make things: land, labor, capital, and entrepreneurship.', 'A bakery uses a lot (land), bakers (labor), ovens (capital), and an owner who runs it.', '1.1'],
    ['Command economy', 'command economies', 'The government owns most resources and central planners decide what gets made.', 'Planners, not shoppers, decide how many shoes to make.', '1.2'],
    ['Market economy', 'market economies', 'Buyers and sellers make the decisions through prices and trade.', 'Shoppers want more tacos, so more taco stands open.', '1.2'],
    ['Production possibilities curve', 'production possibilities curves|PPC|PPCs', 'A curve showing the most of two goods an economy can make with all its resources used well.', 'Any point on the curve uses everything. A point inside wastes something.', '1.3', 'ppc'],
    ['Absolute advantage', '', 'Being able to make more with the same resources.', 'You can fold 20 shirts an hour and your friend folds 12.', '1.4'],
    ['Comparative advantage', '', 'Being able to make something at a lower opportunity cost. This decides who should specialize.', 'Your friend is slower at everything, but gives up less when they fold shirts, so they should fold.', '1.4'],
    ['Terms of trade', '', 'The price two sides agree on when they trade. Both gain when it falls between their opportunity costs.', 'One gives up 2 snacks per drink and the other gives up 4. Trading 1 drink for 3 snacks helps both.', '1.4'],
    ['Sunk cost', 'sunk costs', 'Money already spent that you cannot get back. Ignore it when you decide what to do next.', 'The ticket is paid for either way. Only ask: is tonight still worth going out?', '1.5'],
    ['Explicit cost', 'explicit costs', 'A cost you actually pay in money.', 'Rent, wages, and ingredients.', '3.4'],
    ['Implicit cost', 'implicit costs', 'The value of what an owner gives up by using their own time or property. No money is paid.', 'The $40,000 job the owner left to open the shop.', '3.4'],
    ['Utility', '', 'Satisfaction or happiness from using something.', 'How good that first slice of pizza feels.', '1.6'],
    ['Marginal utility', '', 'The extra satisfaction from one more.', 'The second slice adds less than the first one did.', '1.6'],
    ['Diminishing marginal utility', '', 'Each extra one adds less satisfaction than the one before.', 'Slice 1 is amazing. Slice 5, not so much.', '1.6'],
    ['Marginal benefit', 'marginal benefits|MB', 'The extra benefit from one more.', 'What one more hour of studying is worth to you.', '1.5'],
    ['Quantity demanded', 'Qd', 'How much buyers want at one specific price. It is one point on the demand curve.', 'At $3, students want 40 cookies.', '2.1'],
    ['Quantity supplied', 'Qs', 'How much sellers will sell at one specific price. It is one point on the supply curve.', 'At $3, the bake sale will make 60 cookies.', '2.2'],
    ['Law of demand', '', 'When the price goes up, people buy less, if nothing else changes.', 'Smoothies go from $4 to $7, so fewer sell.', '2.1'],
    ['Law of supply', '', 'When the price goes up, sellers offer more, if nothing else changes.', 'Lawn mowing pays better, so more people offer to mow.', '2.2'],
    ['Normal good', 'normal goods', 'Something people buy more of when their income rises.', 'You get a raise and eat out more.', '2.1'],
    ['Inferior good', 'inferior goods', 'Something people buy less of when their income rises. It does not mean bad quality.', 'You get a raise and buy fewer instant noodles.', '2.1'],
    ['Substitutes', 'substitute goods', 'Goods you use in place of each other. If one costs more, demand for the other rises.', 'Tacos and burgers.', '2.1'],
    ['Complements', 'complementary goods', 'Goods used together. If one costs more, demand for the other falls.', 'Phones and phone cases.', '2.1'],
    ['Price elasticity of demand', 'PED', 'How strongly buyers react to a price change: % change in quantity ÷ % change in price.', 'Price up 10%, sales down 20%: elasticity is 2, a strong reaction.', '2.3', 'elasticity'],
    ['Elastic', '', 'People react a lot to a price change (elasticity is more than 1).', 'One brand of chips goes up, so you grab another brand.', '2.3', 'elasticity'],
    ['Inelastic', '', 'People barely react to a price change (elasticity is less than 1).', 'Medicine goes up, but people still need it.', '2.3', 'elasticity'],
    ['Unit elastic', '', 'Quantity changes by exactly the same percentage as price, so total revenue stays the same.', 'Price up 10%, quantity down 10%.', '2.3'],
    ['Equilibrium', 'equilibrium price|equilibrium quantity|market equilibrium', 'Where supply and demand cross. The amount buyers want equals the amount sellers offer.', 'At $5, 50 people want a shirt and exactly 50 are for sale.', '2.6', 'sd'],
    ['Consumer surplus', '', 'What buyers were willing to pay minus what they paid. On a graph: below demand, above the price.', 'You would have paid $30 and paid $18. That is $12 of consumer surplus.', '2.6', 'sd-surplus-areas'],
    ['Producer surplus', '', 'The price sellers got minus the least they would have taken. On a graph: above supply, below the price.', 'You would have sold the bike for $40 and got $55. That is $15 of producer surplus.', '2.6', 'sd-surplus-areas'],
    ['Total surplus', '', 'Consumer surplus plus producer surplus, when there is no tax or outside effect.', 'All the gains from trade added together.', '2.6', 'sd-surplus-areas'],
    ['Shortage', 'shortages', 'Buyers want more than sellers offer, because the price is below equilibrium.', 'Concert tickets are priced too low and sell out in a minute.', '2.7'],
    ['Price ceiling', 'price ceilings', 'A legal maximum price. It only matters (binds) when it is set below equilibrium.', 'A cap on rent.', '2.8', 'sd-ceiling'],
    ['Price floor', 'price floors', 'A legal minimum price. It only matters (binds) when it is set above equilibrium.', 'A minimum wage.', '2.8', 'sd-floor'],
    ['Deadweight loss', 'DWL', 'Gains from trade that nobody gets, because the market makes too much or too little.', 'A tax stops a sale that would have helped both people.', '2.8', 'sd-tax'],
    ['Tax incidence', '', 'Who really pays a tax. The less flexible (more inelastic) side pays more of it.', 'If buyers can’t easily switch, most of the tax lands on them.', '2.8', 'sd-tax'],
    ['Per-unit tax', 'per-unit taxes|excise tax', 'A tax on each unit sold. It changes marginal cost, so it changes how much is made.', '$2 on every ticket sold.', '2.8', 'sd-tax'],
    ['Lump-sum tax', 'lump-sum taxes', 'One set amount, no matter how much is made. It acts like a fixed cost, so it does not change marginal cost.', 'A $500 yearly license fee.', '6.4'],
    ['Tariff', 'tariffs', 'A tax on imports. It raises the price at home and cuts imports.', 'A $5 tax on every imported backpack.', '2.9', 'sd-tariff'],
    ['World price', '', 'The price a good sells for around the world. A small country takes it as given.', 'If the world price is below the home price, the country imports.', '2.9', 'sd-world'],
    ['Marginal product', 'MP', 'The extra output from adding one more worker (or one more of any input).', 'A third cook adds 8 more pizzas an hour.', '3.1', 'tp-mp'],
    ['Total product', 'TP', 'All the output made by all the workers together.', '3 cooks make 30 pizzas an hour.', '3.1', 'tp-mp'],
    ['Average product', '', 'Output per worker: total product ÷ number of workers.', '30 pizzas ÷ 3 cooks = 10 each.', '3.1', 'tp-mp'],
    ['Diminishing marginal returns', 'diminishing returns', 'Adding workers to the same space or equipment eventually adds less and less output.', 'A fifth cook in a tiny kitchen mostly gets in the way.', '3.1', 'tp-mp'],
    ['Fixed cost', 'fixed costs|total fixed cost|TFC', 'A cost that stays the same no matter how much you make.', 'The shop’s monthly rent.', '3.2', 'costs'],
    ['Variable cost', 'variable costs|total variable cost|TVC', 'A cost that goes up as you make more.', 'Flour and cheese.', '3.2', 'costs'],
    ['Marginal cost', 'marginal costs|MC', 'The extra cost of making one more.', 'Pizza number 21 adds $4 to the total bill.', '3.2', 'costs'],
    ['Average total cost', 'ATC', 'Cost per unit: total cost ÷ quantity.', '$200 to make 50 pizzas is $4 each.', '3.2', 'costs'],
    ['Average variable cost', 'AVC', 'Variable cost per unit: variable cost ÷ quantity.', '$150 of ingredients and wages for 50 pizzas is $3 each.', '3.2', 'costs'],
    ['Average fixed cost', 'AFC', 'Fixed cost per unit. It keeps falling as you make more.', '$100 rent over 10 pizzas is $10 each. Over 100, it is $1 each.', '3.2', 'costs'],
    ['Economies of scale', '', 'In the long run, average cost falls as a firm gets bigger.', 'A big bakery buys flour by the truckload and pays less per bag.', '3.3', 'lratc'],
    ['Diseconomies of scale', '', 'In the long run, average cost rises because the firm is too big to run smoothly.', 'So many managers that every decision takes a week.', '3.3', 'lratc'],
    ['Long-run average total cost', 'LRATC', 'The lowest average cost for each output when a firm can choose any size.', 'What a pizza costs once you can pick any size of kitchen.', '3.3', 'lratc'],
    ['Accounting profit', 'accounting profits', 'Total revenue minus the costs paid in money (explicit costs).', '$100,000 in sales − $60,000 in bills = $40,000.', '3.4'],
    ['Economic profit', 'economic profits|zero economic profit', 'Total revenue minus ALL costs, including what the owner gave up (implicit costs).', '$40,000 accounting profit − the $40,000 job given up = $0 economic profit.', '3.4'],
    ['Normal profit', 'normal profits', 'Zero economic profit. The owner does exactly as well as in their next best choice.', 'The shop earns what the old job paid, so there is no reason to leave.', '3.4'],
    ['Total revenue', 'TR', 'All the money from sales: price × quantity.', '50 pizzas at $10 is $500.', '3.5'],
    ['Marginal revenue', 'MR', 'The extra money from selling one more.', 'Selling 4 earns $40 and selling 5 earns $45, so the fifth adds $5.', '3.5'],
    ['Shutdown rule', 'shut down rule|shutdown point', 'In the short run, close if the price is below the lowest average variable cost.', 'If each pizza doesn’t even cover its own ingredients and wages, stop baking.', '3.6', 'pc-shutdown'],
    ['Perfect competition', 'perfectly competitive', 'Many small firms selling the same product, with easy entry. No single firm can change the price.', 'Hundreds of farms selling the same kind of wheat.', '3.7', 'pc-lr'],
    ['Price taker', 'price takers', 'A firm too small to affect the price. It sells at the market price.', 'One wheat farm out of thousands.', '3.7', 'pc-profit'],
    ['Price maker', 'price makers|price setter', 'A firm with enough power to choose its price. To sell more, it has to charge less.', 'The only snack stand at the stadium.', '4.1'],
    ['Market power', '', 'The ability to charge more than marginal cost without losing every customer.', 'The only pharmacy for 50 miles.', '4.1'],
    ['Barriers to entry', 'barrier to entry', 'Anything that keeps new firms out of a market.', 'A patent, a license, or a huge start-up cost.', '4.1'],
    ['Monopoly', 'monopolies|monopolist', 'One seller with no close substitutes. It makes less and charges more than a competitive market.', 'The only water company in town.', '4.2', 'monopoly'],
    ['Natural monopoly', 'natural monopolies', 'A market where one big firm can serve everyone at a lower average cost than several firms could.', 'One set of water pipes is cheaper than three sets.', '4.2', 'natural-monopoly'],
    ['Price discrimination', '', 'Charging people different prices for the same thing, for reasons other than cost.', 'Student and adult movie tickets.', '4.3', 'price-disc'],
    ['Monopolistic competition', 'monopolistically competitive', 'Many firms selling similar but not identical products, with easy entry.', 'Hair salons and restaurants.', '4.4', 'monop-comp-lr'],
    ['Excess capacity', '', 'Making less than the amount that has the lowest average total cost.', 'A restaurant with empty tables most nights.', '4.4', 'monop-comp-lr'],
    ['Oligopoly', 'oligopolies|oligopolist', 'A few large firms that have to watch what each other does.', 'Three phone companies cover the whole country.', '4.5'],
    ['Dominant strategy', 'dominant strategies', 'The choice that is best for you no matter what the other player does.', 'If advertising pays more whether or not your rival does, always advertise.', '4.5'],
    ['Nash equilibrium', 'nash equilibria', 'A result where no player would do better by switching alone.', 'Both stores have low prices, and neither gains by raising its price by itself.', '4.5'],
    ['Cartel', 'cartels', 'Firms that agree to limit output and raise the price together. Each one is tempted to cheat.', 'Four producers agree to make less, then one secretly makes more.', '4.5'],
    ['Collusion', 'collude', 'Firms working together on prices or output instead of competing.', 'Two gas stations agree on a price.', '4.5'],
    ['Derived demand', '', 'Demand for a worker or input that comes from demand for what it makes.', 'More people want pizza, so shops want more cooks.', '5.1'],
    ['Marginal revenue product', 'MRP', 'The extra revenue from hiring one more worker: marginal product × marginal revenue.', 'A worker adds 5 pizzas that sell for $10 each, so MRP is $50.', '5.1', 'labor-pc'],
    ['Marginal resource cost', 'marginal factor cost|MRC|MFC', 'The extra cost of hiring one more worker.', 'In a competitive labor market, it is just the wage.', '5.1', 'labor-pc'],
    ['Wage taker', 'wage takers', 'A firm too small to change the wage. It pays the market wage to everyone it hires.', 'One café in a big city.', '5.3', 'labor-pc'],
    ['Monopsony', 'monopsonies|monopsonist', 'A market with only one buyer, usually the only employer. It hires fewer people and pays less.', 'One factory is the only big employer in town.', '5.4', 'monopsony'],
    ['Allocatively efficient', 'allocative efficiency', 'Making the amount society values most: price equals marginal cost.', 'The last one made is worth exactly what it cost to make.', '3.7', 'pc-lr'],
    ['Productively efficient', 'productive efficiency', 'Making something at the lowest possible cost per unit.', 'In long-run perfect competition, firms end up at the bottom of the ATC curve.', '3.7', 'pc-lr'],
    ['Market failure', 'market failures', 'When a market on its own makes too much or too little of something.', 'A factory pollutes because it doesn’t pay for the damage.', '6.1'],
    ['Socially optimal', 'socially optimal quantity|socially efficient', 'The amount that is best for everyone together: marginal social benefit equals marginal social cost.', 'It counts the neighbors, not just the buyer and the seller.', '6.1', 'ext-neg'],
    ['Externality', 'externalities', 'A cost or benefit that lands on someone who is not the buyer or the seller.', 'Your neighbor’s loud party (a cost) or their pretty garden (a benefit).', '6.2'],
    ['Negative externality', 'negative externalities', 'A cost that lands on someone outside the deal. The market makes too much.', 'Smoke from a factory.', '6.2', 'ext-neg'],
    ['Positive externality', 'positive externalities', 'A benefit that reaches someone outside the deal. The market makes too little.', 'Your flu shot protects your classmates too.', '6.2', 'ext-pos'],
    ['Marginal social cost', 'MSC', 'The full cost to everyone of one more: the maker’s cost plus any cost to outsiders.', 'The cost of making the steel plus the harm from the smoke.', '6.2', 'ext-neg'],
    ['Marginal social benefit', 'MSB', 'The full benefit to everyone of one more: the buyer’s benefit plus any benefit to outsiders.', 'Your flu shot helps you and the people around you.', '6.2', 'ext-pos'],
    ['Marginal private cost', 'MPC', 'The cost of one more to the maker only. It leaves out harm to others.', 'What the factory pays for labor and materials.', '6.2', 'ext-neg'],
    ['Marginal private benefit', 'MPB', 'The benefit of one more to the buyer only. It leaves out benefits to others.', 'What your flu shot is worth to you.', '6.2', 'ext-pos'],
    ['Public good', 'public goods', 'Something many people can use at once (nonrival), and nobody can be kept out (nonexcludable).', 'A city fireworks show.', '6.3'],
    ['Private good', 'private goods', 'Something one person uses up (rival), and people who don’t pay can be kept out (excludable).', 'A sandwich.', '6.3'],
    ['Nonrival', 'non-rival', 'One person using it leaves just as much for everyone else.', 'A radio broadcast.', '6.3'],
    ['Nonexcludable', 'non-excludable', 'People who don’t pay can’t be kept from using it.', 'Street lights.', '6.3'],
    ['Common resource', 'common resources', 'Rival but nonexcludable: anyone can use it, and it can be used up.', 'Fish in the ocean.', '6.3'],
    ['Free rider', 'free riders|free-rider problem|free rider problem', 'Someone who enjoys a good without paying for it.', 'Watching the town fireworks but skipping the donation jar.', '6.3'],
    ['Lorenz curve', '', 'A graph of how evenly income is shared. The more it bows away from the straight line, the less equal.', 'The bottom 20% of households earn 5% of the income.', '6.5', 'lorenz'],
    ['Gini coefficient', '', 'One number for income inequality: 0 is perfectly equal, and 1 is perfectly unequal.', '0.25 is more equal than 0.45.', '6.5', 'lorenz'],
    ['Progressive tax', 'progressive taxes|progressive income tax', 'People with higher incomes pay a higher percentage.', '10% on a low income and 25% on a high one.', '6.5'],
    ['Regressive tax', 'regressive taxes', 'People with lower incomes pay a higher percentage of their income.', 'Two families pay the same $50 sales tax, but it is a bigger share of the smaller income.', '6.5']
  ].map(function (r, i) { return { i: i, n: r[0], also: r[1] ? r[1].split('|') : [], d: r[2], x: r[3], l: r[4], g: r[5] || '' }; });

  var byWord = {}, words = [];
  T.forEach(function (t) { [t.n].concat(t.also).forEach(function (w) { var caps = /^[A-Z]{2,}s?$/.test(w); byWord[(caps ? '=' + w : w.toLowerCase())] = t; words.push(w); }); });
  words.sort(function (a, b) { return b.length - a.length; });
  var RX = new RegExp('(^|[^A-Za-z0-9-])(' + words.map(function (w) { return w.replace(/[-]/g, '[-‑]'); }).join('|') + ')(?![A-Za-z0-9-])', 'gi');
  function find(w) { return byWord['=' + w] || byWord[w.toLowerCase().replace(/‑/g, '-')] || null; }

  var SPOTS = '.lbody .idea,.lbody .tb,.lbody .kteach,.trapc .trf,.fb .msg,.trfix span';
  function skip(n) { var p = n.parentElement; return !p || !!p.closest('button,a,svg,sub,sup,summary,label,input,textarea,select'); }
  function markSpot(el) {
    if (el.getAttribute('data-gl')) return; el.setAttribute('data-gl', '1');
    var scope = el.closest('.lesson') || el, seen = scope._gl;
    if (!seen) {
      seen = scope._gl = {};
      /* a lesson's own term cards already define these words, so they stay plain in that lesson */
      scope.querySelectorAll('.tcard .tt').forEach(function (t) { var s = t.textContent, m; RX.lastIndex = 0; while ((m = RX.exec(s))) { var h = find(m[2]); if (h) seen[h.i] = 1; } });
    }
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = [], n;
    while ((n = w.nextNode())) if (!skip(n)) list.push(n);
    list.forEach(function (node) {
      var s = node.nodeValue, out = null, last = 0, m; RX.lastIndex = 0;
      while ((m = RX.exec(s))) {
        var t = find(m[2]); if (!t || seen[t.i]) continue;
        if (t.n === 'Equilibrium' && (/Nash|strateg|player|matrix|rival|oligopol|payoff|not equilibrium/i.test(el.textContent) || /long-run\s*$/i.test(s.slice(0, m.index + m[1].length)))) continue;   /* game theory and long-run equilibrium mean something else */
        seen[t.i] = 1; out = out || document.createDocumentFragment();
        var at = m.index + m[1].length;
        out.appendChild(document.createTextNode(s.slice(last, at)));
        var b = document.createElement('button'); b.type = 'button'; b.className = 'gw'; b.setAttribute('data-w', t.i); b.setAttribute('aria-haspopup', 'dialog'); b.textContent = m[2];
        out.appendChild(b); last = at + m[2].length;
      }
      if (out) { out.appendChild(document.createTextNode(s.slice(last))); node.parentNode.replaceChild(out, node); }
    });
  }
  function scan() { document.querySelectorAll(SPOTS).forEach(markSpot); }

  /* ---------- the pop-up ---------- */
  var pop = null, from = null;
  function looked() { try { return JSON.parse(localStorage.getItem('micro-words')) || {}; } catch (e) { return {}; } }
  function note(t) { var L = looked(); L[t.n] = (L[t.n] || 0) + 1; try { localStorage.setItem('micro-words', JSON.stringify(L)); } catch (e) {} }
  function lessonOpen(t) { var F = window.ASLF, u = t.l.charAt(0); return !F || (F.show('u' + u) && !(F.hit && !(F.teacher && !F.preview) && F.hit('#u/' + u + '/learn'))); }
  function pic(t) { return t.g && MI.graphNames && MI.graphNames[t.g] ? MI.g(t.g) : ''; }
  function speech(t) { return t.n + '. ' + t.d + ' Example: ' + t.x; }
  function close(back) { if (!pop) return; if (pop.contains(document.activeElement) || back) { if (from && document.contains(from)) from.focus({ preventScroll: true }); } if (window.speechSynthesis) speechSynthesis.cancel(); pop.remove(); pop = null; if (from) from.classList.remove('on'); from = null; }
  function open(b) {
    var t = T[+b.getAttribute('data-w')], again = from === b; close(); if (again || !t) return;
    from = b; b.classList.add('on'); note(t);
    pop = document.createElement('div'); pop.className = 'gpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Definition: ' + t.n); pop.tabIndex = -1;
    var g = pic(t);
    pop.innerHTML = '<div class="gph"><b>' + t.n + '</b><span>' + MI.ui.sayBtn(speech(t)) + '<button class="gpx" type="button" aria-label="Close">✕</button></span></div><p>' + t.d + '</p><p class="gex"><b>Example:</b> ' + t.x + '</p>' +
      (g ? '<div class="gpg">' + g + '</div>' : '') + '<div class="gpa">' + (lessonOpen(t) ? '<a href="#u/' + t.l.charAt(0) + '/learn" data-les="' + t.l + '">📖 Go to lesson ' + t.l + '</a>' : '') + '</div>';
    document.body.appendChild(pop);
    pop.querySelector('.gpx').onclick = function () { close(true); };
    place(); pop.focus({ preventScroll: true });
  }
  function place() {
    if (!pop || !from) return;
    if (window.innerWidth < 640) { pop.classList.add('sheet'); return; }
    pop.classList.remove('sheet');
    var r = from.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, below = window.innerHeight - r.bottom;
    pop.style.left = Math.max(10, Math.min(window.innerWidth - w - 10, r.left)) + 'px';
    pop.style.top = Math.max(10, below >= h + 16 || below >= r.top ? Math.min(r.bottom + 8, window.innerHeight - h - 10) : r.top - h - 8) + 'px';
  }
  function goLesson(num, e) {
    close();
    var k = 0; e.preventDefault();
    var u = num.charAt(0), want = '#u/' + u + '/learn';
    if (location.hash !== want) location.hash = want;
    (function go() {
      var hit = null; document.querySelectorAll('.lesson').forEach(function (d) { var n = d.querySelector('.lnum'); if (n && n.textContent.trim() === num) hit = d; });
      if (hit && location.hash === want) { hit.open = true; hit.scrollIntoView({ block: 'start' }); var s = hit.querySelector('summary'); if (s) s.focus({ preventScroll: true }); }
      else if (k++ < 20) setTimeout(go, 50);
    })();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.gw'); if (b) { e.preventDefault(); open(b); return; }
    var l = e.target.closest('[data-les]'); if (l) { goLesson(l.getAttribute('data-les'), e); return; }
    if (pop && !pop.contains(e.target)) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop) close(true); });
  window.addEventListener('hashchange', function () { close(); });
  window.addEventListener('scroll', function () { if (pop && !pop.classList.contains('sheet')) place(); }, { passive: true });
  window.addEventListener('resize', place);

  /* ---------- the Word list page ---------- */
  function page() {
    var L = looked(), list = T.filter(function (t) { return !window.ASLF || window.ASLF.show('u' + t.l.charAt(0)); }).sort(function (a, b) { return a.n < b.n ? -1 : 1; });
    var mine = list.filter(function (t) { return L[t.n]; }).length, units = [1, 2, 3, 4, 5, 6].filter(function (u) { return list.some(function (t) { return +t.l.charAt(0) === u; }); });
    return '<div class="card"><h2>🔎 Word list</h2><p class="lead">' + list.length + ' key words in plain English. In the lessons and answer explanations, tap any word with a dotted underline to see its meaning right there.</p>' +
      '<label class="gsl" for="gsq">Find a word</label><input id="gsq" type="search" autocomplete="off" placeholder="Type a word or letters, like MRP"><div class="actions gsf" role="group" aria-label="Show">' +
      '<button class="btn" type="button" data-f="" aria-pressed="true">All</button>' + (mine ? '<button class="btn" type="button" data-f="mine" aria-pressed="false">👀 Words I looked up (' + mine + ')</button>' : '') +
      units.map(function (u) { return '<button class="btn" type="button" data-f="' + u + '" aria-pressed="false">Unit ' + u + '</button>'; }).join('') + '</div><p class="small" id="gsn" role="status"></p></div>' +
      '<div class="gsg">' + list.map(function (t) {
        var caps = t.also.filter(function (w) { return /^[A-Z]{2,}$/.test(w); });
        return '<div class="gsc" data-u="' + t.l.charAt(0) + '"' + (L[t.n] ? ' data-m="1"' : '') + ' data-s="' + [t.n].concat(t.also).join(' ').toLowerCase() + '"><div class="gph"><b>' + t.n + (caps.length ? ' <span class="talt">(' + caps.join(' or ') + ')</span>' : '') + '</b>' + MI.ui.sayBtn(speech(t)) + '</div><p>' + t.d + '</p><p class="gex"><b>Example:</b> ' + t.x + '</p>' +
          (t.g && MI.graphNames[t.g] ? '<details class="gsd" data-g="' + t.g + '"><summary>📊 See the graph</summary></details>' : '') + (lessonOpen(t) ? '<a href="#u/' + t.l.charAt(0) + '/learn" data-les="' + t.l + '">📖 Lesson ' + t.l + '</a>' : '') + '</div>';
      }).join('') + '</div>';
  }
  function wire(el) {
    var q = el.querySelector('#gsq'), f = '';
    function run() {
      var s = q.value.trim().toLowerCase(), c = 0;
      el.querySelectorAll('.gsc').forEach(function (d) { var ok = (!f || (f === 'mine' ? d.hasAttribute('data-m') : d.getAttribute('data-u') === f)) && (!s || d.getAttribute('data-s').indexOf(s) >= 0); d.hidden = !ok; if (ok) c++; });
      el.querySelector('#gsn').textContent = c ? c + (c === 1 ? ' word' : ' words') : 'No words match. Try fewer letters, or tap All.';
    }
    q.oninput = run;
    el.querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { f = b.getAttribute('data-f'); el.querySelectorAll('[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); run(); }; });
    el.querySelectorAll('.gsd').forEach(function (d) { d.ontoggle = function () { if (d.open && !d._g) { d._g = 1; d.insertAdjacentHTML('beforeend', '<div class="gpg">' + MI.g(d.getAttribute('data-g')) + '</div>'); } }; });
    run();
  }

  MI.gloss = { terms: T, find: find, page: page, wire: wire, scan: scan, RX: RX };
  function start() {
    var app = document.getElementById('app') || document.body, due = 0;
    new MutationObserver(function () { if (!due) { due = 1; setTimeout(function () { due = 0; scan(); }, 30); } }).observe(app, { childList: true, subtree: true });
    scan();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
