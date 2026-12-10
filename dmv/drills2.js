/* Four more practice games for the permit course (asl.cool/dmv), 2026-12-09, approved by Colleen. All drawn in code.
   #/park   Can I Park Here?  tap the curb; 15 ft hydrant, 20 ft crosswalk/fire station driveway, 30 ft stop sign, 50 ft rail, no driveways.
   #/round  Roundabout        slow down, yield, enter by turning right, signal right to exit, blind spot.
   #/crash  At a Crash        pick what to do from a mix; when a crash must be reported.
   #/night  Night Lights      dim 500 ft before meeting, 300 ft before passing; overdriving; sunset to sunrise.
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
    if (document.getElementById('dr2css')) return;
    var st = document.createElement('style'); st.id = 'dr2css';
    st.textContent = '.dr2 svg.pic{width:100%;display:block;border-radius:14px;margin:0 auto}.dr2 .opts{display:grid;gap:8px;margin-top:10px}' +
      '.dr2 .tapnow{background:var(--warnbg);color:var(--warnink);border-radius:10px;padding:8px 12px;font-weight:700;margin:0 0 8px}' +
      '.dr2 .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin-top:8px}.dr2 .tile{background:var(--card2);border:2px solid var(--line);border-radius:12px;padding:10px;text-align:left;color:var(--ink);font:inherit;cursor:pointer}' +
      '.dr2 .tile.on{border-color:var(--purple);background:rgba(166,133,242,.18)}.dr2 .tile.right{border-color:var(--green)}.dr2 .tile.wrong{border-color:#f2668b}.dr2 .tile.miss{border-style:dashed;border-color:var(--yellow)}' +
      '.dr2 .rb g.mv{transition:transform 1.1s ease-in-out}';
    document.head.appendChild(st);
  }
  function frame(main, title, i, n) {
    var lab = window.CHAL && window.CHAL.on ? window.CHAL.label(title) : title + ' · ' + (i + 1) + ' of ' + n;
    main.innerHTML = '<div class="card dr2"><div class="top"><span>' + lab + '</span><button class="spk noprint" title="Read aloud" aria-label="Read aloud" data-say="dread">🔊</button></div><div id="dread"><div id="dv"></div><div id="dq"></div></div></div>';
  }
  function nextBtn(main, last, go) {
    if (window.CHAL && window.CHAL.on) return window.CHAL.next(main, go);   // Final Challenge (app.js) takes over the Next button
    var d = document.createElement('div'); d.className = 'row'; d.style.marginTop = '10px';
    d.innerHTML = '<span class="grow"></span><button class="btn main">' + (last ? 'See my score' : 'Next ➜') + '</button>';
    main.querySelector('.card').appendChild(d); d.querySelector('button').onclick = go;
  }
  function score(main, icon, right, n, msg, again, back) {
    if (window.PERMIT_TOK && !(window.CHAL && window.CHAL.on)) window.PERMIT_TOK(right, n);      // tokens for the Garage
    main.innerHTML = '<div class="card dr2"><h2>' + icon + ' ' + right + ' of ' + n + '</h2><p>' + (right === n ? msg : 'Play again until you get them all. The order changes every time.') + '</p>' +
      '<div class="row"><a class="btn main" href="' + again + '?' + Date.now() + '">Play again</a>' + (back ? '<a class="btn" href="' + back[0] + '">' + back[1] + '</a>' : '') + '<a class="btn" href="#/">🏠 Course</a></div></div>';
  }
  // multiple choice: choices[0] is right; shown shuffled
  function ask(main, o, done) {
    var ch = shuffle(o.choices.map(function (c, k) { return k; }));
    main.querySelector('#dq').innerHTML = '<p><b>' + esc(o.q) + '</b></p><div class="opts">' + ch.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(o.choices[k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
    main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
      var k = +b.getAttribute('data-k'), ok = k === 0;
      main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if (+x.getAttribute('data-k') === 0) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      done(ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(o.choices[0])) + '</b><div>' + esc(o.rule) + '</div>' + (!ok && window.PERMIT_MISS && window.PERMIT_MISS(o.ref, o.q + ' ' + o.choices[0] + ' ' + o.rule) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + lesson(o.ref));
    }; });
  }
  function fb(main, ok, html) { main.querySelector('#dfb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '">' + html + '</div>'; }

  // ===================== 🅿️ Can I Park Here? =====================
  // the street is 200 feet long; 3 px a foot; traffic in the parking lane goes left to right; a car is 16 feet long
  var PK = ['parking-safety-laws', 4], X0 = 20, FT = 3, CAR = 16;
  var KIND = {
    hydrant: [15, 'fire hydrant'], cross: [20, 'crosswalk at the intersection'], fire: [20, 'fire station driveway'], stop: [30, 'STOP sign'], rail: [50, 'nearest rail of the railroad crossing'], drive: [0, 'driveway']
  };
  // [kind, from ft, to ft]
  var PARK = [
    [['hydrant', 100, 100]], [['cross', 188, 200]], [['stop', 186, 186], ['cross', 188, 200]], [['drive', 90, 108], ['hydrant', 40, 40]],
    [['fire', 70, 92]], [['rail', 36, 44]], [['drive', 55, 70], ['hydrant', 125, 125], ['stop', 186, 186], ['cross', 188, 200]]];
  function zones(F) { return F.map(function (f) { var d = KIND[f[0]][0]; return [Math.max(0, f[1] - d), Math.min(200, f[2] + d), f]; }); }
  function streetSvg(F, car, showZones) {
    var px = function (ft) { return X0 + ft * FT; }, G = '<rect width="640" height="230" fill="#6a9a5a"/><rect x="0" y="30" width="640" height="140" fill="#4a4e57"/><line x1="0" y1="100" x2="640" y2="100" stroke="#f5c537" stroke-width="3" stroke-dasharray="18 14"/>' +
      '<rect x="0" y="170" width="640" height="26" fill="#c9ced6"/><line x1="0" y1="170" x2="640" y2="170" stroke="#888" stroke-width="3"/><text x="8" y="160" font-family="Arial" font-size="12" fill="#ddd">traffic ➜</text><text x="8" y="22" font-family="Arial" font-size="12" fill="#eee">⬅ traffic</text>';
    if (showZones) zones(F).forEach(function (z) { G += '<rect x="' + px(z[0]) + '" y="132" width="' + (z[1] - z[0]) * FT + '" height="36" fill="#f2668b" opacity=".35"/>'; });
    F.forEach(function (f) {
      var a = px(f[1]), b = px(f[2]);
      if (f[0] === 'hydrant') G += '<g transform="translate(' + a + ',184)"><rect x="-6" y="-12" width="12" height="18" rx="3" fill="#e0453a"/><rect x="-9" y="-8" width="18" height="5" fill="#e0453a"/><circle r="4" cy="-14" fill="#e0453a"/></g>';
      if (f[0] === 'cross') { G += '<rect x="' + (b) + '" y="30" width="20" height="166" fill="#3a3e47"/>'; for (var y = 36; y < 168; y += 14) G += '<rect x="' + a + '" y="' + y + '" width="' + (b - a) + '" height="8" fill="#fff"/>'; }
      if (f[0] === 'stop') G += '<g transform="translate(' + a + ',188)"><rect x="-2" y="-2" width="4" height="10" fill="#666"/><polygon points="-5,-14 5,-14 12,-7 12,3 5,10 -5,10 -12,3 -12,-7" transform="translate(0,-14) scale(.8)" fill="#c8102e" stroke="#fff" stroke-width="2"/></g>';
      if (f[0] === 'rail') { G += '<rect x="' + (a - 6) + '" y="30" width="' + (b - a + 12) + '" height="166" fill="#6b5a48" opacity=".6"/>'; for (var t = 34; t < 196; t += 10) G += '<rect x="' + (a - 6) + '" y="' + t + '" width="' + (b - a + 12) + '" height="4" fill="#5a4636"/>'; G += '<line x1="' + a + '" y1="30" x2="' + a + '" y2="196" stroke="#ccc" stroke-width="3"/><line x1="' + b + '" y1="30" x2="' + b + '" y2="196" stroke="#ccc" stroke-width="3"/>'; }
      if (f[0] === 'drive' || f[0] === 'fire') { G += '<rect x="' + a + '" y="170" width="' + (b - a) + '" height="60" fill="#8a8f99"/>' + (f[0] === 'fire' ? '<text x="' + ((a + b) / 2) + '" y="222" text-anchor="middle" font-family="Arial" font-size="12" font-weight="900" fill="#c8102e">FIRE STATION</text>' : '<text x="' + ((a + b) / 2) + '" y="222" text-anchor="middle" font-family="Arial" font-size="11" fill="#222">driveway</text>'); }
    });
    if (car != null) G += '<g transform="translate(' + px(car - CAR / 2) + ',138)"><rect width="' + CAR * FT + '" height="26" rx="7" fill="#3d8bf2" stroke="#fff" stroke-width="2"/><rect x="' + (CAR * FT - 16) + '" y="4" width="8" height="18" rx="2" fill="#2a2d33"/></g>';
    return G;
  }
  function park(main) {
    var deck = shuffle(PARK.map(function (F) { return { F: F }; })).slice(0, 6).concat(shuffle([
      { q: 'You parallel park on a two-way street. Which way must your car face?', choices: ['The same direction traffic is moving on that side', 'Either way', 'Toward oncoming traffic, so you can see it'], rule: 'Always park facing the same direction traffic is moving.', ref: ['parking-safety-laws', 1] },
      { q: 'How close to the curb must your right wheels be?', choices: ['Within 12 inches', 'Within 24 inches', 'Within 3 feet'], rule: 'On a two-way street, park with your right wheels within 12 inches of the curb.', ref: ['parking-safety-laws', 1] }])), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('park:perfect'); return score(main, '🅿️', right, deck.length, '🎉 You always park legally!', '#/park', ['#/u/parking-safety-laws/4', '📖 Parking distances']); }
      var R = deck[i]; frame(main, '🅿️ Can I Park Here?', i, deck.length);
      var done = function (ok, html) { if (ok) right++; fb(main, ok, html); nextBtn(main, i + 1 >= deck.length, function () { i++; round(); }); };
      if (R.q) { main.querySelector('#dv').innerHTML = '<svg class="pic" viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg">' + streetSvg([], 100) + '</svg>'; return ask(main, R, done); }
      main.querySelector('#dv').innerHTML = '<div class="tapnow">👆 Tap the curb (the bottom lane) where you would park. Your car is about 16 feet long.</div><svg class="pic" id="pk" data-z="' + esc(JSON.stringify(zones(R.F).map(function (z) { return [z[0], z[1]]; }))) + '" viewBox="0 0 640 230" xmlns="http://www.w3.org/2000/svg" style="cursor:pointer">' + streetSvg(R.F) + '</svg><div id="dfb"></div>';
      var svg = main.querySelector('#pk');
      // keyboard and slider way to park (accessibility, 2026-12-09): move the car, then Park here
      svg.insertAdjacentHTML('afterend', '<div class="row pkkeys" style="margin-top:6px"><label class="small grow">Or slide your car: <input type="range" id="pkr" min="' + (CAR / 2) + '" max="' + (200 - CAR / 2) + '" step="1" value="100" style="width:100%" aria-label="Where to park along the curb, in feet"></label><button class="btn" id="pkgo">Park here</button></div>');
      var pkr = main.querySelector('#pkr');
      pkr.oninput = function () { if (!svg.dataset.done) svg.innerHTML = streetSvg(R.F, +pkr.value); };
      main.querySelector('#pkgo').onclick = function () { parkAt(+pkr.value); };
      svg.onclick = function (e) {
        var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(svg.getScreenCTM().inverse());
        parkAt(Math.round((p.x - X0) / FT));
      };
      function parkAt(c0) {
        if (svg.dataset.done) return; svg.dataset.done = 1; var kk = main.querySelector('.pkkeys'); if (kk) kk.remove();
        var c = Math.max(CAR / 2, Math.min(200 - CAR / 2, c0)), lo = c - CAR / 2, hi = c + CAR / 2, bad = [];
        zones(R.F).forEach(function (z) { if (hi > z[0] && lo < z[1]) bad.push(z[2]); });
        svg.innerHTML = streetSvg(R.F, c, true);
        var near = R.F.map(function (f) { var d = hi <= f[1] ? f[1] - hi : lo >= f[2] ? lo - f[2] : 0; return [f, Math.round(d)]; });
        var lines = near.map(function (n) { var k = KIND[n[0][0]]; return (n[0][0] === 'drive' ? (n[1] >= 0 && !bad.some(function (b) { return b === n[0]; }) ? '✓ Not blocking the driveway.' : '✗ In front of the driveway: never park there.') : (n[1] >= k[0] ? '✓ ' : '✗ ') + n[1] + ' feet from the ' + k[1] + ' (you need ' + k[0] + ').'); });
        var ok = !bad.length;
        if (ok) right++;
        main.querySelector('#dfb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✅ Legal spot!' : '❌ You can’t park there.') + '</b><ul>' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><div class="small">The red zones are where no part of a car may be. No parking in front of a driveway; within 15 feet of a fire hydrant; within 20 feet of a fire station driveway or a crosswalk at an intersection; within 30 feet of a STOP sign, YIELD sign or traffic signal; within 50 feet of the nearest rail of a railroad crossing.</div>' + lesson(PK) + '</div>';
        nextBtn(main, i + 1 >= deck.length, function () { i++; round(); });
      }
    }
    round();
  }

  // ===================== 🔄 Roundabout =====================
  var RB = ['right-of-way', 9], CX = 300, CY = 260, RR = 95;
  function ringPt(deg, r) { var a = deg * Math.PI / 180; return [CX + (r || RR) * Math.cos(a), CY - (r || RR) * Math.sin(a)]; }   // math angle; -90 = bottom
  function rbSvg() {
    var G = '<rect width="600" height="560" fill="#6a9a5a"/>' +
      '<rect x="255" y="300" width="90" height="260" fill="#4a4e57"/><rect x="255" y="0" width="90" height="230" fill="#4a4e57"/><rect x="0" y="215" width="230" height="90" fill="#4a4e57"/><rect x="370" y="215" width="230" height="90" fill="#4a4e57"/>' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="140" fill="#4a4e57"/><circle cx="' + CX + '" cy="' + CY + '" r="55" fill="#7cae6a" stroke="#fff" stroke-width="4"/>' +
      '<g stroke="#f5c537" stroke-width="3" stroke-dasharray="14 10"><line x1="300" y1="400" x2="300" y2="560"/><line x1="300" y1="0" x2="300" y2="120"/><line x1="0" y1="260" x2="160" y2="260"/><line x1="440" y1="260" x2="600" y2="260"/></g>' +
      '<g fill="none" stroke="#fff" stroke-width="3"><path d="M270,445 L330,445" stroke-dasharray="6 6"/></g>';
    for (var x = 258; x < 342; x += 12) G += '<rect x="' + x + '" y="452" width="8" height="22" fill="#fff"/>';
    G += '<g fill="#fff" opacity=".8">' + [-45, 45, 135, -135].map(function (d) { var p = ringPt(d, 118), q = ringPt(d + 18, 118); return '<path d="M' + p[0] + ',' + p[1] + ' L' + q[0] + ',' + q[1] + '" stroke="#fff" stroke-width="3" marker-end="url(#ah)"/>'; }).join('') + '</g>';
    G = '<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs>' + G;
    G += '<g id="other" style="display:none"><rect x="-13" y="-20" width="26" height="40" rx="6" fill="#e0453a"/></g><g id="walker" style="display:none" transform="translate(286,462)"><circle r="9" fill="#f5c537" stroke="#222" stroke-width="2"/><text y="4" text-anchor="middle" font-size="11">🚶</text></g>';
    G += '<g id="me" class="mv" style="transform:translate(320px,530px)"><g id="mer"><rect x="-13" y="-20" width="26" height="40" rx="6" fill="#3d8bf2" stroke="#fff" stroke-width="2"/><rect x="-9" y="-16" width="18" height="9" rx="2" fill="#2a2d33"/></g></g>';
    return '<svg class="pic rb" viewBox="0 0 600 560" xmlns="http://www.w3.org/2000/svg" style="max-width:460px">' + G + '</svg>';
  }
  function moveMe(main, x, y, rot, only) { var m = main.querySelector('#me'); if (!m || (only && m !== only)) return; m.style.transform = 'translate(' + x + 'px,' + y + 'px)'; main.querySelector('#mer').setAttribute('transform', 'rotate(' + rot + ')'); }
  function roundabout(main) {
    var EX = [[0, 'the first exit (turning right)'], [90, 'the second exit (going straight)'], [180, 'the third exit (turning left)']];
    var trips = shuffle(['car', 'walk', 'clear']).map(function (v, k) { return { v: v, ex: EX[k] }; }), qs = [];
    qs.push({ trip: -1, q: 'Which way does traffic go around a roundabout?', choices: ['Counter-clockwise (to the right, around the center island)', 'Clockwise', 'Either way'], rule: 'Traffic goes around the center island counter-clockwise.' });
    trips.forEach(function (t, k) {
      qs.push({ trip: k, step: 'approach', q: 'You are coming up to the roundabout. You will take ' + t.ex[1] + '. What do you do first?', choices: ['Slow down', 'Speed up to get in ahead of other cars', 'Stop and wait for a green light'], rule: 'When you approach a roundabout, slow down.' });
      if (t.v === 'car') qs.push({ trip: k, step: 'entry', q: 'A car is already in the roundabout, coming from your left.', choices: ['Yield: let it go by, then enter', 'Enter now: you have the right-of-way', 'Honk and enter'], rule: 'Cars entering a roundabout must yield to all traffic already in it, including pedestrians and bicycles.' });
      else if (t.v === 'walk') qs.push({ trip: k, step: 'entry', q: 'Someone is walking in the crosswalk in front of you.', choices: ['Stop and let them cross', 'Go around them', 'Honk so they hurry'], rule: 'Cars entering or exiting a roundabout must yield to all traffic, including pedestrians and bicycles.' });
      else qs.push({ trip: k, step: 'entry', q: 'The way is clear. How do you enter the roundabout?', choices: ['Turn right into the circle', 'Turn left: it is the shortest way to my exit', 'Drive straight across the center'], rule: 'Enter by turning right when it is safe, and stay in your lane.' });
      qs.push({ trip: k, step: 'exit', q: 'Your exit is next. What do you do?', choices: ['Use your right turn signal and check your blind spot', 'Use your left turn signal', 'Speed up and cut across the lanes'], rule: 'Use your right turn signal to show you are exiting. Check for cars in your blind spots before you change lanes or exit.' });
    });
    var i = 0, right = 0;
    function step() {
      if (i >= qs.length) { if (right === qs.length) did('round:perfect'); return score(main, '🔄', right, qs.length, '🎉 You can drive any roundabout!', '#/round', ['#/u/right-of-way/9', '📖 Roundabouts']); }
      var Q = qs[i], T = trips[Q.trip];
      frame(main, '🔄 Roundabout', i, qs.length);
      main.querySelector('#dv').innerHTML = rbSvg();
      var oth = main.querySelector('#other'), wk = main.querySelector('#walker');
      if (Q.step === 'approach') moveMe(main, 320, 530, 0);
      if (Q.step === 'entry') { moveMe(main, 320, 500, 0); if (T.v === 'car') { var o = ringPt(-150); oth.style.display = ''; oth.setAttribute('transform', 'translate(' + o[0] + ',' + o[1] + ') rotate(150)'); } if (T.v === 'walk') wk.style.display = ''; }
      if (Q.step === 'exit') { var e = ringPt(T.ex[0] - 40); moveMe(main, e[0], e[1], -(T.ex[0] - 40)); }
      if (Q.trip === -1) moveMe(main, 320, 530, 0);
      ask(main, { q: Q.q, choices: Q.choices, rule: Q.rule, ref: RB }, function (ok, html) {
        if (ok) right++; fb(main, ok, html);
        if (Q.step === 'entry') { oth.style.display = 'none'; wk.style.display = 'none'; var p = ringPt(-60), m1 = main.querySelector('#me'); setTimeout(function () { moveMe(main, p[0], p[1], 60, m1); }, 300); }
        if (Q.step === 'exit') { var ex = ringPt(T.ex[0], 230), m2 = main.querySelector('#me'); setTimeout(function () { moveMe(main, ex[0], ex[1], -T.ex[0] + 90, m2); }, 300); }
        nextBtn(main, i + 1 >= qs.length, function () { i++; step(); });
      });
    }
    step();
  }

  // ===================== 🚨 At a Crash =====================
  var CR = ['crashes-violations', 0], REP = ['crashes-violations', 1];
  function crash(main) {
    var DO = ['Stop in a safe, well-lit place that doesn’t block traffic, if you can', 'Help anyone who is hurt, if needed or asked', 'Call 911 right away', 'Warn other drivers with your emergency flashers (and flares if you have them)', 'Get names, addresses, phone numbers, driver’s license numbers and plate numbers from everyone involved'];
    var DONT = ['Drive away and report it later', 'Stop in the middle of the road so everyone can see the crash', 'Turn off your flashers so other drivers aren’t distracted', 'Only get the other driver’s first name'];
    var reports = shuffle([
      ['No one is hurt. The damage is about $900. Everyone has insurance.', false, 'No report: no one was hurt, the damage is not more than $1,500, and everyone is insured.'],
      ['No one is hurt. The damage is about $2,000.', true, 'Damage of more than $1,500 must be reported.'],
      ['No one is hurt. The damage is about $700. The other car has no insurance.', true, 'If any car in the crash has no insurance, the limit drops to $500.'],
      ['Your passenger’s arm is hurt.', true, 'Any crash with an injury must be reported.'],
      ['A school bus was in the crash.', true, 'A report is required for any crash involving a school bus.']]).slice(0, 4);
    var n = 1 + reports.length, i = 0, right = 0;
    function round() {
      if (i >= n) { if (right === n) did('crash:perfect'); return score(main, '🚨', right, n, '🎉 You know what to do at a crash!', '#/crash', ['#/u/crashes-violations/0', '📖 At a crash']); }
      frame(main, '🚨 At a Crash', i, n);
      var done = function (ok, html) { if (ok) right++; fb(main, ok, html); nextBtn(main, i + 1 >= n, function () { i++; round(); }); };
      if (i === 0) {
        var tiles = shuffle(DO.map(function (t) { return [t, 1]; }).concat(DONT.map(function (t) { return [t, 0]; }))), on = {};
        main.querySelector('#dv').innerHTML = '<p><b>You are in a crash, or you come upon one.</b></p><div class="tapnow">👆 Tap everything you should do (there are 5). Then tap Check.</div><div class="tiles">' + tiles.map(function (t, k) { return '<button class="tile" data-k="' + k + '">' + esc(t[0]) + '</button>'; }).join('') + '</div>' +
          '<div class="row" style="margin-top:8px"><span class="grow"></span><button class="btn main" id="cchk">Check</button></div><div id="dfb"></div>';
        main.querySelectorAll('.tile').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); on[k] = !on[k]; b.classList.toggle('on', on[k]); }; });
        main.querySelector('#cchk').onclick = function () {
          this.parentNode.remove(); var ok = true;
          main.querySelectorAll('.tile').forEach(function (b) { var k = b.getAttribute('data-k'), good = tiles[k][1]; b.disabled = true; if (on[k] && good) b.classList.add('right'); else if (on[k] && !good) { b.classList.add('wrong'); ok = false; } else if (!on[k] && good) { b.classList.add('miss'); ok = false; } });
          done(ok, '<b>' + (ok ? '✅ All 5, and nothing wrong!' : '❌ Not quite. Green = right, red = don’t do it, dashed yellow = you missed it.') + '</b><div>Stop in a safe place first. Then help anyone hurt, call 911, warn other drivers with your flashers, and get everyone’s information. Leaving the scene of a crash is a crime.</div>' + lesson(CR));
        };
        main.querySelector('#dq').innerHTML = '';
      } else {
        var R = reports[i - 1];
        main.querySelector('#dv').innerHTML = '<p><b>' + esc(R[0]) + '</b></p>';
        ask(main, { q: 'Must the driver file a crash report?', choices: R[1] ? ['Yes', 'No'] : ['No', 'Yes'], rule: R[2] + ' A report is required (no matter whose fault) for a death, an injury, or damage of more than $1,500 ($500 if any car has no insurance), or any crash with a school bus.', ref: REP }, done);
      }
    }
    round();
  }

  // ===================== 🌙 Night Lights =====================
  var NL = ['safe-driving', 5];
  function nightSvg(other, dist, high) {
    var Y0 = 520, S = 0.4, y = Y0 - dist * S;    // 0.4 px a foot, so 1,000 feet fits
    var G = '<rect width="300" height="560" fill="#0b1020"/><rect x="90" width="120" height="560" fill="#1d2129"/><line x1="150" y1="0" x2="150" y2="560" stroke="#8a7a35" stroke-width="3" stroke-dasharray="16 14"/><line x1="94" y1="0" x2="94" y2="560" stroke="#666" stroke-width="2"/><line x1="206" y1="0" x2="206" y2="560" stroke="#666" stroke-width="2"/>';
    G += '<polygon points="' + (high ? '165,500 120,' + (Y0 - 900 * S) + ' 210,' + (Y0 - 900 * S) : '165,500 140,' + (Y0 - 250 * S) + ' 195,' + (Y0 - 250 * S)) + '" fill="#fff6c8" opacity="' + (high ? '.28' : '.35') + '"/>';
    G += '<g transform="translate(165,' + Y0 + ')"><rect x="-13" y="-20" width="26" height="40" rx="6" fill="#3d8bf2"/><rect x="-9" y="-16" width="18" height="9" rx="2" fill="#2a2d33"/></g>';
    if (other === 'meet') G += '<g transform="translate(135,' + y + ')"><polygon points="0,18 -22,90 22,90" fill="#fff6c8" opacity=".25"/><rect x="-13" y="-20" width="26" height="40" rx="6" fill="#bbb"/><circle cx="-8" cy="18" r="4" fill="#fff"/><circle cx="8" cy="18" r="4" fill="#fff"/></g>';
    if (other === 'pass') G += '<g transform="translate(165,' + y + ')"><rect x="-13" y="-20" width="26" height="40" rx="6" fill="#bbb"/><circle cx="-8" cy="18" r="4" fill="#e0453a"/><circle cx="8" cy="18" r="4" fill="#e0453a"/></g>';
    if (other) G += '<line x1="230" y1="' + y + '" x2="230" y2="' + Y0 + '" stroke="#fff" stroke-width="2"/><line x1="224" y1="' + y + '" x2="236" y2="' + y + '" stroke="#fff" stroke-width="2"/><line x1="224" y1="' + Y0 + '" x2="236" y2="' + Y0 + '" stroke="#fff" stroke-width="2"/>' +
      '<text x="238" y="' + ((y + Y0) / 2 + 5) + '" font-family="Arial" font-size="15" font-weight="900" fill="#fff">' + dist + ' ft</text>';
    return '<svg class="pic" viewBox="0 0 300 560" xmlns="http://www.w3.org/2000/svg" style="max-width:320px">' + G + '</svg>';
  }
  function night(main) {
    var deck = shuffle([
      { o: 'meet', d: 800, q: 'A car is coming toward you, 800 feet away. Your high beams are on. Must you dim them yet?', choices: ['Not yet: dim them by the time it is 500 feet away', 'Yes, dim right now', 'No, you never have to dim for oncoming cars'], rule: 'Dim your high beams 500 feet before meeting an oncoming car.' },
      { o: 'meet', d: 450, q: 'A car is coming toward you, 450 feet away. Your high beams are on. What do you do?', choices: ['Dim them right now: you should have by 500 feet', 'Wait until it is 300 feet away', 'Keep them on so you can see it better'], rule: 'Dim your high beams 500 feet before meeting an oncoming car.' },
      { o: 'pass', d: 400, q: 'You are following a car, 400 feet ahead of you. Your high beams are on. What do you do?', choices: ['Dim them: dim your headlights whenever you follow another vehicle', 'Keep them on until you are 100 feet behind it', 'Flash them so the driver knows you are there'], rule: 'Dim your headlights when following all vehicles. And always dim them 300 feet before passing a car, and 500 feet before meeting one.' },
      { o: 'pass', d: 250, q: 'You are 250 feet behind a car ahead. Your high beams are on. What do you do?', choices: ['Dim them right now: you should have by 300 feet', 'Keep them on until you pass', 'Flash them so the driver moves over'], rule: 'Dim your high beams 300 feet before passing a car.' },
      { o: '', d: 0, q: 'What does “overdriving your headlights” mean?', choices: ['Driving so fast you can’t stop within the distance your headlights light up', 'Using high beams in town', 'Leaving your headlights on after you park'], rule: 'Do not overdrive your headlights: never drive so fast that you can’t stop within what they light up.' },
      { o: '', d: 0, q: 'When must you use your headlights?', choices: ['From sunset to sunrise', 'Only once it is completely dark', 'Only on highways'], rule: 'Use headlights from sunset to sunrise.' },
      { o: '', d: 0, q: 'Inside the car at night, what helps you see the road?', choices: ['Dim your dashboard lights and avoid other lights inside the car', 'Turn on the dome light so you can see your controls', 'Turn the dashboard lights all the way up'], rule: 'Dim your dashboard lights and avoid other lights inside the car. Use the lines on the road as guides.' },
      { o: '', d: 0, q: 'At night you come to a rural intersection with no sign. What do you do?', choices: ['Slow down and look both ways', 'Keep your speed: no sign means you have the right-of-way', 'Flash your high beams and keep going'], rule: 'At rural intersections, slow down and look both ways, even with no sign.' }]), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('night:perfect'); return score(main, '🌙', right, deck.length, '🎉 You’re ready to drive at night!', '#/night', ['#/u/safe-driving/5', '📖 Night driving']); }
      var R = deck[i]; frame(main, '🌙 Night Lights', i, deck.length);
      main.querySelector('#dv').innerHTML = nightSvg(R.o, R.d, true);
      ask(main, { q: R.q, choices: R.choices, rule: R.rule, ref: NL }, function (ok, html) { if (ok) right++; fb(main, ok, html); if (R.o) main.querySelector('#dv').innerHTML = nightSvg(R.o, R.d, false); nextBtn(main, i + 1 >= deck.length, function () { i++; round(); }); });
    }
    round();
  }

  window.DRILLS2 = { park: function (m) { css(); park(m); }, round: function (m) { css(); roundabout(m); }, crash: function (m) { css(); crash(m); }, night: function (m) { css(); night(m); } };
})();
