/* asl.cool/carcare: Car buying simulator (2026-12-09). Unit 8 "Buying a Used Car".
   A teen with a random budget ($ saved + a monthly plan) compares 3 drawn listings (one smart buy, one trap that looks
   too good, one stretch that is over budget or too pricey each month). Steps: build the budget with the hidden costs
   (drag the cost chips), set a max price, look up book values, run history reports, check monthly costs (insurance,
   gas from MPG, maintenance), pre-purchase inspection, negotiate with the seller (offer / counter-offer, lowballs
   insult), read the bill of sale (as-is, wrong price, add-on fees), work out the out-the-door cost, then a summary
   that compares the deal with the smartest choice. Skipping the inspection shows the repair bill later.
   Car pictures come from CC.usedcarArt (sim-usedcar.js); the seller face is drawn here in artSeller(). */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'carbuy', unit: 'usedcar', icon: '💵', title: 'Car buying simulator', sub: 'Budget, book value, history, inspection, bargaining, out-the-door math.' });

(function () {
  var NS = 'http:' + '/' + '/www.w3.org/2000/svg';
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function r50(x) { return Math.round(x / 50) * 50; }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function cents(n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---- numbers used in this sim ---- */
  var FEES = 316, TITLEFEE = 165, REGFEE = 151, INS_FIRST = 200, MAINT_FIRST = 150, PPI = 120, MAINT_MO = 80; /* maintenance set-aside: about $80 a month */
  var KINDS = {
    sedan: { n: 'compact sedan', mpg: 32, ins: 185, type: 'sedan' },
    hatch: { n: 'hatchback', mpg: 34, ins: 180, type: 'hatch' },
    mid: { n: 'midsize sedan', mpg: 29, ins: 195, type: 'sedan' },
    suv: { n: 'small SUV', mpg: 27, ins: 205, type: 'suv' },
    pickup: { n: 'pickup truck', mpg: 19, ins: 245, type: 'pickup' },
    coupe: { n: 'sport coupe', mpg: 23, ins: 320, type: 'coupe', premium: true }
  };
  var COLORS = ['#c8ccd2', '#2f5d9e', '#9e2a2b', '#eeeeea', '#33363d', '#4f6b4a', '#7a7f88', '#b8925a'];
  var PEOPLE = ['Dana', 'Chris', 'Pat', 'Robin', 'Lee', 'Toni', 'Marcus', 'Gail'];

  /* ---- art: the seller (simple flat bust). Swap for a photo later. ---- */
  function artSeller(svg, look) {
    mk('circle', { cx: 60, cy: 60, r: 58, fill: '#dfe7f2' }, svg);
    mk('path', { d: 'M 14,120 Q 18,82 60,80 Q 102,82 106,120 Z', fill: look.shirt }, svg);
    mk('rect', { x: 52, y: 66, width: 16, height: 18, fill: look.skin }, svg);
    mk('circle', { cx: 60, cy: 50, r: 24, fill: look.skin }, svg);
    mk('path', { d: look.long ? 'M 34,54 Q 32,22 60,22 Q 88,22 86,54 L 90,84 L 80,84 L 80,46 Q 60,40 40,46 L 40,84 L 30,84 Z' : 'M 35,48 Q 36,22 60,23 Q 84,22 85,48 Q 74,36 60,36 Q 46,36 35,48 Z', fill: look.hair }, svg);
    mk('circle', { cx: 51, cy: 52, r: 2.6, fill: '#222' }, svg); mk('circle', { cx: 69, cy: 52, r: 2.6, fill: '#222' }, svg);
    look.mouth = mk('path', { d: 'M 52,62 Q 60,68 68,62', fill: 'none', stroke: '#6a2c22', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, svg);
  }
  function mood(look, m) { if (look.mouth) look.mouth.setAttribute('d', m === 'mad' ? 'M 52,66 Q 60,60 68,66' : m === 'flat' ? 'M 52,64 L 68,64' : 'M 52,62 Q 60,68 68,62'); }
  function carPic(car) {
    var A = CC.usedcarArt;
    if (!A) return '<div style="font-size:60px;text-align:center">🚗</div>';
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 1000 420'); s.setAttribute('aria-hidden', 'true');
    A.defs(s); A.carSide(s, { type: car.art, color: car.color, rustSpots: [] }, { x: 0, y: 10, s: 1 });
    return s.outerHTML;
  }

  function css() {
    if (document.getElementById('carbuy-css')) return;
    var s = document.createElement('style'); s.id = 'carbuy-css';
    s.textContent =
      '.carbuy-steps{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}.carbuy-steps span{font-size:12px;font-weight:800;padding:3px 8px;border-radius:999px;background:var(--card2);border:1px solid var(--line);color:var(--mute)}' +
      '.carbuy-steps span.on{background:var(--purple);color:#14102b;border-color:var(--purple)}.carbuy-steps span.done{color:var(--goodink);border-color:var(--good)}' +
      '.carbuy-wallet{display:flex;flex-wrap:wrap;gap:8px 16px;background:#14302a;border:2px solid #2c7a5c;border-radius:12px;padding:8px 12px;margin-bottom:10px;font-size:15px}.carbuy-wallet b{color:#9ff0c8}' +
      '.carbuy-main{background:var(--card2);border:1px solid var(--line);border-radius:14px;padding:12px}' +
      '.carbuy-tray,.carbuy-box{display:flex;flex-wrap:wrap;gap:8px;min-height:70px;border-radius:12px;padding:10px}' +
      '.carbuy-tray{background:var(--card)}.carbuy-box{border:3px dashed var(--yellow);background:rgba(245,197,55,.08);margin-top:10px;align-content:flex-start}.carbuy-box.hot{background:rgba(245,197,55,.25)}' +
      '.carbuy-chip{touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;border:2px solid #6c74b8;background:#2a2f6b;color:#fff;border-radius:999px;padding:9px 14px;font-weight:800;font-size:15px;position:relative;z-index:1}' +
      '.carbuy-chip.drag{cursor:grabbing;z-index:20;box-shadow:0 10px 22px rgba(0,0,0,.45)}.carbuy-chip.in{background:#1f5c44;border-color:#3ecf8e}.carbuy-chip.no{animation:carbuyno .4s}' +
      '@keyframes carbuyno{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}' +
      '.carbuy-bar{position:relative;height:40px;border-radius:10px;background:var(--card);overflow:visible;display:flex;margin:14px 0 26px}.carbuy-bar i{display:block;height:100%}' +
      '.carbuy-bar .line{position:absolute;top:-8px;bottom:-8px;width:4px;background:#fff;border-radius:2px}.carbuy-bar .line:after{content:attr(data-l);position:absolute;top:100%;left:-40px;width:84px;text-align:center;font-size:12px;font-weight:800;color:#fff}' +
      '.carbuy-legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px}.carbuy-legend span:before{content:"";display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;background:var(--c);vertical-align:-1px}' +
      '.carbuy-math{font:600 16px ui-monospace,Menlo,monospace;background:var(--card);border-radius:10px;padding:10px 12px;line-height:1.7;white-space:pre-wrap}' +
      '.carbuy-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}' +
      '.carbuy-card{background:#f7f4ea;color:#1c2030;border-radius:14px;padding:10px 12px;border:3px solid transparent}.carbuy-card svg{width:100%;height:auto;display:block}' +
      '.carbuy-card .pr{font-size:22px;font-weight:900;color:#0a7a45}.carbuy-card .say{color:#0b3a66;border-color:#2f7fe0}.carbuy-card .btn{color:var(--ink)}.carbuy-card.out{opacity:.45}.carbuy-card.pickd{border-color:var(--purple)}' +
      '.carbuy-card small{color:#555}.carbuy-range{position:relative;height:16px;border-radius:8px;background:#d9dde6;margin:18px 6px 8px}.carbuy-range i{position:absolute;top:0;bottom:0;background:#3ecf8e;border-radius:8px}' +
      '.carbuy-range b{position:absolute;top:-10px;width:4px;height:36px;background:#d4202e;border-radius:2px}.carbuy-range b:after{content:"asking";position:absolute;top:36px;left:-20px;font-size:11px;color:#d4202e}' +
      '.carbuy-tbl{width:100%;border-collapse:collapse;font-size:15px}.carbuy-tbl th,.carbuy-tbl td{border-bottom:1px solid var(--line);padding:7px 6px;text-align:left;vertical-align:top}.carbuy-tbl th{color:var(--mute);font-size:13px}' +
      '.carbuy-tbl td.bad{color:#ff8fa3;font-weight:800}.carbuy-tbl .out{opacity:.4}' +
      '.carbuy-in{width:120px;font-size:18px;padding:6px 8px;border-radius:8px;border:2px solid var(--line);background:var(--card);color:var(--ink)}' +
      '.carbuy-seller{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.carbuy-seller svg{width:110px;height:110px;flex:none}' +
      '.carbuy-chat{flex:1;min-width:220px;display:flex;flex-direction:column;gap:6px;max-height:260px;overflow:auto;padding:4px}' +
      '.carbuy-chat div{border-radius:14px;padding:8px 12px;max-width:85%;font-size:16px}.carbuy-chat .s{background:#f7f4ea;color:#1c2030;align-self:flex-start}.carbuy-chat .me{background:var(--purple);color:#14102b;align-self:flex-end}' +
      '.carbuy-offer{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.carbuy-offer input[type=range]{flex:1;min-width:180px}.carbuy-offer .val{font-size:22px;font-weight:900;min-width:90px}' +
      '.carbuy-pat{font-size:14px;color:var(--mute)}' +
      '.carbuy-paper{background:#fbfaf5;color:#1c2030;border-radius:10px;padding:12px 14px;font-family:Georgia,serif}.carbuy-paper h4{margin:0 0 8px;text-align:center;letter-spacing:1px}' +
      '.carbuy-line{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border-bottom:1px dashed #ccc;padding:8px 0}.carbuy-line span{flex:1;min-width:200px;font-size:16px}' +
      '.carbuy-line.struck span{text-decoration:line-through;color:#a33}.carbuy-line.ok span:before{content:"✓ ";color:#0a7a45}.carbuy-line button{font-family:system-ui;font-size:14px;padding:5px 10px;border-radius:8px;border:2px solid #bbb;background:#fff;color:#222;cursor:pointer}' +
      '.carbuy-report{background:#f7f4ea;color:#1c2030;border-radius:12px;padding:12px 14px;margin-top:10px}.carbuy-report li{margin:5px 0;opacity:0;animation:carbuyin .4s forwards}.carbuy-report .say{color:#0b3a66;border-color:#2f7fe0}' +
      '@keyframes carbuyin{to{opacity:1}}' +
      '.carbuy-bill{background:#fff;color:#222;border-radius:8px;padding:14px 16px;max-width:420px;margin:10px auto;box-shadow:0 12px 30px rgba(0,0,0,.5);font-family:ui-monospace,Menlo,monospace;position:relative;animation:carbuybill .8s cubic-bezier(.2,1.4,.4,1)}' +
      '.carbuy-bill .stamp{position:absolute;right:10px;top:30px;transform:rotate(-14deg);border:4px solid #d4202e;color:#d4202e;font:900 26px system-ui;padding:2px 8px;border-radius:6px}' +
      '@keyframes carbuybill{from{transform:translateY(-60px) rotate(-6deg);opacity:0}}' +
      '.carbuy-sum{width:100%;border-collapse:collapse;margin-top:8px}.carbuy-sum td,.carbuy-sum th{border-bottom:1px solid var(--line);padding:7px 6px;text-align:left}.carbuy-sum th{font-size:14px;color:var(--mute)}' +
      '.carbuy-sum td.win{color:var(--goodink);font-weight:800}.carbuy-big{font-size:28px;font-weight:900}' +
      '@media (prefers-reduced-motion:reduce){.carbuy-report li{animation:none;opacity:1}.carbuy-bill,.carbuy-chip.no{animation:none}}';
    document.head.appendChild(s);
  }

  /* ---- the scenario ---- */
  function makeWorld() {
    var W = {};
    W.save = pick([6000, 6500, 7000, 7500, 8000]);
    W.job = pick([680, 760, 840]);
    W.limit = pick([400, 420, 440]); /* room for insurance, gas and the $80 maintenance set-aside */
    W.tax = pick([0.0625, 0.07, 0.075, 0.08]);
    W.gas = pick([3.29, 3.49, 3.59]);
    W.miles = pick([500, 600, 700]);
    W.pmax = Math.floor((W.save - FEES - INS_FIRST - MAINT_FIRST) / (1 + W.tax) / 50) * 50;
    var trapV = pick(['salvage', 'hidden']), strV = pick(['price', 'monthly']);
    var roles = shuffle(['smart', 'trap', 'stretch']), people = shuffle(PEOPLE);
    W.cars = roles.map(function (role, i) {
      var c = { role: role, color: pick(COLORS), seller: { name: people[i], dealer: false } }, k, A;
      if (role === 'smart') {
        k = pick(['sedan', 'hatch', 'mid']); c.year = rint(2012, 2016); c.miles = rint(85, 125) * 1000; A = r50(W.pmax * rnd(0.86, 0.94));
        c.book = [r50(A * 0.88), r50(A * 1.03)]; c.hist = { owners: 1, acc: 'None reported', title: 'Clean', rec: 'Yes: oil changes on time' };
        c.disc = 'Small dent in the rear bumper'; c.hidden = pick([{ t: 'Brake pads are thin: replace soon, about $320.', cost: 320 }, { t: 'Tires are at 4/32 inch: replace within a few months, about $480.', cost: 480 }]);
        c.seller.dealer = Math.random() < 0.5;
      } else if (role === 'trap' && trapV === 'salvage') {
        k = pick(['sedan', 'suv', 'mid']); c.year = rint(2017, 2019); c.miles = rint(40, 65) * 1000; A = r50(W.pmax * rnd(0.68, 0.78));
        c.book = [r50(A * 1.32), r50(A * 1.55)]; c.hist = { owners: 2, acc: '1: flood damage (2023)', title: 'SALVAGE', rec: 'None', bad: true };
        c.disc = 'None! Must sell this week.'; c.hidden = { t: 'Flood damage: corroded wiring under the seats and rust starting underneath. Electrical problems are coming. About $2,000+ and never really fixed.', cost: 2000, major: true };
      } else if (role === 'trap') {
        k = pick(['sedan', 'mid', 'suv']); c.year = rint(2013, 2016); c.miles = rint(98, 135) * 1000; A = r50(W.pmax * rnd(0.78, 0.86));
        c.book = [r50(A * 0.97), r50(A * 1.14)]; c.hist = { owners: 3, acc: 'None reported', title: 'Clean', rec: 'None' };
        c.disc = 'None'; c.hidden = pick([{ t: 'The transmission slips between 2nd and 3rd gear. Rebuild: about $2,900.', cost: 2900, major: true }, { t: 'Coolant is leaking into the engine: head gasket. About $2,400.', cost: 2400, major: true }]);
      } else if (strV === 'price') {
        k = 'suv'; c.year = rint(2018, 2020); c.miles = rint(38, 60) * 1000; A = r50(W.pmax * rnd(1.18, 1.32));
        c.book = [r50(A * 0.84), r50(A * 0.96)]; c.hist = { owners: 1, acc: 'None reported', title: 'Clean', rec: 'Yes: dealer service' };
        c.disc = 'None. Like new!'; c.hidden = null; c.seller.dealer = true;
      } else {
        k = pick(['coupe', 'pickup']); c.year = rint(2014, 2017); c.miles = rint(70, 100) * 1000; A = r50(W.pmax * rnd(0.8, 0.9));
        c.book = [r50(A * 0.9), r50(A * 1.06)]; c.hist = { owners: 2, acc: 'None reported', title: 'Clean', rec: 'Some' };
        c.disc = 'Needs new floor mats'; c.hidden = { t: 'Tires are at 4/32 inch: about $520 soon.', cost: 520 };
      }
      var K = KINDS[k]; c.kind = K; c.art = K.type; c.price = A; c.mpg = K.mpg; c.gasPrice = K.premium ? W.gas + 0.6 : W.gas;
      c.name = c.year + ' ' + K.n;
      c.gasMo = W.miles / c.mpg * c.gasPrice;
      c.ins = K.ins;
      if (role === 'stretch' && strV === 'monthly') c.ins = Math.max(K.ins, Math.ceil((W.limit + 35 - c.gasMo - MAINT_MO) / 5) * 5);
      c.monthly = c.ins + c.gasMo + MAINT_MO;
      c.mid = (c.book[0] + c.book[1]) / 2;
      if (c.seller.dealer) c.seller.name = pick(['Route 9 Auto', 'Main Street Motors', 'Northside Cars']);
      c.look = { skin: pick(['#f1c9a5', '#d9a77c', '#a8714a', '#6e4529']), hair: pick(['#2a1c12', '#6b4a2b', '#b38b4d', '#1a1a1a', '#9a9a9a']), shirt: pick(['#2f5d9e', '#9e2a2b', '#4f6b4a', '#555b66']), long: Math.random() < 0.5 };
      return c;
    });
    W.smart = W.cars.filter(function (c) { return c.role === 'smart'; })[0];
    return W;
  }

  CC.sims.carbuy = function (box, ui) {
    css();
    var FX = CC.simFx || {}, sfx = FX.sfx || { clip: function () {}, click: function () {}, boom: function () {} };
    function tone(f, d, v, t) { if (FX.tone) FX.tone(f, d, v, t); }
    var W, st;
    var STEPS = [['budget', '1 Budget'], ['book', '2 Book value'], ['compare', '3 History'], ['monthly', '4 Monthly'], ['inspect', '5 Inspection'], ['nego', '6 Negotiate'], ['paper', '7 Paperwork'], ['otd', '8 Out-the-door'], ['end', '9 Summary']];
    box.innerHTML = '<div class="simbar"><div class="simstep" id="cbstep"></div><div class="simstats" id="cbstats"></div></div>' +
      '<div class="carbuy-steps" id="cbsteps"></div><div class="carbuy-wallet" id="cbwallet"></div><div class="carbuy-main" id="cbmain"></div><div id="cbfb" class="simfb"></div><div class="actions" id="cbact"></div>';
    var main = box.querySelector('#cbmain'), fb = box.querySelector('#cbfb'), act = box.querySelector('#cbact'), stepEl = box.querySelector('#cbstep'), stats = box.querySelector('#cbstats');
    function q(s) { return box.querySelector(s); }
    function qa(s) { return [].slice.call(box.querySelectorAll(s)); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(plain(html), 'Read'); }
    function bad(html, why) { st.mistakes++; st.mis.push(why); showStats(); tone(220, 0.16, 0.15, 'square'); say(html, 'bad'); }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span>'; }
    function setStep(k, text) {
      var moved = st.step !== k; st.step = k; var idx = STEPS.map(function (s) { return s[0]; }).indexOf(k);
      q('#cbsteps').innerHTML = STEPS.map(function (s, i) { return '<span class="' + (i === idx ? 'on' : i < idx ? 'done' : '') + '">' + s[1] + '</span>'; }).join('');
      stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text);
      fb.innerHTML = ''; act.innerHTML = '';
      wallet();
      if (moved) box.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    /* the instruction bar only (setStep also moves the step strip and clears the messages) */
    function bar(text) { stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text); }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      qa('.cc-next').forEach(function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e && !e.disabled) e.classList.add('cc-next'); });
    }
    function wallet() {
      q('#cbwallet').innerHTML = '<span>💰 Saved: <b>' + money(W.save) + '</b></span><span>💼 Job: <b>' + money(W.job) + '/month</b></span><span>📅 Car plan: at most <b>' + money(W.limit) + '/month</b> for insurance, gas and upkeep</span>' +
        (st.max ? '<span>🎯 Max car price: <b>' + money(st.max) + '</b></span>' : '') + (st.ppiPaid ? '<span>🔧 Inspections paid: <b>' + money(st.ppiPaid) + '</b></span>' : '');
    }

    /* ================= 1. budget: which costs come out of savings? ================= */
    var CHIPS = [
      ['tax', 'Sales tax', true, 'Sales tax is a percent of the price, added at the end.'],
      ['fees', 'Title & registration fees', true, 'The state charges to put the title in your name and register the car. (Buying from a dealer? Most also add a doc fee for the paperwork.)'],
      ['ins', 'First insurance payment', true, 'You can’t legally drive home without insurance.'],
      ['maint', 'First maintenance (oil change, wipers)', true, 'Every used car needs some care right away.'],
      ['rebate', 'A rebate from the maker', false, 'A rebate LOWERS the price, and used cars usually don’t get one.'],
      ['msrp', 'The MSRP', false, 'MSRP is the sticker price of a NEW car. It isn’t an extra cost on a used car.'],
      ['invoice', 'The dealer’s invoice price', false, 'Invoice is about what the dealer paid. It isn’t added to your bill.'],
      ['trade', 'A trade-in', false, 'A trade-in LOWERS what you pay, and you don’t have a car to trade.']
    ];
    function budget1() {
      setStep('budget', 'What else comes out of your savings? Drag those costs into the box.');
      main.innerHTML = '<div class="carbuy-tray" id="cbtray">' + shuffle(CHIPS).map(function (c) { return '<button class="carbuy-chip" data-k="' + c[0] + '">' + ui.esc(c[1]) + '</button>'; }).join('') + '</div>' +
        '<div class="carbuy-box" id="cbbox" aria-label="Paid from savings when you buy"><b style="width:100%;font-size:14px;color:#f5c537">📦 Paid from your savings when you buy (on top of the price)</b></div>';
      act.innerHTML = '<button class="btn primary" id="cbdone1">✓ That’s everything</button>';
      var boxEl = q('#cbbox'), inBox = {};
      function glow1() { nextOn(qa('#cbtray .carbuy-chip').concat([q('#cbdone1')])); }
      glow1();
      function drop(chip) {
        var c = CHIPS.filter(function (x) { return x[0] === chip.dataset.k; })[0];
        if (c[2]) { inBox[c[0]] = 1; chip.classList.add('in'); chip.disabled = true; boxEl.appendChild(chip); glow1(); sfx.clip(); say('<b>✓ Yes.</b> ' + ui.esc(c[3]), 'good'); }
        else { chip.classList.remove('no'); void chip.offsetWidth; chip.classList.add('no'); setTimeout(function () { chip.classList.remove('no'); }, 450); bad('<b>✗ Not that one.</b> ' + ui.esc(c[3]) + '<div class="rightans">Only costs you PAY go in the box.</div>', 'Put “' + c[1] + '” in your costs'); }
      }
      qa('.carbuy-chip').forEach(function (chip) {
        var g = null;
        chip.addEventListener('pointerdown', function (e) { if (chip.disabled) return; e.preventDefault(); g = { x: e.clientX, y: e.clientY, moved: false }; chip.setPointerCapture(e.pointerId); chip.classList.add('drag'); });
        chip.addEventListener('pointermove', function (e) {
          if (!g) return; var dx = e.clientX - g.x, dy = e.clientY - g.y; if (Math.abs(dx) + Math.abs(dy) > 6) g.moved = true;
          chip.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          var r = boxEl.getBoundingClientRect(); boxEl.classList.toggle('hot', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom);
        });
        function up(e) {
          if (!g) return; var moved = g.moved; g = null; chip.classList.remove('drag'); chip.style.transform = ''; boxEl.classList.remove('hot');
          var r = boxEl.getBoundingClientRect(), over = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
          if (!moved || over) drop(chip);
        }
        chip.addEventListener('pointerup', up); chip.addEventListener('pointercancel', function () { g = null; chip.classList.remove('drag'); chip.style.transform = ''; });
        chip.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(chip); } });
      });
      q('#cbdone1').onclick = function () {
        var miss = CHIPS.filter(function (c) { return c[2] && !inBox[c[0]]; });
        if (miss.length) return bad('<b>✗ You forgot some costs.</b> Still missing: ' + miss.map(function (c) { return ui.esc(c[1]); }).join(', ') + '. Forget these and the car costs more than you planned.<div class="rightans">Drag them into the box.</div>', 'Forgot hidden costs (' + miss.map(function (c) { return c[1]; }).join(', ') + ')');
        budget2();
      };
    }
    /* ================= 1b. budget: set the max price ================= */
    function budget2() {
      setStep('budget', 'Slide to set your max car price, then tap Lock in.');
      main.innerHTML = '<div class="carbuy-offer"><span>Car price:</span><input type="range" id="cbsl" min="2000" max="' + W.save + '" step="50" value="' + r50(W.save * 0.9) + '" aria-label="Most the car can cost"><span class="val" id="cbslv"></span></div>' +
        '<div class="carbuy-bar" id="cbbar"></div><div class="carbuy-legend"><span style="--c:#a685f2">Car price</span><span style="--c:#f2668b">Sales tax ' + (W.tax * 100).toFixed(2).replace(/\.?0+$/, '') + '%</span><span style="--c:#f5c537">Title + registration</span><span style="--c:#4ab0f5">First insurance</span><span style="--c:#3ecf8e">First maintenance</span></div>' +
        '<div class="carbuy-math" id="cbm"></div>';
      act.innerHTML = '<button class="btn primary" id="cblock">🔒 Lock in my max price</button>';
      var sl = q('#cbsl');
      function upd() {
        var p = +sl.value, tax = p * W.tax, tot = p + tax + FEES + INS_FIRST + MAINT_FIRST, scale = W.save * 1.25;
        q('#cbslv').textContent = money(p);
        q('#cbbar').innerHTML = [[p, '#a685f2'], [tax, '#f2668b'], [FEES, '#f5c537'], [INS_FIRST, '#4ab0f5'], [MAINT_FIRST, '#3ecf8e']].map(function (s) { return '<i style="width:' + (s[0] / scale * 100) + '%;background:' + s[1] + '"></i>'; }).join('') +
          '<span class="line" data-l="savings ' + money(W.save) + '" style="left:' + (W.save / scale * 100) + '%"></span>';
        q('#cbm').textContent = 'Car price            ' + money(p) + '\n+ Sales tax ' + (W.tax * 100) + '%     ' + cents(tax) + '\n+ Title + registration ' + money(FEES) + '\n+ First insurance    ' + money(INS_FIRST) + '\n+ First maintenance  ' + money(MAINT_FIRST) + '\n= Total              ' + cents(tot) + (tot > W.save ? '   ⚠ more than you saved!' : '   ✓ fits');
      }
      sl.oninput = upd; upd();
      nextOn([sl, q('#cblock')]);
      q('#cblock').onclick = function () {
        var p = +sl.value, tot = p * (1 + W.tax) + FEES + INS_FIRST + MAINT_FIRST;
        if (tot > W.save) return bad('<b>✗ Over budget.</b> With tax, fees, insurance and maintenance that’s ' + cents(tot) + ', but you only have ' + money(W.save) + '. A car with a ' + money(p) + ' price tag costs a lot more than ' + money(p) + '.<div class="rightans">Slide down until the total fits. The most you can spend on the car is about ' + money(W.pmax) + '.</div>', 'Set a max price that was over budget');
        st.max = p; sfx.clip();
        var msg = '<b>✓ Locked: ' + money(p) + ' max.</b> ' + (p < W.pmax - 800 ? 'You’re keeping extra money in savings. That’s smart too: you could spend up to about ' + money(W.pmax) + '.' : 'That uses your savings well and still covers tax, fees, insurance and maintenance.');
        book(); say(msg, 'good');
      };
    }

    /* ================= 2. book value ================= */
    function cardHTML(c, i, extra) {
      return '<div class="carbuy-card' + (st.out[i] ? ' out' : '') + '" data-i="' + i + '">' + carPic(c) + '<b>' + ui.esc(c.name) + '</b><div class="pr">' + money(c.price) + '</div>' +
        '<small>' + c.miles.toLocaleString('en-US') + ' miles · ' + (c.seller.dealer ? 'Dealer: ' + ui.esc(c.seller.name) : 'Private seller: ' + ui.esc(c.seller.name)) + '<br>' + c.mpg + ' MPG' + (c.kind.premium ? ' (premium gas)' : '') + ' · Insurance quote: ' + money(c.ins) + '/month<br>Seller says known issues: ' + ui.esc(c.disc) + '</small>' + (extra || '') + '</div>';
    }
    function book() {
      setStep('book', 'Tap Look up book value on each car.');
      main.innerHTML = '<div class="carbuy-cards">' + W.cars.map(function (c, i) { return cardHTML(c, i, '<div id="cbbk' + i + '"><button class="btn" data-bk="' + i + '">📘 Look up book value</button></div>'); }).join('') + '</div>';
      var done = {};
      function bookNext() {
        if (qa('[data-pos]').length) { bar('Is the asking price below, in, or above the fair range?'); nextOn(qa('[data-pos]')); }
        else if (qa('[data-bk]').length) { bar('Tap Look up book value on the next car.'); nextOn(qa('[data-bk]')); }
        else if (q('#cbnext2')) { bar('Tap Next: compare and run history reports.'); nextOn([q('#cbnext2')]); }
      }
      nextOn(qa('[data-bk]'));
      qa('[data-bk]').forEach(function (b) {
        b.onclick = function () {
          var i = +b.dataset.bk, c = W.cars[i], el = q('#cbbk' + i), lo = Math.min(c.book[0], c.price) * 0.85, hi = Math.max(c.book[1], c.price) * 1.1, pc = function (v) { return (v - lo) / (hi - lo) * 100; };
          sfx.click();
          el.innerHTML = '<div style="margin-top:6px"><b>Fair purchase price: ' + money(c.book[0]) + '–' + money(c.book[1]) + '</b></div><div class="carbuy-range"><i style="left:' + pc(c.book[0]) + '%;width:' + (pc(c.book[1]) - pc(c.book[0])) + '%"></i><b style="left:' + pc(c.price) + '%"></b></div>' +
            '<div class="usedcar-ask" style="display:flex;gap:6px;flex-wrap:wrap">' + [['below', 'Below the range'], ['in', 'In the range'], ['above', 'Above the range']].map(function (o) { return '<button class="btn" data-pos="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
          bookNext();
          [].forEach.call(el.querySelectorAll('[data-pos]'), function (pb) {
            pb.onclick = function () {
              var right = c.price < c.book[0] ? 'below' : c.price > c.book[1] ? 'above' : 'in';
              var expl = right === 'below' ? 'It’s far BELOW what similar cars sell for. Way too good to be true? Find out why before you get excited.' : right === 'above' ? 'It’s ABOVE the fair range. You’d be overpaying unless you bargain.' : 'It’s IN the fair range. A fair price, but the price alone doesn’t tell you about problems.';
              if (pb.dataset.pos !== right) bad('<b>✗ Look again.</b> Asking ' + money(c.price) + ' vs fair ' + money(c.book[0]) + '–' + money(c.book[1]) + '. ' + ui.esc(expl), 'Misread a book value');
              else { sfx.clip(); say('<b>✓ Right.</b> ' + ui.esc(expl), 'good'); }
              done[i] = right;
              el.querySelector('.usedcar-ask').innerHTML = '<b style="color:' + (right === 'in' ? '#0a7a45' : '#b3261e') + '">' + { below: '⚠ Below the range: too good to be true?', in: '✓ In the fair range', above: '⚠ Above the range' }[right] + '</b>';
              if (Object.keys(done).length === 3) { act.innerHTML = '<button class="btn primary" id="cbnext2">Next: compare and run history reports ▶</button>'; q('#cbnext2').onclick = compare; }
              bookNext();
            };
          });
        };
      });
    }

    /* ================= 3. compare + history ================= */
    function compare() {
      setStep('compare', 'Tap Run history report on each car.');
      var rows = [['Asking price', function (c) { return money(c.price); }], ['Book value', function (c) { return money(c.book[0]) + '–' + money(c.book[1]); }], ['Miles', function (c) { return c.miles.toLocaleString('en-US'); }],
        ['Fuel economy', function (c) { return c.mpg + ' MPG' + (c.kind.premium ? ', premium' : ''); }], ['Insurance', function (c) { return money(c.ins) + '/mo'; }], ['Known issues', function (c) { return ui.esc(c.disc); }],
        ['Owners', 'owners'], ['Accidents', 'acc'], ['Title', 'title'], ['Service records', 'rec']];
      var html = '<div style="overflow-x:auto"><table class="carbuy-tbl"><tr><th></th>' + W.cars.map(function (c, i) { return '<th class="' + (st.out[i] ? 'out' : '') + '">' + carPic(c).replace('<svg', '<svg style="width:120px"') + '<br>' + ui.esc(c.name) + '</th>'; }).join('') + '</tr>';
      rows.forEach(function (r) {
        html += '<tr><th>' + r[0] + '</th>' + W.cars.map(function (c, i) {
          if (typeof r[1] === 'function') return '<td class="' + (st.out[i] ? 'out' : '') + '">' + r[1](c) + '</td>';
          if (!st.hist[i]) return '<td class="' + (st.out[i] ? 'out' : '') + '">' + (r[1] === 'owners' ? '<button class="btn" data-h="' + i + '">📄 Run history report</button>' : '?') + '</td>';
          var v = c.hist[r[1]], isBad = (r[1] === 'title' && v !== 'Clean') || (r[1] === 'acc' && v !== 'None reported');
          return '<td class="' + (isBad ? 'bad ' : '') + (st.out[i] ? 'out' : '') + '">' + ui.esc(String(v)) + '</td>';
        }).join('') + '</tr>';
      });
      html += '<tr><th></th>' + W.cars.map(function (c, i) { return '<td>' + (st.out[i] ? '<i>' + ui.esc(st.out[i]) + '</i>' : '<button class="btn primary" data-go="' + i + '">Go see this car ▶</button>') + '</td>'; }).join('') + '</tr></table></div>';
      main.innerHTML = html;
      act.innerHTML = st.out.filter(Boolean).length ? '<button class="btn" id="cbnone">🚶 Don’t buy any of these (keep saving)</button>' : '';
      if (q('#cbnone')) q('#cbnone').onclick = function () { summary(null); };
      if (qa('[data-h]').length) nextOn(qa('[data-h]'));
      else { bar(q('#cbnone') ? 'Tap Go see this car, or keep saving.' : 'Pick a car: tap Go see this car.'); nextOn(qa('[data-go]').concat(q('#cbnone') ? [q('#cbnone')] : [])); }
      qa('[data-h]').forEach(function (b) { b.onclick = function () { st.hist[+b.dataset.h] = true; sfx.click(); var m = fb.innerHTML; compare(); fb.innerHTML = m; var c = W.cars[+b.dataset.h]; if (c.hist.title !== 'Clean') say('<b>⚠ Look at that report:</b> the ' + ui.esc(c.name) + ' has a <b>' + c.hist.title + '</b> title. ' + ui.esc(c.hist.acc) + '.'); }; });
      qa('[data-go]').forEach(function (b) {
        b.onclick = function () {
          var i = +b.dataset.go, c = W.cars[i];
          if (!st.hist[i]) return say('💡 Run its history report first. Never go further without checking the car’s history.');
          if (c.hist.title !== 'Clean') { st.out[i] = 'Salvage title'; bad('<b>✗ Not this one.</b> A salvage title means an insurance company declared it a total loss (here: a flood). That’s why it’s so cheap. Flood cars rust and get electrical problems, they’re hard to insure, and almost impossible to resell.<div class="rightans">Pick a car with a clean title.</div>', 'Went after a salvage-title car'); var m2 = fb.innerHTML; compare(); fb.innerHTML = m2; return; }
          if (c.price > st.max * 1.05) { st.out[i] = 'Over budget'; bad('<b>✗ Over budget.</b> It asks ' + money(c.price) + ', and your max is ' + money(st.max) + '. Even with bargaining, tax and fees would push it past your savings.' + (c.price > c.book[1] ? ' It’s also above book value.' : '') + '<div class="rightans">Stick to cars you can afford out the door.</div>', 'Chose a car over budget'); var m3 = fb.innerHTML; compare(); fb.innerHTML = m3; return; }
          st.car = c; st.ci = i; st.inspected = false; st.skipped = false; st.repair = null; st.surprise = 0; monthly();
        };
      });
    }

    /* ================= 4. monthly cost ================= */
    function monthly() {
      var c = st.car;
      setStep('monthly', 'Type the gas cost per month, then tap Check.');
      var ans = c.gasMo, tries = 0;
      main.innerHTML = '<div class="carbuy-seller"><div style="width:220px">' + carPic(c) + '</div><div class="carbuy-math" style="flex:1;min-width:240px">You drive about ' + W.miles + ' miles a month.\nThis car gets ' + c.mpg + ' MPG. Gas is ' + cents(c.gasPrice) + ' a gallon' + (c.kind.premium ? ' (it needs PREMIUM gas)' : '') + '.\n\nGas per month = miles ÷ MPG × price per gallon\n= ' + W.miles + ' ÷ ' + c.mpg + ' × ' + cents(c.gasPrice) + ' = $ <input class="carbuy-in" id="cbgas" inputmode="decimal" aria-label="Gas per month in dollars"> <button class="btn" id="cbgasok">Check</button></div></div><div id="cbmo"></div>';
      nextOn([q('#cbgas'), q('#cbgasok')]);
      q('#cbgasok').onclick = function () {
        var v = parseFloat(String(q('#cbgas').value).replace(/[$,]/g, ''));
        if (!(Math.abs(v - ans) <= 2)) {
          tries++;
          if (tries < 2) return bad('<b>✗ Not quite.</b> First divide the miles by the MPG to get gallons (' + W.miles + ' ÷ ' + c.mpg + ' = ' + (W.miles / c.mpg).toFixed(1) + ' gallons). Then multiply by the price per gallon.', 'Gas math');
          bad('<b>✗ Here’s the math:</b> ' + W.miles + ' ÷ ' + c.mpg + ' = ' + (W.miles / c.mpg).toFixed(1) + ' gallons × ' + cents(c.gasPrice) + ' = <b>' + cents(ans) + '</b>.', 'Gas math');
        } else { sfx.clip(); say('<b>✓ Right:</b> about ' + cents(ans) + ' a month for gas.', 'good'); }
        q('#cbgas').value = ans.toFixed(2); q('#cbgas').disabled = true; this.disabled = true;
        q('#cbmo').innerHTML = '<div class="carbuy-math" style="margin-top:10px">Insurance         ' + money(c.ins) + '\n+ Gas             ' + cents(ans) + '\n+ Maintenance set-aside ' + money(MAINT_MO) + '\n= Each month      ' + cents(c.monthly) + '\nYour plan: at most ' + money(W.limit) + ' a month</div>' +
          '<div class="actions"><button class="btn" data-fit="1">👍 It fits my plan</button><button class="btn" data-fit="0">✋ Too much each month</button></div>';
        bar('Does ' + cents(c.monthly) + ' a month fit your plan? Tap one.'); nextOn(qa('[data-fit]'));
        qa('[data-fit]').forEach(function (b) {
          b.onclick = function () {
            var fits = c.monthly <= W.limit, said = b.dataset.fit === '1';
            if (said && !fits) { bad('<b>✗ It doesn’t fit.</b> ' + cents(c.monthly) + ' is more than your ' + money(W.limit) + ' plan. ' + (c.ins > 260 ? 'Insurance for a teen on a ' + c.kind.n + ' is expensive. ' : '') + (c.mpg < 25 ? 'Low MPG means lots of gas money. ' : '') + 'A car you can buy but can’t keep driving is a bad deal.<div class="rightans">Pass on this one and pick a car that’s cheaper to run.</div>', 'Forgot monthly costs (insurance, gas)'); st.out[st.ci] = 'Too much each month'; act.innerHTML = '<button class="btn primary" id="cbback">◀ Back to the listings</button>'; q('#cbback').onclick = compare; bar('Tap Back to the listings.'); nextOn([q('#cbback')]); return; }
            if (!said && fits) return bad('<b>✗ Check again.</b> ' + cents(c.monthly) + ' is less than your ' + money(W.limit) + ' plan. It fits.', 'Monthly math');
            if (!fits) { sfx.clip(); st.out[st.ci] = 'Too much each month'; say('<b>✓ Good catch.</b> ' + cents(c.monthly) + ' a month is over your plan. Insurance and gas are part of what a car really costs.', 'good'); act.innerHTML = '<button class="btn primary" id="cbback">◀ Back to the listings</button>'; q('#cbback').onclick = compare; bar('Tap Back to the listings.'); nextOn([q('#cbback')]); return; }
            sfx.clip(); say('<b>✓ It fits.</b> ' + cents(c.monthly) + ' a month leaves room in your ' + money(W.limit) + ' plan.', 'good');
            act.innerHTML = '<button class="btn primary" id="cbnext4">Next: go see it ▶</button>'; q('#cbnext4').onclick = inspect;
            bar('Tap Next: go see it.'); nextOn([q('#cbnext4')]);
          };
        });
      };
    }

    /* ================= 5. inspection ================= */
    function sellerBox(c, line) {
      return '<div class="carbuy-seller"><svg viewBox="0 0 120 120" id="cbface" aria-label="The seller"></svg><div class="carbuy-chat" id="cbchat"><div class="s"><b>' + ui.esc(c.seller.dealer ? 'Salesperson, ' + c.seller.name : c.seller.name + ' (seller)') + ':</b> ' + ui.esc(line) + '</div></div></div>';
    }
    function inspect() {
      var c = st.car;
      setStep('inspect', 'Do you get a pre-purchase inspection? Tap one.');
      main.innerHTML = sellerBox(c, 'It runs great! My mechanic looked at it last year. You don’t need an inspection.') + '<div class="actions"><button class="btn primary" id="cbppi">🔧 Pay ' + money(PPI) + ' for a pre-purchase inspection</button><button class="btn" id="cbskip">⏭ Skip it: it looks fine</button></div><div id="cbrep"></div>';
      artSeller(q('#cbface'), c.look);
      nextOn([q('#cbppi'), q('#cbskip')]);
      q('#cbskip').onclick = function () { st.skipped = true; st.repair = c.hidden; nego(); say('You skipped the inspection. Let’s talk price.'); };
      q('#cbppi').onclick = function () {
        st.ppiPaid += PPI; st.inspected = true; wallet(); sfx.click();
        this.disabled = true; q('#cbskip').disabled = true;
        var items = (c.hidden ? ['🔧 ' + c.hidden.t] : []).concat(['✅ Lights, belts, hoses and fluids look OK.', '✅ No warning codes stored.']);
        q('#cbrep').innerHTML = '<div class="carbuy-report"><b>Mechanic’s report</b><ul>' + items.map(function (t, k) { return '<li style="animation-delay:' + (k * 0.5) + 's">' + ui.esc(t) + '</li>'; }).join('') + '</ul>' + ui.sayBtn('Mechanic’s report. ' + items.join(' '), 'Read') + '</div>';
        if (c.hidden && c.hidden.major) {
          act.innerHTML = '<button class="btn primary" id="cbwalk">🚶 Walk away</button><button class="btn" id="cbkeep">🤝 Keep going and bargain</button>';
          bar('Read the report. Walk away, or keep going?'); nextOn([q('#cbwalk'), q('#cbkeep')]);
          q('#cbwalk').onclick = function () { sfx.clip(); st.out[st.ci] = 'Big repair found'; st.car = null; compare(); say('<b>✓ Smart.</b> That ' + money(PPI) + ' inspection just saved you from a ' + money(c.hidden.cost) + ' repair. That’s exactly why you inspect BEFORE you buy.', 'good'); };
          q('#cbkeep').onclick = function () {
            bad('<b>✗ Walk away.</b> A ' + money(c.hidden.cost) + ' repair on a ' + money(c.price) + ' car eats up your savings. Sellers rarely drop the price that much, and a big repair often means more problems.<div class="rightans">Thank the seller and walk away. Look at another car.</div>', 'Kept going after a major repair was found');
            act.innerHTML = '<button class="btn primary" id="cbwalk2">🚶 Walk away</button>'; bar('Tap Walk away.'); nextOn([q('#cbwalk2')]); q('#cbwalk2').onclick = function () { st.out[st.ci] = 'Big repair found'; st.car = null; compare(); };
          };
        } else {
          act.innerHTML = '<button class="btn primary" id="cbnext5">Next: negotiate ▶</button>'; q('#cbnext5').onclick = nego;
          bar('Read the report, then tap Next: negotiate.'); nextOn([q('#cbnext5')]);
          say(c.hidden ? '<b>✓ Good.</b> The mechanic found something small: ' + ui.esc(c.hidden.t) + ' Use it when you bargain.' : '<b>✓ It checks out.</b> Now you can bargain knowing the car is healthy.', 'good');
        }
      };
    }

    /* ================= 6. negotiate ================= */
    function nego() {
      var c = st.car, N = st.neg = { F: r50(c.price * (c.seller.dealer ? 0.96 : 0.95)), last: c.price, pat: 3, offers: 0, book: false, fix: false, done: false };
      setStep('nego', 'Slide to your offer, then tap Make this offer.');
      var chips = '<button class="btn" id="cbmbook">📘 Mention the book value (' + money(c.book[0]) + '–' + money(c.book[1]) + ')</button>' + (st.inspected && c.hidden ? '<button class="btn" id="cbmfix">🔧 Mention: ' + ui.esc(c.hidden.t.split(':')[0]) + ' (' + money(c.hidden.cost) + ')</button>' : '');
      main.innerHTML = sellerBox(c, 'So, are you buying it? I’m asking ' + money(c.price) + '.') +
        '<div class="actions">' + chips + '</div><div class="carbuy-offer"><span>Your offer:</span><button class="btn" id="cbm50">−50</button><input type="range" id="cboff" min="' + r50(c.price * 0.5) + '" max="' + c.price + '" step="50" value="' + r50(c.price * 0.85) + '" aria-label="Your offer"><button class="btn" id="cbp50">+50</button><span class="val" id="cboffv"></span></div>' +
        '<div class="carbuy-pat" id="cbpat"></div><div class="actions"><button class="btn primary" id="cbmake">💬 Make this offer</button><span id="cbacc"></span><button class="btn" id="cbask">Pay the asking price (' + money(c.price) + ')</button><button class="btn" id="cbwalkn">🚶 Walk away</button></div>';
      artSeller(q('#cbface'), c.look);
      var sl = q('#cboff');
      function v() { q('#cboffv').textContent = money(+sl.value); }
      sl.oninput = v; v();
      q('#cbm50').onclick = function () { sl.value = +sl.value - 50; v(); }; q('#cbp50').onclick = function () { sl.value = +sl.value + 50; v(); };
      function chat(who, t) { var ch = q('#cbchat'); ch.insertAdjacentHTML('beforeend', '<div class="' + who + '">' + ui.esc(t) + '</div>'); ch.scrollTop = 1e6; }
      function pat() { q('#cbpat').textContent = 'Seller’s patience: ' + ['😠', '😐', '🙂', '😊'][N.pat] + ' (' + N.pat + ' of 3)'; }
      pat();
      function glowN() {
        if (N.done) return nextOn([]);
        if (N.pat <= 0) { bar('Pay the asking price, or walk away.'); return nextOn([q('#cbask'), q('#cbwalkn')]); }
        nextOn([q('#cbmbook'), q('#cbmfix'), sl, q('#cbmake'), q('#cbtake')]);
      }
      glowN();
      if (q('#cbmbook')) q('#cbmbook').onclick = function () {
        this.disabled = true; this.classList.remove('cc-next'); N.book = true; chat('me', 'Guides say cars like this sell for ' + money(c.book[0]) + ' to ' + money(c.book[1]) + '.');
        if (c.price > c.mid) { N.F = Math.min(N.F, r50(c.mid * 0.98)); chat('s', 'Hm. You did your homework. I could come down some.'); }
        else chat('s', 'Right, and my price is already in that range.');
      };
      if (q('#cbmfix')) q('#cbmfix').onclick = function () {
        this.disabled = true; this.classList.remove('cc-next'); N.fix = true; chat('me', 'The mechanic says: ' + c.hidden.t);
        N.F = r50(N.F - c.hidden.cost * 0.8); chat('s', 'I didn’t know that. Okay, I’ll knock some off for it.');
      };
      function agree(p, how) { N.done = true; nextOn([]); bar('Deal! The bill of sale is coming…'); st.agreed = p; mood(c.look, 'happy'); sfx.clip(); chat('s', 'Deal! ' + money(p) + ' it is.'); setTimeout(function () { paper(how); }, RM ? 200 : 1400); }
      q('#cbmake').onclick = function () {
        if (N.done || N.pat <= 0) return;
        var o = +sl.value; N.offers++; chat('me', 'I can offer ' + money(o) + '.');
        if (o >= N.last) return agree(N.last, 'offer');
        if (o >= N.F) return agree(o, 'offer');
        if (o < N.F * 0.85) {
          N.pat--; mood(c.look, 'mad'); pat();
          chat('s', N.pat > 0 ? 'That’s not even close. Are you serious?' : 'We’re done. The price is ' + money(c.price) + ', take it or leave it.');
          bad('<b>✗ Lowball!</b> ' + money(o) + ' is way below what the car is worth' + (N.fix || N.book ? '' : ', and you didn’t give a reason') + '. Insulting offers make sellers stop bargaining.<div class="rightans">Offer near the fair price, minus real repair costs, and say why.</div>', 'Lowballed the seller');
          if (N.pat <= 0) { q('#cbmake').disabled = true; q('#cbacc').innerHTML = ''; }
          glowN(); return;
        }
        var ctr = Math.max(N.F, r50((o + N.last) / 2 + 50));
        if (ctr >= N.last) ctr = Math.max(N.F, N.last - 100);
        N.last = ctr; mood(c.look, 'flat'); chat('s', 'How about ' + money(ctr) + '?');
        q('#cbacc').innerHTML = '<button class="btn" id="cbtake">🤝 Accept ' + money(ctr) + '</button>';
        q('#cbtake').onclick = function () { agree(N.last, 'counter'); };
        say('The seller came back with ' + money(ctr) + '. Accept, or make another offer.');
        bar('Tap Accept ' + money(ctr) + ', or make another offer.'); glowN();
      };
      q('#cbask').onclick = function () {
        if (N.done) return;
        if (N.offers === 0) bad('<b>✗ You paid the full asking price without even trying.</b> ' + (st.inspected ? '' : 'And you never had it inspected. ') + 'Most sellers expect an offer. ' + (c.price > c.mid ? 'This price is above the middle of the book value.' : '') + '<div class="rightans">Always make a polite offer backed by the book value and the inspection.</div>', 'Paid asking without bargaining');
        agree(c.price, 'asking');
      };
      q('#cbwalkn').onclick = function () { st.out[st.ci] = 'You walked away'; st.car = null; compare(); say('You walked away from that deal. You can pick another car, or keep saving.'); };
    }

    /* ================= 7. paperwork ================= */
    function paper() {
      var c = st.car, wrongPrice = !c.seller.dealer && st.agreed < c.price && Math.random() < 0.6;
      st.paperPrice = wrongPrice ? c.price : st.agreed;
      setStep('paper', 'Read each line. Tap ✓ OK or ✗ Cross out on every line.');
      var lines = [
        ['who', 'Buyer: You · Seller: ' + c.seller.name, true, 'That’s right.'],
        ['car', 'Vehicle: ' + c.name + ', ' + c.miles.toLocaleString('en-US') + ' miles', true, 'The car and miles match.'],
        ['price', 'Price: ' + money(st.paperPrice), !wrongPrice, wrongPrice ? 'That’s the ASKING price, not the ' + money(st.agreed) + ' you agreed on. Cross it out and fix it.' : 'It matches the price you agreed on.']
      ];
      if (c.seller.dealer) lines.push(['addon', 'Paint protection + nitrogen tires package: $599', false, 'You never asked for that. Dealers sneak in add-ons. Cross it out.']);
      if (c.seller.dealer) lines.push(['asis', 'Buyers Guide: AS IS. No dealer warranty beyond what state law requires.', true, 'Dealers must post an FTC Buyers Guide on the window that says AS IS or lists a warranty. In Illinois, many used cars bought from a dealer still get a short powertrain warranty (15 days or 500 miles), even when sold as is. After that, most problems are yours to pay, so the inspection still comes BEFORE you sign.']);
      else lines.push(['asis', 'Sold AS IS. No warranty. The buyer accepts the car in its present condition.', true, 'As is is normal for a private sale. It means any problem after you buy is YOURS to pay. That’s why the inspection comes BEFORE you sign.']);
      lines.push(['title', 'Seller signs the title over to the buyer today.', true, 'You need the signed title to register the car.']);
      st.lines = lines; st.marks = {}; st.kept = {};
      main.innerHTML = '<div class="carbuy-paper"><h4>BILL OF SALE</h4>' + lines.map(function (l) { return '<div class="carbuy-line" data-l="' + l[0] + '"><span>' + ui.esc(l[1]) + '</span><button data-ok="1">✓ OK</button><button data-ok="0">✗ Cross out</button></div>'; }).join('') + '</div>';
      act.innerHTML = '<button class="btn primary" id="cbsign">✍️ Sign it</button>';
      function glowP() {
        var open = qa('.carbuy-line button').filter(function (b) { return !b.disabled; });
        if (open.length) nextOn(open); else { bar('Every line is read. Tap Sign it.'); nextOn([q('#cbsign')]); }
      }
      qa('.carbuy-line').forEach(function (row) {
        var l = lines.filter(function (x) { return x[0] === row.dataset.l; })[0];
        [].forEach.call(row.querySelectorAll('button'), function (b) {
          b.onclick = function () {
            var ok = b.dataset.ok === '1';
            if (ok === l[2]) { sfx.click(); st.marks[l[0]] = true; row.className = 'carbuy-line ' + (ok ? 'ok' : 'struck'); say((ok ? '<b>✓ OK.</b> ' : '<b>✓ Crossed out.</b> ') + ui.esc(l[3]), 'good'); }
            else if (!ok) { bad('<b>✗ That line is fine.</b> ' + ui.esc(l[3]), 'Crossed out a correct line'); st.marks[l[0]] = true; row.className = 'carbuy-line ok'; }
            else { bad('<b>✗ That line is wrong.</b> ' + ui.esc(l[3]) + '<div class="rightans">You okayed it, so it stays in the contract. Always read slowly before you tap OK.</div>', 'Approved a wrong line on the contract'); st.marks[l[0]] = true; st.kept[l[0]] = true; row.className = 'carbuy-line'; }
            [].forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = true; });
            glowP();
          };
        });
      });
      glowP();
      q('#cbsign').onclick = function () {
        var unread = lines.filter(function (l) { return !st.marks[l[0]]; });
        st.addon = 0; st.paid = st.agreed;
        var hurt = lines.filter(function (l) { return !l[2] && (!st.marks[l[0]] || st.kept[l[0]]); });
        if (hurt.some(function (l) { return l[0] === 'price'; })) st.paid = st.paperPrice;
        if (hurt.some(function (l) { return l[0] === 'addon'; })) st.addon = 599;
        if (unread.length) {
          bad('<b>✗ You signed without reading every line.</b> ' + (hurt.length ? 'You just agreed to: ' + hurt.map(function (l) { return ui.esc(l[1]); }).join('; ') + '. ' : '') + 'A signed contract is hard to undo, especially one that says AS IS.<div class="rightans">Read every line. Fix wrong prices and cross out add-ons you didn’t ask for BEFORE you sign.</div>', 'Signed without reading' + (hurt.length ? ' (kept a bad line)' : ''));
        } else if (hurt.length) say('Signed. You read every line, but you okayed: ' + hurt.map(function (l) { return ui.esc(l[1]); }).join('; ') + '. That costs you.', 'bad');
        else { sfx.clip(); say('<b>✓ Signed, and you read every line.</b>', 'good'); }
        act.innerHTML = '<button class="btn primary" id="cbnext7">Next: out-the-door cost ▶</button>'; q('#cbnext7').onclick = otd;
        bar('Signed. Tap Next: out-the-door cost.'); nextOn([q('#cbnext7')]);
      };
    }

    /* ================= 8. out-the-door ================= */
    function otd() {
      var P = st.paid + st.addon, tax = Math.round(P * W.tax * 100) / 100, total = P + tax + FEES, tries = { t: 0, tot: 0 };
      setStep('otd', 'Type the sales tax, then tap Check.');
      main.innerHTML = '<div class="carbuy-math">Price' + (st.addon ? ' (+ $599 add-on)' : '') + '          ' + money(P) + '\nSales tax: ' + money(P) + ' × ' + (W.tax * 100) + '% = $ <input class="carbuy-in" id="cbtax" inputmode="decimal" aria-label="Sales tax in dollars"> <button class="btn" id="cbtaxok">Check</button>\n<span id="cbtotrow" hidden>Title ' + money(TITLEFEE) + ' + registration ' + money(REGFEE) + ' = ' + money(FEES) + '\nOut-the-door total = $ <input class="carbuy-in" id="cbtot" inputmode="decimal" aria-label="Out-the-door total in dollars"> <button class="btn" id="cbtotok">Check</button></span></div>';
      nextOn([q('#cbtax'), q('#cbtaxok')]);
      function num(id) { return parseFloat(String(q(id).value).replace(/[$,]/g, '')); }
      q('#cbtaxok').onclick = function () {
        if (!(Math.abs(num('#cbtax') - tax) <= 1)) {
          tries.t++;
          if (tries.t < 2) return bad('<b>✗ Not quite.</b> Turn the percent into a decimal: ' + (W.tax * 100) + '% = ' + W.tax + '. Then multiply: ' + money(P) + ' × ' + W.tax + '.', 'Sales tax math');
          bad('<b>✗ Here’s the math:</b> ' + money(P) + ' × ' + W.tax + ' = <b>' + cents(tax) + '</b>.', 'Sales tax math');
        } else { sfx.clip(); say('<b>✓ Right:</b> ' + cents(tax) + ' in sales tax.', 'good'); }
        q('#cbtax').value = tax.toFixed(2); q('#cbtax').disabled = true; this.disabled = true; q('#cbtotrow').hidden = false;
        bar('Type the out-the-door total, then tap Check.'); nextOn([q('#cbtot'), q('#cbtotok')]);
      };
      q('#cbtotok').onclick = function () {
        if (!(Math.abs(num('#cbtot') - total) <= 1)) {
          tries.tot++;
          if (tries.tot < 2) return bad('<b>✗ Not quite.</b> Add all three: the price, the sales tax, and the title + registration.', 'Out-the-door math');
          bad('<b>✗ Here’s the math:</b> ' + money(P) + ' + ' + cents(tax) + ' + ' + money(FEES) + ' = <b>' + cents(total) + '</b>.', 'Out-the-door math');
        } else { sfx.clip(); }
        q('#cbtot').value = total.toFixed(2); q('#cbtot').disabled = true; this.disabled = true;
        st.otd = total;
        var left = W.save - st.ppiPaid - total - INS_FIRST - MAINT_FIRST;
        var msg = '<div class="carbuy-math" style="margin-top:10px">Savings            ' + money(W.save) + '\n− Inspections       ' + money(st.ppiPaid) + '\n− Out-the-door      ' + cents(total) + '\n− First insurance   ' + money(INS_FIRST) + '\n− First maintenance ' + money(MAINT_FIRST) + '\n= Left in savings  ' + cents(left) + '</div>';
        q('#cbmain').insertAdjacentHTML('beforeend', msg);
        if (left < 0) bad('<b>✗ Over budget!</b> You’re ' + cents(-left) + ' short. You can’t pay for the first insurance payment and maintenance. Tax and fees add up fast.<div class="rightans">Keep the out-the-door total (plus insurance and maintenance) under your savings. Bargain harder or pick a cheaper car.</div>', 'Bought over budget');
        else if (!fb.querySelector('.bad')) say('<b>✓ ' + cents(total) + ' out the door.</b> You still have ' + cents(left) + ' left after the first insurance payment and maintenance.', 'good');
        act.innerHTML = '<button class="btn primary" id="cbnext8">' + (st.skipped && st.repair ? 'Drive it home ▶' : 'See your deal ▶') + '</button>';
        bar(st.skipped && st.repair ? 'Tap Drive it home.' : 'Tap See your deal.'); nextOn([q('#cbnext8')]);
        q('#cbnext8').onclick = function () { if (st.skipped && st.repair) reveal(); else summary(st.car); };
      };
    }
    function reveal() {
      var c = st.car, r = st.repair;
      setStep('end', 'Three weeks later… Read the bill, then tap See your deal.');
      tone(180, 0.3, 0.2, 'sawtooth'); setTimeout(function () { tone(140, 0.4, 0.2, 'sawtooth'); }, 280);
      main.innerHTML = '<div class="carbuy-bill"><div class="stamp">AS IS</div><b>REPAIR SHOP: INVOICE</b><br>Vehicle: ' + ui.esc(c.name) + '<br><br>' + ui.esc(r.t) + '<br><br><b>TOTAL DUE: ' + money(r.cost) + '</b></div>';
      st.surprise = r.cost;
      bad('<b>✗ Surprise repair: ' + money(r.cost) + '.</b> You skipped the pre-purchase inspection and signed AS IS, so this bill is all yours. A ' + money(PPI) + ' inspection would have found it before you paid' + (r.major ? ', and you would have walked away.' : ', and you could have bargained the price down.') + '<div class="rightans">Always get a pre-purchase inspection before you buy.</div>', 'Skipped the inspection (hidden ' + money(r.cost) + ' repair)');
      act.innerHTML = '<button class="btn primary" id="cbnext9">See your deal ▶</button>'; q('#cbnext9').onclick = function () { summary(c); }; nextOn([q('#cbnext9')]);
    }

    /* ================= 9. summary ================= */
    function summary(c) {
      setStep('end', 'Read your results, or tap Do it again.');
      var S = W.smart, sp = r50(Math.min(S.price * 0.95, S.mid * 0.98) - (S.hidden ? S.hidden.cost * 0.8 : 0)), sotd = sp * (1 + W.tax) + FEES, sleft = W.save - PPI - sotd - INS_FIRST - MAINT_FIRST;
      var mine = c ? { name: c.name, price: st.paid + st.addon, otd: st.otd, ppi: st.ppiPaid, rep: st.surprise || 0, mo: c.monthly } : null;
      if (mine) mine.left = W.save - mine.ppi - mine.otd - INS_FIRST - MAINT_FIRST - mine.rep;
      var smartPick = c && c === S;
      function col(m) { return m ? [m.name, money(m.price), cents(m.otd), money(m.ppi), m.rep ? money(m.rep) : '$0', cents(m.left), cents(m.mo) + '/mo'] : ['No car bought', '—', '—', money(st.ppiPaid), '—', money(W.save - st.ppiPaid), '—']; }
      var a = col(mine), b = [S.name, money(sp), cents(sotd), money(PPI), '$0 (fix the ' + (S.hidden ? S.hidden.t.split(':')[0].toLowerCase() : 'small things') + ' with the money you saved)', cents(sleft), cents(S.monthly) + '/mo'];
      var labels = ['Car', 'Price paid', 'Out-the-door', 'Inspection', 'Surprise repairs', 'Savings left', 'Monthly cost'];
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:carbuy', pct); if (!st.mistakes && smartPick) ui.confetti && ui.confetti();
      var verdict = smartPick ? (st.mistakes ? 'You picked the smart car. Look at the mistakes below to make the deal even better.' : 'You picked the smart car and did every step right!') :
        c ? 'The ' + c.name + ' wasn’t the best choice. The ' + S.name + ' was: fair price, clean title, one owner with records, and cheap to run.' :
        'You didn’t buy a car. Waiting is OK, but the ' + S.name + ' was a good deal: fair price, clean title, and cheap to run.';
      var trapWhy = W.cars.filter(function (x) { return x !== S; }).map(function (x) {
        return x.name + ': ' + (x.hist.title !== 'Clean' ? 'salvage title (flood). Too good to be true.' : x.hidden && x.hidden.major ? 'clean history, but the inspection finds ' + x.hidden.t.toLowerCase() : x.price > W.pmax ? 'great car, but over budget out the door.' : 'too expensive each month (insurance and gas).');
      });
      var recap = 'The smart order: count ALL the costs (tax, title and registration, insurance, maintenance) to set a budget. Compare book values. Run the history report. Check the monthly cost. Get a pre-purchase inspection. Make a fair offer backed by the book value and the inspection. Read every line before you sign. Then do the out-the-door math.';
      main.innerHTML = '<div class="carbuy-big">' + pct + '%</div><div>Mistakes: <b>' + st.mistakes + '</b></div><div class="msg ' + (smartPick ? 'good' : '') + '">' + ui.esc(verdict) + '</div>' +
        '<table class="carbuy-sum"><tr><th></th><th>Your deal</th><th>Smartest choice</th></tr>' + labels.map(function (l, i) { return '<tr><th>' + l + '</th><td>' + ui.esc(a[i]) + '</td><td class="win">' + ui.esc(b[i]) + '</td></tr>'; }).join('') + '</table>' +
        '<h4 style="margin:12px 0 4px">Why not the others?</h4><ul>' + trapWhy.map(function (t) { return '<li>' + ui.esc(t) + '</li>'; }).join('') + '</ul>' +
        (st.mis.length ? '<h4 style="margin:12px 0 4px">Your mistakes</h4><ul>' + st.mis.map(function (t) { return '<li>' + ui.esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="rightans"><b>Recap:</b> ' + ui.esc(recap) + '</div>' + ui.sayBtn(verdict + ' Mistakes: ' + st.mistakes + '. ' + trapWhy.join(' ') + ' ' + recap, 'Read');
      act.innerHTML = '<button class="btn primary" id="cbagain">🔄 Do it again (new budget and cars)</button>';
      q('#cbagain').onclick = reset; nextOn([q('#cbagain')]);
    }

    function reset() {
      ui.stopTalk && ui.stopTalk();
      W = makeWorld();
      st = { mistakes: 0, mis: [], out: [], hist: {}, max: 0, ppiPaid: 0, car: null, skipped: false, inspected: false, addon: 0, surprise: 0 };
      showStats(); budget1();
    }
    reset();
  };
})();
