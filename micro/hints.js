/* AP Micro: step-by-step hints on quiz questions (2026-12-16). Never on the mock exam or any test without feedback.
   Hint 1: the idea to use (one per lesson). Hint 2: the setup with empty boxes (start.js), or the graph. Hint 3: one wrong answer crossed out (the reason shows after they answer).
   A right answer with a hint still counts. It also comes back in the Daily 10 so the student can try it alone. */
(function () {
  var MI = window.MI = window.MI || {};
  var H = {
    '1.1': 'Resources are limited, so every choice gives something up. What is the next best thing given up? Also check: is the statement a fact you could test, or an opinion (“should”)?',
    '1.2': 'Ask who decides what gets made: buyers and sellers through prices, the government, or some of each?',
    '1.3': 'On the curve = all resources used. Inside = some wasted. Outside = not possible yet. Only a change in resources or technology moves the curve.',
    '1.4': 'Find each side’s opportunity cost first: what you give up ÷ what you get. The lower one should make that good. Trade helps both when the price is between the two costs.',
    '1.5': 'Ignore money that is already spent. Count what you give up, even if no bill comes. Then compare the EXTRA benefit and the EXTRA cost.',
    '1.6': '“Marginal” means from one more. To choose between two goods, divide each marginal utility by its price and compare.',
    '2.1': 'Did this good’s own price change, or something else? Own price: move along demand. Something else (income, tastes, related goods, buyers, expectations): shift demand.',
    '2.2': 'Think like the seller. Did this good’s own price change (move along supply), or did costs, technology, or the number of sellers change (shift supply)?',
    '2.3': 'Elasticity compares PERCENT changes, with quantity on top. More than 1 is elastic. If price and total revenue go opposite ways, demand is elastic.',
    '2.4': 'How easily can sellers make more? More time and spare resources make supply more elastic.',
    '2.5': 'Quantity goes on top. Then read the sign. Income: positive is normal, negative is inferior. Another good’s price: positive is substitutes, negative is complements.',
    '2.6': 'Equilibrium is where quantity demanded equals quantity supplied. Surplus areas are triangles: consumers are above the price and producers are below it.',
    '2.7': 'Take one change at a time. Which curve moves, and which way? What does that do to price and quantity? With two shifts, check if they agree.',
    '2.8': 'A ceiling matters only below equilibrium, and a floor only above it. A tax puts a gap between what buyers pay and what sellers keep. What gets sold is the smaller quantity.',
    '2.9': 'Find the quantity demanded and the quantity supplied at home at the world price. The gap is trade. A tariff raises the home price by the tax.',
    '3.1': 'Marginal product is the CHANGE in output from one more worker. Average product is total output ÷ workers. In the short run, something is fixed.',
    '3.2': 'Sort the numbers first: fixed, variable, or total? Marginal means the change in total cost. Average means divide by the quantity.',
    '3.3': 'In the long run, every input can change. Average cost falling as the firm grows: economies of scale. Rising: diseconomies of scale.',
    '3.4': 'List two kinds of cost: bills paid (explicit) and what the owner gave up (implicit). Accounting profit skips the second kind. Economic profit subtracts both.',
    '3.5': 'Keep making more while MR is at least MC. Then total profit = (P − ATC) × quantity.',
    '3.6': 'Compare the price with two numbers. Below AVC: shut down. Between AVC and ATC: keep going at a loss. Above ATC: profit.',
    '3.7': 'One small firm can’t change the price, so P = MR. In the long run, entry and exit push economic profit to zero.',
    '4.1': 'These firms face a demand curve that slopes down. To sell one more, they cut the price on every unit. What does that do to MR?',
    '4.2': 'Two steps. First find the quantity where MR = MC. Then go UP to the demand curve for the price.',
    '4.3': 'Who is willing to pay more? The group with less elastic demand pays the higher price. With perfect price discrimination, each buyer pays the most they would.',
    '4.4': 'Short run: it works like a monopoly. Long run: easy entry pushes economic profit to zero, but the price stays above MC.',
    '4.5': 'Take one player at a time. Hold the other player’s choice still and circle the better payoff. Do that for every choice.',
    '5.1': 'Firms want workers because customers want the product. MP is extra output. MRP is that output in dollars: MP × MR.',
    '5.2': 'Does the change affect what workers are worth to firms (labor demand) or how many people want the job (labor supply)? A change in the wage itself is a movement along the curve.',
    '5.3': 'Hire while each worker brings in at least what they cost: MRP ≥ wage. To mix inputs, compare marginal product per dollar.',
    '5.4': 'Two steps. First find the number of workers where MRP = MRC. Then go DOWN to the labor supply curve for the wage.',
    '6.1': 'The best amount for everyone is where marginal social benefit equals marginal social cost. Is the market making more or less than that?',
    '6.2': 'Does someone outside the deal get hurt or helped? Hurt: MSC is above MPC, and the market makes too much. Helped: MSB is above MPB, and it makes too little.',
    '6.3': 'Ask two questions. Does one person’s use leave less for others? Can people who don’t pay be kept out?',
    '6.4': 'What does the policy change: marginal cost, fixed cost, or the price allowed? Only a change in marginal cost or price changes how much is made.',
    '6.5': 'Compare shares or PERCENTS, not dollars. A bigger bow in the Lorenz curve or a higher Gini means less equal.'
  };
  var KT = { ppc: '1.4', perdollar: '1.6', elas: '2.3', surplus: '2.6', tax: '2.8', shortage: '2.8', incel: '2.5', profit: '3.5', mc: '3.2', fc: '3.2', econ: '3.4', mr: '4.1', mrp: '5.1', extdwl: '6.2', taxtype: '6.5' };   /* Number crunch kinds */
  function steps(it) {
    var out = [], idea = H[it.ws ? KT[it.ws.k] : it.t], s = null;
    if (idea) out.push({ h: '<b>The idea to use:</b> ' + idea + ' ' + MI.ui.sayBtn(idea) });
    try { s = MI.start ? MI.start(it) : null; } catch (e) {}
    if (s && s.html) out.push({ h: '<b>How to set it up:</b><div class="hset">' + s.html + '</div>' });
    else if (it.g && MI.graphNames && MI.graphNames[it.g]) out.push({ h: '<b>Picture this graph:</b> ' + MI.graphNames[it.g] + '<div class="gwrap small-g">' + MI.g(it.g) + '</div>' });
    out.push({ cross: 1 });
    return out;
  }
  /* el = the question box, ch = its choices in the order shown */
  function mount(el, it, ch) {
    el._hwhy = ''; if (MI.hints.shut() || it.thumbs || ch.length < 3 || !(it.key || it.ws)) return;
    it.hinted = 0;
    var st = steps(it), box = document.createElement('div'), fb = el.querySelector('.fb'), i = 0;
    box.className = 'hints noprint'; box.innerHTML = '<div class="hlist" role="status"></div><button class="btn ghost hbtn" type="button"></button>';
    fb.parentNode.insertBefore(box, fb);
    var b = box.querySelector('.hbtn'), list = box.querySelector('.hlist');
    function label() { if (i >= st.length) b.remove(); else b.textContent = '💡 ' + (i ? 'Another hint' : 'Give me a hint') + ' (' + (i + 1) + ' of ' + st.length + ')'; }
    b.onclick = function () {
      var x = st[i++], d = document.createElement('div'); d.className = 'hint'; it.hinted = i;
      if (x.cross) {
        var wrong = ch.filter(function (c) { return !c.ok; }), tag = function (c) { var k = it.key && MI.traps ? MI.traps.tagOf(it.key, it.ch.indexOf(c)) : null; return k ? 1 : 0; };
        wrong = wrong.slice().sort(function (a, c) { return tag(a) - tag(c) || String(a.why).length - String(c.why).length; });   /* leave the common trap in play */
        var w = wrong[0], n = ch.indexOf(w), cb = el.querySelectorAll('.choice')[n]; cb.disabled = true; cb.classList.add('hout');
        d.innerHTML = '<b>It isn’t ' + 'ABCDEF'[n] + '.</b> <span class="hwhy">Can you tell why? You’ll see the reason after you answer.</span>';
        el._hwhy = w.why;   /* the reason waits: some reasons give the right answer away */
      } else d.innerHTML = x.h;
      list.appendChild(d); label();
    };
    label();
  }
  function done(el) { var b = el.querySelector('.hbtn'); if (b) b.remove(); var y = el.querySelector('.hwhy'); if (y && el._hwhy) y.innerHTML = el._hwhy + ' ' + MI.ui.sayBtn(el._hwhy); }
  MI.hints = { mount: mount, done: done, shut: function () { return false; }, H: H, steps: steps };
})();
