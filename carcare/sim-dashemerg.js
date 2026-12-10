/* asl.cool/carcare: Dashboard emergency simulator (2026-12-09).
   Driver's view: a road that moves, a dashboard with a speedometer, temp + fuel gauges and the class's 12 warning lights (CC.dash, art.js).
   While driving, a light comes on (sometimes with a symptom). Tap the light, then choose what to do.
   Wrong choices play out: oil light = engine knocks and seizes, temp light = steam, brake light = pedal goes to the floor,
   flashing check engine = catalytic converter overheats, battery = car dies in traffic, fuel = runs out of gas, TPMS = flat.
   Art: the teacher's batch 19 dashboard, cluster, gauge needle, steering wheel, hazard button and battery/oil/turn indicators
   (img/sim/dash-*.png); the other warning-light icons are CC.dashSvg. Pulling over = tap the hazard button first.
   Class color rule: red = stop soon and safely; yellow/amber = check soon; green/blue = just information. 8 lights a round.
   Exception: the red airbag light (the car drives fine, but the airbags may not open in a crash: get it fixed right away). */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'dashemerg', unit: 'road', icon: '🚨', title: 'Dashboard emergency', sub: 'You’re driving. A warning light comes on. What do you do?' });

  function css() {
    if (document.getElementById('dashemerg-css')) return;
    var s = document.createElement('style'); s.id = 'dashemerg-css';
    s.textContent =
      '.dashemerg-slot{cursor:pointer}.dashemerg-slot rect{transition:stroke .2s}.dashemerg-slot.lit rect{stroke:#ffcf33;stroke-width:3}' +
      '.dashemerg-find .dashemerg-slot.lit rect{animation:dashemergring 1s ease-in-out infinite}@keyframes dashemergring{50%{stroke-opacity:.2}}' +
      '.dashemerg-blink{animation:dashemergblink .5s steps(1) infinite}@keyframes dashemergblink{50%{opacity:0}}' +
      '.dashemerg-num{font:800 56px ui-monospace,Menlo,monospace;fill:#e8f6ff}.dashemerg-unit{font:700 22px system-ui,sans-serif;fill:#8ea0b8}' +
      '.dashemerg-tick{font:700 22px system-ui,sans-serif;fill:#c9d3e0}.dashemerg-gl{font:800 24px system-ui,sans-serif;fill:#c9d3e0}' +
      '.dashemerg-bub{font:700 34px system-ui,sans-serif;fill:#14161f}.dashemerg-big{font:900 76px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke}' +
      '.dashemerg-haz{cursor:pointer}.dashemerg-hazwait .dashemerg-hazring{stroke:#ffcf33;stroke-width:6;animation:dashemergring 1s ease-in-out infinite}' +
      '.dashemerg-ins{font:800 26px system-ui,sans-serif;fill:#fff}' +
      '.dashemerg-opts{display:flex;flex-direction:column;gap:8px;width:100%}' +
      '.dashemerg-opt{text-align:left;padding:12px 14px;border-radius:12px;border:2px solid var(--line);background:var(--card2);font-weight:700;font-size:17px}' +
      '.dashemerg-opt:hover{border-color:var(--purple)}.dashemerg-opt:disabled{opacity:.45}' +
      '.dashemerg-q{display:flex;align-items:center;gap:12px;margin:4px 0 8px;font-size:18px}.dashemerg-q .dashic{background:#0b0d14;border-radius:10px;padding:4px}' +
      '.dashemerg-rule{display:inline-block;padding:2px 9px;border-radius:999px;font-weight:800;font-size:14px;color:#14102b;margin-right:6px}' +
      '.dashemerg-tbl{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.dashemerg-tbl td{border:1px solid var(--line);padding:5px 8px;vertical-align:middle}' +
      '@media (prefers-reduced-motion:reduce){.dashemerg-find .dashemerg-slot.lit rect,.dashemerg-blink,.dashemerg-hazwait .dashemerg-hazring{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.dashemerg = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var HZ = 190, DTOP = 470, DY = 40, IX = 560, IY = -74; /* horizon, bottom of the road (behind the dashboard), dashboard art offset, inset offset */
    var ROUND = 8;
    var COLOR = { '#ff4b4b': 'red', '#ffb21a': 'yellow', '#3ecf8e': 'green', '#4a9bff': 'blue' };
    var RULE = {
      red: 'Red = serious. Stop soon and safely.',
      yellow: 'Yellow (amber) = check soon.',
      green: 'Green = just information.',
      blue: 'Blue = just information.'
    };
    var AIRBAG_X = 'Red means serious. Most red lights mean pull over soon, but the airbag light is the exception. The car drives fine, but the airbags may not open in a crash, so get it fixed right away, not someday.';
    var SEATBELT_X = 'Red means serious, but the seat belt light is the other exception. Nothing is broken: someone isn’t buckled. You don’t need to pull over. Just buckle up (every passenger, too).';
    var RULEBG = { red: '#ff6b6b', yellow: '#ffc24a', green: '#3ecf8e', blue: '#6fb0ff' };

    var P = 'Pull over safely and turn off the engine', S = 'Keep driving carefully and get it checked soon', I = 'Keep driving: it’s just information';
    /* per light: symptom (sometimes shown), options [text, 'ok' | 'meh' | 'bad', why, animation] */
    var PLAN = {
      oil: {
        sym: 'You hear a ticking, knocking sound from the engine.',
        opts: [[P, 'ok', 'Low oil pressure means the moving metal parts aren’t getting oil. Metal grinds on metal and the engine can be ruined in minutes. Pull over, shut it off, then check the oil level.'],
          [S, 'bad', 'With no oil pressure, metal parts grind on each other. The engine knocks, then locks up (seizes). That can mean a whole new engine.', 'seize'],
          [I, 'bad', 'A red oil can is never just information. With no oil pressure, the engine knocks, then locks up (seizes).', 'seize'],
          ['Add coolant at the next gas station', 'bad', 'The oil can light is about OIL pressure, not coolant. Driving on keeps grinding the engine with no oil.', 'seize']]
      },
      temp: {
        sym: 'The temperature needle is climbing toward H.',
        opts: [[P, 'ok', 'The engine is overheating. Pull over, turn the A/C off and the heater on full while you get off the road, then shut it off and let it cool. Never open a hot radiator cap.'],
          [S, 'bad', 'An overheating engine gets hotter every minute you drive. Coolant boils out as steam, and the head gasket can blow or the engine can warp.', 'steam'],
          [I, 'bad', 'A red thermometer is never just information. The engine is overheating; driving on boils the coolant away.', 'steam'],
          ['Pull over and open the radiator cap right away', 'bad', 'Never open a hot radiator cap. The coolant is under pressure and can spray out and burn you. Pull over, shut it off, and let it cool first.', 'cap']]
      },
      brake: {
        sym: 'The brake pedal feels a little soft.',
        opts: [['Check the parking brake: is it all the way off?', 'brakechk', ''],
          [S, 'bad', 'The red brake light can mean low brake fluid or a leak. Brakes are your most important safety system. If the parking brake is off, don’t keep driving.', 'soft'],
          [I, 'bad', 'A red brake light is never just information. It can mean the brake fluid is low and the pedal can go to the floor.', 'soft']]
      },
      checkengine: {
        sym: '',
        opts: [[S + ' (and check the gas cap at your next stop)', 'ok', 'A steady check engine light means the car’s computer found an engine or emissions problem. It isn’t an emergency, but get it scanned soon. A loose gas cap can turn it on.'],
          [P, 'meh', 'Safe, but not needed for a steady light. Yellow means check soon. If it starts FLASHING, then stop driving.'],
          [I, 'bad', 'Yellow means check soon, not “ignore.” The computer found a real problem. Small problems get expensive if you wait.']]
      },
      checkflash: {
        sym: 'The engine shakes and stumbles a little.',
        opts: [['Slow down, pull over safely, and stop driving: get it checked now', 'ok', 'A FLASHING check engine light means a serious misfire. Unburned fuel goes into the exhaust and can overheat and ruin the catalytic converter (an expensive part). Stop driving and get it checked.'],
          [S, 'bad', 'Flashing is not the same as steady. Unburned fuel is pouring into the exhaust and burning inside the catalytic converter. It can glow red hot and melt inside. Flashing = stop driving.', 'cat'],
          [I, 'bad', 'A flashing check engine light is serious. Unburned fuel overheats the catalytic converter until it melts inside.', 'cat']]
      },
      battery: {
        sym: 'The headlights look dim.',
        opts: [['Turn off the radio and A/C and get off the road at a safe place soon', 'ok', 'The battery isn’t being recharged, usually because of the alternator or a belt. The car is running on what’s left in the battery and will die soon. Use as little power as you can and get somewhere safe or to a shop.'],
          [P, 'meh', 'Safe, but the car may not start again once it’s off. You may need a jump or a tow. Getting to a safe spot or a shop first is even better.'],
          ['Keep driving: get it checked next week', 'bad', 'The car is running on battery power only. When the battery runs out, the engine stops, wherever you are.', 'die'],
          [I, 'bad', 'A red battery light means the battery isn’t charging. When it runs out, the car dies, maybe in traffic.', 'die']]
      },
      fuel: {
        sym: '',
        opts: [['Get gas soon', 'ok', 'The low fuel light means you’re almost out of gas. Fill up at the next gas station.'],
          [P, 'meh', 'You don’t need to stop on the road. Yellow means soon: just drive to a gas station.'],
          [I, 'bad', 'It’s a warning, not just information. Keep driving and you run out of gas, maybe on the highway.', 'nogas']]
      },
      abs: {
        sym: '',
        opts: [[S, 'ok', 'The ABS (anti-lock brakes) has a problem. Your regular brakes still work, but the wheels might lock up in a hard stop. Get it checked soon.'],
          [P, 'meh', 'Not needed right away: your regular brakes still work. Yellow means check soon. (If the red brake light comes on too, that’s serious.)'],
          [I, 'bad', 'Yellow means check soon. Without ABS, the wheels can lock up and skid in a hard stop, and you can’t steer.']]
      },
      tpms: {
        sym: '',
        opts: [['Check and fill all the tires at the next stop (to the door sticker pressure)', 'ok', 'At least one tire is low. Check all four and fill them to the pressure on the driver’s door sticker, not the number on the tire.'],
          [P, 'meh', 'OK if the car pulls or a tire looks flat. Otherwise, yellow means soon: get to a gas station and fill the tires.'],
          [I, 'bad', 'A low tire wears out fast, handles badly and can go flat.', 'flat']]
      },
      airbag: {
        sym: '',
        opts: [['Keep driving and get it fixed right away: the airbag may not work in a crash', 'ok', 'The car still drives fine, but the airbags may not open in a crash. Get it fixed right away, not someday.'],
          [P, 'meh', 'Safe, but stopping doesn’t fix it. The car drives fine; the airbags may not open in a crash. Get it fixed right away.'],
          [I, 'bad', 'It’s red: the airbags may not open in a crash. That’s serious. Get it fixed right away, not someday.']]
      },
      seatbelt: {
        sym: '',
        opts: [['Buckle up (and have every passenger buckle up)', 'ok', 'Someone isn’t buckled. Seat belts save lives. Buckle up before you drive.'],
          [I, 'bad', 'Not just information: it means someone isn’t buckled. In a crash, they can be thrown out of the seat.'],
          [S, 'bad', 'Nothing is broken. It means someone isn’t buckled. Buckle up now.']]
      },
      highbeam: {
        sym: '',
        opts: [[I + ' (dim them for oncoming cars)', 'ok', 'The blue light only tells you the high beams are on. Dim them when a car comes toward you so you don’t blind the driver.'],
          [P, 'bad', 'Stopping on the road for an information light is unsafe and not needed. Blue just means the high beams are on.'],
          [S, 'bad', 'Nothing is broken. Blue just means the high beams are on.']]
      },
      headlight: {
        sym: '',
        opts: [[I, 'ok', 'Green just tells you the headlights (or parking lights) are on.'],
          [P, 'bad', 'Stopping on the road for an information light is unsafe and not needed. Green just means the headlights are on.'],
          [S, 'bad', 'Nothing is broken. Green just means the headlights are on.']]
      }
    };

    box.innerHTML = '<div class="simbar"><div class="simstep" id="destep"></div><div class="simstats" id="destats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="desvg" viewBox="0 0 1600 1000" aria-label="Driver’s view: the road through the windshield and the dashboard with warning lights"></svg></div>' +
      '<div id="defb" class="simfb"></div><div class="actions" id="deact"></div>';
    var svg = document.getElementById('desvg'), stepEl = document.getElementById('destep'), fb = document.getElementById('defb'), act = document.getElementById('deact'), stats = document.getElementById('destats');
    var st = null, timers = [];

    function later(fn, ms) { var t = setTimeout(function () { if (alive()) fn(); }, ms); timers.push(t); return t; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function alive() { return document.body.contains(svg); }
    function txt(h) { var d = document.createElement('div'); d.innerHTML = String(h).replace(/<div/g, ' <div').replace(/<br>/g, '. '); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
    function say(html, kind, label) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(txt(html), label || 'Read'); }
    function step(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    function nextStep() {
      step(st.i + 1 < ROUND ? 'Tap Next: keep driving, below the picture.' : 'Tap See my results, below the picture.');
      nextOn([document.getElementById('denext')]);
    }
    function showStats() { stats.innerHTML = '<span>Light ' + Math.min(st.i + 1, ROUND) + ' of ' + ROUND + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function dash(k) { return CC.dash.filter(function (d) { return d[0] === k; })[0]; }
    function colorOf(d) { return COLOR[d[2]] || 'yellow'; }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

    /* ---------- the scene ---------- */
    function build() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="desky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb6e8"/><stop offset="1" stop-color="#d7e9f5"/></linearGradient>' +
        '<linearGradient id="dedash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2d36"/><stop offset="1" stop-color="#14161c"/></linearGradient>' +
        '<linearGradient id="dehood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5f8f"/><stop offset="1" stop-color="#1f3657"/></linearGradient>' +
        '<radialGradient id="decat"><stop offset="0" stop-color="#fff3a0"/><stop offset=".4" stop-color="#ff8a1c"/><stop offset="1" stop-color="#c21a00"/></radialGradient>' +
        '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<filter id="deglow"><feGaussianBlur stdDeviation="3"/></filter>';
      /* outside */
      mk('rect', { x: 0, y: 0, width: 1600, height: HZ, fill: 'url(#desky)' }, svg);
      mk('rect', { x: 0, y: HZ, width: 1600, height: DTOP - HZ, fill: '#7fa65a' }, svg);
      [[120, 300, 210], [420, 290, 160], [1150, 295, 190], [1420, 300, 230]].forEach(function (h) { mk('ellipse', { cx: h[0], cy: HZ, rx: h[2], ry: h[2] * 0.25, fill: '#6b9550' }, svg); });
      st.world = mk('g', {}, svg);
      st.road = mk('polygon', { fill: '#4a4d55' }, st.world);
      st.edgeL = mk('polygon', { fill: '#f2f2f2' }, st.world);
      st.edgeR = mk('polygon', { fill: '#f2f2f2' }, st.world);
      st.dashes = []; for (var i = 0; i < 9; i++) st.dashes.push({ s: i / 9, el: mk('polygon', { fill: '#ffd23c' }, st.world) });
      st.posts = []; for (var j = 0; j < 6; j++) st.posts.push({ s: j / 6, l: mk('rect', { fill: '#e8e8e8' }, st.world), r: mk('rect', { fill: '#e8e8e8' }, st.world) });
      st.ahead = mk('g', { opacity: 0 }, st.world); /* car ahead (used by the soft-pedal crash) */
      mk('rect', { x: -90, y: -60, width: 180, height: 80, rx: 18, fill: '#b23a3a' }, st.ahead);
      mk('rect', { x: -70, y: -100, width: 140, height: 50, rx: 14, fill: '#8f2c2c' }, st.ahead);
      mk('rect', { x: -60, y: -94, width: 120, height: 36, rx: 8, fill: '#2a3340' }, st.ahead);
      mk('rect', { x: -84, y: -40, width: 34, height: 16, rx: 4, fill: '#ff2020' }, st.ahead);
      mk('rect', { x: 50, y: -40, width: 34, height: 16, rx: 4, fill: '#ff2020' }, st.ahead);
      mk('rect', { x: -96, y: 12, width: 192, height: 16, rx: 6, fill: '#2a2a2a' }, st.ahead);
      st.fxOut = mk('g', {}, svg); /* smoke and steam rising off the hood (behind the dashboard) */
      st.dim = mk('rect', { x: 0, y: 0, width: 1600, height: DTOP + 20, fill: '#000', opacity: 0, 'pointer-events': 'none' }, svg);
      /* windshield frame + mirror */
      mk('path', { d: 'M0 0 H1600 V40 Q800 12 0 40 Z', fill: '#191b22' }, svg);
      mk('path', { d: 'M0 0 L110 40 L0 380 Z', fill: '#191b22' }, svg);
      mk('path', { d: 'M1600 0 L1490 40 L1600 380 Z', fill: '#191b22' }, svg);
      mk('rect', { x: 690, y: 30, width: 220, height: 60, rx: 16, fill: '#24262e', stroke: '#0e0f13', 'stroke-width': 6 }, svg);
      mk('rect', { x: 700, y: 40, width: 200, height: 40, rx: 10, fill: '#8fb5d6' }, svg);
      /* the teacher's dashboard art (1000 x 600 units, drawn 1.6x) */
      mk('image', { href: 'img/sim/dash-base.png', x: 0, y: DY, width: 1600, height: 960 }, svg);
      cluster(); rightGauges(); lights(); wheel(); inset();
      st.bubble = mk('g', { opacity: 0 }, svg);
      st.bubR = mk('rect', { x: 300, y: 110, width: 1000, height: 70, rx: 35, fill: '#fff8d6', stroke: '#d9b84a', 'stroke-width': 4 }, st.bubble);
      st.bubT = mk('text', { x: 800, y: 157, 'text-anchor': 'middle', class: 'dashemerg-bub' }, st.bubble);
      st.fx = mk('g', {}, svg);
    }
    function B(x, y) { return [x * 1.6, DY + y * 1.6]; } /* dashboard art units -> scene */
    function arcPt(cx, cy, r, deg) { var a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
    function cluster() { /* her instrument cluster in its slot; her needle sprite: 0 = pointing right, value angle = 135 + 270 * v/max */
      var o = B(90, 254), k = 325 / 652 * 1.6, g = mk('g', { transform: 'translate(' + o[0] + ',' + o[1] + ') scale(' + k + ')' }, svg);
      mk('image', { href: 'img/sim/dash-cluster.png', width: 652, height: 256 }, g);
      st.tachN = mk('image', { href: 'img/sim/dash-gauge-needle.png', x: 143 - 105, y: 128 - 105, width: 210, height: 210 }, g);
      st.spdNeedle = mk('image', { href: 'img/sim/dash-gauge-needle.png', x: 507 - 105, y: 128 - 105, width: 210, height: 210 }, g);
      st.tachC = [143, 128]; st.spdC = [507, 128];
      st.spdNum = mk('text', { x: 325, y: 168, 'text-anchor': 'middle', class: 'dashemerg-num', style: 'font-size:44px' }, g);
      var u = mk('text', { x: 325, y: 186, 'text-anchor': 'middle', class: 'dashemerg-unit', style: 'font-size:14px' }, g); u.textContent = 'MPH';
      st.signal = mk('image', { href: 'img/sim/dash-indicator-turn.png', x: -370, y: 70, width: 44, height: 27, transform: 'scale(-1,1)', opacity: 0 }, g); /* flipped: points right */
      st.signalL = mk('image', { href: 'img/sim/dash-indicator-turn.png', x: 280, y: 70, width: 44, height: 27, opacity: 0 }, g);
    }
    function gauge(cx, cy, lo, hi, label) {
      var g = mk('g', {}, svg), r = 62;
      mk('circle', { cx: cx, cy: cy, r: r + 10, fill: '#0b0d12', stroke: '#697581', 'stroke-width': 4 }, g);
      var a0 = arcPt(cx, cy, r - 8, -60), a1 = arcPt(cx, cy, r - 8, 60);
      mk('path', { d: 'M' + a0[0] + ' ' + a0[1] + ' A' + (r - 8) + ' ' + (r - 8) + ' 0 0 1 ' + a1[0] + ' ' + a1[1], fill: 'none', stroke: '#c9d3e0', 'stroke-width': 4 }, g);
      var t0 = arcPt(cx, cy, r - 26, -60), t1 = arcPt(cx, cy, r - 26, 60);
      var l0 = mk('text', { x: t0[0], y: t0[1] + 8, 'text-anchor': 'middle', class: 'dashemerg-gl' }, g); l0.textContent = lo;
      var l1 = mk('text', { x: t1[0], y: t1[1] + 8, 'text-anchor': 'middle', class: 'dashemerg-gl', fill: lo === 'C' ? '#ff6b6b' : '#c9d3e0' }, g); l1.textContent = hi;
      var lb = mk('text', { x: cx, y: cy + 44, 'text-anchor': 'middle', class: 'dashemerg-unit' }, g); lb.textContent = label;
      var n = mk('line', { x1: cx, y1: cy, x2: cx, y2: cy - r + 16, stroke: '#ff463e', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      mk('circle', { cx: cx, cy: cy, r: 8, fill: '#8e9aa8' }, g);
      return { n: n, c: [cx, cy] };
    }
    function rightGauges() { var p = B(765, 350); st.tempG = gauge(p[0] + 82, p[1] + 76, 'C', 'H', 'TEMP'); st.fuelG = gauge(p[0] + 226, p[1] + 76, 'E', 'F', 'FUEL'); }
    function lights() { /* warning-light panel over the center screen and console */
      st.slots = {}; st.strip = mk('g', {}, svg);
      var o = B(470, 262), W = 232 * 1.6, H = 278 * 1.6;
      mk('rect', { x: o[0], y: o[1], width: W, height: H, rx: 22, fill: '#0b0d12', stroke: '#697581', 'stroke-width': 4 }, st.strip);
      var t = mk('text', { x: o[0] + W / 2, y: o[1] + 30, 'text-anchor': 'middle', class: 'dashemerg-unit' }, st.strip); t.textContent = 'WARNING LIGHTS';
      var ART = { battery: ['dash-indicator-battery.png', 100, 65], oil: ['dash-indicator-oil.png', 110, 70] };
      CC.dash.forEach(function (d, i) {
        var x = o[0] + 10 + (i % 4) * 89, y = o[1] + 44 + Math.floor(i / 4) * 92;
        var g = mk('g', { class: 'dashemerg-slot', tabindex: 0, role: 'button', 'aria-label': 'Dashboard light ' + (i + 1) }, st.strip);
        mk('rect', { x: x, y: y, width: 84, height: 82, rx: 10, fill: '#11131a', stroke: '#22252e', 'stroke-width': 2 }, g);
        var off = mk('g', {}, g), on = mk('g', { opacity: 0 }, g);
        off.innerHTML = CC.dashSvg([d[0], d[1], '#2c303b', d[3], d[4]], 76);
        off.firstChild.setAttribute('x', x + 4); off.firstChild.setAttribute('y', y + 14);
        if (ART[d[0]]) { /* her indicator sprite */
          var a = ART[d[0]], w = 72, h = w * a[2] / a[1];
          mk('image', { href: 'img/sim/' + a[0], x: x + 6, y: y + 41 - h / 2, width: w, height: h, filter: 'url(#deglow)' }, on);
          mk('image', { href: 'img/sim/' + a[0], x: x + 6, y: y + 41 - h / 2, width: w, height: h }, on);
        } else {
          on.innerHTML = CC.dashSvg(d, 76); on.firstChild.setAttribute('x', x + 4); on.firstChild.setAttribute('y', y + 14); on.firstChild.setAttribute('filter', 'url(#deglow)');
          var on2 = mk('g', {}, on); on2.innerHTML = CC.dashSvg(d, 76); on2.firstChild.setAttribute('x', x + 4); on2.firstChild.setAttribute('y', y + 14);
        }
        st.slots[d[0]] = { g: g, on: on };
        g.addEventListener('click', function () { tapSlot(d[0]); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapSlot(d[0]); } });
      });
      /* hazard button (her art) under the lights */
      st.haz = mk('g', { class: 'dashemerg-haz', tabindex: 0, role: 'button', 'aria-label': 'Hazard lights button' }, svg);
      mk('rect', { x: o[0] + W / 2 - 80, y: o[1] + H - 108, width: 160, height: 100, rx: 18, fill: 'rgba(255,225,77,.001)', class: 'dashemerg-hazring' }, st.haz);
      st.hazImg = mk('image', { href: 'img/sim/dash-hazard-button.png', x: o[0] + W / 2 - 55, y: o[1] + H - 103, width: 110, height: 90 }, st.haz);
      st.haz.addEventListener('click', hazard);
      st.haz.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hazard(); } });
    }
    function wheel() { var c = B(254, 386), r = 170 * 1.6; st.wheel = mk('image', { href: 'img/sim/dash-steering-wheel.png', x: c[0] - r, y: c[1] - r, width: 2 * r, height: 2 * r }, svg); st.wheelC = c; }
    function inset() { /* lower-right inset: brake pedal / parking brake / catalytic converter */
      st.ins = mk('g', { opacity: 0 }, svg);
      mk('rect', { x: 620 + IX, y: 874 + IY, width: 360, height: 118, rx: 16, fill: '#0b0d12', stroke: '#ffcf33', 'stroke-width': 3 }, st.ins);
      st.insT = mk('text', { x: 640 + IX, y: 906 + IY, class: 'dashemerg-ins' }, st.ins);
      st.insG = mk('g', { transform: 'translate(' + IX + ',' + IY + ')' }, st.ins);
    }
    function showInset(title, draw) { st.insG.innerHTML = ''; st.insT.textContent = title; draw(st.insG); st.ins.setAttribute('opacity', 1); }
    function hideInset() { st.ins.setAttribute('opacity', 0); }

    /* ---------- the moving road ---------- */
    function persp(s) { return Math.pow(s, 2.2); }
    function roadDraw() {
      var hw0 = 18, hw1 = 760, cx = 800, y1 = DTOP + 10;
      st.road.setAttribute('points', (cx - hw0) + ',' + HZ + ' ' + (cx + hw0) + ',' + HZ + ' ' + (cx + hw1) + ',' + y1 + ' ' + (cx - hw1) + ',' + y1);
      st.edgeL.setAttribute('points', (cx - hw0) + ',' + HZ + ' ' + (cx - hw0 + 2) + ',' + HZ + ' ' + (cx - hw1 + 40) + ',' + y1 + ' ' + (cx - hw1 + 10) + ',' + y1);
      st.edgeR.setAttribute('points', (cx + hw0 - 2) + ',' + HZ + ' ' + (cx + hw0) + ',' + HZ + ' ' + (cx + hw1 - 10) + ',' + y1 + ' ' + (cx + hw1 - 40) + ',' + y1);
      st.dashes.forEach(function (d) {
        var a = persp(d.s), b = persp(Math.min(1, d.s + 0.05)), ya = HZ + (y1 - HZ) * a, yb = HZ + (y1 - HZ) * b, wa = 1 + 12 * a, wb = 1 + 12 * b;
        d.el.setAttribute('points', (cx - wa) + ',' + ya + ' ' + (cx + wa) + ',' + ya + ' ' + (cx + wb) + ',' + yb + ' ' + (cx - wb) + ',' + yb);
      });
      st.posts.forEach(function (p) {
        var a = persp(p.s), y = HZ + (y1 - HZ) * a, off = hw0 + 40 + (hw1 + 140) * a, h = 6 + 90 * a, w = 2 + 12 * a;
        p.l.setAttribute('x', cx - off - w); p.l.setAttribute('y', y - h); p.l.setAttribute('width', w); p.l.setAttribute('height', h);
        p.r.setAttribute('x', cx + off); p.r.setAttribute('y', y - h); p.r.setAttribute('width', w); p.r.setAttribute('height', h);
      });
    }
    function needle(el, c, deg) { el.setAttribute('transform', 'rotate(' + deg + ' ' + c[0] + ' ' + c[1] + ')'); }
    var last = 0, gen = 0;
    function loop(now) {
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      st.speed += (st.target - st.speed) * Math.min(1, dt * (st.target < st.speed ? 0.9 : 1.4));
      if (st.jitter) st.speed += rnd(-1.2, 1.2);
      if (!RM) {
        var adv = st.speed * dt * 0.016;
        st.dashes.forEach(function (d) { d.s = (d.s + adv) % 1; }); st.posts.forEach(function (p) { p.s = (p.s + adv * 0.8) % 1; });
      }
      st.shift += (st.shiftT - st.shift) * Math.min(1, dt * 1.2);
      st.world.setAttribute('transform', 'translate(' + (-st.shift) + ',0)');
      roadDraw();
      needle(st.spdNeedle, st.spdC, 135 + 270 * Math.min(1, Math.max(0, st.speed) / 140));
      needle(st.tachN, st.tachC, 135 + 270 * Math.min(1, (st.speed > 1 ? 0.9 + st.speed * 0.035 : (st.engineOff ? 0 : 0.8)) / 8));
      var wa = Math.max(-30, Math.min(30, (st.shiftT - st.shift) * 0.12)); st.wheel.setAttribute('transform', 'rotate(' + wa + ' ' + st.wheelC[0] + ' ' + st.wheelC[1] + ')');
      st.spdNum.textContent = Math.round(Math.max(0, st.speed));
      st.temp += (st.tempT - st.temp) * Math.min(1, dt * 0.8); needle(st.tempG.n, st.tempG.c, -60 + st.temp * 120);
      st.fuel += (st.fuelT - st.fuel) * Math.min(1, dt * 0.8); needle(st.fuelG.n, st.fuelG.c, -60 + st.fuel * 120);
      if (st.ahead.getAttribute('opacity') !== '0') { st.aheadS = Math.min(1.25, st.aheadS + dt * st.aheadV); var a = persp(st.aheadS); st.ahead.setAttribute('transform', 'translate(800,' + (HZ + (DTOP + 10 - HZ) * a) + ') scale(' + (0.08 + 2.6 * a) + ')'); }
      st.puffT -= dt;
      if (st.puff && st.puffT <= 0) { st.puffT = RM ? 0.5 : 0.09; puff(st.puff); }
    }
    function puff(kind) { /* steam (white) or smoke (dark) coming up off the hood */
      var x = rnd(300, 1300), c = kind === 'steam' ? '#ffffff' : (kind === 'smoke' ? '#33343a' : '#9a9aa2');
      var p = mk('circle', { cx: x, cy: 430, r: rnd(26, 48), fill: c, opacity: 0 }, st.fxOut);
      if (RM) { p.setAttribute('opacity', 0.55); p.setAttribute('cy', rnd(150, 400)); setTimeout(function () { p.remove(); }, 1400); return; }
      var an = p.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { opacity: kind === 'steam' ? 0.85 : 0.75, offset: 0.2 }, { transform: 'translate(' + rnd(-160, 160) + 'px,' + rnd(-420, -300) + 'px) scale(3)', opacity: 0 }], { duration: rnd(1500, 2400), easing: 'ease-out', fill: 'forwards' });
      an.onfinish = function () { p.remove(); };
    }
    function bubble(t) { if (!t) return st.bubble.setAttribute('opacity', 0); st.bubT.textContent = t; var w = Math.min(1500, 60 + t.length * 17.5); st.bubR.setAttribute('x', 800 - w / 2); st.bubR.setAttribute('width', w); st.bubble.setAttribute('opacity', 1); }
    function bigText(t, y) {
      var e = mk('text', { x: 800, y: y || 300, 'text-anchor': 'middle', class: 'dashemerg-big' }, st.fx); e.textContent = t;
      if (!RM) e.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.5 }, { transform: 'scale(1)', opacity: 1 }], { duration: 500, fill: 'forwards' });
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
      return e;
    }
    function shake() { var w = svg.closest('.simwrap'); if (!w || RM) return; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
    function flash() { var w = svg.closest('.simwrap'); if (!w || RM) return; var f = document.createElement('div'); f.className = 'simflash'; w.appendChild(f); setTimeout(function () { f.remove(); }, 700); }
    function chime() { F.tone(1046, 0.18, 0.12, 'sine'); setTimeout(function () { F.tone(784, 0.3, 0.12, 'sine'); }, 170); }

    function lightOn(k, on, blink) {
      var s = st.slots[k]; if (!s) return;
      s.on.setAttribute('opacity', on ? 1 : 0); s.g.classList.toggle('lit', !!on);
      s.on.classList.toggle('dashemerg-blink', !!(on && blink && !RM));
    }
    function allOff() { Object.keys(st.slots).forEach(function (k) { lightOn(k, false); }); }
    function signal(on) { [st.signal, st.signalL].forEach(function (e) { e.setAttribute('opacity', on ? 1 : 0); e.classList.toggle('dashemerg-blink', !!(on && !RM)); }); }

    /* ---------- the round ---------- */
    function reset() {
      ui.stopTalk(); clearTimers(); fb.innerHTML = ''; act.innerHTML = '';
      var keys = shuffle(CC.dash.map(function (d) { return d[0]; })).slice(0, ROUND);
      var events = keys.map(function (k) {
        var plan = k, flashing = false;
        if (k === 'checkengine' && Math.random() < 0.5) { plan = 'checkflash'; flashing = true; }
        var d = dash(k), red = colorOf(d) === 'red';
        return { k: k, plan: plan, flashing: flashing, sym: PLAN[plan].sym && (plan === 'checkflash' || (red && Math.random() < 0.6)) ? PLAN[plan].sym : '' };
      });
      st = { i: 0, events: events, mistakes: 0, firstTry: 0, tries: 0, log: [], speed: 0, target: 55, shift: 0, shiftT: 0, temp: 0.45, tempT: 0.45, fuel: 0.7, fuelT: 0.7, puff: null, puffT: 0, aheadS: 0, aheadV: 0, phase: 'drive' };
      build(); roadDraw(); last = 0;
      var my = ++gen; requestAnimationFrame(function f(t) { if (!alive() || my !== gen) return; loop(t); requestAnimationFrame(f); });
      drive();
    }
    function drive() {
      var ev = st.events[st.i];
      st.phase = 'drive'; st.tries = 0; st.wrong = {};
      st.hazOn = false; st.engineOff = false; st.haz.classList.remove('dashemerg-hazwait');
      allOff(); signal(false); hideInset(); bubble(''); st.puff = null; st.jitter = false; st.fx.innerHTML = '';
      st.dim.setAttribute('opacity', 0); st.ahead.setAttribute('opacity', 0);
      st.shiftT = 0; st.target = 55; st.tempT = 0.45; st.fuelT = ev.k === 'fuel' ? 0.06 : 0.7;
      if (ev.k === 'highbeam' || ev.k === 'headlight') st.dim.setAttribute('opacity', 0.35); /* dusk */
      svg.classList.remove('dashemerg-find');
      step('Watch the dashboard. A light will come on soon…'); nextOn([]);
      act.innerHTML = ''; fb.innerHTML = '';
      later(function () { lightUp(ev); }, rnd(1800, 3200));
    }
    function lightUp(ev) {
      st.phase = 'find'; chime();
      lightOn(ev.k, true, ev.flashing);
      if (ev.sym) {
        bubble(ev.sym);
        if (ev.plan === 'temp') st.tempT = 0.82;
        if (ev.plan === 'battery') st.dim.setAttribute('opacity', 0.25);
        if (ev.plan === 'checkflash') st.jitter = true;
        if (ev.plan === 'oil') knockSound(3, 420);
      }
      svg.classList.add('dashemerg-find');
      step('Ding! Tap the warning light that just lit up.'); nextOn([st.strip]);
    }
    function knockSound(n, gap) { for (var i = 0; i < n; i++) (function (i) { later(function () { F.tone(95, 0.07, 0.28, 'square'); F.noise(0.05, 0.2, 1500); }, i * gap); })(i); }
    function tapSlot(k) {
      if (!st || st.phase !== 'find') return;
      var ev = st.events[st.i];
      if (k !== ev.k) return say('That light is off. Look for the one that’s glowing' + (ev.flashing ? ' (it’s flashing)' : '') + '.', 'bad');
      F.audio(); sfx.click(); svg.classList.remove('dashemerg-find');
      st.phase = 'decide'; ask(ev);
    }
    function lightCard(ev, withName) {
      var d = dash(ev.k), col = colorOf(d);
      return '<div class="dashemerg-q">' + CC.dashSvg(d, 90) + '<div>' + (withName ? '<b>' + ui.esc(d[1]) + '</b> light' : 'This light is <b>' + col + '</b>') + (ev.flashing ? ' and <b>FLASHING</b>' : (ev.k === 'checkengine' ? ' and <b>steady</b>' : '')) + '.' +
        (ev.sym ? '<br><i>' + ui.esc(ev.sym) + '</i>' : '') + '</div></div>';
    }
    function ask(ev) {
      var plan = PLAN[ev.plan];
      step('What do you do? Pick an answer below the picture.');
      var opts = st.brakeStage ? BRAKE2 : plan.opts;
      var order = st.order && st.order.plan === ev.plan + (st.brakeStage || '') ? st.order.list : shuffle(opts.map(function (o, i) { return i; }));
      st.order = { plan: ev.plan + (st.brakeStage || ''), list: order };
      fb.innerHTML = '';
      act.innerHTML = '<div style="width:100%">' + lightCard(ev, false) + ui.sayBtn('This light is ' + colorOf(dash(ev.k)) + (ev.flashing ? ' and flashing' : '') + '. ' + (ev.sym || '') + ' What do you do? ' + order.map(function (i, n) { return 'Choice ' + (n + 1) + ': ' + opts[i][0] + '.'; }).join(' '), 'Read the choices') +
        '<div class="dashemerg-opts">' + order.map(function (i) { return '<button class="dashemerg-opt" data-i="' + i + '"' + (st.wrong[st.order.plan + i] ? ' disabled' : '') + '>' + ui.esc(opts[i][0]) + '</button>'; }).join('') + '</div></div>';
      [].forEach.call(act.querySelectorAll('.dashemerg-opt'), function (b) { b.onclick = function () { choose(ev, opts[+b.dataset.i], +b.dataset.i); }; });
      nextOn([].filter.call(act.querySelectorAll('.dashemerg-opt'), function (b) { return !b.disabled; }));
    }
    var BRAKE2 = [
      [P + ', and don’t drive until the brakes are checked', 'ok', 'The parking brake is off, so the red light means a brake problem: often low brake fluid from a leak. Without fluid the pedal can go to the floor. Pull over safely and get it towed or checked before you drive on.'],
      [S, 'bad', 'The parking brake is off, so this is a real brake problem, maybe a leak. Each stop pushes out more fluid until the pedal goes to the floor.', 'soft'],
      ['Pump some washer fluid into the brakes and keep going', 'bad', 'Never put any other fluid in the brakes. Washer fluid isn’t brake fluid and can wreck the system. And with a leak, the brakes can fail.', 'soft']
    ];
    function choose(ev, o, idx) {
      var d = dash(ev.k), col = colorOf(d), rule = '<span class="dashemerg-rule" style="background:' + RULEBG[col] + '">' + col.toUpperCase() + '</span>' + ui.esc(ev.k === 'airbag' ? AIRBAG_X : ev.k === 'seatbelt' ? SEATBELT_X : RULE[col]);
      if (ev.flashing) rule += ' <b>Flashing check engine = stop driving.</b>';
      act.innerHTML = ''; nextOn([]);
      if (o[1] !== 'meh') step('Watch what happens.');
      if (o[1] === 'brakechk') return parkingBrake(ev);
      if (o[1] === 'bad') {
        st.tries++; st.mistakes++; showStats(); st.wrong[st.order.plan + idx] = 1;
        st.phase = 'anim';
        return consequence(o[3], function () {
          say('<b>✗ ' + ui.esc(o[0]) + ' was the wrong move.</b> ' + ui.esc(o[2]) + '<div class="rightans">' + rule + '</div>', 'bad');
          act.innerHTML = '<button class="btn primary" id="detry">Try again</button>';
          step('Read why, then tap Try again below the picture.'); nextOn([document.getElementById('detry')]);
          document.getElementById('detry').onclick = function () { undo(); ask(ev); };
        });
      }
      /* ok or meh */
      if (!st.tries) st.firstTry++;
      st.log.push([ev, st.tries === 0]);
      if (o[1] === 'meh') {
        st.phase = 'anim';
        say('<b>OK, but not the best move.</b> ' + ui.esc(o[2]) + '<div class="rightans">' + rule + '</div>', '');
        act.innerHTML = '<button class="btn" id="detry">Pick the best answer</button>';
        step('Read why, then tap Pick the best answer.'); nextOn([document.getElementById('detry')]);
        st.log.pop(); if (!st.tries) st.firstTry--; st.tries++; st.wrong[st.order.plan + idx] = 1;
        document.getElementById('detry').onclick = function () { ask(ev); };
        return;
      }
      st.phase = 'anim';
      success(ev, o, function () {
        say('<b>✓ Right.</b> ' + lightCard(ev, true).replace('class="dashemerg-q"', 'class="dashemerg-q" style="margin:6px 0"') + ui.esc(o[2]) + '<div class="rightans">' + rule + '</div>', 'good');
        act.innerHTML = '<button class="btn primary" id="denext">' + (st.i + 1 < ROUND ? 'Next: keep driving 🚗' : 'See my results') + '</button>';
        document.getElementById('denext').onclick = function () { st.i++; st.brakeStage = null; st.order = null; if (st.i >= ROUND) return done(); drive(); };
        nextStep();
      });
    }
    function parkingBrake(ev) {
      var on = Math.random() < 0.4;
      showInset('Parking brake', function (g) {
        mk('rect', { x: 660, y: 950, width: 120, height: 24, rx: 10, fill: '#3a3e4a' }, g);
        var lev = mk('rect', { x: 690, y: 920, width: 190, height: 26, rx: 13, fill: '#6b7080' }, g);
        lev.setAttribute('transform', 'rotate(' + (on ? -22 : 0) + ' 700 934)');
        var t = mk('text', { x: 900, y: 960, class: 'dashemerg-ins' }, g); t.textContent = on ? 'Half on!' : 'All the way off';
        if (on) later(function () { lev.setAttribute('transform', 'rotate(0 700 934)'); t.textContent = 'Released'; lightOn(ev.k, false); sfx.click(); }, 900);
      });
      if (on) {
        if (!st.tries) st.firstTry++;
        st.log.push([ev, st.tries === 0]); st.phase = 'anim';
        later(function () {
          say('<b>✓ Smart: check the easy thing first.</b> The parking brake was still half on. You released it, and the light went off. Driving with it on overheats the rear brakes.' +
            '<div class="rightans"><span class="dashemerg-rule" style="background:' + RULEBG.red + '">RED</span>' + ui.esc(RULE.red) + ' If the brake light stays on with the parking brake off, pull over: it can mean low brake fluid.</div>', 'good');
          act.innerHTML = '<button class="btn primary" id="denext">' + (st.i + 1 < ROUND ? 'Next: keep driving 🚗' : 'See my results') + '</button>';
          document.getElementById('denext').onclick = function () { st.i++; st.brakeStage = null; st.order = null; if (st.i >= ROUND) return done(); drive(); };
          nextStep();
        }, 1300);
        return;
      }
      st.brakeStage = '2';
      var gfc = '<b>✓ Good first check.</b> The parking brake is all the way off, and the light is still on. So it’s a real brake problem.';
      say(gfc, 'good');
      later(function () { ask(ev); say(gfc, 'good'); }, 300);
    }
    function undo() { /* put the car back on the road after a consequence */
      st.fx.innerHTML = ''; st.fxOut.innerHTML = ''; st.puff = null; st.jitter = false; hideInset(); bubble('');
      st.dim.setAttribute('opacity', 0); st.ahead.setAttribute('opacity', 0); st.aheadV = 0;
      st.target = 55; st.speed = 55; st.tempT = 0.45; st.shiftT = 0; st.engineOff = false; st.hazOn = false; signal(false);
      var ev = st.events[st.i]; if (ev.k === 'fuel') { st.fuel = 0.06; st.fuelT = 0.06; }
      if (ev.k === 'highbeam' || ev.k === 'headlight') st.dim.setAttribute('opacity', 0.35);
      allOff(); lightOn(ev.k, true, ev.flashing); if (ev.sym) bubble(ev.sym);
      fb.innerHTML = ''; st.phase = 'decide';
    }
    function pullOver(cb, auto) {
      if (auto) return easeOver(cb);
      st.phase = 'haz'; st.hazCb = cb; st.haz.classList.add('dashemerg-hazwait');
      step('Good choice. Tap the HAZARD button (red triangle) on the dashboard.'); nextOn([st.haz]);
      bubble('Find the hazard button on the dashboard.');
    }
    function hazard() {
      if (!st) return; F.audio();
      if (st.phase === 'haz') {
        st.haz.classList.remove('dashemerg-hazwait'); st.hazOn = true; sfx.click();
        var cb = st.hazCb; st.hazCb = null; st.phase = 'anim';
        step('Hazards on. Easing onto the shoulder…'); nextOn([]);
        return easeOver(cb);
      }
      if (st.hazOn) { st.hazOn = false; signal(false); sfx.click(); return; }
      say('Hazard lights are for when you’re stopped at the side of the road, or there’s danger ahead. Not for normal driving.', '');
    }
    function easeOver(cb) {
      signal(true); bubble(st.hazOn ? 'Hazards flashing… easing onto the shoulder…' : 'Easing onto the shoulder…'); st.shiftT = 420; st.target = 0;
      later(function () { if (!st.hazOn) signal(false); bubble('Stopped on the shoulder. Engine off.'); st.puff = null; st.engineOff = true; F.tone(70, 0.4, 0.15, 'sine'); allOff(); cb(); }, RM ? 600 : 2600);
    }
    function success(ev, o, cb) {
      var p = ev.plan;
      if (/^Pull over|^Slow down, pull over|^Turn off the radio/.test(o[0])) {
        if (p === 'temp') st.tempT = 0.7;
        if (p === 'checkflash') st.jitter = false;
        return pullOver(function () { if (p === 'temp') st.tempT = 0.5; later(cb, 500); });
      }
      if (p === 'seatbelt') { bubble('Click! Everyone is buckled.'); sfx.clip(); lightOn(ev.k, false); return later(cb, 900); }
      if (p === 'fuel') { bubble('Next exit: gas station. Fill ’er up.'); later(function () { st.fuelT = 1; lightOn(ev.k, false); }, 900); return later(cb, 1700); }
      if (p === 'highbeam') { bubble('Click: low beams for the oncoming car.'); sfx.click(); lightOn(ev.k, false); return later(cb, 900); }
      if (p === 'tpms') { bubble('At the gas station: tires filled to the door sticker.'); later(function () { lightOn(ev.k, false); }, 900); return later(cb, 1500); }
      bubble('You keep driving carefully.'); later(cb, 900);
    }

    /* ---------- what happens when you ignore it ---------- */
    function consequence(kind, cb) {
      act.innerHTML = ''; fb.innerHTML = '';
      var D = RM ? 0.35 : 1;
      if (kind === 'seize') {
        bubble('Knock… knock… KNOCK…');
        knockSound(10, 300 * D + 60); st.puff = 'smoke';
        later(function () { F.noise(0.9, 0.8, 500); F.tone(42, 0.9, 0.5, 'sine'); shake(); st.target = 0; st.speed = Math.min(st.speed, 20); allOff(); lightOn('oil', true); lightOn('checkengine', true); bigText('CLUNK! ENGINE SEIZED'); st.engineOff = true; bubble('The engine locked up. It won’t turn at all.'); }, 3200 * D);
        return later(cb, 4600 * D);
      }
      if (kind === 'steam') {
        bubble('The needle hits H…'); st.tempT = 1;
        later(function () { st.puff = 'steam'; F.noise(2.5, 0.25, 7000); bigText('PSSSHHH! OVERHEATED'); st.target = 10; }, 1500 * D);
        later(function () { bubble('Steam pours from under the hood. The engine is cooking.'); }, 2400 * D);
        return later(cb, 3800 * D);
      }
      if (kind === 'cap') {
        easeOver(function () {
          st.engineOff = false;
          st.tempT = 0.95; bubble('You twist the hot radiator cap…'); later(function () { st.puff = 'steam'; F.noise(1.6, 0.6, 8000); flash(); shake(); bigText('BURNS!'); bubble('Boiling coolant sprays out at you.'); later(function () { st.puff = null; }, 2000); }, 900 * D);
        });
        return later(cb, (RM ? 600 : 2600) + 2600 * D);
      }
      if (kind === 'soft') {
        bubble('Traffic is stopping ahead…'); st.ahead.setAttribute('opacity', 1); st.aheadS = 0.15; st.aheadV = 0.25;
        showInset('Brake pedal', function (g) {
          mk('rect', { x: 820, y: 920, width: 120, height: 14, rx: 6, fill: '#3a3e4a' }, g);
          var ped = mk('rect', { x: 700, y: 916, width: 110, height: 38, rx: 10, fill: '#8a8f9c' }, g);
          later(function () { if (!RM) ped.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(26px)' }], { duration: 1200, fill: 'forwards' }); else ped.setAttribute('y', 946); var t = mk('text', { x: 820, y: 975, class: 'dashemerg-ins' }, g); t.textContent = 'To the floor!'; }, 900 * D);
        });
        later(function () { bubble('You press the brake… the pedal sinks to the floor!'); st.target = 45; st.aheadV = 0.6; F.noise(1.2, 0.2, 3000); }, 900 * D);
        later(function () { flash(); shake(); F.noise(0.8, 0.9, 1200); F.tone(60, 0.5, 0.4, 'sine'); bigText('CRUNCH!', 280); st.target = 0; st.speed = 0; st.aheadV = 0; bubble('You hit the car ahead.'); }, 2600 * D);
        return later(cb, 3600 * D);
      }
      if (kind === 'cat') {
        bubble('You keep driving. The engine stumbles…'); st.jitter = true;
        showInset('Under the car', function (g) {
          mk('rect', { x: 640, y: 930, width: 320, height: 18, fill: '#6b7080' }, g);
          var cat = mk('rect', { x: 740, y: 916, width: 120, height: 46, rx: 18, fill: '#7a7f8c' }, g);
          var t = mk('text', { x: 800, y: 984, 'text-anchor': 'middle', class: 'dashemerg-ins', style: 'font-size:18px' }, g); t.textContent = 'catalytic converter';
          later(function () { cat.setAttribute('fill', '#b3341a'); }, 1000 * D);
          later(function () { cat.setAttribute('fill', 'url(#decat)'); t.textContent = 'RED HOT: melting inside'; }, 2100 * D);
        });
        later(function () { bubble('You smell rotten eggs. Power drops.'); st.target = 30; }, 1600 * D);
        later(function () { bigText('CONVERTER RUINED'); F.tone(70, 0.6, 0.3, 'sawtooth'); st.target = 15; }, 2800 * D);
        return later(cb, 4000 * D);
      }
      if (kind === 'die') {
        bubble('The lights get dimmer and dimmer…');
        var k = 0; (function dimmer() { if (k++ > 6) return; st.dim.setAttribute('opacity', 0.25 + k * 0.08); later(dimmer, 350 * D); })();
        later(function () { allOff(); st.target = 0; st.engineOff = true; F.tone(60, 0.7, 0.2, 'sine'); bigText('STALLED'); bubble('The engine died in traffic. Honk! Honk!'); F.tone(440, 0.3, 0.12, 'square'); later(function () { F.tone(415, 0.4, 0.12, 'square'); }, 380); }, 2800 * D);
        return later(cb, 4200 * D);
      }
      if (kind === 'nogas') {
        st.fuelT = 0; bubble('Miles later: sputter… sputter…'); st.jitter = true;
        later(function () { st.jitter = false; st.target = 0; st.engineOff = true; allOff(); bigText('OUT OF GAS'); bubble('Stuck on the highway shoulder.'); }, 2200 * D);
        return later(cb, 3400 * D);
      }
      if (kind === 'flat') {
        bubble('Flap… flap… flap… the car pulls to one side.');
        for (var i = 0; i < 8; i++) (function (i) { later(function () { F.noise(0.08, 0.3, 900); st.shiftT = (i % 2 ? -1 : 1) * 30; }, i * 260 * D); })(i);
        later(function () { st.target = 0; st.shiftT = 420; bigText('FLAT TIRE'); }, 2200 * D);
        return later(cb, 3400 * D);
      }
      cb();
    }

    function done() {
      clearTimers(); st.phase = 'done'; st.target = 0; bubble('Trip over. Parked.'); allOff();
      step('Read your results, or tap Do it again.');
      var pct = Math.round(st.firstTry / ROUND * 100);
      ui.setBest('sim:dashemerg', pct); if (!st.mistakes && pct === 100) ui.confetti();
      var rows = st.events.map(function (ev) {
        var d = dash(ev.k), ok = st.log.filter(function (l) { return l[0] === ev; })[0];
        var best = ev.plan === 'brake' ? 'Check the parking brake; if it’s off, pull over and get the brakes checked' : PLAN[ev.plan].opts.filter(function (o) { return o[1] === 'ok'; })[0][0];
        return '<tr><td>' + CC.dashSvg(d, 54) + '</td><td><b>' + ui.esc(d[1]) + (ev.flashing ? ' (flashing)' : '') + '</b><br>' + ui.esc(best) + '</td><td>' + (ok && ok[1] ? '✓' : '✗') + '</td></tr>';
      }).join('');
      say('<b>🏁 You got ' + st.firstTry + ' of ' + ROUND + ' right on the first try.</b> Mistakes: ' + st.mistakes + '.' +
        '<div class="rightans"><b>The color rule:</b> RED = serious, stop soon and safely. YELLOW = check soon. GREEN or BLUE = just information. A FLASHING check engine light = stop driving. The exceptions: the red AIRBAG light (the car drives fine, so you can keep driving, but get it fixed right away) and the red SEAT BELT light (just buckle up).</div>' +
        '<table class="dashemerg-tbl">' + rows + '</table>', st.mistakes ? '' : 'good', 'Read');
      act.innerHTML = '<button class="btn primary" id="deagain">Do it again</button>';
      document.getElementById('deagain').onclick = reset;
      nextOn([document.getElementById('deagain')]);
    }
    reset();
  };
})();
