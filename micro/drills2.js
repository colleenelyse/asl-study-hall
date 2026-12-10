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
      [1, 2, 3, 4, 5, 6].forEach(function (k) { if ((!u || k === u) && MI.U[k]) pools[k] = shuffle(MI.U[k].cards.filter(function (c) { return c[0].length < 60 && c[1].length < 140; })); });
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
  MI.drillOrder = ['tap', 'which', 'crunch', 'chain', 'match'];
})();
