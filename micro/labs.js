/* asl.cool/micro — hands-on labs. Each lab: MI.labs[id] = { name, unit, icon, blurb, render(el) }.
   Labs use MI.ui (made by app.js): esc, say(html), mc(el, item, done), shuffle, pick. */
(function () {
  var C = MI.C, FILL = MI.FILL, Plot = MI.Plot, svg = MI.svg, cost = MI.cost;
  var L = MI.labs = {};
  function $(el, s) { return el.querySelector(s); }
  function money(n) { var neg = n < 0; n = Math.abs(n); var s = '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, ''); return neg ? '−' + s : s; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function ui() { return MI.ui; }
  function readout(rows) { return '<div class="meas">' + rows.map(function (r) { return '<div' + (r[2] ? ' class="' + r[2] + '"' : '') + '>' + r[0] + '<b>' + r[1] + '</b></div>'; }).join('') + '</div>'; }

  /* =============== 1. Supply and demand shifter =============== */
  var EVENTS = [
    ['Hamburgers', 'The price of beef, an input, goes up.', 's', -1, 'Beef is an input. Higher input costs mean sellers supply less at every price: supply shifts left.'],
    ['Umbrellas', 'Forecasters predict a very rainy month.', 'd', 1, 'Buyers want more umbrellas at every price (tastes and expectations): demand shifts right.'],
    ['Coffee', 'The price of tea, a substitute, falls.', 'd', -1, 'Tea got cheaper, so some coffee drinkers switch to tea. Demand for coffee shifts left.'],
    ['Hot dog buns', 'The price of hot dogs, a complement, falls.', 'd', 1, 'Cheaper hot dogs → people buy more hot dogs → they need more buns. Demand for buns shifts right.'],
    ['Instant ramen (an inferior good)', 'Incomes in the town rise.', 'd', -1, 'With more income, people buy less of an inferior good. Demand shifts left.'],
    ['Restaurant meals (a normal good)', 'Incomes in the town rise.', 'd', 1, 'More income → more of a normal good. Demand shifts right.'],
    ['Smartphones', 'New technology makes chips much cheaper to make.', 's', 1, 'Better technology lowers costs, so sellers supply more at every price: supply shifts right.'],
    ['Corn', 'A drought destroys part of the corn crop.', 's', -1, 'Weather that ruins crops cuts supply: supply shifts left.'],
    ['Concert tickets', "The band's new song goes viral.", 'd', 1, 'Tastes changed in the band’s favor: demand shifts right.'],
    ['Gasoline', 'Drivers expect the price of gas to jump next week.', 'd', 1, 'Expecting a higher price later, buyers fill up NOW: today’s demand shifts right.'],
    ['Lemonade', 'Twenty new lemonade stands open in the park.', 's', 1, 'More sellers → more supply at every price: supply shifts right.'],
    ['Cigarettes', 'The government puts a per-unit tax on sellers.', 's', -1, 'A tax on sellers acts like a higher cost: supply shifts left (up by the tax).'],
    ['Solar panels', 'The government gives sellers a per-unit subsidy.', 's', 1, 'A subsidy to sellers acts like a lower cost: supply shifts right.'],
    ['Pizza', 'The price of pizza goes up.', 'n', 0, 'Trap! A change in the good’s OWN price does not shift demand or supply. It is a movement ALONG the curves (a change in quantity demanded).'],
    ['Wheat', 'The price of corn rises, and wheat farmers can switch their fields to corn.', 's', -1, 'Corn is now more profitable, so farmers grow less wheat (substitute in production). Wheat supply shifts left.'],
    ['Bottled water', 'Thousands of new families move to town.', 'd', 1, 'More buyers → demand shifts right.'],
    ['Movie theater tickets', 'Streaming services get cheaper.', 'd', -1, 'Streaming is a substitute that got cheaper, so demand for theater tickets shifts left.'],
    ['Video game consoles', 'Game makers expect console prices to rise next month.', 's', -1, 'Sellers expecting higher prices later hold some back now: today’s supply shifts left.']
  ];
  L.shift = { name: 'Supply and demand shifter', unit: 2, icon: '🔀', blurb: 'Shift the curves and watch price and quantity move. Then try the event challenge.',
    render: function (el) {
      var st = { d: 0, s: 0, mode: 'explore', ev: null, picked: null };
      function eq(kd, ks) { var q = (9 + 2.5 * kd + 2 * ks) / 1.8; return [q, 10 + 2.5 * kd - q]; }
      function draw(kd, ks, showNew) {
        var p = Plot({ w: 420, h: 320 });
        p.axes('Price', 'Quantity', '');
        var Df = function (k) { return function (q) { return 10 + 2.5 * k - q; }; }, Sf = function (k) { return function (q) { return 1 + 0.8 * (q - 2.5 * k); }; };
        p.fn(Df(0), 0.3, 10, kd && showNew ? C.ax : C.d, 'D₁', { dash: !!(kd && showNew), labAt: 2 });
        p.fn(Sf(0), 0, 10, ks && showNew ? C.ax : C.s, 'S₁', { dash: !!(ks && showNew) });
        if (showNew && kd) p.fn(Df(kd), 0.3, 10, C.d, 'D₂', { labAt: 2 });
        if (showNew && ks) p.fn(Sf(ks), 0, 10, C.s, 'S₂');
        var e1 = eq(0, 0); p.guide(e1[0], e1[1], 'Q₁', 'P₁'); p.dot(e1[0], e1[1]);
        if (showNew && (kd || ks)) { var e2 = eq(kd, ks); p.guide(e2[0], e2[1], 'Q₂', 'P₂', '#fff'); p.dot(e2[0], e2[1], '', '#f5c537'); }
        return svg(p.html(), p.W, p.H, 'Supply and demand');
      }
      function dirWord(v) { return v > 0.05 ? '↑ rises' : v < -0.05 ? '↓ falls' : '— same'; }
      function result(kd, ks) {
        if (!kd && !ks) return '<p class="small">Tap a button to shift a curve.</p>';
        if (kd && ks) {
          var pSure = kd === -ks ? null : null;
          var pr, qt;
          if (kd === ks) { qt = kd > 0 ? '↑ rises for sure' : '↓ falls for sure'; pr = '? can’t tell'; }
          else { pr = kd > 0 ? '↑ rises for sure' : '↓ falls for sure'; qt = '? can’t tell'; }
          return readout([['Price', pr], ['Quantity', qt]]) + '<div class="msg info">When BOTH curves shift, one answer is always “can’t tell” (indeterminate): it depends on which shift is bigger. Work each shift alone, then see where they agree.' + ui().sayBtn('When both curves shift, one answer is always can’t tell. It depends on which shift is bigger. Work each shift alone, then see where they agree.') + '</div>';
        }
        var e = eq(kd, ks);
        return readout([['Price', dirWord(e[1] - 5)], ['Quantity', dirWord(e[0] - 5)]]);
      }
      function explore() {
        el.innerHTML = '<div class="modebar"><button class="mode on" data-m="explore">🧪 Explore</button><button class="mode" data-m="chal">🎯 Event challenge</button></div>' +
          '<div class="labgrid"><div class="gwrap" id="lg">' + draw(st.d, st.s, true) + '</div><div>' +
          '<h3>Demand</h3><div class="actions"><button class="btn" data-k="d" data-v="-1">← Decrease</button><button class="btn" data-k="d" data-v="0">Reset</button><button class="btn" data-k="d" data-v="1">Increase →</button></div>' +
          '<h3>Supply</h3><div class="actions"><button class="btn" data-k="s" data-v="-1">← Decrease</button><button class="btn" data-k="s" data-v="0">Reset</button><button class="btn" data-k="s" data-v="1">Increase →</button></div>' +
          '<div id="lr">' + result(st.d, st.s) + '</div>' +
          '<p class="small">Remember: “increase” always means shift RIGHT, even for supply (the supply curve moves right and down).</p></div></div>';
        el.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { st[b.dataset.k] = +b.dataset.v; explore(); }; });
        bindModes();
      }
      function chal() {
        st.ev = EVENTS[rint(0, EVENTS.length - 1)];
        var ev = st.ev;
        el.innerHTML = '<div class="modebar"><button class="mode" data-m="explore">🧪 Explore</button><button class="mode on" data-m="chal">🎯 Event challenge</button></div>' +
          '<div class="card inner"><div class="small">Market for</div><div class="qq">' + ev[0] + '</div><p style="font-size:19px;margin:4px 0">' + ev[1] + ' ' + ui().sayBtn('Market for ' + ev[0] + '. ' + ev[1]) + '</p><p class="lead">Which curve shifts, and which way?</p>' +
          '<div class="choices" id="ch">' + [['d', 1, 'Demand → right (increase)'], ['d', -1, 'Demand ← left (decrease)'], ['s', 1, 'Supply → right (increase)'], ['s', -1, 'Supply ← left (decrease)'], ['n', 0, 'Neither curve shifts']].map(function (o, i) {
            return '<button class="choice" data-i="' + i + '"><b>' + 'ABCDE'[i] + '</b>' + o[2] + '</button>';
          }).join('') + '</div><div id="fb"></div></div>';
        var opts = [['d', 1], ['d', -1], ['s', 1], ['s', -1], ['n', 0]];
        el.querySelectorAll('#ch .choice').forEach(function (b) {
          b.onclick = function () {
            var o = opts[+b.dataset.i], ok = o[0] === ev[2] && o[1] === ev[3];
            el.querySelectorAll('#ch .choice').forEach(function (x, i) { x.disabled = true; var oo = opts[i]; if (oo[0] === ev[2] && oo[1] === ev[3]) x.classList.add('right'); });
            if (!ok) b.classList.add('wrong');
            var kd = ev[2] === 'd' ? ev[3] : 0, ks = ev[2] === 's' ? ev[3] : 0, e = eq(kd, ks);
            var res = ev[2] === 'n' ? '' : '<p><b>Result:</b> price ' + dirWord(e[1] - 5) + ', quantity ' + dirWord(e[0] - 5) + '.</p>';
            $(el, '#fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ Right! ' : '❌ Not quite. ') + ev[4] + ' ' + ui().sayBtn(ev[4]) + res + '</div>' +
              (ev[2] === 'n' ? '' : '<div class="gwrap small-g">' + draw(kd, ks, true) + '</div>') +
              '<div class="actions"><button class="btn primary" id="nx">Next event →</button></div>';
            $(el, '#nx').onclick = chal;
            ui().tally('lab-shift', ok);
          };
        });
        bindModes();
      }
      function bindModes() { el.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { st.mode = b.dataset.m; (st.mode === 'chal' ? chal : explore)(); }; }); }
      explore();
    } };

  /* =============== 2. Price controls and taxes =============== */
  L.controls = { name: 'Price ceilings, floors, and taxes', unit: 2, icon: '🎚️', blurb: 'Slide a ceiling, floor, or tax and see shortage, surplus, and deadweight loss.',
    render: function (el) {
      var st = { kind: 'ceiling', v: 3 };
      var D = MI.mkt.D, S = MI.mkt.S, Sq = MI.mkt.Sq, Dq = MI.mkt.Dq;
      function calc() {
        var k = st.kind, v = st.v, o = { q: 5, cs: 12.5, ps: 10, dwl: 0, rev: 0, note: '' };
        if (k === 'ceiling') {
          if (v >= 5) { o.note = 'The ceiling is at or above equilibrium, so it is NOT binding. Nothing changes.'; return o; }
          var qs = Sq(v), qd = Dq(v); o.q = qs; o.short = qd - qs;
          o.cs = ((10 - v) + (D(qs) - v)) / 2 * qs; o.ps = (v - 1) * qs / 2; o.dwl = (D(qs) - S(qs)) * (5 - qs) / 2;
          o.note = 'Binding ceiling: buyers want ' + Math.round(qd * 100) + ' but sellers only offer ' + Math.round(qs * 100) + '. Shortage of ' + Math.round(o.short * 100) + ' units.';
        } else if (k === 'floor') {
          if (v <= 5) { o.note = 'The floor is at or below equilibrium, so it is NOT binding. Nothing changes.'; return o; }
          var qd2 = Dq(v), qs2 = Sq(v); o.q = qd2; o.surp = qs2 - qd2;
          o.cs = (10 - v) * qd2 / 2; o.ps = ((v - 1) + (v - S(qd2))) / 2 * qd2; o.dwl = (D(qd2) - S(qd2)) * (5 - qd2) / 2;
          o.note = 'Binding floor: sellers offer ' + Math.round(qs2 * 100) + ' but buyers only want ' + Math.round(qd2 * 100) + '. Surplus of ' + Math.round(o.surp * 100) + ' units.';
        } else {
          var t = v, q = (9 - t) / 1.8, pb = 10 - q, ps = pb - t; o.q = q; o.pb = pb; o.ps0 = ps;
          o.cs = (10 - pb) * q / 2; o.ps = (ps - 1) * q / 2; o.rev = t * q; o.dwl = t * (5 - q) / 2;
          o.note = t ? 'Buyers now pay ' + money(pb) + ' (up ' + money(pb - 5) + '). Sellers keep ' + money(ps) + ' (down ' + money(5 - ps) + '). Buyers carry more of this tax because demand here is a bit less elastic (steeper) than supply.' : 'Slide to add a tax.';
        }
        return o;
      }
      function draw(o) {
        var p = Plot({ w: 420, h: 320 }), k = st.kind, v = st.v;
        p.axes('Price ($)', 'Quantity (hundreds)', '');
        if (k === 'tax' && v > 0) {
          p.area([[0, o.pb], [o.q, o.pb], [o.q, o.ps0], [0, o.ps0]], FILL.rev);
          p.area([[0, 10], [o.q, o.pb], [0, o.pb]], FILL.cs); p.area([[0, 1], [o.q, o.ps0], [0, o.ps0]], FILL.ps);
          p.area([[o.q, o.pb], [5, 5], [o.q, o.ps0]], FILL.dwl);
        } else if ((k === 'ceiling' && v < 5) || (k === 'floor' && v > 5)) {
          var q = o.q, pr = v;
          p.area([[0, 10], [q, D(q)], [q, pr], [0, pr]], FILL.cs); p.area([[0, 1], [q, S(q)], [q, pr], [0, pr]], FILL.ps);
          p.area([[q, D(q)], [5, 5], [q, S(q)]], FILL.dwl);
        } else { p.area([[0, 10], [5, 5], [0, 5]], FILL.cs); p.area([[0, 1], [5, 5], [0, 5]], FILL.ps); }
        p.line(0, 10, 9.6, 0.4, C.d, 'D', { labAt: 1 }); p.line(0, 1, 10, 9, C.s, 'S');
        if (k === 'tax' && v > 0) { p.line(0, 1 + v, (9 - v) / 0.8, 9, C.s, 'S + tax', { dash: true, lx: -20, ly: -6 }); p.guide(o.q, o.pb, '', 'Pb'); p.hguide(o.q, o.ps0, 'Ps'); }
        if (k !== 'tax') { p.line(0, v, 9.6, v, C.soc, k === 'ceiling' ? 'Ceiling' : 'Floor', { lx: -50, ly: -6 }); }
        p.dot(5, 5, '', '#8b91b8');
        return svg(p.html(), p.W, p.H, 'Price controls');
      }
      function legend() { return '<div class="legend"><span style="--c:' + FILL.cs + '">Consumer surplus</span><span style="--c:' + FILL.ps + '">Producer surplus</span><span style="--c:' + FILL.dwl + '">Deadweight loss</span>' + (st.kind === 'tax' ? '<span style="--c:' + FILL.rev + '">Tax revenue</span>' : '') + '</div>'; }
      function render() {
        var k = st.kind;
        var rng = k === 'tax' ? [0, 5, 0.1] : [1.5, 8.5, 0.1];
        el.innerHTML = '<div class="modebar">' + [['ceiling', '⬇️ Price ceiling'], ['floor', '⬆️ Price floor'], ['tax', '💸 Per-unit tax']].map(function (m) { return '<button class="mode' + (m[0] === k ? ' on' : '') + '" data-k="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
          '<div class="labgrid"><div><div class="gwrap" id="lg"></div>' + legend() + '</div><div>' +
          '<label class="small">' + (k === 'tax' ? 'Tax per unit' : k === 'ceiling' ? 'Ceiling price' : 'Floor price') + ': <b id="vv"></b></label>' +
          '<input type="range" class="slider" min="' + rng[0] + '" max="' + rng[1] + '" step="' + rng[2] + '" value="' + st.v + '" id="sl">' +
          '<p class="small">Equilibrium without the policy: price $5, quantity 500.</p><div id="lo"></div>' +
          '<p class="small">AP tip: a ceiling only matters BELOW equilibrium, a floor only ABOVE it. Both cut the quantity sold, so both make deadweight loss.</p></div></div>';
        el.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { st.kind = b.dataset.k; st.v = st.kind === 'tax' ? 2 : st.kind === 'ceiling' ? 3 : 7; render(); }; });
        $(el, '#sl').oninput = function () { st.v = +this.value; update(); };
        update();
      }
      function update() {
        var o = calc(), k = st.kind;
        $(el, '#lg').innerHTML = draw(o); $(el, '#vv').textContent = money(st.v);
        $(el, '#lo').innerHTML = readout([['Quantity sold', Math.round(o.q * 100)], ['Consumer surplus', money(o.cs * 100)], ['Producer surplus', money(o.ps * 100)], ['Deadweight loss', money(o.dwl * 100), o.dwl > 0.001 ? 'shr' : 'same']].concat(k === 'tax' ? [['Tax revenue', money(o.rev * 100)]] : [])) +
          '<div class="msg info">' + o.note + ' ' + ui().sayBtn(o.note) + '</div>';
      }
      render();
    } };

  /* =============== 3. Elasticity calculator =============== */
  L.elastic = { name: 'Elasticity calculator', unit: 2, icon: '🧮', blurb: 'Midpoint formula, step by step, plus the total revenue test.',
    render: function (el) {
      var v = { p1: 4, q1: 100, p2: 6, q2: 80 };
      function show() {
        var dq = v.q2 - v.q1, dp = v.p2 - v.p1, mq = (v.q1 + v.q2) / 2, mp = (v.p1 + v.p2) / 2;
        var pq = dq / mq, pp = dp / mp, e = pp ? Math.abs(pq / pp) : Infinity;
        var kind = e > 1.0001 ? 'elastic' : e < 0.9999 ? 'inelastic' : 'unit elastic';
        var tr1 = v.p1 * v.q1, tr2 = v.p2 * v.q2;
        var trw = tr2 > tr1 ? 'rose' : tr2 < tr1 ? 'fell' : 'stayed the same';
        var steps = '<ol class="steps"><li>% change in quantity = (' + v.q2 + ' − ' + v.q1 + ') ÷ ((' + v.q1 + ' + ' + v.q2 + ') ÷ 2) = ' + dq + ' ÷ ' + r2(mq) + ' = <b>' + r2(pq * 100) + '%</b></li>' +
          '<li>% change in price = (' + v.p2 + ' − ' + v.p1 + ') ÷ ((' + v.p1 + ' + ' + v.p2 + ') ÷ 2) = ' + r2(dp) + ' ÷ ' + r2(mp) + ' = <b>' + r2(pp * 100) + '%</b></li>' +
          '<li>Elasticity = |' + r2(pq * 100) + '% ÷ ' + r2(pp * 100) + '%| = <b>' + (isFinite(e) ? r2(e) : '∞') + '</b> → <b>' + kind + '</b></li></ol>';
        var test = 'Total revenue went from ' + money(tr1) + ' to ' + money(tr2) + ' (' + trw + '). ';
        test += kind === 'elastic' ? 'Elastic: price and total revenue move in OPPOSITE directions.' : kind === 'inelastic' ? 'Inelastic: price and total revenue move in the SAME direction.' : 'Unit elastic: total revenue does not change.';
        $(el, '#out').innerHTML = steps + readout([['Elasticity', isFinite(e) ? r2(e) : '∞'], ['Type', kind], ['Total revenue', trw]]) + '<div class="msg info">' + test + ' ' + ui().sayBtn(test) + '</div>';
      }
      el.innerHTML = '<div class="card inner"><div class="calc">' + [['p1', 'Price 1 ($)'], ['q1', 'Quantity 1'], ['p2', 'Price 2 ($)'], ['q2', 'Quantity 2']].map(function (f) {
        return '<label>' + f[1] + '<input type="number" step="any" data-f="' + f[0] + '" value="' + v[f[0]] + '"></label>';
      }).join('') + '</div><div id="out"></div>' +
        '<p class="small">Bigger than 1 = elastic (buyers are sensitive). Less than 1 = inelastic (buyers barely react). Exactly 1 = unit elastic. Necessities, few substitutes, and small budget shares → inelastic.</p></div>';
      el.querySelectorAll('[data-f]').forEach(function (i) { i.oninput = function () { var n = parseFloat(i.value); if (!isNaN(n)) { v[i.dataset.f] = n; show(); } }; });
      show();
    } };

  /* =============== 4. Perfect competition firm =============== */
  L.firm = { name: 'Perfect competition firm', unit: 3, icon: '🏭', blurb: 'Slide the market price. Profit, loss, or shut down?',
    render: function (el) {
      var st = { p: 6 };
      function shell() {
        el.innerHTML = '<div class="labgrid"><div><div class="gwrap" id="lg"></div></div><div>' +
          '<label class="small">Market price: <b id="vv"></b></label><input type="range" class="slider" min="1.5" max="8" step="0.05" value="' + st.p + '" id="sl">' +
          '<div class="actions"><button class="btn" data-p="' + r2(cost.minATC) + '">Break-even price</button><button class="btn" data-p="' + r2(cost.minAVC) + '">Shutdown price</button></div><div id="lo"></div>' +
          '<p class="small">The firm is a price taker: P = MR = D = AR, a flat line. It always produces where MR = MC, as long as P ≥ AVC.</p></div></div>';
        $(el, '#sl').oninput = function () { st.p = +this.value; render(); };
        el.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { st.p = +b.dataset.p + 0.001; $(el, '#sl').value = st.p; render(); }; });
      }
      function render() {
        var P = st.p, run = P >= cost.minAVC - 1e-9, q = run ? cost.qForP(P) : 0;
        var atc = run ? cost.ATC(q) : 0, avc = run ? cost.AVC(q) : 0;
        var Q = run ? Math.round(q * 10) : 0, TR = P * q * 10, TC = run ? atc * q * 10 : cost.FC * 10, prof = TR - TC;
        var pl = Plot({ w: 420, h: 320 });
        pl.axes('Price, cost ($)', 'Output (units ÷ 10)', '');
        if (run && Math.abs(P - atc) > 0.02) pl.area([[0, P], [q, P], [q, atc], [0, atc]], P > atc ? FILL.profit : FILL.loss);
        pl.fn(cost.MC, 1, 9.7, C.mc, 'MC'); pl.fn(cost.ATC, 1.6, 10, C.atc, 'ATC', { labAt: 60 }); pl.fn(cost.AVC, 0.5, 10, C.avc, 'AVC', { labAt: 60, ly: 14 });
        pl.line(0, P, 9.8, P, C.p, ''); pl.text(0.2, P + 0.25, 'P = MR', C.p, 'start', 12);
        if (run) { pl.guide(q, P, 'q*', ''); pl.dot(q, P); }
        var verdict, cls;
        if (!run) { verdict = 'Price is below the lowest AVC (' + money(cost.minAVC) + '). SHUT DOWN: produce 0. The firm loses only its fixed cost (' + money(cost.FC * 10) + ') instead of more.'; cls = 'bad'; }
        else if (prof > 0.5) { verdict = 'P > ATC: economic PROFIT. In the long run, new firms enter, market supply shifts right, and price falls until profit is zero (P = min ATC ≈ ' + money(cost.minATC) + ').'; cls = 'good'; }
        else if (prof < -0.5) { verdict = 'ATC > P > AVC: a LOSS, but keep producing in the short run. Price covers all variable costs and some fixed cost. In the long run, firms exit, supply shifts left, and price rises to min ATC.'; cls = 'bad'; }
        else { verdict = 'P = min ATC: zero economic profit (normal profit). This is long-run equilibrium: no reason to enter or exit.'; cls = 'good'; }
        $(el, '#lg').innerHTML = svg(pl.html(), pl.W, pl.H, 'Firm graph'); $(el, '#vv').textContent = money(P);
        $(el, '#lo').innerHTML = readout([['Output (MR = MC)', Q], ['Total revenue', money(TR)], ['Total cost', money(TC)], [prof >= 0 ? 'Profit' : 'Loss', money(prof), prof < -0.5 ? 'shr' : 'same']]) +
          '<div class="msg ' + (cls === 'good' ? 'good' : 'bad') + '">' + verdict + ' ' + ui().sayBtn(verdict) + '</div>';
      }
      shell(); render();
    } };

  /* =============== 5. Cost table practice =============== */
  L.costs = { name: 'Cost table practice', unit: 3, icon: '📋', blurb: 'Find MC, ATC, AVC, and the profit-maximizing output from a table.',
    render: function (el) {
      function make() {
        var fc = rint(2, 6) * 10, mcs = [], m = rint(12, 18);
        var drops = rint(1, 2);
        for (var i = 0; i < 6; i++) { if (i < drops) { m = m - rint(2, 4); } else { m = m + rint(3, 7); } mcs.push(Math.max(4, m)); }
        var tc = [fc]; mcs.forEach(function (x) { tc.push(tc[tc.length - 1] + x); });
        return { fc: fc, mcs: mcs, tc: tc };
      }
      function table(t, full) {
        var h = '<table class="dt"><tr><th>Output</th><th>Total cost</th>' + (full ? '<th>MC</th><th>AVC</th><th>ATC</th>' : '') + '</tr>';
        t.tc.forEach(function (c, q) { h += '<tr><td>' + q + '</td><td>$' + c + '</td>' + (full ? '<td>' + (q ? '$' + t.mcs[q - 1] : '') + '</td><td>' + (q ? money((c - t.fc) / q) : '') + '</td><td>' + (q ? money(c / q) : '') + '</td>' : '') + '</tr>'; });
        return h + '</table>';
      }
      function ask() {
        var t = make(), kind = rint(0, 4), item;
        if (kind === 0) {
          item = { q: 'What is the fixed cost?', c: ['$' + t.fc, '$' + t.tc[1], '$' + (t.tc[1] - t.fc), '$0'],
            w: ['Fixed cost is the total cost at 0 output: you pay it even when you make nothing.', 'That is total cost at 1 unit, which includes a variable cost.', 'That is the marginal cost of the 1st unit.', 'Total cost at 0 output is not $0, so there is a fixed cost.'] };
        } else if (kind === 1) {
          var q = rint(2, 6), mc = t.mcs[q - 1];
          item = { q: 'What is the marginal cost of unit ' + q + '?', c: ['$' + mc, money(t.tc[q] / q), '$' + t.tc[q], money((t.tc[q] - t.fc) / q)],
            w: ['MC = change in total cost: $' + t.tc[q] + ' − $' + t.tc[q - 1] + ' = $' + mc + '.', 'That is ATC (total cost ÷ output), not marginal cost.', 'That is total cost, not the extra cost of one more unit.', 'That is AVC.'] };
        } else if (kind === 2) {
          var q2 = rint(2, 6), atc = t.tc[q2] / q2, avc = (t.tc[q2] - t.fc) / q2;
          item = { q: 'What is the average total cost (ATC) at an output of ' + q2 + '?', c: [money(atc), money(avc), '$' + t.mcs[q2 - 1], money(t.fc / q2)],
            w: ['ATC = total cost ÷ output = $' + t.tc[q2] + ' ÷ ' + q2 + ' = ' + money(atc) + '.', 'That is AVC: it leaves out the fixed cost.', 'That is the marginal cost of unit ' + q2 + '.', 'That is AFC (fixed cost ÷ output).'] };
        } else {
          var sorted = t.mcs.slice(), pIdx = rint(2, 5), pr = t.mcs[pIdx - 1] + rint(1, 2);
          if (pIdx < 6 && t.mcs[pIdx] <= pr) pr = t.mcs[pIdx] - 1;
          if (pr <= t.mcs[pIdx - 1]) pr = t.mcs[pIdx - 1];
          if (t.mcs.indexOf(pr) >= 0) return ask();
          var best = 0, bp = -1e9; for (var k = 0; k <= 6; k++) { var pf = pr * k - t.tc[k]; if (pf > bp + 1e-9) { bp = pf; best = k; } }
          if (kind === 3) {
            var wrongs = [best - 1, best + 1, 6, 1, 2, 3, 4, 5].filter(function (x, i, a) { return x >= 1 && x <= 6 && x !== best && a.indexOf(x) === i; }).slice(0, 3);
            item = { q: 'This firm is in a perfectly competitive market. The price is <b>$' + pr + '</b>. How many units should it make to maximize profit?', c: [String(best)].concat(wrongs.map(String)),
              w: ['Make every unit whose MC is no more than the price ($' + pr + ' = MR). MC: ' + t.mcs.map(function (x, i) { return 'unit ' + (i + 1) + ' $' + x; }).join(', ') + '. The last unit worth making is unit ' + best + '. Profit = $' + pr + ' × ' + best + ' − $' + t.tc[best] + ' = ' + money(bp) + '.'].concat(wrongs.map(function (x) {
                return x > best ? 'Unit ' + x + ' (or one before it) costs more to make (MC $' + t.mcs[x - 1] + ') than the $' + pr + ' it sells for, so profit falls.' : 'Stopping at ' + x + ' leaves out units whose MC is below the $' + pr + ' price. Those units add profit.';
              })) };
          } else {
            var tr = pr * best, pfv = tr - t.tc[best];
            item = { q: 'The price is <b>$' + pr + '</b> and the firm makes the profit-maximizing output of <b>' + best + '</b> units. What is its profit (or loss)?', c: [money(pfv), money(tr), money(pfv + t.fc), money(-t.fc)],
              w: ['Profit = TR − TC = ($' + pr + ' × ' + best + ') − $' + t.tc[best] + ' = ' + money(tr) + ' − $' + t.tc[best] + ' = ' + money(pfv) + '.', 'That is total revenue. You still need to subtract total cost.', 'That forgot to subtract the fixed cost.', 'That is the loss if it shut down, but it is producing ' + best + ' units.'] };
          }
          if (best === 0) return ask();
        }
        var seen = {}; if (item.c.some(function (x) { if (seen[x]) return true; seen[x] = 1; })) return ask();
        el.innerHTML = '<div class="card inner"><p class="lead">A new table every time. Work it out, then pick.</p>' + table(t, false) + '<div id="mc"></div><div id="after"></div></div>';
        ui().mc($(el, '#mc'), item, function (ok) {
          ui().tally('lab-costs', ok);
          $(el, '#after').innerHTML = '<details class="nsec"><summary>Show the full table (MC, AVC, ATC)</summary><div class="nbody">' + table(t, true) + '</div></details><div class="actions"><button class="btn primary" id="nx">New table →</button></div>';
          $(el, '#nx').onclick = ask;
        });
      }
      ask();
    } };

  /* =============== 6. Monopoly and taxes =============== */
  L.mono = { name: 'Monopoly: taxes and regulation', unit: 4, icon: '👑', blurb: 'Lump-sum tax vs per-unit tax vs a price ceiling at P = MC. What changes?',
    render: function (el) {
      var st = { k: 'none' };
      var Dm = function (q) { return 10 - q; }, MR = function (q) { return 10 - 2 * q; };
      function solve(k) {
        var t = k === 'unit' ? 1.5 : 0, F = 5 + (k === 'lump' ? 3 : 0);
        var MCt = function (q) { return cost.MC(q) + t; }, ATCt = function (q) { return cost.AVC(q) + t + F / q; };
        var q, P;
        if (k === 'ceil') { var a = 0.3, b = -1.4, c = -4; q = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a); P = Dm(q); }
        else { var lo = 1, hi = 5; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (MR(m) > MCt(m)) lo = m; else hi = m; } q = lo; P = Dm(q); }
        var qs = (1.4 + Math.sqrt(1.96 + 4.8)) / 0.6, dwl = 0, n = 40;
        for (var j = 0; j < n; j++) { var x = q + (qs - q) * (j + 0.5) / n; dwl += (Dm(x) - cost.MC(x)) * (qs - q) / n; }
        return { q: q, P: P, atc: ATCt(q), MCt: MCt, ATCt: ATCt, prof: (P - ATCt(q)) * q, dwl: Math.max(0, dwl), cs: (10 - P) * q / 2, t: t };
      }
      function render() {
        var o = solve(st.k), base = solve('none');
        var p = Plot({ w: 420, h: 320 });
        p.axes('Price, cost ($)', 'Quantity', '');
        var box = o.P >= o.atc ? FILL.profit : FILL.loss;
        p.area([[0, o.P], [o.q, o.P], [o.q, o.atc], [0, o.atc]], box);
        if (o.dwl > 0.01) p.fnArea(Dm, cost.MC, o.q, (1.4 + Math.sqrt(6.76)) / 0.6, FILL.dwl);
        p.line(0, 10, 9.6, 0.4, C.d, 'D', { labAt: 1 }); p.line(0, 10, 5, 0, C.mr, 'MR', { lx: 4, ly: -3 });
        if (o.t) { p.fn(cost.MC, 1, 9.7, C.ax, '', { dash: true }); }
        p.fn(o.MCt, 1, 9.7, C.mc, o.t ? 'MC + tax' : 'MC');
        p.fn(o.ATCt, 1.4, 10, C.atc, 'ATC', { labAt: 60 });
        if (st.k === 'ceil') p.line(0, o.P, 9.6, o.P, C.soc, 'Ceiling = P = MC', { lx: -110, ly: -7 });
        p.guide(o.q, o.P, 'Q', 'P');
        var notes = {
          none: 'Unregulated monopoly: make Q where MR = MC, then go UP to demand for the price. Price is above MC, so there is deadweight loss.',
          lump: 'Lump-sum tax (a one-time fixed amount): only fixed cost rises, so ATC shifts up but MC does NOT. MR = MC at the same spot → same price and quantity. Only profit falls.',
          unit: 'Per-unit tax: every unit costs more, so MC and ATC both shift up. MR = MC at a smaller quantity → quantity falls, price rises, deadweight loss grows.',
          ceil: 'Price ceiling at P = MC (the socially optimal price): the monopoly now acts like a price taker up to that price. Quantity rises to the efficient amount and deadweight loss disappears.'
        };
        function cmp(a, b) { return Math.abs(a - b) < 0.02 ? 'same' : a > b ? '↑' : '↓'; }
        el.innerHTML = '<div class="modebar">' + [['none', 'No policy'], ['lump', 'Lump-sum tax'], ['unit', 'Per-unit tax'], ['ceil', 'Ceiling at P = MC']].map(function (m) { return '<button class="mode' + (m[0] === st.k ? ' on' : '') + '" data-k="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
          '<div class="labgrid"><div class="gwrap">' + svg(p.html(), p.W, p.H, 'Monopoly lab') + '</div><div>' +
          readout([['Quantity', Math.round(o.q * 100) + (st.k === 'none' ? '' : ' (' + cmp(o.q, base.q) + ')')], ['Price', money(o.P) + (st.k === 'none' ? '' : ' (' + cmp(o.P, base.P) + ')')], ['Profit', money(o.prof * 100) + (st.k === 'none' ? '' : ' (' + cmp(o.prof, base.prof) + ')')], ['Deadweight loss', o.dwl > 0.01 ? money(o.dwl * 100) : 'none', o.dwl > 0.01 ? 'shr' : 'same']]) +
          '<div class="msg info">' + notes[st.k] + ' ' + ui().sayBtn(notes[st.k]) + '</div>' +
          '<p class="small">Quantities are in hundreds; dollar amounts use the same scale.</p></div></div>';
        el.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { st.k = b.dataset.k; render(); }; });
      }
      render();
    } };

  /* =============== 7. Game theory =============== */
  var GAMES = [
    { a: 'Café A', b: 'Café B', ra: ['Lower prices', 'Keep prices'], cb: ['Lower prices', 'Keep prices'] },
    { a: 'Sneaker Co.', b: 'Kicks Inc.', ra: ['Advertise', 'Don’t advertise'], cb: ['Advertise', 'Don’t advertise'] },
    { a: 'Airline A', b: 'Airline B', ra: ['Add a route', 'Don’t add'], cb: ['Add a route', 'Don’t add'] },
    { a: 'Studio A', b: 'Studio B', ra: ['Release in June', 'Release in July'], cb: ['Release in June', 'Release in July'] },
    { a: 'Phone Co.', b: 'Mobile Inc.', ra: ['Launch a new model', 'Wait'], cb: ['Launch a new model', 'Wait'] }
  ];
  function analyze(m) { // m[r][c] = [rowPay, colPay]
    var res = { rowDom: null, colDom: null, nash: [] };
    if (m[0][0][0] > m[1][0][0] && m[0][1][0] > m[1][1][0]) res.rowDom = 0; else if (m[1][0][0] > m[0][0][0] && m[1][1][0] > m[0][1][0]) res.rowDom = 1;
    if (m[0][0][1] > m[0][1][1] && m[1][0][1] > m[1][1][1]) res.colDom = 0; else if (m[0][1][1] > m[0][0][1] && m[1][1][1] > m[1][0][1]) res.colDom = 1;
    for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) {
      var rb = m[r][c][0] >= m[1 - r][c][0], cb = m[r][c][1] >= m[r][1 - c][1];
      if (rb && cb) res.nash.push([r, c]);
    }
    return res;
  }
  function makeGame() {
    for (var tries = 0; tries < 500; tries++) {
      var m = [[[rint(1, 12), rint(1, 12)], [rint(1, 12), rint(1, 12)]], [[rint(1, 12), rint(1, 12)], [rint(1, 12), rint(1, 12)]]];
      var ties = m[0][0][0] === m[1][0][0] || m[0][1][0] === m[1][1][0] || m[0][0][1] === m[0][1][1] || m[1][0][1] === m[1][1][1];
      if (ties) continue;
      var a = analyze(m);
      if (a.nash.length !== 1) continue;
      var want = Math.random(); // mix: both dominant / one dominant
      if (a.rowDom === null && a.colDom === null) continue;
      if (want < 0.5 && (a.rowDom === null || a.colDom === null)) continue;
      return { m: m, a: a, g: GAMES[rint(0, GAMES.length - 1)] };
    }
    return makeGame();
  }
  function payTable(G, mark) {
    var g = G.g, m = G.m;
    return '<table class="pay"><tr><td></td><td></td><th colspan="2">' + g.b + '</th></tr><tr><td></td><td></td><th>' + g.cb[0] + '</th><th>' + g.cb[1] + '</th></tr>' +
      [0, 1].map(function (r) {
        return '<tr>' + (r === 0 ? '<th rowspan="2" class="vlab">' + g.a + '</th>' : '') + '<th>' + g.ra[r] + '</th>' + [0, 1].map(function (c) {
          var on = mark && mark.some(function (x) { return x[0] === r && x[1] === c; });
          return '<td class="' + (on ? 'nash' : '') + '"><span class="pa">' + m[r][c][0] + '</span>, <span class="pb">' + m[r][c][1] + '</span></td>';
        }).join('') + '</tr>';
      }).join('') + '</table><p class="small"><span class="pa">First number</span> = ' + g.a + '’s payoff. <span class="pb">Second number</span> = ' + g.b + '’s payoff.</p>';
  }
  L.game = { name: 'Game theory: payoff matrices', unit: 4, icon: '🎲', blurb: 'Dominant strategies and Nash equilibrium, a new matrix every time.',
    render: function (el) {
      function play() {
        var G = makeGame(), g = G.g, m = G.m, a = G.a, step = 0;
        function why(player) {
          if (player === 'row') {
            return 'If ' + g.b + ' picks “' + g.cb[0] + '”: ' + g.a + ' gets ' + m[0][0][0] + ' (' + g.ra[0] + ') vs ' + m[1][0][0] + ' (' + g.ra[1] + ') → best is “' + g.ra[m[0][0][0] > m[1][0][0] ? 0 : 1] + '”. ' +
              'If ' + g.b + ' picks “' + g.cb[1] + '”: ' + m[0][1][0] + ' vs ' + m[1][1][0] + ' → best is “' + g.ra[m[0][1][0] > m[1][1][0] ? 0 : 1] + '”. ' +
              (a.rowDom === null ? 'The best choice changes, so there is NO dominant strategy.' : 'Same best choice both times, so “' + g.ra[a.rowDom] + '” is dominant.');
          }
          return 'If ' + g.a + ' picks “' + g.ra[0] + '”: ' + g.b + ' gets ' + m[0][0][1] + ' (' + g.cb[0] + ') vs ' + m[0][1][1] + ' (' + g.cb[1] + ') → best is “' + g.cb[m[0][0][1] > m[0][1][1] ? 0 : 1] + '”. ' +
            'If ' + g.a + ' picks “' + g.ra[1] + '”: ' + m[1][0][1] + ' vs ' + m[1][1][1] + ' → best is “' + g.cb[m[1][0][1] > m[1][1][1] ? 0 : 1] + '”. ' +
            (a.colDom === null ? 'The best choice changes, so there is NO dominant strategy.' : 'Same best choice both times, so “' + g.cb[a.colDom] + '” is dominant.');
        }
        var items = [
          { q: 'Does <b>' + g.a + '</b> have a dominant strategy?', c: [a.rowDom === null ? 'No dominant strategy' : 'Yes: ' + g.ra[a.rowDom]].concat(a.rowDom === null ? ['Yes: ' + g.ra[0], 'Yes: ' + g.ra[1]] : ['Yes: ' + g.ra[1 - a.rowDom], 'No dominant strategy']),
            w: [why('row')].concat([0, 0].map(function () { return 'Check both columns. ' + why('row'); })) },
          { q: 'Does <b>' + g.b + '</b> have a dominant strategy?', c: [a.colDom === null ? 'No dominant strategy' : 'Yes: ' + g.cb[a.colDom]].concat(a.colDom === null ? ['Yes: ' + g.cb[0], 'Yes: ' + g.cb[1]] : ['Yes: ' + g.cb[1 - a.colDom], 'No dominant strategy']),
            w: [why('col')].concat([0, 0].map(function () { return 'Check both rows. ' + why('col'); })) }
        ];
        var n = a.nash[0], cells = [[0, 0], [0, 1], [1, 0], [1, 1]];
        var cellName = function (x) { return g.a + ': ' + g.ra[x[0]] + ' / ' + g.b + ': ' + g.cb[x[1]]; };
        var others = cells.filter(function (x) { return !(x[0] === n[0] && x[1] === n[1]); });
        items.push({ q: 'What is the Nash equilibrium?', c: [cellName(n)].concat(others.map(cellName)),
          w: ['At (' + m[n[0]][n[1]].join(', ') + ') neither firm can do better by changing ONLY its own choice: ' + g.a + ' would get ' + m[1 - n[0]][n[1]][0] + ' instead of ' + m[n[0]][n[1]][0] + ', and ' + g.b + ' would get ' + m[n[0]][1 - n[1]][1] + ' instead of ' + m[n[0]][n[1]][1] + '.'].concat(others.map(function (x) {
            var rowSwitch = m[1 - x[0]][x[1]][0] > m[x[0]][x[1]][0];
            return rowSwitch ? 'Here ' + g.a + ' would switch to “' + g.ra[1 - x[0]] + '” and get ' + m[1 - x[0]][x[1]][0] + ' instead of ' + m[x[0]][x[1]][0] + '. Someone wants to switch, so it is not a Nash equilibrium.'
              : g.b + ' would switch to “' + g.cb[1 - x[1]] + '” and get ' + m[x[0]][1 - x[1]][1] + ' instead of ' + m[x[0]][x[1]][1] + '. Someone wants to switch, so it is not a Nash equilibrium.';
          })) });
        function next() {
          if (step >= items.length) {
            el.innerHTML = '<div class="card inner"><h3>Nash equilibrium</h3>' + payTable(G, a.nash) + '<p>Tip: in each cell, check “would either player switch?” If nobody would, it is a Nash equilibrium.</p><div class="actions"><button class="btn primary" id="nx">New matrix →</button></div></div>';
            $(el, '#nx').onclick = play; return;
          }
          el.innerHTML = '<div class="card inner"><div class="small">Question ' + (step + 1) + ' of 3</div>' + payTable(G) + '<div id="mc"></div><div id="after"></div></div>';
          ui().mc($(el, '#mc'), items[step], function (ok) {
            ui().tally('lab-game', ok);
            $(el, '#after').innerHTML = '<div class="actions"><button class="btn primary" id="nx">Next →</button></div>'; $(el, '#nx').onclick = function () { step++; next(); };
          });
        }
        next();
      }
      play();
    } };

  /* =============== 8. Comparative advantage =============== */
  var CA = [['Avalon', 'Bryton'], ['Kip Island', 'Lorne'], ['Westland', 'Eastvale']], GOODS = [['shirts', 'shirt'], ['cheese', 'pound of cheese'], ['bikes', 'bike'], ['apples', 'bushel of apples'], ['phones', 'phone'], ['rice', 'ton of rice']];
  L.trade = { name: 'Comparative advantage', unit: 1, icon: '🤝', blurb: 'Opportunity costs, who should specialize, and terms of trade that help both.',
    render: function (el) {
      function make() {
        for (;;) {
          var nm = CA[rint(0, CA.length - 1)], gi = MI.ui.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 2), g1 = GOODS[gi[0]], g2 = GOODS[gi[1]];
          var a1 = rint(2, 12) * 2, a2 = rint(2, 12) * 2, b1 = rint(2, 12) * 2, b2 = rint(2, 12) * 2;
          if (a1 * b2 === a2 * b1) continue;
          var ocA = a2 / a1, ocB = b2 / b1;
          if (Math.abs(ocA - ocB) < 0.3) continue;
          return { nm: nm, g1: g1, g2: g2, a: [a1, a2], b: [b1, b2], ocA: ocA, ocB: ocB };
        }
      }
      function frac(n, d) { var g = function (x, y) { return y ? g(y, x % y) : x; }, k = g(n, d); n /= k; d /= k; return d === 1 ? String(n) : (n / d % 1 === 0 ? String(n / d) : n + '/' + d + ' (' + r2(n / d) + ')'); }
      function ask() {
        var t = make(), nm = t.nm, g1 = t.g1, g2 = t.g2, kind = rint(0, 3), item;
        var tbl = '<table class="dt"><tr><th>In one day, one worker can make…</th><th>' + g1[0] + '</th><th>' + g2[0] + '</th></tr><tr><td>' + nm[0] + '</td><td>' + t.a[0] + '</td><td>' + t.a[1] + '</td></tr><tr><td>' + nm[1] + '</td><td>' + t.b[0] + '</td><td>' + t.b[1] + '</td></tr></table>';
        var ocs = '<br>Opportunity cost of 1 ' + g1[1] + ': ' + nm[0] + ' gives up ' + t.a[1] + '/' + t.a[0] + ' = ' + frac(t.a[1], t.a[0]) + ' ' + g2[0] + '; ' + nm[1] + ' gives up ' + t.b[1] + '/' + t.b[0] + ' = ' + frac(t.b[1], t.b[0]) + ' ' + g2[0] + '.';
        var low1 = t.ocA < t.ocB ? 0 : 1;
        if (kind === 0) {
          var w = t.a[0] > t.b[0] ? 0 : t.a[0] < t.b[0] ? 1 : -1; if (w < 0) return ask();
          item = { q: 'Who has the <b>absolute advantage</b> in ' + g1[0] + '?', c: [nm[w], nm[1 - w], 'Both are the same', 'You need opportunity costs to tell'],
            w: ['Absolute advantage = can make MORE with the same resources. ' + nm[w] + ' makes ' + Math.max(t.a[0], t.b[0]) + ', ' + nm[1 - w] + ' makes ' + Math.min(t.a[0], t.b[0]) + '.', nm[1 - w] + ' makes fewer ' + g1[0] + ' per worker.', 'The numbers are different, so one country makes more.', 'Opportunity costs decide COMPARATIVE advantage. Absolute advantage only compares amounts.'] };
        } else if (kind === 1) {
          item = { q: 'What is ' + nm[0] + '’s opportunity cost of making 1 ' + g1[1] + '?', c: [frac(t.a[1], t.a[0]) + ' ' + g2[0], frac(t.a[0], t.a[1]) + ' ' + g2[0], frac(t.b[1], t.b[0]) + ' ' + g2[0], t.a[1] + ' ' + g2[0]],
            w: ['To make 1 ' + g1[1] + ', ' + nm[0] + ' gives up ' + t.a[1] + ' ÷ ' + t.a[0] + ' ' + g2[0] + ' (output problem: “other over”).', 'That is flipped: it is the cost of 1 unit of ' + g2[0] + ' in ' + g1[0] + '.', 'That is ' + nm[1] + '’s opportunity cost, not ' + nm[0] + '’s.', 'That is everything ' + nm[0] + ' could make of ' + g2[0] + ', not the cost of ONE ' + g1[1] + '.'] };
          var seen = {}; if (item.c.some(function (x) { if (seen[x]) return true; seen[x] = 1; })) return ask();
        } else if (kind === 2) {
          item = { q: 'Who has the <b>comparative advantage</b> in ' + g1[0] + '?', c: [nm[low1], nm[1 - low1], 'Neither country', 'Both countries'],
            w: ['Comparative advantage = the LOWER opportunity cost.' + ocs + ' ' + nm[low1] + '’s is lower.', nm[1 - low1] + ' gives up more ' + g2[0] + ' for each ' + g1[1] + '.' + ocs, 'Whenever opportunity costs differ, someone has a comparative advantage.', 'Only one country can have the lower opportunity cost in a good.'] };
        } else {
          var lo = Math.min(t.ocA, t.ocB), hi = Math.max(t.ocA, t.ocB), good = r2((lo + hi) / 2);
          var bad1 = r2(lo * 0.5), bad2 = r2(hi * 1.5 + 0.5);
          if (good === lo || good === hi) return ask();
          item = { q: 'They specialize and trade. Which price for 1 ' + g1[1] + ' (paid in ' + g2[0] + ') helps BOTH countries?', c: [good + ' ' + g2[0], bad1 + ' ' + g2[0], bad2 + ' ' + g2[0], 'Any price helps both'],
            w: ['The terms of trade must be BETWEEN the two opportunity costs (' + r2(lo) + ' and ' + r2(hi) + ' ' + g2[0] + '). ' + good + ' is in between.' + ocs, bad1 + ' is below both opportunity costs, so the seller of ' + g1[0] + ' would lose.', bad2 + ' is above both opportunity costs, so the buyer would rather make ' + g1[0] + ' itself.', 'Trade only helps both if the price is between their opportunity costs.'] };
        }
        el.innerHTML = '<div class="card inner"><p class="lead">A new table every time (an “output” table: bigger numbers = more made).</p>' + tbl + '<div id="mc"></div><div id="after"></div></div>';
        ui().mc($(el, '#mc'), item, function (ok) {
          ui().tally('lab-trade', ok);
          $(el, '#after').innerHTML = '<div class="actions"><button class="btn primary" id="nx">New table →</button></div>'; $(el, '#nx').onclick = ask;
        });
      }
      ask();
    } };

  /* =============== 9. Hiring workers =============== */
  var JOBS = [['bakery', 'loaves', 'loaf'], ['car wash', 'cars washed', 'car wash'], ['t-shirt shop', 'shirts printed', 'shirt'], ['farm', 'baskets of berries', 'basket'], ['pizza place', 'pizzas', 'pizza']];
  L.hire = { name: 'How many workers to hire?', unit: 5, icon: '👷', blurb: 'MP, MRP, and the MRP = MRC rule, with a new table every time.',
    render: function (el) {
      function ask() {
        var job = JOBS[rint(0, JOBS.length - 1)], price = rint(2, 6), mp = [], m = rint(16, 24);
        for (var i = 0; i < 6; i++) { mp.push(m); m -= rint(2, 4); if (m < 1) m = 1; }
        var tp = [0]; mp.forEach(function (x) { tp.push(tp[tp.length - 1] + x); });
        var mrp = mp.map(function (x) { return x * price; });
        var k = rint(2, 5), w = mrp[k - 1] - rint(1, Math.max(1, Math.min(8, mrp[k - 1] - mrp[k] - 1)));
        if (w <= mrp[k] || w > mrp[k - 1]) return ask();
        var tbl = '<table class="dt"><tr><th>Workers</th><th>Total ' + job[1] + '</th></tr>' + tp.map(function (x, i) { return '<tr><td>' + i + '</td><td>' + x + '</td></tr>'; }).join('') + '</table>';
        var full = '<table class="dt"><tr><th>Worker</th><th>MP</th><th>MRP = MP × $' + price + '</th><th>Hire? (MRP ≥ $' + w + ')</th></tr>' + mp.map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>' + x + '</td><td>$' + mrp[i] + '</td><td>' + (mrp[i] >= w ? '✅' : '❌') + '</td></tr>'; }).join('') + '</table>';
        var wr = [k - 1, k + 1, 6, 1, 2, 3, 4, 5].filter(function (x, i, a) { return x >= 1 && x <= 6 && x !== k && a.indexOf(x) === i; }).slice(0, 3);
        var item = { q: 'A ' + job[0] + ' sells each ' + job[2] + ' for <b>$' + price + '</b> in a perfectly competitive market and hires workers at a wage of <b>$' + w + '</b> per day (a wage taker). How many workers should it hire to maximize profit?', c: [String(k)].concat(wr.map(String)),
          w: ['Hire while MRP ≥ MRC (the wage). Worker ' + k + ' adds $' + mrp[k - 1] + ' (≥ $' + w + '). Worker ' + (k + 1) + ' adds only $' + mrp[k] + ' (< $' + w + ').'].concat(wr.map(function (x) {
            return x > k ? 'Worker ' + (k + 1) + ' adds only $' + mrp[k] + ' in revenue but costs $' + w + '. Hiring past ' + k + ' loses money.' : 'Stopping at ' + x + ' skips workers who add more revenue (MRP) than the $' + w + ' they cost.';
          })) };
        el.innerHTML = '<div class="card inner"><p class="lead">MP = extra output from one more worker. MRP = MP × price (in a competitive product market).</p>' + tbl + '<div id="mc"></div><div id="after"></div></div>';
        ui().mc($(el, '#mc'), item, function (ok) {
          ui().tally('lab-hire', ok);
          $(el, '#after').innerHTML = '<details class="nsec" open><summary>The worked table</summary><div class="nbody">' + full + '</div></details><div class="actions"><button class="btn primary" id="nx">New table →</button></div>';
          $(el, '#nx').onclick = ask;
        });
      }
      ask();
    } };

  /* =============== 10. Fix the externality =============== */
  L.ext = { name: 'Fix the externality', unit: 6, icon: '🏭', blurb: 'Pick the per-unit tax that removes the deadweight loss from pollution.',
    render: function (el) {
      var st = { t: 0 }, MEC = 2.5, D = MI.mkt.D;
      var MSC = function (q) { return 1 + MEC + 0.8 * q; }, qo = (9 - MEC) / 1.8;
      function shell() {
        el.innerHTML = '<div class="labgrid"><div class="gwrap" id="lg"></div><div>' +
          '<p>A factory’s pollution hurts people nearby. Each unit causes ' + money(MEC) + ' of harm that the factory doesn’t pay for (the marginal external cost).</p>' +
          '<label class="small">Per-unit tax: <b id="vv"></b></label><input type="range" class="slider" min="0" max="4.5" step="0.1" value="' + st.t + '" id="sl"><div id="lo"></div>' +
          '<p class="small">For a POSITIVE externality (like vaccines), flip it: a per-unit SUBSIDY equal to the marginal external benefit.</p></div></div>';
        $(el, '#sl').oninput = function () { st.t = +this.value; render(); };
      }
      function render() {
        var t = st.t, q = (9 - t) / 1.8, dwl = Math.abs(MEC - t) * Math.abs(q - qo) / 2;
        var p = Plot({ w: 420, h: 320 });
        p.axes('Price, cost ($)', 'Quantity (hundreds)', '');
        if (dwl > 0.005) { if (q > qo) p.fnArea(MSC, D, qo, q, FILL.dwl); else p.fnArea(D, MSC, q, qo, FILL.dwl); }
        p.line(0.5, D(0.5), 9.5, D(9.5), C.d, 'D = MSB', { labAt: 1 });
        p.line(0, 1, 10, 9, C.s, 'MPC'); p.fn(MSC, 0, 8, C.soc, 'MSC');
        if (t > 0) p.fn(function (x) { return 1 + t + 0.8 * x; }, 0, 9, C.p, 'MPC + tax', { dash: true, labAt: 50, lx: -60, ly: 16 });
        p.guide(q, D(q), 'Market Q', ''); p.vguide(qo, D(qo), 'Best Q', '#3ecf8e');
        var note = t < MEC - 0.05 ? 'The tax is too small: the market still makes too much, and there is deadweight loss.' : t > MEC + 0.05 ? 'The tax is too big: now the market makes too LITTLE, which also causes deadweight loss.' : 'Perfect! A per-unit tax equal to the marginal external cost (' + money(MEC) + ') moves the market to the socially optimal quantity, where MSB = MSC. Deadweight loss is gone.';
        $(el, '#lg').innerHTML = svg(p.html(), p.W, p.H, 'Externality lab'); $(el, '#vv').textContent = money(t);
        $(el, '#lo').innerHTML = readout([['Market quantity', Math.round(q * 100)], ['Socially optimal', Math.round(qo * 100)], ['Deadweight loss', dwl > 0.005 ? money(dwl * 100) : 'none', dwl > 0.005 ? 'shr' : 'same']]) +
          '<div class="msg ' + (dwl > 0.005 ? 'bad' : 'good') + '">' + note + ' ' + ui().sayBtn(note) + '</div>';
      }
      shell(); render();
    } };

  /* =============== Divide the Pie (6.5 inequality): split a town's income into five slices, see the Lorenz curve and Gini =============== */
  L.pie = { name: 'Divide the Pie', unit: 6, icon: '🥧', blurb: 'Split a town’s income among five groups. Watch the Lorenz curve and the Gini coefficient, then try taxes and transfers.',
    render: function (el) {
      var COLS = ['#5ee0e0', '#7aa7ff', '#b98cff', '#ff8fc7', '#f5c537'];
      var NAMES = ['Poorest 20%', 'Second 20%', 'Middle 20%', 'Fourth 20%', 'Richest 20%'];
      var PRE = { equal: [20, 20, 20, 20, 20], town: [4, 9, 15, 23, 49], very: [1, 3, 6, 15, 75], fair: [10, 15, 19, 24, 32] };
      var st = { sh: PRE.town.slice(), goal: null, tries: 0 };
      function tot() { return st.sh.reduce(function (a, b) { return a + b; }, 0); }
      function sorted() { return st.sh.slice().sort(function (a, b) { return a - b; }); }
      function gini(sh) { var t = sh.reduce(function (a, b) { return a + b; }, 0), c = 0, prev = 0, area = 0; sh.forEach(function (x) { c += x / t; area += 0.2 * (c + prev); prev = c; }); return Math.max(0, 1 - area); }
      function g2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
      function pieSvg(sh) {
        var t = sh.reduce(function (a, b) { return a + b; }, 0) || 1, a0 = -Math.PI / 2, out = '', cx = 110, cy = 110, r = 96;
        sh.forEach(function (x, i) {
          if (x <= 0) return; var a1 = a0 + 2 * Math.PI * x / t;
          if (x >= t - 0.001) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + COLS[i] + '"/>';
          else out += '<path d="M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a0)).toFixed(1) + ' ' + (cy + r * Math.sin(a0)).toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + (cx + r * Math.cos(a1)).toFixed(1) + ' ' + (cy + r * Math.sin(a1)).toFixed(1) + ' Z" fill="' + COLS[i] + '" stroke="#14162e" stroke-width="2"/>';
          var am = (a0 + a1) / 2; if (x / t > 0.05) out += '<text x="' + (cx + r * 0.62 * Math.cos(am)).toFixed(1) + '" y="' + (cy + r * 0.62 * Math.sin(am) + 5).toFixed(1) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#14102b">' + Math.round(100 * x / t) + '%</text>';
          a0 = a1;
        });
        return '<svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label="Income pie in five slices" style="max-width:100%">' + out + '</svg>';
      }
      function lorenzSvg(sh) {
        var t = sh.reduce(function (a, b) { return a + b; }, 0), pts = [[0, 0]], c = 0;
        sh.forEach(function (x, i) { c += x / t; pts.push([2 * (i + 1), 10 * c]); });
        var Lf = function (x) { var k = Math.min(4, Math.floor(x / 2)), f = (x - 2 * k) / 2; return pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f; };
        var p = Plot({ w: 420, h: 340 });
        p.axes('% of income', '% of households');
        p.fnArea(function (x) { return x; }, Lf, 0, 10, 'rgba(245,197,55,.28)', '', 0, 0);
        p.line(0, 0, 10, 10, C.ax, 'Perfect equality', { lx: -110, ly: -8 });
        p.path(pts, C.d, '', { w: 3.2 });
        pts.forEach(function (q, i) { if (i) p.dot(q[0], q[1], '', COLS[i - 1]); });
        return svg(p.html(), p.W, p.H, 'Lorenz curve for your town');
      }
      el.innerHTML = '<p class="lead">This town’s households are lined up from poorest to richest and split into five equal groups of 20%. Decide what <b>share of all the income</b> each group gets. The slices must add to 100%.</p>' +
        '<div class="actions" style="flex-wrap:wrap"><button class="chipbtn" data-p="equal">⚖️ Perfect equality</button><button class="chipbtn" data-p="town">🏘️ A typical town</button><button class="chipbtn" data-p="fair">🤝 More equal</button><button class="chipbtn" data-p="very">🏰 Very unequal</button></div>' +
        '<div class="labgrid"><div><div style="text-align:center" id="pie"></div><div id="sls"></div><div id="tot" class="small"></div></div><div><div class="gwrap" id="lz"></div><div id="ro"></div></div></div>' +
        '<h3 style="margin-top:14px">💸 Try a policy</h3><div class="actions" style="flex-wrap:wrap"><button class="chipbtn" data-g="prog">🏛️ Progressive tax + transfers</button><button class="chipbtn" data-g="reg">🧾 Regressive tax</button><button class="chipbtn" data-g="wage">💵 Raise wages for the lowest-paid jobs</button></div><div id="pol"></div>' +
        '<h3 style="margin-top:14px">🎯 Challenge</h3><div id="ch"></div>';
      function sliders() {
        $(el, '#sls').innerHTML = st.sh.map(function (x, i) { return '<label class="small" style="display:block;margin-top:6px"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + COLS[i] + ';margin-right:6px"></span>' + NAMES[i] + ': <b id="v' + i + '">' + x + '%</b></label><input type="range" class="slider" min="0" max="90" step="1" value="' + x + '" data-i="' + i + '" aria-label="' + NAMES[i] + ' share">'; }).join('');
        el.querySelectorAll('#sls input').forEach(function (r) { r.oninput = function () { st.sh[+r.dataset.i] = +r.value; $(el, '#v' + r.dataset.i).textContent = r.value + '%'; draw(); }; });
      }
      function draw() {
        var t = tot();
        $(el, '#pie').innerHTML = pieSvg(st.sh);
        if (t !== 100) {
          $(el, '#tot').innerHTML = '<div class="msg bad">Your slices add to <b>' + t + '%</b>. Make them add to exactly 100%. <button class="chipbtn" id="fixit">Fix it for me</button></div>';
          $(el, '#fixit').onclick = function () { var s = st.sh.map(function (x) { return x * 100 / (t || 1); }), r = s.map(Math.floor), left = 100 - r.reduce(function (a, b) { return a + b; }, 0); s.map(function (x, i) { return [x - r[i], i]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, left).forEach(function (z) { r[z[1]]++; }); if (!t) r = [20, 20, 20, 20, 20]; st.sh = r; sliders(); draw(); };
          $(el, '#lz').innerHTML = ''; $(el, '#ro').innerHTML = ''; return;
        }
        var so = sorted(), g = gini(so), out = [], c = 0, msg;
        $(el, '#tot').innerHTML = '<div class="small">✅ The slices add to 100%.' + (so.join() !== st.sh.join() ? ' A Lorenz curve always lines groups up from the smallest share to the largest, so the graph sorts your slices first.' : '') + '</div>';
        $(el, '#lz').innerHTML = lorenzSvg(so);
        so.forEach(function (x, i) { c += x; out.push(['Bottom ' + (20 * (i + 1)) + '% have', c + '% of income']); });
        msg = g < 0.005 ? 'Every group gets the same share: the Lorenz curve sits on the line of equality, and the Gini is 0.' : g < 0.3 ? 'Fairly equal: the Lorenz curve stays close to the diagonal.' : g < 0.45 ? 'In between: real countries with a Gini near 0.3 to 0.45 look like this.' : 'Very unequal: the curve bows far from the diagonal, so the shaded gap (and the Gini) is large.';
        $(el, '#ro').innerHTML = readout([['Gini coefficient', g2(g)], ['Poorest 20% get', so[0] + '%'], ['Richest 20% get', so[4] + '%']]) + '<div class="small">Gini = shaded area ÷ the whole triangle under the diagonal. 0 = perfect equality; closer to 1 = more unequal.</div><div class="msg">' + msg + ' ' + ui().sayBtn(msg) + '</div>';
      }
      el.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { st.sh = PRE[b.dataset.p].slice(); sliders(); draw(); $(el, '#pol').innerHTML = ''; }; });
      el.querySelectorAll('[data-g]').forEach(function (b) {
        b.onclick = function () {
          if (tot() !== 100) { $(el, '#pol').innerHTML = '<div class="msg bad">First make the slices add to 100%.</div>'; return; }
          var before = sorted(), g0 = gini(before), a = before.slice(), k = b.dataset.g, txt;
          if (k === 'prog') { var take = Math.min(8, a[4] - a[3]), take2 = Math.min(3, a[3] - a[2]); a[4] -= take; a[3] -= take2; a[0] += Math.ceil((take + take2) / 2); a[1] += Math.floor((take + take2) / 2);
            txt = 'A progressive tax takes a bigger percentage from higher incomes, and transfers (like food aid or tax credits) go to lower incomes. The richest group gave up ' + take + ' points, so the curve moves TOWARD the diagonal and the Gini falls.'; }
          else if (k === 'reg') { var t2 = Math.min(2, a[0]), t3 = Math.min(2, a[1]); a[0] -= t2; a[1] -= t3; a[4] += t2 + t3;
            txt = 'A regressive tax (like a sales tax on basics) takes a bigger percentage of income from poorer households. After-tax income shifts toward the top, so the curve bows AWAY from the diagonal and the Gini rises.'; }
          else { var t4 = Math.min(3, a[4]); a[4] -= t4; a[0] += 2; a[1] += t4 - 2;
            txt = 'Higher pay for the lowest-paid jobs raises the bottom groups’ share of income. The curve moves toward the diagonal and the Gini falls.'; }
          if (a.join() === before.join()) { $(el, '#pol').innerHTML = '<div class="msg">Every group already has the same share, so this policy has nothing to move. Pick another town first.</div>'; return; }
          st.sh = a; sliders(); draw();
          var g1 = gini(a); txt += ' Gini: ' + g2(g0) + ' → ' + g2(g1) + '.';
          $(el, '#pol').innerHTML = '<div class="msg ' + (g1 < g0 ? 'good' : 'bad') + '">' + txt + ' ' + ui().sayBtn(txt) + '</div>';
        };
      });
      function challenge() {
        var goals = [[0.15, 0.22, 'a fairly equal town'], [0.30, 0.36, 'a town in the middle'], [0.50, 0.58, 'a very unequal town']];
        st.goal = goals[Math.floor(Math.random() * goals.length)];
        $(el, '#ch').innerHTML = '<p>Set the five slices so the Gini is between <b>' + g2(st.goal[0]) + '</b> and <b>' + g2(st.goal[1]) + '</b> (' + st.goal[2] + ').</p><div class="actions"><button class="btn primary" id="chk">Check my town</button><button class="btn ghost" id="nw">New goal</button></div><div id="chf"></div>';
        $(el, '#nw').onclick = challenge;
        $(el, '#chk').onclick = function () {
          if (tot() !== 100) { $(el, '#chf').innerHTML = '<div class="msg bad">First make the slices add to 100%.</div>'; return; }
          var g = gini(sorted()), ok = g >= st.goal[0] - 0.005 && g <= st.goal[1] + 0.005;
          var m = ok ? '✅ Right! Your Gini is ' + g2(g) + '.' : '❌ Your Gini is ' + g2(g) + '. ' + (g < st.goal[0] ? 'That is too equal: give the richest group more and the poorest less.' : 'That is too unequal: move some income from the richest group to the poorer groups.');
          $(el, '#chf').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + m + ' ' + ui().sayBtn(m) + '</div>';
        };
      }
      sliders(); draw(); challenge();
    } };

  MI.labOrder = ['trade', 'shift', 'controls', 'elastic', 'costs', 'firm', 'mono', 'game', 'hire', 'ext', 'pie'];
})();
