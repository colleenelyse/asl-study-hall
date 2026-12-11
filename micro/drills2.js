/* asl.cool/micro — more drills:
   MI.drill.chain "Chain reaction" (put cause-and-effect steps in order: the "explain" part of AP free response)
   MI.drill.match "Match it" (vocabulary from each unit's flashcards) */
(function () {
  function shuffle(a) { return MI.ui.shuffle(a); }
  function esc(s) { return MI.ui.esc(s); }

  /* ===================== Chain reaction ===================== */
  var CH = [
    [1, 'A country gets better technology for making everything.', ['Better technology arrives.', 'The same resources can now make more of both goods.', 'The PPC shifts outward.', 'Points that used to be outside the PPC are now attainable.']],
    [1, 'Two countries specialize and trade.', ['Each country finds the good it makes at a lower opportunity cost.', 'Each country specializes in that good.', 'They trade at a price between their two opportunity costs.', 'Both countries can now consume outside their own PPCs.']],
    [1, 'Jordan’s last dollar on pizza gives 8 utils; the last dollar on soda gives 3 utils.', ['MU per dollar is higher for pizza.', 'Jordan buys more pizza and less soda.', 'Diminishing marginal utility: pizza’s MU falls and soda’s MU rises.', 'Jordan stops shifting when MU ÷ P is equal for both goods.']],
    [2, 'The price of tea (a substitute for coffee) falls.', ['Tea becomes cheaper.', 'Some coffee drinkers switch to tea.', 'Demand for coffee decreases (shifts left).', 'The price and quantity of coffee both fall.']],
    [2, 'A drought destroys part of the corn crop.', ['The drought cuts how much corn farmers can grow.', 'The supply of corn decreases (shifts left).', 'At the old price, there is a shortage.', 'The price rises and the quantity falls until Qd = Qs.']],
    [2, 'A city sets rent control below the equilibrium rent.', ['The legal maximum rent is below equilibrium.', 'Quantity demanded rises and quantity supplied falls.', 'There is a shortage of apartments.', 'Fewer apartments are rented than before: deadweight loss.']],
    [2, 'The government puts a per-unit tax on sellers.', ['Sellers must pay the tax on every unit.', 'Supply shifts up (left) by the amount of the tax.', 'Buyers pay a higher price and sellers keep a lower price.', 'Quantity falls, and deadweight loss appears.']],
    [2, 'A store raises its price, and demand for its product is elastic.', ['The price goes up.', 'Buyers are very sensitive to price, so many switch to substitutes.', 'Quantity demanded falls by a bigger percent than the price rose.', 'Total revenue falls.']],
    [2, 'A country puts a tariff on imported shoes.', ['The tariff raises the price of imported shoes.', 'The domestic price of shoes rises.', 'Domestic makers sell more, and buyers buy fewer shoes.', 'Imports fall, the government collects revenue, and deadweight loss appears.']],
    [2, 'The government sets a price floor for milk above equilibrium.', ['The legal minimum price is above equilibrium.', 'Farmers want to sell more, and buyers want to buy less.', 'Quantity supplied is greater than quantity demanded.', 'There is a surplus of milk.']],
    [3, 'Firms in a perfectly competitive industry are earning economic profit.', ['Firms earn economic profit (P > ATC).', 'New firms enter the industry.', 'Market supply shifts right.', 'Price falls until economic profit is zero (P = min ATC).']],
    [3, 'Firms in a perfectly competitive industry are taking losses.', ['Firms take losses (P < ATC).', 'Some firms exit the industry in the long run.', 'Market supply shifts left.', 'Price rises until economic profit is zero.']],
    [3, 'A café keeps adding cooks to the same small kitchen.', ['More workers share the same fixed kitchen.', 'Marginal product eventually falls (diminishing marginal returns).', 'Each extra unit takes more labor, so marginal cost rises.', 'The MC curve slopes upward.']],
    [3, 'Market demand rises in a perfectly competitive industry.', ['Market demand increases.', 'The market price rises.', 'Each firm’s P = MR line moves up.', 'Each firm makes more where P = MC and earns profit in the short run.']],
    [3, 'A perfectly competitive firm gets hit with a lump-sum tax.', ['The firm owes a fixed amount, no matter its output.', 'ATC and AFC shift up; MC does not change.', 'P = MC at the same output, so the firm makes the same amount.', 'Profit falls (or loss grows) in the short run.']],
    [3, 'Every firm in a perfectly competitive industry gets hit with a per-unit tax.', ['Each unit now costs more to make.', 'MC, AVC, and ATC all shift up.', 'Where P = MC, each firm makes less.', 'In the long run some firms exit and the market price rises.']],
    [4, 'A monopoly chooses its price and output.', ['Find the quantity where MR = MC.', 'That sets how much to make.', 'Go up to the demand curve to find the price.', 'Profit = (P − ATC) × Q.']],
    [4, 'Firms in monopolistic competition are earning short-run profit.', ['Firms earn short-run economic profit.', 'New firms enter with similar products.', 'Each firm’s demand shifts left (fewer customers each).', 'Demand just touches ATC: zero economic profit in the long run.']],
    [4, 'Two firms form a cartel.', ['The firms agree to cut output and raise the price.', 'Each firm sees it could earn more by secretly making extra.', 'Firms cheat on the agreement.', 'Output rises, price falls, and the cartel breaks down.']],
    [4, 'A regulator makes a natural monopoly charge P = MC.', ['The regulator sets the price where demand meets MC.', 'Output rises to the allocatively efficient amount.', 'At that larger output, ATC is still above the price.', 'The firm takes a loss and needs a subsidy to stay open.']],
    [5, 'The price of the product a firm sells goes up.', ['The product sells for more.', 'Each worker’s MRP (MP × P) rises.', 'The firm’s demand for labor shifts right.', 'The firm hires more workers.']],
    [5, 'A monopsony decides how many workers to hire.', ['To hire one more worker, it must raise the wage for everyone.', 'So MRC is above the wage (above the supply curve).', 'It hires where MRP = MRC.', 'It pays the wage on the supply curve: fewer workers and a lower wage than a competitive market.']],
    [5, 'New equipment makes workers more productive.', ['The equipment raises each worker’s marginal product.', 'MRP rises.', 'The demand for labor increases.', 'Wages and employment rise.']],
    [6, 'A factory’s pollution harms its neighbors.', ['The factory ignores the cost its pollution puts on others.', 'MPC is below MSC, so the market makes too much.', 'The government charges a per-unit tax equal to the external cost.', 'Output falls to where MSB = MSC, and the deadweight loss disappears.']],
    [6, 'Flu shots protect people who never got one.', ['Each shot also helps other people.', 'Buyers only count their own benefit (MPB is below MSB).', 'The market makes too few flu shots.', 'A per-unit subsidy equal to the external benefit raises output to the optimal amount.']],
    [6, 'A town needs a fireworks show (a public good).', ['Nobody can be kept from watching the show (non-excludable).', 'People can enjoy it without paying.', 'Free riders don’t pay, so private sellers can’t cover the cost.', 'The market underprovides it, so the government often provides it.']],
    [6, 'A country adds a progressive tax and more transfer payments.', ['Higher incomes pay a bigger share, and low incomes get transfers.', 'Income after taxes becomes more equal.', 'The Lorenz curve moves toward the line of equality.', 'The Gini coefficient falls.']]
  ];
  function chainRender(el, it, done, opts) {
    var steps = it.steps, order = shuffle(steps.map(function (s, i) { return i; })), next = 0, misses = 0;
    el.innerHTML = '<div class="qtxt">' + esc(it.ev) + ' ' + MI.ui.sayBtn(it.ev + '. Put the steps in order.') + '</div><p class="lead">Tap the steps in order, from first to last.</p><ol class="done" id="dn"></ol><div class="ostack" id="os">' +
      order.map(function (i) { return '<button class="ostep" data-i="' + i + '">' + esc(steps[i]) + '</button>'; }).join('') + '</div><div class="fb"></div>';
    var hint = el.querySelector('.fb');
    el.querySelectorAll('.ostep').forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.i;
        if (i === next) {
          var li = document.createElement('li'); li.textContent = steps[i]; if (b.dataset.miss) li.className = 'miss'; el.querySelector('#dn').appendChild(li); b.remove(); next++; hint.innerHTML = '';
          if (next === steps.length) {
            var ok = misses === 0, sum = 'The chain: ' + steps.join(' → ');
            if (!(opts && opts.test)) hint.innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Perfect order!</b> ' : '🔁 <b>Done, with ' + misses + ' wrong tap' + (misses > 1 ? 's' : '') + '.</b> Yellow steps are the ones you tapped too early. ') + 'On the AP exam, “explain” means writing this chain: each step causes the next. ' + MI.ui.sayBtn(sum) + '</div>';
            done(ok, { t: ok ? 'In order' : misses + ' wrong tap' + (misses > 1 ? 's' : ''), why: sum });
          }
        } else {
          misses++; b.classList.add('wrong'); setTimeout(function () { b.classList.remove('wrong'); }, 400);
          var nb = el.querySelector('.ostep[data-i="' + next + '"]'); if (nb) nb.dataset.miss = 1;
          if (!(opts && opts.test)) hint.innerHTML = '<div class="msg bad">Not yet. That step happens later. ' + (next ? 'What has to happen right after “' + esc(steps[next - 1]) + '”?' : 'What happens first?') + '</div>';
        }
      };
    });
  }
  MI.drill.chain = {
    name: 'Chain reaction', icon: '⛓️', blurb: 'Put cause-and-effect steps in order: the “explain” part of free response.',
    make: function (u, n) {
      return shuffle(CH.filter(function (c) { return !u || c[0] === u; })).slice(0, n).map(function (c) {
        return { u: c[0], render: chainRender, ev: c[1], steps: c[2], q: esc(c[1]) + ' (put the chain in order)', ch: [{ t: c[2].join(' → '), ok: true, why: 'Each step causes the next one.' }] };
      });
    },
    count: function (u) { return CH.filter(function (c) { return !u || c[0] === u; }).length; }
  };

  /* ===================== Match it ===================== */
  function matchRender(el, it, done, opts) {
    var pairs = it.pairs, left = shuffle(pairs.map(function (p, i) { return i; })), right = shuffle(pairs.map(function (p, i) { return i; }));
    var sel = null, matched = 0, misses = 0;
    el.innerHTML = '<div class="qtxt">Match each word to its meaning. ' + MI.ui.sayBtn('Match each word to its meaning.') + '</div><div class="matchgrid"><div>' +
      left.map(function (i) { return '<button class="choice mterm" data-l="' + i + '">' + pairs[i][0] + '</button>'; }).join('') + '</div><div>' +
      right.map(function (i) { return '<button class="choice" data-r="' + i + '">' + pairs[i][1] + '</button>'; }).join('') + '</div></div><div class="fb"></div>';
    function L(i) { return el.querySelector('[data-l="' + i + '"]'); }
    el.querySelectorAll('[data-l]').forEach(function (b) {
      b.onclick = function () { if (b.disabled) return; el.querySelectorAll('[data-l]').forEach(function (x) { x.classList.remove('picked'); }); sel = +b.dataset.l; b.classList.add('picked'); };
    });
    el.querySelectorAll('[data-r]').forEach(function (b) {
      b.onclick = function () {
        if (sel === null || b.disabled) { if (sel === null) el.querySelector('.fb').innerHTML = '<div class="small">Tap a word on the left first.</div>'; return; }
        var r = +b.dataset.r;
        if (r === sel) {
          b.classList.add('right'); L(sel).classList.remove('picked'); L(sel).classList.add('right'); b.disabled = true; L(sel).disabled = true; sel = null; matched++;
          el.querySelector('.fb').innerHTML = '';
          if (matched === pairs.length) {
            var ok = misses === 0;
            if (!(opts && opts.test)) el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>All matched, no mistakes!</b>' : '🔁 <b>All matched, with ' + misses + ' wrong tap' + (misses > 1 ? 's' : '') + '.</b> Look them over once more.') + '</div>';
            done(ok, { t: ok ? 'No mistakes' : misses + ' wrong match' + (misses > 1 ? 'es' : ''), why: pairs.map(function (p) { return p[0] + ' = ' + p[1]; }).join('; ') });
          }
        } else {
          misses++; b.classList.add('wrong'); setTimeout(function () { b.classList.remove('wrong'); }, 450);
          if (!(opts && opts.test)) el.querySelector('.fb').innerHTML = '<div class="msg bad">Not a match. <b>' + pairs[r][0] + '</b> = ' + pairs[r][1] + '</div>';
        }
      };
    });
  }
  MI.drill.match = {
    name: 'Match it', icon: '🔗', blurb: 'Match vocabulary words to their meanings, 5 at a time.',
    make: function (u, n) {
      var pools = {}, out = [];
      [1, 2, 3, 4, 5, 6].forEach(function (k) { if ((!u || k === u) && MI.U[k]) pools[k] = shuffle(MI.U[k].cards.filter(function (c) { return !(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(c[0])) && c[0].length < 60 && c[1].length < 140; })); });
      for (var tries = 0; out.length < n && tries < 50; tries++) {
        var ks = Object.keys(pools).filter(function (k) { return pools[k].length >= 5; }); if (!ks.length) break;
        var k = +ks[Math.floor(Math.random() * ks.length)], grp = pools[k].splice(0, 5), seen = {};
        if (grp.some(function (c) { var x = c[0].toLowerCase(); if (seen[x]) return true; seen[x] = 1; })) continue;
        out.push({ u: k, render: matchRender, pairs: grp, q: 'Match it: ' + grp.map(function (c) { return c[0]; }).join(', '), ch: [{ t: 'Matches', ok: true, why: grp.map(function (c) { return c[0] + ' = ' + c[1]; }).join('; ') }] });
      }
      return out;
    },
    count: function (u) { return 1; }
  };

  /* ===================== Shift it (2026-12-09): which curve, which way, then P and Q ===================== */
  // [unit, event, market, demand shift (+1 right, -1 left, 0 none), supply shift, price, quantity, why]
  // price/quantity: 'up', 'down', '?' (can't tell); both shifts 0 = movement along a curve (the good's own price changed)
  var SH = [
    [2, 'Incomes rise, and restaurant meals are a normal good.', 'restaurant meals', 1, 0, 'up', 'up', 'Higher income raises demand for a normal good: demand shifts right, so price and quantity both rise.'],
    [2, 'Incomes rise, and store-brand instant noodles are an inferior good.', 'instant noodles', -1, 0, 'down', 'down', 'For an inferior good, higher income LOWERS demand: demand shifts left, so price and quantity both fall.'],
    [2, 'The price of coffee jumps, and tea is a substitute for coffee.', 'tea', 1, 0, 'up', 'up', 'People switch from coffee to tea: demand for tea shifts right. Price and quantity of tea rise.'],
    [2, 'The price of hot dog buns rises, and buns are a complement to hot dogs.', 'hot dogs', -1, 0, 'down', 'down', 'Complements are used together. Pricier buns mean fewer hot dog cookouts: demand for hot dogs shifts left.'],
    [2, 'A viral video makes a sneaker style the thing everyone wants.', 'that sneaker', 1, 0, 'up', 'up', 'A change in tastes toward the good shifts demand right.'],
    [2, 'Buyers expect game consoles to cost much more next month.', 'game consoles (this month)', 1, 0, 'up', 'up', 'Expecting a higher price later makes people buy NOW: today’s demand shifts right.'],
    [2, 'A new apartment building fills up with families right next to a pizza place.', 'pizza in that neighborhood', 1, 0, 'up', 'up', 'More buyers shift demand right.'],
    [2, 'The price of flour rises.', 'bread', 0, -1, 'up', 'down', 'Flour is an input. Higher input costs shift supply left: price rises and quantity falls.'],
    [2, 'New machines make phone screens much cheaper to produce.', 'phone screens', 0, 1, 'down', 'up', 'Better technology lowers costs and shifts supply right: price falls and quantity rises.'],
    [2, 'Five new food trucks start selling tacos downtown.', 'tacos downtown', 0, 1, 'down', 'up', 'More sellers shift supply right.'],
    [2, 'The government puts a per-unit tax on sellers of sports drinks.', 'sports drinks', 0, -1, 'up', 'down', 'A per-unit tax on sellers works like a higher cost: supply shifts left (up by the tax).'],
    [2, 'The government gives solar panel makers a per-unit subsidy.', 'solar panels', 0, 1, 'down', 'up', 'A subsidy to producers lowers their cost per unit: supply shifts right.'],
    [2, 'An early frost destroys much of the orange crop.', 'oranges', 0, -1, 'up', 'down', 'Bad weather cuts how much farmers can supply: supply shifts left.'],
    [2, 'The price of soybeans rises, and farmers can grow either corn or soybeans on the same land.', 'corn', 0, -1, 'up', 'down', 'Farmers switch land to the now pricier soybeans, so the supply of corn shifts left.'],
    [2, 'Gas stations expect gasoline prices to jump next week.', 'gasoline (this week)', 0, -1, 'up', 'down', 'Sellers who expect a higher price later hold some back now: today’s supply shifts left.'],
    [2, 'The price of movie tickets rises.', 'movie tickets', 0, 0, null, null, 'Trap! A change in the good’s OWN price does not shift either curve. It is a movement ALONG the demand curve: a change in quantity demanded, not in demand.'],
    [2, 'Pizza places raise their prices, and people buy fewer pizzas.', 'pizza', 0, 0, null, null, 'Trap! Buying less because the price went up is a movement along the demand curve (a change in quantity demanded). Neither curve shifts.'],
    [2, 'Incomes rise (a normal good), AND new technology lowers the cost of making laptops.', 'laptops', 1, 1, '?', 'up', 'Demand right and supply right: both push quantity UP. But demand pushes price up and supply pushes it down, so the price change can’t be told without knowing which shift is bigger.'],
    [2, 'The cost of cocoa rises, AND chocolate becomes more popular.', 'chocolate bars', 1, -1, 'up', '?', 'Supply left and demand right: both push price UP. Quantity is pulled both ways, so the quantity change can’t be told.'],
    [2, 'Streaming gets cheaper (a substitute), AND new theaters open.', 'movie theater tickets', -1, 1, 'down', '?', 'Demand left and supply right: both push price DOWN. Quantity is pulled both ways, so it can’t be told.'],
    [2, 'Sugary drinks fall out of style, AND a per-unit tax is put on sellers of sugary drinks.', 'sugary drinks', -1, -1, '?', 'down', 'Demand left and supply left: both push quantity DOWN. Price is pulled both ways, so it can’t be told.'],
    [5, 'The price of the cupcakes a bakery sells rises.', 'bakery workers (labor)', 1, 0, 'up', 'up', 'Labor demand is MRP = MP × P. A higher product price raises MRP, so the demand for workers shifts right: the wage and the number of workers rise.'],
    [5, 'New equipment makes each warehouse worker able to pack more boxes.', 'warehouse workers (labor)', 1, 0, 'up', 'up', 'Higher productivity (MP) raises MRP: labor demand shifts right.'],
    [5, 'A training program graduates many new certified welders.', 'welders (labor)', 0, 1, 'down', 'up', 'More qualified workers shift labor supply right: the wage falls and employment rises.'],
    [5, 'Other jobs that need the same skills start paying a lot more.', 'lifeguards (labor)', 0, -1, 'up', 'down', 'Workers leave for the better-paying jobs: labor supply shifts left, so the wage rises and employment falls.'],
    [5, 'The demand for the furniture a factory makes falls.', 'furniture workers (labor)', -1, 0, 'down', 'down', 'Labor demand is derived from the demand for the product. Lower product demand lowers the product price and MRP: labor demand shifts left.'],
    [5, 'Cheaper self-checkout machines can do the work of cashiers.', 'cashiers (labor)', -1, 0, 'down', 'down', 'The machines are substitutes for cashiers. When they get cheaper, stores use more machines and fewer cashiers: labor demand shifts left.'],
    [5, 'Delivery vans get much cheaper, and every delivery driver needs a van.', 'delivery drivers (labor)', 1, 0, 'up', 'up', 'Vans and drivers are complements: cheaper vans mean more deliveries and more drivers wanted. Labor demand shifts right.'],
    [5, 'A state adds 500 more training hours to get a hair stylist license.', 'hair stylists (labor)', 0, -1, 'up', 'down', 'Tougher licensing means fewer people can enter the job: labor supply shifts left, so the wage rises and fewer stylists work.'],
    [5, 'Many young families move to a growing town.', 'restaurant servers in that town (labor)', 0, 1, 'down', 'up', 'More people looking for work shifts labor supply right: the wage falls and more servers are hired.'],
    [5, 'Roofing work becomes more dangerous because of a new kind of steep roof.', 'roofers (labor)', 0, -1, 'up', 'down', 'Worse or riskier working conditions make fewer people willing to do the job at each wage: labor supply shifts left.'],
    [5, 'People buy far more electric bikes, and a new tool makes each bike mechanic faster.', 'bike mechanics (labor)', 1, 0, 'up', 'up', 'Both changes raise MRP (higher product demand and higher MP), so labor demand shifts right twice over.'],
    [5, 'Demand for home solar panels jumps, and a new training school graduates many solar installers.', 'solar installers (labor)', 1, 1, '?', 'up', 'Labor demand shifts right (derived demand) and labor supply shifts right (more trained workers). Employment surely rises; the wage depends on which shift is bigger.'],
    [5, 'Fewer people want to work as night-shift guards because a new day job nearby pays more, and buildings also want fewer guards because cameras got cheaper.', 'night guards (labor)', -1, -1, '?', 'down', 'Cheaper cameras (a substitute) shift labor demand left, and better jobs elsewhere shift labor supply left. Employment surely falls; the wage could go either way.'],
    [5, 'The wage that grocery stores pay cashiers rises.', 'cashiers (labor)', 0, 0, null, null, 'Trap! A change in the wage itself is a movement along the labor demand and supply curves, not a shift.']
  ];
  function shGraph(it) {
    var lab = it.u === 5, p = MI.Plot({ w: 420, h: 330 }), C = MI.C;
    p.axes(lab ? 'Wage' : 'Price', lab ? 'Workers' : 'Quantity');
    function dl(a, col, l, dash) { var x0 = Math.max(0, a - 10), x1 = Math.min(10, a); p.line(x0, a - x0, x1, a - x1, col, l, { dash: dash, labAt: 1 }); }
    function sl(b, col, l, dash) { var x0 = Math.max(0, -b / 0.8), x1 = Math.min(10, (10 - b) / 0.8); p.line(x0, b + 0.8 * x0, x1, b + 0.8 * x1, col, l, { dash: dash }); }
    var a1 = 10, b1 = 1, a2 = 10 + 2 * it.d, b2 = 1 - 1.6 * it.s;
    dl(a1, C.d, it.d ? 'D1' : 'D'); sl(b1, C.s, it.s ? 'S1' : 'S');
    if (it.d) dl(a2, C.d, 'D2', true);
    if (it.s) sl(b2, C.s, 'S2', true);
    var q1 = (a1 - b1) / 1.8, q2 = (a2 - b2) / 1.8;
    p.dot(q1, a1 - q1, it.d || it.s ? 'E1' : 'E');
    if (it.d || it.s) { p.dot(q2, a2 - q2, 'E2'); p.arrow(q1, a1 - q1, q1 + (q2 - q1) * 0.82, (a1 - q1) + ((a2 - q2) - (a1 - q1)) * 0.82, '#ffe14d'); }
    return MI.svg(p.html(), p.W, p.H, 'The market for ' + it.mk);
  }
  function shRender(el, it, done, opts) {
    var st = { cv: null, dd: null, sd: null, P: null, Q: null }, test = opts && opts.test;
    function grp(id, label, opts2) { return '<div class="shq" id="' + id + '"><div class="small"><b>' + label + '</b></div><div class="modebar">' + opts2.map(function (o) { return '<button class="mode" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>'; }
    el.innerHTML = '<div class="qtxt">' + esc(it.ev) + ' ' + MI.ui.sayBtn(it.ev) + '</div><p class="lead">In the market for <b>' + esc(it.mk) + '</b>:</p>' +
      grp('cv', '1. Which curve shifts?', [['D', 'Demand'], ['S', 'Supply'], ['B', 'Both'], ['N', 'Neither (a movement along a curve)']]) +
      '<div id="dirs"></div><div id="pq"></div><div class="actions"><button class="btn primary" id="chk" disabled>Check</button></div><div class="fb"></div>';
    function bind(id, key, after) {
      el.querySelectorAll('#' + id + ' .mode').forEach(function (b) {
        b.onclick = function () { el.querySelectorAll('#' + id + ' .mode').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); st[key] = b.dataset.v; if (after) after(); ready(); };
      });
    }
    function dirsUI() {
      var h = '';
      if (st.cv === 'D' || st.cv === 'B') h += grp('dd', '2. Demand shifts…', [['1', 'Right (increase)'], ['-1', 'Left (decrease)']]);
      if (st.cv === 'S' || st.cv === 'B') h += grp('sd', (st.cv === 'B' ? '' : '2. ') + 'Supply shifts…', [['1', 'Right (increase)'], ['-1', 'Left (decrease)']]);
      el.querySelector('#dirs').innerHTML = h; st.dd = st.sd = null;
      el.querySelector('#pq').innerHTML = st.cv === 'N' ? '' : grp('pp', '3. The equilibrium ' + (it.u === 5 ? 'wage' : 'price') + '…', [['up', 'Rises'], ['down', 'Falls'], ['?', 'Can’t tell']]) + grp('qq', 'The equilibrium quantity…', [['up', 'Rises'], ['down', 'Falls'], ['?', 'Can’t tell']]);
      st.P = st.Q = null;
      bind('dd', 'dd'); bind('sd', 'sd'); bind('pp', 'P'); bind('qq', 'Q');
    }
    function ready() {
      var ok = st.cv && (st.cv === 'N' || ((st.cv !== 'D' && st.cv !== 'B' || st.dd) && (st.cv !== 'S' && st.cv !== 'B' || st.sd) && st.P && st.Q));
      el.querySelector('#chk').disabled = !ok;
    }
    bind('cv', 'cv', dirsUI);
    el.querySelector('#chk').onclick = function () {
      var d = st.cv === 'D' || st.cv === 'B' ? +st.dd : 0, s = st.cv === 'S' || st.cv === 'B' ? +st.sd : 0;
      var good = d === it.d && s === it.s && (st.cv === 'N' ? !it.P : st.P === it.P && st.Q === it.Q);
      el.querySelectorAll('button').forEach(function (b) { if (!b.classList.contains('say')) b.disabled = true; });
      var word = function (v) { return v === 'up' ? 'rises' : v === 'down' ? 'falls' : 'can’t be told'; };
      var ans = !it.d && !it.s ? 'Neither curve shifts (a movement along the curve).' : [it.d ? 'Demand shifts ' + (it.d > 0 ? 'right' : 'left') : '', it.s ? 'Supply shifts ' + (it.s > 0 ? 'right' : 'left') : ''].filter(Boolean).join('; ') + '. ' + (it.u === 5 ? 'Wage ' : 'Price ') + word(it.P) + '; quantity ' + word(it.Q) + '.';
      var pick = { t: st.cv === 'N' ? 'Neither curve shifts' : [d ? 'Demand ' + (d > 0 ? 'right' : 'left') : '', s ? 'Supply ' + (s > 0 ? 'right' : 'left') : ''].filter(Boolean).join(', ') + '; ' + (it.u === 5 ? 'wage ' : 'price ') + word(st.P) + ', quantity ' + word(st.Q), why: good ? it.why : 'The right answer: ' + ans + ' ' + it.why };
      if (!test) el.querySelector('.fb').innerHTML = '<div class="msg ' + (good ? 'good' : 'bad') + '">' + (good ? '✅ <b>Right!</b> ' : '❌ <b>Not quite.</b> You said: ' + esc(pick.t) + '.<div class="rightans">✅ <b>' + esc(ans) + '</b></div>') + ' ' + esc(it.why) + ' ' + MI.ui.sayBtn(ans + ' ' + it.why) + '</div><div class="gwrap">' + shGraph(it) + '</div>';
      done(good, pick);
    };
  }
  MI.drill.shift = {
    name: 'Shift it', icon: '↔️', blurb: 'Which curve shifts, which way, and what happens to price and quantity (including double shifts).',
    make: function (u, n) {
      return shuffle(SH.filter(function (x) { return !u || x[0] === u; })).slice(0, n).map(function (x) {
        var w = function (v) { return v === 'up' ? 'rises' : v === 'down' ? 'falls' : 'can’t be told'; };
        var ans = !x[3] && !x[4] ? 'Neither curve shifts (a movement along the curve)' : [x[3] ? 'Demand shifts ' + (x[3] > 0 ? 'right' : 'left') : '', x[4] ? 'Supply shifts ' + (x[4] > 0 ? 'right' : 'left') : ''].filter(Boolean).join('; ') + '. ' + (x[0] === 5 ? 'Wage ' : 'Price ') + w(x[5]) + '; quantity ' + w(x[6]);
        return { u: x[0], render: shRender, ev: x[1], mk: x[2], d: x[3], s: x[4], P: x[5], Q: x[6], why: x[7], q: esc(x[1]) + ' (market for ' + esc(x[2]) + ')', ch: [{ t: ans, ok: true, why: x[7] }] };
      });
    },
    count: function (u) { return SH.filter(function (x) { return !u || x[0] === u; }).length; }
  };

  /* ===================== Move the curve: drag D and/or S the way the event pushes them (FRQ drawing practice) ===================== */
  function moveRender(el, it, done, opts) {
    var lab = it.u === 5, test = opts && opts.test, off = { d: 0, s: 0 }, C = MI.C, P0;
    el.innerHTML = '<div class="qtxt">' + esc(it.ev) + ' ' + MI.ui.sayBtn(it.ev) + '</div><p class="lead">Show it on the graph for the market for <b>' + esc(it.mk) + '</b>: drag the curve (or curves) that shift. If neither curve shifts, leave them alone.</p>' +
      '<div class="gwrap mvg" style="touch-action:pan-y;cursor:grab"></div>' +
      '<div class="mvbtn"><span><b style="color:' + C.d + '">Demand</b> <button class="chipbtn" data-m="d-">◀ Left</button><button class="chipbtn" data-m="d+">Right ▶</button></span><span><b style="color:' + C.s + '">Supply</b> <button class="chipbtn" data-m="s-">◀ Left</button><button class="chipbtn" data-m="s+">Right ▶</button></span><button class="chipbtn" data-m="0">↺ Put them back</button></div>' +
      '<div class="actions"><button class="btn primary" id="mvchk">Check my graph</button></div><div class="fb"></div>';
    var box = el.querySelector('.mvg'), p, locked = false;
    function sgn(x) { return Math.abs(x) < 0.5 ? 0 : x > 0 ? 1 : -1; }
    function draw() {
      p = MI.Plot({ w: 420, h: 330 }); P0 = p;
      p.axes(lab ? 'Wage' : 'Price', lab ? 'Workers' : 'Quantity');
      var D = function (q) { return 10 - (q - off.d); }, S = function (q) { return 1 + 0.8 * (q - off.s); };
      var md = sgn(off.d), ms = sgn(off.s);
      if (md) p.fn(function (q) { return 10 - q; }, 0, 10, C.ax, 'D1', { dash: true, w: 1.6, labAt: 1 });
      if (ms) p.fn(function (q) { return 1 + 0.8 * q; }, 0, 10, C.ax, 'S1', { dash: true, w: 1.6 });
      p.fn(D, 0, 10, C.d, md ? 'D2' : 'D', { w: 4, labAt: 3, lx: 6 }); p.fn(S, 0, 10, C.s, ms ? 'S2' : 'S', { w: 4 });
      var q1 = 9 / 1.8, q2 = (9 + off.d + 0.8 * off.s) / 1.8;   // where D2 meets S2
      p.dot(q1, 10 - q1, md || ms ? 'E1' : 'E', md || ms ? C.ax : '#fff');
      if (md || ms) { var p2 = D(q2); if (q2 > 0 && q2 < 10 && p2 > 0 && p2 < 10) p.dot(q2, p2, 'E2', '#ffe14d'); }
      box.innerHTML = MI.svg(p.html(), p.W, p.H, 'The market for ' + it.mk);
    }
    function nudge(k, dx) { if (locked) return; off[k] = Math.max(-3, Math.min(3, off[k] + dx)); draw(); }
    el.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { var m = b.dataset.m; if (m === '0') { if (!locked) { off = { d: 0, s: 0 }; draw(); } } else nudge(m[0], m[1] === '+' ? 2 : -2); }; });
    var drag = null;
    function toData(e) {
      var r = box.querySelector('svg').getBoundingClientRect(), sx = (e.clientX - r.left) * P0.W / r.width, sy = (e.clientY - r.top) * P0.H / r.height;
      var x0 = P0.X(0), x1 = P0.X(10), y0 = P0.Y(0), y1 = P0.Y(10);
      return { q: (sx - x0) * 10 / (x1 - x0), p: (sy - y0) * 10 / (y1 - y0) };
    }
    box.addEventListener('pointerdown', function (e) {
      if (locked) return; var pt = toData(e), dd = Math.abs(pt.p - (10 - (pt.q - off.d))), ds = Math.abs(pt.p - (1 + 0.8 * (pt.q - off.s)));
      var k = Math.min(dd, ds) > 1.6 ? null : dd <= ds ? 'd' : 's'; if (!k) return;
      drag = { k: k, q: pt.q, o: off[k] }; box.setPointerCapture(e.pointerId); box.style.cursor = 'grabbing'; e.preventDefault();
    });
    box.addEventListener('pointermove', function (e) { if (!drag) return; var pt = toData(e); off[drag.k] = Math.max(-3, Math.min(3, drag.o + pt.q - drag.q)); draw(); });
    function up() { if (!drag) return; drag = null; box.style.cursor = 'grab'; }
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    draw();
    el.querySelector('#mvchk').onclick = function () {
      locked = true; this.remove(); el.querySelectorAll('[data-m]').forEach(function (b) { b.disabled = true; });
      var md = sgn(off.d), ms = sgn(off.s), wd = it.d ? (it.d > 0 ? 1 : -1) : 0, ws = it.s ? (it.s > 0 ? 1 : -1) : 0, ok = md === wd && ms === ws;
      var c = { t: (md || ms) ? [md ? 'Demand ' + (md > 0 ? 'right' : 'left') : '', ms ? 'Supply ' + (ms > 0 ? 'right' : 'left') : ''].filter(Boolean).join('; ') : 'No curve moved', ok: ok, why: '' };
      if (test) { done(ok, c); return; }
      var dir = function (k, w, m) { var n = k === 'd' ? 'Demand' : 'Supply'; return m === w ? '✅ ' + n + (w ? ' shifts ' + (w > 0 ? 'right' : 'left') + '.' : ' does not shift.') : '❌ ' + n + (w ? ' should shift ' + (w > 0 ? 'RIGHT' : 'LEFT') : ' should NOT shift') + (m ? ' (you moved it ' + (m > 0 ? 'right' : 'left') + ').' : ' (you left it in place).'); };
      el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Right!</b> ' : '❌ <b>Not quite.</b> ') + it.why + ' ' + MI.ui.sayBtn(it.why) +
        '<div style="margin-top:8px">' + dir('d', wd, md) + '<br>' + dir('s', ws, ms) + '</div></div><div class="small" style="margin-top:10px">📊 The correct graph:</div><div class="gwrap small-g">' + shGraph(it) + '</div>';
      done(ok, c);
    };
  }
  MI.drill.move = {
    name: 'Move the curve', icon: '✋', blurb: 'Read what happened, then drag demand or supply the right way on the graph.',
    make: function (u, n) {
      return shuffle(SH.filter(function (x) { return !u || x[0] === u; })).slice(0, n).map(function (x) {
        var ans = !x[3] && !x[4] ? 'Neither curve shifts' : [x[3] ? 'Demand ' + (x[3] > 0 ? 'right' : 'left') : '', x[4] ? 'Supply ' + (x[4] > 0 ? 'right' : 'left') : ''].filter(Boolean).join('; ');
        return { u: x[0], render: moveRender, ev: x[1], mk: x[2], d: x[3], s: x[4], why: x[7], q: esc(x[1]) + ' (market for ' + esc(x[2]) + ')', ch: [{ t: ans, ok: true, why: x[7] }] };
      });
    },
    count: function (u) { return SH.filter(function (x) { return !u || x[0] === u; }).length; }
  };
  /* ===================== Name it (clue sorting for the vocabulary topics: 1.1, 1.2, 4.1, 5.1, 6.3) ===================== */
  // each set: [unit, topic, ask, bins {key: [label, meaning]}, clues [[key, clue, why]]]
  var NM = [
    [1, '1.1', 'Which factor of production is this?', { land: ['Land', 'natural resources, as they come from nature'], labor: ['Labor', 'human time and effort, paid with wages'], cap: ['Capital', 'human-made tools, machines, and buildings used to make other goods'], ent: ['Entrepreneurship', 'the person who combines resources, takes the risk, and earns profit'] }, [
      ['cap', 'The oven in a bakery', 'The oven is a human-made tool used to make bread.'],
      ['land', 'The fish in a lake that a fishing company catches', 'Fish come from nature, so they count as land.'],
      ['labor', 'The hours a cashier works at a grocery store', 'Human time and effort is labor.'],
      ['ent', 'A student who uses her savings to start a dog-walking business', 'She combines resources and takes the risk of losing her savings.'],
      ['cap', 'A delivery truck owned by a florist', 'The truck is a human-made tool used to provide a service.'],
      ['land', 'The oil under a farmer’s field', 'Oil is a natural resource, so it is land.'],
      ['labor', 'A mechanic’s skill and effort fixing a car', 'Human effort, even very skilled effort, is labor.'],
      ['cap', 'The computers in a design studio', 'Computers are human-made equipment used to produce designs.'],
      ['land', 'Sunlight and water that a farm uses to grow corn', 'Sunlight and water come from nature.'],
      ['ent', 'The person who decides to open a new food truck and risks losing money if it fails', 'Organizing resources and taking the risk is entrepreneurship.'] ]],
    [1, '1.1', 'Which payment does this resource owner earn?', { wage: ['Wages', 'the payment for labor'], rent: ['Rent', 'the payment for land'], int: ['Interest', 'the payment for capital'], prof: ['Profit', 'the payment for entrepreneurship'] }, [
      ['rent', 'A farmer pays a landowner to use a field for the summer.', 'Payment for land is rent.'],
      ['wage', 'A lifeguard is paid $15 an hour.', 'Payment for labor is wages.'],
      ['prof', 'The owner of a new taco shop keeps what is left after all costs are paid.', 'What the risk-taker keeps is profit.'],
      ['int', 'A bakery pays a lender each year for the money it borrowed to buy new ovens.', 'Payment for capital is interest.'],
      ['rent', 'A food truck pays the city to park on a lot by the beach.', 'Paying to use land is rent.'],
      ['wage', 'A tutor earns $30 for each hour of teaching.', 'Payment for labor is wages.'] ]],
    [1, '1.2', 'Which kind of economic system is this?', { mkt: ['Market economy', 'buyers and sellers decide what is made, how, and for whom, guided by prices'], cmd: ['Command economy', 'the government decides what is made, how, and for whom'], mix: ['Mixed economy', 'mostly markets, but the government also plays a role'] }, [
      ['cmd', 'A central planning office tells each factory how many shoes to make this year and sets their price.', 'The government, not buyers and sellers, makes the decisions.'],
      ['mkt', 'Shops make whatever they think will sell, and prices rise or fall with buyers’ choices. The government does not step in.', 'Prices and private choices decide everything.'],
      ['mix', 'Most stores set their own prices, but the government runs the post office, sets a minimum wage, and pays for public schools.', 'Markets do most of the work, with some government decisions.'],
      ['cmd', 'The government assigns each graduate to a job and decides how much each worker is paid.', 'The government answers “for whom” and “how.”'],
      ['mkt', 'A new phone sells out, so its price climbs and companies rush to make more, with no government rules on price or output.', 'Prices signal what to make, and producers respond on their own.'],
      ['mix', 'Farmers grow what they choose and sell at market prices, but the government gives them subsidies and inspects food safety.', 'Private choices plus some government roles.'] ]],
    [4, '4.1', 'Which market structure is this?', { pc: ['Perfect competition', 'many firms, identical products, easy entry: every firm is a price taker'], mc: ['Monopolistic competition', 'many firms, slightly different products, easy entry'], olig: ['Oligopoly', 'a few big firms that watch each other, with high barriers to entry'], mono: ['Monopoly', 'one seller of a product with no close substitutes and high barriers to entry'] }, [
      ['pc', 'Hundreds of farms sell identical bushels of wheat. No farm can change the market price.', 'Many sellers of an identical product, so each one is a price taker.'],
      ['mc', 'A street has twelve nail salons. Each one has its own styles and prices, and a new salon can open easily.', 'Many firms selling slightly different products with easy entry.'],
      ['olig', 'Three big companies sell almost all the country’s cell phone plans, and each one changes prices right after the others do.', 'A few firms that react to one another: interdependence.'],
      ['mono', 'One company owns the only bridge to an island, and there is no ferry.', 'One seller, no close substitute, and others cannot enter.'],
      ['mc', 'A town has many pizza places. Each one advertises its own crust and toppings.', 'Product differentiation and advertising with many firms.'],
      ['olig', 'Two airlines fly between two small cities, and starting a new airline costs millions of dollars.', 'A few firms with a high barrier to entry.'],
      ['pc', 'Many sellers at a market sell the same grade of eggs, and buyers see no difference between them.', 'Identical products and many sellers.'],
      ['mono', 'A drug company holds the patent on the only medicine for a rare disease.', 'The patent is a legal barrier: there is one seller.'],
      ['mc', 'Dozens of coffee shops each sell their own special drinks and try to build loyal customers.', 'Many firms, differentiated products, easy entry.'],
      ['olig', 'Four companies make nearly all the video game consoles sold, and each one plans its prices around what the others might do.', 'A few large firms that are interdependent.'] ]],
    [5, '5.1', 'Is this a product market or a factor market?', { prod: ['Product market', 'households buy goods and services from firms'], fact: ['Factor market', 'firms buy or rent resources (labor, land, capital) from households'] }, [
      ['fact', 'A pizza shop hires a new delivery driver.', 'The firm is buying labor, a resource: factor market.'],
      ['prod', 'A family buys a large pizza for dinner.', 'A household buys a finished good: product market.'],
      ['fact', 'A car wash rents a lot from a landowner.', 'The firm is renting land, a resource.'],
      ['prod', 'A teenager pays for a haircut.', 'A household buys a service: product market.'],
      ['fact', 'A bakery pays a worker $16 an hour to decorate cakes.', 'Paying wages for labor happens in the factor market.'],
      ['prod', 'A student buys a used bike from a bike shop.', 'A household buying a good from a firm is the product market.'] ]],
    [5, '5.1', 'Why does this firm want more workers? (Derived demand)', { der: ['Because more people want the product the workers make', 'derived demand: the demand for labor comes from the demand for the product'], wage: ['Because workers will now accept lower wages', 'a wage change moves along labor demand; it does not explain why demand for labor grew'], gov: ['Because the government requires it', 'firms in a market hire because workers add to revenue, not by order'] }, [
      ['der', 'Ice-cream sales jump during a heat wave, and the shop hires two more scoopers.', 'The demand for scoopers comes from the demand for ice cream.'],
      ['der', 'More people start riding bikes to work, and a repair shop hires another mechanic.', 'More demand for bike repairs raises the demand for mechanics.'],
      ['der', 'A new video game becomes a hit, and the company hires more programmers for updates.', 'Demand for the game creates demand for the people who make it.'] ]],
    [5, '5.2', 'Which curve shifts in this labor market, and which way?', { dr: ['Labor demand shifts right', 'firms want more workers at every wage (MRP rose)'], dl: ['Labor demand shifts left', 'firms want fewer workers at every wage (MRP fell)'], sr: ['Labor supply shifts right', 'more people want this job at every wage'], sl: ['Labor supply shifts left', 'fewer people want this job at every wage'], mv: ['No shift: a movement along a curve', 'only the wage itself changed'] }, [
      ['dr', 'The price of the strawberries that pickers harvest rises.', 'Labor demand is MRP = MP × P, so a higher product price raises it.'],
      ['dr', 'New scanners let each warehouse worker sort twice as many packages.', 'Higher marginal product (MP) raises MRP.'],
      ['dr', 'Paint sprayers that painters use get much cheaper.', 'The sprayers are complements to painters: cheaper tools mean more painting jobs.'],
      ['dl', 'Robots that can do a welder’s job get much cheaper.', 'Robots are substitutes for welders, so firms switch to robots.'],
      ['dl', 'People buy far fewer printed newspapers.', 'Derived demand: less demand for the product means less demand for printing workers.'],
      ['dl', 'The price of the cookies a bakery sells falls.', 'A lower product price lowers MRP.'],
      ['sr', 'Many families move to a fast-growing city.', 'More people available to work shifts labor supply right.'],
      ['sr', 'A community college starts a free program that trains new nurses.', 'More qualified workers shift supply right.'],
      ['sr', 'A company adds free child care, making the job more attractive.', 'Better nonwage benefits make more people willing to take the job at each wage.'],
      ['sl', 'A state requires an extra year of school to get a plumbing license.', 'Tougher licensing keeps people out of the job.'],
      ['sl', 'A similar job at the factory next door starts paying much more.', 'Workers leave for the better-paying job.'],
      ['sl', 'A job becomes more dangerous.', 'Fewer people are willing to do riskier work at the same wage.'],
      ['mv', 'The wage for lifeguards rises, so pools hire fewer lifeguards.', 'The wage changed, so firms moved along the labor demand curve.'],
      ['mv', 'The wage for tutors rises, so more college students sign up to tutor.', 'The wage changed, so workers moved along the labor supply curve.'] ]],
    [6, '6.3', 'What kind of good is this?', { priv: ['Private good', 'rival and excludable: one person’s use leaves less, and you can be kept from using it if you do not pay'], pub: ['Public good', 'nonrival and nonexcludable: everyone can use it at once, and no one can be kept out'], com: ['Common resource', 'rival but nonexcludable: anyone can take it, but what one person takes leaves less for others'], club: ['Club good', 'nonrival but excludable: many can share it, but you can be kept out if you do not pay'] }, [
      ['priv', 'A slice of pizza at a food court', 'If you eat it, no one else can, and you must pay to get it.'],
      ['pub', 'A lighthouse that warns all passing ships', 'Every ship benefits at once, and no ship can be kept from seeing the light.'],
      ['com', 'Fish in the open ocean', 'Anyone can fish, but each fish caught is one fewer for others.'],
      ['club', 'A streaming service that only paying members can watch', 'Many members can watch at once, but non-payers are kept out.'],
      ['pub', 'A town’s fireworks show that can be seen from every yard', 'Nonrival and no one can be kept from watching.'],
      ['com', 'A free public park’s grassy field that gets worn out when too many people play on it', 'No one is kept out, but heavy use leaves less for others.'],
      ['priv', 'A new pair of sneakers', 'Rival and excludable: only the buyer wears them.'],
      ['club', 'A private swim club with a members-only pool that is rarely crowded', 'Excludable, and members share it without using it up.'],
      ['pub', 'National defense', 'It protects everyone at once, and no one in the country can be left out.'],
      ['com', 'Water pumped from an underground source that many farms share', 'Anyone can pump, but each farm’s water leaves less for others.'] ]]
  ];
  function nmItems(u) {
    var out = [];
    NM.forEach(function (set) {
      if (u && set[0] !== u) return;
      set[4].forEach(function (c) {
        var bins = set[3], keys = Object.keys(bins);
        var ch = keys.map(function (k) { return { t: bins[k][0], ok: k === c[0], why: k === c[0] ? 'Right. ' + c[2] + ' (' + bins[k][0] + ' = ' + bins[k][1] + '.)' : 'It isn’t “' + bins[k][0] + '” (that means ' + bins[k][1] + '). Here: ' + c[2] }; });
        out.push({ u: set[0], t: set[1], q: '🏷️ ' + esc(c[1]) + (/[.?!]$/.test(c[1]) ? '' : '.') + ' <b>' + esc(set[2]) + '</b>', ch: ch, dk: 'nameit', keep: keys.length > 4 ? 1 : 0 });
      });
    });
    return out;
  }
  MI.drill.nameit = {
    name: 'Name it', icon: '🏷️', blurb: 'Read a real-life clue and name the idea: resources, economic systems, market structures, factor markets, kinds of goods.',
    make: function (u, n) { return shuffle(nmItems(u)).slice(0, n); },
    count: function (u) { return nmItems(u).length; }
  };
  /* ===================== One more? (1.5 cost-benefit / marginal analysis): sunk costs and MB vs MC ===================== */
  var SUNK = [
    ['You paid $15 for a movie ticket (no refunds). Thirty minutes in, the movie is awful. A friend texts: come to a party you would enjoy more than the rest of the movie. What should you do?', 'Leave for the party', ['Stay, or the $15 is wasted', 'Stay only if the ticket cost more than $20', 'It depends on how much the popcorn cost'], 'The $15 is gone whether you stay or go: a sunk cost. Compare only what is still ahead: the rest of the movie vs. the party. The party is worth more, so go.'],
    ['A city has spent $8 million on half of a new bridge. Engineers now say finishing it will cost $10 million more and the finished bridge will bring only $6 million of benefits. What should the city do?', 'Stop building: the next $10 million brings only $6 million of benefits', ['Finish it, so the $8 million is not wasted', 'Finish it, because $8 million + $6 million is more than $10 million', 'Spend another $8 million first, then decide'], 'The $8 million already spent is sunk: it cannot come back either way. The choice is about the FUTURE: $10 million more cost for $6 million of benefit is a loss.'],
    ['You bought a $40 nonrefundable concert ticket. The night of the show, you are sick and would honestly enjoy resting more than going. What should you do?', 'Stay home and rest', ['Go, or you lose $40', 'Go, because $40 is a lot of money', 'Go for exactly half the show'], 'The $40 is sunk: you paid it whether you go or not. Pick the choice that is better from now on: resting.'],
    ['A bakery bought a $5,000 oven last year. It cannot be sold. A new oven would cut the bakery’s costs by $3,000 a year and costs $2,000 to buy. Should the bakery buy the new oven?', 'Yes: it costs $2,000 and saves $3,000 a year', ['No, because the old $5,000 oven would be wasted', 'No, because $5,000 is more than $3,000', 'Only if the old oven breaks'], 'The $5,000 already spent on the old oven is sunk. Compare the new choice only: $2,000 of cost for $3,000 of savings each year.'],
    ['You have studied 4 hours for a test. A 5th hour would raise your score by about 1 point, and you value that point less than the hour of sleep you would give up. What should you do?', 'Stop studying and sleep', ['Keep going, since you already put in 4 hours', 'Study 4 more hours to match the first 4', 'Keep going until you are too tired to read'], 'Think at the margin: the 5th hour’s extra benefit (1 point) is worth less than its cost (an hour of sleep). The first 4 hours are already spent and do not change that.'],
    ['A company spent $2 million developing a game app. Finishing it will cost $500,000 more, and it is expected to bring in $900,000. Should the company finish it?', 'Yes: $500,000 more brings in $900,000', ['No, because it will never earn back the $2 million', 'No, because $2.5 million is more than $900,000', 'Only if it can also earn back the $2 million'], 'The $2 million is sunk. Looking forward, spending $500,000 to earn $900,000 adds $400,000, so finishing is the better choice, even though the project as a whole lost money.']
  ];
  var MCTX = [
    ['hours of tutoring before your final', 'hour', 'hours', 'Each hour costs $', 'Total benefit (what it is worth to you)', 'a $20 sign-up fee you already paid and cannot get back'],
    ['batches of cookies for the bake sale', 'batch', 'batches', 'Ingredients for each batch cost $', 'Total money raised', 'the $15 you already spent on a table rental that cannot be refunded'],
    ['rounds of mini-golf', 'round', 'rounds', 'Each round costs $', 'Total enjoyment (in dollars you would pay)', 'the $10 you already paid to park'],
    ['hours to keep your car-wash fundraiser open', 'hour', 'hours', 'Each extra hour costs $', 'Total money raised', 'the $25 already spent on signs'],
    ['games at the arcade', 'game', 'games', 'Each game costs $', 'Total enjoyment (in dollars you would pay)', 'the $5 entry fee you already paid']
  ];
  function mgItem() {
    var cx = MCTX[Math.floor(Math.random() * MCTX.length)], mb = [], v = 30 + Math.floor(Math.random() * 7) * 5;
    for (var i = 0; i < 6; i++) { mb.push(v); v -= 4 + Math.floor(Math.random() * 3) * 2; if (v < 2) v = 2 + i; }
    for (i = 1; i < 6; i++) if (mb[i] >= mb[i - 1]) mb[i] = mb[i - 1] - 2;
    var k = 2 + Math.floor(Math.random() * 3), c = mb[k] + Math.floor((mb[k - 1] - mb[k]) / 2);
    if (c <= mb[k] || c >= mb[k - 1]) return null;
    var tb = [], t = 0; mb.forEach(function (x) { t += x; tb.push(t); });
    var tab = '<table class="dt"><tr><th>' + cx[2].charAt(0).toUpperCase() + cx[2].slice(1) + '</th><th>' + esc(cx[4]) + '</th></tr>' + tb.map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>$' + x + '</td></tr>'; }).join('') + '</table>';
    var q = 'How many ' + esc(cx[0]) + '? ' + esc(cx[3]) + c + '. (Ignore ' + esc(cx[5]) + '.)' + '<div style="overflow-x:auto">' + tab + '</div>Pick the number that gives the most net benefit (total benefit minus total cost).';
    var mbs = mb.map(function (x, i) { return 'unit ' + (i + 1) + ': $' + x; }).join(', ');
    var rule = 'Marginal benefit (the change in total benefit) is ' + mb.map(function (x) { return '$' + x; }).join(', ') + '. Keep going while the next one’s marginal benefit is at least its $' + c + ' cost: that is ' + k + ' ' + (k === 1 ? cx[1] : cx[2]) + ' (the ' + ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][k] + ' one would add only $' + mb[k] + '). The money already spent is sunk, so it does not change the answer.';
    var ch = [{ t: String(k), ok: true, why: 'Right. ' + rule },
      { t: '6', why: 'Six gives the most TOTAL benefit, but it ignores cost: the last few each add less than $' + c + '. ' + rule },
      { t: String(k + 1), why: 'Number ' + (k + 1) + ' adds only $' + mb[k] + ' but costs $' + c + ', so it lowers net benefit. ' + rule },
      { t: String(k - 1), why: 'Stopping here leaves out number ' + k + ', which adds $' + mb[k - 1] + ' for a cost of $' + c + '. ' + rule }];
    if (k + 1 === 6) ch.splice(1, 1, { t: '1', why: 'One is too few: the next ones each add more than their $' + c + ' cost. ' + rule });
    return { u: 1, t: '1.5', q: '🔢 ' + q, ch: ch, dk: 'margin' };
  }
  MI.drill.margin = {
    name: 'One more?', icon: '➕', blurb: 'Decide at the margin: compare the NEXT unit’s benefit with its cost, and ignore sunk costs. New numbers every time.',
    make: function (u, n) {
      if (u && u !== 1) return [];
      var out = shuffle(SUNK.slice()).slice(0, Math.ceil(n / 2)).map(function (x) {
        return { u: 1, t: '1.5', q: '🤔 ' + esc(x[0]), dk: 'margin', ch: [{ t: x[1], ok: true, why: 'Right. ' + x[3] }].concat(x[2].map(function (w) { return { t: w, why: x[3] }; })) };
      }), t = 0;
      while (out.length < n && t++ < 200) { var it = mgItem(); if (it) out.push(it); }
      return shuffle(out);
    },
    count: function (u) { return !u || u === 1 ? 30 : 0; }
  };

  /* ===================== Compare these: sort statements between two side-by-side ideas ===================== */
  // [unit, topic, A, B, [[statement, 'A'|'B'|'both'|'none', why]]]
  var CMP = [
    [1, '1.2', 'Market economy', 'Command economy', [
      ['Prices are set by supply and demand.', 'A', 'In a market economy, buyers and sellers set prices. In a command economy, the government sets them.'],
      ['The government decides what goods to produce and how much.', 'B', 'Central planners answer “what to produce” in a command economy.'],
      ['It must answer: what to produce, how to produce it, and who gets it.', 'both', 'Scarcity forces every economic system to answer the three basic questions.'],
      ['Private individuals own most businesses and property.', 'A', 'Private property is a key feature of a market economy.'],
      ['The profit motive pushes firms to make what buyers want.', 'A', 'In a market economy, profit signals where resources should go.'],
      ['Shortages and surpluses are common because prices do not adjust.', 'B', 'When planners set prices, they do not move to clear the market, so shortages and surpluses pile up.'],
      ['Scarcity no longer exists.', 'none', 'No economic system gets rid of scarcity: wants are unlimited and resources are limited in every system.'],
      ['Most of the economy is owned and run by the state.', 'B', 'State ownership of resources is the defining feature of a command economy.'],
      ['Most real countries, including the United States, mix this system with the other one.', 'both', 'Real economies are mixed: mostly market with some government, or mostly command with some markets.'] ]],
    [2, '2.9', 'Importing country (world price BELOW the home price)', 'Exporting country (world price ABOVE the home price)', [
      ['The price at home moves to the world price.', 'both', 'With free trade, the home price matches the world price whether the country imports or exports.'],
      ['Home buyers pay a lower price than before trade.', 'A', 'The world price is lower, so buyers gain.'],
      ['Home sellers get a higher price than before trade.', 'B', 'The world price is higher, so sellers gain.'],
      ['Consumer surplus rises.', 'A', 'A lower price means more consumer surplus.'],
      ['Producer surplus rises.', 'B', 'A higher price means more producer surplus.'],
      ['Total surplus at home rises compared with no trade.', 'both', 'Either way, the winners gain more than the losers lose, so total surplus rises.'],
      ['Home producers make less than home buyers buy; the gap is imported.', 'A', 'At a low world price, quantity demanded is greater than quantity supplied at home.'],
      ['Home producers make more than home buyers buy; the extra is exported.', 'B', 'At a high world price, quantity supplied is greater than quantity demanded at home.'],
      ['A tariff would raise the price at home.', 'A', 'A tariff is a tax on imports, so it only matters for an importing country.'],
      ['Both buyers and sellers at home are better off.', 'none', 'Trade always creates a group that loses: sellers in an importing country, buyers in an exporting country.'] ]],
    [4, '4.4', 'Perfect competition (long run)', 'Monopolistic competition (long run)', [
      ['Firms earn zero economic profit.', 'both', 'In both, easy entry and exit push economic profit to zero in the long run.'],
      ['Price equals the lowest point of ATC.', 'A', 'Only perfect competition ends at min ATC. In monopolistic competition, demand touches ATC on its downward-sloping part.'],
      ['Price is greater than marginal cost.', 'B', 'A monopolistically competitive firm faces downward-sloping demand, so P > MR = MC. In perfect competition P = MC.'],
      ['Each firm has excess capacity.', 'B', 'In monopolistic competition, the firm produces less than the output at min ATC. That gap is excess capacity.'],
      ['Firms sell identical products.', 'A', 'Perfect competition has identical products; monopolistic competition has slightly different ones.'],
      ['Firms can enter and leave easily.', 'both', 'Both have low barriers to entry, which is why profits go to zero.'],
      ['Firms advertise to make their product stand out.', 'B', 'Advertising makes sense only when products are differentiated.'],
      ['The firm is allocatively efficient (P = MC).', 'A', 'Only perfect competition reaches P = MC.'],
      ['Barriers to entry let firms keep economic profit in the long run.', 'none', 'Neither has high barriers to entry, so neither keeps long-run economic profit.'],
      ['The demand curve facing each firm is horizontal.', 'A', 'A perfectly competitive firm is a price taker: its demand is a flat line at the market price.'],
      ['The firm’s demand curve slopes down and just touches ATC.', 'B', 'That tangency is the long-run picture in monopolistic competition.'] ]],
    [4, '4.3', 'Single-price monopoly', 'Perfect price discrimination', [
      ['The firm produces where MR = MC.', 'both', 'Every profit-maximizing firm produces where MR = MC.'],
      ['The MR curve lies below the demand curve.', 'A', 'A single-price monopoly must lower the price on every unit to sell one more, so MR is below demand.'],
      ['The MR curve is the same as the demand curve.', 'B', 'With perfect price discrimination, the firm lowers the price only for the extra buyer, so MR = demand.'],
      ['The firm produces the allocatively efficient quantity.', 'B', 'With MR = demand, MR = MC happens where demand meets MC: the efficient quantity.'],
      ['Consumer surplus is zero.', 'B', 'Each buyer pays the most they are willing to pay, so no consumer surplus is left.'],
      ['There is deadweight loss.', 'A', 'A single-price monopoly produces less than the efficient amount. A perfect price discriminator does not.'],
      ['Every buyer pays the same price.', 'A', 'That is what “single-price” means.'],
      ['The firm must stop buyers from reselling the good.', 'B', 'Price discrimination fails if low-price buyers can resell to high-price buyers.'],
      ['The firm is a price taker.', 'none', 'Both are price makers: they face downward-sloping demand.'] ]],
    [3, '3.1', 'Short run', 'Long run', [
      ['At least one input is fixed.', 'A', 'That is the definition of the short run.'],
      ['Every input can change.', 'B', 'That is the definition of the long run.'],
      ['Diminishing marginal returns make marginal cost rise.', 'A', 'Diminishing returns happen because an input is fixed: a short-run idea.'],
      ['New firms can enter, and old firms can leave.', 'B', 'Entry and exit take time: a long-run idea.'],
      ['Economies and diseconomies of scale shape the cost curve.', 'B', 'Scale effects come from changing EVERY input, so they belong to the long run.'],
      ['A firm with a loss keeps producing if price is at least AVC.', 'A', 'The shutdown rule is a short-run rule. In the long run, a firm with a loss leaves.'],
      ['The firm has fixed costs it must pay even if it produces nothing.', 'A', 'In the long run there are no fixed costs: every input can change.'],
      ['A profit-maximizing firm produces where MR = MC.', 'both', 'MR = MC is the output rule in both.'] ]],
    [6, '6.2', 'Negative externality', 'Positive externality', [
      ['The market produces more than the socially efficient amount.', 'A', 'Sellers ignore the harm to others, so too much is made.'],
      ['The market produces less than the socially efficient amount.', 'B', 'Buyers ignore the benefit to others, so too little is bought.'],
      ['There is deadweight loss at the market quantity.', 'both', 'Either way, the market quantity is not the efficient one, so surplus is lost.'],
      ['A per-unit tax equal to the external cost fixes it.', 'A', 'The tax makes sellers count the harm.'],
      ['A per-unit subsidy equal to the external benefit fixes it.', 'B', 'The subsidy rewards buyers or sellers for the extra benefit.'],
      ['Marginal social cost is above marginal private cost.', 'A', 'MSC = MPC + external cost.'],
      ['Marginal social benefit is above marginal private benefit.', 'B', 'MSB = MPB + external benefit.'],
      ['The free-market outcome is allocatively efficient.', 'none', 'Externalities are market failures: the market outcome is not efficient in either case.'] ]],
    [6, '6.3', 'Public good', 'Common resource', [
      ['No one can be kept from using it (nonexcludable).', 'both', 'Both are nonexcludable.'],
      ['One person’s use leaves less for others (rival).', 'B', 'Common resources are rival, like fish or grazing land.'],
      ['Many people can use it at once without using it up (nonrival).', 'A', 'Public goods are nonrival, like a lighthouse.'],
      ['Free riders mean private markets make too little of it.', 'A', 'The free-rider problem leads to underproduction of public goods.'],
      ['It tends to be overused (the tragedy of the commons).', 'B', 'Because it is rival and free to use, everyone takes too much.'],
      ['National defense', 'A', 'Nonrival and nonexcludable.'],
      ['Fish in the open ocean', 'B', 'Rival and nonexcludable.'],
      ['Only people who pay can use it (excludable).', 'none', 'Both are nonexcludable.'] ]]
  ];
  function cmpItems(u) {
    var out = [];
    CMP.forEach(function (set) {
      if (u && set[0] !== u) return;
      set[4].forEach(function (x) {
        var lab = { A: 'Only ' + set[2], B: 'Only ' + set[3], both: 'Both', none: 'Neither' };
        var ch = ['A', 'B', 'both', 'none'].map(function (k) { return { t: lab[k], ok: k === x[1], why: (k === x[1] ? 'Right. ' : 'The answer is “' + lab[x[1]] + '.” ') + x[2] }; });
        out.push({ u: set[0], t: set[1], q: '⚖️ <b>' + esc(set[2]) + '</b> vs. <b>' + esc(set[3]) + '</b>. Which does this describe?<div style="margin-top:8px;font-size:1.08em">“' + esc(x[0]) + '”</div>', ch: ch, dk: 'compare', keep: 1 });
      });
    });
    return out;
  }
  MI.drill.compare = {
    name: 'Compare these', icon: '⚖️', blurb: 'Two ideas side by side: does each statement fit one, both, or neither?',
    make: function (u, n) { return shuffle(cmpItems(u)).slice(0, n); },
    count: function (u) { return cmpItems(u).length; }
  };
  MI.drillOrder = ['tap', 'which', 'crunch', 'shift', 'move', 'chain', 'match'];
  if (MI.tryit && MI.tryit.drill) { MI.drill.predict = MI.tryit.drill; MI.drillOrder.push('predict'); }
  if (MI.tryit && MI.tryit.priceDrill) { MI.drill.price = MI.tryit.priceDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('move') + 1, 0, 'price'); }
  if (MI.tryit && MI.tryit.pointDrill) { MI.drill.point = MI.tryit.pointDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('price') + 1, 0, 'point'); }
  if (MI.tryit && MI.tryit.ppcDrill) { MI.drill.ppc = MI.tryit.ppcDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('move'), 0, 'ppc'); }
  if (MI.tryit && MI.tryit.elDrill) { MI.drill.tilt = MI.tryit.elDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('move') + 1, 0, 'tilt'); }
  if (MI.tryit && MI.tryit.pcDrill) { MI.drill.control = MI.tryit.pcDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('tilt') + 1, 0, 'control'); }
  if (MI.tryit && MI.tryit.areaDrill) { MI.drill.area = MI.tryit.areaDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('control') + 1, 0, 'area'); }
  if (MI.tryit && MI.tryit.mfDrill) { MI.drill.mktfirm = MI.tryit.mfDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('price') + 1, 0, 'mktfirm'); }
  if (MI.tryit && MI.tryit.spendDrill) { MI.drill.spend = MI.tryit.spendDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('ppc') + 1, 0, 'spend'); }
  if (MI.tryit && MI.tryit.explainDrill) { MI.drill.explain = MI.tryit.explainDrill; }
  if (MI.tryit && MI.tryit.inspectDrill) { MI.drill.inspect = MI.tryit.inspectDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('point') + 1, 0, 'inspect'); }
  if (MI.tryit && MI.tryit.esortDrill) { MI.drill.esort = MI.tryit.esortDrill; MI.drillOrder.splice(MI.drillOrder.indexOf('tilt') + 1, 0, 'esort'); }
  MI.drillOrder.splice(MI.drillOrder.indexOf('which'), 0, 'nameit');
  MI.drillOrder.splice(MI.drillOrder.indexOf('which'), 0, 'compare');
  MI.drillOrder.splice(MI.drillOrder.indexOf('spend'), 0, 'margin');
  if (MI.drill.explain) MI.drillOrder.splice(MI.drillOrder.indexOf('inspect') + 1, 0, 'explain');
  /* drag skills: each drag question is tagged (it.dk) so My progress can show how each graph skill is going */
  /* ===================== Draw it on paper: AP free responses are drawn by hand. Draw, then compare with the model graph and a grader's checklist ===================== */
  // [topic, graph id, prompt, [checklist items a grader looks for]]
  var DRAW = [
    ['1.3', 'ppc', 'Draw a PPC with increasing opportunity cost. Mark a point that is efficient, one that is inefficient, and one that is unattainable.', ['Axes labeled with the two goods', 'The curve is bowed OUT from the origin (increasing opportunity cost)', 'Efficient point ON the curve; inefficient point INSIDE it', 'Unattainable point OUTSIDE the curve']],
    ['1.3', 'ppc-out', 'Draw a PPC that shows economic growth (for example, more workers or better technology for both goods).', ['Axes labeled with the two goods', 'The original curve labeled PPC1', 'A new curve farther from the origin labeled PPC2', 'An arrow showing the outward shift']],
    ['2.3', 'elasticity', 'Draw a relatively ELASTIC demand curve and a relatively INELASTIC demand curve (two small graphs are fine). Show what a price cut does to quantity on each.', ['Axes labeled Price and Quantity', 'The elastic curve is flatter, and a price cut makes quantity jump a lot', 'The inelastic curve is steeper, and a price cut changes quantity only a little', 'Each curve is labeled (for example, D elastic and D inelastic)']],
    ['2.3', 'elasticity-extremes', 'Draw a perfectly inelastic demand curve and a perfectly elastic demand curve (two small graphs are fine).', ['Perfectly inelastic = a VERTICAL line', 'Perfectly elastic = a HORIZONTAL line', 'Axes labeled Price and Quantity on each', 'Each curve is labeled']],
    ['2.4', 'pes', 'Show why the price of pumpkins jumps more in the short run than in the long run when demand rises. Draw a short-run and a long-run supply curve.', ['Short-run supply is steeper; long-run supply is flatter', 'Demand shifts right (D1 to D2)', 'The new price is higher with short-run supply than with long-run supply', 'Curves and prices labeled']],
    ['2.6', 'sd-surplus-areas', 'Draw a market in equilibrium and shade consumer surplus and producer surplus.', ['Downward demand and upward supply, both labeled', 'Equilibrium price (Pe) and quantity (Qe) marked on the axes', 'Consumer surplus: below demand, above the price, out to Qe', 'Producer surplus: above supply, below the price, out to Qe']],
    ['2.8', 'sd-tax', 'Draw the effect of a per-unit tax on sellers. Show the price buyers pay, the price sellers keep, tax revenue, and deadweight loss.', ['Supply shifts up (left) by the amount of the tax', 'Pb (buyers pay) is above the old price; Ps (sellers keep) is below it', 'Tax revenue = the rectangle between Pb and Ps out to the new quantity', 'Deadweight loss = the triangle between the new and old quantities']],
    ['2.8', 'sd-ceiling', 'Draw a binding price ceiling and show the shortage and the deadweight loss.', ['The ceiling line is BELOW the equilibrium price', 'Quantity supplied and quantity demanded at the ceiling are labeled', 'The shortage is the gap between them', 'Deadweight loss = the triangle between the quantity sold and the equilibrium quantity']],
    ['3.1', 'tp-mp', 'Draw total product on one graph and marginal product and average product below it.', ['TP rises, first faster, then slower (diminishing returns)', 'MP rises, then falls', 'MP crosses AP at the HIGHEST point of AP', 'TP is at its maximum where MP = 0']],
    ['3.2', 'costs', 'Draw the short-run cost curves: MC, ATC, and AVC.', ['MC is a check-mark (U) shape', 'MC crosses AVC and ATC at their LOWEST points', 'ATC is above AVC, and the gap (AFC) shrinks as output grows', 'Axes labeled Cost and Quantity; every curve labeled']],
    ['3.3', 'lratc', 'Draw a long-run average total cost curve and label economies of scale, constant returns, and diseconomies of scale.', ['A U-shaped LRATC curve', 'Economies of scale where LRATC falls', 'Constant returns where it is flat', 'Diseconomies of scale where it rises']],
    ['3.5', 'pc-profit', 'Draw side-by-side graphs of a perfectly competitive market and one firm earning an economic profit.', ['Market: supply and demand set the price', 'Firm: a horizontal line at that price, labeled P = MR = D = AR', 'Firm produces where MR = MC', 'Price is above ATC at that quantity; profit is the shaded rectangle between P and ATC']],
    ['4.2', 'monopoly', 'Draw a profit-maximizing monopoly. Show the price, quantity, profit, and deadweight loss.', ['MR is below demand (and steeper)', 'Quantity where MR = MC', 'Price read UP from that quantity to the demand curve', 'Profit rectangle (P above ATC) and deadweight loss triangle toward where D meets MC']],
    ['4.3', 'price-disc', 'Draw a monopoly that practices perfect price discrimination.', ['MR is the same line as demand', 'Quantity where demand (= MR) meets MC', 'No consumer surplus', 'No deadweight loss']],
    ['4.4', 'monop-comp-lr', 'Draw a monopolistically competitive firm in long-run equilibrium.', ['Downward demand with MR below it', 'Quantity where MR = MC', 'Demand is TANGENT to ATC at that quantity (zero economic profit)', 'That quantity is left of the lowest point of ATC (excess capacity), and P > MC']],
    ['5.3', 'labor-pc', 'Draw side-by-side graphs of a competitive labor market and one firm that hires workers.', ['Market: labor supply and demand set the wage (W*)', 'Firm: a horizontal line at W*, labeled W = MRC (= S)', 'Firm’s labor demand is MRP (downward)', 'Firm hires where MRP = MRC']],
    ['5.4', 'min-wage', 'Draw a labor market with a binding minimum wage and show unemployment.', ['The minimum wage is ABOVE the equilibrium wage', 'Jobs offered (quantity demanded) read from labor demand', 'Workers who want jobs (quantity supplied) read from labor supply', 'Unemployment = the gap between them']],
    ['6.2', 'ext-neg', 'Draw a market with a negative externality. Show the market quantity, the socially optimal quantity, and the deadweight loss.', ['MSC is above MPC (supply)', 'Market quantity where demand meets MPC', 'Optimal quantity where demand (MSB) meets MSC, smaller than the market quantity', 'Deadweight loss triangle between MSC and demand, from the optimal to the market quantity']]
  ];
  function drawRender(el, it, done, opts) {
    var test = opts && opts.test;
    el.innerHTML = '<div class="qtxt">✏️ ' + esc(it.pr) + ' ' + MI.ui.sayBtn(it.pr) + '</div><p class="small">Get out paper and a pencil. On the AP exam you draw graphs by hand, and points come from correct labels. Label both axes and every curve.</p>' +
      '<div class="actions"><button class="btn primary" id="drshow">I drew it: show me the answer</button></div><div id="drans"></div><div class="fb"></div>';
    el.querySelector('#drshow').onclick = function () {
      this.remove();
      el.querySelector('#drans').innerHTML = '<div class="small" style="margin-top:6px">📊 A correct graph:</div><div class="gwrap small-g">' + MI.g(it.gid) + '</div>' +
        '<div style="margin-top:10px;font-weight:800">Tick each thing your drawing has:</div>' +
        it.ck.map(function (c, i) { return '<label class="drck" style="display:flex;gap:10px;align-items:flex-start;margin:8px 0;cursor:pointer"><input type="checkbox" data-i="' + i + '" style="width:22px;height:22px;flex:0 0 auto"><span>' + esc(c) + '</span></label>'; }).join('') +
        '<div class="actions"><button class="btn primary" id="drchk">Done checking</button></div>';
      el.querySelector('#drchk').onclick = function () {
        var boxes = [].slice.call(el.querySelectorAll('.drck input')), miss = boxes.filter(function (b) { return !b.checked; }).map(function (b) { return it.ck[+b.dataset.i]; });
        boxes.forEach(function (b) { b.disabled = true; }); this.remove();
        var ok = !miss.length, c = { t: ok ? 'Everything on the checklist' : (it.ck.length - miss.length) + ' of ' + it.ck.length + ' checklist items', ok: ok, why: '' };
        if (!test) el.querySelector('.fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ <b>Full marks on your own check.</b> Graders give points for exactly these labels and features.' : '❌ <b>Fix these next time:</b><ul style="margin:6px 0 0 18px">' + miss.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>') + '</div>';
        done(ok, c);
      };
    };
  }
  MI.drill.draw = {
    name: 'Draw it on paper', icon: '✏️', blurb: 'Draw a must-know graph by hand, then check it against a correct graph and a grader’s checklist.',
    make: function (u, n) {
      return shuffle(DRAW.filter(function (x) { return !u || +x[0].split('.')[0] === u; })).slice(0, n).map(function (x) {
        return { u: +x[0].split('.')[0], t: x[0], render: drawRender, gid: x[1], pr: x[2], ck: x[3], dk: 'draw', q: '✏️ ' + esc(x[2]), ch: [{ t: 'Everything on the checklist', ok: true, why: x[3].join('. ') + '.' }] };
      });
    },
    count: function (u) { return DRAW.filter(function (x) { return !u || +x[0].split('.')[0] === u; }).length; }
  };
  MI.drillOrder.splice(MI.drillOrder.indexOf('move') + 1, 0, 'draw');

  MI.dragSkills = [
    { k: 'draw', name: 'Drawing graphs by hand (self-check)', href: '#drill/draw' },
    { k: 'margin', name: 'Deciding at the margin (and ignoring sunk costs)', href: '#drill/margin/1' },
    { k: 'compare', name: 'Comparing two ideas side by side', href: '#drill/compare' },
    { k: 'nameit', name: 'Naming ideas from real-life clues', href: '#drill/nameit' },
    { k: 'ppc-dot', name: 'Points on, inside, and outside the PPC', href: '#drill/ppc/1' },
    { k: 'ppc-ends', name: 'Shifting the PPC', href: '#drill/ppc/1' },
    { k: 'spend', name: 'Spending a budget for the most utility', href: '#drill/spend/1' },
    { k: 'move', name: 'Shifting demand and supply', href: '#drill/move/2' },
    { k: 'tilt', name: 'Elastic and inelastic demand', href: '#drill/tilt/2' },
    { k: 'esort', name: 'Supply, income, and cross-price elasticity', href: '#drill/esort/2' },
    { k: 'control', name: 'Price ceilings and floors', href: '#drill/control/2' },
    { k: 'area', name: 'Finding areas: surplus, DWL, revenue, profit', href: '#drill/area' },
    { k: 'price', name: 'Profit, loss, and shutdown prices', href: '#drill/price/3' },
    { k: 'point-mono', name: 'Monopoly: price, quantity, and regulation', href: '#drill/point/4' },
    { k: 'point-mpsy', name: 'Hiring in the labor market', href: '#drill/point/5' },
    { k: 'point-ext', name: 'Externalities: market vs. best for society', href: '#drill/point/6' },
    { k: 'mktfirm', name: 'Market and firm, short run to long run', href: '#drill/mktfirm' },
    { k: 'inspect', name: 'Spotting mistakes in a graph', href: '#drill/inspect' },
    { k: 'explain', name: 'Writing complete explanations', href: '#drill/explain' }
  ];
  function dkOf(id, it) {
    if (id === 'ppc') return it.kind === 'dot' ? 'ppc-dot' : 'ppc-ends';
    if (id === 'point') return it.k === 'mono' ? 'point-mono' : it.k === 'mpsy' ? 'point-mpsy' : 'point-ext';
    return id;
  }
  ['ppc', 'move', 'tilt', 'control', 'area', 'price', 'point'].forEach(function (id) {
    var dd = MI.drill[id]; if (!dd) return; var mk = dd.make;
    dd.make = function (u, n) { return mk.call(dd, u, n).map(function (it) { it.dk = dkOf(id, it); return it; }); };
  });
  /* Graph workout: a mix of every drag-the-graph drill (shown when at least two of them fit) */
  var DRAG = ['ppc', 'move', 'tilt', 'control', 'area', 'price', 'point'].filter(function (id) { return MI.drill[id]; });
  function dragFor(u) { return DRAG.map(function (id) { return MI.drill[id]; }).filter(function (dd) { return dd.count(u); }); }
  MI.drill.workout = {
    name: 'Graph workout', icon: '🖐️', blurb: 'A mix of every drag-the-graph drill: PPC, shifts, elasticity, price controls, areas, firm prices, monopoly, labor, and externalities. It gives you more of the skills you miss most.',
    make: function (u, n) {
      var ds = dragFor(u); if (!ds.length) return [];
      /* group the questions by skill, then pick skills by weight: missed most (under 80%) 3, not tried yet 2, doing well 1 */
      var groups = {}, seen = {}, out = [];
      ds.forEach(function (dd) { dd.make(u, n).forEach(function (it) { var id = it.dk + '|' + it.q; if (seen[id]) return; seen[id] = 1; (groups[it.dk] = groups[it.dk] || []).push(it); }); });
      var wt = function (k) { return MI.dragWeight ? MI.dragWeight(k) : 1; };
      while (out.length < n) {
        var ks = Object.keys(groups).filter(function (k) { return groups[k].length; }); if (!ks.length) break;
        var tot = ks.reduce(function (s, k) { return s + wt(k); }, 0), r = Math.random() * tot, pick = ks[ks.length - 1];
        for (var j = 0; j < ks.length; j++) { r -= wt(ks[j]); if (r < 0) { pick = ks[j]; break; } }
        out.push(groups[pick].shift());
      }
      return shuffle(out);
    },
    count: function (u) { var ds = dragFor(u); return ds.length >= 2 ? ds.reduce(function (a, dd) { return a + dd.count(u); }, 0) : 0; }
  };
  if (DRAG.length) MI.drillOrder.splice(MI.drillOrder.indexOf(DRAG[0]), 0, 'workout');
})();
