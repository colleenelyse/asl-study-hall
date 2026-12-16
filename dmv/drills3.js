/* Four more practice games for the permit course (asl.cool/dmv), 2026-12-09, approved by Colleen. All drawn in code.
   #/bus    Who Must Stop?     tap every car that must stop for the school bus (two-lane vs four-lane), plus bus and railroad questions.
   #/truck  Truck No-Zones     tap every car the truck driver can't see, plus sharing-the-road questions.
   #/next   What Happens Next? short cases: suspension, revocation, cancellation, denial, and how long.
   #/car    Car Check          tap the part, then answer what the law says it must do.
   Every answer comes from a lesson line (handbook pages shown). Practice only, no timer. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lesson(r) {
    var D = window.PERMIT || { units: [] }, U = (D.units || []).filter(function (x) { return x.id === r[0]; })[0], s = U && U.screens && U.screens[r[1]];
    return s ? '<div class="src">📖 Rules of the Road' + (s.page ? ', page ' + esc(s.page) : '') + ' · <a href="#/u/' + r[0] + '/' + r[1] + '">' + esc(s.title) + '</a></div>' : '';
  }
  function did(k) { if (window.BADGE) window.BADGE.did(k); }
  function css() {
    if (document.getElementById('dr3css')) return;
    var st = document.createElement('style'); st.id = 'dr3css';
    st.textContent = '.dr3 svg.pic{width:100%;display:block;border-radius:14px;margin:0 auto}.dr3 .opts{display:grid;gap:8px;margin-top:10px}' +
      '.dr3 .tapnow{background:var(--warnbg);color:var(--warnink);border-radius:10px;padding:8px 12px;font-weight:700;margin:0 0 8px}' +
      '.dr3 .tc{cursor:pointer}.dr3 .ring{fill:none;stroke-width:5;display:none}.dr3 .tc.on .ring{display:block;stroke:#a685f2}.dr3 .tc.right .ring{display:block;stroke:#3ecf7a}.dr3 .tc.wrong .ring{display:block;stroke:#f2668b}.dr3 .tc.miss .ring{display:block;stroke:#f5c537;stroke-dasharray:8 6}' +
      '.dr3 .smk{display:grid;gap:6px}.dr3 .smline{display:flex;gap:10px;align-items:flex-start;text-align:left;width:100%;background:var(--card2);color:inherit;border:2px solid var(--line);border-radius:12px;padding:10px 12px;font:inherit;font-size:1.05em;cursor:pointer}' +
      '.dr3 .smline .smi{font-size:1.3em;line-height:1.2}.dr3 .smline.on{border-color:#a685f2;background:#a685f222}.dr3 .smline.right{border-color:#3ecf7a;background:#3ecf7a22}.dr3 .smline.wrong{border-color:#ff6b6b;background:#ff6b6b18}.dr3 .smline.miss{border-color:#f5c537;border-style:dashed}' +
      '.dr3 .smwhy{margin:-2px 0 4px 40px;padding:6px 10px;border-left:4px solid #f5c537;font-size:.95em}.dr3 .smwhy.okline{border-left-color:#ff6b6b}' +
      '.dr3 .case{background:var(--card2);border:2px solid var(--line);border-left:8px solid var(--yellow);border-radius:12px;padding:14px 16px;font-size:1.1em;margin-bottom:6px}' +
      '.dr3 .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin-top:8px}.dr3 .tile{background:var(--card2);border:2px solid var(--line);border-radius:12px;padding:10px;text-align:left;color:var(--ink);font:inherit;cursor:pointer}.dr3 .tile.on{border-color:var(--purple);background:rgba(166,133,242,.18)}.dr3 .tile.right{border-color:var(--green)}.dr3 .tile.wrong{border-color:#f2668b}.dr3 .tile.miss{border-style:dashed;border-color:var(--yellow)}' +
      '.dr3 .needs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px;position:sticky;top:0;z-index:2;background:var(--card);padding:6px 0}.dr3 .need{border:2px solid var(--line);border-radius:999px;padding:5px 10px;font-weight:700;font-size:14px}.dr3 .need.got{border-color:var(--green);background:rgba(62,207,122,.16)}' +
      '.dr3 .packcols{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:640px){.dr3 .packcols{grid-template-columns:1fr}}.dr3 .packcols h4{margin:4px 0}.dr3 .packcols .tiles{grid-template-columns:1fr}.dr3 .pe{font-size:1.3em}.dr3 .inbag{border-color:var(--purple)}.dr3 .counts{display:block;margin-top:4px;font-size:13px;font-weight:700}.dr3 .counts.cy{color:#3ecf7a}.dr3 .counts.cn{color:#f2668b}.dr3 .bclinks{margin-top:8px;padding:8px 10px;border-radius:10px;background:var(--card2)}' +
      '.dr3 .pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:560px){.dr3 .pair{grid-template-columns:1fr}}.dr3 .pk{position:relative;display:flex;flex-direction:column;gap:6px;background:var(--card2);border:3px solid var(--line);border-radius:14px;padding:6px;color:var(--ink);font:inherit;cursor:pointer;text-align:left}.dr3 .pk:hover{border-color:var(--purple)}.dr3 .pk img{width:100%;border-radius:10px;display:block;background:#6a9a5a}.dr3 .pk .pc{font-weight:700;padding:0 4px 4px}.dr3 .pk .pl{position:absolute;left:12px;top:12px;background:#12142a;color:#fff;border-radius:999px;width:30px;height:30px;display:grid;place-items:center;font-weight:900}.dr3 .pk.right{border-color:#3ecf7a;background:#3ecf7a22}.dr3 .pk.wrong{border-color:#f2668b;opacity:.75}' +
      '.dr3 .spot{fill:rgba(255,255,255,.12);stroke:#fff;stroke-width:2.5;stroke-dasharray:5 4}.dr3 .spot.right{fill:rgba(62,207,122,.45);stroke:#3ecf7a;stroke-dasharray:none}.dr3 .spot.wrong{fill:rgba(242,102,139,.45);stroke:#f2668b;stroke-dasharray:none}';
    document.head.appendChild(st);
  }
  function frame(main, title, i, n) {
    var lab = window.CHAL && window.CHAL.on ? window.CHAL.label(title) : title + ' · ' + (i + 1) + ' of ' + n;
    main.innerHTML = '<div class="card dr3"><div class="top"><span>' + lab + '</span><button class="spk noprint" title="Read aloud" aria-label="Read aloud" data-say="dread">🔊</button></div><div id="dread"><div id="dv"></div><div id="dq"></div></div></div>';
  }
  function nextBtn(main, last, go) {
    if (window.CHAL && window.CHAL.on) return window.CHAL.next(main, go);   // Final Challenge (app.js) takes over the Next button
    var d = document.createElement('div'); d.className = 'row'; d.style.marginTop = '10px';
    d.innerHTML = '<span class="grow"></span><button class="btn main">' + (last ? 'See my score' : 'Next ➜') + '</button>';
    main.querySelector('.card').appendChild(d); d.querySelector('button').onclick = go;
  }
  function score(main, icon, right, n, msg, again, back) {
    main.innerHTML = '<div class="card dr3"><h2>' + icon + ' ' + right + ' of ' + n + '</h2><p>' + (right === n ? msg : 'Play again until you get them all. The order changes every time.') + '</p>' +
      '<div class="row"><a class="btn main" href="' + again + '?' + Date.now() + '">Play again</a>' + (back ? '<a class="btn" href="' + back[0] + '">' + back[1] + '</a>' : '') + '<a class="btn" href="#/">🏠 Course</a></div></div>';
  }
  function ask(main, o, done) {   // choices[0] is right; shown shuffled
    var ch = o.order || shuffle(o.choices.map(function (c, k) { return k; }));
    main.querySelector('#dq').innerHTML = '<p><b>' + esc(o.q) + '</b></p><div class="opts">' + ch.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(o.choices[k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
    main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
      var k = +b.getAttribute('data-k'), ok = k === 0;
      main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-k') === 0) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      done(ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(o.choices[0])) + '</b><div>' + esc(o.rule) + '</div>' + (!ok && window.PERMIT_MISS && window.PERMIT_MISS(o.ref, o.q + ' ' + o.choices[0] + ' ' + o.rule) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + (o.links ? BCLINKS : '') + lesson(o.ref));
    }; });
  }
  function fb(main, ok, html) { main.querySelector('#dfb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '">' + html + '</div>'; }
  // a car seen from above, pointing up (rot 0) or down (180); tappable when must is given
  function carTop(x, y, rot, color, must, k) {
    var g = '<rect x="-15" y="-24" width="30" height="48" rx="7" fill="' + color + '" stroke="#fff" stroke-width="2"/><rect x="-11" y="-18" width="22" height="10" rx="2" fill="#2a2d33"/><rect x="-11" y="10" width="22" height="7" rx="2" fill="#2a2d33"/>';
    return '<g class="tc" tabindex="0" role="button" data-kbd aria-label="Car ' + (k + 1) + '" data-k="' + k + '" data-m="' + (must ? 1 : 0) + '" transform="translate(' + x + ',' + y + ') rotate(' + rot + ')"><circle class="ring" r="34"/>' + g + '<rect x="-30" y="-36" width="60" height="72" fill="transparent"/></g>';
  }
  // tap every car that matches; Check grades it
  function tapCars(main, svgHtml, prompt, explain, ref, done) {
    main.querySelector('#dv').innerHTML = '<div class="tapnow">👆 ' + prompt + ' Then tap Check.</div>' + svgHtml + '<div class="row" style="margin-top:8px"><span class="grow"></span><button class="btn main" id="tchk">Check</button></div><div id="dfb"></div>';
    var cars = main.querySelectorAll('#dv .tc');
    cars.forEach(function (c) { c.onclick = function () { if (!main.querySelector('#tchk')) return; c.classList.toggle('on'); }; });
    main.querySelector('#tchk').onclick = function () {
      this.parentNode.remove(); var ok = true;
      cars.forEach(function (c) { var on = c.classList.contains('on'), m = c.getAttribute('data-m') === '1'; c.classList.remove('on');
        if (on && m) c.classList.add('right'); else if (on && !m) { c.classList.add('wrong'); ok = false; } else if (!on && m) { c.classList.add('miss'); ok = false; }
        var rot = +((/rotate\(([-\d.]+)\)/.exec(c.getAttribute('transform')) || [0, 0])[1]), sym = c.classList.contains('right') ? '✓' : c.classList.contains('wrong') ? '✗' : c.classList.contains('miss') ? '!' : '';
        if (sym) c.insertAdjacentHTML('beforeend', '<g transform="rotate(' + (-rot) + ')"><circle cx="24" cy="-26" r="13" fill="#12142a" stroke="#fff" stroke-width="2"/><text x="24" y="-20" text-anchor="middle" font-family="Arial" font-size="17" font-weight="900" fill="#fff">' + sym + '</text></g>'); });
      done(ok, '<b>' + (ok ? '✅ Exactly right!' : '❌ Not quite. Green = right, red = wrong, dashed yellow = you missed it.') + '</b><div>' + explain + '</div>' + lesson(ref));
    };
  }

  // ===================== 🚌 Who Must Stop? =====================
  var BUSR = ['special-stops', 4];
  function busSvg(four, cars) {
    var G = '<rect width="400" height="600" fill="#6a9a5a"/>';
    if (four) G += '<rect x="80" width="240" height="600" fill="#4a4e57"/><line x1="197" y1="0" x2="197" y2="600" stroke="#f5c537" stroke-width="3"/><line x1="203" y1="0" x2="203" y2="600" stroke="#f5c537" stroke-width="3"/><line x1="140" y1="0" x2="140" y2="600" stroke="#fff" stroke-width="3" stroke-dasharray="20 16"/><line x1="260" y1="0" x2="260" y2="600" stroke="#fff" stroke-width="3" stroke-dasharray="20 16"/>';
    else G += '<rect x="140" width="120" height="600" fill="#4a4e57"/><line x1="200" y1="0" x2="200" y2="600" stroke="#f5c537" stroke-width="3" stroke-dasharray="20 16"/>';
    var bx = four ? 290 : 230;
    G += '<g transform="translate(' + bx + ',290)"><rect x="-22" y="-70" width="44" height="140" rx="6" fill="#f5b800" stroke="#222" stroke-width="2"/><rect x="-16" y="-60" width="32" height="14" rx="2" fill="#2a2d33"/>' +
      '<circle cx="-14" cy="-66" r="5" fill="#ff2a2a"/><circle cx="14" cy="-66" r="5" fill="#ff2a2a"/><circle cx="-14" cy="66" r="5" fill="#ff2a2a"/><circle cx="14" cy="66" r="5" fill="#ff2a2a"/>' +
      '<line x1="-22" y1="-40" x2="-40" y2="-40" stroke="#222" stroke-width="3"/><polygon points="-46,-50 -38,-50 -32,-44 -32,-36 -38,-30 -46,-30 -52,-36 -52,-44" fill="#c8102e" stroke="#fff" stroke-width="2"/>' +
      '<text y="10" text-anchor="middle" font-family="Arial" font-size="11" font-weight="900" fill="#222" transform="rotate(-90)">SCHOOL BUS</text></g>';
    G += cars.join('');
    return '<svg class="pic" viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg" style="max-width:380px">' + G + '</svg>';
  }
  function busRound(four) {
    // spots: [x, y, rot, must]
    var nb = four ? [[290, 450], [290, 545], [230, 430], [230, 530]] : [[230, 450], [230, 545]],
      sb = four ? [[170, 150], [170, 50], [110, 130], [110, 35]] : [[170, 150], [170, 50]];
    nb = shuffle(nb).slice(0, four ? 2 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2));
    sb = shuffle(sb).slice(0, four ? 1 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 2));
    var cols = shuffle(['#3d8bf2', '#9a6cf0', '#e0453a', '#2fb37a', '#e98a2c', '#cfd3da']), k = 0, out = [];
    nb.forEach(function (p) { out.push(carTop(p[0], p[1], 0, cols[k % 6], true, k++)); });
    sb.forEach(function (p) { out.push(carTop(p[0], p[1], 180, cols[k % 6], !four, k++)); });
    return { four: four, svg: busSvg(four, out) };
  }
  var BUSQ = [
    { q: 'You stopped for a school bus. When may you go again?', choices: ['When the stop arm goes back in and the lights turn off, or the driver waves you on', 'As soon as the children are on the sidewalk', 'After 30 seconds'], rule: 'Stay stopped until the stop arm goes back in and the lights turn off, or the bus driver waves you on.', ref: ['special-stops', 5] },
    { q: 'How far before a stop does a school bus start flashing its lights in town?', choices: ['At least 100 feet', 'At least 20 feet', 'At least 500 feet'], rule: 'A school bus flashes its lights at least 100 feet before a stop (200 feet in rural areas).', ref: ['special-stops', 5] },
    { q: 'What happens if you pass a stopped school bus with its stop arm out?', choices: ['License suspension, a $300 fine and community service', 'Only a warning', 'A $25 fine'], rule: 'Passing a stopped school bus with flashing lights and the stop arm out leads to a license suspension, a $300 fine and community service.', ref: ['special-stops', 5] },
    { q: 'A school bus is stopped with its arm out in a school parking lot. Must you stop?', choices: ['Yes', 'No, the law is only for roads'], rule: 'You must stop for a loading school bus on any roadway, highway or private road, and in school parking lots.', ref: BUSR },
    { q: 'The railroad lights are flashing. Where do you stop?', choices: ['15 to 50 feet from the crossing', 'Right on the tracks', '5 feet from the crossing'], rule: 'Stop 15 to 50 feet from the crossing if the lights are flashing, the gate is down, or a train is coming.', ref: ['special-stops', 6] },
    { q: 'The train passed and the gate went up. What do you do before you cross?', choices: ['Make sure the lights stopped flashing and check all the tracks for another train', 'Go right away', 'Honk and go'], rule: 'Go only after the gate is all the way up and the lights stop flashing. Then check all the tracks for another train.', ref: ['special-stops', 6] },
    { q: 'Your car stalls on the railroad tracks. What do you do?', choices: ['Everyone gets out, calls 911, and moves away at an angle toward the train', 'Stay in the car and keep trying to start it', 'Get out and run away from the train along the tracks'], rule: 'Everyone gets out right away, call 911, and move away from the tracks at a 45-degree angle toward the train, away from flying pieces.', ref: ['special-stops', 8] },
    { q: 'A crossing has only a crossbuck (the X-shaped railroad sign). It works like a…', choices: ['YIELD sign: slow down, look both ways and listen', 'STOP sign every time', 'Green light'], rule: 'A crossbuck works like a YIELD sign. Slow down, look both ways and listen for a train.', ref: ['special-stops', 7] }];
  function bus(main) {
    var deck = shuffle([busRound(false), busRound(true), busRound(false), busRound(true)]).concat(shuffle(BUSQ).slice(0, 4)), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('bus:perfect'); return score(main, '🚌', right, deck.length, '🎉 You know exactly when to stop!', '#/bus', ['#/u/special-stops/4', '📖 School buses']); }
      var R = deck[i]; frame(main, '🚌 Who Must Stop?', i, deck.length);
      var done = function (ok, html) { if (ok) right++; fb(main, ok, html); nextBtn(main, i + 1 >= deck.length, function () { i++; round(); }); };
      if (R.svg) {
        main.querySelector('#dq').innerHTML = '<p><b>' + (R.four ? 'A four-lane road.' : 'A two-lane road.') + '</b> The school bus is stopped to load children, with its lights flashing and the stop arm out.</p>';
        tapCars(main, R.svg, 'Tap every car that must stop.', R.four ? 'On a four-lane road, cars behind the bus (on its side) must stop. Cars on the other side, going the opposite direction, do not have to stop. That is the only exception.' : 'On a two-lane road, every car must stop, from both directions.', BUSR, done);
        main.querySelector('#dv').insertBefore(main.querySelector('#dq p'), main.querySelector('#dv').firstChild);
      } else ask(main, R, done);
    }
    round();
  }

  // ===================== 🚚 Truck No-Zones =====================
  var TRR = ['sharing-the-road', 7];
  var SLOTS = [[210, 165, 1, 'right in front'], [210, 525, 1, 'right behind'], [290, 360, 1, 'beside the trailer on the right'], [290, 250, 1, 'beside the cab on the right'], [130, 330, 1, 'beside the trailer on the left'],
    [130, 575, 0, 'well back in the next lane'], [290, 70, 0, 'well ahead in the next lane'], [130, 70, 0, 'well ahead in the next lane'], [210, 40, 0, 'far ahead']];
  function truckSvg(cars) {
    var G = '<rect width="420" height="620" fill="#6a9a5a"/><rect x="90" width="240" height="620" fill="#4a4e57"/><line x1="170" y1="0" x2="170" y2="620" stroke="#fff" stroke-width="3" stroke-dasharray="20 16"/><line x1="250" y1="0" x2="250" y2="620" stroke="#fff" stroke-width="3" stroke-dasharray="20 16"/>' +
      '<g transform="translate(210,0)"><rect x="-28" y="214" width="56" height="58" rx="8" fill="#d9442f" stroke="#fff" stroke-width="2"/><rect x="-22" y="220" width="44" height="14" rx="3" fill="#2a2d33"/><rect x="-38" y="238" width="10" height="6" fill="#ddd"/><rect x="28" y="238" width="10" height="6" fill="#ddd"/>' +
      '<rect x="-30" y="276" width="60" height="200" rx="4" fill="#e6e8ec" stroke="#888" stroke-width="2"/><text y="380" text-anchor="middle" font-family="Arial" font-size="14" font-weight="900" fill="#888" transform="rotate(-90 0 376)">TRUCK</text></g>' +
      '<text x="10" y="610" font-family="Arial" font-size="12" fill="#fff">all traffic ⬆</text>';
    return '<svg class="pic" viewBox="0 0 420 620" xmlns="http://www.w3.org/2000/svg" style="max-width:380px">' + G + cars.join('') + '</svg>';
  }
  function truckRound() {
    var nz = shuffle(SLOTS.filter(function (s) { return s[2]; })).slice(0, 2 + Math.floor(Math.random() * 2)),
      ok = shuffle(SLOTS.filter(function (s) { return !s[2]; })).slice(0, 1 + Math.floor(Math.random() * 2));
    var cols = shuffle(['#3d8bf2', '#9a6cf0', '#2fb37a', '#e98a2c', '#cfd3da', '#f5c537']);
    return { svg: truckSvg(nz.concat(ok).map(function (s, k) { return carTop(s[0], s[1], 0, cols[k], s[2], k); })), names: nz.map(function (s) { return s[3]; }) };
  }
  var TRQ = [
    { q: 'A truck ahead is making a wide right turn and leaves a space on its right. What do you do?', choices: ['Stay back: never pull into that space', 'Pull into the space and pass on the right', 'Honk so the truck finishes faster'], rule: 'Trucks make wide right turns and may leave a space on the right. Do not pull into it.', ref: TRR },
    { q: 'You are passing a big truck. How?', choices: ['Pass quickly, and don’t ride beside it', 'Slowly, so the driver notices you', 'Stay beside it until it moves over'], rule: 'Pass quickly. Do not ride beside a truck: along both sides are No-Zones.', ref: TRR },
    { q: 'You are following a truck at night. What about your headlights?', choices: ['Dim them', 'Use high beams so the driver sees you', 'Turn them off'], rule: 'Dim your headlights when following a truck at night.', ref: TRR },
    { q: 'How much space do you leave when you pass a bicycle?', choices: ['At least 3 feet from your side mirror to the bike', 'At least 1 foot', 'None: bikes must move over'], rule: 'Pass slowly and leave at least 3 feet from your side mirror to the bike.', ref: ['sharing-the-road', 4] },
    { q: 'Can a car share a lane with a motorcycle?', choices: ['No: a motorcycle gets the whole lane', 'Yes, if the lane is wide', 'Yes, on the highway'], rule: 'A motorcycle gets the whole lane. Never share a lane with one.', ref: ['sharing-the-road', 2] },
    { q: 'How far back do you follow a motorcycle?', choices: ['At least 3 to 4 seconds', '1 second', 'Right behind it, so other cars can’t cut in'], rule: 'Leave at least 3 to 4 seconds between you and a motorcycle ahead. Motorcycles can stop in a shorter distance than a car.', ref: ['sharing-the-road', 3] },
    { q: 'You see an orange triangle on the back of a farm tractor. What does it mean?', choices: ['A slow-moving vehicle (usually 5 to 20 mph)', 'The driver is about to turn', 'A wide load'], rule: 'Farm tractors, construction machines and horse-drawn buggies usually go only 5 to 20 mph, and show an orange triangle on the back.', ref: ['sharing-the-road', 8] },
    { q: 'You come up behind a horse on the road. What do you do?', choices: ['Pass slowly, and never honk', 'Honk so the rider knows you are there', 'Pass fast to get by quickly'], rule: 'Never honk your horn near a horse. Pass slowly and be ready to stop.', ref: ['sharing-the-road', 9] },
    { q: 'Someone with a white cane is crossing the street. Who goes first?', choices: ['They do: stop and let them cross', 'You do, if your light is green', 'Whoever got there first'], rule: 'A person using a guide dog, white cane, wheelchair or other helping device has the right of way.', ref: ['sharing-the-road', 1] }];
  function truck(main) {
    var deck = [truckRound(), truckRound(), truckRound(), truckRound()].concat(shuffle(TRQ).slice(0, 4)), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('truck:perfect'); return score(main, '🚚', right, deck.length, '🎉 You stay out of the No-Zones!', '#/truck', ['#/u/sharing-the-road/7', '📖 Big trucks']); }
      var R = deck[i]; frame(main, '🚚 Truck No-Zones', i, deck.length);
      var done = function (ok, html) { if (ok) right++; fb(main, ok, html); nextBtn(main, i + 1 >= deck.length, function () { i++; round(); }); };
      if (R.svg) tapCars(main, R.svg, 'Tap every car the truck driver can’t see (in a No-Zone).', 'No-Zones are right in front, right behind, and along both sides of the truck. Here: ' + esc(R.names.join(', ')) + '. Stay where the driver can see you in the side mirrors, and give trucks extra space: they need longer to stop.', TRR, done);
      else ask(main, R, done);
    }
    round();
  }

  // ===================== ⚖️ What Happens Next? =====================
  var CASES = [
    ['Maya is 17. She drives with a little alcohol in her system, well under .08.', 'Her license is suspended for at least 3 months', ['Nothing: she is under the legal limit', 'A warning only'], 'Under 21: zero tolerance. Any trace of alcohol while driving means a suspension of at least 3 months.', ['dui', 2]],
    ['Jordan is 19 and is convicted of DUI for the first time.', 'Revoked for at least 2 years', ['Suspended for 30 days', 'Revoked for 6 months'], 'A DUI conviction under 21 means the license is revoked for at least 2 years (first offense).', ['dui', 2]],
    ['Sam is 30. Sam fails a breath test (BAC .10) for the first time.', 'Suspended for 6 months', ['Suspended for 1 week', 'Revoked for life'], 'Failing the test (.08 or more) means a statutory summary suspension of 6 months for a first offender.', ['dui', 5]],
    ['Alex is 25 and refuses to take a breath test after being pulled over.', 'Suspended for 1 year', ['Nothing: you can always say no', 'Suspended for 1 month'], 'By driving in Illinois you have already agreed to be tested (implied consent). Refusing means a 1-year suspension for a first offender.', ['dui', 5]],
    ['Chris is convicted of DUI for the second time in 20 years.', 'Revoked for at least 5 years', ['Revoked for just 1 year, the same as a first DUI', 'Suspended for 3 months'], 'A 2nd DUI conviction within 20 years means revocation for at least 5 years.', ['dui', 6]],
    ['Taylor is 17 and is convicted of speeding twice in the same year.', 'Suspended for at least 30 days', ['Nothing until the third ticket', 'Revoked for life'], 'Under 21, two or more moving violations within 24 months means at least a 30-day suspension. (Adults get three in 12 months.)', ['teen-drivers', 9]],
    ['Riley drives right past a stopped school bus with its stop arm out.', 'License suspension, a $300 fine and community service', ['A $50 fine', 'A warning'], 'Passing a stopped school bus with its stop arm out leads to a suspension, a $300 fine and community service.', ['special-stops', 5]],
    ['Drew is caught drag racing on a city street.', 'Revocation', ['Only a fine', 'A 1-week suspension'], 'Drag racing or street racing can lead to revocation: the license is taken away with no end date.', ['losing-your-license', 1]],
    ['Jamie is 16, has no license or permit, and drives the family car to a friend’s house.', 'Denial: Jamie can’t apply for a license until 18 (a permit is still possible)', ['Nothing, since nobody was hurt', 'A 1-week suspension'], 'Under 18, driving without a license or permit means you cannot apply for a license until your 18th birthday.', ['losing-your-license', 5]],
    ['Morgan’s license is suspended, and Morgan drives anyway.', 'A longer suspension, and Morgan could go to jail', ['Nothing, if Morgan drives carefully', 'The suspension ends early'], 'Driving while suspended or revoked makes it longer, and you can go to jail.', ['losing-your-license', 6]],
    ['Casey lied on a license application.', 'Cancellation', ['Nothing, once the license is printed', 'A $10 fine'], 'Lying on a license or ID application is a reason for cancellation: the license is ended until the reason is fixed.', ['losing-your-license', 4]],
    ['Avery is 17. Avery’s mom decides to cancel Avery’s license.', 'She can: a parent can cancel it any time until 18', ['She can’t: only a judge can', 'Only after a ticket'], 'A parent or guardian can cancel a 16- or 17-year-old’s license at any time, for any reason, until they turn 18.', ['teen-drivers', 9]],
    ['Parker leaves the scene of a crash where someone was hurt.', 'Revocation', ['A warning', 'A $100 fine'], 'Leaving the scene of a crash where someone was hurt or killed can lead to revocation, and criminal charges.', ['losing-your-license', 1]],
    ['Quinn, 16, has a license for 2 months and drives 3 friends (none are family) home from school.', 'It’s against the rules: only one passenger under 20 for the first 12 months', ['That’s fine with a license', 'Fine if everyone wears a belt'], 'For the first 12 months with a license (or until 18), you may have only one passenger under 20. Brothers, sisters, stepsiblings, children and stepchildren don’t count.', ['teen-drivers', 6]]];
  function next(main) {
    var deck = shuffle(CASES).slice(0, 8), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('next:perfect'); return score(main, '⚖️', right, deck.length, '🎉 You know what’s at stake!', '#/next', ['#/u/losing-your-license/0', '📖 Four ways to lose it']); }
      var C = deck[i]; frame(main, '⚖️ What Happens Next?', i, deck.length);
      main.querySelector('#dv').innerHTML = '<div class="case">' + esc(C[0]) + '</div>';
      ask(main, { q: 'What happens next?', choices: [C[1]].concat(C[2]), rule: C[3], ref: C[4] }, function (ok, html) { if (ok) right++; fb(main, ok, html); nextBtn(main, i + 1 >= deck.length, function () { i++; round(); }); });
    }
    round();
  }

  // ===================== 🔍 Car Check =====================
  var EQ = ['equipment', 0];
  var PARTS = { brakes: [560, 262, 'brakes'], horn: [668, 188, 'horn'], head: [728, 165, 'headlight'], signal: [733, 202, 'front turn signal'], bumper: [747, 239, 'front bumper'], wind: [520, 98, 'windshield'], wiper: [565, 139, 'wiper'],
    mirror: [471, 82, 'rearview mirror'], tail: [51, 161, 'taillight'], plate: [38, 215, 'license plate light'], muff: [131, 278, 'muffler']};
  var CARQ = [
    ['brakes', 'The foot brake must stop the car from 20 mph within…', ['30 feet', '55 feet', '100 feet'], 'The foot brake must stop the car from 20 mph within 30 feet.', ['equipment', 0]],
    ['brakes', 'The emergency (parking) brake must stop the car from 20 mph within…', ['55 feet', '30 feet', '200 feet'], 'The emergency brake must stop it from 20 mph within 55 feet, and hold the car on a hill.', ['equipment', 0]],
    ['horn', 'Your horn must be heard from…', ['200 feet', '20 feet', '1 mile'], 'A horn must be heard from 200 feet. Sirens, whistles and bells are only for emergency vehicles.', ['equipment', 4]],
    ['head', 'Headlights should be on when you can’t see objects how far away?', ['1,000 feet', '100 feet', '50 feet'], 'Headlights must be on from sunset to sunrise and when you need your wipers. They should also be on when you can’t see objects 1,000 feet away.', ['equipment', 1]],
    ['tail', 'Taillights must be seen from how far behind?', ['500 feet', '50 feet', '5,000 feet'], 'Cars need two red taillights you can see from 500 feet behind.', ['equipment', 2]],
    ['signal', 'Turn signals must be seen from…', ['300 feet', '30 feet', '3,000 feet'], 'Turn signals on the front and rear must be visible from 300 feet.', ['equipment', 2]],
    ['plate', 'The license plate light must make the plate readable from…', ['50 feet', '500 feet', '5 feet'], 'A white light must make the plate readable from 50 feet. It must be on whenever the headlights are on.', ['equipment', 2]],
    ['mirror', 'Your rearview mirror must let you see at least how far behind?', ['200 feet', '20 feet', '2,000 feet'], 'A rearview mirror must let you see at least 200 feet behind.', ['equipment', 3]],
    ['wind', 'How much tint may a windshield have?', ['Only a 6-inch strip across the top', 'As much as you like', 'Half of the windshield'], 'No tint on the windshield, except a 6-inch strip across the top. It must be clear of snow, ice, fog and cracks that block your view.', ['equipment', 3]],
    ['wiper', 'Rain means you need your wipers. What else must be on?', ['Your headlights', 'Your hazard lights', 'Your high beams'], 'Illinois law: turn your headlights on whenever rain, snow or fog means you need your wipers.', ['equipment', 1]],
    ['muff', 'What does the law say about the muffler?', ['It is required, and changing the exhaust to make it louder is illegal', 'It is optional', 'Louder is fine on weekends'], 'A muffler is required. Changing the exhaust to make it louder is illegal.', ['equipment', 4]],
    ['bumper', 'Which vehicles must have front and rear bumpers?', ['Vehicles weighing 9,000 pounds or less', 'Only trucks', 'Only new cars'], 'Front and rear bumpers are required on vehicles weighing 9,000 pounds or less.', ['equipment', 4]]];
  function carSide(mark, half) {
    var G = '<rect width="800" height="320" fill="#26304a"/><rect y="290" width="800" height="30" fill="#4a4e57"/>' +
      '<path d="M40,250 L40,170 Q44,140 90,134 L250,128 Q300,70 380,60 L500,60 Q540,62 600,130 L720,146 Q756,152 760,190 L760,250 Z" fill="#3d8bf2" stroke="#fff" stroke-width="3"/>' +
      '<path d="M268,128 Q310,80 380,72 L420,72 L420,128 Z" fill="#9fd0ff" opacity=".8"/><path d="M432,72 L498,72 Q530,76 578,128 L432,128 Z" fill="#9fd0ff" opacity=".8"/>' +
      '<line x1="160" y1="200" x2="700" y2="200" stroke="#2a6fd1" stroke-width="3"/><rect x="380" y="150" width="30" height="6" rx="3" fill="#2a6fd1"/>' +
      '<circle cx="200" cy="262" r="38" fill="#222"/><circle cx="200" cy="262" r="16" fill="#999"/><circle cx="560" cy="262" r="38" fill="#222"/><circle cx="560" cy="262" r="16" fill="#999"/>' +
      '<rect x="708" y="156" width="40" height="18" rx="6" fill="#fff6c8"/><rect x="720" y="196" width="26" height="12" rx="3" fill="#f5a623"/><rect x="730" y="228" width="34" height="22" rx="6" fill="#2a2d33"/>' +
      '<rect x="40" y="148" width="22" height="26" rx="4" fill="#e0453a"/><rect x="30" y="200" width="16" height="30" fill="#f4f4f4" stroke="#333"/><circle cx="50" cy="196" r="3" fill="#fff"/><rect x="34" y="228" width="30" height="22" rx="6" fill="#2a2d33"/>' +
      '<rect x="96" y="272" width="70" height="12" rx="5" fill="#777"/><rect x="460" y="72" width="22" height="8" rx="2" fill="#333"/><line x1="540" y1="128" x2="582" y2="146" stroke="#222" stroke-width="5"/>' +
      '<path d="M660,186 l14,-8 v20 z" fill="#ddd"/>';
    Object.keys(PARTS).forEach(function (k) { var p = PARTS[k]; G += '<circle class="spot' + (mark && mark[k] ? ' ' + mark[k] : '') + '" tabindex="0" role="button" data-kbd aria-label="Spot ' + (Object.keys(PARTS).indexOf(k) + 1) + '" data-p="' + k + '" cx="' + p[0] + '" cy="' + p[1] + '" r="17"/>'; });
    return '<svg class="pic" id="carv" viewBox="' + (half === 'rear' ? '0 30 420 290' : half === 'front' ? '380 30 420 290' : '0 0 800 320') + '" xmlns="http://www.w3.org/2000/svg" style="cursor:pointer">' + G + '</svg>';
  }
  function carCheck(main) {
    var deck = shuffle(CARQ).slice(0, 8), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('car:perfect'); return score(main, '🔍', right, deck.length, '🎉 Your car passes inspection!', '#/car', ['#/u/equipment/0', '📖 Equipment']); }
      var Q = deck[i], name = PARTS[Q[0]][2]; frame(main, '🔍 Car Check', i, deck.length);
      var half = main.clientWidth < 560 ? (PARTS[Q[0]][0] < 400 ? 'rear' : 'front') : '';   // phones: zoom to one half so the spots are big enough to tap
      main.querySelector('#dv').innerHTML = '<div class="tapnow">👆 Tap the ' + esc(name) + '.' + (half ? ' <span class="small">(the ' + (half === 'rear' ? 'back' : 'front') + ' of the car)</span>' : '') + '</div>' + carSide(null, half) + '<div id="dfb0"></div>';
      var svg = main.querySelector('#carv');
      svg.onclick = function (e) {
        if (svg.dataset.done) return;
        var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(svg.getScreenCTM().inverse());
        var best = null, bd = 1e9; Object.keys(PARTS).forEach(function (k) { if (half && (half === 'rear') !== (PARTS[k][0] < 400)) return; var d = Math.hypot(PARTS[k][0] - p.x, PARTS[k][1] - p.y); if (d < bd) { bd = d; best = k; } });
        if (bd > 60) return;
        svg.dataset.done = 1; var hit = best === Q[0], mark = {}; mark[Q[0]] = 'right'; if (!hit) mark[best] = 'wrong';
        svg.outerHTML = carSide(mark, half);
        main.querySelector('#dfb0').innerHTML = '<p>' + (hit ? '✅ That’s the ' + esc(name) + '.' : '❌ That’s the ' + esc(PARTS[best][2]) + '. The ' + esc(name) + (Q[0] === 'brakes' ? ' are' : ' is') + ' in green.') + '</p>';
        ask(main, { q: Q[1], choices: Q[2], rule: Q[3], ref: Q[4] }, function (ok, html) { var both = ok && hit; if (both) right++; fb(main, both, html + (ok && !hit ? '<div class="small">This one counts once you can find the part, too.</div>' : '')); nextBtn(main, i + 1 >= deck.length, function () { i++; round(); }); });
      };
    }
    round();
  }


  // ===================== 🚗 Buying a Car =====================
  var OWN = ['owning-a-vehicle', 0];
  var BUY = [
    ['🤝', 'Your neighbor is selling her used car, and you buy it. She is not a car dealer.', { q: 'Who must get the paperwork to the Secretary of State, and how fast?', choices: ['You do, within 20 days', 'Your neighbor, within 1 year', 'Nobody: a handshake is enough'], rule: 'Buying from a private person (not a dealer)? The Secretary of State must get the paperwork within 20 days. A dealer would send it for you.', ref: OWN }],
    ['📄', 'Your neighbor hands you a paper with the car’s number on it.', { q: 'Which paper proves who owns a car?', choices: ['The Certificate of Title', 'The registration ID card', 'The insurance card'], rule: 'The Certificate of Title proves you own the car. You need it to register.', ref: ['owning-a-vehicle', 1] }],
    ['📬', 'Time to send everything in.', { tiles: [['An Application for Vehicle Transaction', 1], ['The Certificate of Title, signed, in the seller’s name', 1], ['Title and license plate fees', 1], ['Vehicle Use Tax (with a RUT-50 form)', 1], ['A photocopy of the seller’s driver’s license', 0], ['Your report card', 0], ['Your instruction permit', 0]], n: 4, rule: 'From a private seller, send: an Application for Vehicle Transaction, the signed Certificate of Title in the seller’s name, the title and plate fees, and the Vehicle Use Tax (to the Department of Revenue, with a RUT-50 form).', ref: OWN }],
    ['🔑', 'Your neighbor is about to hand you the car.', { q: 'What happens to her license plates?', choices: ['She takes them off and keeps them: plates stay with the owner', 'They stay on the car for you', 'She throws them away'], rule: 'In Illinois, plates stay with the owner, not the car. If you sell your car, take the plates off and keep them.', ref: ['owning-a-vehicle', 2] }],
    ['🪧', 'Your new plates aren’t here yet, so you get a Temporary Registration Permit.', { q: 'Where does it go, and how long is it good for?', choices: ['Where the rear plate goes; 90 days', 'On the dashboard; 1 year', 'In the glove box; 10 days'], rule: 'A Temporary Registration Permit goes where the rear plate goes and is good for 90 days.', ref: ['owning-a-vehicle', 2] }],
    ['🛡️', 'Before you drive it, you need insurance.', { q: 'What does liability insurance pay for?', choices: ['Injuries or damage you cause to other people', 'Repairs to your own car only', 'Your gas'], rule: 'Every vehicle driven in Illinois must have liability insurance. It pays for injuries or damage you cause to other people in a crash.', ref: ['owning-a-vehicle', 3] }],
    ['💵', 'The insurance company asks how much coverage you want.', { q: 'What is the least it can cover for injury or death of one person?', choices: ['$25,000', '$2,500', '$250'], rule: 'Minimums: $25,000 for injury or death of one person, $50,000 for more than one person, and $20,000 for damage to someone else’s property.', ref: ['owning-a-vehicle', 3] }],
    ['📱', 'You’re driving, and you left the paper insurance card at home.', { q: 'Does the insurance card on your phone count as proof?', choices: ['Yes', 'No, only paper counts'], rule: 'Always carry proof of insurance. An insurance card on your phone counts.', ref: ['owning-a-vehicle', 3] }],
    ['🗓️', 'A year goes by.', { q: 'How often do you pay to register a passenger car?', choices: ['Every year ($151 for a passenger car)', 'Once, when you buy it', 'Every 10 years'], rule: 'You pay registration fees every year. A passenger car costs $151 a year, and renewing more than one month late costs a $20 late fee.', ref: ['owning-a-vehicle', 1] }],
    ['🏷️', 'Your renewal sticker comes in the mail.', { q: 'Where does it go?', choices: ['The upper right of the rear plate', 'The windshield', 'The front plate, anywhere'], rule: 'Put your renewal sticker on the upper right of the rear plate.', ref: ['owning-a-vehicle', 2] }]];
  function buy(main) { story(main, 'buy', '🔑', 'Buying a Car', BUY, '🎉 Your car is legal and on the road!', ['#/u/owning-a-vehicle/0', '📖 Buying a car']); }

  // ===================== 🪪 The DMV Visit =====================
  var LIC = ['license', 2];
  var BC_IL = 'https:' + '/' + '/dph.illinois.gov/topics-services/birth-death-other-records/birth-records.html', BC_US = 'https:' + '/' + '/www.cdc.gov/nchs/w2w/index.htm';
  var BCLINKS = '<div class="bclinks">📄 Need a new birth certificate? Born in Illinois: <a href="' + BC_IL + '" target="_blank" rel="noopener">order one from the Illinois Department of Public Health</a>. Born somewhere else: <a href="' + BC_US + '" target="_blank" rel="noopener">find your state’s vital records office</a>. It can take a few weeks, so order early.</div>';
  window.PERMIT_BCLINKS = BCLINKS;
  // what each thing proves: A signature, B date of birth, C Social Security number, D where you live (handbook, Acceptable Identification Documents)
  var NEEDS = [['A', '✍️', 'Signature'], ['B', '🎂', 'Date of birth'], ['C', '🔢', 'Social Security number'], ['D', '🏠', 'Where you live']];
  var PACK = [
    ['📄', 'Your original birth certificate (certified, with the raised seal)', 'B', ''],
    ['💳', 'Your Social Security card', 'AC', ''],
    ['🛂', 'Your U.S. passport', 'AB', ''],
    ['🏦', 'Your own debit card (Visa or Mastercard)', 'A', ''],
    ['🧾', 'A pay stub from your job, with your name, full Social Security number and home address', 'CD', ''],
    ['🏫', 'A letter to you from your school, on school letterhead, dated this month, with your address', 'D', ''],
    ['📊', 'Your high school report card, with your name and home address', 'D', ''],
    ['📠', 'A photocopy of your birth certificate', '', 'Photocopies are not accepted. Bring the original or a certified copy.'],
    ['📱', 'A photo of your Social Security card on your phone', '', 'A picture is a copy. Bring the real card.'],
    ['✉️', 'A bill addressed to your mom or dad', '', 'Proof of where you live must have YOUR name on it.'],
    ['🎟️', 'Your gym membership card', '', 'Club and membership cards are on the handbook’s “not accepted” list.']];

  var VISIT = [
    ['🎒', 'Tomorrow you go to a Secretary of State driver’s license facility. Pack your bag tonight.', { pack: true, rule: 'For your instruction permit (your first Illinois card), bring one document for each: your signature, your date of birth, your Social Security number, and where you live. One document can count for more than one. Photocopies are not accepted, and proof of where you live must have your own name and address.', ref: LIC }],
    ['📠', 'You only have a copy of your birth certificate from the printer.', { q: 'Will the facility take a photocopy?', choices: ['No: photocopies are not accepted', 'Yes, if it is in color', 'Yes, if a parent signs it'], rule: 'Photocopies are not accepted. Bring the original birth certificate or a certified copy (one with a raised seal or stamp from the state). If you can’t find yours, order a new one.', ref: LIC, links: true }],
    ['🪪', 'Your older cousin says that when you come back for your license, your permit will be your ID.', { q: 'Does an instruction permit count as ID?', choices: ['No', 'Yes'], rule: 'An instruction permit does not count as ID. When you come back for your license before 18, you still bring the permit and your signed 50-hour driving log, plus documents that prove each thing.', ref: LIC }],
    ['🎬', 'Before your permit: a short video.', { q: 'What video does Illinois require teen drivers to watch when they apply for a learner’s permit?', choices: ['One Road. One Focus., about distracted driving', 'A video about changing a tire', 'No video is required'], rule: '🏛️ Official Illinois guidance: the Secretary of State requires teen drivers applying for a learner’s permit to watch One Road. One Focus. It explains how distracted driving can affect drivers, passengers, families, and communities. (Not in the 2026 handbook yet.)', ref: ['teen-drivers', 1] }],
    ['👓', 'First test: the vision screening.', { q: 'What vision do you need (with or without glasses or contacts)?', choices: ['At least 20/40', 'Perfect 20/20', 'At least 20/100'], rule: 'You need vision of at least 20/40, with or without glasses or contacts. Between 20/41 and 20/70, you may drive in daylight only.', ref: ['license', 5] }],
    ['↔️', 'The screening also checks your side (peripheral) vision.', { q: 'How much side vision do you need?', choices: ['At least 140 degrees', 'At least 45 degrees', 'At least 360 degrees'], rule: 'You need at least 140 degrees of side vision (peripheral vision), with or without glasses or contacts.', ref: ['license', 5] }],
    ['🤟', 'Your friend is Deaf and is getting a license next month.', { q: 'Can the Secretary of State give her an interpreter?', choices: ['Yes: ask before the visit', 'No', 'Only if she brings her own'], rule: 'Interpreters are available for people who are deaf or hard of hearing. Ask before your visit (312-814-5683, or 888-261-5238 TTY).', ref: ['license', 7] }],
    ['📖', 'Next: the written test. A classmate reads slowly and is worried.', { q: 'What help can he ask for?', choices: ['An oral exam: the test read aloud (Monday through Thursday)', 'Extra time at home with the book', 'Nothing: everyone takes it the same way'], rule: 'Oral exams can be asked for in person at any facility, Monday through Thursday, for people with a language barrier or a reading or learning disability.', ref: ['license', 7] }],
    ['📝', 'You take the written test.', { q: 'How many tries do you get to pass it?', choices: ['Three tries within one year of paying your fee', 'One try', 'As many as you want'], rule: 'You get three tries to pass each exam within one year of paying your fee.', ref: ['license', 6] }],
    ['📵', 'Someone at the next desk is caught looking at their phone during the test.', { q: 'What happens?', choices: ['They fail, and must wait 30 days to try again', 'Nothing, if they put it away', 'They get one more try right away'], rule: 'No phones or open books. If you are caught cheating, you fail and must wait 30 days to try again.', ref: ['license', 6] }],
    ['💵', 'You passed! Time to pay for your instruction permit.', { q: 'How much does an instruction permit cost?', choices: ['$20', '$200', 'It’s free'], rule: 'An instruction permit costs $20. Fees can change, so check ilsos.gov for the newest prices.', ref: ['license', 9] }],
    ['🏠', 'A few months later, your family moves to a new house.', { q: 'How soon must you tell the Secretary of State?', choices: ['Within 10 days', 'Within 1 year', 'Only when your license expires'], rule: 'Moved? Tell the Secretary of State within 10 days: at a DMV, on ilsos.gov, or by letter. Changed your name? Within 30 days.', ref: ['license', 4] }]];
  function packRound(main, Q, done) {
    var items = shuffle(PACK), bag = {};
    function draw() {
      var have = {}; Object.keys(bag).forEach(function (k) { items[k][2].split('').forEach(function (g) { have[g] = 1; }); });
      var allSet = NEEDS.every(function (n) { return have[n[0]]; }), packed = Object.keys(bag);
      main.querySelector('#dq').innerHTML =
        '<div class="needs">' + NEEDS.map(function (n) { return '<span class="need' + (have[n[0]] ? ' got' : '') + '">' + (have[n[0]] ? '☑️' : '⬜') + ' ' + n[1] + ' ' + n[2] + '</span>'; }).join('') + '</div>' +
        '<div class="tapnow">👆 Tap things on the table to pack them. Tap something in your bag to put it back. Pack until every box is checked.</div>' +
        '<div class="packcols"><div><h4>🗄️ On the table</h4><div class="tiles">' + items.map(function (x, k) { return bag[k] ? '' : '<button class="tile pk" data-k="' + k + '"><span class="pe">' + x[0] + '</span> ' + esc(x[1]) + '</button>'; }).join('') + '</div></div>' +
        '<div><h4>🎒 Your bag (' + packed.length + ')</h4><div class="tiles">' + (packed.length ? packed.map(function (k) { var x = items[k];
          return '<button class="tile pk inbag" data-k="' + k + '"><span class="pe">' + x[0] + '</span> ' + esc(x[1]) + '<span class="counts ' + (x[2] ? 'cy' : 'cn') + '">' + (x[2] ? '✔ Counts for: ' + x[2].split('').map(function (g) { var n = NEEDS.filter(function (z) { return z[0] === g; })[0]; return n[1] + ' ' + n[2]; }).join(', ') : '✘ Doesn’t count: ' + esc(x[3])) + '</span></button>'; }).join('') : '<p class="small mute">Empty.</p>') + '</div></div></div>' +
        '<div class="row" style="margin-top:8px"><span class="grow"></span><button class="btn main" id="tchk"' + (allSet ? '' : ' disabled') + '>' + (allSet ? 'I’m packed!' : 'Check every box first') + '</button></div><div id="dfb"></div>';
      main.querySelectorAll('.tile.pk').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); if (bag[k]) delete bag[k]; else bag[k] = 1; draw(); }; });
      main.querySelector('#tchk').onclick = function () {
        var junk = Object.keys(bag).filter(function (k) { return !items[k][2]; });
        main.querySelectorAll('.tile.pk').forEach(function (b) { b.disabled = true; });
        this.parentNode.remove();
        var ok = !junk.length;
        done(ok, '<b>' + (ok ? '✅ Every box checked, and nothing useless in your bag!' : '❌ Every box is checked, but you also packed ' + junk.length + ' thing' + (junk.length > 1 ? 's' : '') + ' that won’t count. Leave ' + (junk.length > 1 ? 'them' : 'it') + ' home next time.') + '</b><div>' + esc(Q.rule) + '</div>' + BCLINKS + lesson(Q.ref));
      };
    }
    draw();
  }
  function story(main, key, icon, title, list, msg, back) {
    var i = 0, right = 0, n = list.length;
    function round() {
      if (i >= n) { if (right === n) did(key + ':perfect'); return score(main, icon, right, n, msg, '#/' + key, back); }
      var B = list[i], Q = B[2]; frame(main, icon + ' ' + title, i, n);
      main.querySelector('#dv').innerHTML = '<div class="case"><span style="font-size:1.6em;margin-right:8px">' + B[0] + '</span>' + esc(B[1]) + '</div>';
      var done = function (ok, html) { if (ok) right++; fb(main, ok, html); nextBtn(main, i + 1 >= n, function () { i++; round(); }); };
      if (Q.pack) return packRound(main, Q, done);
      if (!Q.tiles) return ask(main, Q, done);
      var tiles = shuffle(Q.tiles);
      main.querySelector('#dq').innerHTML = '<div class="tapnow">👆 ' + esc(Q.intro || 'Tap every paper you send (there are ' + Q.n + ').') + ' Then tap Check.</div><div class="tiles">' + tiles.map(function (x, k) { return '<button class="tile" data-k="' + k + '">' + esc(x[0]) + '</button>'; }).join('') + '</div><div class="row" style="margin-top:8px"><span class="grow"></span><button class="btn main" id="tchk">Check</button></div><div id="dfb"></div>';
      main.querySelectorAll('.tile').forEach(function (b) { b.onclick = function () { b.classList.toggle('on'); }; });
      main.querySelector('#tchk').onclick = function () {
        this.parentNode.remove(); var ok = true;
        main.querySelectorAll('.tile').forEach(function (b) { var on = b.classList.contains('on'), g = tiles[+b.getAttribute('data-k')][1]; b.disabled = true; b.classList.remove('on');
          if (on && g) b.classList.add('right'); else if (on && !g) { b.classList.add('wrong'); ok = false; } else if (!on && g) { b.classList.add('miss'); ok = false; } });
        done(ok, '<b>' + (ok ? '✅ All ' + Q.n + ', and nothing extra!' : '❌ Not quite. Green = right, red = not needed, dashed yellow = you missed it.') + '</b><div>' + esc(Q.rule) + '</div>' + lesson(Q.ref));
      };
    }
    round();
  }

  // ===================== 🌙 Can I Drive Tonight? (teen rules) =====================
  var T5 = ['teen-drivers', 5], T6 = ['teen-drivers', 6], T7 = ['teen-drivers', 7], T2 = ['teen-drivers', 2];
  var NO_NIGHT = 'No: it’s during the nighttime limit', NO_PASS = 'No: too many passengers', NO_ADULT = 'No: the adult in the car doesn’t qualify', NO_PHONE = 'No: no phone while driving', YES = 'Yes, it’s legal';
  function tq(card, right, rule, ref) { var all = [YES, NO_NIGHT, NO_PASS, NO_ADULT, NO_PHONE], ch = [right].concat(all.filter(function (x) { return x !== right; }));   // all five, always in the same order
    return { card: card, q: 'Is this drive legal?', choices: ch, order: all.map(function (x) { return ch.indexOf(x); }), rule: rule, ref: ref }; }
  var TONIGHT = [
    tq(['Maya, 16', 'Instruction permit', 'Thursday, 9:15 p.m.', 'Her mom (licensed for 20 years) in the front seat'], YES, 'Permit drivers may drive with a parent or guardian who is 21 or older, licensed, with at least one year of driving, in the front seat. Sunday-Thursday the nighttime limit starts at 10 p.m.', T2),
    tq(['Maya, 17', 'License for 5 months', 'Thursday, 10:30 p.m.', 'Driving alone to a friend’s house'], NO_NIGHT, 'Permit and new drivers under 18 may not drive Sunday-Thursday from 10 p.m. to 6 a.m.', T5),
    // ⚖️ Illinois-law exceptions (Colleen, 2026-12-10: teach the real exceptions, labeled; 625 ILCS 5/6-107.1(b) and 6-110(a-2))
    tq(['Maya, 16', 'Instruction permit', 'Thursday, 10:30 p.m.', 'Her mom (licensed for 20 years) in the front seat'], YES, '⚖️ Illinois law (625 ILCS 5/6-107.1): the nighttime limit does not apply when you are with your parent or guardian.', T5),
    tq(['Diego, 17', 'License for 5 months', 'Tuesday, 10:40 p.m.', 'Driving straight home from his job at the grocery store'], YES, '⚖️ Illinois law (625 ILCS 5/6-110): going to or coming home from work is an exception, with no detour or stop.', T5),
    tq(['Diego, 17', 'License for 5 months', 'Tuesday, 10:40 p.m.', 'On the way home from work, stops at a friend’s house to hang out'], NO_NIGHT, '⚖️ Illinois law (625 ILCS 5/6-110): the work exception covers only going straight there and straight home, with no detour or stop.', T5),
    tq(['Rosa, 16', 'License for 8 months', 'Friday, 11:15 p.m.', 'Driving straight home from her school’s basketball game, where she played'], YES, '⚖️ Illinois law (625 ILCS 5/6-110): going straight home from an official school activity supervised by adults is an exception.', T5),
    tq(['Leo, 17', 'License for 4 months', 'Saturday, 10:45 p.m.', 'Driving alone'], YES, 'On Friday and Saturday, the nighttime limit starts at 11 p.m.', T5),
    tq(['Leo, 17', 'License for 4 months', 'Saturday, 11:20 p.m.', 'Driving alone'], NO_NIGHT, 'Friday-Saturday, drivers under 18 may not drive from 11 p.m. to 6 a.m.', T5),
    tq(['Jada, 16', 'License for 2 months', 'Monday, 5:30 a.m.', 'Driving alone to a friend’s house'], NO_NIGHT, 'The nighttime limit lasts until 6 a.m.', T5),
    tq(['Ava, 16', 'License for 3 months', 'Tuesday, 3:15 p.m.', 'Two friends from school (both 16)'], NO_PASS, 'For the first 12 months with a license (or until 18), you may have only one passenger under 20, not counting brothers, sisters, stepsiblings, children or stepchildren.', T6),
    tq(['Ava, 16', 'License for 3 months', 'Tuesday, 3:15 p.m.', 'Her little brother and one friend'], YES, 'Brothers, sisters, stepsiblings, children and stepchildren don’t count toward the one-passenger limit. So one friend plus her brother is fine.', T6),
    tq(['Sam, 16', 'Instruction permit', 'Saturday, 2 p.m.', 'His cousin, 19, who has had a license for 3 years'], NO_ADULT, 'With a permit, the adult beside you must be 21 or older, with a valid license and at least one year of driving experience (or your driver ed instructor).', T2),
    tq(['Noah, 17', 'License for 6 months', 'Wednesday, 4 p.m.', 'Talking to a friend on hands-free while driving'], NO_PHONE, 'Under 19, you may not use a phone while driving, not even hands-free. The only exception is an emergency call.', T7),
    tq(['Noah, 17', 'License for 6 months', 'Wednesday, 4 p.m.', 'Sees a crash and calls 911 while driving'], YES, 'Under 19, phones are off-limits while driving, except to call police, a health care provider or emergency services in an emergency.', T7),
    tq(['Eli, 18', 'License since 16, no tickets', 'Tuesday, 11:30 p.m.', 'Three friends'], YES, 'At 18, Eli is in the Full Licensing Phase: the nighttime and passenger limits for under-18 drivers no longer apply (a ticket can make them last longer).', ['teen-drivers', 4])];
  function tonight(main) {
    var deck = shuffle(TONIGHT).slice(0, 8), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('tonight:perfect'); return score(main, '🌙', right, deck.length, '🎉 You know the teen driving rules!', '#/tonight', ['#/teen', '🧑‍🎓 Teen driver rules']); }
      var Q = deck[i]; frame(main, '🌙 Can I Drive Tonight?', i, deck.length);
      main.querySelector('#dv').innerHTML = '<div class="case"><div style="font-size:1.15em"><b>' + esc(Q.card[0]) + '</b> · ' + esc(Q.card[1]) + '</div><div>🕒 ' + esc(Q.card[2]) + '</div><div>🚗 ' + esc(Q.card[3]) + '</div></div>';
      ask(main, Q, function (ok, html) { if (ok) right++; fb(main, ok, html); nextBtn(main, i + 1 >= deck.length, function () { i++; round(); }); });
    }
    round();
  }

  // ===================== 🚓 Pulled Over (handbook pp. 21-22: Proper Action When Stopped by Law Enforcement) =====================
  var POL = ['parking-safety-laws', 8];
  var STOP = [
    ['🚨', 'Red and blue lights flash behind you. It’s a police car.', { q: 'What do you do first?', choices: ['Slow down, turn on your signal, and pull onto the right shoulder', 'Stop right where you are, in your lane', 'Keep driving until you find a parking lot'], rule: 'Slow down, signal, and safely pull over onto the right-hand shoulder. Don’t slam on the brakes or stop in the traffic lane.', ref: POL }],
    ['🌉', 'You are on a bridge with no shoulder.', { q: 'Where do you stop?', choices: ['Keep going to the next safe place, then pull over', 'Right there on the bridge', 'Next to the guardrail on the bridge'], rule: 'Don’t stop on bridges, curves, next to guardrails, walls or medians, or anywhere other cars can’t get by. If there’s no shoulder, go to the next safest place.', ref: POL }],
    ['🚗', 'You pulled over. The officer is getting out of the police car.', { q: 'What do you do?', choices: ['Stay in the car with both hands on the steering wheel', 'Get out and walk back to meet the officer', 'Start looking for your license under the seat'], rule: 'Stay in the car with both hands in sight on the steering wheel until the officer tells you otherwise. Getting out can look like a threat.', ref: POL }],
    ['🌙', 'It’s dark out.', { q: 'May you turn on the light inside your car?', choices: ['Yes, that’s fine at night', 'No, never', 'Only after the officer leaves'], rule: 'If you are stopped at night, it is acceptable to turn on your inside light.', ref: POL }],
    ['🪟', 'You’re watching your side mirror for the officer.', { q: 'Which side of the car might the officer come to?', choices: ['Either side: driver’s or passenger’s', 'Always the driver’s side', 'Always the passenger’s side'], rule: 'Be ready for the officer to come to either the driver or passenger side.', ref: POL }],
    ['🪪', 'The officer asks for your license and proof of insurance. Your insurance card is in the glove box.', { q: 'What do you do?', choices: ['Tell the officer it’s in the glove box, then follow their directions', 'Lean over and open the glove box right away', 'Say you don’t have it'], rule: 'If your papers are in the glove box or under the seat, or your insurance is on your phone, tell the officer first, then follow their directions before you reach for it.', ref: POL }],
    ['❓', 'The officer hasn’t said why you were stopped.', { q: 'What should you do?', choices: ['Stay calm and hand over your license, registration and insurance', 'Refuse to show anything until they tell you', 'Argue that you didn’t do anything'], rule: 'Many officers won’t say why until they have your license, registration and insurance. You may have made a small mistake without knowing it, or there may be a problem with your car.', ref: POL }],
    ['📝', 'The officer writes you a ticket and asks you to sign it.', { q: 'Should you sign?', choices: ['Yes: signing just shows you got it. You can argue it later in traffic court', 'No: signing means you admit you’re guilty', 'Only if you agree with it'], rule: 'Signing a ticket is not admitting guilt, only that you received it. If you think it’s unfair, you can present your case in traffic court. Don’t argue at the scene.', ref: POL }],
    ['🔦', 'At night on an empty road, a car with no markings flashes a light at you. You can’t tell if it’s really the police.', { q: 'What can you do?', choices: ['Drive slowly with your hazard lights on to a well-lit, busy place or a police station, or call 911', 'Speed away', 'Stop right away on the dark road'], rule: 'If you can’t tell it’s really the police, drive slowly and carefully, turn on your hazard lights, and pull over somewhere well lit and busy, drive to the nearest police station, or call 911.', ref: POL }],
    ['🛡️', 'You want to know the officer’s name.', { q: 'Must an officer tell you their name and badge number if you ask?', choices: ['Yes', 'No'], rule: 'Officers are required to give their names and badge numbers when asked. You should be treated with dignity and respect. If you think an officer acted wrongly, report it to the officer’s superiors as soon as possible.', ref: POL }]];
  function pulled(main) { story(main, 'pulled', '🚓', 'Pulled Over', STOP, '🎉 You know what to do if you’re pulled over!', ['#/u/parking-safety-laws/8', '📖 If police pull you over']); }

  // ===================== 🕵️ Spot the Mistake (2026-12-09, Colleen) =====================
  // A short story of Jordan's drive: 8 moments in drive order, 3 of them break a rule. Tap the ones that break a rule, then Check.
  // Each moment: [icon, safe EN, mistake EN, rule EN, safe ES, mistake ES, rule ES, lesson ref]. Rules come from the lessons (handbook).
  var MOMENTS = [
    ['🔒', 'Before pulling out, Jordan makes sure everyone in the car has a seat belt on, front and back.', 'Jordan’s 10-year-old cousin rides in the back seat without a seat belt, since it’s a short trip.', 'Everyone 8 and older, front and back, must wear a seat belt, and the driver is responsible for all passengers.',
      'Antes de salir, Jordan se asegura de que todos en el auto lleven el cinturón puesto, adelante y atrás.', 'El primo de Jordan, de 10 años, va atrás sin cinturón porque el viaje es corto.', 'Todos los de 8 años o más, adelante y atrás, deben usar el cinturón, y el conductor es responsable de todos los pasajeros.', ['parking-safety-laws', 5]],
    ['👥', 'Jordan, who got a license four months ago, drives with one friend in the car.', 'Jordan, who got a license four months ago, gives three friends from school a ride.', 'In the first 12 months with a license (or until 18), you may have only one passenger under 20, not counting brothers, sisters, stepsiblings, children or stepchildren.',
      'Jordan, que sacó la licencia hace cuatro meses, maneja con un amigo en el auto.', 'Jordan, que sacó la licencia hace cuatro meses, lleva a tres amigos de la escuela.', 'En los primeros 12 meses con licencia (o hasta los 18), solo puedes llevar un pasajero menor de 20, sin contar a tus hermanos, hermanastros, hijos o hijastros.', ['teen-drivers', 6]],
    ['📱', 'Jordan’s phone buzzes, but it stays in the cup holder until Jordan parks.', 'Jordan, who is 17, answers a call on hands-free while driving down the street.', 'Under 19, you may not use a phone while driving, not even hands-free (only to call for help in an emergency).',
      'El teléfono de Jordan vibra, pero se queda en el portavasos hasta que Jordan se estaciona.', 'Jordan, de 17 años, contesta una llamada con manos libres mientras maneja por la calle.', 'Si tienes menos de 19, no puedes usar el teléfono mientras manejas, ni con manos libres (solo para pedir ayuda en una emergencia).', ['teen-drivers', 7]],
    ['🏠', 'Leaving the driveway, Jordan stops before the sidewalk and lets a person walking go by.', 'Leaving the driveway, Jordan rolls across the sidewalk without stopping.', 'Coming out of a driveway or alley, stop before the sidewalk and yield to everyone walking and driving.',
      'Al salir de la entrada de autos, Jordan se detiene antes de la acera y deja pasar a una persona que camina.', 'Al salir de la entrada de autos, Jordan cruza la acera sin detenerse.', 'Al salir de una entrada de autos o un callejón, detente antes de la acera y cede el paso a todos los que caminan y manejan.', ['right-of-way', 3]],
    ['🏫', 'In the school zone at 8 a.m. on a school day, with kids walking to school, Jordan slows to 20 mph.', 'Jordan drives 30 mph through the school zone at 8 a.m. on a school day while kids are walking to school.', 'School zones: 20 mph on school days from 6:30 a.m. to 4 p.m. when children are present.',
      'En la zona escolar a las 8 a.m. de un día de clases, con niños caminando a la escuela, Jordan baja a 20 mph.', 'Jordan maneja a 30 mph por la zona escolar a las 8 a.m. de un día de clases mientras hay niños caminando a la escuela.', 'Zonas escolares: 20 mph los días de clases de 6:30 a.m. a 4 p.m. cuando hay niños presentes.', ['speed-passing-lanes', 0]],
    ['🚌', 'A school bus ahead stops with its red lights flashing and the stop arm out, so Jordan stops and waits.', 'A school bus ahead stops with its red lights flashing and the stop arm out, so Jordan carefully goes around it.', 'Stop for a stopped school bus with flashing lights and the stop arm out. Passing it means a license suspension and a $300 fine.',
      'Un autobús escolar adelante se detiene con las luces rojas parpadeando y el brazo de alto afuera, así que Jordan se detiene y espera.', 'Un autobús escolar adelante se detiene con las luces rojas parpadeando y el brazo de alto afuera, y Jordan lo rodea con cuidado.', 'Detente ante un autobús escolar detenido con luces parpadeando y el brazo de alto afuera. Rebasarlo trae suspensión de la licencia y una multa de $300.', ['special-stops', 5]],
    ['🚆', 'At a railroad crossing, the lights start flashing, so Jordan stops about 20 feet from the tracks.', 'At a railroad crossing, the gates start coming down, so Jordan speeds up to get across first.', 'When the lights flash or the gate is down, stop 15 to 50 feet from the crossing. Never race a train or go around gates.',
      'En un cruce de ferrocarril, las luces empiezan a parpadear, así que Jordan se detiene a unos 20 pies de las vías.', 'En un cruce de ferrocarril, las barreras empiezan a bajar, así que Jordan acelera para cruzar primero.', 'Cuando las luces parpadean o la barrera está abajo, detente de 15 a 50 pies del cruce. Nunca le eches carreras a un tren ni rodees las barreras.', ['special-stops', 6]],
    ['🛑', 'At a four-way stop, another car stopped first, so Jordan waits for it to go.', 'At a four-way stop, another car stopped first, but Jordan goes first anyway.', 'At a four-way stop, the first car to stop is the first to go.',
      'En un alto de cuatro vías, otro auto se detuvo primero, así que Jordan espera a que pase.', 'En un alto de cuatro vías, otro auto se detuvo primero, pero Jordan pasa primero de todos modos.', 'En un alto de cuatro vías, el primer auto que se detiene es el primero en pasar.', ['right-of-way', 2]],
    ['↩️', 'Turning left on a green light, Jordan waits for the oncoming cars to go by.', 'Turning left on a green light, Jordan turns right in front of an oncoming car.', 'When you turn left, oncoming traffic goes first.',
      'Al dar vuelta a la izquierda con luz verde, Jordan espera a que pasen los autos que vienen de frente.', 'Al dar vuelta a la izquierda con luz verde, Jordan se cruza justo enfrente de un auto que viene de frente.', 'Cuando das vuelta a la izquierda, el tráfico que viene de frente pasa primero.', ['right-of-way', 4]],
    ['➡️', 'In town, Jordan turns on the turn signal about 100 feet before the turn.', 'In town, Jordan turns on the turn signal just as the turn starts.', 'Signal at least 100 feet before a turn in town (200 feet in other areas).',
      'En la ciudad, Jordan pone la direccional unos 100 pies antes de la vuelta.', 'En la ciudad, Jordan pone la direccional justo cuando empieza la vuelta.', 'Pon la direccional al menos 100 pies antes de una vuelta en la ciudad (200 pies en otras zonas).', ['right-of-way', 7]],
    ['🚑', 'An ambulance with its siren on comes up behind, so Jordan pulls to the right and lets it pass.', 'An ambulance with its siren on comes up behind, so Jordan speeds up to stay ahead of it.', 'When an emergency vehicle comes with lights or a siren, pull to the right right away and let it pass.',
      'Una ambulancia con la sirena prendida viene por detrás, así que Jordan se orilla a la derecha y la deja pasar.', 'Una ambulancia con la sirena prendida viene por detrás, así que Jordan acelera para ir delante de ella.', 'Cuando viene un vehículo de emergencia con luces o sirena, oríllate a la derecha de inmediato y déjalo pasar.', ['special-stops', 2]],
    ['⏱️', 'On the highway, Jordan stays at least three seconds behind the car ahead.', 'On the highway, Jordan follows less than one second behind the car ahead.', '⚖️ Illinois law (625 ILCS 5/11-710): following more closely than is reasonable and safe is illegal. The handbook’s 3-second rule (more in bad weather) is how to judge a safe distance.',
      'En la carretera, Jordan se mantiene por lo menos tres segundos detrás del auto de adelante.', 'En la carretera, Jordan va a menos de un segundo detrás del auto de adelante.', '⚖️ Ley de Illinois (625 ILCS 5/11-710): seguir a otro auto más cerca de lo razonable y seguro es ilegal. La regla de los 3 segundos del manual (más con mal tiempo) es la forma de medir una distancia segura.', ['safe-driving', 0]],
    ['🌧️', 'It starts raining, and when the wipers go on, Jordan turns on the headlights too.', 'It starts raining hard. Jordan turns on the wipers but leaves the headlights off.', 'Whenever you need your wipers, your headlights must be on.',
      'Empieza a llover y, cuando prende los limpiaparabrisas, Jordan también prende los faros.', 'Empieza a llover fuerte. Jordan prende los limpiaparabrisas pero deja los faros apagados.', 'Siempre que necesites los limpiaparabrisas, los faros deben estar prendidos.', ['equipment', 1]],
    ['🚦', 'At a red light with no sign against it, Jordan comes to a full stop, checks for people and cars, and then turns right.', 'At a red light, Jordan slows down and rolls through a right turn without stopping.', 'Turning right on red is allowed only after a complete stop and yielding, unless a sign says no.',
      'En un semáforo en rojo sin letrero que lo prohíba, Jordan hace un alto total, revisa si hay personas y autos, y luego da vuelta a la derecha.', 'En un semáforo en rojo, Jordan baja la velocidad y da vuelta a la derecha sin detenerse.', 'Dar vuelta a la derecha con luz roja solo se permite después de un alto total y de ceder el paso, a menos que un letrero lo prohíba.', ['signals-markings', 2]],
    ['🚶', 'Someone steps into a marked crosswalk, and Jordan stops for them.', 'Someone is walking in a marked crosswalk, so Jordan honks and drives around them.', 'You must stop and yield when a person is in a marked crosswalk.',
      'Alguien entra a un cruce peatonal marcado, y Jordan se detiene.', 'Alguien camina por un cruce peatonal marcado, y Jordan toca el claxon y le pasa por un lado.', 'Debes detenerte y ceder el paso cuando una persona está en un cruce peatonal marcado.', ['right-of-way', 6]],
    ['🚲', 'Passing a bicyclist, Jordan leaves at least 3 feet of space.', 'Passing a bicyclist, Jordan leaves about one foot of space.', 'When you pass a person on a bike, leave at least 3 feet.',
      'Al rebasar a un ciclista, Jordan deja por lo menos 3 pies de espacio.', 'Al rebasar a un ciclista, Jordan deja como un pie de espacio.', 'Cuando rebases a una persona en bicicleta, deja por lo menos 3 pies.', ['speed-passing-lanes', 3]],
    ['🚧', 'In a work zone with no workers around, Jordan still drives the posted work zone speed.', 'No workers are in the work zone today, so Jordan drives the regular speed limit.', 'Obey the work zone speed limit 24 hours a day, 7 days a week, even when no workers are there.',
      'En una zona de construcción sin trabajadores, Jordan igual maneja a la velocidad marcada para la zona.', 'Hoy no hay trabajadores en la zona de construcción, así que Jordan maneja al límite normal.', 'Obedece el límite de velocidad de la zona de construcción las 24 horas, los 7 días, aunque no haya trabajadores.', ['special-stops', 0]],
    ['🌙', 'On a dark country road, Jordan dims the high beams as a car comes toward them.', 'On a dark country road, Jordan keeps the high beams on while a car comes toward them.', 'Dim your high beams 500 feet before meeting an oncoming car.',
      'En un camino oscuro en el campo, Jordan baja las luces altas cuando viene un auto de frente.', 'En un camino oscuro en el campo, Jordan deja las luces altas mientras viene un auto de frente.', 'Baja las luces altas 500 pies antes de encontrarte con un auto que viene de frente.', ['safe-driving', 5]],
    ['🕙', 'Jordan, who is 17 and got a license this year, is home before 10 p.m. on a Tuesday.', 'Jordan, who is 17 and got a license this year, drives friends home at 11:30 p.m. on a Wednesday.', 'With a permit or in the first licensed phase, you may not drive 10 p.m. to 6 a.m. Sunday to Thursday (11 p.m. on Friday and Saturday).',
      'Jordan, de 17 años y con licencia de este año, llega a casa antes de las 10 p.m. un martes.', 'Jordan, de 17 años y con licencia de este año, lleva a unos amigos a su casa a las 11:30 p.m. un miércoles.', 'Con permiso o en la primera fase con licencia, no puedes manejar de 10 p.m. a 6 a.m. de domingo a jueves (11 p.m. viernes y sábado).', ['teen-drivers', 5]],
    ['🅿️', 'Jordan parks 20 feet away from a fire hydrant.', 'Jordan parks 5 feet away from a fire hydrant.', 'Never park within 15 feet of a fire hydrant.',
      'Jordan se estaciona a 20 pies de un hidrante.', 'Jordan se estaciona a 5 pies de un hidrante.', 'Nunca te estaciones a menos de 15 pies de un hidrante.', ['parking-safety-laws', 4]],
    ['⛰️', 'Parking downhill next to a curb, Jordan turns the front wheels toward the curb, sets the parking brake, and walks away.', 'Parking downhill next to a curb, Jordan turns the front wheels away from the curb and walks away.', '⚖️ Illinois law (625 ILCS 5/11-1401): before leaving a car parked on a hill, set the brake and turn the front wheels to the curb or side of the road. Downhill with a curb: toward the curb.',
      'Al estacionarse cuesta abajo junto al bordillo, Jordan gira las llantas delanteras hacia el bordillo, pone el freno de mano y se va.', 'Al estacionarse cuesta abajo junto al bordillo, Jordan gira las llantas delanteras en dirección contraria al bordillo y se va.', '⚖️ Ley de Illinois (625 ILCS 5/11-1401): antes de dejar un auto estacionado en una cuesta, pon el freno y gira las llantas delanteras hacia el bordillo o el lado del camino. Cuesta abajo con bordillo: hacia el bordillo.', ['parking-safety-laws', 0]]];
  function spotMistake(main) {
    var ES = (window.PERMIT || {}).lang === 'es', k0 = ES ? 4 : 1, STORIES = 3, n = 0, right = 0;
    var T = ES ? { title: '🕵️ Encuentra el error', how: '👆 Toca cada oración donde Jordan rompe una regla (hay 3). Luego toca Revisar.', check: 'Revisar', ok: '✅ ¡Encontraste los 3 errores!', no: '❌ Casi.', miss: 'Te faltó este error', fine: 'Esta estaba bien', found: '¡Bien visto!', pick: 'Toca 3 oraciones', done: '🎉 ¡Encontraste todos los errores!' } :
      { title: '🕵️ Spot the Mistake', how: '👆 Tap every sentence where Jordan breaks a rule (there are 3). Then tap Check.', check: 'Check', ok: '✅ You found all 3 mistakes!', no: '❌ Not quite.', miss: 'You missed this mistake', fine: 'This one was fine', found: 'Good catch!', pick: 'Tap 3 sentences', done: '🎉 You spotted every mistake!' };
    function story() {
      var idx = shuffle(MOMENTS.map(function (m, k) { return k; })).slice(0, 8).sort(function (a, b) { return a - b; }), bad = shuffle(idx.slice()).slice(0, 3);
      frame(main, T.title, n, STORIES);
      main.querySelector('#dv').innerHTML = '<p class="tapnow"><b>' + T.how + '</b></p>';
      main.querySelector('#dq').innerHTML = '<div class="smk">' + idx.map(function (k) { var m = MOMENTS[k], isBad = bad.indexOf(k) >= 0;
        return '<button class="smline" data-k="' + k + '" data-bad="' + (isBad ? 1 : 0) + '" aria-pressed="false"><span class="smi">' + m[0] + '</span><span class="smt">' + esc(isBad ? m[k0 + 1] : m[k0]) + '</span></button>'; }).join('') +
        '</div><div class="row" style="margin-top:10px"><span class="small mute grow" id="smc">' + T.pick + '</span><button class="btn main" id="smchk">' + T.check + '</button></div><div id="dfb"></div>';
      var lines = main.querySelectorAll('.smline');
      lines.forEach(function (b) { b.onclick = function () { if (main.querySelector('.smk.over')) return; var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.classList.toggle('on', on);
        main.querySelector('#smc').textContent = main.querySelectorAll('.smline.on').length + ' / 3'; }; });
      main.querySelector('#smchk').onclick = function () {
        var box = main.querySelector('.smk'); if (box.classList.contains('over')) return; box.classList.add('over'); this.disabled = true;
        var ok = true;
        lines.forEach(function (b) { var bad = b.getAttribute('data-bad') === '1', on = b.classList.contains('on'), m = MOMENTS[+b.getAttribute('data-k')], note = '';
          if (bad && on) { b.classList.add('right'); note = '✅ ' + T.found; }
          else if (bad) { b.classList.add('miss'); ok = false; note = '⚠ ' + T.miss; }
          else if (on) { b.classList.add('wrong'); ok = false; note = '✗ ' + T.fine; }
          if (bad || on) b.insertAdjacentHTML('afterend', '<div class="smwhy ' + (bad ? '' : 'okline') + '"><b>' + note + '</b>' + (bad ? '<div>' + esc(m[k0 + 2]) + '</div>' + lesson(m[7]) : '') + '</div>');
        });
        if (ok) right++; else if (window.PERMIT_MISS) bad.forEach(function (k) { if (!main.querySelector('.smline.right[data-k="' + k + '"]')) window.PERMIT_MISS(MOMENTS[k][7], MOMENTS[k][3]); });
        fb(main, ok, '<b>' + (ok ? T.ok : T.no) + '</b>');
        nextBtn(main, n + 1 >= STORIES, function () { n++; if (n < STORIES) story(); else { if (right === STORIES) did('mistake:perfect'); score(main, '🕵️', right, STORIES, T.done, '#/mistake'); } });
      };
    }
    story();
  }

  function visit(main) { story(main, 'visit', '🪪', 'The DMV Visit', VISIT, '🎉 You’re ready for your visit!', ['#/u/license/2', '📖 Bring the right documents']); }

  // ===================== 🎫 Ticket Detective (2026-12-10, Colleen's batch 22 pictures in anim/ticket) =====================
  // Two pictures of the same situation: tap the driver who did it right. Also used by the class game Ticket or No Ticket? (class.js).
  // [id, question, [good picture, what it shows], [bad picture, what it shows], rule, lesson, class-game text (good), class-game text (bad)]
  // null class text = not in the class game (following distance is a safety rule, not a clear ticket).
  var PAIRS = [
    ['hydrant', 'Which car is parked far enough from the fire hydrant?', ['hydrant-a', 'Parked 20 feet from the hydrant.'], ['hydrant-b', 'Parked 6 feet from the hydrant.'], 'Do not park within 15 feet of a fire hydrant.', ['parking-safety-laws', 4], 'A driver parks 20 feet from a fire hydrant.', 'A driver parks 6 feet from a fire hydrant.'],
    ['stop-sign', 'Which car is parked far enough from the stop sign?', ['stop-sign-b', 'Parked 40 feet before the stop sign.'], ['stop-sign-a', 'Parked 10 feet before the stop sign.'], 'Do not park within 30 feet of a STOP sign, YIELD sign or traffic signal.', ['parking-safety-laws', 4], 'A driver parks 40 feet before a stop sign.', 'A driver parks 10 feet before a stop sign.'],
    ['crosswalk', 'Which car is parked the right way near the crosswalk?', ['crosswalk-parking-a', 'Parked more than 20 feet from the crosswalk.'], ['crosswalk-parking-b', 'Parked on the crosswalk.'], 'Do not park on a crosswalk, or within 20 feet of a crosswalk at an intersection.', ['parking-safety-laws', 4], 'A driver parks more than 20 feet from the crosswalk at an intersection.', 'A driver parks right on the crosswalk at an intersection.'],
    ['driveway', 'Which car is parked the right way?', ['driveway-b', 'Parked past the driveway.'], ['driveway-a', 'Parked across the driveway.'], 'Do not park in front of a driveway.', ['parking-safety-laws', 4], 'A driver parks on the street just past a neighbor’s driveway.', 'A driver parks across a neighbor’s driveway “for just a minute.”'],
    ['bike-lane', 'Which blue car follows the bike lane rule?', ['bike-lane-a', 'Driving in its own lane.'], ['bike-lane-b', 'Parked in the marked bike lane.'], 'Never drive, park, or stop in a marked bike lane.', ['sharing-the-road', 4], 'A driver stays in the travel lane next to a marked bike lane.', 'A driver parks in a marked bike lane to run into a store.'],
    ['no-passing', 'Which blue car follows the lines on the road?', ['no-passing-b', 'Waits behind the gray car.'], ['no-passing-a', 'Crosses the double solid yellow line to pass.'], 'Do not pass where there is a solid yellow line on your side of the road.', ['speed-passing-lanes', 5], 'A driver stays behind a slow car on a road with a double solid yellow line.', 'A driver crosses a double solid yellow line to pass a slow car.'],
    ['following', 'Which driver leaves a safe following distance?', ['following-gap-a', 'Dry road: 4 seconds behind the car ahead.'], ['following-gap-b', 'Dry road: 1 second behind the car ahead.'], 'Stay at least 3 seconds behind the car ahead in good conditions, and more in bad weather.', ['safe-driving', 0], null, null],
    ['blocked', 'The light is green, but traffic is backed up. Which blue car is right?', ['blocked-intersection-b', 'Waits behind the stop line until there is room.'], ['blocked-intersection-a', 'Drives into the intersection and gets stuck there.'], 'Do not drive into an intersection unless there is enough space on the other side, even on a green light.', ['right-of-way', 0], 'On a green light, a driver waits behind the stop line because traffic is backed up on the other side.', 'On a green light, a driver drives into the intersection and gets stuck there, blocking it.'],
    ['school-bus', 'A school bus is stopped on a two-lane road, red lights flashing, stop arm out. Which blue car is right?', ['school-bus-a', 'Stops behind the bus.'], ['school-bus-b', 'Passes the bus.'], 'On a two-lane road, every driver must stop for a school bus with its red lights flashing and stop arm out.', ['special-stops', 4], 'On a two-lane road, a driver stops behind a school bus that has its red lights flashing and stop arm out.', 'On a two-lane road, a driver passes a school bus that has its red lights flashing and stop arm out.'],
    ['pedestrian', 'A person is walking in the crosswalk. Which driver is right?', ['pedestrian-b', 'Stops before the crosswalk.'], ['pedestrian-a', 'Keeps driving toward the person.'], 'You must stop and yield to a person walking in a marked crosswalk.', ['right-of-way', 6], 'A driver stops before a marked crosswalk to let a person walking cross.', 'A driver keeps going while a person is walking in a marked crosswalk in front of the car.'],
    ['center-lane', 'Which blue car uses the center turn lane the right way?', ['center-lane-a', 'Pulls in only to turn left into a driveway.'], ['center-lane-b', 'Drives in it to pass other cars.'], 'The shared center lane (a two-way left turn lane) is only for cars turning left.', ['speed-passing-lanes', 9], 'A driver pulls into the shared center turn lane to turn left into a driveway.', 'A driver drives down the shared center turn lane to pass a line of cars.'],
    ['move-over', 'A police car is stopped on the shoulder with its lights flashing. The left lane is clear. Which blue car is right?', ['move-over-b', 'Slows down and moves into the left lane.'], ['move-over-a', 'Stays in the lane next to the police car at the same speed.'], 'Coming up on a stopped emergency vehicle with flashing lights: slow down, and change to a lane away from it when you can.', ['special-stops', 1], 'A police car is stopped on the shoulder with flashing lights. A driver slows down and moves over a lane.', 'A police car is stopped on the shoulder with flashing lights. The next lane is clear, but a driver stays in the lane beside it at full speed.'],
    ['wrong-way', 'This is a one-way street. Which blue car is going the right way?', ['wrong-way-a', 'Going the way the ONE WAY arrow points.'], ['wrong-way-b', 'Going against the arrow.'], 'ONE WAY: go only in the direction of the arrow.', ['signs', 3], 'On a one-way street, a driver goes the way the ONE WAY arrow points.', 'On a one-way street, a driver goes against the ONE WAY arrow to save time.'],
    ['phone', 'Which driver follows the phone law?', ['phone-use-b', 'The phone stays in the cup holder.'], ['phone-use-a', 'Holds the phone to read it while driving.'], 'In Illinois, you may not use a handheld phone while driving.', ['parking-safety-laws', 7], 'While driving, a driver leaves the phone in the cup holder and doesn’t touch it.', 'While driving, a driver holds the phone to read a text.'],
    ['stop-line', 'A person is about to cross. Which car stopped in the right place?', ['stopline-a', 'Stopped behind the stop line.'], ['stopline-b', 'Stopped with the front of the car in the crosswalk.'], 'At a stop line, stop behind it. Keep the crosswalk clear for people walking.', ['right-of-way', 1], 'A driver stops behind the stop line, before the crosswalk.', 'A driver stops with the front of the car in the crosswalk.'],
    ['bike-pass', 'Which driver is passing the bike the right way?', ['bike3-a', 'Passes slowly with 4 feet of space.'], ['bike3-b', 'Passes with only 1 foot of space.'], 'When you pass a bike, go slowly and leave at least 3 feet of space.', ['sharing-the-road', 4], 'A driver slowly passes a bike with 4 feet of space.', 'A driver passes a bike with only 1 foot of space.'],
    ['blind-spot', 'The blue car wants to move into the right lane. Which driver did it right?', ['blindspot-a', 'Checked the mirrors and over the shoulder first.'], ['blindspot-b', 'Moved over without checking. A car is in the blind spot.'], 'Before you change lanes, signal, check your mirrors, and turn your head to check your blind spot.', ['speed-passing-lanes', 8], null, null],
    ['railroad', 'Traffic is stopped just past the railroad tracks. Which driver did it right?', ['railroad-a', 'Waits before the tracks until there is room.'], ['railroad-b', 'Stopped on the tracks.'], 'Make sure there is room for your car on the other side of the tracks. If there is not, do not cross.', ['special-stops', 7], 'A driver waits before the tracks because there is no room on the other side.', 'A driver stops on the railroad tracks because traffic is backed up.'],
    ['uphill', 'Both cars are parked facing uphill next to a curb. Which front wheels are turned the right way?', ['uphill-a', 'Front wheels turned away from the curb.'], ['uphill-b', 'Front wheels turned toward the curb.'], 'Parked facing uphill with a curb: turn your front wheels away from the curb.', ['parking-safety-laws', 0], null, null],
    ['door', 'A bike is coming up from behind. Which driver did it right?', ['door-a', 'Keeps the door shut until the bike goes by.'], ['door-b', 'Opens the door as the bike comes.'], 'Do not open a door on the traffic side unless it is safe. Check for bikes first.', ['sharing-the-road', 5], 'A driver keeps the car door shut until a bike goes by.', 'A driver opens the car door just as a bike comes by.'],
    ['right-turn', 'Which right turn is done the right way?', ['right-turn-near-curb', 'Stays close to the curb and turns into the right lane.'], ['right-turn-swing-wide', 'Swings wide into the lane for oncoming traffic.'], 'On a right turn, stay close to the curb and turn into the right-hand lane.', ['right-of-way', 8], null, null],
    ['left-turn', 'Which left turn is done the right way?', ['left-turn-near-lane', 'Goes into the intersection, then turns into the closest lane.'], ['left-turn-cut-corner', 'Cuts the corner and ends up in the wrong lane.'], 'On a left turn, keep your wheels straight until you start to turn, then finish in the lane closest to where you are going.', ['right-of-way', 8], null, null],
    ['lane-center', 'Which car is driving in the right place in its lane?', ['lane-position-centered', 'In the middle of its lane.'], ['lane-position-drifting-left', 'Drifting over the center line.'], 'Stay in the middle of your lane, on the right side of the center line.', ['speed-passing-lanes', 6], null, null],
    ['curve', 'Which path through the curve is right?', ['curve-stay-in-lane', 'Stays in its own lane through the curve.'], ['curve-crossing-centerline', 'Cuts across the center line into the other lane.'], 'Slow down before a curve and stay in your own lane all the way through it.', ['speed-passing-lanes', 1], null, null]];

  var TK = 'anim/ticket/';
  function detective(main) {
    var deck = shuffle(PAIRS).slice(0, 8), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('detective:perfect'); return score(main, '🎫', right, deck.length, '🎉 You spot the right driver every time!', '#/detective'); }
      var P = deck[i], sides = shuffle([[P[2], 1], [P[3], 0]]);
      frame(main, '🎫 Ticket Detective', i, deck.length);
      main.querySelector('#dv').innerHTML = '<p class="dq1"><b>' + esc(P[1]) + '</b></p><div class="tapnow">👆 Tap the picture of the driver who did it right.</div><div class="pair">' +
        sides.map(function (s, k) { return '<button class="pk" data-ok="' + s[1] + '"><span class="pl">' + 'AB'[k] + '</span><img src="' + TK + s[0][0] + '.jpg" alt="' + esc(s[0][1]) + '"><span class="pc">' + esc(s[0][1]) + '</span></button>'; }).join('') + '</div>';
      main.querySelector('#dq').innerHTML = '<div id="dfb"></div>';
      main.querySelectorAll('.pk').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-ok') === '1'; if (ok) right++;
        main.querySelectorAll('.pk').forEach(function (x) { x.disabled = true; x.classList.add(x.getAttribute('data-ok') === '1' ? 'right' : 'wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ Not quite. The green picture shows the driver who did it right.') + '</b><div>' + esc(P[4]) + '</div>' + (!ok && window.PERMIT_MISS && window.PERMIT_MISS(P[5], P[1] + ' ' + P[4]) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + lesson(P[5]));
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); });
      }; });
    }
    round();
  }

  // ===================== 🅿️ Parallel Parking (2026-12-10, Colleen's batch 27 pictures in anim/parallel) =====================
  // Watch: the 6 steps one at a time. What Comes Next?: a picture, pick the next move. No timer, try as often as you like.
  // The steps are common driving practice (the handbook, page 35, gives the rule: within 12 inches of the curb, facing the way traffic moves).
  var PP = 'anim/parallel/', PREF = ['parking-safety-laws', 1];
  var PSTEPS = [
    ['Line up beside the front car', 'Check traffic and turn on your right turn signal. Pull up beside the car parked in front of the space, and stop.', 'Leave a little space between your car and the parked car.'],
    ['Back up slowly while steering right', 'Shift to reverse. Look all around, including behind you. Turn the wheel right and back up slowly.', 'The back of your car swings toward the curb.'],
    ['Stop, then steer left', 'When the back of your car is in the space, stop. Turn the wheel all the way left.', 'Check that the front of your car will clear the parked car.'],
    ['Back up slowly while steering left', 'Keep looking all around and back up slowly. The front of your car swings into the space.', 'Stop before you get close to the car behind you.'],
    ['Straighten the wheels and stop', 'Turn the wheel back to straight. Pull forward or back a little so your car is centered in the space.', 'Your right wheels must be within 12 inches of the curb.'],
    ['Secure the car', 'Shift to Park and set the parking brake. Turn off your signal.', 'Check for bikes and cars before you open your door.']];
  var PQS = [
    [1, 'The driver has signaled and stopped beside the front car. What comes next?', ['Shift to reverse and back up slowly while steering right.', 'Drive forward into the space, front first.', 'Steer left and back straight in.'], 'After you line up, back up slowly with the wheel turned right. The back of the car swings toward the curb.'],
    [2, 'The driver is backing into the space. Which way is the steering wheel turned?', ['To the right, toward the curb', 'To the left, away from the curb', 'Straight'], 'First you back up steering right, so the back of the car swings toward the curb.'],
    [3, 'The back of the car is in the space. What comes next?', ['Stop, turn the wheel left, then keep backing up slowly.', 'Keep steering right until the tire touches the curb.', 'Shift to drive and pull out quickly.'], 'When the back of the car is in the space, stop and turn the wheel left. The front then swings in.'],
    [4, 'The front of the car is swinging into the space. What comes next?', ['Straighten the wheels, stop, and center the car in the space.', 'Turn the wheel right again and keep backing up.', 'Back up until you touch the car behind you.'], 'Once the car is almost straight, straighten the wheels, stop, and pull forward or back a little to center it.'],
    [5, 'The car is straight in the space. On a two-way street, how close to the curb must the right wheels be?', ['Within 12 inches', 'Within 18 inches', 'Within 3 feet'], 'On a two-way street, park with your right wheels within 12 inches of the curb, facing the way traffic moves.'],
    [6, 'The car is parked straight and close to the curb. What is left to do?', ['Shift to Park and set the parking brake.', 'Turn the wheels toward the street.', 'Leave it in drive with your foot on the brake.'], 'To finish, shift to Park, set the parking brake, and check for bikes and cars before you open your door.']];
  // 🔧 Check the Parking (batch 28): judge a finished or almost-finished parking job. [picture, question, [right, wrong, wrong], why]
  var PCHK = [
    ['finish-parallel-8-inches', 'Is this car parked the right way?', ['Yes. It is straight and within 12 inches of the curb.', 'No. It is too far from the curb.', 'No. It is crooked.'], 'The right wheels are straight with the curb and 8 inches from it. Within 12 inches is the rule.'],
    ['finish-too-far-30-inches', 'What needs fixing?', ['It is too far from the curb. It must be within 12 inches.', 'It is crooked.', 'Nothing. It is parked right.'], 'The car is 30 inches from the curb. Check all around, then slowly move it closer.'],
    ['finish-at-angle', 'Is the car finished parking?', ['No. It is crooked. Straighten it so the wheels are parallel to the curb.', 'Yes. Close enough is fine.', 'No. It needs to touch the curb.'], 'Straighten the car so the wheels are parallel to the curb, with room in front and behind.'],
    ['front-bumper-contact', 'The front of the blue car is about to hit the car ahead. What should you do?', ['Stop before you touch it. Check all around, then fix it slowly.', 'Keep going slowly. A small tap is OK.', 'Turn the wheel right and keep driving.'], 'Stop before you make contact. Check all around, then make a slow correction if there is room.'],
    ['rear-bumper-contact', 'The back of the blue car is about to hit the car behind. What should you do?', ['Stop right away. Check, then pull forward slowly when it is clear.', 'Keep backing up. Bumpers are made for that.', 'Turn the wheel left and keep backing up.'], 'Stop before you make contact. Check all around, and pull forward only when it is clear.'],
    ['curb-contact', 'What is wrong with this parking job?', ['The right wheels are on the curb. Stop and fix it without climbing the curb.', 'Nothing. Touching the curb is fine.', 'The car is too far from the curb.'], 'The wheels have reached the curb. Stop, check, and move the car back off the curb carefully.'],
    ['parking-space-16-feet', 'This space is 16 feet long. Your car is 15 feet long. Is it a good space to parallel park in?', ['No. You need much more room than just your car’s length.', 'Yes. Your car fits, with a foot to spare.', 'Yes, if you back in fast.'], 'To parallel park, you need room to swing in. Pick a space with plenty of extra room in front and behind.']];
  var PSTEER = [['steering-left', 'To the left'], ['steering-straight', 'Straight ahead'], ['steering-right', 'To the right']];
  function parCheck(main) {
    var st = PSTEER[Math.floor(Math.random() * 3)];
    var deck = shuffle(PCHK.concat([[st[0], 'Look at the steering wheel. Which way are the front wheels turned?', [st[1]].concat(PSTEER.filter(function (x) { return x !== st; }).map(function (x) { return x[1]; })), 'The front wheels turn the same way you turn the steering wheel.']])), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('parallel:check'); return score(main, '🔧', right, deck.length, '🎉 You can spot every parking mistake!', '#/parallel?check', ['#/parallel?watch', '▶ Watch the Steps']); }
      var P = deck[i], order = shuffle([0, 1, 2]);
      frame(main, '🔧 Check the Parking', i, deck.length);
      main.querySelector('#dv').innerHTML = '<img src="' + PP + P[0] + '.jpg" alt="' + esc(P[1]) + '" style="width:100%;border-radius:12px">';
      main.querySelector('#dq').innerHTML = '<p><b>' + esc(P[1]) + '</b></p><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(P[2][k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-k') === '0'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(P[2][0])) + '</b><div>' + esc(P[3]) + '</div>' + lesson(PREF));
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }
  var PLOOK = [['approach-parking-space', 'Through the windshield'], ['side-mirror-nearby-car', 'Side mirror: a car nearby'], ['side-mirror-curb', 'Side mirror: the curb'], ['rearview-mirror-nearby-car', 'Rearview mirror']];

  function parallel(main) {
    var mode = (location.hash.split('?')[1] || '').split('&')[0];
    if (mode === 'watch') return parWatch(main, 0);
    if (mode === 'quiz') return parQuiz(main);
    if (mode === 'check') return parCheck(main);
    main.innerHTML = '<div class="card dr3" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">🅿️ Parallel Parking</h2><button class="k-spk noprint" aria-label="Read aloud" data-say="kread">🔊 <span>Read Aloud</span></button></div>' +
      '<p>Learn to park between two cars, one step at a time. There is no timer. Go back and try again as often as you like.</p>' +
      '<img src="' + PP + 'step6.jpg" alt="A blue car parked between a red car and a white car, close to the curb." style="width:100%;border-radius:12px">' +
      '<div class="row" style="margin-top:12px"><a class="btn main" href="#/parallel?watch">▶ Watch the Steps</a><a class="btn" href="#/parallel?quiz">🧩 What Comes Next?</a><a class="btn" href="#/parallel?check">🔧 Check the Parking</a><a class="btn" href="#/">🏠 Course</a></div>' +
      '<p class="small mute">The handbook gives the rule (within 12 inches of the curb, facing the way traffic moves). The steps are the way most driving teachers show it. Your car and your teacher may use different reference points.</p>' + lesson(PREF) + '</div>';
  }
  function parWatch(main, n) {
    var s = PSTEPS[n];
    main.innerHTML = '<div class="card dr3" id="kread"><div class="top"><span>🅿️ Parallel Parking · Step ' + (n + 1) + ' of 6</span><button class="k-spk noprint" aria-label="Read aloud" data-say="kread">🔊 <span>Read Aloud</span></button></div>' +
      '<img src="' + PP + 'step' + (n + 1) + '.jpg" alt="' + esc(s[0]) + '" style="width:100%;border-radius:12px">' +
      '<h3 style="margin:10px 0 4px">' + (n + 1) + '. ' + esc(s[0]) + '</h3><p style="margin:0 0 6px">' + esc(s[1]) + '</p><div class="tapnow">💡 ' + esc(s[2]) + '</div>' + (n === 1 ? '<p style="margin:8px 0 4px"><b>Look all around before and while you back up:</b></p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px">' + PLOOK.map(function (v) { return '<figure style="margin:0"><img src="' + PP + v[0] + '.jpg" alt="' + esc(v[1]) + '" style="width:100%;height:110px;object-fit:cover;border-radius:10px"><figcaption class="small">' + esc(v[1]) + '</figcaption></figure>'; }).join('') + '</div><p class="small">…and turn your head to look behind you through the back window. Don’t rely only on mirrors or a camera.</p>' : '') + (n === 5 ? lesson(PREF) : '') +
      '<div class="row" style="margin-top:10px">' + (n ? '<button class="btn" id="pback"><span aria-hidden="true">⬅</span> Back</button>' : '<a class="btn" href="#/parallel"><span aria-hidden="true">⬅</span> Back</a>') + '<span class="grow"></span>' +
      (n < 5 ? '<button class="btn main" id="pnext">Next <span aria-hidden="true">➜</span></button>' : '<a class="btn main" href="#/parallel?quiz">🧩 What Comes Next?</a>') + '</div></div>';
    if (main.querySelector('#pback')) main.querySelector('#pback').onclick = function () { parWatch(main, n - 1); };
    if (main.querySelector('#pnext')) main.querySelector('#pnext').onclick = function () { parWatch(main, n + 1); };
    window.scrollTo(0, 0);
  }
  function parQuiz(main) {
    var i = 0, right = 0;
    function round() {
      if (i >= PQS.length) { if (right === PQS.length) did('parallel:perfect'); return score(main, '🅿️', right, PQS.length, '🎉 You know every step!', '#/parallel?quiz', ['#/parallel?watch', '▶ Watch the Steps']); }
      var P = PQS[i], order = shuffle([0, 1, 2]);
      frame(main, '🅿️ What Comes Next?', i, PQS.length);
      main.querySelector('#dv').innerHTML = '<img src="' + PP + 'quiz' + P[0] + '.jpg" alt="Step ' + P[0] + ' of parallel parking: the blue car, the parked cars, and the curb." style="width:100%;border-radius:12px">';
      main.querySelector('#dq').innerHTML = '<p><b>' + esc(P[1]) + '</b></p><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(P[2][k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-k') === '0'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(P[2][0])) + '</b><div>' + esc(P[3]) + '</div>' + (P[0] === 5 && !ok && window.PERMIT_MISS && window.PERMIT_MISS(PREF, P[1] + ' ' + P[2][0]) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + lesson(PREF));
        nextBtn(main, i + 1 >= PQS.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }

  // ===================== 🔄 Turnabouts and Parking Lots (2026-12-10, Colleen's batch 29 pictures in anim/moves) =====================
  // [id, icon, title, start text (only when frame 00 is a start picture) or null, [steps], lesson]. Steps show frame k (or k+1 when there is a start picture).
  var MV = 'anim/moves/';
  var MOVES = [
    ['two-point-left-alley', '↩️', 'Turnabout using an alley', 'Start in your lane. The alley is on your left.', ['Signal left. Check traffic, then turn into the alley when it is clear.', 'Pull all the way into the alley and stop.', 'Before you back across the sidewalk, stop. Yield to people walking and to traffic.', 'Back up slowly into the near lane, looking behind you and all around. Stop, shift to drive, and go when it is safe.'], ['license', 8]],
    ['three-point-turn', '🔄', 'Three-point turn', 'Start on the right side of a street with no traffic coming.', ['Check all around and signal left. Turn left slowly toward the other side. Stop before the curb.', 'Check all around again. Back up slowly while steering right. Stop before you reach the edge of the road.', 'Check traffic. Drive forward while steering left, and straighten out in your lane.'], null],
    ['right-angle-parking', '↘️', 'Angle parking (space on the right)', null, ['Check traffic and signal toward the space. Drive slowly, with room to turn.', 'Turn toward the middle of the space.', 'Straighten the wheels as the car lines up. Stop before the end of the space, then shift to Park.'], null],
    ['left-angle-parking', '↗️', 'Angle parking (space on the left)', null, ['Check traffic and signal toward the space. Drive slowly, with room to turn.', 'Turn toward the middle of the space.', 'Straighten the wheels as the car lines up. Stop before the end of the space, then shift to Park.'], null],
    ['perpendicular-parking', '⬇️', 'Pulling into a parking space', null, ['Check all around and signal toward the space.', 'Turn slowly into the space. Watch both front corners of your car.', 'Straighten, center the car, and stop before the end line.'], null],
    ['reverse-parking', '⬆️', 'Backing into a parking space', null, ['Drive slowly past the space and stop. Check your mirrors, your blind spots, and behind you.', 'Back up slowly, steering toward the space. Watch the front of your car swing out.', 'Straighten as the car lines up and keep backing slowly. Stop before the end of the space.'], null],
    ['backing-out', '🔙', 'Backing out of a parking space', null, ['Check all around. Yield to people walking and to cars, then back up slowly.', 'Back straight until the front of your car is past the cars next to you.', 'Turn slowly to line up with the aisle. Stop, check traffic, and shift to drive.'], null],
    ['leave-curb', '➡️', 'Pulling away from the curb', null, ['Signal left. Check your mirrors and look over your left shoulder. Yield to traffic.', 'Pull forward slowly and steer away from the curb. Make sure you clear the car ahead.', 'Straighten out in the lane, and turn off your signal.'], null]];
  var SPK = '<button class="k-spk noprint" aria-label="Read aloud" data-say="kread">🔊 <span>Read Aloud</span></button>';
  function moves(main) {
    var q = (location.hash.split('?')[1] || '').split('&')[0];
    if (q === 'quiz') return movesQuiz(main);
    var M = MOVES.filter(function (m) { return m[0] === q; })[0];
    if (M) return moveSteps(main, M, 0);
    main.innerHTML = '<div class="card dr3" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">🔄 Turnabouts and Parking Lots</h2>' + SPK + '</div>' +
      '<p>Pick a move to see it step by step. Every move starts the same way: <b>check all around, signal, and go slowly.</b></p>' +
      '<div class="row" style="margin:0 0 10px"><a class="btn main" href="#/moves?quiz">🧩 Name That Move</a><a class="btn" href="#/parallel">🅿️ Parallel Parking</a></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px">' + MOVES.map(function (m) {
        return '<a class="pk" href="#/moves?' + m[0] + '" style="text-decoration:none"><img src="' + MV + m[0] + '-sequence.jpg" alt="" style="width:100%;border-radius:10px"><span class="pc"><b>' + m[1] + ' ' + esc(m[2]) + '</b></span></a>'; }).join('') + '</div>' +
      '<h3 style="margin:16px 0 6px">💡 Good to know</h3><div class="pair">' +
      '<figure style="margin:0"><img src="' + MV + 'reverse-front-swing.jpg" alt="A car backing up and turning. Its front end swings out the other way." style="width:100%;border-radius:10px"><figcaption>When you back up and turn, the <b>front</b> of your car swings out the other way. Watch it so you don’t hit the car next to you.</figcaption></figure>' +
      '<figure style="margin:0"><img src="' + MV + 'front-rear-wheel-paths.jpg" alt="A turning car. The back wheels take a tighter path than the front wheels." style="width:100%;border-radius:10px"><figcaption>When you turn, your <b>back wheels</b> take a tighter path than your front wheels. Leave room at corners and curbs.</figcaption></figure></div>' +
      '<p class="small mute">These pictures show the usual way to do each move. Follow your driving teacher if they show you a different way. Neighboring spaces are empty in the pictures.</p>' +
      '<div class="row" style="margin-top:10px"><a class="btn" href="#/">🏠 Course</a></div></div>';
  }
  function moveSteps(main, M, n) {
    var steps = (M[3] ? [M[3]] : []).concat(M[4]), N = steps.length, last = n >= N;
    var pic = last ? M[0] + '-sequence' : M[0] + '-frame-0' + n;
    var label = M[3] ? (n === 0 ? 'Start' : 'Step ' + n + ' of ' + (N - 1)) : 'Step ' + (n + 1) + ' of ' + N;
    main.innerHTML = '<div class="card dr3" id="kread"><div class="top"><span>' + M[1] + ' <span>' + esc(M[2]) + '</span> · <span>' + (last ? 'The whole move' : label) + '</span></span>' + SPK + '</div>' +
      '<img src="' + MV + pic + '.jpg" alt="' + esc(M[2]) + '" style="width:100%;border-radius:12px">' +
      (last ? '<p><b>The whole move.</b> The numbers show where the car goes, in order. The dotted line is the path of the back wheels.</p>' + (M[5] ? lesson(M[5]) : '') : '<p style="font-size:1.1em;margin:10px 0">' + esc(steps[n]) + '</p>') +
      '<div class="row" style="margin-top:10px">' + (n ? '<button class="btn" id="mback"><span aria-hidden="true">⬅</span> Back</button>' : '<a class="btn" href="#/moves"><span aria-hidden="true">⬅</span> All Moves</a>') + '<span class="grow"></span>' +
      (last ? '<a class="btn main" href="#/moves">All Moves</a>' : '<button class="btn main" id="mnext">Next <span aria-hidden="true">➜</span></button>') + '</div></div>';
    if (main.querySelector('#mback')) main.querySelector('#mback').onclick = function () { moveSteps(main, M, n - 1); };
    if (main.querySelector('#mnext')) main.querySelector('#mnext').onclick = function () { moveSteps(main, M, n + 1); };
    window.scrollTo(0, 0);
  }
  function movesQuiz(main) {
    var deck = shuffle(MOVES), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('moves:perfect'); return score(main, '🔄', right, deck.length, '🎉 You know every move!', '#/moves?quiz', ['#/moves', 'All Moves']); }
      var M = deck[i], wrong = shuffle(MOVES.filter(function (x) { return x !== M; })).slice(0, 2), ch = shuffle([M].concat(wrong));
      frame(main, '🧩 Name That Move', i, deck.length);
      main.querySelector('#dv').innerHTML = '<img src="' + MV + M[0] + '-sequence.jpg" alt="A car making a move, shown in numbered steps." style="width:100%;border-radius:12px">';
      main.querySelector('#dq').innerHTML = '<p><b>The numbers show where the car goes, in order. Which move is this?</b></p><div class="opts">' + ch.map(function (x) { return '<button class="opt" data-ok="' + (x === M ? 1 : 0) + '"><span>' + esc(x[2]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-ok') === '1'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-ok') === '1') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(M[2])) + '</b><div>' + M[4].map(function (s, k) { return (k + 1) + '. ' + esc(s); }).join('<br>') + '</div>' + (M[5] ? lesson(M[5]) : ''));
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }

  // ===================== ⏪ Backing Up (2026-12-10, Colleen's batch 30 pictures in anim/reverse) =====================
  var RV = 'anim/reverse/', RREF = ['license', 8];
  var RSTEPS = [
    ['straight-line-50-feet', 'Back up straight', 'On the driving exam, you back up about 50 feet, slowly and in a straight line. Turn your head to the right and look out the back window.', 'driver-looking-back', 'Turn your head and look back. Can’t turn your head because of a health condition? Tell the examiner. You may use your mirrors.'],
    ['reverse-steer-left', 'Turn the wheel left: the back goes left', 'When you back up with the wheel turned left, the back of the car moves left, and the front swings right.', null, ''],
    ['reverse-steer-right', 'Turn the wheel right: the back goes right', 'When you back up with the wheel turned right, the back of the car moves right, and the front swings left.', null, ''],
    ['front-end-swing', 'Watch the front of your car too', 'When you back up and turn, the front corners of your car swing out the other way. Look forward now and then to check them.', null, ''],
    ['backing-around-corner', 'Backing around a corner', 'Check the whole path: behind you, beside you, and the front of your car. If you can’t see well or you are not sure there is room, stop.', null, ''],
    ['backup-camera-display', 'A camera is a helper, not a replacement', 'A backup camera can miss people, bikes, and cars at the sides. Use your mirrors, and turn your head to look.', null, '']];
  var RQS = [
    ['straight-line-50-feet', 'On the driving exam, how should you back up?', ['Slowly and straight, about 50 feet, turning your head to look out the back window.', 'Quickly, so it is over fast, using only the camera.', 'Using only your mirrors, without turning your head.'], 'Back up slowly and smoothly in a straight line. Turn your head to the right and look to the rear.', 1],
    ['quiz-steer-left', 'The front wheels are turned left. You back up. Which way does the back of the car go?', ['Left', 'Right', 'Straight back'], 'Backing up, the back of the car goes the way you turn the wheel: left. The front swings right.'],
    ['quiz-steer-right', 'The front wheels are turned right. You back up. Which way does the back of the car go?', ['Right', 'Left', 'Straight back'], 'Backing up, the back of the car goes the way you turn the wheel: right. The front swings left.'],
    ['front-end-swing', 'You are backing up and turning. What else must you watch?', ['The front corners of your car, which swing out the other way.', 'Nothing. Only the back of the car moves.', 'Only the backup camera.'], 'When you back up and turn, the front of your car swings out. Check it so you don’t hit anything.'],
    ['cone-drifting', 'You are backing between cones and drifting toward one. What should you do?', ['Stop before you hit it. Check, then make a small fix or pull forward and line up again.', 'Speed up to get past it.', 'Keep going. Cones are soft.'], 'Stop before you touch the cone. Then fix it slowly. Stopping to fix it is always OK.'],
    ['cone-stop-and-reposition', 'The car is about to hit a cone. Should you keep backing up?', ['No. Stop, then pull forward and line up again.', 'Yes. Finish first, then fix it.', 'Yes, but turn the wheel hard.'], 'Stop before you hit the cone, then pull forward and try again.'],
    ['correction-crooked', 'The car is crooked between the lines. How can you fix it?', ['Stop, check all around, and pull forward to straighten. Then back up again.', 'Keep backing and hope it straightens out.', 'Turn the wheel all the way and speed up.'], 'Stop, check the space around you, and pull forward to straighten out if you need to.'],
    ['backup-camera-display', 'Is a backup camera enough by itself?', ['No. Also check your mirrors and turn your head to look.', 'Yes. The camera shows everything.', 'Yes, if the lines on the screen are green.'], 'A camera can miss people, bikes, and cars at the sides. Always check all around too.']];
  function reverse(main) {
    var q = (location.hash.split('?')[1] || '').split('&')[0];
    if (q === 'quiz') return revQuiz(main);
    if (q === 'watch') return revWatch(main, 0);
    main.innerHTML = '<div class="card dr3" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">⏪ Backing Up</h2>' + SPK + '</div>' +
      '<p>Learn to back up slowly and safely, and what to do when it goes wrong. There is no timer. Stopping to fix your position is always OK.</p>' +
      '<img src="' + RV + 'straight-line-50-feet.jpg" alt="A car backing up 50 feet in a straight line." style="width:100%;border-radius:12px">' +
      '<div class="row" style="margin-top:12px"><a class="btn main" href="#/reverse?watch">▶ Watch the Steps</a><a class="btn" href="#/reverse?quiz">🧩 Backing Up Quiz</a><a class="btn" href="#/moves">🔄 Turnabouts and Parking Lots</a><a class="btn" href="#/">🏠 Course</a></div>' + lesson(RREF) + '</div>';
  }
  function revWatch(main, n) {
    var s = RSTEPS[n], N = RSTEPS.length;
    main.innerHTML = '<div class="card dr3" id="kread"><div class="top"><span>⏪ <span>Backing Up</span> · <span>Step ' + (n + 1) + ' of ' + N + '</span></span>' + SPK + '</div>' +
      '<img src="' + RV + s[0] + '.jpg" alt="' + esc(s[1]) + '" style="width:100%;max-height:48vh;object-fit:contain;' + (s[0] === 'backup-camera-display' ? 'max-width:360px;display:block;margin:0 auto;' : '') + 'border-radius:12px">' +
      '<h3 style="margin:10px 0 4px">' + esc(s[1]) + '</h3><p style="margin:0 0 6px">' + esc(s[2]) + '</p>' +
      (s[3] ? '<div class="row" style="align-items:center;gap:10px"><img src="' + RV + s[3] + '.jpg" alt="A driver turning her head to look out the back window." style="width:130px;border-radius:10px"><p class="small grow" style="margin:0">' + esc(s[4]) + '</p></div>' : '') +
      (n === 0 ? lesson(RREF) : '') +
      '<div class="row" style="margin-top:10px">' + (n ? '<button class="btn" id="rback"><span aria-hidden="true">⬅</span> Back</button>' : '<a class="btn" href="#/reverse"><span aria-hidden="true">⬅</span> Back</a>') + '<span class="grow"></span>' +
      (n < N - 1 ? '<button class="btn main" id="rnext">Next <span aria-hidden="true">➜</span></button>' : '<a class="btn main" href="#/reverse?quiz">🧩 Backing Up Quiz</a>') + '</div></div>';
    if (main.querySelector('#rback')) main.querySelector('#rback').onclick = function () { revWatch(main, n - 1); };
    if (main.querySelector('#rnext')) main.querySelector('#rnext').onclick = function () { revWatch(main, n + 1); };
    window.scrollTo(0, 0);
  }
  function revQuiz(main) {
    var deck = shuffle(RQS), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('reverse:perfect'); return score(main, '⏪', right, deck.length, '🎉 You know how to back up safely!', '#/reverse?quiz', ['#/reverse?watch', '▶ Watch the Steps']); }
      var P = deck[i], order = shuffle([0, 1, 2]);
      frame(main, '🧩 Backing Up Quiz', i, deck.length);
      main.querySelector('#dv').innerHTML = '<img src="' + RV + P[0] + '.jpg" alt="' + esc(P[1]) + '" style="width:100%;max-height:48vh;object-fit:contain;' + (P[0] === 'backup-camera-display' ? 'max-width:360px;display:block;margin:0 auto;' : '') + 'border-radius:12px">';
      main.querySelector('#dq').innerHTML = '<p><b>' + esc(P[1]) + '</b></p><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(P[2][k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-k') === '0'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(P[2][0])) + '</b><div>' + esc(P[3]) + '</div>' + (P[4] ? lesson(RREF) : ''));
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }

  // ===================== ↪️ Turn Into the Right Lane (2026-12-10, Colleen's batch 31 pictures in anim/turns) =====================
  // The blue car is where you start; the see-through car is where that path ends. [picture, question, [right, wrong, wrong], why]
  var TN = 'anim/turns/', TREF = ['right-of-way', 8];
  var TQS = [
    ['right-turn-multilane-near', 'Is this a good path for a right turn?', ['Yes. It turns into the right lane, closest to the curb.', 'No. It should turn into the far lane.', 'No. It should swing wide first.'], 'On a right turn, stay close to the curb and turn into the right-hand lane, unless signs or markings say otherwise.'],
    ['right-turn-multilane-wide', 'What should this driver do differently?', ['Turn into the right lane. Change lanes later, when it is safe.', 'Nothing. Any lane is fine on a right turn.', 'Turn faster so the turn is shorter.'], 'On a right turn, turn into the right-hand lane. If you need another lane, signal and change lanes later.'],
    ['left-turn-multilane-near', 'Is this a good path for a left turn?', ['Yes. It ends in the closest lane going the new way.', 'No. It should end in the far lane.', 'No. It should start turning before the intersection.'], 'On a left turn, finish in the lane closest to where you are going. Follow any turn-lane markings.'],
    ['left-turn-multilane-wide', 'What could this driver do better?', ['Finish in the closest lane, then signal and change lanes later if needed.', 'Nothing. The far lane is always best.', 'Cut the corner to save time.'], 'The handbook teaches finishing a left turn in the closest lane. Changing lanes is a separate move, after the turn.'],
    ['left-two-way-onto-one-way', 'The cross street is one-way to the left. Is this a good left turn?', ['Yes. It turns into the closest lane.', 'No. It should end in the far lane.', 'No. You may never turn onto a one-way street.'], 'Turning onto a one-way street, finish in the closest lane. Change lanes later if you need to.'],
    ['left-one-way-onto-two-way', 'You are on a one-way street. Which lane should you start a left turn from?', ['The left lane', 'The right lane', 'Either lane. It doesn’t matter.'], 'On a one-way street, start a left turn from the left lane, and finish in the closest lane going your way.'],
    ['left-one-way-onto-one-way', 'Both streets are one-way. Is this left turn done right?', ['Yes. It goes from the left lane into the closest lane.', 'No. It should start from the right lane.', 'No. It should end in the far lane.'], 'From a one-way street, start a left turn from the left lane, and finish in the closest lane.'],
    ['lane-position-drifting-right', 'What is wrong here?', ['The car is too close to the edge of the road.', 'The car is too close to the center line.', 'Nothing. It is in the middle of its lane.'], 'Stay in the middle of your lane. If you drift, correct gently when it is safe.', ['speed-passing-lanes', 6]]];
  var TVIEWS = [['approach-right-turn-view', 'Turning right: watch the curb, people crossing, and cross traffic.'], ['approach-left-turn-view', 'Turning left: wait for oncoming traffic to clear.'], ['one-way-street-view', 'Read the ONE WAY sign before you pick a lane.'], ['rural-curve-view', 'Curve ahead: slow down before it, and stay in your lane.'], ['parking-lot-corner-view', 'Parking lot corner: go slowly and watch for people walking.']];
  function turns(main) {
    var q = (location.hash.split('?')[1] || '').split('&')[0];
    if (q === 'quiz') return turnsQuiz(main);
    main.innerHTML = '<div class="card dr3" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">↪️ Turn Into the Right Lane</h2>' + SPK + '</div>' +
      '<p><b>Right turn:</b> stay close to the curb and turn into the right-hand lane.<br><b>Left turn:</b> finish in the lane closest to where you are going.<br>Change lanes later, as a separate move, if you need to.</p>' +
      '<div class="row" style="margin:0 0 10px"><a class="btn main" href="#/turns?quiz">🧩 Pick the Right Path</a><a class="btn" href="#/detective">🎫 Ticket Detective</a></div>' +
      '<h3 style="margin:12px 0 6px">👀 Look before you turn</h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px">' + TVIEWS.map(function (v) {
        return '<figure style="margin:0"><img src="' + TN + v[0] + '.jpg" alt="' + esc(v[1]) + '" style="width:100%;border-radius:10px"><figcaption class="small">' + esc(v[1]) + '</figcaption></figure>'; }).join('') + '</div>' +
      lesson(TREF) + '<div class="row" style="margin-top:10px"><a class="btn" href="#/">🏠 Course</a></div></div>';
  }
  function turnsQuiz(main) {
    var deck = shuffle(TQS), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('turns:perfect'); return score(main, '↪️', right, deck.length, '🎉 You pick the right lane every time!', '#/turns?quiz', ['#/turns', '↪️ Turn Into the Right Lane']); }
      var P = deck[i], order = shuffle([0, 1, 2]);
      frame(main, '🧩 Pick the Right Path', i, deck.length);
      main.querySelector('#dv').innerHTML = '<img src="' + TN + P[0] + '.jpg" alt="An intersection seen from above. The blue car shows where you start, and the see-through car shows where the dotted path ends." style="width:100%;max-height:48vh;object-fit:contain;border-radius:12px"><p class="small mute" style="margin:4px 0 0">The blue car is where you start. The see-through car is where the dotted path ends.</p>';
      main.querySelector('#dq').innerHTML = '<p><b>' + esc(P[1]) + '</b></p><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(P[2][k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-k') === '0'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(P[2][0])) + '</b><div>' + esc(P[3]) + '</div>' + (!ok && window.PERMIT_MISS && window.PERMIT_MISS(P[4] || TREF, P[1] + ' ' + P[2][0] + ' ' + P[3]) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + lesson(P[4] || TREF));
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }

  // ===================== 🎛️ Car Control (2026-12-10, Colleen's batch 32 pictures in anim/control) =====================
  // Not in the handbook: steering and pedal technique from NHTSA's steering guidance and usual driver-ed teaching (labeled on the page).
  var CT = 'anim/control/';
  var CSTEPS = [
    [['hands-on-wheel'], 'Hands on the wheel', 'Hold the wheel with both hands on opposite sides, about where 9 and 3 are on a clock.'],
    [['automatic-pedal-brake'], 'One foot for both pedals', 'In a car with an automatic transmission, use your right foot for both the gas and the brake. Rest your left foot on the floor.'],
    [['push-pull-01-ready'], 'Push-pull steering: get ready', 'Start with your hands on opposite sides of the wheel. Each hand stays on its own side the whole time.'],
    [['push-pull-02-push'], 'Push-pull: push up', 'To turn right, your left hand pushes the wheel up. Your right hand slides up to meet it.'],
    [['push-pull-03-pull'], 'Push-pull: pull down', 'Your right hand pulls the wheel down. Your left hand slides back down. Repeat if you need more turn.'],
    [['push-pull-04-return'], 'Push-pull: straighten out', 'To straighten, do the same moves the other way. Keep both hands on the wheel. For a left turn, everything is the other way around.'],
    [['hand-over-hand-01-ready'], 'Hand-over-hand: for sharp, slow turns', 'Hand-over-hand steering is for sharp turns at low speed, like parking.'],
    [['hand-over-hand-02-push'], 'Hand-over-hand: push', 'To turn right, your left hand pushes the wheel up while your right hand lets go.'],
    [['hand-over-hand-03-cross'], 'Hand-over-hand: reach across', 'Your right hand reaches across and grabs the wheel near the top on the left side.'],
    [['hand-over-hand-04-pull'], 'Hand-over-hand: pull around', 'Your right hand pulls the wheel around. Your left hand lets go and gets ready to grab again.'],
    [['return-to-center'], 'Bring the wheel back to center', 'As the car straightens out, guide the wheel back with your hands. Don’t let it spin back on its own.'],
    [['smooth-acceleration-braking', 'abrupt-acceleration-braking'], 'Smooth, not sudden', 'Speed up and slow down gradually (first graph). Sudden changes (second graph) make the car harder to control.']];
  var CQS = [
    ['cone-corridor-drift-right', 'You are driving slowly between cones and drifting toward the cones on the right. What should you do?', ['Make a small steering change to the left, then straighten.', 'Turn the wheel hard to the left.', 'Speed up and keep going.'], 'Small, smooth steering changes keep the car under control. If you are not sure there is room, stop.'],
    ['cone-corridor-drift-left', 'You are drifting toward the cones on the left. What should you do?', ['Make a small steering change to the right, then straighten.', 'Turn the wheel hard to the right.', 'Close your eyes and hope.'], 'Small, smooth steering changes keep the car under control. If you are not sure there is room, stop.'],
    ['stop-past-target', 'The driver was told to stop at the line. Did they?', ['No. The front bumper went past the line.', 'Yes. The hood is close enough.', 'Yes. The line is only a guide.'], 'Judge where your front bumper is, not your hood. Stop before the line.'],
    ['stop-before-target', 'Did the driver stop at the line the right way?', ['Yes. The front bumper stopped before the line.', 'No. The car should be past the line.', 'No. The back bumper must reach the line.'], 'Stopping with the front bumper just before the line is right.'],
    ['passenger-clearance-tight', 'There is not much room on the right side of the car. You aren’t sure it fits. What should you do?', ['Stop, then move the car to get more room.', 'Keep going. It will probably fit.', 'Speed up to get past quickly.'], 'If you are not sure there is room, stop and fix your position. Taking your time is always OK.'],
    ['abrupt-acceleration-braking', 'This graph shows a driver’s speed over time. What is wrong?', ['The driver speeds up and stops too suddenly.', 'The driver is going too slowly.', 'Nothing. Quick changes are best.'], 'Speed up and slow down gradually. Sudden changes make the car harder to control.'],
    ['automatic-pedal-brake', 'In a car with an automatic transmission, which foot works the brake?', ['Your right foot', 'Your left foot', 'Either foot'], 'Use your right foot for both pedals. Keeping your left foot off the pedals means you won’t press both at once.'],
    ['hand-over-hand-03-cross', 'When is hand-over-hand steering used?', ['For sharp turns at low speed, like parking', 'On the highway at high speed', 'Every time you change lanes'], 'Hand-over-hand is for sharp turns at low speed. For most turns, push-pull steering keeps both hands on the wheel.'],
    ['return-to-center', 'After a turn, how should the wheel go back to straight?', ['Guide it back with your hands.', 'Let go and let it spin back.', 'Leave it turned.'], 'Guide the wheel back with your hands so the car straightens smoothly.']];
  function control(main) {
    var q = (location.hash.split('?')[1] || '').split('&')[0];
    if (q === 'quiz') return ctlQuiz(main);
    if (q === 'watch') return ctlWatch(main, 0);
    main.innerHTML = '<div class="card dr3" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">🎛️ Car Control</h2>' + SPK + '</div>' +
      '<p>Learn to hold the wheel, steer smoothly, and use the pedals. There is no timer. Try as often as you like.</p>' +
      '<img src="' + CT + 'cone-corridor-driver-view.jpg" alt="The view from the driver’s seat of a lane marked by traffic cones." style="width:100%;max-height:40vh;object-fit:cover;border-radius:12px">' +
      '<div class="row" style="margin-top:12px"><a class="btn main" href="#/control?watch">▶ Watch the Steps</a><a class="btn" href="#/control?quiz">🧩 Car Control Quiz</a><a class="btn" href="#/wheel">🚘 Behind the Wheel</a><a class="btn" href="#/">🏠 Course</a></div>' +
      '<p class="small mute">These skills are not in the Rules of the Road handbook. They come from national driving safety guides (NHTSA) and the way most driving teachers show them. Follow your driving teacher.</p></div>';
  }
  function ctlWatch(main, n) {
    var s = CSTEPS[n], N = CSTEPS.length;
    main.innerHTML = '<div class="card dr3" id="kread"><div class="top"><span>🎛️ <span>Car Control</span> · <span>Step ' + (n + 1) + ' of ' + N + '</span></span>' + SPK + '</div>' +
      '<div class="' + (s[0].length > 1 ? 'pair' : '') + '">' + s[0].map(function (p) { return '<img src="' + CT + p + '.jpg" alt="' + esc(s[1]) + '" style="width:100%;max-height:46vh;object-fit:contain;border-radius:12px">'; }).join('') + '</div>' +
      '<h3 style="margin:10px 0 4px">' + esc(s[1]) + '</h3><p style="margin:0 0 6px">' + esc(s[2]) + '</p>' +
      '<div class="row" style="margin-top:10px">' + (n ? '<button class="btn" id="cback"><span aria-hidden="true">⬅</span> Back</button>' : '<a class="btn" href="#/control"><span aria-hidden="true">⬅</span> Back</a>') + '<span class="grow"></span>' +
      (n < N - 1 ? '<button class="btn main" id="cnext">Next <span aria-hidden="true">➜</span></button>' : '<a class="btn main" href="#/control?quiz">🧩 Car Control Quiz</a>') + '</div></div>';
    if (main.querySelector('#cback')) main.querySelector('#cback').onclick = function () { ctlWatch(main, n - 1); };
    if (main.querySelector('#cnext')) main.querySelector('#cnext').onclick = function () { ctlWatch(main, n + 1); };
    window.scrollTo(0, 0);
  }
  function ctlQuiz(main) {
    var deck = shuffle(CQS), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('control:perfect'); return score(main, '🎛️', right, deck.length, '🎉 Smooth and in control!', '#/control?quiz', ['#/control?watch', '▶ Watch the Steps']); }
      var P = deck[i], order = shuffle([0, 1, 2]);
      frame(main, '🧩 Car Control Quiz', i, deck.length);
      main.querySelector('#dv').innerHTML = '<img src="' + CT + P[0] + '.jpg" alt="' + esc(P[1]) + '" style="width:100%;max-height:46vh;object-fit:contain;border-radius:12px">';
      main.querySelector('#dq').innerHTML = '<p><b>' + esc(P[1]) + '</b></p><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(P[2][k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-k') === '0'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(P[2][0])) + '</b><div>' + esc(P[3]) + '</div>');
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }

  // ===================== 📏 How Big Is Your Car? (2026-12-10, Colleen's batch 33 pictures in anim/size) =====================
  // Not in the handbook: judging clearance is usual driver-ed teaching (labeled on the page). The numbers describe one example car only.
  var SZ = 'anim/size/';
  var SQS = [
    ['vehicle-dimensions', 'You need to fit through a narrow opening. Which width matters?', ['The width from mirror to mirror (7.2 feet here)', 'The width of the body only (6.2 feet here)', 'The length of the car (15 feet here)'], 'Your side mirrors stick out past the body. Count them when you judge a tight space.', 'A car seen from above: 15 feet long, 6.2 feet wide at the body, and 7.2 feet wide counting the mirrors.'],
    ['garage-9-feet', 'This car is 7.2 feet wide with its mirrors. The opening is 9 feet wide. Will it fit?', ['Yes, if the car is lined up straight and goes slowly.', 'No. It is too wide.', 'Yes, so you can drive through fast.'], 'There is room, but not much: about 10 inches on each side. Line up straight and go slowly.', 'A car seen from above, lined up with a 9-foot opening between two walls.'],
    ['garage-7-feet', 'This car is 7.2 feet wide with its mirrors. The opening is 7 feet wide. What should you do?', ['Stop. The mirrors are wider than the opening, so find another way.', 'Go slowly. It will squeeze through.', 'Speed up so the mirrors bend back.'], 'The opening is narrower than the car with its mirrors. Stop and choose another way.', 'A car seen from above, lined up with a 7-foot opening between two walls.'],
    ['driver-side-6-in', 'There is a wall on the driver’s side. Which part of the car is closest to it?', ['The driver’s side mirror', 'The front bumper', 'The back tire'], 'The mirror sticks out the farthest. Check the mirrors as well as the body.', 'A car seen from above with a wall 6 inches from its driver’s side mirror.'],
    ['passenger-side-24-in', 'Which side of the car is the wall on?', ['The passenger side (the right side)', 'The driver’s side (the left side)', 'In front of the car'], 'In the U.S., the driver sits on the left, so the right side is the passenger side. That side is harder to judge from the driver’s seat.', 'A car seen from above with a wall 24 inches from its passenger side mirror.'],
    ['front-bumper-6-in', 'You are pulling forward into a garage. The bumper is this close to the wall. What should you do?', ['Stop now.', 'Keep going a little more.', 'Speed up to finish parking.'], 'When you are very close, stop before you touch. If you are not sure, stop and check.', 'A car seen from above with its front bumper 6 inches from a wall.'],
    ['rear-bumper-6-in', 'You are backing up toward a wall. The back bumper is this close. What should you do?', ['Stop now.', 'Keep backing until you hear a bump.', 'Watch only the backup camera and keep going.'], 'Stop before contact. A backup camera helps, but it does not replace your mirrors and turning around to look.', 'A car seen from above with its back bumper 6 inches from a wall.'],
    ['low-obstacle-front', 'Why look around your car before you get in and drive?', ['Low things close to the car can be hidden by the hood.', 'To check if the car is clean.', 'You don’t need to. The mirrors show everything.'], 'From the driver’s seat, you can’t see the ground right in front of the car. Small children, pets, and toys can be hidden there.', 'A car seen from the side. A dotted line from the driver’s eyes goes over the hood and misses a small box on the ground in front of the car.']];
  function size(main) {
    var q = (location.hash.split('?')[1] || '').split('&')[0];
    if (q === 'quiz') return sizeQuiz(main);
    main.innerHTML = '<div class="card dr3" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">📏 How Big Is Your Car?</h2>' + SPK + '</div>' +
      '<p>Know how much room your car needs. Your mirrors stick out past the body, and you can’t see low things close to the car. If you are not sure there is room, stop and check.</p>' +
      '<div class="pair"><figure style="margin:0"><img src="' + SZ + 'vehicle-dimensions.jpg" alt="' + esc(SQS[0][4]) + '" style="width:100%;border-radius:12px"><figcaption class="small">This example car is 15 feet long and 6.2 feet wide. With its mirrors, it is 7.2 feet wide.</figcaption></figure>' +
      '<figure style="margin:0"><img src="' + SZ + 'low-obstacle-front.jpg" alt="' + esc(SQS[7][4]) + '" style="width:100%;border-radius:12px"><figcaption class="small">Low things close to the car can be hidden by the hood. Walk around your car before you drive.</figcaption></figure></div>' +
      '<div class="row" style="margin-top:12px"><a class="btn main" href="#/size?quiz">🧩 Will It Fit?</a><a class="btn" href="#/control">🎛️ Car Control</a><a class="btn" href="#/">🏠 Course</a></div>' +
      '<p class="small mute">This is not in the Rules of the Road handbook. It is the way most driving teachers show it. The numbers are for one example car, not rules for every car. Follow your driving teacher.</p></div>';
  }
  function sizeQuiz(main) {
    var deck = shuffle(SQS), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('size:perfect'); return score(main, '📏', right, deck.length, '🎉 You know how big your car is!', '#/size?quiz', ['#/size', '📏 How Big Is Your Car?']); }
      var P = deck[i], order = shuffle([0, 1, 2]);
      frame(main, '🧩 Will It Fit?', i, deck.length);
      main.querySelector('#dv').innerHTML = '<img src="' + SZ + P[0] + '.jpg" alt="' + esc(P[4]) + '" style="width:100%;max-height:46vh;object-fit:contain;border-radius:12px">';
      main.querySelector('#dq').innerHTML = '<p><b>' + esc(P[1]) + '</b></p><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(P[2][k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-k') === '0'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(P[2][0])) + '</b><div>' + esc(P[3]) + '</div>');
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }

  // ===================== 🆘 When Things Go Wrong (2026-12-10, Colleen's batch 35 pictures in anim/sos) =====================
  // Handbook pages 85, 87-89 (safe-driving screens 2, 6, 7). [picture, scenario, question, [right, wrong, wrong], why, lesson, alt]
  var SO = 'anim/sos/';
  var OQS = [
    ['hydroplaning-wet-road', 'It is raining hard. Your steering suddenly feels light, like the tires are floating on the water.', 'What should you do?', ['Take your foot off the gas. Don’t brake hard or jerk the wheel.', 'Brake hard right away.', 'Speed up to get through the water.'], 'You are hydroplaning: the tires are riding on water. Ease off the gas and ride it out until the tires grip again. Slowing down in the rain helps you avoid it.', ['safe-driving', 2], 'A car’s front tire throwing up spray on a wet road.'],
    ['rear-wheel-skid', 'The back of your car starts sliding sideways.', 'What should you do?', ['Ease off the gas or brake, and steer the way the back of the car is sliding.', 'Steer the opposite way, as hard as you can.', 'Slam on the brakes.'], 'Steer into the direction of the skid until the tires grip, then straighten out.', ['safe-driving', 6], 'A car seen from behind on a wet road, with its back end sliding sideways.'],
    ['tire-blowout', 'THUMP-THUMP-THUMP! A tire just blew out while you are driving.', 'What should you do?', ['Hold the wheel firmly, ease off the gas, and pull off the road. Don’t brake suddenly.', 'Brake as hard as you can.', 'Keep driving to the next exit at the same speed.'], 'Blowout: hold the wheel firmly, ease off the gas, and let the car slow down. Do not brake suddenly. Then pull off the road.', ['safe-driving', 7], 'A torn, flat front tire on a car.'],
    ['wheels-on-gravel-shoulder', 'Your right wheels drift off the road onto the gravel shoulder.', 'What should you do?', ['Hold the wheel, ease off the gas, brake gently, check behind you, and steer back gently.', 'Jerk the wheel to the left right away.', 'Brake hard and swerve back.'], 'Never jerk the wheel: you could swerve into oncoming traffic. Slow down first, then steer gently back.', ['safe-driving', 6], 'A car seen from above with its right wheels on the gravel shoulder.'],
    ['brake-pedal-failure', 'You press the brake pedal. It goes all the way to the floor, and the car does not slow down.', 'What should you do first?', ['Pump the brake pedal.', 'Shift into park right away.', 'Turn off the engine.'], 'Brakes fail: pump the brake pedal. If that doesn’t work, use the parking brake and shift to a lower gear.', ['safe-driving', 7], 'A driver’s right foot on the brake pedal, with the left foot resting on the floor.'],
    ['stuck-accelerator', 'You take your foot off the gas pedal, but it stays stuck down. The car keeps going.', 'What should you do if it stays stuck?', ['Shift to neutral and brake gently, then steer to a safe place.', 'Press the gas harder to unstick it.', 'Turn the steering wheel hard.'], 'Gas pedal stuck: try to free it by hooking your toe under it. If it stays stuck, shift to neutral and brake gently.', ['safe-driving', 7], 'A driver’s right foot on the gas pedal, with the left foot resting on the floor.']];
  function sos(main) {
    var q = (location.hash.split('?')[1] || '').split('&')[0];
    if (q === 'quiz') return sosQuiz(main);
    main.innerHTML = '<div class="card dr3" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">🆘 When Things Go Wrong</h2>' + SPK + '</div>' +
      '<p>A tire blows out, the brakes fail, the car starts to skid. Know what to do before it happens. In almost every emergency: <b>stay calm, hold the wheel firmly, and don’t jerk it.</b></p>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px">' + OQS.map(function (P) { return '<img src="' + SO + P[0] + '.jpg" alt="' + esc(P[6]) + '" style="width:100%;border-radius:10px">'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><a class="btn main" href="#/sos?quiz">🧩 What Do You Do?</a><a class="btn" href="#/wheel">🚘 Behind the Wheel</a><a class="btn" href="#/">🏠 Course</a></div>' +
      lesson(['safe-driving', 7]) + '</div>';
  }
  function sosQuiz(main) {
    var deck = shuffle(OQS), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('sos:perfect'); return score(main, '🆘', right, deck.length, '🎉 You know what to do when things go wrong!', '#/sos?quiz', ['#/sos', '🆘 When Things Go Wrong']); }
      var P = deck[i], order = shuffle([0, 1, 2]);
      frame(main, '🧩 What Do You Do?', i, deck.length);
      main.querySelector('#dv').innerHTML = '<img src="' + SO + P[0] + '.jpg" alt="' + esc(P[6]) + '" style="width:100%;max-height:40vh;object-fit:cover;border-radius:12px">';
      main.querySelector('#dq').innerHTML = '<p>' + esc(P[1]) + '</p><p><b>' + esc(P[2]) + '</b></p><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(P[3][k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-k') === '0'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(P[3][0])) + '</b><div>' + esc(P[4]) + '</div>' + (!ok && window.PERMIT_MISS && window.PERMIT_MISS(P[5], P[1] + ' ' + P[3][0] + ' ' + P[4]) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + lesson(P[5]));
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }

  // ===================== ❄️ Is 55 Safe Today? (2026-12-12, Colleen's dmv-scenes-01 pictures in anim/speed) =====================
  // The same road twice. Handbook: the limit is the most you may drive, and only when conditions are safe (speed-passing-lanes 1, safe-driving 1).
  var SP = 'anim/speed/';
  var S55 = [['rural-55-clear', 'A sunny summer day. The road is dry and clear.', 'A two-lane country road on a sunny day, with a barn and corn fields.'],
    ['rural-55-snow', 'Snow is falling, and the road is covered with snow.', 'The same country road in falling snow, with snow covering the road.']];
  function safe55(main) {
    var deck = shuffle(S55), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('s55:perfect'); return score(main, '❄️', right, deck.length, '🎉 You match your speed to the road!', '#/safe55', ['#/limit', '🎯 What’s the limit?']); }
      var P = deck[i], snow = P[0].indexOf('snow') >= 0;
      frame(main, '❄️ Is 55 Safe Today?', i, deck.length);
      main.querySelector('#dv').innerHTML = '<div style="position:relative"><img src="' + SP + P[0] + '.jpg" alt="' + esc(P[2]) + '" style="width:100%;max-height:46vh;object-fit:cover;border-radius:12px;display:block">' +
        '<div aria-hidden="true" style="position:absolute;right:4%;top:22%;background:#fff;color:#111;border:2px solid #111;border-radius:6px;padding:3px 8px;text-align:center;font:800 11px/1.05 Arial;box-shadow:0 2px 6px #0007">SPEED<br>LIMIT<br><span style="font-size:26px">55</span><div style="position:absolute;left:50%;top:100%;width:4px;height:60px;margin-left:-2px;background:#777"></div></div></div>';
      main.querySelector('#dq').innerHTML = '<p>' + esc(P[1]) + ' <span>The speed limit is 55 mph.</span></p><p><b>How fast will you drive?</b></p>' +
        '<div style="display:flex;align-items:center;gap:12px"><input type="range" id="s55" min="15" max="70" step="5" value="40" style="flex:1;min-height:44px" aria-label="Your speed in mph"><b style="font-size:24px;min-width:4.5em"><span id="s55v">40</span> mph</b></div>' +
        '<div class="row" style="margin-top:8px"><button class="btn main" id="s55go">✅ <span>Drive at this speed</span></button></div><div id="dfb"></div>';
      var rg = main.querySelector('#s55'), out = main.querySelector('#s55v');
      rg.oninput = function () { out.textContent = rg.value; };
      main.querySelector('#s55go').onclick = function () {
        var v = +rg.value, ok, why;
        if (v > 55) { ok = false; why = 'That is over the limit. The speed limit is the most you may ever drive.'; }
        else if (snow) { ok = v < 55; why = ok ? 'Good. In snow, the speed limit is too fast. Slow down well below it. How slow depends on how bad the road is.' : 'Too fast for snow. The speed limit is the most you may drive, and only when it is safe. In snow, slow down well below it.'; }
        else { ok = v >= 40; why = ok ? 'Good. On a clear, dry day, driving at or a little below the limit keeps up with traffic safely.' : 'That is much slower than traffic on a clear day. Don’t drive so slowly that you get in the way of normal traffic.'; }
        if (ok) right++;
        rg.disabled = true; this.disabled = true;
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ Not safe') + '</b><div>' + esc(why) + '</div>' + (!ok && window.PERMIT_MISS && window.PERMIT_MISS(['safe-driving', 1], P[1] + ' ' + why) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + lesson(snow ? ['safe-driving', 1] : ['speed-passing-lanes', 1]));
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      };
    }
    round();
  }

  // ===================== 👀 Road Ahead (2026-12-12, Colleen's driver's-seat scenes in anim/ahead) =====================
  // Picture -> choose -> short why + an animated view from above of the right move (anim.js scenes). Add scenes here as new pictures arrive.
  var AH = 'anim/ahead/';
  var AQS = [
    ['move-over-shoulder', 'A police car is stopped on the shoulder with its lights flashing. The lane to your left is open.', ['Slow down, and move into the left lane if it is safe.', 'Keep going at the same speed in your lane.', 'Stop in your lane until the police car leaves.'], 'Scott’s Law: when an emergency vehicle is stopped with its lights flashing, slow down and change to a lane away from it if you safely can. If you can’t move over, slow down even more.', ['special-stops', 1], 'move-over', 'The view from the driver’s seat on a highway. A police car with flashing lights is stopped on the right shoulder behind another car.'],
    ['work-zone-flagger', 'A road worker ahead is holding up a STOP paddle.', ['Stop, and wait until the flagger signals you to go.', 'Slow down and drive past carefully.', 'Go around the flagger on the left.'], 'A flagger’s STOP paddle works like a stop sign. Stop, and wait until the flagger signals that it is safe to go. Then drive slowly past the workers.', ['signs', 9], 'flagger', 'The view from the driver’s seat on a country road. A road worker in a bright vest holds up a STOP paddle. Cones line the road, and a digger works beside it.'],
    ['center-turn-lane', 'You are the blue car. You want to turn left into the parking lot ahead on your left. The middle lane has yellow lines and arrows pointing both ways.', ['Move into the middle lane, then wait there for a safe gap to turn left.', 'Drive in the middle lane for a few blocks to pass slow cars.', 'Stop in your own lane and wait to turn, even though the middle lane is open.'], 'The middle lane is a two-way left turn lane. Drivers going either way share it, only to get ready for a left turn or a legal U-turn. Never use it to pass or to drive along.', ['speed-passing-lanes', 9], 'center-turn-lane', 'Seen from above: a blue car waits in the middle lane of a five-lane road. The middle lane has solid and broken yellow lines on both sides and turn arrows for both directions. A store parking lot is on the left.'],
    ['unmarked-crosswalk', 'You come to a corner on a quiet street. There are no painted lines and no signals. A person starts to walk across the street in front of you.', ['Stop and let them cross. A corner can have a crosswalk even with no painted lines.', 'Keep going. With no painted lines, it is not a crosswalk.', 'Honk so they know you are coming.'], 'A corner can have a crosswalk even when no lines are painted. That is called an unmarked crosswalk. When a person is crossing there on your side of the road and there are no signals, you must yield and let them cross.', ['right-of-way', 6], 'crosswalk:2', 'The view from the driver’s seat at a corner in a neighborhood. A young woman with a backpack walks across the street in front of the car. There are curb ramps on both sides and no painted crosswalk lines.'],
    ['roundabout-ped-bike', 'You are coming up to a roundabout. A person is walking in the crosswalk, and a bicycle is already riding around the circle from your left.', ['Stop for the person, then wait for the bicycle to pass before you turn right into the circle.', 'Go around the person, then enter quickly ahead of the bicycle.', 'Enter the circle by turning left so you can see the bicycle.'], 'When you enter a roundabout, you must yield to all traffic, including people walking and bicycles. Slow down, let them go first, then enter by turning right when it is safe.', ['right-of-way', 9], 'roundabout', 'The view from the driver’s seat at a roundabout. A girl with a pink backpack walks across the crosswalk in front of the car. A boy on a bicycle rides around the circle beyond her, in front of a flower garden.']];
  function ahead(main) {
    var deck = shuffle(AQS), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('ahead:perfect'); return score(main, '👀', right, deck.length, '🎉 You read the road ahead!', '#/ahead', ['#/detective', '🎫 Ticket Detective']); }
      var P = deck[i], order = shuffle([0, 1, 2]);
      frame(main, '👀 Road Ahead', i, deck.length);
      main.querySelector('#dv').innerHTML = '<img src="' + AH + P[0] + '.jpg" alt="' + esc(P[6]) + '" style="width:100%;max-height:44vh;object-fit:cover;border-radius:12px">';
      main.querySelector('#dq').innerHTML = '<p>' + esc(P[1]) + '</p><p><b>What should you do?</b></p><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(P[2][k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-k') === '0'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(P[2][0])) + '</b><div>' + esc(P[3]) + '</div>' +
          (window.ANIM && window.ANIM.has(P[5].split(':')[0]) ? '<p style="margin:10px 0 4px"><b>▶ <span>Watch it from above</span></b></p><div class="anim" data-anim="' + P[5].split(':')[0] + '" data-part="' + (P[5].split(':')[1] || 0) + '"></div>' : '') +
          (!ok && window.PERMIT_MISS && window.PERMIT_MISS(P[4], P[1] + ' ' + P[2][0] + ' ' + P[3]) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + lesson(P[4]));
        if (window.ANIM) { window.ANIM.mount(main.querySelector('#dfb')); setTimeout(function () { var pb = main.querySelector('#dfb [data-a=play]'); if (pb && !/Pause|Pausa/.test(pb.textContent)) pb.click(); }, 400); }
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }

  // ===================== 📹 What Went Wrong? (2026-12-13; Colleen approved the five crashes 12/12). Camera replays are drawn in anim.js (cam-*). =====================
  var WQS = [
    ['cam-left-turn', 'The light is green for both cars. Car A turns left, and car B goes straight.', ['A turned left without yielding to B, the oncoming car.', 'B should have stopped to let A finish turning.', 'A should have stopped at the green light first.'], 'When you turn left, you cross the path of cars coming toward you, so you must yield to oncoming traffic. B was going straight on a green light. A had to wait until B was through.', ['right-of-way', 4], 'left-turn'],
    ['cam-rear-end', 'Cars are stopping in a line at a red light. Car G bumps the white car.', ['G was following too closely to stop in time.', 'The white car stopped too suddenly, so the crash is its fault.', 'G should have changed lanes instead of stopping.'], 'Tailgating (following too closely) causes most rear-end crashes. Use the three-second rule: stay at least 3 seconds behind the car ahead, and more in rain, snow, or fog. Then you have room to stop when traffic stops.', ['safe-driving', 0], 'following:1'],
    ['cam-four-way', 'Every direction has a STOP sign. Car P stopped first and started across. Car Y bumps it.', ['Y did not stop at its stop sign.', 'P should have waited for Y because Y was already moving.', 'C should have gone first to clear the way.'], 'At a four-way stop, every driver must stop, and the first driver to stop is the first to go. P stopped first, so it was P’s turn. Y never stopped, so Y never had a turn.', ['right-of-way', 2], 'four-way-stop'],
    ['cam-blind-spot', 'Car A signals and moves into the left lane. Car B was riding just behind A in that lane.', ['A did not turn its head to check behind and to the left before moving over.', 'B should have moved over when it saw A’s signal.', 'A signaled first, so B had to let A in.'], 'Before you move left, turn your head and check behind you and to the left. B was in A’s blind spot, which mirrors can miss. Only when it is clear do you signal and move over carefully.', ['speed-passing-lanes', 8], 'lane-change'],
    ['cam-right-on-red', 'Car A has a red light and turns right. A person is crossing on the WALK signal. A stops just in time.', ['A did not come to a complete stop and yield to the person before turning.', 'The person should have waited because A was turning.', 'Turning right on red is never allowed, so A should not have turned.'], 'You may turn right on a red light unless a sign says no, but first you must come to a complete stop. Then yield to drivers, bicyclists, and pedestrians. A rolled past the stop line and into the crosswalk.', ['right-of-way', 5], 'right-on-red']];
  var CAMPIC = { 'cam-left-turn': 'camera-left-turn', 'cam-rear-end': 'camera-rear-end', 'cam-four-way': 'camera-four-way-stop', 'cam-blind-spot': 'camera-blind-spot', 'cam-right-on-red': 'camera-right-on-red' };
  function camGame(main) {
    var deck = shuffle(WQS), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('cam:perfect'); return score(main, '📹', right, deck.length, '🎉 You found every mistake!', '#/cam', ['#/ahead', '👀 Road Ahead']); }
      var P = deck[i], order = shuffle([0, 1, 2]);
      frame(main, '📹 What Went Wrong?', i, deck.length);
      main.querySelector('#dv').innerHTML = '<div class="anim" data-anim="' + P[0] + '" style="max-width:min(100%,40vh);margin:0 auto"></div>';   // Chromebooks: keep the answers on the first screen
      if (window.ANIM) window.ANIM.mount(main.querySelector('#dv'));
      main.querySelector('#dq').innerHTML = '<p>' + esc(P[1]) + '</p><p><b>What went wrong?</b></p><div class="opts">' + order.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(P[2][k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
      main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
        var ok = b.getAttribute('data-k') === '0'; if (ok) right++;
        main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        var sf = P[5].split(':');
        fb(main, ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(P[2][0])) + '</b><div>' + esc(P[3]) + '</div>' +
          (CAMPIC[P[0]] ? '<p style="margin:10px 0 4px"><b>📷 <span>The camera\'s picture</span></b></p><img src="img/' + CAMPIC[P[0]] + '.jpg" alt="" loading="lazy" style="display:block;width:100%;max-width:min(100%,60vh);margin:0 auto;border-radius:12px">' : '') +
          (window.ANIM && window.ANIM.has(sf[0]) ? '<p style="margin:10px 0 4px"><b>✅ <span>Now watch the safe way</span></b></p><div class="anim" data-anim="' + sf[0] + '" data-part="' + (sf[1] || 0) + '"></div>' : '') +
          (!ok && window.PERMIT_MISS && window.PERMIT_MISS(P[4], P[1] + ' ' + P[2][0] + ' ' + P[3]) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + lesson(P[4]));
        if (window.ANIM) { window.ANIM.mount(main.querySelector('#dfb')); setTimeout(function () { var pb = main.querySelector('#dfb [data-a=play]'); if (pb && !/Pause|Pausa/.test(pb.textContent)) pb.click(); }, 400); }
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); window.scrollTo(0, 0); });
      }; });
    }
    round();
  }

  window.DRILLS3 = { cam: function (m) { css(); camGame(m); }, ahead: function (m) { css(); ahead(m); }, safe55: function (m) { css(); safe55(m); }, sos: function (m) { css(); sos(m); }, size: function (m) { css(); size(m); }, control: function (m) { css(); control(m); }, turns: function (m) { css(); turns(m); }, reverse: function (m) { css(); reverse(m); }, moves: function (m) { css(); moves(m); }, parallel: function (m) { css(); parallel(m); }, bus: function (m) { css(); bus(m); }, truck: function (m) { css(); truck(m); }, next: function (m) { css(); next(m); }, car: function (m) { css(); carCheck(m); }, buy: function (m) { css(); buy(m); }, visit: function (m) { css(); visit(m); }, tonight: function (m) { css(); tonight(m); }, pulled: function (m) { css(); pulled(m); }, mistake: function (m) { css(); spotMistake(m); }, detective: function (m) { css(); detective(m); }, moments: MOMENTS, pairs: PAIRS };
})();
