/* asl.cool/carcare: Smart shopper (2026-12-09). Unit 8 "Buying a Used Car".
   Reading the market and the paperwork (sim-usedcar.js covers the walk-around inspection, sim-carbuy.js the buying flow).
   1. Price ladder: drag MSRP, invoice, fair purchase price and the seller's asking price onto a price line.
   2. Listing scroll: a phone feed of made-up listings. Drag each one to Good deal / Ask questions / Walk away,
      then tap the clue that proves it. A VIN history report shows what a listing hides.
   3. Supply and demand: move the Buyers / Cars sliders to match a news story; then city vs country (demand, not
      "more sellers": the notes correct the slide wording).
   4. Selling your old car: sort the private-sale jobs, compare trade-in money and effort, help two friends choose.
   Car pictures come from CC.usedcarArt (sim-usedcar.js); a plain drawn car is the fallback. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'market', unit: 'usedcar', icon: '📈', title: 'Smart shopper (prices, titles, sellers)', sub: 'Price words, phone listings with red flags, supply and demand, selling your old car.' });

(function () {
  var NS = 'http:' + '/' + '/www.w3.org/2000/svg';
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function txt(parent, x, y, s, attrs) { var a = { x: x, y: y, 'text-anchor': 'middle' }; for (var k in (attrs || {})) a[k] = attrs[k]; var t = mk('text', a, parent); t.textContent = s; return t; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function r100(x) { return Math.round(x / 100) * 100; }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,:;!?])/g, '$1').trim(); }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NB = ' ';

  function css() {
    if (document.getElementById('market-css')) return;
    var s = document.createElement('style'); s.id = 'market-css';
    s.textContent =
      '.market-steps{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}.market-steps span{font-size:12px;font-weight:800;padding:3px 8px;border-radius:999px;background:var(--card2);border:1px solid var(--line);color:var(--mute)}' +
      '.market-steps span.on{background:var(--green);color:#06301c;border-color:var(--green)}.market-steps span.done{color:var(--goodink);border-color:var(--good)}' +
      '.market-light{background:#f4f1ea}' +
      '.sim .market-tag{cursor:grab}.sim .market-tag.drag{cursor:grabbing}.sim .market-tag.sel rect{stroke:#ffcf33;stroke-width:6}.sim .market-tag.done{cursor:default}' +
      '.sim .market-hit{fill:rgba(255,207,51,0);stroke:none;cursor:pointer}.sim .market-hit.near{fill:rgba(255,207,51,.35)}.sim.market-picking .market-hit{fill:rgba(255,207,51,.18)}' +
      '.market-row{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start}' +
      '.market-phone{flex:0 1 360px;width:100%;max-width:380px;background:#0b0c14;border-radius:34px;padding:14px 10px 18px;border:3px solid #3a3f5c;box-shadow:0 12px 30px rgba(0,0,0,.45);position:relative}' +
      '.market-notch{width:90px;height:8px;border-radius:6px;background:#2a2d40;margin:0 auto 8px}' +
      '.market-scr{background:#f6f4ef;color:#1c2030;border-radius:20px;height:540px;overflow-y:auto;overflow-x:hidden;position:relative;-webkit-overflow-scrolling:touch}' +
      '.market-app{position:sticky;top:0;z-index:2;background:#1f6f54;color:#fff;font-weight:900;padding:10px 12px;display:flex;align-items:center;gap:8px;font-size:16px}.market-app small{font-weight:600;opacity:.85;margin-left:auto;font-size:12px}' +
      '.market-card{display:flex;gap:8px;align-items:center;background:#fff;margin:8px;border-radius:14px;padding:6px;box-shadow:0 2px 6px rgba(0,0,0,.12);cursor:pointer;border:2px solid transparent}' +
      '.market-card:hover{border-color:#2f7fe0}.market-card.sorted{opacity:.6}' +
      '.market-thumb{flex:0 0 96px;height:58px;border-radius:8px;background:#dfe9f3;overflow:hidden}.market-thumb svg{width:100%;height:100%;display:block}' +
      '.market-cinfo{flex:1;min-width:0;font-size:14px;line-height:1.3}.market-cinfo b{font-size:19px;color:#0a7a45;display:block}.market-cinfo small{color:#555}' +
      '.market-handle{flex:0 0 44px;height:58px;border-radius:10px;background:#2a2f6b;color:#fff;font-size:22px;display:flex;align-items:center;justify-content:center;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}' +
      '.market-pile{display:inline-block;font-size:11px;font-weight:800;border-radius:999px;padding:1px 7px;margin-top:3px;background:#e2e6ee;color:#333}' +
      '.market-bins{flex:1 1 260px;display:flex;flex-direction:column;gap:10px;min-width:240px}' +
      '.market-bin{border:3px dashed var(--line);border-radius:14px;padding:14px;background:var(--card2);color:var(--ink);font-size:18px;font-weight:800;text-align:left;cursor:pointer;min-height:70px}' +
      '.market-bin small{display:block;font-size:13px;font-weight:600;color:var(--mute);margin-top:3px}.market-bin.hot{border-color:var(--yellow);background:rgba(245,197,55,.2)}.market-bin:disabled{opacity:.5;cursor:default}' +
      '.market-ghost{position:fixed;z-index:9999;pointer-events:none;opacity:.92;transform:rotate(-3deg);box-shadow:0 14px 30px rgba(0,0,0,.5)}' +
      '.market-det{padding:0 0 14px}.market-back{border:0;background:none;color:#fff;font-size:15px;font-weight:800;cursor:pointer;padding:0}' +
      '.market-photos{display:flex;gap:6px;overflow-x:auto;padding:8px}.market-photo{flex:0 0 auto;width:250px;border-radius:10px;overflow:hidden;border:3px solid transparent;padding:0;background:#dfe9f3;cursor:default;position:relative}' +
      '.market-photo svg{width:100%;height:auto;display:block}.market-photo span{position:absolute;left:6px;bottom:4px;font-size:11px;font-weight:800;background:rgba(0,0,0,.55);color:#fff;border-radius:6px;padding:1px 6px}' +
      '.market-big{padding:2px 12px 6px}.market-big b{font-size:26px;color:#0a7a45}.market-big div{font-weight:800;font-size:17px}' +
      '.market-fact{display:flex;width:100%;gap:8px;text-align:left;border:0;border-top:1px solid #e3e0d8;background:none;padding:9px 12px;font-size:15px;color:#1c2030;cursor:default}' +
      '.market-fact span{flex:0 0 112px;color:#666;font-size:13px;font-weight:700}.market-fact em{font-style:normal;flex:1}' +
      '.market-flag .market-fact,.market-flag .market-photo{cursor:pointer}.market-flag .market-fact:hover{background:#fff3c4}.market-flag .market-photo:hover{border-color:#f5c537}' +
      '.market-fact.hit,.market-photo.hit{background:#ffe0e6;border-color:#d4202e}.market-fact.miss{background:#eef0f4}.market-fact.hit em{color:#b0101e;font-weight:800}' +
      '.market-vinbtn{margin:10px 12px 0;border:2px solid #2f7fe0;background:#e8f1fc;color:#0b3a66;border-radius:10px;padding:8px 12px;font-weight:800;font-size:15px;cursor:pointer}' +
      '.market-rep{margin:10px 12px 0;background:#fff;border-radius:10px;padding:8px 12px;border:2px solid #c9d6e6;font-size:14px}.market-rep h5{margin:0 0 6px;font-size:14px;letter-spacing:.5px}' +
      '.market-rep li{margin:4px 0;opacity:0;animation:marketin .35s forwards}.market-rep li.bad{color:#b0101e;font-weight:800}.market-rep ul{margin:0;padding-left:18px}' +
      '@keyframes marketin{to{opacity:1}}' +
      '.market-burn{position:absolute;inset:0;z-index:5;background:rgba(20,8,8,.78);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-align:center;border-radius:20px;overflow:hidden}' +
      '.market-burn b{font-size:30px;color:#ff5a6a;border:5px solid #ff5a6a;border-radius:10px;padding:4px 12px;transform:rotate(-10deg);animation:marketstamp .5s cubic-bezier(.2,1.6,.4,1)}' +
      '.market-burn i{position:absolute;font-style:normal;font-size:34px;animation:marketfly 1.6s ease-in forwards}' +
      '@keyframes marketstamp{from{transform:scale(3) rotate(-10deg);opacity:0}}@keyframes marketfly{from{transform:translate(0,0) rotate(0)}to{transform:translate(var(--dx),-420px) rotate(var(--r));opacity:0}}' +
      '.market-sliders{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px 18px;margin-top:10px}' +
      '.market-sl{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px 12px}.market-sl label{font-weight:800;display:flex;justify-content:space-between}.market-sl input{width:100%;height:34px}' +
      '.market-news .say{padding:2px 9px;font-size:13px;border-color:#2f7fe0;color:#0b3a66;background:#e3effc;font-family:system-ui}' +
      '.market-news{background:#fbfaf5;color:#1c2030;border-radius:12px;padding:10px 14px;font-family:Georgia,serif;font-size:18px;border-left:8px solid #d4202e;margin-bottom:10px}.market-news small{display:block;font-family:system-ui;font-size:12px;font-weight:800;color:#d4202e;letter-spacing:1px}' +
      '.market-chips{display:flex;flex-wrap:wrap;gap:8px;min-height:60px;background:var(--card);border-radius:12px;padding:10px}' +
      '.market-chip{touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;border:2px solid #6c74b8;background:#2a2f6b;color:#fff;border-radius:999px;padding:9px 14px;font-weight:800;font-size:15px}' +
      '.market-chip.in{cursor:default;background:#1f5c44;border-color:#3ecf8e}.market-chip.out{cursor:default;background:#5c1f2e;border-color:#f2668b}.market-chip.sel{box-shadow:0 0 0 4px var(--yellow)}' +
      '.market-zones{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-top:10px}' +
      '.market-zone{border:3px dashed var(--line);border-radius:14px;padding:10px;min-height:120px;background:var(--card2);display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start}.market-zone h4{width:100%;margin:0 0 4px;font-size:16px}.market-zone.hot{border-color:var(--yellow);background:rgba(245,197,55,.18)}' +
      '.market-cmp{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}' +
      '.market-opt{background:var(--card2);border:1px solid var(--line);border-radius:14px;padding:12px}.market-opt h4{margin:0 0 6px;font-size:18px}' +
      '.market-bar{height:26px;border-radius:8px;background:var(--card);margin:6px 0;overflow:hidden}.market-bar i{display:block;height:100%;border-radius:8px;width:0;transition:width 1.2s ease-out}' +
      '.market-opt ul{margin:6px 0 0;padding-left:18px;font-size:15px}.market-big2{font-size:26px;font-weight:900}' +
      '.market-who{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:12px;margin-top:10px}.market-who .actions{margin-top:8px}' +
      '.market-score{font-size:40px;font-weight:900;color:var(--green)}.market-recap li{margin:4px 0}' +
      '@media (prefers-reduced-motion:reduce){.market-rep li{animation:none;opacity:1}.market-burn b,.market-burn i{animation:none}.market-burn i{display:none}.market-bar i{transition:none}}';
    document.head.appendChild(s);
  }

  /* ---- a car picture (sim-usedcar.js art, or a plain fallback) ---- */
  function carSvg(o) {
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 1000 420'); s.setAttribute('aria-hidden', 'true');
    mk('rect', { width: 1000, height: 420, fill: '#dfe9f3' }, s);
    mk('rect', { y: 330, width: 1000, height: 90, fill: '#b9bcc2' }, s);
    var A = CC.usedcarArt;
    if (A && A.carSide && A.BODY && A.BODY[o.type]) {
      A.defs(s); A.carSide(s, { type: o.type, color: o.color, rustSpots: [] }, { x: 20, y: 10, s: 0.96, panel: o.panel, tint: o.tint, gaps: o.gaps });
    } else {
      mk('path', { d: 'M 90,320 L 100,240 Q 110,210 160,205 L 300,200 L 380,130 L 640,130 L 740,200 L 880,215 Q 920,225 920,260 L 915,320 Z', fill: o.color, stroke: '#222', 'stroke-width': 4 }, s);
      [250, 740].forEach(function (x) { mk('circle', { cx: x, cy: 320, r: 62, fill: '#1b1c20' }, s); mk('circle', { cx: x, cy: 320, r: 34, fill: '#b9bec7' }, s); });
      if (o.panel) mk('rect', { x: 400, y: 205, width: 180, height: 110, fill: o.tint, opacity: 0.9 }, s);
    }
    return s;
  }
  /* close-up photos drawn here: flood signs, worn pedals */
  function detailSvg(kind) {
    var s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 1000 420'); s.setAttribute('aria-hidden', 'true');
    if (kind === 'flood') {
      mk('rect', { width: 1000, height: 420, fill: '#2d3036' }, s);
      mk('path', { d: 'M 0,0 L 560,0 L 600,420 L 0,420 Z', fill: '#4a4e57' }, s); /* door panel */
      mk('path', { d: 'M 0,250 Q 150,238 300,252 Q 450,262 585,248', stroke: '#c9b48a', 'stroke-width': 9, fill: 'none' }, s); /* water line */
      mk('path', { d: 'M 0,258 L 585,256 L 600,420 L 0,420 Z', fill: '#6b5a40', opacity: 0.35 }, s);
      mk('path', { d: 'M 560,420 L 620,300 L 1000,290 L 1000,420 Z', fill: '#3a332d' }, s); /* carpet */
      mk('path', { d: 'M 640,330 Q 760,280 900,312 L 960,380 L 700,400 Z', fill: '#1f1a16' }, s); /* carpet pulled back */
      [[720, 360, 40], [820, 350, 30], [880, 380, 26], [660, 390, 22]].forEach(function (m) { mk('ellipse', { cx: m[0], cy: m[1], rx: m[2], ry: m[2] * 0.4, fill: '#5a4426' }, s); });
      mk('circle', { cx: 940, cy: 320, r: 18, fill: '#8a4b1c', stroke: '#3a1d0a', 'stroke-width': 4 }, s); /* rusty seat bolt */
      mk('circle', { cx: 936, cy: 316, r: 6, fill: '#c0702f' }, s);
      mk('rect', { x: 40, y: 120, width: 160, height: 24, rx: 10, fill: '#33363d' }, s); /* armrest */
    } else {
      mk('rect', { width: 1000, height: 420, fill: '#25272c' }, s);
      mk('path', { d: 'M 0,330 L 1000,300 L 1000,420 L 0,420 Z', fill: '#3a3d44' }, s); /* floor */
      mk('path', { d: 'M 120,350 L 520,340 L 540,420 L 110,420 Z', fill: '#1b1b1e' }, s); /* mat */
      mk('ellipse', { cx: 330, cy: 385, rx: 90, ry: 26, fill: '#55575e' }, s); /* hole worn in the mat */
      mk('path', { d: 'M 420,40 L 440,190', stroke: '#3a3b40', 'stroke-width': 18 }, s);
      mk('rect', { x: 360, y: 180, width: 170, height: 110, rx: 16, fill: '#1b1b1e' }, s); /* brake pedal */
      mk('rect', { x: 382, y: 198, width: 126, height: 74, rx: 12, fill: '#a3a8b0' }, s); /* worn to metal */
      mk('path', { d: 'M 700,60 L 712,200', stroke: '#3a3b40', 'stroke-width': 16 }, s);
      mk('rect', { x: 670, y: 190, width: 80, height: 170, rx: 12, fill: '#1b1b1e' }, s); /* gas pedal */
      mk('rect', { x: 684, y: 260, width: 52, height: 80, rx: 10, fill: '#9a9fa7' }, s);
    }
    return s;
  }

  /* ---- the listing pool ---- */
  var COLORS = ['#c8ccd2', '#2f5d9e', '#9e2a2b', '#eeeeea', '#33363d', '#4f6b4a', '#7a7f88', '#b8925a'];
  var KIND = { sedan: 'compact sedan', mid: 'midsize sedan', hatch: 'hatchback', suv: 'small SUV', pickup: 'pickup truck' };
  var ART_OF = { sedan: 'sedan', mid: 'sedan', hatch: 'hatch', suv: 'suv', pickup: 'pickup' };
  var SELLER_OK = {
    'Dealer': 'Dealers give more paperwork and protection, sometimes a warranty. They usually cost a bit more. That’s normal.',
    'Private seller': 'Private sellers are often cheaper and know the car’s history. The car is sold “as is.” That’s normal.',
    'Online auction': 'Online auctions are convenient but harder to inspect.'
  };
  var POOL = {
    good: [
      { k: 'suv', year: 2019, miles: 52000, price: 17900, book: [17200, 18600], title: 'Clean', seller: 'Dealer', owners: 1, records: 'Yes: dealer service records',
        note: 'Certified pre-owned with a 1-year warranty. Your mechanic is welcome to look it over.',
        why: 'Clean title, one owner, records, a fair price inside the book range, and the seller welcomes an inspection. Still run the VIN and get the inspection before you sign.' },
      { k: 'sedan', year: 2016, miles: 88000, price: 8400, book: [8000, 9200], title: 'Clean', seller: 'Private seller', owners: 1, records: 'Yes: every oil change receipt',
        note: 'I have every oil change receipt. Happy to meet at your mechanic’s shop.',
        why: 'A one-owner car with records is a gem. The price is fair and the seller is open to an inspection. Still bring a mechanic.' },
      { k: 'hatch', year: 2017, miles: 71000, price: 9600, book: [9300, 10500], title: 'Clean', seller: 'Private seller', owners: 2, records: 'Yes: oil changes and new brakes in 2025',
        note: 'Tires are a year old. Test drive and inspection anytime.',
        why: 'Clean title, records, a price inside the book range, and the seller allows a test drive and inspection. Good deal, as long as the inspection is good too.' }
    ],
    ask: [
      { k: 'mid', year: 2018, miles: 60000, price: 9800, book: [15000, 16500], bookNote: 'for a clean title', title: 'Rebuilt', seller: 'Private seller', owners: 2, records: 'Repair shop invoice from 2022',
        note: 'Rebuilt title: rear-end crash in 2022, fixed and passed state inspection. Priced lower because of it.',
        flag: ['title'], hint: 'Look at the title type.',
        priceOk: 'It’s far under book value, but the seller tells you why: the rebuilt title. That part is honest.',
        why: 'A rebuilt title means it was a salvage car that got fixed and passed inspection. It’s cheaper, but harder to insure, resell and trust. Ask for the repair records, call your insurance company first, and get a mechanic’s inspection.' },
      { k: 'suv', year: 2015, miles: 118000, price: 7300, book: [7000, 8100], title: 'Clean', seller: 'Private seller', owners: 3, records: 'None',
        note: 'Don’t have any paperwork, sorry. Runs good.',
        flag: ['records', 'note'], hint: 'What do you know about how this car was cared for?',
        why: 'No maintenance records means nobody knows how it was cared for. Ask what was fixed and when, run the VIN, and get a pre-purchase inspection before you decide.' },
      { k: 'pickup', year: 2017, miles: 95000, price: 14200, bid: true, book: [15500, 17000], title: 'Clean', seller: 'Online auction', owners: 2, records: 'Some',
        note: 'Auction ends in 3 days. Photos only. The truck is 300 miles away.',
        flag: ['seller', 'note'], hint: 'How would you check this truck in person?',
        why: 'Online auctions are convenient but hard to inspect. Ask for more photos and the VIN, and ask if a local mechanic can inspect it before you bid.' },
      { k: 'sedan', year: 2018, miles: 64000, price: 12400, book: [12000, 13300], title: 'Clean', seller: 'Dealer', owners: 1, records: 'Yes', panel: 'fdoor', gaps: true,
        note: 'Great commuter car! Great gas mileage.',
        vinAcc: '1 accident reported (2021, front door)', vinBad: true,
        flag: ['photo1'], hint: 'Look closely at the paint on the side of the car.',
        photoOk: '', why: 'The front door is a slightly different color and the gaps around it are wider. That means body work after an accident. Ask what happened, ask for repair records, and get it inspected.' }
    ],
    walk: [
      { k: 'mid', year: 2020, miles: 34000, price: 5200, book: [17500, 19000], title: 'Clean', seller: 'Private seller', owners: 1, records: 'Yes',
        note: 'Moving overseas tomorrow! Cash only. First person who shows up gets it.',
        flag: ['price', 'note'], hint: 'Compare the price with the book value.', burn: 5200,
        why: 'The price is way under book value. That’s too good to be true: often a scam, or a car with a big hidden problem. The rush and “cash only” are part of the trick. Walk away.' },
      { k: 'hatch', year: 2016, miles: 90000, price: 7900, book: [7500, 8600], title: 'Clean, but in another person’s name', seller: 'Private seller', owners: 2, records: 'Some',
        note: 'Selling it for my cousin. The title is in his name; he’ll sign it later.',
        flag: ['note', 'title'], hint: 'Whose name is on the title?', burn: 7900,
        why: 'The title isn’t in the seller’s name, so they can’t legally sell it to you. It could even be stolen. Walk away.' },
      { k: 'mid', year: 2017, miles: 80000, price: 10900, book: [10500, 11800], title: 'Clean', seller: 'Private seller', owners: 2, records: 'Some',
        note: 'Sold as is. NO mechanics, NO inspections. Test drive around the block only.',
        flag: ['note'], hint: 'Read what the seller says about mechanics.', burn: 10900,
        why: 'A seller who won’t let a mechanic inspect the car is hiding something. An honest seller has nothing to hide. Walk away.' },
      { k: 'suv', year: 2018, miles: 58000, price: 13200, book: [14500, 16000], title: 'Clean', seller: 'Private seller', owners: 1, records: 'Some', photo2: 'flood', photo2Cap: 'Photo 2: driver’s floor',
        note: 'Just detailed, smells brand new! Lots of fresh air fresheners.',
        flag: ['photo2'], hint: 'Look at photo 2. What is under the carpet?', burn: 13200,
        why: 'Mud under the carpet, a water line on the door, and a rusty seat bolt are flood signs. All those air fresheners may be covering a musty smell. Flood cars rust and get electrical problems later. Walk away.' },
      { k: 'sedan', year: 2017, miles: 41000, price: 11800, book: [10800, 12000], title: 'Clean', seller: 'Private seller', owners: 3, records: 'None', photo2: 'pedals', photo2Cap: 'Photo 2: pedals',
        note: 'Super low miles! Grandma only drove it to church.',
        vinMiles: ['2019: 38,000 mi', '2021: 86,500 mi', '2023: 128,400 mi'], vinBad: true,
        flag: ['miles', 'photo2'], hint: 'Do the miles match how worn the pedals are? Try the VIN report.', burn: 11800,
        why: 'The miles don’t match the wear or the records. The pedals are worn to the metal, and the history report shows 128,400 miles in 2023. The odometer was rolled back. Walk away.' }
    ],
    hidden: { k: 'suv', year: 2019, miles: 45000, price: 11900, book: [18000, 19800], title: 'Clean (says the seller)', seller: 'Private seller', owners: 2, records: 'Some',
      note: 'Clean title, runs great! No need for a history report.',
      vinTitle: 'SALVAGE: declared a total loss (flood, 2024)', vinAcc: '1: flood damage (2024)', vinBad: true, hidden: true,
      flag: ['title', 'price', 'note'], hint: 'Run the VIN history report. What does it say about the title?', burn: 11900,
      why: 'The history report shows a SALVAGE title from a flood. The seller didn’t mention it. An insurance company called this car a total loss, and in most states it can’t even be driven on the road until it’s rebuilt and inspected. Walk away.' }
  };
  var PILE = {
    good: { icon: '💰', name: 'Good deal', sub: 'Fair price, clean history, seller is open.' },
    ask: { icon: '❓', name: 'Ask questions', sub: 'Maybe. Something needs checking first.' },
    walk: { icon: '🚶', name: 'Walk away', sub: 'A red flag. Don’t buy it.' }
  };

  CC.sims.market = function (box, ui) {
    css();
    var STAGES = ['1 Price words', '2 Listings', '3 Supply and demand', '4 Selling your car'];
    var st;
    box.innerHTML = '<div class="market-steps" id="mksteps"></div><div class="simbar"><div class="simstep" id="mkstep"></div><div class="simstats" id="mkstats"></div></div>' +
      '<div id="mkmain"></div><div id="mkfb" class="simfb"></div><div class="actions" id="mkact"></div>';
    var stepsEl = document.getElementById('mksteps'), stepEl = document.getElementById('mkstep'), statsEl = document.getElementById('mkstats'),
      main = document.getElementById('mkmain'), fb = document.getElementById('mkfb'), act = document.getElementById('mkact');

    function pills() { stepsEl.innerHTML = STAGES.map(function (s, i) { return '<span class="' + (i === st.stage ? 'on' : i < st.stage ? 'done' : '') + '">' + s + '</span>'; }).join(''); }
    function showStats() { statsEl.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span>'; }
    function setStep(html, hot) { stepEl.innerHTML = '<span>' + html + '</span>' + ui.sayBtn(plain(html), 'Read'); nextOn(hot || []); }
    /* glow only what the student should touch now */
    function nextOn(els) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); els.forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function byId(id) { return document.getElementById(id); }
    function all(root, sel) { return [].slice.call(root.querySelectorAll(sel)); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(plain(html), 'Read'); }
    function clearFb() { fb.innerHTML = ''; }
    function miss() { st.mistakes++; st.per[st.stage]++; showStats(); }
    function nextBtn(label, fn) { act.innerHTML = '<button class="btn primary" id="mknext">' + label + '</button>'; document.getElementById('mknext').onclick = function () { ui.stopTalk(); act.innerHTML = ''; clearFb(); fn(); main.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); }; setStep('Read the message, then tap <b>' + label + '</b> below.', [byId('mknext')]); }

    /* Drag an HTML element to a set of zones. The element stays put (no DOM move); a ghost copy follows the pointer. */
    function htmlDrag(el, zones, onDrop, onTap) {
      var d = null;
      el.addEventListener('pointerdown', function (ev) {
        if (el.dataset.lock) return;
        ev.preventDefault(); d = { x: ev.clientX, y: ev.clientY, moved: false, ghost: null, hot: null };
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      el.addEventListener('pointermove', function (ev) {
        if (!d) return;
        if (!d.moved && Math.abs(ev.clientX - d.x) + Math.abs(ev.clientY - d.y) > 8) {
          d.moved = true; var r = (el.dataset.ghostOf ? document.querySelector(el.dataset.ghostOf) || el : el).getBoundingClientRect();
          var src = el.dataset.ghostOf ? document.querySelector(el.dataset.ghostOf) || el : el;
          d.ghost = src.cloneNode(true); d.ghost.classList.add('market-ghost'); d.ghost.removeAttribute('id');
          d.ghost.style.width = r.width + 'px'; d.ghost.style.left = r.left + 'px'; d.ghost.style.top = r.top + 'px';
          d.offx = ev.clientX - r.left; d.offy = ev.clientY - r.top; document.body.appendChild(d.ghost);
        }
        if (!d.moved) return;
        d.ghost.style.left = (ev.clientX - d.offx) + 'px'; d.ghost.style.top = (ev.clientY - d.offy) + 'px';
        var hot = null;
        zones().forEach(function (z) { var r = z.el.getBoundingClientRect(), on = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; z.el.classList.toggle('hot', on); if (on) hot = z.key; });
        d.hot = hot;
      });
      function up() {
        if (!d) return; var dd = d; d = null;
        zones().forEach(function (z) { z.el.classList.remove('hot'); });
        if (dd.ghost) dd.ghost.remove();
        if (dd.moved) { if (dd.hot) onDrop(dd.hot); } else if (onTap) onTap();
      }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', function () { if (d && d.ghost) d.ghost.remove(); zones().forEach(function (z) { z.el.classList.remove('hot'); }); d = null; });
    }

    /* ================= 1. Price ladder ================= */
    var WORDS = {
      invoice: { n: 'Invoice', c: '#4ab0f5', what: 'about what the dealer paid the maker for the car. Usually the lowest number. (Maker rebates and dealer incentives can sometimes push a price even lower.)' },
      fair: { n: 'Fair purchase price', c: '#3ecf8e', what: 'what people in your area actually pay, from guides like Kelley Blue Book or Edmunds. Aim for this.' },
      asking: { n: 'Asking price', c: '#f5c537', what: 'the seller’s first number. It’s a starting point, so you negotiate down toward the fair price.' },
      msrp: { n: 'MSRP', c: '#f2668b', what: 'the Manufacturer’s Suggested Retail Price, the “sticker price.” Usually the highest number. (A very popular new model can sometimes sell for more.)' }
    };
    function stage1() {
      st.stage = 0; pills(); clearFb(); act.innerHTML = '';
      var msrp = rint(240, 340) * 100, P = { invoice: r100(msrp * 0.92), fair: r100(msrp * 0.945), asking: r100(msrp * 0.975), msrp: msrp };
      var lo = Math.floor(msrp * 0.885 / 1000) * 1000, hi = Math.ceil(msrp * 1.03 / 1000) * 1000;
      function X(v) { return 90 + (v - lo) / (hi - lo) * 820; }
      var color = pick(COLORS), placed = 0, sel = null, drag = null, tries = {};
      main.innerHTML = '<div class="simwrap market-light"><svg class="sim" id="mkp" viewBox="0 0 1000 560" aria-label="A new small SUV, a window sticker, and a price line with four dots"></svg></div>';
      var svg = document.getElementById('mkp');
      var bg = mk('g', {}, svg);
      var carG = carSvg({ type: 'suv', color: color }); carG.setAttribute('x', 16); carG.setAttribute('y', 14); carG.setAttribute('width', 300); carG.setAttribute('height', 126); bg.appendChild(carG);
      mk('rect', { x: 340, y: 22, width: 300, height: 128, rx: 8, fill: '#fff', stroke: '#9aa0aa', 'stroke-width': 3 }, bg);
      txt(bg, 490, 52, 'WINDOW STICKER', { 'font-size': 20, 'font-weight': 900, fill: '#1c2030', 'letter-spacing': 2 });
      txt(bg, 490, 84, 'New 2026 small SUV', { 'font-size': 20, fill: '#333' });
      txt(bg, 490, 114, 'Sticker price: ' + money(P.msrp), { 'font-size': 22, 'font-weight': 800, fill: '#b0101e' });
      txt(bg, 490, 140, 'On a dealer lot', { 'font-size': 16, fill: '#666' });
      txt(bg, 820, 66, 'Which number', { 'font-size': 22, 'font-weight': 800, fill: '#1c2030' });
      txt(bg, 820, 94, 'is which?', { 'font-size': 22, 'font-weight': 800, fill: '#1c2030' });
      mk('line', { x1: 70, y1: 330, x2: 930, y2: 330, stroke: '#1c2030', 'stroke-width': 6, 'stroke-linecap': 'round' }, bg);
      mk('path', { d: 'M 930,316 L 958,330 L 930,344 Z', fill: '#1c2030' }, bg);
      mk('path', { d: 'M 70,316 L 42,330 L 70,344 Z', fill: '#1c2030' }, bg);
      txt(bg, 70, 300, 'cheaper', { 'font-size': 18, fill: '#555', 'text-anchor': 'start' });
      txt(bg, 930, 300, 'pricier', { 'font-size': 18, fill: '#555', 'text-anchor': 'end' });
      for (var v = lo; v <= hi; v += 1000) { var tx = X(v); mk('line', { x1: tx, y1: 322, x2: tx, y2: 338, stroke: '#888', 'stroke-width': 2 }, bg); txt(bg, tx, 418, '$' + (v / 1000) + 'k', { 'font-size': 15, fill: '#888' }); }
      var order = ['invoice', 'fair', 'asking', 'msrp'], marks = {};
      var stems = mk('g', {}, svg);
      order.forEach(function (w) {
        var x = X(P[w]);
        mk('circle', { cx: x, cy: 330, r: 14, fill: '#2a2f6b', stroke: '#fff', 'stroke-width': 3 }, bg);
        txt(bg, x, 376, money(P[w]), { 'font-size': 23, 'font-weight': 800, fill: '#1c2030' });
        var hit = mk('circle', { cx: x, cy: 330, r: 46, class: 'market-hit', tabindex: 0, role: 'button', 'aria-label': 'The dot at ' + money(P[w]) }, svg);
        marks[w] = { w: w, x: x, hit: hit, done: false };
        var go = function () { if (sel) { var t = sel; unselect(); drop(t, marks[w]); } };
        hit.addEventListener('click', go);
        hit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      mk('rect', { x: 20, y: 440, width: 960, height: 104, rx: 16, fill: '#e4e0d6' }, svg);
      var tags = {}, homes = [130, 370, 610, 850];
      shuffle(order).forEach(function (w, i) {
        var g = mk('g', { class: 'market-tag', tabindex: 0, role: 'button', 'aria-label': WORDS[w].n }, svg);
        mk('rect', { x: -112, y: -28, width: 224, height: 56, rx: 28, fill: '#2a2f6b', stroke: '#6c74b8', 'stroke-width': 3 }, g);
        txt(g, 0, 8, WORDS[w].n, { 'font-size': 22, 'font-weight': 800, fill: '#fff' });
        var t = { w: w, g: g, hx: homes[i], hy: 492, x: homes[i], y: 492 };
        tags[w] = t; place(t, t.x, t.y);
        g.addEventListener('pointerdown', function (ev) { if (t.done) return; ev.preventDefault(); var p = pt(ev); drag = { t: t, dx: p.x - t.x, dy: p.y - t.y, sx: p.x, sy: p.y, moved: false }; svg.appendChild(g); try { g.setPointerCapture(ev.pointerId); } catch (e) {} });
        g.addEventListener('pointermove', function (ev) {
          if (!drag || drag.t !== t) return; var p = pt(ev);
          if (!drag.moved && Math.abs(p.x - drag.sx) + Math.abs(p.y - drag.sy) > 8) { drag.moved = true; unselect(); g.classList.add('drag'); }
          if (!drag.moved) return; place(t, p.x - drag.dx, p.y - drag.dy);
          var n = nearest(t); order.forEach(function (k) { marks[k].hit.classList.toggle('near', !!n && n.w === k); });
        });
        var up = function () {
          if (!drag || drag.t !== t) return; var dd = drag; drag = null; g.classList.remove('drag');
          order.forEach(function (k) { marks[k].hit.classList.remove('near'); });
          if (!dd.moved) { if (sel === t) unselect(); else select(t); return; }
          var n = nearest(t); if (n) drop(t, n); else home(t);
        };
        g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
        g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !t.done) { e.preventDefault(); select(t); } });
      });
      function pt(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
      function place(t, x, y) { t.x = x; t.y = y; t.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
      function home(t) { place(t, t.hx, t.hy); }
      function tagStep(m) { setStep(m, order.filter(function (k) { return !tags[k].done; }).map(function (k) { return tags[k].g; })); }
      tagStep('Drag each price word onto its dot on the price line. Cheaper is on the left.');
      function nearest(t) { var best = null, bd = 90; order.forEach(function (k) { var m = marks[k]; if (m.done) return; var d = Math.abs(m.x - t.x); if (d < bd && t.y > 150 && t.y < 420) { bd = d; best = m; } }); return best; }
      function select(t) { unselect(); sel = t; t.g.classList.add('sel'); svg.classList.add('market-picking'); setStep('Now tap the dot where <b>' + WORDS[t.w].n + '</b> goes.', order.filter(function (k) { return !marks[k].done; }).map(function (k) { return marks[k].hit; })); }
      function unselect() { if (sel) sel.g.classList.remove('sel'); sel = null; svg.classList.remove('market-picking'); }
      function drop(t, m) {
        if (m.done) { home(t); return; }
        if (m.w !== t.w) {
          miss(); home(t); tries[t.w] = (tries[t.w] || 0) + 1;
          var ans = tries[t.w] >= 2 ? '<div class="rightans">' + WORDS[t.w].n + ' goes on <b>' + money(P[t.w]) + '</b>. Usually: invoice, then fair price, then asking price, then MSRP.</div>' :
            '<div class="rightans">Hint: ' + WORDS[t.w].n + ' is ' + WORDS[t.w].what + '</div>';
          say('<b>✗ Not that dot.</b> ' + money(P[m.w]) + ' is the <b>' + WORDS[m.w].n + '</b>: ' + WORDS[m.w].what + ans, 'bad');
          tagStep('Drag each price word onto its dot on the price line. Cheaper is on the left.');
          return;
        }
        t.done = true; m.done = true; t.g.classList.add('done'); t.g.querySelector('rect').setAttribute('fill', WORDS[t.w].c); t.g.querySelector('rect').setAttribute('stroke', '#1c2030');
        t.g.querySelector('text').setAttribute('fill', '#14102b');
        var rank = order.indexOf(t.w), ly = rank % 2 ? 200 : 266;
        mk('line', { x1: m.x, y1: ly + 28, x2: m.x, y2: 316, stroke: WORDS[t.w].c, 'stroke-width': 5 }, stems);
        place(t, m.x, ly); placed++;
        if (CC.simFx) CC.simFx.sfx.clip();
        say('<b>✓ ' + WORDS[t.w].n + ': ' + money(P[t.w]) + '.</b> It’s ' + WORDS[t.w].what, 'good');
        tagStep(placed < 4 ? 'Good. Drag the next price word onto its dot.' : 'All four placed!');
        if (placed === 4) {
          say('<b>✓ The price ladder:</b> invoice (' + money(P.invoice) + ') &lt; fair purchase price (' + money(P.fair) + ') &lt; asking price (' + money(P.asking) + ') &lt; MSRP (' + money(P.msrp) + ').' +
            '<div class="rightans">Aim for the <b>fair purchase price</b>. Maker <b>rebates and incentives</b> can take even more off. Remember: sales tax, title and registration fees get added on top of the price.</div>', 'good');
          nextBtn('Next: shop the listings', stage2);
        }
      }
    }

    /* ================= 2. Listing scroll ================= */
    function buildListings() {
      var g = shuffle(POOL.good).slice(0, 2), a = shuffle(POOL.ask).slice(0, 2), w = shuffle(POOL.walk).slice(0, 2);
      var all = shuffle(g.map(function (x) { return [x, 'good']; }).concat(a.map(function (x) { return [x, 'ask']; }), w.map(function (x) { return [x, 'walk']; }), [[POOL.hidden, 'walk']]));
      var cols = shuffle(COLORS);
      return all.map(function (p, i) {
        var L = {}, s = p[0]; for (var k in s) L[k] = s[k];
        L.cat = p[1]; L.flag = L.flag || []; L.i = i; L.color = cols[i % cols.length];
        L.tint = L.panel ? shadeHex(L.color, L.color === '#eeeeea' ? -0.12 : 0.16) : null;
        L.name = L.year + ' ' + KIND[L.k];
        return L;
      });
    }
    function shadeHex(hex, f) {
      var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
      function c(v) { v = f < 0 ? v * (1 + f) : v + (255 - v) * f; return Math.max(0, Math.min(255, Math.round(v))); }
      return '#' + ((1 << 24) + (c(r) << 16) + (c(g) << 8) + c(b)).toString(16).slice(1);
    }
    function priceTxt(L) { return (L.bid ? 'Current bid ' : '') + money(L.price); }
    function okText(L, id) {
      var inBook = L.price >= L.book[0] && L.price <= L.book[1];
      switch (id) {
        case 'price': return L.priceOk || (inBook ? 'The price is inside the book value range. That’s fair.' : L.price < L.book[0] ? 'It’s a little under book value. Nice, but not crazy.' : 'It’s a bit over book value. You can negotiate.');
        case 'book': return 'This is the guide range from sites like Kelley Blue Book. Use it to judge the price.';
        case 'miles': return 'The miles look reasonable for the car’s age.';
        case 'title': return L.title === 'Clean' ? 'A clean title means it was never declared a total loss.' : 'Look again.';
        case 'seller': return SELLER_OK[L.seller];
        case 'owners': return L.owners === 1 ? 'One owner is a good sign.' : 'A few owners is common on older cars. Not a problem by itself.';
        case 'records': return L.records === 'None' ? 'No records means unknowns. Ask about it.' : 'Records are a good sign.';
        case 'note': return 'Nothing worrying in what the seller says.';
        case 'photo1': return 'The paint matches and the gaps between the panels look even.';
        case 'photo2': return 'Nothing wrong in that photo.';
        case 'vin': return 'The report is information. Look at the listing itself.';
      }
      return 'That part looks fine.';
    }
    function vinLines(L) {
      var base = L.year >= 2019 ? 2020 : L.year + 1;
      var miles = L.vinMiles ? L.vinMiles : [base + ': ' + Math.round(L.miles * 0.35 / 100) * 100 + ' mi', (base + 2) + ': ' + Math.round(L.miles * 0.7 / 100) * 100 + ' mi', '2026: ' + L.miles.toLocaleString('en-US') + ' mi'];
      return [
        ['Owners: ' + L.owners, false],
        ['Accidents: ' + (L.vinAcc || 'None reported'), !!L.vinAcc],
        ['Title: ' + (L.vinTitle || (L.title === 'Rebuilt' ? 'REBUILT (salvage in 2022, passed inspection)' : 'Clean')), !!L.vinTitle],
        ['Odometer readings: ' + miles.join(', '), !!L.vinMiles],
        ['Service records: ' + (L.records === 'None' ? 'none on file' : L.records === 'Some' ? 'a few on file' : 'regular, on time'), false]
      ];
    }
    function stage2() {
      st.stage = 1; pills(); clearFb(); act.innerHTML = '';
      var LS = buildListings(), open = null, left = LS.length;
      main.innerHTML = '<div class="market-row"><div class="market-phone"><div class="market-notch"></div><div class="market-scr" id="mkscr"></div></div>' +
        '<div class="market-bins" id="mkbins">' + ['good', 'ask', 'walk'].map(function (k) { return '<button class="market-bin" data-k="' + k + '">' + PILE[k].icon + ' ' + PILE[k].name + ' <small>' + PILE[k].sub + '</small><small class="market-cnt" id="mkc-' + k + '"></small></button>'; }).join('') + '</div></div>';
      var scr = document.getElementById('mkscr'), bins = [].slice.call(document.querySelectorAll('.market-bin'));
      function zones() { return bins.map(function (b) { return { el: b, key: b.dataset.k }; }); }
      bins.forEach(function (b) { b.onclick = function () { if (!open) { say('Open a listing first (tap it), or drag a listing by its ⠿ handle onto a pile.'); return; } if (open.sorted) return; sortIt(open, b.dataset.k); }; });
      function counts() { ['good', 'ask', 'walk'].forEach(function (k) { var n = LS.filter(function (L) { return L.sorted && L.cat === k; }).length; document.getElementById('mkc-' + k).textContent = n ? 'In this pile: ' + n : ''; }); }
      function feed() {
        open = null; bins.forEach(function (b) { b.disabled = false; });
        scr.innerHTML = '<div class="market-app">🚗 CarFinder <small>Used cars near you</small></div>';
        LS.forEach(function (L) {
          var c = document.createElement('div'); c.className = 'market-card' + (L.sorted ? ' sorted' : ''); c.id = 'mkcard' + L.i;
          c.innerHTML = '<div class="market-thumb"></div><div class="market-cinfo"><b>' + priceTxt(L) + '</b>' + ui.esc(L.name) + '<br><small>' + L.miles.toLocaleString('en-US') + ' mi · ' + L.seller + '</small>' +
            (L.sorted ? '<br><span class="market-pile">' + PILE[L.cat].icon + ' ' + PILE[L.cat].name + '</span>' : '') + '</div>' +
            (L.sorted ? '' : '<div class="market-handle" aria-label="Drag this listing to a pile" data-ghost-of="#mkcard' + L.i + '">⠿</div>');
          c.querySelector('.market-thumb').appendChild(carSvg({ type: ART_OF[L.k], color: L.color, panel: L.panel, tint: L.tint, gaps: L.gaps }));
          c.addEventListener('click', function (e) { if (e.target.closest('.market-handle')) return; detail(L); });
          scr.appendChild(c);
          var h = c.querySelector('.market-handle');
          if (h) htmlDrag(h, zones, function (k) { sortIt(L, k); }, function () { detail(L); });
        });
        if (left) setStep('Tap a listing to look at it. ' + left + ' left to sort.', all(scr, '.market-card:not(.sorted)'));
        if (!left) { var d = document.createElement('div'); d.style.cssText = 'padding:14px;text-align:center;font-weight:800;color:#0a7a45'; d.textContent = 'All listings sorted!'; scr.appendChild(d); }
      }
      function detail(L, flagMode) {
        open = L; L.flagging = !!flagMode;
        var h = '<div class="market-det' + (flagMode ? ' market-flag' : '') + '"><div class="market-app"><button class="market-back" id="mkback">‹ Back</button>' + (flagMode ? '<small>Tap the clue</small>' : '<small>' + ui.esc(L.seller) + '</small>') + '</div>' +
          '<div class="market-photos"><button class="market-photo" data-c="photo1"><span>Photo 1</span></button>' + (L.photo2 ? '<button class="market-photo" data-c="photo2"><span>' + ui.esc(L.photo2Cap) + '</span></button>' : '') + '</div>' +
          '<div class="market-big"><b>' + priceTxt(L) + '</b><div>' + ui.esc(L.name) + '</div></div>';
        var rows = [['price', L.bid ? 'Current bid' : 'Price', priceTxt(L)], ['book', 'Book value', money(L.book[0]) + ' to ' + money(L.book[1]) + (L.bookNote ? ' (' + L.bookNote + ')' : '')],
          ['miles', 'Mileage', L.miles.toLocaleString('en-US') + ' miles'], ['title', 'Title', L.title], ['seller', 'Seller', L.seller], ['owners', 'Owners', String(L.owners)],
          ['records', 'Records', L.records], ['note', 'Seller says', '“' + L.note + '”']];
        h += rows.map(function (r) { return '<button class="market-fact" data-c="' + r[0] + '"><span>' + r[1] + '</span><em>' + ui.esc(r[2]) + '</em></button>'; }).join('');
        h += '<button class="market-vinbtn" id="mkvin">🔎 Run VIN history report</button><div id="mkrep"></div></div>';
        scr.innerHTML = h; scr.scrollTop = 0;
        var ph = scr.querySelectorAll('.market-photo');
        ph[0].insertBefore(carSvg({ type: ART_OF[L.k], color: L.color, panel: L.panel, tint: L.tint, gaps: L.gaps }), ph[0].firstChild);
        if (ph[1]) ph[1].insertBefore(detailSvg(L.photo2), ph[1].firstChild);
        document.getElementById('mkback').onclick = function () { if (L.flagging) { say('First tap the clue in this listing that made you choose that pile.'); return; } feed(); };
        document.getElementById('mkvin').onclick = function () { runVin(L); };
        if (L.vinRun) runVin(L, true);
        [].forEach.call(scr.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { if (L.flagging) tapClue(L, b.dataset.c, b); }; });
        bins.forEach(function (b) { b.disabled = !!L.sorted; });
        if (!flagMode && !L.sorted) setStep('Look it over, then tap a pile: <b>Good deal</b>, <b>Ask questions</b> or <b>Walk away</b>.', bins.concat([byId('mkvin')]));
        else if (!flagMode && left) setStep('This one is sorted. Tap <b>‹ Back</b>.', [byId('mkback')]);
      }
      function runVin(L, quiet) {
        L.vinRun = true; var r = document.getElementById('mkrep'); if (!r) return;
        r.innerHTML = '<div class="market-rep"><h5>VEHICLE HISTORY REPORT · VIN ending ' + (1000 + L.i * 1371 % 9000) + '</h5><ul>' +
          vinLines(L).map(function (l, i) { return '<li class="' + (l[1] ? 'bad' : '') + '" style="animation-delay:' + (quiet ? 0 : i * 0.25) + 's">' + ui.esc(l[0]) + '</li>'; }).join('') + '</ul></div>';
        var b = document.getElementById('mkvin'); if (b) b.style.display = 'none';
        if (!quiet && CC.simFx) CC.simFx.sfx.click();
      }
      function burn(L) {
        var o = document.createElement('div'); o.className = 'market-burn';
        o.innerHTML = '<b>YOU GOT BURNED</b><p style="margin:16px 10px 0;font-size:17px">' + money(L.burn) + ' gone on a car you should have walked away from.</p>';
        for (var i = 0; i < 12; i++) { var e = document.createElement('i'); e.textContent = '💸'; e.style.left = rint(5, 85) + '%'; e.style.top = rint(55, 90) + '%'; e.style.setProperty('--dx', rint(-80, 80) + 'px'); e.style.setProperty('--r', rint(-60, 60) + 'deg'); e.style.animationDelay = (i * 0.08) + 's'; o.appendChild(e); }
        var ph = scr.parentNode; ph.appendChild(o);
        if (CC.simFx) CC.simFx.noise(0.8, 0.4, 700);
        setTimeout(function () { o.remove(); }, RM ? 1800 : 2600);
      }
      function sortIt(L, k) {
        if (L.sorted) return;
        L.sorted = true; L.put = k; left--; counts();
        if (k === L.cat) {
          if (CC.simFx) CC.simFx.sfx.clip();
          if (L.cat === 'good') { detail(L); say('<b>✓ Good deal.</b> ' + L.why, 'good'); afterOne(); return; }
          say('<b>✓ Right pile: ' + PILE[L.cat].name + '.</b> Now prove it: tap the ' + (L.cat === 'walk' ? 'red flag' : 'thing you’d ask about') + ' in the listing.', 'good');
        } else {
          miss();
          if (L.cat === 'good') {
            detail(L); say('<b>✗ Not ' + PILE[k].name + '.</b> This one is a good deal. ' + L.why + '<div class="rightans">Right pile: ' + PILE.good.icon + ' Good deal.</div>', 'bad');
            afterOne(); return;
          }
          if (k === 'good' && L.cat === 'walk') burn(L);
          say('<b>✗ Not ' + PILE[k].name + '.</b> ' + (L.cat === 'walk' ? 'This listing has a red flag, so you walk away.' : 'Something here needs checking before you buy, but it isn’t a deal-breaker.') +
            '<div class="rightans">Right pile: ' + PILE[L.cat].icon + ' ' + PILE[L.cat].name + '. Now find the ' + (L.cat === 'walk' ? 'red flag' : 'thing to ask about') + ': tap it in the listing.' + (L.hidden && !L.vinRun ? ' Tip: run the VIN report.' : '') + '</div>', 'bad');
        }
        L.tries = 0; detail(L, true);
        setStep('Tap the ' + (L.cat === 'walk' ? '<b>red flag</b>' : '<b>thing you’d ask the seller about</b>') + ' in this listing (a photo or a line).', all(scr, '.market-fact, .market-photo'));
      }
      function tapClue(L, id, el) {
        if (id === 'vin') return;
        if (L.flag.indexOf(id) >= 0) {
          L.flagging = false; el.classList.add('hit'); scr.querySelector('.market-det').classList.remove('market-flag');
          if (L.hidden && !L.vinRun) runVin(L);
          if (CC.simFx) CC.simFx.sfx.clip();
          say('<b>✓ Found it.</b> ' + L.why, 'good'); afterOne(); return;
        }
        L.tries++; miss(); el.classList.add('miss');
        if (L.tries >= 2) {
          L.flagging = false; scr.querySelector('.market-det').classList.remove('market-flag');
          var right = scr.querySelector('[data-c="' + L.flag[0] + '"]'); if (right) { right.classList.add('hit'); right.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }
          if (L.hidden) runVin(L);
          say('<b>✗ Not that one.</b> ' + okText(L, id) + '<div class="rightans">The clue is highlighted. ' + L.why + '</div>', 'bad'); afterOne(); return;
        }
        say('<b>✗ Not that one.</b> ' + okText(L, id) + '<div class="rightans">Hint: ' + L.hint + '</div>', 'bad');
      }
      function afterOne() {
        bins.forEach(function (b) { b.disabled = true; });
        if (left > 0) { act.innerHTML = '<button class="btn" id="mkfeed">‹ Back to the listings</button>'; document.getElementById('mkfeed').onclick = function () { act.innerHTML = ''; clearFb(); feed(); scr.scrollTop = 0; }; var bk = document.getElementById('mkback'); if (bk) bk.onclick = function () { act.innerHTML = ''; clearFb(); feed(); }; setStep('Read why, then tap <b>‹ Back</b> for the next listing. ' + left + ' left.', [byId('mkback'), byId('mkfeed')]); return; }
        var bk2 = document.getElementById('mkback'); if (bk2) bk2.onclick = function () { feed(); };
        setStep('All listings sorted!');
        fb.innerHTML += '<div class="msg good"><b>Red flags to remember:</b> price way too good, title not in the seller’s name, salvage title not mentioned, no mechanic allowed, flood signs, miles that don’t match. Always run the VIN history report.</div>';
        nextBtn('Next: supply and demand', stage3);
      }
      feed(); counts();
    }

    /* ================= 3. Supply and demand ================= */
    var NEWS = [
      { t: 'A big factory opens in town. Hundreds of new workers need cars to get there.', k: 'b', dir: 1, why: 'New workers who need cars means more buyers. More buyers than cars pushes prices up.' },
      { t: 'A rental car company sells 300 of its used cars all at once.', k: 'c', dir: 1, why: 'Hundreds of extra cars for sale means more supply. Lots of cars and the same buyers pushes prices down.' },
      { t: 'A parts shortage slows the car factories, so fewer people trade in their old cars. Fewer used cars come up for sale.', k: 'c', dir: -1, why: 'Fewer used cars for sale means less supply. More buyers than cars pushes prices up.' },
      { t: 'The biggest employer in town closes, and many families move away.', k: 'b', dir: -1, why: 'Families moving away means fewer buyers. Lots of cars and fewer buyers pushes prices down.' }
    ];
    function stage3() {
      st.stage = 2; pills(); clearFb(); act.innerHTML = '';
      var news = shuffle(NEWS).slice(0, 3), ni = 0, base = rint(110, 140) * 100, B = 6, C = 6;
      function price(b, c) { return r100(base * Math.pow(b / c, 0.55)); }
      main.innerHTML = '<div id="mknews"></div><div class="simwrap market-light"><svg class="sim" id="mkm" viewBox="0 0 1000 470" aria-label="A used-car lot with cars for sale, buyers, and a price sign"></svg></div>' +
        '<div class="market-sliders"><div class="market-sl"><label for="mksb"><span>🧍 Buyers (demand)</span><span id="mkbv"></span></label><input type="range" id="mksb" min="1" max="12" step="1"></div>' +
        '<div class="market-sl"><label for="mksc"><span>🚗 Cars for sale (supply)</span><span id="mkcv"></span></label><input type="range" id="mksc" min="1" max="12" step="1"></div></div>';
      var svg = document.getElementById('mkm'), sb = document.getElementById('mksb'), sc = document.getElementById('mksc');
      mk('rect', { width: 1000, height: 470, fill: '#dcecf8' }, svg);
      mk('rect', { y: 200, width: 1000, height: 270, fill: '#b9bcc2' }, svg);
      txt(svg, 230, 236, 'CARS FOR SALE', { 'font-size': 22, 'font-weight': 900, fill: '#1c2030', 'letter-spacing': 1 });
      txt(svg, 770, 236, 'BUYERS', { 'font-size': 22, 'font-weight': 900, fill: '#1c2030', 'letter-spacing': 1 });
      var sign = mk('g', {}, svg);
      mk('rect', { x: 340, y: 20, width: 320, height: 150, rx: 14, fill: '#fff', stroke: '#1c2030', 'stroke-width': 5 }, sign);
      txt(sign, 500, 56, 'Typical used-car price', { 'font-size': 20, fill: '#444' });
      var ptx = txt(sign, 500, 116, '', { 'font-size': 52, 'font-weight': 900, fill: '#0a7a45' });
      var parr = txt(sign, 500, 154, '', { 'font-size': 20, 'font-weight': 800, fill: '#444' });
      var lot = mk('g', {}, svg), ppl = mk('g', {}, svg);
      function carGlyph(g, x, y, col) { mk('path', { d: 'M ' + (x - 34) + ',' + (y + 10) + ' L ' + (x - 30) + ',' + (y - 6) + ' L ' + (x - 14) + ',' + (y - 8) + ' L ' + (x - 6) + ',' + (y - 22) + ' L ' + (x + 16) + ',' + (y - 22) + ' L ' + (x + 24) + ',' + (y - 8) + ' L ' + (x + 34) + ',' + (y - 4) + ' L ' + (x + 34) + ',' + (y + 10) + ' Z', fill: col, stroke: '#222', 'stroke-width': 2 }, g); mk('circle', { cx: x - 18, cy: y + 10, r: 8, fill: '#1b1c20' }, g); mk('circle', { cx: x + 18, cy: y + 10, r: 8, fill: '#1b1c20' }, g); }
      function person(g, x, y, col) { mk('circle', { cx: x, cy: y - 26, r: 11, fill: '#c98f63' }, g); mk('path', { d: 'M ' + (x - 15) + ',' + (y + 14) + ' Q ' + (x - 15) + ',' + (y - 12) + ' ' + x + ',' + (y - 12) + ' Q ' + (x + 15) + ',' + (y - 12) + ' ' + (x + 15) + ',' + (y + 14) + ' Z', fill: col }, g); }
      function draw(pop) {
        lot.innerHTML = ''; ppl.innerHTML = '';
        for (var i = 0; i < C; i++) { var g = mk('g', {}, lot); carGlyph(g, 70 + (i % 4) * 106, 290 + Math.floor(i / 4) * 64, COLORS[i % COLORS.length]); if (pop && !RM && i === C - 1) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); }
        for (var j = 0; j < B; j++) { var h = mk('g', {}, ppl); person(h, 620 + (j % 6) * 62, 300 + Math.floor(j / 6) * 80, ['#2f5d9e', '#9e2a2b', '#4f6b4a', '#7a4fa0', '#b8925a', '#33363d'][j % 6]); }
        var p = price(B, C), p0 = price(6, 6);
        ptx.textContent = money(p); ptx.setAttribute('fill', p > p0 ? '#b0101e' : p < p0 ? '#0a7a45' : '#1c2030');
        parr.textContent = p > p0 ? '▲ higher than normal' : p < p0 ? '▼ lower than normal' : 'normal';
        document.getElementById('mkbv').textContent = B; document.getElementById('mkcv').textContent = C;
      }
      function moved() { var c = byId('mkchk'); if (c && (B !== 6 || C !== 6)) c.classList.add('cc-next'); }
      sb.oninput = function () { B = +sb.value; draw(); moved(); };
      sc.oninput = function () { C = +sc.value; draw(true); moved(); };
      function load() {
        B = 6; C = 6; sb.value = 6; sc.value = 6; draw();
        var n = news[ni];
        document.getElementById('mknews').innerHTML = '<div class="market-news"><small>LOCAL NEWS · ' + (ni + 1) + ' of ' + news.length + '</small>' + ui.esc(n.t) + ' ' + ui.sayBtn(n.t, 'Read') + '</div>';
        act.innerHTML = '<button class="btn primary" id="mkchk">Check</button>';
        document.getElementById('mkchk').onclick = check;
        setStep('Read the news. Move ONE slider, then tap <b>Check</b> below.', [sb, sc]);
      }
      function check() {
        var n = news[ni], d = { b: B - 6, c: C - 6 }, other = n.k === 'b' ? 'c' : 'b', nm = { b: 'buyers', c: 'cars for sale' };
        var ans = '<div class="rightans">' + (n.dir > 0 ? 'Move ' : 'Move ') + '<b>' + nm[n.k] + '</b> ' + (n.dir > 0 ? 'up' : 'down') + '. ' + n.why + '</div>';
        if (!d.b && !d.c) { say('Move a slider first: <b>Buyers</b> or <b>Cars for sale</b>.'); return; }
        if (d[other] && d[n.k]) { miss(); say('<b>✗ Change only one thing.</b> This news changes just one side of the market.' + ans, 'bad'); load(); return; }
        if (d[other]) { miss(); say('<b>✗ Wrong slider.</b> This story is about the number of <b>' + nm[n.k] + '</b>, not ' + nm[other] + '.' + ans, 'bad'); load(); return; }
        if ((d[n.k] > 0 ? 1 : -1) !== n.dir) { miss(); say('<b>✗ Other way.</b> Think: does this news add ' + nm[n.k] + ' or take them away?' + ans, 'bad'); load(); return; }
        if (Math.abs(d[n.k]) < 2) { say('Right direction. Move it a little more so the change shows.'); return; }
        var p = price(B, C), p0 = price(6, 6);
        if (CC.simFx) CC.simFx.sfx.clip();
        say('<b>✓ Yes.</b> ' + n.why + ' The price went from ' + money(p0) + ' to ' + money(p) + '.', 'good');
        ni++;
        if (ni < news.length) { act.innerHTML = '<button class="btn primary" id="mkn2">Next news story</button>'; document.getElementById('mkn2').onclick = function () { clearFb(); load(); }; }
        else { act.innerHTML = '<button class="btn primary" id="mkn2">Next: city or country?</button>'; document.getElementById('mkn2').onclick = function () { clearFb(); cityCountry(); }; }
        setStep('Tap <b>' + byId('mkn2').textContent + '</b> below.', [byId('mkn2')]);
      }
      load();
    }
    function cityCountry() {
      act.innerHTML = '';
      var phase = 'drag', tries = 0;
      main.innerHTML = '<div class="simwrap market-light"><svg class="sim" id="mkcc" viewBox="0 0 1000 520" aria-label="A busy city and a quiet country town"></svg></div><div id="mkwhy"></div>';
      var svg = document.getElementById('mkcc');
      function scene(x, city) {
        var g = mk('g', {}, svg);
        mk('rect', { x: x, y: 0, width: 490, height: 400, fill: city ? '#cfdff0' : '#d8ecf8' }, g);
        if (city) {
          [[20, 120, 70], [100, 60, 80], [190, 150, 60], [260, 40, 90], [360, 110, 70], [430, 170, 50]].forEach(function (b, i) { mk('rect', { x: x + b[0], y: b[1], width: b[2], height: 300 - b[1], fill: ['#7a8394', '#5d6677', '#8b93a3'][i % 3] }, g); for (var wy = b[1] + 16; wy < 280; wy += 34) for (var wx = b[0] + 10; wx < b[0] + b[2] - 14; wx += 22) mk('rect', { x: x + wx, y: wy, width: 10, height: 16, fill: '#f6e7a1', opacity: 0.8 }, g); });
          mk('rect', { x: x, y: 300, width: 490, height: 100, fill: '#4a4e57' }, g);
          for (var i = 0; i < 14; i++) { mk('circle', { cx: x + 20 + i * 34, cy: 332 + (i % 2) * 30, r: 9, fill: '#c98f63' }, g); mk('rect', { x: x + 12 + i * 34, y: 342 + (i % 2) * 30, width: 16, height: 22, rx: 6, fill: ['#2f5d9e', '#9e2a2b', '#4f6b4a', '#7a4fa0'][i % 4] }, g); }
          txt(g, x + 245, 32, 'BIG CITY', { 'font-size': 26, 'font-weight': 900, fill: '#1c2030' });
          txt(g, x + 245, 392, 'lots of people', { 'font-size': 18, fill: '#fff', 'font-weight': 700 });
        } else {
          mk('path', { d: 'M ' + x + ',260 Q ' + (x + 150) + ',220 ' + (x + 300) + ',250 T ' + (x + 490) + ',240 L ' + (x + 490) + ',400 L ' + x + ',400 Z', fill: '#9cc79a' }, g);
          mk('rect', { x: x + 60, y: 170, width: 120, height: 100, fill: '#a8322d' }, g); mk('path', { d: 'M ' + (x + 50) + ',172 L ' + (x + 120) + ',120 L ' + (x + 190) + ',172 Z', fill: '#6b2420' }, g);
          mk('rect', { x: x + 100, y: 220, width: 40, height: 50, fill: '#f4e3c0' }, g);
          mk('rect', { x: x + 300, y: 200, width: 90, height: 70, fill: '#e9e1d0' }, g); mk('path', { d: 'M ' + (x + 292) + ',202 L ' + (x + 345) + ',160 L ' + (x + 398) + ',202 Z', fill: '#6d5a48' }, g);
          for (var k = 0; k < 3; k++) { mk('circle', { cx: x + 230 + k * 120, cy: 320, r: 9, fill: '#c98f63' }, g); mk('rect', { x: x + 222 + k * 120, y: 330, width: 16, height: 22, rx: 6, fill: ['#2f5d9e', '#4f6b4a', '#b8925a'][k] }, g); }
          txt(g, x + 245, 32, 'COUNTRY TOWN', { 'font-size': 26, 'font-weight': 900, fill: '#1c2030' });
          txt(g, x + 245, 392, 'fewer people', { 'font-size': 18, fill: '#1c2030', 'font-weight': 700 });
        }
        var hit = mk('rect', { x: x, y: 0, width: 490, height: 400, fill: 'rgba(255,207,51,0)', class: 'market-hit', tabindex: 0, role: 'button', 'aria-label': city ? 'Big city' : 'Country town' }, svg);
        return hit;
      }
      var hits = { city: scene(0, true), country: scene(510, false) };
      mk('rect', { x: 0, y: 410, width: 1000, height: 110, fill: '#e4e0d6' }, svg);
      var tag = mk('g', { class: 'market-tag', tabindex: 0, role: 'button', 'aria-label': 'Higher prices tag' }, svg);
      mk('rect', { x: -130, y: -30, width: 260, height: 60, rx: 30, fill: '#b0101e', stroke: '#fff', 'stroke-width': 3 }, tag);
      txt(tag, 0, 9, '$$$' + NB + 'Higher' + NB + 'prices', { 'font-size': 24, 'font-weight': 900, fill: '#fff' });
      var T = { x: 500, y: 465 }, drag = null, sel = false;
      function place(x, y) { T.x = x; T.y = y; tag.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
      place(500, 465);
      function dragStep() { setStep('Used cars often cost more in one of these places. Drag the <b>$$$ Higher prices</b> tag onto it.', [tag]); }
      dragStep();
      function pt(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
      function over() { return T.y < 400 ? (T.x < 495 ? 'city' : T.x > 505 ? 'country' : null) : null; }
      tag.addEventListener('pointerdown', function (ev) { if (phase !== 'drag') return; ev.preventDefault(); var p = pt(ev); drag = { dx: p.x - T.x, dy: p.y - T.y, sx: p.x, sy: p.y, moved: false }; try { tag.setPointerCapture(ev.pointerId); } catch (e) {} });
      tag.addEventListener('pointermove', function (ev) { if (!drag) return; var p = pt(ev); if (Math.abs(p.x - drag.sx) + Math.abs(p.y - drag.sy) > 8) drag.moved = true; if (!drag.moved) return; place(p.x - drag.dx, p.y - drag.dy); var o = over(); hits.city.classList.toggle('near', o === 'city'); hits.country.classList.toggle('near', o === 'country'); });
      var up = function () { if (!drag) return; var dd = drag; drag = null; hits.city.classList.remove('near'); hits.country.classList.remove('near'); if (!dd.moved) { sel = !sel; tag.classList.toggle('sel', sel); svg.classList.toggle('market-picking', sel); if (sel) setStep('Now tap the place where prices are higher.', [hits.city, hits.country]); else dragStep(); return; } var o = over(); if (o) choose(o); else place(500, 465); };
      tag.addEventListener('pointerup', up); tag.addEventListener('pointercancel', up);
      ['city', 'country'].forEach(function (k) { hits[k].addEventListener('click', function () { if (sel && phase === 'drag') { sel = false; tag.classList.remove('sel'); svg.classList.remove('market-picking'); choose(k); } }); hits[k].addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && phase === 'drag') { e.preventDefault(); choose(k); } }); });
      tag.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = true; tag.classList.add('sel'); svg.classList.add('market-picking'); } });
      function choose(k) {
        if (k === 'country') {
          miss(); place(500, 465); dragStep();
          say('<b>✗ Not the country town.</b> Fewer people live there, so fewer people are shopping for cars. Less demand usually means lower prices.<div class="rightans">Try the big city: lots of people want cars there.</div>', 'bad');
          return;
        }
        phase = 'why'; place(245, 200); if (CC.simFx) CC.simFx.sfx.clip();
        say('<b>✓ The city.</b> Now: WHY are city prices higher?', 'good');
        var opts = shuffle([['demand', 'More people want to buy cars (more demand)'], ['sellers', 'More people are selling cars (more supply)'], ['built', 'Cars are built in cities']]);
        document.getElementById('mkwhy').innerHTML = '<div class="market-who"><b>Why?</b><div class="actions">' + opts.map(function (o) { return '<button class="btn" data-k="' + o[0] + '">🏙️ ' + o[1] + '</button>'; }).join('') + '</div></div>';
        function whyStep() { setStep('Why are city prices often higher? Pick a reason below the picture.', all(byId('mkwhy'), '[data-k]:not([disabled])')); }
        whyStep();
        [].forEach.call(document.querySelectorAll('#mkwhy [data-k]'), function (b) {
          b.onclick = function () {
            if (b.dataset.k === 'demand') {
              [].forEach.call(document.querySelectorAll('#mkwhy [data-k]'), function (x) { x.disabled = true; });
              say('<b>✓ Demand.</b> More people want cars in a city, and more buyers than cars pushes prices up.<div class="rightans">Heads up: your slides say city prices are higher because more people are selling. But more sellers means more supply, and that pushes prices DOWN. Think demand.</div>', 'good');
              nextBtn('Next: sell your old car', stage4); return;
            }
            miss(); b.disabled = true; tries++; whyStep();
            if (b.dataset.k === 'sellers') say('<b>✗ That’s the common mix-up.</b> More people selling means more cars for sale (more supply). More supply pushes prices DOWN, not up.' + (tries >= 2 ? '<div class="rightans">The answer: more people want to buy cars (more demand).</div>' : '<div class="rightans">Hint: think about the buyers.</div>'), 'bad');
            else say('<b>✗ No.</b> Where cars are built doesn’t set used-car prices. Buyers and sellers do.' + (tries >= 2 ? '<div class="rightans">The answer: more people want to buy cars (more demand).</div>' : '<div class="rightans">Hint: look at how many people live in the city.</div>'), 'bad');
          };
        });
      }
    }

    /* ================= 4. Selling your old car ================= */
    var JOBS = [
      ['Clean the car inside and out', true, 'A clean car looks cared for and sells faster.'],
      ['Gather the maintenance records', true, 'Records show the buyer the car was cared for.'],
      ['Price it with a guide like Kelley Blue Book', true, 'A guide tells you a fair private-sale price.'],
      ['Take good, clear photos', true, 'Good photos bring more buyers.'],
      ['Be honest about problems', true, 'Honesty builds trust and keeps you out of trouble.'],
      ['Meet buyers in a safe public place', true, 'A busy parking lot (some police stations have a safe-trade spot) is safer than your home.'],
      ['Sign over the title', true, 'The title moves ownership to the buyer.'],
      ['Write a bill of sale', true, 'A bill of sale is proof of the price, the date, and who bought it.'],
      ['Clear the check-engine light right before buyers come', false, 'That hides a problem. Be honest about problems instead.'],
      ['Have strangers come to your house at night', false, 'That isn’t safe. Meet in a safe public place in daylight.'],
      ['Skip the bill of sale: a handshake is fine', false, 'Without a bill of sale you have no proof of the sale. Always write one.'],
      ['Sign over the title before you get paid', false, 'Get paid first. The title is the car; once it’s signed over, the car is theirs.']
    ];
    function stage4() {
      st.stage = 3; pills(); clearFb(); act.innerHTML = '';
      var good = shuffle(JOBS.filter(function (j) { return j[1]; })).slice(0, 6), bad = shuffle(JOBS.filter(function (j) { return !j[1]; })).slice(0, 3);
      var chips = shuffle(good.concat(bad)), left = chips.length, sel = null;
      var priv = rint(60, 85) * 100, trade = r100(priv * rnd(0.72, 0.8)), carYear = rint(2012, 2015);
      main.innerHTML = '<div class="market-chips" id="mkchips"></div><div class="market-zones"><div class="market-zone" id="mkzyes" data-k="yes" role="button" tabindex="0"><h4>📋 Do it</h4></div><div class="market-zone" id="mkzno" data-k="no" role="button" tabindex="0"><h4>🚫 Don’t do it</h4></div></div><div id="mkcmp"></div>';
      var tray = document.getElementById('mkchips'), zy = document.getElementById('mkzyes'), zn = document.getElementById('mkzno');
      function zones() { return [{ el: zy, key: 'yes' }, { el: zn, key: 'no' }]; }
      function chipStep() { setStep('You’re selling your ' + carYear + ' hatchback yourself. Drag each job to <b>Do it</b> or <b>Don’t do it</b>. ' + left + ' left.', all(tray, '.market-chip')); }
      function zoneStep() { setStep('Now tap <b>Do it</b> or <b>Don’t do it</b>.', [zy, zn]); }
      chips.forEach(function (j, i) {
        var c = document.createElement('div'); c.className = 'market-chip'; c.id = 'mkchip' + i; c.textContent = j[0]; c.tabIndex = 0; c.setAttribute('role', 'button');
        tray.appendChild(c);
        htmlDrag(c, zones, function (k) { put(c, j, k); }, function () { if (sel) sel.c.classList.remove('sel'); sel = sel && sel.c === c ? null : { c: c, j: j }; if (sel) { c.classList.add('sel'); zoneStep(); } else chipStep(); });
        c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (sel) sel.c.classList.remove('sel'); sel = { c: c, j: j }; c.classList.add('sel'); zoneStep(); } });
      });
      chipStep();
      [zy, zn].forEach(function (z) { var f = function () { if (sel) { var s = sel; sel = null; s.c.classList.remove('sel'); put(s.c, s.j, z.dataset.k); } }; z.addEventListener('click', f); z.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
      function put(c, j, k) {
        if (c.dataset.lock) return;
        if ((k === 'yes') !== j[1]) {
          miss();
          say('<b>✗ ' + (j[1] ? 'You should do this one.' : 'Don’t do that.') + '</b> ' + j[2] + '<div class="rightans">It goes in ' + (j[1] ? '📋 Do it' : '🚫 Don’t do it') + '.</div>', 'bad');
          chipStep(); return;
        }
        c.dataset.lock = 1; c.classList.add(j[1] ? 'in' : 'out'); (k === 'yes' ? zy : zn).appendChild(c); left--;
        if (CC.simFx) CC.simFx.sfx.clip();
        say('<b>✓ ' + (j[1] ? 'Yes.' : 'Right, don’t.') + '</b> ' + j[2], 'good');
        if (!left) compare(); else chipStep();
      }
      function compare() {
        var gap = priv - trade;
        document.getElementById('mkcmp').innerHTML = '<div class="market-cmp" style="margin-top:12px">' +
          '<div class="market-opt"><h4>🏢 Trade it in at the dealer</h4><div class="market-big2">' + money(trade) + '</div><div class="market-bar"><i id="mkbt" style="background:#4ab0f5"></i></div>' +
          '<b>Effort:</b> about an hour, in one visit.<ul><li>The dealer does the paperwork.</li><li>The trade-in value comes off the price of the car you buy.</li><li>Fast and easy, but usually less money.</li></ul></div>' +
          '<div class="market-opt"><h4>🤝 Sell it yourself (private sale)</h4><div class="market-big2">' + money(priv) + '</div><div class="market-bar"><i id="mkbp" style="background:#3ecf8e"></i></div>' +
          '<b>Effort:</b> often days or weeks.<ul><li>All the jobs you just sorted: clean, records, price, photos, ads, calls, meetups.</li><li>You handle the title and the bill of sale.</li><li>More work, but usually more money.</li></ul></div></div>' +
          '<div class="msg good">Selling it yourself could get you about <b>' + money(gap) + ' more</b> here. The trade-in saves time and hassle.</div>';
        setTimeout(function () { var a = document.getElementById('mkbt'), b = document.getElementById('mkbp'); if (a) a.style.width = Math.round(trade / priv * 100) + '%'; if (b) b.style.width = '100%'; }, 60);
        clearFb();
        act.innerHTML = '<button class="btn primary" id="mkwho">Help two friends choose</button>';
        document.getElementById('mkwho').onclick = function () { act.innerHTML = ''; friends(); };
        setStep('Compare trade-in and selling it yourself. Then tap <b>Help two friends choose</b>.', [byId('mkwho')]);
      }
      function friends() {
        var F = shuffle([
          { n: 'Jordan', t: 'Jordan is buying a car from a dealer this Saturday, works two jobs, and wants it all done in one visit.', a: 'trade', why: 'Jordan has no time. A trade-in is one quick visit, the dealer does the paperwork, and the value comes off the new car’s price. Jordan gets less money, but saves days of work.' },
          { n: 'Sam', t: 'Sam has free weekends, has all the car’s records, and wants as much money as possible for college.', a: 'priv', why: 'Sam has time and wants the most money. A private sale usually brings more money, and Sam’s records help it sell.' }
        ]), fi = 0;
        var box2 = document.createElement('div'); box2.id = 'mkfr'; document.getElementById('mkcmp').appendChild(box2);
        function one() {
          var f = F[fi], tries = 0;
          box2.innerHTML = '<div class="market-who"><b>' + f.n + '</b>: ' + ui.esc(f.t) + ' ' + ui.sayBtn(f.t, 'Read') + '<div class="actions"><button class="btn" data-k="trade">🏢 Trade it in</button><button class="btn" data-k="priv">🤝 Sell it privately</button></div></div>';
          box2.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' });
          function friendStep() { setStep('Which is better for ' + f.n + '? Pick a button under the story.', all(box2, '[data-k]:not([disabled])')); }
          friendStep();
          [].forEach.call(box2.querySelectorAll('[data-k]'), function (b) {
            b.onclick = function () {
              if (b.dataset.k !== f.a) { miss(); tries++; b.disabled = true; friendStep(); say('<b>✗ Not the best fit.</b> ' + (f.a === 'trade' ? 'A private sale takes days of ads, calls and meetups. ' + f.n + ' doesn’t have that time.' : 'A trade-in is fast, but it usually pays less. ' + f.n + ' has time and wants the most money.') + '<div class="rightans">' + f.why + '</div>', 'bad'); return; }
              [].forEach.call(box2.querySelectorAll('[data-k]'), function (x) { x.disabled = true; });
              say('<b>✓ Yes.</b> ' + f.why, 'good'); fi++;
              if (fi < F.length) { act.innerHTML = '<button class="btn primary" id="mkf2">Next friend</button>'; document.getElementById('mkf2').onclick = function () { act.innerHTML = ''; clearFb(); one(); }; setStep('Read why, then tap <b>Next friend</b> below.', [byId('mkf2')]); }
              else nextBtn('See my score', finish);
            };
          });
        }
        one();
      }
    }

    /* ================= End ================= */
    function finish() {
      st.stage = 4; pills();
      var pct = Math.max(0, 100 - st.mistakes * 4);
      ui.setBest('sim:market', pct); if (!st.mistakes) ui.confetti();

      var recap = [
        'Price ladder: invoice &lt; fair purchase price &lt; asking price &lt; MSRP. Aim for the fair purchase price.',
        'Clean title = never a total loss. Salvage = insurance called it a total loss. Rebuilt = salvage, fixed and inspected: cheaper, harder to insure and resell.',
        'Always run the VIN history report and get a pre-purchase inspection.',
        'Walk away from: a too-good price, a title not in the seller’s name, a hidden salvage title, no mechanic allowed, flood signs, miles that don’t match.',
        'More buyers than cars = higher prices. More cars than buyers = lower prices. Cities often cost more because of more demand.',
        'Trade-in: fast and easy, less money. Private sale: more work, more money. Clean it, records, price guide, photos, honesty, safe place, sign the title, bill of sale.'
      ];
      main.innerHTML = '<div class="card inner"><div class="market-score">' + pct + '%</div><div>Mistakes: <b>' + st.mistakes + '</b> (price words ' + st.per[0] + ', listings ' + st.per[1] + ', market ' + st.per[2] + ', selling ' + st.per[3] + ')</div>' +
        '<h3 style="margin:14px 0 6px">Remember</h3><ul class="market-recap">' + recap.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' +
        ui.sayBtn('Your score: ' + pct + ' percent. Mistakes: ' + st.mistakes + '. ' + recap.map(plain).join(' '), 'Read') + '</div>';
      clearFb();
      act.innerHTML = '<button class="btn primary" id="mkagain">Do it again</button>';
      document.getElementById('mkagain').onclick = function () { ui.stopTalk(); start(); box.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); };
      setStep('Read your score, or tap <b>Do it again</b>.', [byId('mkagain')]);
    }

    function start() { st = { stage: 0, mistakes: 0, per: [0, 0, 0, 0] }; showStats(); stage1(); }
    start();
  };
})();
