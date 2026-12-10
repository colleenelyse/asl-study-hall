/* Three short practice games for the permit course (asl.cool/dmv), 2026-12-09, approved by Colleen:
   #/hazard  Hazard Hunt: tap every hazard on the windshield, then choose what to do (her batch 11 hazard pieces).
   #/follow  Three-Second Rule: watch the car ahead pass a sign and judge the gap, set your own space, tailgaters, stopping distance.
   #/hand    Hand Signals: arm up / out / down, with the B hand from her ASL Handcrafted clip art (5 skin tones).
   Every answer comes from a lesson line; the lesson link and handbook page show after each answer. Practice only, no timer. */
(function () {
  'use strict';
  var V = 'anim/view/', H = 'anim/view/hazards/';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lesson(r) {
    var D = window.PERMIT || { units: [] }, U = (D.units || []).filter(function (x) { return x.id === r[0]; })[0], s = U && U.screens && U.screens[r[1]];
    return s ? '<div class="src">📖 Rules of the Road' + (s.page ? ', page ' + esc(s.page) : '') + ' · <a href="#/u/' + r[0] + '/' + r[1] + '">' + esc(s.title) + '</a></div>' : '';
  }
  function did(k) { if (window.BADGE) window.BADGE.did(k); }
  function css() {
    if (document.getElementById('drcss')) return;
    var st = document.createElement('style'); st.id = 'drcss';
    st.textContent = '.dr .shield{position:relative;width:100%;aspect-ratio:3/2;border-radius:14px;overflow:hidden;background:#000;cursor:crosshair;user-select:none}' +
      '.dr .shield>img.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.dr .hz{position:absolute;transform:translateX(-50%);cursor:pointer;height:auto}' +
      '.dr .ring{position:absolute;border:4px solid var(--green);border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;box-shadow:0 0 0 3px #0008}' +
      '.dr .ring.miss{border-color:var(--red,#f2668b);width:34px;height:34px}.dr .ring.show{border-color:var(--yellow);border-style:dashed}' +
      '.dr .tapnow{background:var(--warnbg);color:var(--warnink);border-radius:10px;padding:8px 12px;font-weight:700;margin:0 0 8px}.dr .opts{display:grid;gap:8px;margin-top:10px}' +
      '.dr .count{font-weight:900;font-size:22px;text-align:center;min-height:30px;margin:6px 0}.dr svg.road{width:100%;max-width:420px;display:block;margin:0 auto;border-radius:14px}' +
      '.dr .picks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.dr .picks button{background:var(--card2);border:2px solid var(--line);border-radius:12px;padding:4px;cursor:pointer}' +
      '.dr .picks button.right{border-color:var(--green)}.dr .picks button.wrong{border-color:#f2668b}.dr .picks svg{width:100%;height:auto;display:block}';
    document.head.appendChild(st);
  }
  // one shared round frame: picture, question, choices, feedback with the rule and lesson link
  function ask(main, o, done) {
    var ch = o.order || shuffle(o.choices.map(function (c, k) { return k; }));
    main.querySelector('#dq').innerHTML = '<p><b>' + esc(o.q) + '</b></p><div class="opts">' + ch.map(function (k) { return '<button class="opt" data-k="' + k + '"><span>' + esc(o.choices[k]) + '</span></button>'; }).join('') + '</div><div id="dfb"></div>';
    main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
      var k = +b.getAttribute('data-k'), ok = k === 0;
      main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; var kk = +x.getAttribute('data-k'); if (kk === 0) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      done(ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + esc(o.choices[0])) + '</b><div>' + esc(o.rule) + '</div>' + (!ok && window.PERMIT_MISS && window.PERMIT_MISS(o.ref, o.q + ' ' + o.choices[0] + ' ' + o.rule) ? '<div class="small">🔁 A question about this is now in your Smart review.</div>' : '') + lesson(o.ref));
    }; });
  }
  function frame(main, title, i, n) {
    var lab = window.CHAL && window.CHAL.on ? window.CHAL.label(title) : title + ' · ' + (i + 1) + ' of ' + n;
    main.innerHTML = '<div class="card dr"><div class="top"><span>' + lab + '</span><button class="spk noprint" title="Read aloud" aria-label="Read aloud" data-say="dread">🔊</button></div><div id="dread"><div id="dv"></div><div id="dq"></div></div></div>';
  }
  function nextBtn(main, last, go) {
    if (window.CHAL && window.CHAL.on) return window.CHAL.next(main, go);   // Final Challenge (app.js) takes over the Next button
    var d = document.createElement('div'); d.className = 'row'; d.style.marginTop = '10px';
    d.innerHTML = '<span class="grow"></span><button class="btn main">' + (last ? 'See my score' : 'Next ➜') + '</button>';
    main.querySelector('.card').appendChild(d); d.querySelector('button').onclick = go;
  }
  function score(main, icon, right, n, msg, again, back) {
    if (window.PERMIT_TOK && !(window.CHAL && window.CHAL.on)) window.PERMIT_TOK(right, n);      // tokens for the Garage
    main.innerHTML = '<div class="card dr"><h2>' + icon + ' ' + right + ' of ' + n + '</h2><p>' + (right === n ? msg : 'Play again until you get them all. The order changes every time.') + '</p>' +
      '<div class="row"><a class="btn main" href="' + again + '?' + Date.now() + '">Play again</a>' + (back ? '<a class="btn" href="' + back[0] + '">' + back[1] + '</a>' : '') + '<a class="btn" href="#/">🏠 Course</a></div></div>';
  }

  // ===================== 🔎 Hazard Hunt =====================
  // pieces: [picture, center x %, bottom y %, height %, words]; the first piece is the one the question is about
  var KIDS = ['sharing-the-road', 1];
  var HUNT = [
    { scene: 'residential-neighborhood', text: 'A quiet street with homes.', pieces: [['child-running-blue', 83, 72, 24, 'a child running toward the street'], ['cyclist-rear', 69, 60, 13, 'a bicyclist ahead']],
      q: 'What do you do about the child?', choices: ['Slow down and be ready to stop', 'Honk and keep going', 'Speed up to get past before the child reaches the street'], rule: 'Children can dart out fast. Be ready to slow down near homes, parks, playgrounds, school zones and bus stops.', ref: KIDS },
    { scene: 'rural-two-lane', text: 'A two-lane country road.', pieces: [['cyclist-rear', 71, 78, 26, 'a bicyclist on the right']],
      q: 'How do you pass the bicyclist?', choices: ['Slowly, leaving at least 3 feet from your side mirror to the bike', 'Quickly, so you are next to them for less time', 'Honk first so they move over'], rule: 'Pass slowly and leave at least 3 feet from your side mirror to the bike, even if the rider is on the shoulder or in a bike lane.', ref: ['sharing-the-road', 4] },
    { scene: 'rural-two-lane', text: 'A two-lane country road.', pieces: [['horse-buggy-rear', 58, 68, 21, 'a horse-drawn buggy ahead']],
      q: 'What do you do?', choices: ['Slow down early, never honk, and pass only when it is safe', 'Honk so the driver knows you are there', 'Pass right away before more cars come'], rule: 'Buggies usually go only 5 to 20 mph, so you catch up fast. Never honk near a horse: the sound can scare it and cause a crash. Pass only when it is safe.', ref: ['sharing-the-road', 9] },
    { scene: 'rural-two-lane', text: 'A two-lane country road.', pieces: [['tractor-rear', 58, 70, 26, 'a farm tractor ahead'], ['cyclist-rear', 79, 66, 12, 'a bicyclist on the right']],
      q: 'What do you do about the tractor?', choices: ['Slow down early and pass only when it is safe and the driver knows you are there', 'Stay right behind it so you can pass the second there is a gap', 'Pass on the right shoulder'], rule: 'Farm tractors usually go only 5 to 20 mph and may make wide turns into fields with no warning. Pass only when it is safe and the driver knows you are there.', ref: ['sharing-the-road', 8] },
    { scene: 'city-day', text: 'A street in town.', pieces: [['motorcyclist-rear', 61, 72, 24, 'a motorcycle ahead in your lane']],
      q: 'How far behind the motorcycle do you stay?', choices: ['At least 3 to 4 seconds', 'One car length', 'Close enough to share its lane if it moves over'], rule: 'Leave at least 3 to 4 seconds between you and a motorcycle ahead. A motorcycle gets the whole lane: never share a lane with one.', ref: ['sharing-the-road', 3] },
    { scene: 'downtown-intersection', text: 'Your light is green, but someone is crossing.', pieces: [['wheelchair-user-rear', 44, 79, 22, 'a person in a wheelchair in the crosswalk'], ['pedestrian-backpack-gray', 66, 76, 24, 'a person walking in the crosswalk']],
      q: 'What do you do?', choices: ['Stop and let them cross', 'Go around them carefully', 'Honk so they hurry'], rule: 'A person using a wheelchair, guide dog or white cane has the right of way. People walking in a crosswalk have the right of way too. Stop and let them cross.', ref: KIDS },
    { scene: 'construction-zone', text: 'A work zone.', pieces: [['construction-flagger', 63, 74, 28, 'a flagger'], ['construction-worker-jackhammer', 25, 69, 13, 'a worker beside the road']],
      q: 'What do you do?', choices: ['Slow to the work zone speed and obey the flagger', 'Keep your speed: the flagger is only for trucks', 'Drive around the flagger on the left'], rule: 'Workers may be close to your lane. Slow to the posted work zone speed, keep your distance, and obey the flagger’s signals; stop if told.', ref: ['signs', 9] },
    { scene: 'city-day', text: 'You hear a siren.', pieces: [['ambulance-front', 41, 66, 22, 'an ambulance with flashing lights coming toward you'], ['motorcyclist-rear', 64, 64, 13, 'a motorcycle ahead']],
      q: 'What do you do?', choices: ['Pull to the right side of the road right away and let it pass', 'Speed up to get out of its way', 'Stop right where you are, in your lane'], rule: 'When an emergency vehicle comes toward you with lights and/or a siren, pull to the right side of the road right away and let it pass. Sometimes you will need to stop completely.', ref: ['special-stops', 2] },
    { scene: 'residential-neighborhood', text: 'A street with homes.', pieces: [['fire-engine-front', 40, 64, 20, 'a fire engine with flashing lights coming toward you'], ['child-running-blue', 16, 68, 15, 'a child near the road']],
      q: 'What do you do about the fire engine?', choices: ['Pull to the right side of the road right away and let it pass', 'Keep going: it is in the other lane', 'Turn into the next driveway as fast as you can'], rule: 'When an emergency vehicle comes toward you with lights and/or a siren, pull to the right side of the road right away and let it pass. And keep an eye on that child.', ref: ['special-stops', 2] }];

  function hunt(main) {
    var deck = shuffle(HUNT).slice(0, 8), i = 0, safe = 0;
    function round() {
      if (i >= deck.length) { if (safe === deck.length) did('hazard:perfect'); return score(main, '🔎', safe, deck.length, '🎉 You spotted every hazard and knew what to do!', '#/hazard', ['#/wheel', '🚘 Behind the Wheel']); }
      var R = deck[i], found = {}, misses = 0;
      frame(main, '🔎 Hazard Hunt', i, deck.length);
      main.querySelector('#dv').innerHTML = '<p><b>' + esc(R.text) + '</b></p><div class="tapnow">👆 Tap every hazard you see. Then tap “Done looking.”</div>' +
        '<div class="shield" id="hs"><img class="bg" src="' + V + R.scene + '.jpg" alt="">' + R.pieces.map(function (p, k) {
          return '<img class="hz" data-h="' + k + '" tabindex="0" role="button" data-kbd aria-label="' + esc(p[4]) + '" src="' + H + p[0] + '.png" alt="" style="left:' + p[1] + '%;bottom:' + (100 - p[2]) + '%;height:' + p[3] + '%;width:auto">'; }).join('') + '</div>' +
        '<div class="row" style="margin-top:8px"><span class="small mute grow" id="hn">Found 0</span><button class="btn main" id="hd">Done looking</button></div>';
      var sh = main.querySelector('#hs');
      function ring(x, y, d, cls) { var r = document.createElement('div'); r.className = 'ring ' + (cls || ''); r.style.left = x + '%'; r.style.top = y + '%'; if (d) { r.style.width = d + '%'; r.style.height = (d * 1.5) + '%'; } sh.appendChild(r); }
      sh.onclick = function (e) {
        if (sh.classList.contains('over')) return;
        var t = e.target.closest('.hz'), b = sh.getBoundingClientRect();
        if (t) { var k = +t.getAttribute('data-h'), p = R.pieces[k]; if (!found[k]) { found[k] = 1; ring(p[1], p[2] - p[3] / 2, p[3] * 0.8); } }
        else { misses++; ring((e.clientX - b.left) / b.width * 100, (e.clientY - b.top) / b.height * 100, 0, 'miss'); }
        main.querySelector('#hn').textContent = 'Found ' + Object.keys(found).length + (misses ? ' · ' + misses + ' tap' + (misses > 1 ? 's' : '') + ' on nothing' : '');
      };
      main.querySelector('#hd').onclick = function () {
        sh.classList.add('over'); this.parentNode.remove();
        var missed = R.pieces.filter(function (p, k) { if (!found[k]) ring(p[1], p[2] - p[3] / 2, p[3] * 0.8, 'show'); return !found[k]; }), spotOk = !missed.length && misses <= 2;
        var note = '<p>' + (missed.length ? '⚠️ You missed: ' + missed.map(function (p) { return '<b>' + esc(p[4]) + '</b>'; }).join(', ') + ' (dashed yellow).' : '✓ You found every hazard.') + (misses > 2 ? ' Too many taps on nothing: look first, then tap.' : '') + '</p>';
        main.querySelector('#dv').insertAdjacentHTML('beforeend', note);
        ask(main, R, function (ok, fb) {
          if (ok && spotOk) safe++;
          main.querySelector('#dfb').innerHTML = '<div class="fb ' + (ok && spotOk ? 'ok' : 'no') + '">' + fb + '</div>';
          nextBtn(main, i + 1 >= deck.length, function () { i++; round(); });
        });
      };
    }
    round();
  }

  // ===================== ⏱️ Three-Second Rule =====================
  var FD = ['safe-driving', 0], SPD = 40;    // SPD: how fast the picture moves (map units a second)
  var WX = { good: ['☀️ Good road, good weather.', 3, false], rain: ['🌧️ It is raining.', 3, true], snow: ['❄️ It is snowing.', 3, true], fog: ['🌫️ Fog.', 3, true] };
  // the road from above: your car (blue) at the bottom, the car ahead (red), a sign that slides past
  function roadSvg(w) {
    var G = '<rect width="300" height="420" fill="#6a9a5a"/><rect x="80" y="0" width="140" height="420" fill="#4a4e57"/><line x1="150" y1="0" x2="150" y2="420" stroke="#f5c537" stroke-width="4" stroke-dasharray="20 16" id="cl"/>';
    G += '<g id="sg"><rect x="232" y="-14" width="6" height="28" fill="#ddd"/><rect x="222" y="-30" width="26" height="20" rx="3" fill="#2e8b57" stroke="#fff" stroke-width="2"/><line x1="70" y1="0" x2="230" y2="0" stroke="#fff" stroke-width="2" stroke-dasharray="4 6" opacity=".7"/></g>';
    G += '<g id="lead"><rect x="166" y="-22" width="40" height="64" rx="10" fill="#e0453a"/><rect x="172" y="-14" width="28" height="14" rx="3" fill="#2a2d33"/></g>';
    G += '<g id="me"><rect x="166" y="-22" width="40" height="64" rx="10" fill="#3d8bf2"/><rect x="172" y="-14" width="28" height="14" rx="3" fill="#2a2d33"/></g>';
    if (w === 'rain') G += '<g opacity=".5" stroke="#cfe3ff" stroke-width="2">' + Array.apply(null, Array(40)).map(function () { var x = Math.random() * 300, y = Math.random() * 420; return '<line x1="' + x + '" y1="' + y + '" x2="' + (x - 4) + '" y2="' + (y + 14) + '"/>'; }).join('') + '</g>';
    if (w === 'snow') G += '<g fill="#fff" opacity=".85">' + Array.apply(null, Array(50)).map(function () { return '<circle cx="' + Math.random() * 300 + '" cy="' + Math.random() * 420 + '" r="' + (1.5 + Math.random() * 2) + '"/>'; }).join('') + '</g>';
    if (w === 'fog') G += '<rect width="300" height="420" fill="#e8ecef" opacity=".45"/>';
    return '<svg class="road" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" aria-label="The road from above: your blue car, the red car ahead, and a sign">' + G + '</svg>';
  }
  // play one pass: the sign starts above the red car and slides down past both cars; shows the count after the pass if asked
  function pass(main, gap, showCount, cb) {
    var svg = main.querySelector('svg.road'), ME = 330, LEAD = ME - gap * SPD, s0 = LEAD - 60, t0 = null, cnt = main.querySelector('#dc'), wrd = ['', 'one-thousand-one', 'one-thousand-two', 'one-thousand-three', 'one-thousand-four', 'one-thousand-five', 'one-thousand-six'];
    svg.querySelector('#lead').setAttribute('transform', 'translate(0,' + LEAD + ')'); svg.querySelector('#me').setAttribute('transform', 'translate(0,' + ME + ')');
    var end = (ME - s0) / SPD + 0.8;
    (function step(ts) {
      if (!document.body.contains(svg)) return; t0 = t0 || ts; var t = (ts - t0) / 1000, y = s0 + t * SPD;
      svg.querySelector('#sg').setAttribute('transform', 'translate(0,' + y + ')'); svg.querySelector('#cl').setAttribute('stroke-dashoffset', -t * SPD);
      if (showCount && cnt) { var since = (y - LEAD) / SPD; cnt.textContent = y < LEAD ? 'Watch the sign…' : y < ME ? (since < 1 ? 'Red car passed the sign! Count…' : wrd[Math.min(6, Math.floor(since))]) : '⏱️ ' + (Math.round(gap * 10) / 10) + ' seconds'; }
      if (t < end) requestAnimationFrame(step); else if (cb) cb();
    })(performance.now());
  }
  function follow(main) {
    var gaps = shuffle([1.5, 2, 4, 5]), wx = shuffle(['rain', 'snow', 'fog']);
    var deck = [
      { kind: 'judge', w: 'good', gap: gaps[0] }, { kind: 'judge', w: 'good', gap: gaps[2] }, { kind: 'judge', w: wx[0], gap: 3 }, { kind: 'judge', w: 'good', gap: gaps[1] },
      { kind: 'set', w: 'good' }, { kind: 'set', w: wx[1] },
      { kind: 'ask', q: 'Someone is tailgating you (driving right behind you). What do you do?', choices: ['Change lanes or slowly pull off and let them pass', 'Speed up to get away from them', 'Tap your brakes to warn them'], rule: 'If someone tailgates you, change lanes or slowly pull off and let them pass.', ref: FD },
      { kind: 'stop' }], i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('follow:perfect'); return score(main, '⏱️', right, deck.length, '🎉 You know how to keep a safe space!', '#/follow', ['#/u/safe-driving/0', '📖 Following distance']); }
      var R = deck[i]; frame(main, '⏱️ Three-Second Rule', i, deck.length);
      var fin = function (ok, fb) { if (ok) right++; main.querySelector('#dfb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '">' + fb + '</div>'; nextBtn(main, i + 1 >= deck.length, function () { i++; round(); }); };
      var dv = main.querySelector('#dv');
      if (R.kind === 'judge' || R.kind === 'set') {
        var W = WX[R.w], need = W[2] ? 'more than 3 seconds' : 'at least 3 seconds', okGap = function (g) { return W[2] ? g > 3 : g >= 3; };
        dv.innerHTML = '<p><b>' + W[0] + '</b> You are the <b style="color:#3d8bf2">blue car</b>. ' + (R.kind === 'judge' ? 'Watch the red car pass the sign, and count until you reach it.' : 'Set your space behind the red car, then check it.') + '</p>' + roadSvg(R.w) + '<div class="count" id="dc"></div>';
        if (R.kind === 'judge') {
          var go = function () { main.querySelector('#dq').innerHTML = ''; pass(main, R.gap, false, function () {
            main.querySelector('#dq').innerHTML = '<p><b>Is the blue car far enough back?</b></p><div class="opts"><button class="opt" data-k="1"><span>Yes, it’s a safe space</span></button><button class="opt" data-k="0"><span>No, too close</span></button></div><div class="row"><button class="btn" id="drp">↺ Watch again</button></div><div id="dfb"></div>';
            main.querySelector('#drp').onclick = go;
            main.querySelectorAll('#dq .opt').forEach(function (b) { b.onclick = function () {
              var said = b.getAttribute('data-k') === '1', ok = said === okGap(R.gap);
              main.querySelectorAll('#dq .opt').forEach(function (x) { x.disabled = true; if ((x.getAttribute('data-k') === '1') === okGap(R.gap)) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
              var r = main.querySelector('#drp'); if (r) r.parentNode.remove();
              pass(main, R.gap, true);
              fin(ok, '<b>' + (ok ? '✅ Right!' : '❌ Not quite.') + '</b> It was <b>' + R.gap + ' seconds</b>. ' + (W[2] ? 'In rain, snow, or fog, leave more than 3 seconds.' : 'You need at least 3 seconds.') + ' Pick a fixed object, like a sign. When the car ahead passes it, count “one-thousand-one, one-thousand-two, one-thousand-three.” If you reach it before you finish counting, you are too close.' + lesson(FD));
            }; });
          }); };
          go();
        } else {
          var g = 1.5;
          var draw = function () { main.querySelector('svg.road #lead').setAttribute('transform', 'translate(0,' + (330 - g * SPD) + ')'); main.querySelector('svg.road #me').setAttribute('transform', 'translate(0,330)'); main.querySelector('svg.road #sg').setAttribute('transform', 'translate(0,-60)'); };
          main.querySelector('#dq').innerHTML = '<p><b>Set your space (' + need + '), then tap Check it.</b></p><div class="row"><button class="btn" id="dmore">⬇️ Back off</button><button class="btn" id="dless">⬆️ Close up</button><span class="grow"></span><button class="btn main" id="dchk">Check it</button></div><div id="dfb"></div>';
          draw();
          main.querySelector('#dmore').onclick = function () { g = Math.min(6, g + 0.5); draw(); };
          main.querySelector('#dless').onclick = function () { g = Math.max(0.5, g - 0.5); draw(); };
          main.querySelector('#dchk').onclick = function () {
            main.querySelectorAll('#dq .btn').forEach(function (x) { x.disabled = true; });
            pass(main, g, true, function () { var ok = okGap(g); fin(ok, '<b>' + (ok ? '✅ Safe space!' : '❌ Too close.') + '</b> Your space was <b>' + g + ' seconds</b>; you need ' + need + '.' + (W[2] ? ' Three seconds is for good roads and good weather. In rain, snow, or fog, leave even more space.' : '') + lesson(FD)); });
          };
        }
      } else if (R.kind === 'ask') {
        dv.innerHTML = roadSvg('good');
        var s2 = main.querySelector('svg.road'); s2.querySelector('#lead').setAttribute('transform', 'translate(0,120)'); s2.querySelector('#me').setAttribute('transform', 'translate(0,240)'); s2.querySelector('#sg').setAttribute('transform', 'translate(0,-60)');
        s2.insertAdjacentHTML('beforeend', '<g transform="translate(0,316)"><rect x="166" y="-22" width="40" height="64" rx="10" fill="#8a5cf2"/><rect x="172" y="-14" width="28" height="14" rx="3" fill="#2a2d33"/></g><text x="230" y="330" font-family="Arial" font-size="13" font-weight="700" fill="#fff">tailgater</text>');
        ask(main, R, fin);
      } else {
        dv.innerHTML = '<p><b>Two cars brake at the same spot.</b> One is going 30 mph, the other 60 mph.</p><svg class="road" viewBox="0 0 420 170" xmlns="http://www.w3.org/2000/svg"><rect width="420" height="170" fill="#4a4e57"/><line x1="40" y1="0" x2="40" y2="170" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/><text x="44" y="14" font-family="Arial" font-size="11" fill="#fff">brakes here</text>' +
          '<rect id="c30" x="10" y="38" width="44" height="28" rx="7" fill="#3d8bf2"/><text x="60" y="30" font-family="Arial" font-size="12" font-weight="700" fill="#cfe3ff">30 mph</text><rect id="c60" x="10" y="108" width="44" height="28" rx="7" fill="#e0453a"/><text x="60" y="100" font-family="Arial" font-size="12" font-weight="700" fill="#ffd0cc">60 mph</text></svg>' +
          '<div class="row"><button class="btn" id="dbr">▶ Watch them stop</button></div>';
        main.querySelector('#dbr').onclick = function () {
          var a = main.querySelector('#c30'), b = main.querySelector('#c60'), t0 = null, D1 = 85, D2 = 340;   // 60 mph stops 4 times as far
          (function st(ts) { if (!document.body.contains(a)) return; t0 = t0 || ts; var f = Math.min(1, (ts - t0) / 2200), e = 1 - (1 - f) * (1 - f);
            a.setAttribute('x', 10 + D1 * e); b.setAttribute('x', 10 + D2 * Math.min(1, e)); if (f < 1) requestAnimationFrame(st); })(performance.now());
        };
        ask(main, { q: 'If you double your speed, how far does it take you to stop?', choices: ['4 times as far', 'Twice as far', 'The same distance'], rule: 'Doubling your speed makes your stopping distance four times as long.', ref: ['safe-driving', 1] }, fin);
      }
    }
    round();
  }

  // ===================== ✋ Hand Signals =====================
  var SIG = { R: ['up', 'Right turn', 'arm straight up'], L: ['out', 'Left turn', 'arm straight out to the left'], S: ['down', 'Slow or stop', 'arm pointing down'] }, HS = ['right-of-way', 7];
  // the back of a car, the driver's left arm out the window, her B hand at the end
  function carSvg(pose, tone, small) {
    var arm, hand;
    if (pose === 'up') { arm = 'M150,132 L78,132 L78,104'; hand = [78, 104, 0]; }
    else if (pose === 'out') { arm = 'M150,132 L98,132'; hand = [98, 132, -90]; }
    else { arm = 'M150,132 L78,132 L78,160'; hand = [78, 160, 180]; }
    var G = '<rect width="400" height="300" fill="#9ec3e6"/><rect y="230" width="400" height="70" fill="#4a4e57"/>' +
      '<path d="M120,120 Q130,70 200,68 L280,68 Q330,70 340,120 Z" fill="#2a4f8f"/><path d="M134,118 Q142,82 200,80 L278,80 Q320,82 326,118 Z" fill="#a9c6df"/>' +
      '<rect x="100" y="116" width="260" height="104" rx="18" fill="#3d6fb8"/><rect x="118" y="196" width="46" height="16" rx="5" fill="#e0453a"/><rect x="296" y="196" width="46" height="16" rx="5" fill="#e0453a"/><rect x="196" y="186" width="68" height="26" rx="4" fill="#fff"/><text x="230" y="205" text-anchor="middle" font-family="Arial" font-size="14" font-weight="700" fill="#333">IL</text>' +
      '<rect x="110" y="218" width="40" height="22" rx="6" fill="#1b1d22"/><rect x="310" y="218" width="40" height="22" rx="6" fill="#1b1d22"/>' +
      '<path d="' + arm + '" fill="none" stroke="#2f6b3a" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g transform="translate(' + hand[0] + ',' + hand[1] + ') rotate(' + hand[2] + ')"><image href="img/hands/b-' + tone + '.png" x="-26" y="-96" width="52" height="98"/></g>';
    return '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Driver’s left arm: ' + SIG[{ up: 'R', out: 'L', down: 'S' }[pose]][2] + '"' + (small ? '' : ' class="road" style="max-width:480px"') + '>' + G + '</svg>';
  }
  function handGame(main) {
    var deck = shuffle(['R', 'L', 'S'].map(function (k) { return { kind: 'see', k: k }; }).concat(['R', 'L', 'S'].map(function (k) { return { kind: 'pick', k: k }; })).concat([
      { kind: 'ask', q: 'You are in a business or residential area. How far before a turn do you start signaling?', choices: ['At least 100 feet', 'At least 200 feet', 'Just as you start to turn'], rule: 'In a business or residential area, use your turn signal for at least 100 feet before you turn. In other areas, signal at least 200 feet before.', ref: HS },
      { kind: 'ask', q: 'You are on a country highway, outside town. How far before a turn do you start signaling?', choices: ['At least 200 feet', 'At least 100 feet', 'At least 50 feet'], rule: 'In a business or residential area, signal for at least 100 feet before you turn. In other areas, signal at least 200 feet before.', ref: HS }])), i = 0, right = 0;
    function round() {
      if (i >= deck.length) { if (right === deck.length) did('hand:perfect'); return score(main, '✋', right, deck.length, '🎉 You know every hand signal!', '#/hand', ['#/u/right-of-way/7', '📖 Signaling a turn']); }
      var R = deck[i], tone = 1 + Math.floor(Math.random() * 5); frame(main, '✋ Hand Signals', i, deck.length);
      var fin = function (ok, fb) { if (ok) right++; main.querySelector('#dfb').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '">' + fb + '</div>'; nextBtn(main, i + 1 >= deck.length, function () { i++; round(); }); };
      var rule = 'Hand signals use your left arm out the window. Right turn: arm straight up. Left turn: arm straight out to the left. Slow or stop: arm pointing down.';
      if (R.kind === 'see') {
        main.querySelector('#dv').innerHTML = carSvg(SIG[R.k][0], tone) + '<p class="small mute" style="text-align:center">You are behind this car. The driver’s turn signals are broken.</p>';
        var others = ['R', 'L', 'S'].filter(function (x) { return x !== R.k; });
        ask(main, { q: 'What is this driver going to do?', choices: [SIG[R.k][1]].concat(others.map(function (x) { return SIG[x][1]; })), rule: rule, ref: HS }, fin);
      } else if (R.kind === 'pick') {
        main.querySelector('#dv').innerHTML = '<p><b>Your turn signals are broken. You are about to make a ' + (R.k === 'S' ? 'stop' : SIG[R.k][1].toLowerCase()) + '.</b></p>';
        var opts = shuffle(['R', 'L', 'S']);
        main.querySelector('#dq').innerHTML = '<p><b>Which hand signal do you use?</b></p><div class="picks">' + opts.map(function (x) { return '<button data-k="' + x + '" aria-label="' + esc(SIG[x][2]) + '">' + carSvg(SIG[x][0], tone, true) + '</button>'; }).join('') + '</div><div id="dfb"></div>';
        main.querySelectorAll('.picks button').forEach(function (b) { b.onclick = function () {
          var ok = b.getAttribute('data-k') === R.k;
          main.querySelectorAll('.picks button').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === R.k) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
          fin(ok, '<b>' + (ok ? '✅ Right!' : '❌ The answer is: ' + SIG[R.k][2] + '.') + '</b><div>' + esc(rule) + '</div>' + lesson(HS));
        }; });
      } else ask(main, R, fin);
    }
    round();
  }

  window.DRILLS = { hunt: function (m) { css(); hunt(m); }, follow: function (m) { css(); follow(m); }, hand: function (m) { css(); handGame(m); } };
})();
