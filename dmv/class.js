/* Class games for the Illinois permit course (asl.cool/dmv, 2026-12-09, Colleen: "Build all five").
   For her class, whose students already have their permits: games about driving well, played together.
   The teacher's projector (#/class) runs the game; students join on Chromebooks or phones (#/join) with a 5-digit code.
   The room on asl.cool (rt/dmv-room.js) only passes messages along. No names: a student is a number (p1, p2...).
   Teams score by the SHARE of their members who get it right, so no one student can sink a team.
   Every rule comes from the course's lessons (Illinois Rules of the Road 2026); the pictures are Colleen's game art.
   Games: Rush Hour (who goes first, animated), Road Trip Rescue (driving emergencies on a road trip), Weather Window (set your car's controls),
          Light Watch (signals, bank or ride), Ticket or No Ticket? (team bets). */
(function () {
  'use strict';
  var KEY = 'aslcool-permit-class', TOKK = 'aslcool-permit-ctok';
  var TEAMS = [['Red', '#ef5b5b', '🔴'], ['Blue', '#4ab0f5', '🔵'], ['Green', '#3ecf7a', '🟢'], ['Gold', '#f5c537', '🟡'], ['Purple', '#a685f2', '🟣'], ['Orange', '#ff9a3c', '🟠']];
  var V = 'anim/view/', SG = 'anim/signals/', CARE = 'anim/care/', DASH = 'anim/dash/', OWN = 'anim/own/';
  function D() { return window.PERMIT || { units: [], scenarios: [] }; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function hex(n) { var a = new Uint8Array(n / 2); (window.crypto || window.msCrypto).getRandomValues(a); return [].map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function now() { return Date.now(); }
  function ref(r, page) {                                          // "📖 Rules of the Road, page 77 · Red, yellow, green"
    if (!r) return page ? '<div class="cgref">📖 Rules of the Road, page ' + esc(page) + '</div>' : '';
    var U = (D().units || []).filter(function (u) { return u.id === r[0]; })[0], s = U && U.screens && U.screens[r[1]];
    return s ? '<div class="cgref">📖 Rules of the Road' + (s.page ? ', page ' + esc(s.page) : '') + ' · ' + esc(s.title) + '</div>' : '';
  }
  function api(code, op, body) {
    return fetch(rtBase() + '/rt/dmv/' + code + '/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  function rtBase() { return window.DMV_RT || location.origin; }
  function wsUrl(code, q) { return rtBase().replace(/^http/, 'ws') + '/rt/dmv/' + code + '/ws?' + q; }
  function Conn(url, onMsg, onState) {                             // a WebSocket that reconnects by itself
    var ws, dead = false, tries = 0, q = [];
    function open() {
      try { ws = new WebSocket(url); } catch (e) { retry(); return; }
      ws.onopen = function () { tries = 0; onState(true); q.splice(0).forEach(function (m) { ws.send(m); }); };
      ws.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.t === 'over') dead = true; onMsg(m); };
      ws.onclose = function () { onState(false); retry(); };
    }
    function retry() { if (!dead) setTimeout(open, Math.min(8000, 400 * Math.pow(2, tries++))); }
    open();
    return { send: function (o) { var s = JSON.stringify(o); if (ws && ws.readyState === 1) ws.send(s); else if (q.length < 20) q.push(s); },
      close: function () { dead = true; try { ws.close(); } catch (e) {} } };
  }
  var CSS_DONE = false;
  function css() {
    if (CSS_DONE) return; CSS_DONE = true;
    var st = document.createElement('style');
    st.textContent = '.cg{display:grid;grid-template-columns:1fr 290px;gap:14px;align-items:start}.cg .stage{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;min-height:420px}' +
      '.cg .side{display:grid;gap:10px}.cgbar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin-bottom:12px}' +
      '.cgcode{font-size:30px;font-weight:900;letter-spacing:4px;color:var(--yellow)}.cgtime{font-size:34px;font-weight:900;min-width:70px;text-align:center}.cgtime.low{color:#ff6b6b}' +
      '.cgteam{display:flex;align-items:center;gap:10px;border-radius:12px;padding:10px 12px;background:var(--card2);border-left:10px solid var(--c)}.cgteam b{font-size:20px}.cgteam .pts{margin-left:auto;font-size:26px;font-weight:900}' +
      '.cgteam .sub{font-size:13px;opacity:.8}.cgout button{min-width:36px;min-height:32px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-weight:800;cursor:pointer}.cgq{font-size:26px;font-weight:800;line-height:1.3;margin:10px 0}.cgbig{font-size:22px}.cgref{font-size:14px;opacity:.8;margin-top:6px}' +
      '.cgpic{position:relative;border-radius:14px;overflow:hidden;background:#111;max-height:56vh}.cgpic img{display:block;width:100%;max-height:56vh;object-fit:cover}.cgpic img.ov{position:absolute;inset:0;height:100%}' +
      '.cgsig{display:flex;justify-content:center;align-items:center;background:#1b1f2a;border-radius:18px;padding:16px;height:46vh}.cgsig img{max-height:100%;max-width:100%;object-fit:contain}' +
      '.cgch{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.cgch div{background:var(--card2);border:2px solid var(--line);border-radius:12px;padding:12px;font-size:20px}.cgch .ok{border-color:#3ecf7a;background:#3ecf7a26}.cgch .dim{opacity:.4}' +
      '.cgcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.cgcard{text-align:left;background:var(--card2);border:2px solid var(--line);border-radius:16px;padding:14px;color:inherit;font:inherit;cursor:pointer}.cgcard:hover,.cgcard.on{border-color:var(--purple)}.cgcard b{font-size:20px;display:block;margin-bottom:4px}' +
      '.cgstamp{display:inline-block;font-size:44px;font-weight:900;padding:6px 22px;border:6px solid;border-radius:14px;transform:rotate(-6deg);margin:8px 0}.cgstamp.ok{color:#3ecf7a}.cgstamp.warn{color:#ffb020}.cgstamp.no{color:#ff5b5b}' +
      '.cgtrack{display:grid;gap:8px;margin-top:12px}.cglane{position:relative;height:38px;background:#3a3d46;border-radius:10px;border-left:8px solid var(--c)}.cglane .car{position:absolute;top:2px;font-size:28px;transition:left 1.2s ease;transform:scaleX(-1)}.cglane .mi{position:absolute;right:8px;top:8px;font-weight:800;font-size:15px}' +
      '.cgcardflip{display:inline-block;background:#fff;color:#111;border-radius:14px;padding:12px 18px;font-size:20px;box-shadow:0 6px 18px #0006;animation:cgflip .7s ease}@keyframes cgflip{from{transform:rotateY(90deg)}to{transform:none}}' +
      '.cgspin{font-size:80px;text-align:center;padding:30px}.cgpot{font-size:13px}.cgboom{animation:cgshake .5s}@keyframes cgshake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}' +
      '.cgdots{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}.cgdots i{width:10px;height:10px;border-radius:50%;background:#fff3}.cgdots i.y{background:var(--c)}' +
      '.cgsvg svg{width:100%;max-height:56vh;display:block;margin:0 auto}' +
      /* student screens */
      '.cgp{max-width:560px;margin:0 auto}.cgban{border-radius:16px;padding:12px 16px;color:#111;font-weight:900;font-size:22px;display:flex;align-items:center;gap:10px;margin-bottom:12px}.cgban .grow{flex:1}' +
      '.cgpad{display:grid;gap:10px}.cgpad button{font:inherit;font-size:20px;font-weight:800;padding:14px;border-radius:14px;border:3px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer;text-align:left}.cgpad button.on{border-color:var(--purple);background:#a685f233}' +
      '.cgseg{display:flex;gap:6px;flex-wrap:wrap}.cgseg button{flex:1;text-align:center;font:inherit;font-size:17px;font-weight:800;padding:10px 6px;border-radius:14px;border:3px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer}.cgseg button.on{border-color:var(--purple);background:#a685f233}.cgrow{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px}.cgrow h4{margin:0 0 6px}' +
      '.cgsent{text-align:center;font-weight:800;color:#3ecf7a;min-height:24px}.cgres{text-align:center;font-size:24px;font-weight:900;margin:8px 0}' +
      /* class results (2026-12-10) */
      '.cgst{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:10px 0}.cgst div{background:var(--card2);border-radius:14px;padding:12px;text-align:center}.cgst b{display:block;font-size:34px;font-weight:900}.cgst span{font-size:14px;opacity:.85}' +
      '.cgbars{display:flex;align-items:flex-end;gap:6px;height:150px;margin:8px 0 4px;padding:0 4px;border-bottom:2px solid var(--line)}.cgbars div{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:13px}.cgbars i{display:block;width:100%;border-radius:6px 6px 0 0;background:#4ab0f5;min-height:3px}.cgbars i.lo{background:#ff8a5b}' +
      '.cgbl{display:flex;gap:6px;padding:0 4px;font-size:12px;opacity:.8}.cgbl span{flex:1;text-align:center}.cghard{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:var(--card2);border:2px solid var(--line);border-radius:14px;padding:12px 14px;margin:8px 0;cursor:pointer}.cghard:hover{border-color:var(--yellow)}' +
      '.cgov{position:fixed;inset:0;background:var(--bg,#111);z-index:50;overflow:auto;padding:20px}.cgov .in{max-width:1100px;margin:0 auto}' +
      '@media (max-width:900px){.cg{grid-template-columns:1fr}}';
    document.head.appendChild(st);
  }
  function teamChip(t) { return '<span style="color:' + TEAMS[t][1] + ';font-weight:900">' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</span>'; }

  // =====================================================================================================
  // THE FIVE GAMES. Each one: title, icon, blurb, how, rounds, secs, deck(n), ask(item) -> what students see,
  // right(item, v) -> 0..1 for one student, score(item, G, st) -> team points + note, reveal(item) -> text,
  // board(item, el, G) and showBoard(item, el, G) for the projector, pad(q, el, send, mine) for a student.
  // =====================================================================================================
  var GAMES = {};

  // ---------- 🚦 Rush Hour: put the cars in order; teams pick "play it safe" or "double or nothing" ----------
  function whoNotes(sc) {
    var out = [], arr = (sc.cars || []).map(function (c) { return c.arrived; }).filter(function (v, k, a) { return v && a.indexOf(v) === k; });
    (sc.cars || []).forEach(function (c) { var n = []; if (arr.length > 1 && c.arrived) n.push('got there ' + ['', '1st', '2nd', '3rd', '4th'][c.arrived]); if (c.note) n.push(c.note);
      if (n.length) out.push('Car ' + c.id + ' ' + n.join(', ')); });
    return out;
  }
  function whoScene(id) { var sc = (D().scenarios || []).filter(function (s) { return s.id === id; })[0]; return sc; }
  function playOrder(holder, sc, cb) {                             // animate the right order (same paths as Who goes first?)
    var K = window.WHO_KIT; if (!K) return; var svg = holder.querySelector('svg'), P = K.paths(sc), order = sc.order || [], g = 0, k = 0;
    function el(id) { return svg.querySelector('[data-who="' + id + '"]'); }
    function put(id, kk) { var p = P[id], e = el(id); if (!p || !e) return; kk = Math.max(0, Math.min(p.length - 1, kk));
      var a = p[Math.min(p.length - 1, kk + 1)], b = p[Math.max(0, kk - 1)], hd = Math.atan2(a[0] - b[0], b[1] - a[1]) * 180 / Math.PI;
      e.setAttribute('transform', 'translate(' + p[kk][0] + ',' + p[kk][1] + ')' + (id === 'P' ? '' : ' rotate(' + hd + ')')); }
    [].forEach.call(svg.querySelectorAll('.warr'), function (n) { n.style.display = 'none'; });
    Object.keys(P).forEach(function (id) { put(id, 0); });
    (function frame() {
      if (!svg.isConnected || g >= order.length) { if (cb) cb(); return; }
      var id = order[g], p = P[id]; k += 3; put(id, k);
      if (!p || k >= p.length - 1 || !(p[Math.min(k, p.length - 1)][0] > -30 && p[Math.min(k, p.length - 1)][0] < 330 && p[Math.min(k, p.length - 1)][1] > -30 && p[Math.min(k, p.length - 1)][1] < 330)) { g++; k = 0; }
      requestAnimationFrame(frame);
    })();
  }
  GAMES.rush = { title: 'Rush Hour', icon: '🚦', rounds: 8, secs: 45,
    blurb: 'Who goes first? Put the cars in order. Then watch them drive.',
    how: ['The board shows an intersection. Everyone puts the cars (and people) in the order they should go.', 'Each team votes: 🛡️ Play it safe (points for every right answer) or 🎲 Double or nothing (double points if at least half the team is right, zero if not).', 'Then the cars drive through in the right order.'],
    deck: function (n) { return shuffle((D().scenarios || []).map(function (s) { return s.id; })).slice(0, n); },
    ask: function (id) { return { id: id }; },
    right: function (id, v) { var sc = whoScene(id); return v && sc && String(v.o) === (sc.order || []).join('') ? 1 : 0; },
    score: function (id, G, st) { var pts = [], note = [];
      st.forEach(function (s, t) { var dbl = s.n && s.votes > s.n / 2; var p = !s.n ? 0 : dbl ? (s.mult >= 0.5 ? Math.round(200 * s.mult) : 0) : Math.round(100 * s.mult);
        pts.push(p); if (s.n) note.push(teamChip(t) + (dbl ? ' 🎲 ' + (p ? 'doubled!' : 'went for double and missed') : ' 🛡️ safe')); });
      return { pts: pts, note: note.join(' · ') }; },
    reveal: function (id) { var sc = whoScene(id); return { ans: 'The right order: ' + (sc.order || []).map(function (x) { return x === 'P' ? 'the person walking' : 'Car ' + x; }).join(', then '), rule: sc.why, page: sc.page }; },
    board: function (id, el) { var sc = whoScene(id), K = window.WHO_KIT; var notes = whoNotes(sc);
      el.innerHTML = '<div class="cg2" style="display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:center"><div class="cgsvg">' + (K ? K.scene(sc) : '') + '</div><div><div class="cgq">' + esc(sc.q) + '</div>' +
        (notes.length ? '<ul class="cgbig">' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') + '<p class="cgbig">📱 Put them in order on your screen. 🛡️ or 🎲?</p></div></div>'; },
    showBoard: function (id, el) { var sc = whoScene(id); var h = el.querySelector('.cgsvg'); if (h) setTimeout(function () { playOrder(h, sc); }, 400); },
    pad: function (q, el, send, mine) {
      var sc = whoScene(q.id), K = window.WHO_KIT; if (!sc) { el.innerHTML = '<p>Loading…</p>'; return; }
      var items = (sc.cars || []).map(function (c) { return c.id; }).concat((sc.pedestrians || []).length ? ['P'] : []), picked = mine && mine.o ? String(mine.o).split('') : [], dbl = mine ? !!mine.d : false;
      function draw() {
        el.innerHTML = '<div class="cgsvg" style="max-width:300px;margin:0 auto">' + (K ? K.scene(sc) : '') + '</div><p><b>' + esc(sc.q) + '</b></p>' + whoNotes(sc).map(function (n) { return '<div class="small">• ' + esc(n) + '</div>'; }).join('') +
          '<p class="small">Tap them in the order they go:</p><div class="cgpad">' + items.map(function (id) { var k = picked.indexOf(id);
            return '<button data-id="' + id + '"' + (k >= 0 ? ' class="on"' : '') + '>' + (k >= 0 ? ['1st', '2nd', '3rd', '4th', '5th'][k] + ' · ' : '') + (id === 'P' ? '🚶 The person walking' : '🚗 Car ' + id) + '</button>'; }).join('') +
          '</div><div class="cgseg" style="margin-top:10px"><button data-r="0"' + (!dbl ? ' class="on"' : '') + '>🛡️ Play it safe</button><button data-r="1"' + (dbl ? ' class="on"' : '') + '>🎲 Double or nothing</button></div>' +
          '<div class="row" style="margin-top:10px"><button class="btn" id="cgclr">↺ Start over</button><span class="grow"></span><button class="btn main" id="cgsend"' + (picked.length < items.length ? ' disabled' : '') + '>Send ✔</button></div>';
        [].forEach.call(el.querySelectorAll('[data-id]'), function (b) { b.onclick = function () { var id = b.getAttribute('data-id'); if (picked.indexOf(id) >= 0) return; picked.push(id);
          var left = items.filter(function (x) { return picked.indexOf(x) < 0; }); if (left.length === 1) picked.push(left[0]); draw(); if (picked.length === items.length) send({ o: picked.join(''), d: dbl ? 1 : 0 }); }; });
        [].forEach.call(el.querySelectorAll('[data-r]'), function (b) { b.onclick = function () { dbl = b.getAttribute('data-r') === '1'; draw(); if (picked.length === items.length) send({ o: picked.join(''), d: dbl ? 1 : 0 }); }; });
        el.querySelector('#cgclr').onclick = function () { picked = []; draw(); };
        el.querySelector('#cgsend').onclick = function () { send({ o: picked.join(''), d: dbl ? 1 : 0 }); };
      }
      draw();
    } };

  // ---------- 🛣️ Road Trip Rescue (was Pit Stop): driving emergencies on a road trip; road cards add luck.
  //   Colleen 2026-12-09: no car care / equipment in this course, surface level only: what the DRIVER notices and does, never how the car works ----------
  var PIT = [   // [picture or emoji, question, right answer, wrong answers, lesson]
    ['💥', 'THUMP-THUMP-THUMP! A tire blows out at 50 mph. What do you do?', 'Ease off the gas, hold the wheel firmly, and pull off the road', ['Brake hard right away', 'Speed up to get off the road faster', 'Turn the wheel hard toward the shoulder'], ['safe-driving', 7]],
    [DASH + 'pedal-brake-pressed.png', 'You press the brake pedal and nothing happens. Your brakes have failed!', 'Pump the brake pedal. If that fails, use the parking brake and shift to a lower gear', ['Turn the car off right away', 'Shift into Park', 'Keep driving and honk'], ['safe-driving', 7]],
    [DASH + 'pedal-accelerator-pressed.png', 'Your gas pedal is stuck down!', 'Try to free it with your toe. If it stays stuck, shift to neutral and brake gently', ['Turn the key off while moving', 'Shift into Park', 'Brake as hard as you can and keep the car in Drive'], ['safe-driving', 7]],
    [DASH + 'steering-wheel-center.png', 'Your steering stops working.', 'Ease off the gas, turn on your flashers, and brake very gently', ['Brake as hard as you can', 'Speed up to get home quickly', 'Shift into Park'], ['safe-driving', 7]],
    [DASH + 'headlight-control-off.png', 'At night, your headlights suddenly go out.', 'Try your flashers or parking lights and pull off the road', ['Keep driving with the high beams off', 'Follow the car ahead closely to use its lights', 'Speed up to get home before it gets darker'], ['safe-driving', 7]],
    ['🔥', 'Smoke is coming from under the hood.', 'Pull off, turn off the engine, get away from the car, and call 911', ['Open the hood and put out the fire yourself', 'Keep driving to the nearest gas station', 'Stay in the car with the windows up'], ['safe-driving', 8]],
    ['⚡', 'A power line falls on your car. There is no fire.', 'Stay inside the car until help comes', ['Get out right away and run', 'Touch the car and the ground to check for power', 'Drive away fast with the line on the car'], ['safe-driving', 8]],
    [DASH + 'hazard-button-on.png', 'Your car breaks down on a busy highway.', 'Pull far onto the right shoulder, turn on hazard lights, call 911, and stay in the car with your belt on', ['Stop in your lane and walk for help', 'Get out and stand behind the car', 'Back up on the shoulder to the last exit'], ['safe-driving', 9]],
    [V + 'winter-snow.jpg', 'You are stranded in a snowstorm.', 'Stay in your car; run the engine only for short times, crack a window, and keep the tailpipe clear of snow', ['Walk to find help', 'Keep the engine running with the windows shut', 'Sleep with the engine on all night'], ['safe-driving', 3]],
    ['🧊', 'Your car starts to skid on an icy road.', 'Ease off the gas or brake and steer the way the skid is going until the tires grip', ['Slam on the brakes', 'Steer hard the other way', 'Speed up to get out of the skid'], ['safe-driving', 6]],
    [V + 'rural-two-lane.jpg', 'Your right wheels drift off the pavement onto the shoulder.', 'Hold the wheel firmly, ease off the gas, brake gently, check behind you, and steer gently back', ['Jerk the wheel to get back on fast', 'Brake hard on the shoulder', 'Speed up and swerve back'], ['safe-driving', 6]],
    ['🚘', 'A car is coming straight at you in YOUR lane.', 'Slow down, pull to the right, and honk', ['Swerve into the left lane', 'Speed up and flash your lights', 'Stop in the middle of your lane'], ['safe-driving', 6]],
    ['🌊', 'Your car goes into the water.', 'Escape through a window', ['Wait for the car to fill with water first', 'Open the door and swim out the door', 'Call a friend and wait inside'], ['safe-driving', 8]],
    ['😠', 'An angry driver tailgates you, honks, and yells.', 'Don’t fight back or make eye contact, and keep your doors locked', ['Brake hard to teach them a lesson', 'Pull over and talk it out', 'Yell back and follow them'], ['safe-driving', 8]],
    // Colleen 2026-12-09: these two stay (surface-level: what the driver notices and does, never how the car works)
    [CARE + 'cracked-windshield.png', 'Before your trip, you see a big crack blocking your view through the windshield. Is the car OK to drive?', 'No: the windshield must be clear of cracks that block your view', ['Yes, if you drive slowly', 'Yes, cracks are always OK', 'Only at night'], ['equipment', 3]],
    [CARE + 'damaged-headlight.png', 'At a rest stop, you notice one of your headlights is broken.', 'Get it fixed before you drive at night: cars need two working headlights', ['It’s fine: one headlight is enough', 'Only fix it before winter', 'Just use your high beams'], ['equipment', 1]]];
  var ROAD_CARDS = [
    ['🌤️', 'Open road', 'Every team drives 20 extra miles.', function (G, pts) { return pts.map(function (p) { return p + 20; }); }],
    ['🚀', 'Lucky break', 'This round’s miles count double.', function (G, pts) { return pts.map(function (p) { return p * 2; }); }],
    ['🚧', 'Detour', 'The team in the lead loses 20 miles.', function (G, pts) { var m = Math.max.apply(null, G.score.map(function (s, t) { return s + pts[t]; })); return pts.map(function (p, t) { return G.score[t] + p === m && m > 0 ? p - 20 : p; }); }],
    ['🏁', 'Shortcut', 'The team in last place gains 30 miles.', function (G, pts) { var m = Math.min.apply(null, G.score.map(function (s, t) { return s + pts[t]; })); return pts.map(function (p, t) { return G.score[t] + p === m ? p + 30 : p; }); }],
    ['🦌', 'Deer crossing', 'Teams where everyone got it right gain 25 extra miles.', function (G, pts, st) { return pts.map(function (p, t) { return st[t].n && st[t].mult === 1 ? p + 25 : p; }); }],
    ['🛞', 'Flat tire', 'One team, picked at random, loses 15 miles.', function (G, pts) { var t = Math.floor(Math.random() * pts.length); G.flat = t; return pts.map(function (p, k) { return k === t ? p - 15 : p; }); }],
    ['⛽', 'Gas stop', 'Nothing happens. Keep driving!', function (G, pts) { return pts; }]];
  function picHtml(p, big) { return /\.(png|jpg)$/.test(p) ? '<img src="' + p + '" alt="" style="max-height:' + (big ? '40vh' : '160px') + ';max-width:100%;object-fit:contain;display:block;margin:0 auto;border-radius:12px">' : '<div style="font-size:' + (big ? 120 : 64) + 'px;text-align:center">' + p + '</div>'; }
  function pitTrack(G) { var top = Math.max(800, Math.max.apply(null, G.score) + 100);
    return '<div class="cgtrack">' + G.score.map(function (s, t) { return '<div class="cglane" style="--c:' + TEAMS[t][1] + '"><span class="car" style="left:calc(' + (Math.max(0, s) / top * 88) + '%)">🚙</span><span class="mi">' + teamChip(t) + ' ' + s + ' mi</span></div>'; }).join('') + '</div>'; }
  GAMES.pit = { title: 'Road Trip Rescue', icon: '🛣️', rounds: 8, secs: 30, unit: 'mi',
    blurb: 'Emergencies on a road trip. Stay calm, make the safe choice, and keep your team rolling.',
    how: ['Each team has a car on a road trip. Something goes wrong: a blowout, a skid on ice, a car coming at you in your lane.', 'Everyone picks what to do. Your team drives 1 mile for every 1% of the team that gets it right (up to 100 miles).', 'Then a road card is drawn: a shortcut, a detour, a flat tire… Most miles at the end wins.'],
    deck: function (n) { return shuffle(PIT.map(function (x, k) { return k; })).slice(0, n).map(function (k) { return { k: k, o: shuffle([0, 1, 2, 3]) }; }); },
    ask: function (it) { var x = PIT[it.k]; return { pic: x[0], text: x[1], ch: it.o.map(function (j) { return j === 0 ? x[2] : x[3][j - 1]; }) }; },
    right: function (it, v) { return it.o[+v] === 0 ? 1 : 0; },
    score: function (it, G, st) { var base = st.map(function (s) { return s.n ? Math.round(100 * s.mult) : 0; }), c = pick(ROAD_CARDS); G.flat = -1;
      var pts = c[3](G, base, st).map(function (p, t) { return Math.max(-G.score[t], p); });
      return { pts: pts, card: [c[0], c[1], c[2] + (c[1] === 'Flat tire' && G.flat >= 0 ? ' (' + TEAMS[G.flat][0] + ')' : '')] }; },
    reveal: function (it) { var x = PIT[it.k]; return { ans: x[2], rule: '', lesson: x[4] }; },
    board: function (it, el, G) { var q = GAMES.pit.ask(it);
      el.innerHTML = picHtml(q.pic, true) + '<div class="cgq">' + esc(q.text) + '</div><div class="cgch">' + q.ch.map(function (c, k) { return '<div data-k="' + k + '"><b>' + 'ABCD'[k] + '.</b> ' + esc(c) + '</div>'; }).join('') + '</div>' + pitTrack(G); },
    showBoard: function (it, el, G) { [].forEach.call(el.querySelectorAll('.cgch div'), function (d) { d.className = it.o[+d.getAttribute('data-k')] === 0 ? 'ok' : 'dim'; });
      var tr = el.querySelector('.cgtrack'); if (tr) tr.outerHTML = (G.res.card ? '<div style="margin-top:12px">🃏 Road card: <span class="cgcardflip">' + G.res.card[0] + ' <b>' + esc(G.res.card[1]) + '</b>: ' + esc(G.res.card[2]) + '</span></div>' : '') + pitTrack(G); },
    pad: function (q, el, send, mine) {
      el.innerHTML = picHtml(q.pic) + '<p><b>' + esc(q.text) + '</b></p><div class="cgpad">' + q.ch.map(function (c, k) { return '<button data-k="' + k + '"' + (String(mine) === String(k) ? ' class="on"' : '') + '><b>' + 'ABCD'[k] + '.</b> ' + esc(c) + '</button>'; }).join('') + '</div>';
      [].forEach.call(el.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { [].forEach.call(el.querySelectorAll('[data-k]'), function (x) { x.classList.toggle('on', x === b); }); send(+b.getAttribute('data-k')); }; });
    } };

  // ---------- 🌧️ Weather Window: set your car's controls; then the forecast changes ----------
  var WX = {      // picture, overlay, what happened, checks: [control, accepted values, label, rule, lesson]
    'rain-light': ['residential-neighborhood.jpg', 'overlays-rain-light.png', 'A light rain starts.', [
      ['w', ['on'], 'Wipers on', 'You need your wipers to see in the rain.', ['safe-driving', 2]], ['l', ['low', 'high'], 'Headlights on', 'Illinois law: wipers on = headlights on.', ['equipment', 1]],
      ['s', ['below'], 'Below the speed limit', 'Roads get slippery as soon as light rain starts. Slow down to avoid hydroplaning.', ['safe-driving', 2]], ['d', ['more'], 'More than 3 seconds of space', 'In rain, snow, or fog, leave even more space.', ['safe-driving', 0]]]],
    'rain-heavy': ['heavy-rain.jpg', 'overlays-rain-heavy.png', 'It’s pouring rain.', [
      ['w', ['on'], 'Wipers on', 'You need your wipers to see in the rain.', ['safe-driving', 2]], ['l', ['low', 'high'], 'Headlights on', 'Illinois law: wipers on = headlights on.', ['equipment', 1]],
      ['s', ['below'], 'Below the speed limit', 'Slow down to avoid hydroplaning (tires riding on top of water).', ['safe-driving', 2]], ['d', ['more'], 'More than 3 seconds of space', 'In rain, snow, or fog, leave even more space.', ['safe-driving', 0]]]],
    'fog': ['dense-fog.jpg', 'overlays-fog-light.png', 'You drive into thick fog.', [
      ['l', ['low'], 'LOW beams (not high beams)', 'In fog, use low beams or fog lights, not high beams.', ['safe-driving', 2]],
      ['s', ['below'], 'Below the speed limit', 'In fog, slow down.', ['safe-driving', 2]], ['d', ['more'], 'More than 3 seconds of space', 'In fog, leave more space.', ['safe-driving', 2]]]],
    'snow': ['winter-snow.jpg', 'overlays-snow-light.png', 'Snow is falling and sticking to the road.', [
      ['w', ['on'], 'Wipers on', 'Wipers must clear snow and ice.', ['equipment', 3]], ['l', ['low', 'high'], 'Headlights on', 'Turn on headlights when snow means you need your wipers.', ['equipment', 1]],
      ['s', ['below'], 'Below the speed limit', 'In winter, drive slower and leave more space.', ['safe-driving', 3]], ['d', ['more'], 'More than 3 seconds of space', 'In winter, drive slower and leave more space.', ['safe-driving', 3]]]],
    'dusk': ['night-driving.jpg', '', 'The sun has set. It’s getting dark. The road is dry.', [
      ['l', ['low', 'high'], 'Headlights on', 'Use headlights from sunset to sunrise.', ['safe-driving', 5]], ['w', ['off'], 'Wipers off', 'It’s not raining. (Wipers are for rain, snow and fog.)', ['equipment', 3]]]],
    'oncoming': ['pov/oncoming-headlight-glare.jpg', '', 'Night on a dark road. A car is coming toward you.', [
      ['l', ['low'], 'LOW beams', 'Dim your high beams 500 feet before you meet an oncoming car.', ['safe-driving', 5]], ['w', ['off'], 'Wipers off', 'It’s not raining.', ['equipment', 3]]]]
  };
  var WX_NEXT = { 'rain-light': ['rain-heavy', 'fog', 'dusk'], 'rain-heavy': ['fog', 'rain-light', 'snow'], 'fog': ['rain-light', 'rain-heavy', 'oncoming'], 'snow': ['rain-light', 'fog'], 'dusk': ['oncoming', 'rain-light', 'snow'], 'oncoming': ['fog', 'snow', 'rain-light'] };
  var WXI = { 'rain-light': '🌦️', 'rain-heavy': '🌧️', fog: '🌫️', snow: '🌨️', dusk: '🌆', oncoming: '🌙' };
  var CTL = [['l', '💡 Headlights', [['off', 'Off'], ['low', 'Low beams'], ['high', 'High beams']]], ['w', '🌧️ Wipers', [['off', 'Off'], ['on', 'On']]],
    ['s', '🚗 Speed', [['limit', 'At the limit'], ['below', 'Below the limit']]], ['d', '↔️ Space ahead', [['3', '3 seconds'], ['more', 'More than 3']]]];
  var CTL_PIC = { l: { off: 'headlight-control-off', low: 'headlight-control-low', high: 'headlight-control-high' }, w: { off: 'wiper-control-off', on: 'wiper-control-low' } };
  function wxPic(w) { var x = WX[w]; return '<div class="cgpic"><img src="' + V + x[0] + '" alt="">' + (x[1] ? '<img class="ov" src="' + V + x[1] + '" alt="">' : '') + '</div>'; }
  GAMES.weather = { title: 'Weather Window', icon: '🌧️', rounds: 4, secs: 40,
    blurb: 'Rain, fog, snow, night. Set your car up the safe and legal way.',
    how: ['The board shows the view out the windshield. Everyone sets their own car: headlights, wipers, speed, and space.', 'Your team scores by how many settings its members got right.', 'Then the forecast changes. Fix your settings fast!'],
    deck: function (n) { var a = []; for (var i = 0; i < n; i++) { var w = pick(Object.keys(WX).filter(function (k) { return k !== 'oncoming'; })); a.push({ w: w, st: 'A' }, { w: null, st: 'B', from: w }); } return a; },
    between: function (it, el, go) {      // stage B: spin the forecast
      if (it.st !== 'B' || it.w) return go(); var opts = WX_NEXT[it.from], fin = pick(opts), n = 0;
      el.innerHTML = '<div class="cgq" style="text-align:center">🌦️ The forecast is changing…</div><div class="cgspin" id="cgsp"></div>';
      var sp = el.querySelector('#cgsp'), all = Object.keys(WXI), t = setInterval(function () { sp.textContent = WXI[all[n++ % all.length]]; if (n > 14) { clearInterval(t); it.w = fin; sp.textContent = WXI[fin]; setTimeout(go, 900); } }, 120);
    },
    ask: function (it) { return { w: it.w, st: it.st, text: WX[it.w][2] }; },
    right: function (it, v) { if (!v) return 0; var c = WX[it.w][3], ok = 0; c.forEach(function (x) { if (x[1].indexOf(v[x[0]]) >= 0) ok++; }); return ok / c.length; },
    score: function (it, G, st) { return { pts: st.map(function (s) { return s.n ? Math.round(100 * s.mult) : 0; }) }; },
    reveal: function (it) { return { ans: WX[it.w][3].map(function (x) { return x[2]; }).join(' · '), rule: '' }; },
    board: function (it, el) { var x = WX[it.w];
      el.innerHTML = wxPic(it.w) + '<div class="cgq">' + (it.st === 'B' ? '⚠️ The weather changed! ' : '') + esc(x[2]) + '</div><p class="cgbig">📱 Set your car: 💡 headlights · 🌧️ wipers · 🚗 speed · ↔️ space ahead.</p>'; },
    showBoard: function (it, el, G) { var x = WX[it.w], A = G.ansList || [];
      var most = function (k) { var c = {}, b = null, bn = 0; A.forEach(function (v) { if (v && v[k]) c[v[k]] = (c[v[k]] || 0) + 1; }); Object.keys(c).forEach(function (val) { if (c[val] > bn) { bn = c[val]; b = val; } }); return b; };
      el.innerHTML = wxPic(it.w) + '<div class="cgq">' + esc(x[2]) + '</div><div style="display:grid;gap:8px">' + x[3].map(function (c) { var m = most(c[0]), pic = CTL_PIC[c[0]] && CTL_PIC[c[0]][c[1][0]];
        return '<div class="cgteam" style="--c:#3ecf7a">' + (pic ? '<img src="' + DASH + pic + '.png" alt="" style="height:54px">' : '') + '<div><b>✅ ' + esc(c[2]) + '</b><div class="sub">' + esc(c[3]) + '</div>' + ref(c[4]) + '</div>' +
          (m ? '<div class="pts" style="font-size:15px">' + (c[1].indexOf(m) >= 0 ? '👍 Most of the class' : '👀 Most of the class picked: ' + esc(CTL.filter(function (q) { return q[0] === c[0]; })[0][2].filter(function (o) { return o[0] === m; })[0][1])) + '</div>' : '') + '</div>'; }).join('') + '</div>'; },
    pad: function (q, el, send, mine) {
      var cur = {}; CTL.forEach(function (c) { cur[c[0]] = (mine && mine[c[0]]) || (GAMES.weather.last && GAMES.weather.last[c[0]]) || c[2][0][0]; });
      function draw() {
        el.innerHTML = '<p><b>' + (q.st === 'B' ? '⚠️ The weather changed! ' : '') + esc(q.text) + '</b></p><div class="cgpad">' + CTL.map(function (c) { return '<div class="cgrow"><h4>' + c[1] + '</h4><div class="cgseg">' + c[2].map(function (o) { return '<button data-c="' + c[0] + '" data-v="' + o[0] + '"' + (cur[c[0]] === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>'; }).join('') +
          '</div><div class="row" style="margin-top:10px"><span class="grow"></span><button class="btn main" id="cgsend">Send my settings ✔</button></div>';
        [].forEach.call(el.querySelectorAll('[data-c]'), function (b) { b.onclick = function () { cur[b.getAttribute('data-c')] = b.getAttribute('data-v'); draw(); }; });
        el.querySelector('#cgsend').onclick = function () { GAMES.weather.last = cur; send(cur); };
      }
      draw();
    } };

  // ---------- 🚸 Light Watch: signals change; build a pot, bank it or ride it ----------
  var SIG = [    // frames (flash between them), the call, what it is, rule, lesson (or handbook page)
    [['traffic-light-red'], 'stop', 'Steady red light', 'Red: stop at the stop line and wait for green and a clear intersection.', ['signals-markings', 1]],
    [['traffic-light-green'], 'go', 'Green light', 'Green: you may go, after letting people walking and vehicles already in the intersection go first.', ['signals-markings', 1]],
    [['traffic-light-red', 'traffic-light-off'], 'stop', 'Flashing red light', 'Flashing red: treat it like a stop sign. Stop, then go when it is safe.', ['signals-markings', 3]],
    [['traffic-light-yellow', 'traffic-light-off'], 'slow', 'Flashing yellow light', 'Flashing yellow: go ahead with caution (be extra careful).', ['signals-markings', 3]],
    [['traffic-light-off'], 'stop', 'The traffic light is dark (not working)', 'A traffic light that is not working: treat the intersection like an all-way stop.', ['signals-markings', 0]],
    [['turn-arrow-left-flashing-yellow-on', 'turn-arrow-left-off'], 'yield', 'Flashing yellow arrow · you want to turn left', 'Flashing yellow arrow: you may turn after letting people walking and other vehicles go first.', ['signals-markings', 4]],
    [['turn-arrow-left-red'], 'stop', 'Steady red arrow · you want to turn left', 'Steady red arrow: do not make that move until a green arrow appears.', ['signals-markings', 4]],
    [['turn-arrow-left-green'], 'go', 'Green arrow · you want to turn left', 'Green arrow: you may go the way it points.', ['signals-markings', 4]],
    [['railroad-lights-left-on', 'railroad-lights-right-on'], 'stop', 'Railroad crossing lights flashing', 'When the railroad lights flash, stop 15 to 50 feet from the crossing until the train passes and the lights stop.', ['special-stops', 6]],
    [['railroad-gate-down'], 'stop', 'Railroad gate down', 'Stop. Never go around lowered gates.', ['signals-markings', 9]],
    [['lane-control-red-x'], 'lane', 'Red X over your lane', 'Red X: never drive in this lane.', ['signals-markings', 6]],
    [['lane-control-yellow-x'], 'lane', 'Yellow X over your lane', 'Yellow X: this lane is about to close. Move out safely before the red X.', ['signals-markings', 6]],
    [['lane-control-green-arrow'], 'go', 'Green arrow over your lane', 'Green arrow over a lane: you may use this lane.', ['signals-markings', 6]],
    [['pedestrian-walk'], 'yield', 'You’re turning right. The WALK signal is on for people crossing your path', 'Yield to a pedestrian who has a green light or a walk signal.', ['right-of-way', 6]],
    [['arrow-board-right', 'arrow-board-off'], 'lane', 'Flashing arrow board ahead of a work zone', 'Arrow boards warn of a lane closure ahead and show the direction to merge or move.', null, '73'],
    [['message-board-work-zone'], 'slow', 'Work zone ahead', 'In a work zone: slow down, stop using your phone, and yield to workers.', ['special-stops', 0]]];
  var CALLS = [['go', '🟢 Go'], ['stop', '🛑 Stop'], ['yield', '🔺 Yield'], ['slow', '🐢 Slow down'], ['lane', '↔️ Change lanes']];
  function callName(c) { return CALLS.filter(function (x) { return x[0] === c; })[0][1]; }
  var FLASH = null;
  function sigBoard(it, el, extra) { var x = SIG[it]; if (FLASH) clearInterval(FLASH);
    el.innerHTML = '<div class="cgsig"><img id="cgsimg" src="' + SG + x[0][0] + '.png" alt=""></div><div class="cgq" style="text-align:center">' + esc(x[2]) + '</div>' + (extra || '');
    if (x[0].length > 1) { var f = 0, img = el.querySelector('#cgsimg'); FLASH = setInterval(function () { if (!img.isConnected) { clearInterval(FLASH); return; } f = (f + 1) % x[0].length; img.src = SG + x[0][f] + '.png'; }, 550); } }
  function potLine(G) { return '<div class="cgtrack">' + G.score.map(function (s, t) { var p = (G.pot || [])[t] || 0; return '<div class="cgteam" style="--c:' + TEAMS[t][1] + '">' + teamChip(t) + '<span class="cgpot">🔥 riding: <b>' + p + '</b></span><span class="pts">🏦 ' + s + '</span></div>'; }).join('') + '</div>'; }
  GAMES.lights = { title: 'Light Watch', icon: '🚸', rounds: 12, secs: 12, auto: 6,
    blurb: 'Signals change fast. Make the right call, and decide when to bank your points.',
    how: ['A signal lights up on the board. Everyone taps the right call: Go, Stop, Yield, Slow down, or Change lanes.', 'If at least half your team answers and at least half of the team is right, your team’s “riding” points grow. If enough answer but most are wrong, 💥 your riding points are lost! If fewer than half answer, riding points freeze (no gain, no loss).', 'Tap 🏦 Bank to vote to save your riding points. If most of your team votes Bank, they are safe. The game moves on by itself.'],
    deck: function (n) { return shuffle(SIG.map(function (x, k) { return k; })).slice(0, n); },
    init: function (G) { G.pot = G.score.map(function () { return 0; }); },
    ask: function (it) { return { sig: SIG[it][0], text: SIG[it][2] }; },
    right: function (it, v) { return v && v.c === SIG[it][1] ? 1 : 0; },
    score: function (it, G, st, last) { var pts = [], note = [], tl = [];
      if (!G.pot) G.pot = G.score.map(function () { return 0; });
      st.forEach(function (s, t) {
        if (!s.n) { if (last && G.pot[t]) { pts.push(G.pot[t]); tl.push('🏦 Banked ' + G.pot[t] + '!'); note.push(teamChip(t) + ' 🏦 banked ' + G.pot[t]); G.pot[t] = 0; } else { pts.push(0); tl.push('🔥 Still riding: ' + G.pot[t]); } return; }
        var line = '';
        if (!s.enough) line = '⏸️ Fewer than half your team answered, so your riding points stay at ' + G.pot[t] + ' (no gain, no loss).';      // frozen, not lost (2026-12-10)
        else if (s.mult >= 0.5) { G.pot[t] += Math.round(100 * s.mult); line = '✅ Most of your team was right. 🔥 Riding: ' + G.pot[t]; }
        else { line = G.pot[t] ? '💥 Most of your team missed it. You lost ' + G.pot[t] + ' riding points.' : '💥 Most of your team missed it.'; if (G.pot[t]) note.push(teamChip(t) + ' 💥 lost ' + G.pot[t]); G.pot[t] = 0; }
        var bank = s.bank > s.n / 2 || last; if (bank && G.pot[t]) { pts.push(G.pot[t]); note.push(teamChip(t) + ' 🏦 banked ' + G.pot[t]); line += ' 🏦 Banked ' + G.pot[t] + '!'; G.pot[t] = 0; } else pts.push(0);
        tl.push(line);
      });
      return { pts: pts, note: note.join(' · '), tl: tl }; },
    reveal: function (it) { var x = SIG[it]; return { ans: callName(x[1]), rule: x[3], lesson: x[4], page: x[5] }; },
    board: function (it, el, G) { sigBoard(it, el, '<p class="cgbig" style="text-align:center">📱 Make the call! 🏦 Bank or 🔥 keep riding?</p>' + potLine(G)); },
    showBoard: function (it, el, G) { var x = SIG[it]; sigBoard(it, el, '<div class="cgres" style="font-size:40px">' + callName(x[1]) + '</div>' + potLine(G)); },
    pad: function (q, el, send, mine) {
      var c = mine && mine.c, b = mine ? !!mine.b : false;
      function draw() {
        el.innerHTML = '<p><b>' + esc(q.text) + '</b></p><div class="cgpad">' + CALLS.map(function (x) { return '<button data-c="' + x[0] + '"' + (c === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') +
          '</div><div class="cgseg" style="margin-top:12px"><button data-b="0"' + (!b ? ' class="on"' : '') + '>🔥 Keep riding</button><button data-b="1"' + (b ? ' class="on"' : '') + '>🏦 Bank it</button></div>';
        [].forEach.call(el.querySelectorAll('[data-c]'), function (x) { x.onclick = function () { c = x.getAttribute('data-c'); draw(); send({ c: c, b: b ? 1 : 0 }); }; });
        [].forEach.call(el.querySelectorAll('[data-b]'), function (x) { x.onclick = function () { b = x.getAttribute('data-b') === '1'; draw(); if (c) send({ c: c, b: b ? 1 : 0 }); }; });
      }
      draw();
    } };

  // ---------- 🎫 Ticket or No Ticket? A driver does something; teams bet ----------
  var TPIC = { '🔒': 'residential-neighborhood.jpg', '👥': 'city-day.jpg', '📱': 'pov/phone-in-cupholder.jpg', '🏠': 'pov/driveway-vehicle-backing-out.jpg', '🏫': 'school-zone.jpg', '🚌': 'pov/school-bus-ahead.jpg', '🚆': 'railroad-crossing.jpg', '🛑': 'downtown-intersection.jpg', '↩️': 'downtown-intersection.jpg', '➡️': 'city-day.jpg',
    '🚑': 'pov/emergency-vehicle-in-rearview-mirror.jpg', '⏱️': 'expressway.jpg', '🌧️': 'heavy-rain.jpg', '🚦': 'downtown-intersection.jpg', '🚶': 'downtown-intersection.jpg', '🚲': 'pov/bicyclist-view.jpg', '🚧': 'construction-zone.jpg', '🌙': 'pov/oncoming-headlight-glare.jpg', '🕙': 'night-driving.jpg', '🅿️': 'residential-neighborhood.jpg', '⛰️': 'residential-neighborhood.jpg' };
  // Three answers (Colleen, 2026-12-10): ✅ Legal and safe / 🎫 Not legal / ⚠️ Legal but unsafe. They never overlap: anything that breaks
  // a law is "Not legal" even if it is also unsafe, and "Legal but unsafe" is only for things no Illinois law forbids (checked 2026-12-10).
  var TCAT = { safe: '✅ Legal and safe', illegal: '🎫 Not legal', unsafe: '⚠️ Legal but unsafe' }, TORDER = ['safe', 'illegal', 'unsafe'];
  var TEXTRA = [   // [picture, what the driver does, true = legal and safe / false = not legal / 'unsafe', rule, lesson]
    ['downtown-intersection.jpg', 'After a full stop, a driver turns LEFT on red from a one-way street onto another one-way street going left, letting people walking go first.', true, 'You may turn left on red from a one-way street onto another one-way street (traffic moving left), after a complete stop and yielding.', ['signals-markings', 2]],
    ['rural-two-lane.jpg', 'A driver crosses a double solid yellow line to turn left into a driveway.', true, 'You may cross a double solid yellow line only to turn left into or out of an alley, driveway, private road, or street.', ['signals-markings', 8]],
    ['downtown-intersection.jpg', 'A driver entered the intersection on green to turn left. The light turns red, so the driver finishes the turn.', true, 'If you entered the intersection while the light was green, you may finish your turn even if the light turns red.', ['right-of-way', 4]],
    ['construction-zone.jpg', 'In heavy, slow traffic at a lane closure, a driver uses both lanes up to the merge point and then takes turns merging.', true, 'In heavy, slow traffic at a lane closure, use both lanes up to the merge point and take turns.', ['safe-driving', 4]],
    ['rural-two-lane.jpg', 'On a two-lane road, the car ahead is turning left. With room to spare and without leaving the pavement, a driver passes it on the right.', true, 'You may pass on the right on a two-lane road when there is room and the car ahead is turning left.', ['speed-passing-lanes', 4]],
    ['expressway.jpg', 'A driver misses an expressway exit and backs up on the shoulder to reach it.', false, 'Missed your exit? Go to the next one. Backing up on an expressway is against the law.', ['safe-driving', 4]],
    ['city-day.jpg', 'To skip a red light, a driver cuts through a gas station parking lot.', false, 'You may never leave the road (like cutting through a parking lot) to avoid a traffic signal.', ['signals-markings', 0]],
    ['construction-zone.jpg', 'No workers are around, so a driver passes a slow car in a construction zone.', false, 'Passing is never allowed in a construction zone.', ['special-stops', 0]],
    ['city-day.jpg', 'A 25-year-old driver watches a live video on their phone while driving.', false, 'Watching or streaming live video on a phone while driving is illegal.', ['equipment', 5]],
    ['rural-two-lane.jpg', 'A driver passes a slow car by driving on the paved shoulder.', false, 'Never pass on the shoulder. Only authorized vehicles may use it to pass.', ['speed-passing-lanes', 4]],
    ['rural-two-lane.jpg', 'A driver flashes the left turn signal to tell the car behind, “Go ahead and pass me.”', false, 'Flashing your turn signal to tell another driver “go ahead and pass” is against the law.', ['speed-passing-lanes', 2]],
    ['city-day.jpg', 'At a fire, a driver drives over a fire hose without a fire official saying it’s OK.', false, 'Never drive over fire hoses unless a fire official says you may.', ['special-stops', 2]],
    ['city-day.jpg', 'A 30-year-old driver wears earbuds in both ears to listen to music while driving.', false, 'Illinois law does not allow headsets while driving. Only a single-sided earpiece is allowed (for a phone call, if you are 19 or older).', ['parking-safety-laws', 7]],
    ['heavy-rain.jpg', 'In thick fog, where the driver can see only a short way ahead, a driver keeps going the posted 55 mph.', false, '⚖️ Illinois law (625 ILCS 5/11-601): even at or under the speed limit, you must slow down when weather or road conditions call for it. In fog, slow down and use low beams.', ['safe-driving', 2]],
    ['expressway.jpg', 'After sleeping only 3 hours, a 30-year-old driver keeps driving on a long trip, yawning and blinking, without stopping to rest.', 'unsafe', 'Drowsy driving can make you slow to react, even if you don’t fall asleep. Be rested, and stop often on long trips. (No Illinois law names drowsy driving, but it is dangerous.)', ['safe-driving', 1]],
    ['expressway.jpg', 'On the expressway, a driver rides for several miles right beside a semi truck, in its blind spot, at the speed limit.', 'unsafe', 'Trucks have big blind spots called No-Zones. Don’t stay beside a truck: pass it or drop back so the driver can see you in the mirrors.', ['sharing-the-road', 7]],
    ['residential-neighborhood.jpg', 'A driver lets an 11-year-old cousin ride in the front seat, wearing a seat belt, in a car with front air bags.', 'unsafe', 'The handbook recommends that children 12 and younger ride in the back seat, away from the air bags. Illinois law (625 ILCS 25/4, 4a) requires a child safety seat under 8 and a seat belt from 8 to 15, but has no front-seat age rule, so this is legal, just not safe.', ['parking-safety-laws', 6]]];
  var BETS = [10, 25, 50];
  function tItem(it) {      // { pic, text, legal, rule, lesson }
    if (it.p != null) { var P = ((window.DRILLS3 && window.DRILLS3.pairs) || [])[it.p];      // 2026-12-10: Ticket Detective pictures (one side of a pair)
      if (P) return { pic: 'anim/ticket/' + (it.bad ? P[3][0] : P[2][0]) + '.jpg', text: it.bad ? P[7] : P[6], legal: !it.bad, cat: it.bad ? 'illegal' : 'safe', rule: P[4], lesson: P[5] }; }
    if (it.x != null) { var e = TEXTRA[it.x], cat = e[2] === true ? 'safe' : e[2] === false ? 'illegal' : e[2]; return { pic: V + e[0], text: e[1], legal: cat === 'safe', cat: cat, rule: e[3], lesson: e[4] }; }
    var M = (window.DRILLS3 && window.DRILLS3.moments || [])[it.m]; if (!M) return { pic: '', text: '', legal: true, rule: '' };
    return { cat: it.bad ? 'illegal' : 'safe', pic: V + (TPIC[M[0]] || 'city-day.jpg'), text: (it.bad ? M[2] : M[1]).replace(/\bJordan\b/g, function (w, at) { return at ? 'the driver' : 'The driver'; }), legal: !it.bad, rule: M[3], lesson: M[7] };
  }
  GAMES.ticket = { title: 'Ticket or No Ticket?', icon: '🎫', rounds: 10, secs: 30, start: 100,
    blurb: 'A driver does something. Legal and safe, not legal, or legal but unsafe? Bet your team’s points.',
    how: ['The board shows what a driver does. Everyone votes ✅ Legal and safe, 🎫 Not legal, or ⚠️ Legal but unsafe, and picks a bet: 10, 25 or 50 points.', 'If it breaks a law, it’s 🎫 Not legal, even if it’s also unsafe. ⚠️ Legal but unsafe means no law forbids it, but it’s still risky.', 'Your team’s answer is the one most of the team picked (a tie means no bet), and its bet is the bet most of the team picked.', 'Right: win the bet. Wrong: lose it. Every team starts with 100 points. Some are surprises!'],
    deck: function (n) { var M = (window.DRILLS3 && window.DRILLS3.moments) || [], a = M.map(function (x, k) { return { m: k, bad: Math.random() < 0.5 }; }).filter(function (it) { return !/not a ticket/.test(M[it.m][3]); })      /* safety tips are not tickets (audit 2026-12-10) */.concat(TEXTRA.map(function (x, k) { return { x: k }; })).concat(((window.DRILLS3 && window.DRILLS3.pairs) || []).map(function (x, k) { return x[6] ? { p: k, bad: Math.random() < 0.5 } : null; }).filter(Boolean));
      var d = shuffle(a).slice(0, n), legal = d.filter(function (it) { return tItem(it).legal; }).length, uns = d.filter(function (it) { return tItem(it).cat === 'unsafe'; }).length;      // a good mix of all three
      if (legal < n / 4 || legal > n / 2 || (n >= 6 && !uns)) return GAMES.ticket.deck(n); return d; },
    ask: function (it) { var t = tItem(it); return { pic: t.pic, text: t.text }; },
    right: function (it, v) { return v && v.a === tItem(it).cat ? 1 : 0; },
    score: function (it, G, st) { var cat = tItem(it).cat, pts = [], note = [];
      st.forEach(function (s, t) { if (!s.n) { pts.push(0); return; }
        if (!s.enough) { pts.push(0); note.push(teamChip(t) + ' not enough votes: no bet'); return; }      // fewer than half the team voted
        var av = s.av || {}, top = TORDER.slice().sort(function (a, b) { return (av[b] || 0) - (av[a] || 0); }); if ((av[top[0]] || 0) === (av[top[1]] || 0)) { pts.push(0); note.push(teamChip(t) + ' tie vote: no bet'); return; }
        var said = top[0], bet = s.bet; var p = said === cat ? bet : -Math.min(bet, G.score[t]); pts.push(p);
        note.push(teamChip(t) + ' said ' + TCAT[said].split(' ')[0] + ' and bet ' + bet + ': ' + (p >= 0 ? '+' : '') + p); });
      return { pts: pts, note: note.join(' · ') }; },
    reveal: function (it) { var t = tItem(it); return { ans: TCAT[t.cat], rule: t.rule, lesson: t.lesson }; },
    board: function (it, el) { var q = GAMES.ticket.ask(it);
      el.innerHTML = '<div class="cgpic"><img src="' + q.pic + '" alt=""></div><div class="cgq">' + esc(q.text) + '</div><p class="cgbig">📱 ✅ Legal and safe, 🎫 Not legal, or ⚠️ Legal but unsafe? Then bet 10, 25 or 50.</p>'; },
    showBoard: function (it, el) { var t = tItem(it);
      el.innerHTML = '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:center"><div class="cgpic"><img src="' + (t.cat !== 'illegal' ? t.pic : OWN + 'sample-traffic-citation.png') + '" alt="" style="object-fit:contain;background:#fff"></div><div>' +
        '<div class="cgstamp ' + (t.cat === 'safe' ? 'ok' : t.cat === 'unsafe' ? 'warn' : 'no') + '">' + { safe: '✅ LEGAL AND SAFE', illegal: '🎫 NOT LEGAL', unsafe: '⚠️ LEGAL BUT UNSAFE' }[t.cat] + '</div><div class="cgq" style="font-size:20px">' + esc(t.text) + '</div></div></div>'; },
    pad: function (q, el, send, mine) {
      var a = mine && mine.a, bet = (mine && mine.bet) || 25;
      function draw() {
        el.innerHTML = '<div class="cgpic" style="max-height:200px"><img src="' + q.pic + '" alt="" style="max-height:200px"></div><p><b>' + esc(q.text) + '</b></p><div class="cgpad">' + TORDER.map(function (k) { return '<button data-a="' + k + '"' + (a === k ? ' class="on"' : '') + '>' + TCAT[k] + '</button>'; }).join('') + '</div>' +
          '<div class="cgrow" style="margin-top:10px"><h4>💰 Bet</h4><div class="cgseg cgpad">' + BETS.map(function (b) { return '<button data-bet="' + b + '"' + (bet === b ? ' class="on"' : '') + '>' + b + '</button>'; }).join('') + '</div></div>';
        [].forEach.call(el.querySelectorAll('[data-a]'), function (x) { x.onclick = function () { a = x.getAttribute('data-a'); draw(); send({ a: a, bet: bet }); }; });
        [].forEach.call(el.querySelectorAll('[data-bet]'), function (x) { x.onclick = function () { bet = +x.getAttribute('data-bet'); draw(); if (a) send({ a: a, bet: bet }); }; });
      }
      draw();
    } };

  // 🎯 Confidence (Colleen, 2026-12-10): after every 3rd round and on safety rounds (never twice in one round), students may say how
  // sure they are BEFORE the answer shows. Locking in stops changes. Optional, no points, anonymous, gone when the game closes.
  var CRIT = /school bus|train|railroad|ambulance|emergency|fire truck|police|pedestrian|person walking|people walking|children|kids|wrong way|wrong-way|skid|blowout|ice|icy|drunk|alcohol|DUI|crash|flagger|worker/i;
  function cfRound(G, it) { if (!G.conf) return false; if ((G.i + 1) % 3 === 0) return true; var t = ''; try { t = qText(G.gid, it) + ' ' + (GAMES[G.gid].ask(it).text || ''); } catch (e) {} return CRIT.test(t); }
  var CONF = [[1, '💪 I’m sure'], [2, '🤔 I think I’m right'], [3, '🎲 I’m guessing']];
  function teamMult(s, elig) { s.elig = elig; s.need = Math.ceil(elig / 2); s.den = Math.max(s.n, s.need); s.mult = s.den ? s.sum / s.den : 0; s.enough = s.n > 0 && s.n >= s.need; return s; }
  var ORDER = ['rush', 'pit', 'weather', 'lights', 'ticket'];

  // =====================================================================================================
  // THE PROJECTOR (#/class)
  // =====================================================================================================
  var H = null;      // the running host: { G, conn, tick, el }
  function save(G) { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} }
  function load() { try { var G = JSON.parse(localStorage.getItem(KEY) || 'null'); return G && now() - G.made < 7.5 * 3600e3 ? G : null; } catch (e) { return null; } }
  function stopHost() { if (!H) return; clearInterval(H.tick); clearInterval(H.ping); clearTimeout(H.auto); clearTimeout(H.soon); if (H.conn) H.conn.close(); H = null; if (FLASH) clearInterval(FLASH); }
  function wide(main, on) { main.style.maxWidth = on ? '1500px' : ''; }

  // ---------- 📊 Class results (2026-12-10, Colleen: "as many analytics as is reasonable"). The projector keeps a tally of each round
  //   as it is revealed (it already gets every answer to run the game): no names, nothing sent anywhere, gone when the game is closed. ----------
  function qText(gid, it) { if (gid === 'rush') { var sc = whoScene(it); return sc ? sc.q : ''; } return GAMES[gid].ask(it).text || ''; }
  function ansLabel(gid, it, v) {      // a student's answer in words, to find the most common wrong answer
    if (v == null || v === '') return '';
    if (gid === 'pit') return GAMES.pit.ask(it).ch[+v] || '';
    if (gid === 'rush') return v.o ? String(v.o).split('').map(function (x) { return x === 'P' ? 'the person walking' : 'Car ' + x; }).join(', then ') : '';
    if (gid === 'lights') return v.c ? callName(v.c) : '';
    if (gid === 'ticket') return v.a ? (TCAT[v.a] || '') : '';
    if (gid === 'weather') { var miss = WX[it.w][3].filter(function (x) { return x[1].indexOf(v[x[0]]) < 0; })[0]; if (!miss) return '';
      var c = CTL.filter(function (x) { return x[0] === miss[0]; })[0], o = c && c[2].filter(function (x) { return x[0] === v[miss[0]]; })[0]; return (c ? c[1] : miss[0]) + ': ' + (o ? o[1] : v[miss[0]]); }
    return '';
  }
  function roundName(G, i) { return G.gid === 'weather' ? 'Weather ' + (Math.floor(i / 2) + 1) + (G.deck[i].st === 'B' ? ' (changed)' : '') : 'Round ' + (i + 1); }
  function pc(a, b) { return b ? Math.round(100 * a / b) : null; }
  function topWrong(r) { var b = null, bn = 0; Object.keys(r.wrong || {}).forEach(function (k) { if (r.wrong[k] > bn) { bn = r.wrong[k]; b = k; } }); return b ? { a: b, p: pc(bn, r.n) } : null; }
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); var k = a.length >> 1; return !a.length ? null : a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; }
  function spread(r) {      // how the class answered: every choice picked, most first (audit 2026-12-10)
    var P = r.pick || {}, ks = Object.keys(P).sort(function (a, b) { return P[b] - P[a]; }); if (!ks.length) return '';
    return '<div class="small" style="margin-top:4px">How the class answered: ' + ks.map(function (k) { return esc(k) + ' <b>' + P[k] + '</b>' + ((r.good || {})[k] ? ' <span style="color:var(--green)">(right)</span>' : ''); }).join(' · ') + (r.on > r.n ? ' · ⏰ no answer <b>' + (r.on - r.n) + '</b>' : '') + '</div>'; }
  function statsHtml(G) {
    var ALL = (G.stats || []).slice().sort(function (a, b) { return a.i - b.i; }), S = ALL.filter(function (r) { return r.n; });
    if (!S.length) return '<div class="cgq">📊 Class results</div><p class="cgbig">No answers came in during this game.</p>';
    var N = 0, SUM = 0, MS = 0, MN = 0, part = [], team = G.score.map(function () { return [0, 0]; });
    var TM = [], ON = 0, MISS = 0;
    S.forEach(function (r) { N += r.n; SUM += r.sum; MS += r.ms; MN += r.mn; TM = TM.concat(r.tm || []); if (r.on) { ON += r.on; MISS += Math.max(0, r.on - r.n); } if (r.on) part.push(Math.min(1, r.n / r.on)); r.team.forEach(function (x, t) { if (team[t]) { team[t][0] += x[0]; team[t][1] += x[1]; team[t][2] = (team[t][2] || 0) + ((r.el || [])[t] || 0); } }); });
    var avg = pc(SUM, N), pAvg = part.length ? Math.round(100 * part.reduce(function (a, b) { return a + b; }, 0) / part.length) : null;
    var half = Math.ceil(S.length / 2), h = [S.slice(0, half), S.slice(half)].map(function (a) { var n = 0, s2 = 0; a.forEach(function (r) { n += r.n; s2 += r.sum; }); return pc(s2, n); });
    var trend = S.length > 1 && h[1] != null ? h[0] + '% → ' + h[1] + '% ' + (h[1] > h[0] + 2 ? '↑' : h[1] < h[0] - 2 ? '↓' : '→') : '–';
    var tile = function (big, small) { return '<div><b>' + big + '</b><span>' + small + '</span></div>'; };
    var med = median(TM), joined = Object.keys(G.teamOf).length;
    var out = '<div class="cgq">📊 Class results</div>' + (joined < 5 ? '<p class="fb no" style="margin:8px 0">⚠️ Only ' + joined + ' student' + (joined === 1 ? '' : 's') + ' joined, so these numbers are too small to say much about the class.</p>' : '') +
      '<div class="cgst">' + tile(avg + '%', 'class average: ' + Math.round(SUM) + ' of ' + N + ' answers right') + tile(joined, 'students joined') +
      tile(pAvg == null ? '–' : pAvg + '%', 'answered each round, on average') + tile(ON ? pc(MISS, ON) + '%' : '–', 'ran out of time (' + MISS + ' of ' + ON + ' chances)') + tile(med != null ? (med / 1000).toFixed(1) + ' s' : '–', 'typical (median) time to answer') + tile(trend, 'first half → second half') + '</div>';
    out += '<h3 style="margin:16px 0 0">Round by round</h3><div class="cgbars">' + ALL.map(function (r) { var p = pc(r.sum, r.n); return '<div title="' + esc(roundName(G, r.i)) + '"><span>' + (p == null ? '–' : p + '%') + '</span>' + (p == null ? '' : '<i class="' + (p < 60 ? 'lo' : '') + '" style="height:' + Math.max(2, p) + '%"></i>') + '</div>'; }).join('') + '</div>' +
      '<div class="cgbl">' + ALL.map(function (r) { return '<span>' + (G.gid === 'weather' ? (Math.floor(r.i / 2) + 1) + (G.deck[r.i].st === 'B' ? 'B' : 'A') : r.i + 1) + '</span>'; }).join('') + '</div>';
    var ranked = S.slice().sort(function (a, b) { return a.sum / a.n - b.sum / b.n; }), hard = ranked.slice(0, Math.min(3, ranked.length)), easy = ranked.length > 3 ? ranked[ranked.length - 1] : null;
    var row = function (r, em) { var w = topWrong(r); return '<button class="cghard" data-st="' + r.i + '"><div class="small mute">' + esc(roundName(G, r.i)) + ' · tap to show it on the board</div><div style="font-size:19px;font-weight:800;margin:4px 0">' + em + ' ' + pc(r.sum, r.n) + '% right: ' + esc(qText(G.gid, G.deck[r.i])) + '</div>' +
      (w && em === '🔁' ? '<div>❌ Most common wrong answer: <b>' + esc(w.a) + '</b> (' + w.p + '% picked it)</div>' : '') + '<div>' + (/^✅/.test(r.res.ans) ? '' : '✅ ') + esc(r.res.ans) + ' <span class="small mute">(' + Math.round(r.sum) + ' of ' + r.n + ' right)</span></div>' + spread(r) + '</button>'; };
    out += '<h3 style="margin:16px 0 0">🔁 Reteach these</h3>' + hard.map(function (r) { return row(r, '🔁'); }).join('') + (easy ? '<h3 style="margin:16px 0 0">⭐ The class has this one</h3>' + row(easy, '⭐') : '');
    var CF = S.filter(function (r) { return r.cfa; });
    if (CF.length) { var K = { rh: 0, ru: 0, wh: 0, wu: 0 }, an = 0, cn = 0; CF.forEach(function (r) { an += r.n; cn += r.cfn; Object.keys(K).forEach(function (k) { K[k] += r.cfk[k]; }); });
      var sw = CF.filter(function (r) { return r.cfk.wh; }).sort(function (a, b) { return b.cfk.wh - a.cfk.wh; }).slice(0, 3);
      out += '<h3 style="margin:16px 0 0">🎯 How sure were they?</h3><p class="small mute" style="margin:4px 0">Asked on ' + CF.length + ' round' + (CF.length > 1 ? 's' : '') + '. ' + cn + ' of ' + an + ' answers came with a confidence tap (it was optional). Being unsure is not the same as not knowing.</p>' +
        '<div class="cgst">' + tile(K.rh, '✅ right and sure') + tile(K.ru, '✅ right but unsure') + tile(K.wh, '⚠️ wrong but sure') + tile(K.wu, '❓ wrong and unsure') + '</div>' +
        (sw.length ? '<h4 style="margin:12px 0 4px">⚠️ Sure but wrong: possible misconceptions to reteach</h4>' + sw.map(function (r) { var b = null, bn = 0; Object.keys(r.swL).forEach(function (k) { if (r.swL[k] > bn) { bn = r.swL[k]; b = k; } });
          return '<button class="cghard" data-st="' + r.i + '"><div class="small mute">' + esc(roundName(G, r.i)) + ' · tap to show it on the board</div><div style="font-weight:800;margin:4px 0">' + r.cfk.wh + ' sure but wrong: ' + esc(qText(G.gid, G.deck[r.i])) + '</div>' + (b ? '<div>They were sure of: <b>' + esc(b) + '</b></div>' : '') + '<div>' + (/^✅/.test(r.res.ans) ? '' : '✅ ') + esc(r.res.ans) + '</div></button>'; }).join('') : ''); }
    var tOrder = G.score.map(function (x, t) { return t; }).sort(function (a, b) { return G.score[b] - G.score[a]; });
    out += '<h3 style="margin:16px 0 6px">Teams</h3>' + tOrder.map(function (t) { return '<div class="cgteam" style="--c:' + TEAMS[t][1] + ';margin:6px 0"><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><span>' + (team[t][1] ? pc(team[t][0], team[t][1]) + '% right (' + Math.round(team[t][0]) + ' of ' + team[t][1] + ')' : 'no answers') + (team[t][2] ? ' · answered ' + Math.min(100, pc(team[t][1], team[t][2])) + '% of chances' : '') + '</span><span class="pts">' + G.score[t] + (GAMES[G.gid].unit === 'mi' ? ' mi' : ' pts') + '</span></div>'; }).join('') +
      '<p class="small mute" style="margin-top:12px">“% right” is real accuracy (right answers out of answers given). “Answered” is participation. Team game points use a separate rule (right answers out of the larger of answers or half the team), so points and accuracy can differ. No names, and nothing is saved: these numbers disappear when you close the game.</p>';
    return out;
  }
  function statsShow(G, i) {      // one question, full screen on the projector
    var g = GAMES[G.gid], it = G.deck[i], r = (G.stats || []).filter(function (x) { return x.i === i; })[0]; if (!r) return;
    var ov = document.createElement('div'); ov.className = 'cgov'; ov.innerHTML = '<div class="in"><div class="row" style="margin-bottom:8px"><span class="grow small mute">' + esc(roundName(G, i)) + '</span><button class="btn main" id="cgovx">✖ Back to the results</button></div><div id="cgovb"></div></div>';
    document.body.appendChild(ov); var b = ov.querySelector('#cgovb'); g.board(it, b, G);
    [].forEach.call(b.querySelectorAll('.cgtrack'), function (x) { x.remove(); });
    [].forEach.call(b.querySelectorAll('p.cgbig'), function (x) { if (/📱/.test(x.textContent)) x.remove(); });
    if (G.gid === 'pit') [].forEach.call(b.querySelectorAll('.cgch div'), function (d) { d.className = it.o[+d.getAttribute('data-k')] === 0 ? 'ok' : 'dim'; });
    if (G.gid === 'rush') g.showBoard(it, b, G);
    var w = topWrong(r);
    b.insertAdjacentHTML('beforeend', '<div class="fb ok" style="margin-top:12px"><div class="cgbig"><b>' + esc(r.res.ans) + '</b></div>' + (r.res.rule ? '<div>' + esc(r.res.rule) + '</div>' : '') + ref(r.res.lesson, r.res.page) +
      '<div class="cgbig" style="margin-top:8px">' + pc(r.sum, r.n) + '% of the class got it right (' + Math.round(r.sum) + ' of ' + r.n + ').' + (w ? ' Most common wrong answer: <b>' + esc(w.a) + '</b> (' + w.p + '%).' : '') + '</div>' + spread(r) + '</div>');
    ov.querySelector('#cgovx').onclick = function () { ov.remove(); };
  }

  function host(main) {
    css(); stopHost(); wide(main, true);
    var old = load();
    main.innerHTML = '<div class="card"><h2>👥 Class games</h2><p>For the whole class, on the projector. Students join on their Chromebooks or phones at <b>asl.cool/dmv</b> › <b>🙋 Join a class game</b>, with the code this screen shows. No sign-in and no names: everyone is put on a color team.</p>' +
      (old ? '<div class="fb ok" style="margin-bottom:12px"><b>A game is still open:</b> ' + GAMES[old.gid].icon + ' ' + esc(GAMES[old.gid].title) + ' · code ' + esc(old.code) + ' · ' + (old.phase === 'lobby' ? 'waiting to start' : old.phase === 'end' ? 'finished' : 'round ' + (old.i + 1) + ' of ' + old.deck.length) + '<div class="row" style="margin-top:8px"><button class="btn main" id="cgcont">▶ Go back to it</button><button class="btn" id="cgdrop">✖ Close it</button></div></div>' : '') +
      '<div class="cgcards">' + ORDER.map(function (id) { var g = GAMES[id]; return '<button class="cgcard" data-g="' + id + '"><b>' + g.icon + ' ' + esc(g.title) + '</b>' + esc(g.blurb) + '</button>'; }).join('') + '</div><div id="cgset"></div></div>';
    if (old) { main.querySelector('#cgcont').onclick = function () { run(main, old); };
      main.querySelector('#cgdrop').onclick = function () { api(old.code, 'end', { k: old.k }).catch(function () {}); localStorage.removeItem(KEY); host(main); }; }
    [].forEach.call(main.querySelectorAll('[data-g]'), function (b) { b.onclick = function () {
      [].forEach.call(main.querySelectorAll('[data-g]'), function (x) { x.classList.toggle('on', x === b); });
      var g = GAMES[b.getAttribute('data-g')], box = main.querySelector('#cgset');
      box.innerHTML = '<div class="card" style="margin-top:14px;background:var(--card2)"><h3>' + g.icon + ' ' + esc(g.title) + '</h3><ol>' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
        '<div class="row"><label>Teams: <select id="cgnt">' + [2, 3, 4, 5, 6].map(function (n) { return '<option' + (n === 4 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        '<label>' + (b.getAttribute('data-g') === 'weather' ? 'Weather rounds' : 'Rounds') + ': <select id="cgnr">' + [4, 6, 8, 10, 12].concat([g.rounds]).filter(function (v, k, a) { return a.indexOf(v) === k; }).sort(function (x, y) { return x - y; }).map(function (n) { return '<option' + (n === g.rounds ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        '<label>Seconds to answer: <select id="cgns">' + [10, 12, 20, 30, 40, 45, 60, 90].concat([g.secs]).filter(function (v, k, a) { return a.indexOf(v) === k; }).sort(function (x, y) { return x - y; }).map(function (n) { return '<option' + (n === g.secs ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        '<label title="After every third round and on safety rounds, students can say how sure they are before the answer is shown. Optional for students; no points."><input type="checkbox" id="cgcf" checked> 🎯 Ask how sure students are</label>' +
        '<span class="grow"></span><button class="btn main" id="cgmake">Open the game ➜</button></div><div id="cgerr" class="small"></div></div>';
      box.querySelector('#cgmake').onclick = function () { this.disabled = true; make(main, b.getAttribute('data-g'), +box.querySelector('#cgnt').value, +box.querySelector('#cgnr').value, +box.querySelector('#cgns').value, box.querySelector('#cgerr'), this, box.querySelector('#cgcf').checked); };
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }; });
  }
  function make(main, gid, nt, nr, secs, err, btn, conf) {
    var k = hex(32), tries = 0;
    (function attempt() {
      var code = String(10000 + Math.floor(Math.random() * 90000));
      api(code, 'setup', { k: k }).then(function (j) {
        if (j.ok) { var G = { gid: gid, code: code, k: k, made: now(), nt: nt, secs: secs, teamOf: {}, score: [], phase: 'lobby', i: -1, deck: GAMES[gid].deck(nr), ans: {}, conf: conf !== false };
          for (var t = 0; t < nt; t++) G.score.push(GAMES[gid].start || 0); if (GAMES[gid].init) GAMES[gid].init(G); save(G); run(main, G); }
        else if (j.status === 409 && ++tries < 6) attempt();
        else { err.textContent = '⚠ Could not open a game room (' + (j.error || j.status) + '). Check the internet and try again.'; btn.disabled = false; }
      }).catch(function () { err.textContent = '⚠ Could not reach asl.cool. Check the internet and try again.'; btn.disabled = false; });
    })();
  }

  function run(main, G) {
    css(); stopHost(); wide(main, true);
    var g = GAMES[G.gid];
    H = { G: G, on: {} };
    main.innerHTML = '<div class="cgbar"><span style="font-size:28px">' + g.icon + '</span><b style="font-size:22px">' + esc(g.title) + '</b><span class="small">Join at <b>asl.cool/dmv</b> › 🙋 Join a class game · code</span><span class="cgcode">' + esc(G.code) + '</span>' +
      '<span class="grow"></span><span id="cgnet" class="small">…</span><span id="cgcount" class="small"></span><span class="cgtime" id="cgtime"></span></div>' +
      '<div class="cg"><div class="stage" id="cgstage"></div><div class="side"><div id="cgteams" style="display:grid;gap:8px"></div><div id="cgctl" style="display:grid;gap:8px"></div></div></div>';
    var stage = main.querySelector('#cgstage');
    H.conn = Conn(wsUrl(G.code, 'role=host&k=' + G.k), onMsg, function (up) { var n = main.querySelector('#cgnet'); if (n) n.innerHTML = up ? '🟢 connected' : '🟠 reconnecting…'; if (up) publish(); });
    function onMsg(m) {
      if (m.t === 'roster') { H.on = m.on || {}; (m.ids || []).forEach(assign); if (m.r != null && m.r === rkey() && m.ans) Object.keys(m.ans).forEach(function (id) { G.ans[id] = m.ans[id]; }); save(G); publish(); side(); }
      if (m.t === 'join') { H.on[m.id] = 1; if (assign(m.id)) { save(G); publish(); } side(); }
      if (m.t === 'left') { delete H.on[m.id]; side(); }
      if (m.t === 'ans' && m.r === rkey() && G.phase === 'ask') { G.lk = G.lk || {}; G.cf = G.cf || {};
        if (m.v && m.v._lk) { G.lk[m.id] = 1; G.cf[m.id] = m.v._cf || 0; m.v = m.v._v; } else if (G.lk[m.id]) return;      // locked in: the answer can't change after the confidence prompt
        G.ans[m.id] = m.v; if (G.t0) (G.atm = G.atm || {})[m.id] = now() - G.t0; save(G); side(); }
      if (m.t === 'over') { localStorage.removeItem(KEY); stage.innerHTML = '<p>This game was closed.</p><a class="btn main" href="#/class">New game</a>'; }
    }
    function assign(id) {
      if (G.teamOf[id] != null) return false;
      var c = G.score.map(function () { return 0; }); Object.keys(G.teamOf).forEach(function (x) { c[G.teamOf[x]]++; });
      var min = Math.min.apply(null, c), opts = []; c.forEach(function (n, t) { if (n === min) opts.push(t); }); G.teamOf[id] = pick(opts); return true;
    }
    function rkey() { return G.code + '-' + G.i + '-' + G.phase.replace('show', 'ask'); }
    function online() { return Object.keys(H.on).filter(function (id) { return G.teamOf[id] != null; }); }
    function publish() {
      var it = G.deck[G.i];
      H.conn.send({ a: 'pub', s: { r: G.phase === 'lobby' || G.phase === 'end' ? G.code + '-' + G.phase : rkey(), g: G.gid, ph: G.phase, open: G.phase === 'ask', ends: G.ends || 0, secs: G.secs, n: G.i + 1, of: G.deck.length,
        q: G.phase === 'ask' || G.phase === 'show' ? g.ask(it) : null, res: G.phase === 'show' ? G.res : null, nt: G.nt, teamOf: G.teamOf, score: G.score, unit: g.unit || 'pts', cf: G.phase === 'ask' && G.cfRound ? 1 : 0 } });
    }
    function side() {
      var tb = main.querySelector('#cgteams'); if (!tb) return;
      var mem = G.score.map(function () { return []; }); Object.keys(G.teamOf).forEach(function (id) { mem[G.teamOf[id]].push(id); });
      var order = G.score.map(function (s, t) { return t; }); if (G.phase !== 'lobby') order.sort(function (a, b) { return G.score[b] - G.score[a]; });
      tb.innerHTML = order.map(function (t) { var on = mem[t].filter(function (id) { return H.on[id]; });
        var out = (G.out || [])[t] || 0, canFix = G.phase === 'show' || G.phase === 'wait';
        return '<div class="cgteam" style="--c:' + TEAMS[t][1] + '"><div><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><div class="sub">' + on.length + ' playing' + (out ? ' · 📵 ' + out + ' device' + (out > 1 ? 's' : '') + ' out' : '') + '</div>' +
          (canFix ? '<div class="sub cgout" title="A device that is stuck or broken: leave it out of the team count from the next round">📵 <button data-out="' + t + '" data-d="-1" aria-label="One fewer device out">−</button> <button data-out="' + t + '" data-d="1" aria-label="One more device out">+</button></div>' : '') +
          (G.phase === 'ask' ? '<div class="cgdots">' + on.map(function (id) { return '<i' + (G.ans[id] !== undefined ? ' class="y"' : '') + '></i>'; }).join('') + '</div>' : '') + '</div><span class="pts">' + G.score[t] + (g.unit === 'mi' ? '<small style="font-size:13px"> mi</small>' : '') + '</span></div>'; }).join('');
      [].forEach.call(tb.querySelectorAll('[data-out]'), function (b) { b.onclick = function () { var t = +b.getAttribute('data-out'); G.out = G.out || G.score.map(function () { return 0; });
        var on = online().filter(function (id) { return G.teamOf[id] === t; }).length; G.out[t] = Math.max(0, Math.min(on, (G.out[t] || 0) + +b.getAttribute('data-d'))); save(G); side(); }; });
      var on = online(), done = on.filter(function (id) { return G.ans[id] !== undefined; }).length;
      main.querySelector('#cgcount').textContent = G.phase === 'ask' ? '✋ ' + done + ' of ' + on.length + ' answered' : '👥 ' + on.length + ' playing';
      if (G.phase === 'ask' && on.length && done >= on.length && !H.soon) { H.soon = setTimeout(function () { H.soon = null; if (G.phase === 'ask' && online().every(function (id) { return G.ans[id] !== undefined; })) reveal(); }, 1200); }
    }
    function ctl(html) { main.querySelector('#cgctl').innerHTML = html; }
    function draw() {
      var it = G.deck[G.i];
      if (G.phase === 'lobby') {
        stage.innerHTML = '<div style="text-align:center"><div class="cgq">Join the game!</div><p class="cgbig">On a Chromebook or phone, go to</p><div style="font-size:48px;font-weight:900">asl.cool/dmv</div><p class="cgbig">and tap <b>🙋 Join a class game</b>. The code is</p><div class="cgcode" style="font-size:90px">' + esc(G.code) + '</div>' +
          '<h3>' + g.icon + ' How to play ' + esc(g.title) + '</h3><ol style="text-align:left;max-width:760px;margin:0 auto" class="cgbig">' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
          '<p style="max-width:760px;margin:10px auto 0">👥 <b>Everyone counts:</b> your team’s score is its right answers out of everyone who answered, or out of half the team, whichever is bigger. One player can’t carry the team alone, so everybody answer!</p></div>';
        ctl('<button class="btn main" id="cggo">▶ Start the game</button><button class="btn" id="cgmix">🔀 Mix the teams</button><button class="btn" id="cgend">✖ Close the game</button>');
        main.querySelector('#cggo').onclick = function () { G.i = 0; ask(); };
        main.querySelector('#cgmix').onclick = function () { var ids = shuffle(Object.keys(G.teamOf)); G.teamOf = {}; ids.forEach(function (id, k) { G.teamOf[id] = k % G.nt; }); save(G); publish(); side(); };
      } else if (G.phase === 'ask') {
        g.board(it, stage, G);
        stage.insertAdjacentHTML('afterbegin', '<div class="small mute">' + (G.gid === 'weather' ? 'Weather ' + (Math.floor(G.i / 2) + 1) + ' of ' + G.deck.length / 2 + (G.deck[G.i].st === 'B' ? ' · the forecast changed' : '') : 'Round ' + (G.i + 1) + ' of ' + G.deck.length) + '</div>');
        ctl('<button class="btn main" id="cgrev">👀 Show the answer now</button><button class="btn" id="cgmore">⏱ +15 seconds</button><button class="btn" id="cgend">✖ Close the game</button>');
        main.querySelector('#cgrev').onclick = reveal;
        main.querySelector('#cgmore').onclick = function () { G.ends = Math.max(G.ends, now()) + 15000; save(G); publish(); };
      } else if (G.phase === 'show') {
        g.board(it, stage, G); g.showBoard(it, stage, G);
        var r = G.res;
        stage.insertAdjacentHTML('beforeend', '<div class="fb ok" style="margin-top:12px"><div class="cgbig"><b>' + esc(r.ans) + '</b></div>' + (r.rule ? '<div>' + esc(r.rule) + '</div>' : '') + ref(r.lesson, r.page) +
          '<div style="margin-top:8px">' + G.score.map(function (s, t) { return teamChip(t) + ' ' + (r.pts[t] >= 0 ? '+' : '') + r.pts[t]; }).join(' · ') + '</div>' + (r.note ? '<div class="small" style="margin-top:4px">' + r.note + '</div>' : '') + '</div>');
        var last = G.i + 1 >= G.deck.length;
        ctl('<button class="btn main" id="cgnext">' + (last ? '🏆 Final scores' : 'Next ➜') + '</button>' + (g.auto ? '<button class="btn" id="cgpause">' + (G.paused ? '▶ Keep going by itself' : '⏸ Pause') + '</button>' : '') + '<button class="btn" id="cgend">✖ Close the game</button>');
        main.querySelector('#cgnext').onclick = next;
        var pz = main.querySelector('#cgpause'); if (pz) pz.onclick = function () { G.paused = !G.paused; save(G); draw(); };
        if (g.auto && !G.paused) { clearTimeout(H.auto); var at = G.i; H.auto = setTimeout(function () { if (H && H.G === G && G.phase === 'show' && G.i === at && !G.paused) next(); }, g.auto * 1000); }
      } else if (G.phase === 'end') {
        var order = G.score.map(function (s, t) { return t; }).sort(function (a, b) { return G.score[b] - G.score[a]; });
        stage.innerHTML = '<div style="text-align:center"><div class="cgq">🏆 Final scores</div>' + order.map(function (t, k) { return '<div class="cgteam" style="--c:' + TEAMS[t][1] + ';max-width:640px;margin:8px auto;font-size:' + (k ? 22 : 30) + 'px"><span>' + (['🥇', '🥈', '🥉'][k] || (k + 1) + '.') + '</span><b>' + TEAMS[t][2] + ' ' + TEAMS[t][0] + '</b><span class="pts">' + G.score[t] + (g.unit === 'mi' ? ' mi' : '') + '</span></div>'; }).join('') + '</div>';
        if (G.view === 'stats') { stage.innerHTML = statsHtml(G); [].forEach.call(stage.querySelectorAll('[data-st]'), function (b) { b.onclick = function () { statsShow(G, +b.getAttribute('data-st')); }; }); }
        ctl((G.view === 'stats' ? '<button class="btn main" id="cgview">🏆 Final scores</button>' : '<button class="btn main" id="cgview">📊 Class results</button>') + '<a class="btn" href="#/class">🎮 Play another game</a><button class="btn" id="cgend">✖ Close the game</button>');
        main.querySelector('#cgview').onclick = function () { G.view = G.view === 'stats' ? '' : 'stats'; save(G); draw(); };
      }
      var ce = main.querySelector('#cgend'); if (ce) ce.onclick = function () { if (G.phase !== 'end' && !confirm('Close this game for everyone?')) return; api(G.code, 'end', { k: G.k }).catch(function () {}); localStorage.removeItem(KEY); stopHost(); host(main); };
      side();
    }
    // Team scoring (Colleen, 2026-12-10): who is ELIGIBLE is set when a round starts (online team members, minus devices the teacher
    // marked as out between rounds), so leaving mid-round can't shrink the count. Team multiplier = right answers ÷ the larger of
    // (answers, half the eligible team rounded UP). Real accuracy and participation are reported separately in Class results.
    function freeze() { G.out = G.out || G.score.map(function () { return 0; }); G.elig = G.score.map(function () { return 0; });
      online().forEach(function (id) { G.elig[G.teamOf[id]]++; }); G.elig = G.elig.map(function (n, t) { return Math.max(0, n - (G.out[t] || 0)); }); }
    function ask() {
      var it = G.deck[G.i];
      var go = function () { G.phase = 'ask'; G.ans = {}; G.t0 = now(); G.atm = {}; G.cf = {}; G.lk = {}; G.cfRound = cfRound(G, it); freeze(); G.ends = now() + G.secs * 1000; save(G); draw(); publish(); };
      if (g.between) { G.phase = 'wait'; ctl(''); g.between(it, stage, go); } else go();
    }
    function reveal() {
      if (G.phase !== 'ask') return;
      var it = G.deck[G.i], st = G.score.map(function () { return { n: 0, sum: 0, share: 0, votes: 0, bank: 0, legal: 0, av: {}, bets: {} }; }), ok = {};
      G.ansList = [];
      Object.keys(G.ans).forEach(function (id) { var t = G.teamOf[id], v = G.ans[id]; if (t == null) return; var r = g.right(it, v); ok[id] = r; G.ansList.push(v);
        var s = st[t]; s.n++; s.sum += r; if (v && v.d) s.votes++; if (v && v.b) s.bank++; if (v && v.a === 'legal') s.legal++; if (v && v.a) s.av[v.a] = (s.av[v.a] || 0) + 1; if (v && v.bet) s.bets[v.bet] = (s.bets[v.bet] || 0) + 1; });
      st.forEach(function (s, t) { s.share = s.n ? s.sum / s.n : 0; teamMult(s, (G.elig || [])[t] || 0); var bb = 0; s.bet = BETS[0]; BETS.forEach(function (b) { if ((s.bets[b] || 0) > bb) { bb = s.bets[b]; s.bet = b; } }); });
      var sc = g.score(it, G, st, G.i + 1 >= G.deck.length);
      sc.pts.forEach(function (p, t) { G.score[t] = Math.max(0, G.score[t] + p); });
      var rv = g.reveal(it), rs = { i: G.i, on: online().length, n: 0, sum: 0, ms: 0, mn: 0, team: G.score.map(function () { return [0, 0]; }), el: (G.elig || []).slice(), wrong: {}, pick: {}, good: {}, tm: [], cfa: !!G.cfRound, cfn: 0, cfk: { rh: 0, ru: 0, wh: 0, wu: 0 }, swL: {}, res: { ans: rv.ans, rule: rv.rule || '', lesson: rv.lesson, page: rv.page } };
      Object.keys(ok).forEach(function (id) { var t = G.teamOf[id], r = ok[id]; rs.n++; rs.sum += r; rs.team[t][0] += r; rs.team[t][1]++; if (G.atm && G.atm[id] != null) { rs.ms += G.atm[id]; rs.mn++; rs.tm.push(G.atm[id]); }
        var c = (G.cf || {})[id]; if (G.cfRound && c) { rs.cfn++; var hi = c === 1; rs.cfk[(r >= 1 ? 'r' : 'w') + (hi ? 'h' : 'u')]++; if (r < 1 && hi) { var LL = ansLabel(G.gid, it, G.ans[id]); if (LL) rs.swL[LL] = (rs.swL[LL] || 0) + 1; } }
        var L = ansLabel(G.gid, it, G.ans[id]); if (L) { rs.pick[L] = (rs.pick[L] || 0) + 1; if (r >= 1) rs.good[L] = 1; } if (r < 1 && L) rs.wrong[L] = (rs.wrong[L] || 0) + 1; });
      G.stats = (G.stats || []).filter(function (x) { return x.i !== G.i; }).concat([rs]);      // 📊 Class results tally
      G.res = { ok: ok, ans: rv.ans, rule: rv.rule, lesson: rv.lesson, page: rv.page, pts: sc.pts, note: sc.note || '', card: sc.card, tl: sc.tl };
      G.phase = 'show'; save(G); draw(); publish();
    }
    function next() { clearTimeout(H.auto); G.i++; if (G.i >= G.deck.length) { G.phase = 'end'; save(G); draw(); publish(); return; } ask(); }
    H.tick = setInterval(function () {
      var tm = main.querySelector('#cgtime'); if (!tm) { stopHost(); return; }
      if (G.phase === 'ask') { var left = Math.max(0, Math.ceil((G.ends - now()) / 1000)); tm.textContent = left; tm.classList.toggle('low', left <= 5); if (left <= 0) reveal(); } else tm.textContent = '';
    }, 250);
    H.ping = setInterval(function () { if (H && H.G === G) H.conn.send({ a: 'ping' }); }, 25000);
    if (G.phase === 'wait') ask(); else draw();      // a reload during the forecast spin starts it again
  }

  // =====================================================================================================
  // A STUDENT (#/join)
  // =====================================================================================================
  var P = null;
  function stopPlayer() { if (P) { if (P.conn) P.conn.close(); clearInterval(P.tick); P = null; } }
  function join(main, code) {
    css(); stopHost(); stopPlayer(); wide(main, false);
    code = code || (/[?&]c=(\d{5})/.exec(location.hash) || [])[1] || '';
    main.innerHTML = '<div class="card cgp"><h2>🙋 Join a class game</h2><p>Type the 5-digit code on the board.</p><form id="cgjf" class="row"><input id="cgjc" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" value="' + esc(code) + '" style="font-size:36px;font-weight:900;letter-spacing:8px;width:220px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:var(--ink)" aria-label="Game code">' +
      '<button class="btn main" style="font-size:20px">Join ➜</button></form><div id="cgjerr" class="small" style="margin-top:8px"></div><p class="small mute">No sign-in and no names. You’ll be put on a color team.</p></div>';
    var inp = main.querySelector('#cgjc');
    main.querySelector('#cgjf').onsubmit = function (e) { e.preventDefault(); var c = inp.value.replace(/\D/g, ''); if (c.length !== 5) { main.querySelector('#cgjerr').textContent = 'The code has 5 numbers.'; return; }
      main.querySelector('#cgjerr').textContent = 'Looking for the game…';
      api(c, 'peek').then(function (j) { if (j.ok) { history.replaceState(null, '', '#/join?c=' + c); play(main, c); } else main.querySelector('#cgjerr').textContent = '⚠ No game with that code. Check the board and try again.'; })
        .catch(function () { main.querySelector('#cgjerr').textContent = '⚠ Could not reach asl.cool. Check the internet.'; }); };
    if (code.length === 5 && /[?&]c=/.test(location.hash)) main.querySelector('#cgjf').onsubmit({ preventDefault: function () {} }); else inp.focus();
  }
  function play(main, code) {
    var tok = localStorage.getItem(TOKK); if (!tok) { tok = hex(24); localStorage.setItem(TOKK, tok); }
    P = { me: null, s: null, r: null, mine: undefined, ends: 0 };
    main.innerHTML = '<div class="cgp"><div class="cgban" id="cgban" style="background:var(--card2);color:var(--ink)">⏳ Joining…</div><div class="card" id="cgbody"><p>Connecting…</p></div><p class="small mute" style="text-align:center">Game ' + esc(code) + ' · <span id="cgnet">…</span></p></div>';
    var body = main.querySelector('#cgbody');
    P.conn = Conn(wsUrl(code, 'role=p&tok=' + tok), function (m) {
      if (m.t === 'me') { P.me = m.id; }
      if (m.t === 's') { render(m.s); }
      if (m.t === 'got' && P.s && m.r === P.s.r) { P.mine = m.v; if (m.v && m.v._lk && P.s.ph === 'ask') { lockedView(P.s); return; } var g = main.querySelector('#cgsent'); if (g) g.textContent = '✓ Sent! You can change it until time is up.'; }
      if (m.t === 'over') { body.innerHTML = '<p>The game is over. Thanks for playing! 🚗</p><a class="btn" href="#/">🏠 Course</a>'; main.querySelector('#cgban').textContent = '🏁 Game over'; }
    }, function (up) { var n = main.querySelector('#cgnet'); if (n) n.textContent = up ? '🟢 connected' : '🟠 reconnecting…'; });
    P.tick = setInterval(function () { var tm = main.querySelector('#cgtm'); if (!tm || !P || !P.s || P.s.ph !== 'ask') return; var left = Math.max(0, Math.ceil((P.ends - now()) / 1000)); tm.textContent = '⏱ ' + left; if (P.conn && Math.random() < 0.02) P.conn.send({ a: 'p' }); }, 250);
    function lockedView(s) {
      var c = P.mine && P.mine._cf;
      body.innerHTML = '<div class="small mute">Round ' + s.n + ' of ' + s.of + '</div><div class="cgres">🔒 Locked in!</div><p style="text-align:center"><b>How sure are you?</b> <span class="small mute">(optional, no points)</span></p><div class="cgpad">' +
        CONF.map(function (x) { return '<button data-cf="' + x[0] + '"' + (c === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div><p class="small mute" style="text-align:center">👀 The answer shows when time is up.</p>';
      [].forEach.call(body.querySelectorAll('[data-cf]'), function (b) { b.onclick = function () { P.mine = { _v: P.mine._v, _cf: +b.getAttribute('data-cf'), _lk: 1 }; P.conn.send({ a: 'ans', r: s.r, v: P.mine }); lockedView(s); }; });
    }
    function render(s) {
      var newRound = !P.s || s.r !== P.s.r || s.ph !== P.s.ph; P.s = s;
      if (s.ph === 'ask') P.ends = Math.min(now() + s.secs * 1000 + 2000, Math.max(now(), s.ends || 0));
      if (P.r !== s.r) { P.r = s.r; P.mine = undefined; }
      var t = s.teamOf ? s.teamOf[P.me] : null, ban = main.querySelector('#cgban'), g = GAMES[s.g];
      if (t != null) { ban.style.background = TEAMS[t][1]; ban.style.color = '#111'; ban.innerHTML = '<span>' + TEAMS[t][2] + '</span><span class="grow">' + TEAMS[t][0] + ' team</span><span>' + s.score[t] + (s.unit === 'mi' ? ' mi' : '') + '</span>' + (s.ph === 'ask' ? '<span id="cgtm"></span>' : ''); }
      if (!newRound && s.ph === 'ask') return;      // the same question: keep what they have tapped
      if (s.ph === 'lobby') body.innerHTML = '<div class="cgres">' + (g ? g.icon + ' ' + esc(g.title) : '') + '</div><p style="text-align:center">You’re in! 👀 Look at the board. The game starts soon.</p>' + (g ? '<ol class="small">' + g.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '');
      else if (s.ph === 'ask' && g) { body.innerHTML = '<div class="small mute">' + (s.g === 'weather' ? '' : 'Round ' + s.n + ' of ' + s.of) + '</div><div id="cgpad"></div><div class="cgsent" id="cgsent"></div>';
        var mine = P.mine && P.mine._lk ? P.mine._v : P.mine;
        if (P.mine && P.mine._lk) lockedView(s); else {
        g.pad(s.q, body.querySelector('#cgpad'), function (v) { P.conn.send({ a: 'ans', r: s.r, v: v }); var x = body.querySelector('#cgsent'); if (x) x.textContent = 'Sending…'; }, mine);
        if (s.cf) { var lb = document.createElement('div'); lb.className = 'row'; lb.style.marginTop = '12px'; lb.innerHTML = '<button class="btn main" id="cglock">🔒 Lock in my answer</button><span class="small mute grow">Then you can say how sure you are (optional).</span>'; body.appendChild(lb);
          body.querySelector('#cglock').onclick = function () { if (P.mine === undefined) { var x = body.querySelector('#cgsent'); if (x) x.textContent = 'Pick an answer first.'; return; }
            var v = P.mine && P.mine._lk ? P.mine._v : P.mine; P.mine = { _v: v, _cf: 0, _lk: 1 }; P.conn.send({ a: 'ans', r: s.r, v: P.mine }); lockedView(s); }; } } }
      else if (s.ph === 'show' && s.res) { var ok = s.res.ok ? s.res.ok[P.me] : undefined;
        body.innerHTML = '<div class="cgres">' + (ok === undefined ? '⏰ You didn’t answer this one.' : ok >= 1 ? '✅ You got it!' : ok > 0 ? '🟡 ' + Math.round(ok * 100) + '% right' : '❌ Not this time') + '</div><div class="fb ' + (ok >= 1 ? 'ok' : 'no') + '"><b>' + esc(s.res.ans) + '</b>' + (s.res.rule ? '<div>' + esc(s.res.rule) + '</div>' : '') + ref(s.res.lesson, s.res.page) + '</div>' +
          (t != null ? '<p style="text-align:center;font-size:20px">' + (s.res.tl ? esc(s.res.tl[t]) : 'Your team: <b>' + (s.res.pts[t] >= 0 ? '+' : '') + s.res.pts[t] + (s.unit === 'mi' ? ' miles' : '') + '</b>') + '</p>' : '') + '<p class="small mute" style="text-align:center">👀 Look at the board.</p>'; }
      else if (s.ph === 'end') { var order = s.score.map(function (x, k) { return k; }).sort(function (a, b) { return s.score[b] - s.score[a]; }), place = t != null ? order.indexOf(t) : -1;
        body.innerHTML = '<div class="cgres">' + (place === 0 ? '🏆 Your team won!' : place > 0 ? ['', '🥈 2nd place!', '🥉 3rd place!'][place] || ('Your team came in ' + (place + 1) + 'th.') : '🏁 Game over') + '</div>' + order.map(function (k, n) { return '<div>' + (n + 1) + '. ' + teamChip(k) + ' · ' + s.score[k] + '</div>'; }).join('') + '<p class="small mute" style="margin-top:10px">Thanks for playing!</p>'; }
      else body.innerHTML = '<p>👀 Look at the board…</p>';
    }
  }
  window.addEventListener('hashchange', function () { var h = location.hash; if (!/^#\/class/.test(h)) stopHost(); if (!/^#\/join/.test(h)) stopPlayer(); if (!/^#\/(class|join)/.test(h)) { var m = document.getElementById('main'); if (m) m.style.maxWidth = ''; } });
  window.CLASSGAMES = { host: host, join: join, games: GAMES, _label: ansLabel, _stats: statsHtml, _mult: teamMult, _sig: SIG, _pit: PIT, _wx: WX, _textra: TEXTRA };
})();
