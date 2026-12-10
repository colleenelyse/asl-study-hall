/* asl.cool/carcare: Test-drive detective (2026-12-09). Everything is drawn in code; sounds are made in the browser.
   Driver's view: road, hood, dashboard with a speedometer, a START button, a steering wheel you drag, and GAS / BRAKE pedals you hold.
   6 customer cars a round (random order): belt squeal (start-up + turning), squeal/grind when braking, shaking at highway speed
   (out of balance OR a broken belt inside a tire), pulling to one side (low tire OR alignment), and 2 of 4 smells
   (sweet = coolant, rotten eggs = catalytic converter / fuel, burning plastic = electrical, gas = fuel leak).
   Drive until the symptom shows (sound + a visual sign so it works without sound), stop, then check 3 spots in the shop,
   pick the cause, then pick what to do. Wrong picks play out (belt snaps, can't stop, steam, burns, fire, blowout...),
   then why + the right answer + Try again.
   Class facts: data1.js unit 'road' ("Sounds and smells", "Other roadside problems"); door-sticker and radiator-cap class rules. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'testdrive', unit: 'road', icon: '👂', title: 'Test-drive detective', sub: 'Drive, listen, sniff and feel. Find what is wrong from the clues.' });

  function css() {
    if (document.getElementById('testdrive-css')) return;
    var s = document.createElement('style'); s.id = 'testdrive-css';
    s.textContent =
      '.sim .testdrive-lbl{font:800 24px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
      '.sim .testdrive-dk{font:800 24px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
      '.sim .testdrive-ped{font:900 30px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
      '.sim .testdrive-num{font:800 50px ui-monospace,Menlo,monospace;fill:#e8f6ff;pointer-events:none}' +
      '.sim .testdrive-tick{font:700 24px system-ui,sans-serif;fill:#c9d3e0;pointer-events:none}' +
      '.sim .testdrive-bub{font:700 30px system-ui,sans-serif;fill:#14161f;pointer-events:none}' +
      '.sim .testdrive-big{font:900 72px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke;pointer-events:none}' +
      '.sim .testdrive-snd{font:900 64px system-ui,sans-serif;fill:#ffe14d;stroke:#3a1d00;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
      '.sim .testdrive-head{font:800 26px system-ui,sans-serif;pointer-events:none}' +
      '.sim .testdrive-title{font:800 28px system-ui,sans-serif;fill:#fff6d6;pointer-events:none}' +
      '.sim .testdrive-hit{cursor:pointer}.sim .testdrive-grab{cursor:grab}' +
      '.sim .testdrive-pulse{transform-box:fill-box;transform-origin:center;animation:testdrivepulse .3s ease-in-out infinite alternate}@keyframes testdrivepulse{to{transform:scale(1.08)}}' +
      '.sim .testdrive-float{animation:testdrivefloat 2.2s ease-in-out infinite alternate}@keyframes testdrivefloat{to{transform:translate(0,-14px)}}' +
      '.testdrive-order{background:#fff8e1;color:#2a2210;border-radius:12px;padding:12px 16px;border-left:8px solid #f5c537;font-size:18px;line-height:1.45}' +
      '.testdrive-opts{display:flex;flex-direction:column;gap:8px;width:100%;margin-top:6px}' +
      '.testdrive-opt{text-align:left;padding:12px 14px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:var(--ink);font-weight:700;font-size:17px}' +
      '.testdrive-opt:hover{border-color:var(--purple)}.testdrive-opt:disabled{opacity:.45}' +
      '.testdrive-clues{margin:4px 0 6px;padding-left:22px;font-size:16px}' +
      '.testdrive-tbl{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.testdrive-tbl td{border:1px solid var(--line);padding:5px 8px;vertical-align:top}' +
      '.testdrive-steer{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}' +
      '.testdrive-steer button{min-width:64px;min-height:52px;font:800 20px system-ui,sans-serif;padding:12px 20px;border-radius:12px;border:3px solid var(--line);background:var(--card2);color:var(--ink);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
      '.testdrive-steer button.on{background:#2f6fd6;border-color:#2f6fd6;color:#fff}' +
      '@media (prefers-reduced-motion:reduce){.sim .testdrive-pulse,.sim .testdrive-float{animation:none}}';
    document.head.appendChild(s);
  }

  /* ---------- what each cause looks like (for the "why not" line) ---------- */
  var CAUSE = {
    belt: ['A loose or worn belt', 'A loose or worn belt squeals when you start the car or turn the wheel.'],
    pads: ['Worn brake pads', 'Worn brake pads squeal or grind when you brake.'],
    coolant: ['A coolant leak', 'A coolant leak smells sweet and leaves a green or orange puddle.'],
    cat: ['A catalytic converter or fuel problem', 'A catalytic converter or fuel problem smells like rotten eggs.'],
    elec: ['An electrical problem', 'An electrical problem smells like burning plastic.'],
    fuel: ['A fuel leak', 'A fuel leak smells like gas.'],
    balance: ['Tires out of balance', 'Tires out of balance shake at highway speed, and the wheel wobbles when it spins.'],
    tirebelt: ['A broken belt inside a tire', 'A broken belt inside a tire makes a bump in the tread.'],
    misfire: ['An engine misfire', 'An engine misfire makes the engine run rough, even when it idles.'],
    susp: ['Worn suspension', 'Worn suspension has loose, worn parts under the car.'],
    pressure: ['Low tire pressure', 'One low tire makes the car pull toward that side, and the gauge shows a low number.'],
    align: ['Wheel alignment', 'Bad alignment pulls even when every tire has the right pressure, and it wears one edge of the tires.']
  };

  /* ---------- the customer cars ---------- */
  function makeCases() {
    var side = Math.random() < 0.5 ? 'right' : 'left';
    var C = {
      belt: { trig: 'belt', complaint: 'It squeals when I start it up, and when I turn the wheel.', word: 'SQUEALING',
        sym: 'A high squeal when you start the car and when you turn the wheel.',
        spots: [['belt', 'bad'], ['tire', 'even'], ['pad', 'ok']], cause: 'belt', wrongC: ['pads', 'pressure', 'elec'],
        why: 'The belt is cracked and shiny (glazed). A squeal when starting or turning means a loose or worn belt.',
        acts: [['Have the belt tightened or replaced soon', 'ok', 'A worn, glazed belt slips and squeals. A tight new belt fixes it before it breaks.'],
          ['Ignore it: squeals are normal', 'bad', 'A worn belt can break. The belt spins engine parts (like the alternator, which charges the battery), and they stop working.', 'snap'],
          ['Get new brake pads', 'bad', 'The squeal comes when you start and turn, not when you brake. New pads won’t fix a worn belt, so it keeps wearing until it breaks.', 'snap']],
        fix: 'New belt on. No more squeal.' },
      grind: { trig: 'grind', complaint: 'It squeals and grinds when I put on the brakes.', word: 'GRINDING',
        sym: 'A squeal and a grind every time you brake.',
        spots: [['pad', 'bad'], ['belt', 'ok'], ['tire', 'even']], cause: 'pads', wrongC: ['belt', 'pressure', 'susp'],
        why: 'The brake pads are worn down to 2 mm. A squeal or grind when braking means worn brake pads.',
        acts: [['Get new brake pads now', 'ok', 'Worn pads can’t stop the car well, and metal grinding on metal damages more parts. Replace them right away.'],
          ['Keep driving until the noise stops', 'bad', 'The noise won’t fix itself. The pads keep wearing until the brakes can’t stop the car in time.', 'nostop'],
          ['Turn up the radio so you can’t hear it', 'bad', 'Hiding the noise doesn’t fix the brakes. The pads keep wearing until you can’t stop in time.', 'nostop']],
        fix: 'New brake pads. Quiet, strong stops.' }
    };
    if (Math.random() < 0.5) C.shake = { trig: 'shake', complaint: 'The steering wheel shakes on the highway.', word: 'SHAKING',
      sym: 'The steering wheel shakes at highway speed.',
      spots: [['tire', 'wobble'], ['engine', 'smooth'], ['under', 'susp']], cause: 'balance', wrongC: ['tirebelt', 'misfire', 'susp'],
      why: 'A wheel weight is missing and the wheel wobbles when it spins. Shaking at highway speed plus a wobble means the tires are out of balance.',
      acts: [['Get the tires balanced at a tire shop', 'ok', 'Balancing adds small weights so each wheel spins smoothly. The shaking stops.'],
        ['Ignore it: it only shakes when I go fast', 'bad', 'The shaking keeps pounding the tires and suspension. The tires wear out early and unevenly.', 'wear'],
        ['Add air to all four tires', 'bad', 'Air doesn’t fix balance. The wheel still wobbles, so the car still shakes.', 'stillshake']],
      fix: 'Tires balanced. Smooth at 60 mph.' };
    else C.shake = { trig: 'shake', complaint: 'The steering wheel shakes on the highway.', word: 'SHAKING',
      sym: 'The steering wheel shakes at highway speed.',
      spots: [['tire', 'bulge'], ['engine', 'smooth'], ['under', 'susp']], cause: 'tirebelt', wrongC: ['balance', 'misfire', 'susp'],
      why: 'There is a bump (bulge) in the tread. A broken belt inside the tire makes it shake.',
      acts: [['Put on the spare and replace that tire', 'ok', 'A tire with a broken belt inside is weak and can blow out. Replace it.'],
        ['Keep driving: it’s only a little shake', 'bad', 'The weak spot keeps growing. At highway speed the tire can blow out.', 'blowout'],
        ['Get the tires balanced', 'bad', 'Balancing can’t fix a broken belt inside a tire. The bump stays, and the tire can blow out.', 'blowout']],
      fix: 'New tire on. Smooth at 60 mph.' };
    if (Math.random() < 0.5) C.pull = { trig: 'pull', side: side, low: true, complaint: 'The car pulls to one side.', word: 'PULLING',
      sym: 'When you let go of the wheel, the car drifts to the ' + side + '.',
      spots: [['tire', 'press'], ['pad', 'ok'], ['belt', 'ok']], cause: 'pressure', wrongC: ['align', 'pads', 'belt'],
      why: 'The front ' + side + ' tire has only 22 PSI, and the door sticker says 35. A low tire makes the car pull toward that side.',
      acts: [['Fill it to 35 PSI (the door sticker) and check for a leak', 'ok', 'Fill tires to the pressure on the driver’s door sticker. Check for a nail or a leak so it doesn’t go low again.'],
        ['Fill it to the max PSI printed on the tire’s sidewall', 'bad', 'The sidewall number is the most the tire can hold, not the right pressure. Too much air makes the ride bouncy and gives less grip.', 'hard'],
        ['Just hold the wheel straight and keep driving', 'bad', 'A low tire bends too much, gets hot, wears out, and can go flat.', 'flat']],
      fix: 'Tire filled to 35 PSI. It drives straight.' };
    else C.pull = { trig: 'pull', side: side, complaint: 'The car pulls to one side.', word: 'PULLING',
      sym: 'When you let go of the wheel, the car drifts to the ' + side + '.',
      spots: [['tire', 'align'], ['pad', 'ok'], ['belt', 'ok']], cause: 'align', wrongC: ['pressure', 'pads', 'belt'],
      why: 'All four tires have 35 PSI, but one edge of the tread is worn. Pulling with the right pressure means the alignment is off.',
      acts: [['Get a wheel alignment at a shop', 'ok', 'An alignment sets the wheels to point straight again. The pull stops and the tires wear evenly.'],
        ['Just hold the wheel straight and keep driving', 'bad', 'The tires keep scrubbing sideways and wear out on one edge.', 'wear'],
        ['Add more air to the tires', 'bad', 'The pressure is already right (35 PSI). More air won’t straighten the wheels, so it still pulls.', 'stillpull']],
      fix: 'Wheels aligned. It drives straight.' };
    var SM = {
      sweet: { trig: 'smell', smell: 'Sweet, like syrup', tint: '#cfeedd', complaint: 'I smell something sweet while I drive.', word: 'SMELLING SWEET',
        sym: 'A sweet smell, like syrup.',
        spots: [['under', 'green'], ['coolant', 'low'], ['wiring', 'ok']], cause: 'coolant', wrongC: ['fuel', 'elec', 'cat'],
        why: 'There is a green puddle under the car and the coolant tank is low. A sweet smell means a coolant leak.',
        acts: [['Get the leak fixed soon and watch the temp gauge', 'ok', 'Fix the leak before the coolant runs low. If the engine starts to overheat, pull over.'],
          ['Ignore it: a sweet smell is nothing to worry about', 'bad', 'Coolant keeps leaking out. When it runs low, the engine overheats.', 'steam'],
          ['Open the radiator cap right away to look', 'bad', 'Never open the radiator cap on a hot engine. The coolant is under pressure and can spray out and burn you.', 'burn']],
        fix: 'Leak fixed and coolant filled.' },
      egg: { trig: 'smell', smell: 'Rotten eggs', tint: '#e6e8b8', complaint: 'It smells like rotten eggs when I drive.', word: 'SMELLING BAD',
        sym: 'A rotten-egg smell.',
        spots: [['exhaust', 'egg'], ['coolant', 'ok'], ['wiring', 'ok']], cause: 'cat', wrongC: ['coolant', 'elec', 'belt'],
        why: 'The smell is strongest at the exhaust. Rotten eggs means a catalytic converter or fuel problem.',
        acts: [['Have the exhaust and fuel system checked soon', 'ok', 'Get it checked soon, before a small problem gets expensive.'],
          ['Ignore it: just roll the windows down', 'bad', 'The problem gets worse. A ruined catalytic converter is an expensive part to replace.', 'cat'],
          ['Add coolant and keep driving like normal', 'bad', 'Coolant smells sweet, not like rotten eggs. Adding it fixes nothing, and the real problem gets worse.', 'cat']],
        fix: 'Checked and fixed. The smell is gone.' },
      plastic: { trig: 'smell', smell: 'Burning plastic', tint: '#c9c4cf', complaint: 'I smell burning plastic inside the car.', word: 'SMELLING BURNT',
        sym: 'A burning-plastic smell.',
        spots: [['wiring', 'melt'], ['coolant', 'ok'], ['exhaust', 'ok']], cause: 'elec', wrongC: ['coolant', 'pads', 'cat'],
        why: 'A wire’s plastic covering is melted. Burning plastic means an electrical problem.',
        acts: [['Pull over, turn the car off, and get it checked', 'ok', 'Wires or parts are getting too hot. Turning the car off stops the heat before it can start a fire.'],
          ['Keep driving with the windows open', 'bad', 'The wires keep heating up. Melting wires can start a fire.', 'smoke'],
          ['Spray water into the dashboard vents', 'bad', 'Never put water on an electrical problem or an electrical fire. Water carries electricity: it shorts out more parts and can shock you.', 'zap']],
        fix: 'Wiring repaired. No more smell.' },
      gas: { trig: 'smell', smell: 'Gasoline', tint: '#d9e6f2', complaint: 'I smell gas when I drive.', word: 'LEAKING',
        sym: 'A gasoline smell.',
        spots: [['under', 'gas'], ['exhaust', 'ok'], ['coolant', 'ok']], cause: 'fuel', wrongC: ['coolant', 'cat', 'elec'],
        why: 'Gas is dripping from the fuel line. A gas smell means a fuel leak, and that is dangerous.',
        acts: [['Pull over, shut it off, get out, and call for help', 'ok', 'Gas can catch fire from a spark or a hot engine. Stop, get away from the car, and have it towed.'],
          ['Drive to a gas station and fill the tank up', 'bad', 'A fuel leak near a hot engine can start a fire. Never keep driving when you smell gas.', 'fire'],
          ['Keep driving with all the windows rolled down', 'bad', 'Fresh air doesn’t stop the leak. Gas dripping near the hot engine or exhaust can catch fire.', 'fire']],
        fix: 'Towed to the shop. Fuel line replaced.' }
    };
    var smells = shuffle(['sweet', 'egg', 'plastic', 'gas']).slice(0, 2);
    var list = [C.belt, C.grind, C.shake, C.pull, SM[smells[0]], SM[smells[1]]];
    list.forEach(function (c) { c.choices = shuffle([c.cause].concat(c.wrongC)); c.actOrder = shuffle([0, 1, 2]); });
    return shuffle(list);
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  CC.sims.testdrive = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var HZ = 220, RB = 620, ROUND = 6;
    var WC = [440, 880], WR = 230, SC = [905, 800], SR = 140;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="tdstep"></div><div class="simstats" id="tdstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="tdsvg" viewBox="0 0 1600 1000" aria-label="Driver’s view with a steering wheel, speedometer, START button, and gas and brake pedals"></svg></div>' +
      '<div class="testdrive-steer" role="group" aria-label="Steering buttons"><button type="button" id="tdsl" aria-label="Steer left (hold)">◀ Steer left</button><button type="button" id="tdsr" aria-label="Steer right (hold)">Steer right ▶</button></div>' +
      '<div id="tdfb" class="simfb"></div><div class="actions" id="tdact"></div>';
    var svg = document.getElementById('tdsvg'), stepEl = document.getElementById('tdstep'), fb = document.getElementById('tdfb'),
      act = document.getElementById('tdact'), stats = document.getElementById('tdstats'), wrap = svg.parentNode;
    var st = null, S = {}, timers = [], snd = {}, gen = 0;
    var IN = { gas: false, brake: false, key: 0, drag: null, hold: 0 };
    /* hold-to-steer buttons (for anyone who can't drag the wheel) */
    [['tdsl', -1], ['tdsr', 1]].forEach(function (p) {
      var e = document.getElementById(p[0]);
      e.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { e.setPointerCapture(ev.pointerId); } catch (x) {} F.audio(); IN.hold = p[1]; e.classList.add('on'); });
      var up = function () { if (IN.hold === p[1]) IN.hold = 0; e.classList.remove('on'); };
      e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); e.addEventListener('lostpointercapture', up);
      e.addEventListener('contextmenu', function (x) { x.preventDefault(); });
      e.addEventListener('keydown', function (x) { if ((x.key === 'Enter' || x.key === ' ') && !x.repeat) { x.preventDefault(); x.stopPropagation(); IN.hold = p[1]; e.classList.add('on'); } });
      e.addEventListener('keyup', function (x) { if (x.key === 'Enter' || x.key === ' ') { x.preventDefault(); x.stopPropagation(); up(); } });
    });

    function alive() { return svg.isConnected; }
    function later(fn, ms) { var t = setTimeout(function () { if (alive()) fn(); }, ms); timers.push(t); return t; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h).replace(/<div/g, ' <div').replace(/<li/g, ' <li').replace(/<br>/g, '. '); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
    function say(html, kind, label) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(plain(html), label || 'Read'); }
    function step(m, els) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); if (els !== undefined) nextOn(els); }
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    function byId(id) { return document.getElementById(id); }
    function showStats() { if (st) stats.innerHTML = '<span>Car ' + Math.min(st.i + 1, ROUND) + ' of ' + ROUND + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function T(p, x, y, s, cls, anchor, extra) { var a = { x: x, y: y, class: cls, 'text-anchor': anchor || 'middle' }; for (var k in extra || {}) a[k] = extra[k]; var t = mk('text', a, p); t.textContent = s; return t; }
    function pill(p, x, y, s, bg, cls, w) { var g = mk('g', {}, p), wd = w || (s.length * 14 + 36); mk('rect', { x: x - wd / 2, y: y - 30, width: wd, height: 44, rx: 22, fill: bg || 'rgba(12,14,22,.85)' }, g); T(g, x, y, s, cls || 'testdrive-lbl'); return g; }
    function shake() { if (RM) return; wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    function flash() { if (RM) return; var f = document.createElement('div'); f.className = 'simflash'; wrap.appendChild(f); setTimeout(function () { f.remove(); }, 700); }
    function bigText(t, y, fill) {
      var e = T(S.fx, 800, y || 330, t, 'testdrive-big'); if (fill) e.style.fill = fill;
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
      if (!RM && e.animate) e.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.5 }, { transform: 'scale(1)', opacity: 1 }], { duration: 500, fill: 'forwards' });
      return e;
    }
    function bubble(t) { if (!t) return S.bub.setAttribute('opacity', 0); S.bubT.textContent = t; var w = Math.min(1540, 70 + t.length * 15.5); S.bubR.setAttribute('x', 800 - w / 2); S.bubR.setAttribute('width', w); S.bub.setAttribute('opacity', 1); }

    /* ---------- sound loops (Web Audio), always paired with a visual sign ---------- */
    function oscLoop(type, freq, vib, vibHz) {
      var a = F.audio(); if (!a) return null;
      var o = a.createOscillator(); o.type = type; o.frequency.value = freq;
      var g = a.createGain(), l = null; g.gain.value = 0;
      if (vib) { l = a.createOscillator(); l.frequency.value = vibHz; var lg = a.createGain(); lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(); }
      o.connect(g); g.connect(a.destination); o.start();
      return { set: function (v) { g.gain.setTargetAtTime(v, a.currentTime, 0.04); }, f: function (v) { o.frequency.setTargetAtTime(v, a.currentTime, 0.1); }, stop: function () { try { o.stop(); if (l) l.stop(); } catch (e) {} } };
    }
    function noiseLoop(type, freq, q) {
      var a = F.audio(); if (!a) return null;
      var n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var src = a.createBufferSource(); src.buffer = buf; src.loop = true;
      var fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = freq; if (q) fl.Q.value = q;
      var g = a.createGain(); g.gain.value = 0;
      src.connect(fl); fl.connect(g); g.connect(a.destination); src.start();
      return { set: function (v) { g.gain.setTargetAtTime(v, a.currentTime, 0.04); }, f: function () {}, stop: function () { try { src.stop(); } catch (e) {} } };
    }
    function sounds() {
      if (snd.eng || !F.audio()) return;
      snd.eng = oscLoop('sawtooth', 45); snd.eng2 = noiseLoop('lowpass', 260);
      snd.sq = oscLoop('sine', 2900, 140, 9); snd.sq2 = oscLoop('square', 1450, 60, 9);
      snd.gr = noiseLoop('bandpass', 190, 0.9); snd.gr2 = oscLoop('sawtooth', 52);
      snd.sh = noiseLoop('lowpass', 140);
    }
    function sndSet(k, v) { if (snd[k]) snd[k].set(v); }
    function killSounds() { for (var k in snd) if (snd[k]) snd[k].stop(); snd = {}; }

    /* ---------- the driver's view ---------- */
    function build() {
      svg.innerHTML = ''; S = {};
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="tdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb6e8"/><stop offset="1" stop-color="#d7e9f5"/></linearGradient>' +
        '<linearGradient id="tddash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d313b"/><stop offset="1" stop-color="#14161c"/></linearGradient>' +
        '<linearGradient id="tdhood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7fb8"/><stop offset="1" stop-color="#22406a"/></linearGradient>' +
        '<linearGradient id="tdrain" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff5ad1"/><stop offset=".33" stop-color="#ffd23c"/><stop offset=".66" stop-color="#3ecf8e"/><stop offset="1" stop-color="#4a9bff"/></linearGradient>' +
        '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>';
      /* outside */
      mk('rect', { x: 0, y: 0, width: 1600, height: HZ, fill: 'url(#tdsky)' }, svg);
      mk('rect', { x: 0, y: HZ, width: 1600, height: 800 - HZ, fill: '#7fa65a' }, svg);
      [[120, 210], [430, 160], [1150, 190], [1430, 230]].forEach(function (h) { mk('ellipse', { cx: h[0], cy: HZ, rx: h[1], ry: h[1] * 0.25, fill: '#6b9550' }, svg); });
      S.world = mk('g', {}, svg);
      S.road = mk('polygon', { fill: '#4a4d55' }, S.world);
      S.edgeL = mk('polygon', { fill: '#f2f2f2' }, S.world);
      S.edgeR = mk('polygon', { fill: '#f2f2f2' }, S.world);
      S.dashes = []; for (var i = 0; i < 9; i++) S.dashes.push({ s: i / 9, el: mk('polygon', { fill: '#ffd23c' }, S.world) });
      S.posts = []; for (var j = 0; j < 6; j++) S.posts.push({ s: j / 6, l: mk('rect', { fill: '#e8e8e8' }, S.world), r: mk('rect', { fill: '#e8e8e8' }, S.world) });
      S.ahead = mk('g', { opacity: 0 }, S.world);
      mk('rect', { x: -90, y: -60, width: 180, height: 80, rx: 18, fill: '#b23a3a' }, S.ahead);
      mk('rect', { x: -70, y: -100, width: 140, height: 50, rx: 14, fill: '#8f2c2c' }, S.ahead);
      mk('rect', { x: -60, y: -94, width: 120, height: 36, rx: 8, fill: '#2a3340' }, S.ahead);
      mk('rect', { x: -84, y: -40, width: 34, height: 16, rx: 4, fill: '#ff2020' }, S.ahead);
      mk('rect', { x: 50, y: -40, width: 34, height: 16, rx: 4, fill: '#ff2020' }, S.ahead);
      mk('rect', { x: -96, y: 12, width: 192, height: 16, rx: 6, fill: '#2a2a2a' }, S.ahead);
      /* hood */
      S.hood = mk('g', {}, svg);
      mk('path', { d: 'M90 650 Q800 390 1510 650 Z', fill: 'url(#tdhood)' }, S.hood);
      mk('path', { d: 'M480 590 Q800 470 1120 590', fill: 'none', stroke: 'rgba(255,255,255,.25)', 'stroke-width': 5 }, S.hood);
      S.fxOut = mk('g', {}, svg); /* steam and smoke from the hood */
      /* windshield frame + mirror */
      mk('path', { d: 'M0 0 H1600 V40 Q800 12 0 40 Z', fill: '#191b22' }, svg);
      mk('path', { d: 'M0 0 L110 40 L0 420 Z', fill: '#191b22' }, svg);
      mk('path', { d: 'M1600 0 L1490 40 L1600 420 Z', fill: '#191b22' }, svg);
      mk('rect', { x: 690, y: 28, width: 220, height: 56, rx: 16, fill: '#24262e', stroke: '#0e0f13', 'stroke-width': 6 }, svg);
      mk('rect', { x: 700, y: 38, width: 200, height: 36, rx: 10, fill: '#8fb5d6' }, svg);
      /* symptom signs (over the windshield) */
      S.sym = mk('g', {}, svg);
      S.snd = mk('g', { opacity: 0 }, S.sym);
      var sndIn = mk('g', { class: RM ? '' : 'testdrive-pulse' }, S.snd);
      mk('rect', { x: 520, y: 330, width: 560, height: 110, rx: 30, fill: 'rgba(20,16,10,.78)', stroke: '#ffcf33', 'stroke-width': 4 }, sndIn);
      [0, 1, 2].forEach(function (k) {
        mk('path', { d: 'M' + (600 - k * 22) + ' ' + (355 - k * 10) + ' Q' + (575 - k * 30) + ' 385 ' + (600 - k * 22) + ' ' + (415 + k * 10), fill: 'none', stroke: '#ffcf33', 'stroke-width': 7, 'stroke-linecap': 'round' }, sndIn);
        mk('path', { d: 'M' + (1000 + k * 22) + ' ' + (355 - k * 10) + ' Q' + (1025 + k * 30) + ' 385 ' + (1000 + k * 22) + ' ' + (415 + k * 10), fill: 'none', stroke: '#ffcf33', 'stroke-width': 7, 'stroke-linecap': 'round' }, sndIn);
      });
      S.sndT = T(sndIn, 800, 408, 'EEEEEE!', 'testdrive-snd');
      S.drift = pill(S.sym, 800, 380, 'DRIFTING ▶', '#b8322a', 'testdrive-lbl', 260); S.drift.setAttribute('opacity', 0);
      S.shk = mk('g', { opacity: 0 }, S.sym);
      pill(S.shk, WC[0], 560, '〰 SHAKING 〰', '#b8322a', 'testdrive-lbl', 280);
      /* smell cloud */
      S.cloud = mk('g', { opacity: 0, class: 'testdrive-hit', role: 'button', tabindex: 0, 'aria-label': 'Smell cloud: tap to sniff' }, svg);
      var cin = mk('g', { class: RM ? '' : 'testdrive-float' }, S.cloud);
      S.puffs = [[680, 400, 70], [770, 370, 90], [870, 385, 80], [950, 410, 60], [740, 440, 60], [860, 445, 70]].map(function (p) { return mk('circle', { cx: p[0], cy: p[1], r: p[2], fill: '#e9edf2', opacity: 0.85 }, cin); });
      S.cloudL = pill(cin, 815, 425, '👃 Tap to sniff', 'rgba(12,14,22,.85)', 'testdrive-lbl', 330);
      S.cloud.addEventListener('click', sniff);
      S.cloud.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sniff(); } });
      /* dashboard */
      mk('path', { d: 'M0 620 Q800 560 1600 620 V1000 H0 Z', fill: 'url(#tddash)' }, svg);
      mk('path', { d: 'M0 620 Q800 560 1600 620', fill: 'none', stroke: '#3c414e', 'stroke-width': 8 }, svg);
      S.vent = [mk('rect', { x: 160, y: 640, width: 110, height: 40, rx: 10, fill: '#0c0d12' }, svg), mk('rect', { x: 1360, y: 640, width: 110, height: 40, rx: 10, fill: '#0c0d12' }, svg)];
      speedo(); startBtn(); pedals(); wheel();
      S.bub = mk('g', { opacity: 0 }, svg);
      S.bubR = mk('rect', { x: 300, y: 96, width: 1000, height: 64, rx: 32, fill: '#fff8d6', stroke: '#d9b84a', 'stroke-width': 4 }, S.bub);
      S.bubT = T(S.bub, 800, 139, '', 'testdrive-bub');
      shop();
      S.fx = mk('g', {}, svg);
    }
    function arcPt(cx, cy, r, deg) { var a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
    function speedo() {
      var g = mk('g', {}, svg), cx = SC[0], cy = SC[1], r = SR;
      mk('circle', { cx: cx, cy: cy, r: r + 14, fill: '#0b0d12', stroke: '#697581', 'stroke-width': 5 }, g);
      for (var v = 0; v <= 80; v += 10) {
        var d = -125 + 250 * v / 80, a = arcPt(cx, cy, r - 4, d), b = arcPt(cx, cy, r - (v % 20 ? 20 : 30), d);
        mk('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#c9d3e0', 'stroke-width': v % 20 ? 3 : 5 }, g);
        if (v % 20 === 0) { var t = arcPt(cx, cy, r - 56, d); T(g, t[0], t[1] + 9, String(v), 'testdrive-tick'); }
      }
      S.needle = mk('line', { x1: cx, y1: cy, x2: cx, y2: cy - r + 26, stroke: '#ff463e', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      mk('circle', { cx: cx, cy: cy, r: 12, fill: '#8e9aa8' }, g);
      S.spd = T(g, cx, cy + 74, '0', 'testdrive-num');
      T(g, cx, cy + 108, 'MPH', 'testdrive-tick');
    }
    function startBtn() {
      S.start = mk('g', { class: 'testdrive-hit', role: 'button', tabindex: 0, 'aria-label': 'START button' }, svg);
      mk('circle', { cx: 1140, cy: 700, r: 62, fill: '#2a2d36', stroke: '#8e9aa8', 'stroke-width': 5 }, S.start);
      S.startC = mk('circle', { cx: 1140, cy: 700, r: 48, fill: '#b8322a' }, S.start);
      S.startT = T(S.start, 1140, 709, 'START', 'testdrive-lbl');
      S.start.addEventListener('click', startEngine);
      S.start.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); startEngine(); } });
    }
    function pedals() {
      function pedal(id, x, y, w, h, label, color) {
        var g = mk('g', { class: 'testdrive-hit', role: 'button', 'aria-label': label + ' pedal: hold it' }, svg), inner = mk('g', {}, g);
        mk('rect', { x: x - 6, y: y - 6, width: w + 12, height: h + 12, rx: 22, fill: 'rgba(0,0,0,.001)' }, g);
        var r = mk('rect', { x: x, y: y, width: w, height: h, rx: 18, fill: color, stroke: '#0c0d12', 'stroke-width': 5 }, inner);
        for (var k = 0; k < 4; k++) mk('rect', { x: x + 16, y: y + 70 + k * 26, width: w - 32, height: 10, rx: 5, fill: 'rgba(0,0,0,.3)' }, inner);
        T(inner, x + w / 2, y + 48, label, 'testdrive-ped');
        T(g, x + w / 2, y + h + 8 > 990 ? y - 14 : y + h + 34, 'hold', 'testdrive-tick');
        var p = { g: g, inner: inner, r: r, color: color };
        var down = function (ev) { ev.preventDefault(); try { g.setPointerCapture(ev.pointerId); } catch (e) {} F.audio(); IN[id] = true; press(); if (st && st.phase === 'start') say('Start the engine first: tap the glowing START button.', ''); };
        var up = function () { IN[id] = false; press(); };
        g.addEventListener('pointerdown', down); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up); g.addEventListener('lostpointercapture', up);
        g.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        return p;
      }
      S.brake = pedal('brake', 1230, 770, 160, 170, 'BRAKE', '#5a5f6c');
      S.gas = pedal('gas', 1430, 740, 120, 200, 'GAS', '#5a5f6c');
    }
    function press() {
      [['brake', S.brake], ['gas', S.gas]].forEach(function (p) {
        var on = IN[p[0]] || (p[0] === 'brake' && IN.key2 === 'b') || (p[0] === 'gas' && IN.key2 === 'g');
        p[1].inner.setAttribute('transform', on ? 'translate(0,12)' : ''); p[1].r.setAttribute('fill', on ? (p[0] === 'gas' ? '#2f8a57' : '#b8322a') : p[1].color);
      });
    }
    function wheel() {
      var c = WC, g = mk('g', { class: 'testdrive-grab', role: 'slider', 'aria-label': 'Steering wheel: drag to turn' }, svg);
      S.wheelG = g; S.wheelRot = mk('g', {}, g);
      mk('circle', { cx: c[0], cy: c[1], r: WR + 24, fill: 'rgba(0,0,0,.001)' }, g); /* hit area (the wheel has a hole) */
      mk('circle', { cx: c[0], cy: c[1], r: WR, fill: 'none', stroke: '#15161b', 'stroke-width': 44 }, S.wheelRot);
      mk('circle', { cx: c[0], cy: c[1], r: WR, fill: 'none', stroke: '#2c2f38', 'stroke-width': 30 }, S.wheelRot);
      mk('rect', { x: c[0] - 14, y: c[1] - WR - 22, width: 28, height: 44, rx: 6, fill: '#c9a227' }, S.wheelRot); /* top marker */
      [[-WR + 10, 0], [WR - 10, 0], [0, WR - 10]].forEach(function (p) { mk('line', { x1: c[0], y1: c[1], x2: c[0] + p[0], y2: c[1] + p[1], stroke: '#2c2f38', 'stroke-width': 40, 'stroke-linecap': 'round' }, S.wheelRot); });
      mk('circle', { cx: c[0], cy: c[1], r: 84, fill: '#23262e', stroke: '#3d414c', 'stroke-width': 6 }, S.wheelRot);
      T(S.wheelRot, c[0], c[1] - 6, 'DRAG', 'testdrive-lbl');
      T(S.wheelRot, c[0], c[1] + 24, 'TO STEER', 'testdrive-lbl');
      function ang(ev) { var p = toSvg(ev); return Math.atan2(p.y - c[1], p.x - c[0]) * 180 / Math.PI; }
      g.addEventListener('pointerdown', function (ev) { ev.preventDefault(); try { g.setPointerCapture(ev.pointerId); } catch (e) {} F.audio(); IN.drag = { a: ang(ev), w: st.wheelA }; });
      g.addEventListener('pointermove', function (ev) {
        if (!IN.drag) return;
        var d = ang(ev) - IN.drag.a; while (d > 180) d -= 360; while (d < -180) d += 360;
        st.wheelA = Math.max(-120, Math.min(120, IN.drag.w + d));
        if (Math.abs(d) > 150) IN.drag = { a: ang(ev), w: st.wheelA };
      });
      var up = function () { IN.drag = null; };
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up); g.addEventListener('lostpointercapture', up);
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function onKey(ev) {
      if (!alive()) { document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey); return; }
      var down = ev.type === 'keydown', k = ev.key;
      if (!driving() && down) return;
      if (k === 'ArrowUp' || k === 'ArrowDown' || k === ' ') { if (ev.target && /INPUT|BUTTON|TEXTAREA/.test(ev.target.tagName) && k === ' ') return; ev.preventDefault(); IN.key2 = down ? (k === 'ArrowUp' ? 'g' : 'b') : ''; press(); }
      else if (k === 'ArrowLeft' || k === 'ArrowRight') { ev.preventDefault(); IN.key = down ? (k === 'ArrowLeft' ? -1 : 1) : 0; }
    }
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onKey);
    function gasOn() { return IN.gas || IN.key2 === 'g'; }
    function brakeOn() { return IN.brake || IN.key2 === 'b'; }
    function steering() { return !!IN.drag || IN.key !== 0 || IN.hold !== 0; }

    /* ---------- the shop (inspection) ---------- */
    var SPOTS = {
      belt: [1000, 470, 'Belt'], coolant: [820, 470, 'Coolant tank'], wiring: [1000, 470, 'Wiring'], engine: [910, 470, 'Engine'],
      tire: [280, 700, 'Tires'], pad: [860, 700, 'Brake pads'], under: [570, 800, 'Under the car'], exhaust: [100, 690, 'Tailpipe']
    };
    function shop() {
      S.shop = mk('g', { display: 'none' }, svg);
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#cfd6df' }, S.shop);
      mk('rect', { x: 0, y: 790, width: 1600, height: 210, fill: '#8d949e' }, S.shop);
      for (var i = 0; i < 9; i++) mk('line', { x1: i * 200, y1: 790, x2: i * 200 - 80, y2: 1000, stroke: '#7b828c', 'stroke-width': 3 }, S.shop);
      T(S.shop, 540, 70, 'THE SHOP: check the car', 'testdrive-dk', 'middle', { style: 'font-size:34px' });
      /* car, side view, facing right, hood up */
      var c = mk('g', {}, S.shop);
      mk('path', { d: 'M90 720 L90 610 Q100 570 160 560 L330 548 L440 430 Q460 410 500 410 L700 410 Q740 410 770 440 L800 470 L800 560 L1020 575 Q1060 585 1060 630 L1060 720 Z', fill: '#3a6ea5', stroke: '#22406a', 'stroke-width': 5 }, c);
      mk('path', { d: 'M360 548 L455 440 L560 440 L560 548 Z', fill: '#bcd6ee' }, c);
      mk('path', { d: 'M590 548 L590 440 L695 440 Q725 440 745 465 L770 548 Z', fill: '#bcd6ee' }, c);
      mk('rect', { x: 780, y: 410, width: 270, height: 160, rx: 14, fill: '#2a2d36' }, c); /* engine bay */
      mk('rect', { x: 850, y: 440, width: 130, height: 90, rx: 8, fill: '#4a4f5c' }, c);
      mk('line', { x1: 790, y1: 410, x2: 1010, y2: 250, stroke: '#3a6ea5', 'stroke-width': 26, 'stroke-linecap': 'round' }, c); /* hood up */
      mk('line', { x1: 1000, y1: 262, x2: 1040, y2: 410, stroke: '#9aa2ad', 'stroke-width': 6 }, c);
      mk('rect', { x: 40, y: 700, width: 70, height: 20, rx: 8, fill: '#6b7080' }, c); /* tailpipe */
      [280, 860].forEach(function (x) { mk('circle', { cx: x, cy: 720, r: 92, fill: '#17181d' }, c); mk('circle', { cx: x, cy: 720, r: 50, fill: '#9aa2ad' }, c); mk('circle', { cx: x, cy: 720, r: 14, fill: '#5a5f6c' }, c); });
      S.spotL = mk('g', {}, S.shop);
      /* clue panel */
      mk('rect', { x: 1080, y: 40, width: 500, height: 660, rx: 20, fill: '#14161f', stroke: '#697581', 'stroke-width': 4 }, S.shop);
      S.panT = T(S.shop, 1330, 88, 'CLUE', 'testdrive-title');
      S.pan = mk('g', { transform: 'translate(1080,110)' }, S.shop);
      S.panH = T(S.shop, 1330, 672, '', 'testdrive-head');
      mk('rect', { x: 1080, y: 720, width: 500, height: 260, rx: 20, fill: '#fff8e1', stroke: '#d9b84a', 'stroke-width': 4 }, S.shop);
      T(S.shop, 1110, 762, 'CLUES FOUND', 'testdrive-dk', 'start');
      S.list = mk('g', {}, S.shop);
    }
    function showShop(on) { S.shop.setAttribute('display', on ? '' : 'none'); }
    function setPanel(title, head, good, draw) {
      S.pan.innerHTML = ''; S.panT.textContent = title; S.panH.textContent = head; S.panH.style.fill = good ? '#7be0a8' : '#ff8a80';
      if (draw) draw(S.pan);
    }

    /* clue drawings, panel coordinates: 500 wide, about 520 tall */
    var CLUE = {
      belt: {
        bad: ['Cracked and shiny (glazed)', 'The belt is cracked and shiny (glazed). A worn belt slips and squeals.'],
        ok: ['Belt looks good', 'The belt is tight, with no cracks.']
      },
      pad: {
        bad: ['Pads: only 2 mm left', 'The brake pads are worn down to 2 mm. New pads are about 10 mm thick.'],
        ok: ['Pads: 8 mm, plenty left', 'The brake pads are 8 mm thick. They’re fine.']
      },
      tire: {
        even: ['All 4 tires: 35 PSI', 'All four tires have 35 PSI, the door sticker number. Good.'],
        press: ['One tire: 22 PSI (should be 35)', ''],
        align: ['35 PSI, but one edge worn', 'All four tires have 35 PSI, but one edge of the tread is worn smooth.'],
        wobble: ['Wobbles: a weight is missing', 'When the wheel spins, it wobbles. A small wheel weight fell off.'],
        bulge: ['A bump in the tread', 'There’s a bump (bulge) in the tread. Something inside the tire broke.']
      },
      under: {
        green: ['Green puddle, smells sweet', 'There’s a green puddle under the engine. It smells sweet.'],
        gas: ['Gas dripping from the fuel line', 'Gas is dripping from the fuel line. The puddle has a rainbow shine.'],
        susp: ['Suspension: tight, not worn', 'The springs and shocks are tight and not worn.']
      },
      coolant: {
        low: ['Coolant is below MIN', 'The coolant tank is below the MIN line.'],
        ok: ['Coolant is between MIN and MAX', 'The coolant level is between MIN and MAX. Good.']
      },
      wiring: {
        melt: ['Melted wire covering', 'A wire’s plastic covering is melted and black.'],
        ok: ['Wires look fine', 'The wires look clean. Nothing melted.']
      },
      exhaust: {
        egg: ['Egg smell strongest at exhaust', 'The rotten-egg smell is strongest at the exhaust, by the catalytic converter.'],
        ok: ['No smell at the tailpipe', 'No odd smell at the tailpipe.']
      },
      engine: { smooth: ['Idles smooth: no misfire', 'The engine idles smoothly. No rough running, so no misfire.'] }
    };
    function drawClue(spot, v, g, c) {
      var i;
      if (spot === 'belt') {
        mk('circle', { cx: 150, cy: 230, r: 80, fill: '#6b7080', stroke: '#9aa2ad', 'stroke-width': 6 }, g);
        mk('circle', { cx: 370, cy: 140, r: 55, fill: '#6b7080', stroke: '#9aa2ad', 'stroke-width': 6 }, g);
        mk('circle', { cx: 350, cy: 360, r: 50, fill: '#6b7080', stroke: '#9aa2ad', 'stroke-width': 6 }, g);
        var bp = 'M140 150 L365 85 Q430 80 425 150 L400 360 Q395 412 340 410 L150 310 Q70 290 72 220 Q78 150 140 150 Z';
        mk('path', { d: bp, fill: 'none', stroke: '#1d1e22', 'stroke-width': 26, 'stroke-linejoin': 'round' }, g);
        if (v === 'bad') {
          mk('path', { d: bp, fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 6, 'stroke-dasharray': '60 30' }, g);
          [[220, 125], [280, 108], [412, 230], [405, 290], [250, 363], [190, 332]].forEach(function (p) { mk('line', { x1: p[0] - 9, y1: p[1] - 9, x2: p[0] + 9, y2: p[1] + 9, stroke: '#e8e2d4', 'stroke-width': 4 }, g); });
          T(g, 250, 230, 'shiny + cracks', 'testdrive-lbl');
        } else mk('path', { d: bp, fill: 'none', stroke: '#3a3c44', 'stroke-width': 4, 'stroke-dasharray': '10 10' }, g);
      } else if (spot === 'pad') {
        var L = v === 'bad' ? 10 : 42;
        mk('rect', { x: 120, y: 40, width: 40, height: 420, rx: 6, fill: '#9aa2ad' }, g); T(g, 140, 490, 'rotor', 'testdrive-lbl');
        mk('rect', { x: 162, y: 110, width: L, height: 280, fill: v === 'bad' ? '#7a5a3a' : '#a0784c' }, g);
        mk('rect', { x: 162 + L, y: 90, width: 26, height: 320, fill: '#3a3d46' }, g);
        mk('rect', { x: 162, y: 110, width: 52, height: 280, fill: 'none', stroke: '#ffd23c', 'stroke-width': 3, 'stroke-dasharray': '10 8' }, g);
        T(g, 310, 160, 'new pad: 10 mm', 'testdrive-lbl', 'start', { style: 'fill:#ffd23c' });
        T(g, 310, 260, 'this pad:', 'testdrive-lbl', 'start');
        T(g, 310, 300, v === 'bad' ? '2 mm' : '8 mm', 'testdrive-lbl', 'start', { style: 'font-size:40px;fill:' + (v === 'bad' ? '#ff8a80' : '#7be0a8') });
      } else if (spot === 'tire' && (v === 'even' || v === 'press')) {
        mk('rect', { x: 170, y: 70, width: 160, height: 300, rx: 50, fill: '#3a6ea5' }, g);
        T(g, 250, 60, 'FRONT', 'testdrive-lbl');
        var low = v === 'press' ? (c.side === 'right' ? 1 : 0) : -1;
        [[130, 130], [370, 130], [130, 310], [370, 310]].forEach(function (p, k) {
          mk('rect', { x: p[0] - 28, y: p[1] - 50, width: 56, height: 100, rx: 14, fill: '#17181d' }, g);
          var x = k % 2 ? p[0] + 46 : p[0] - 46, bad = k === low;
          mk('rect', { x: x - 44, y: p[1] - 26, width: 88, height: 46, rx: 10, fill: bad ? '#b8322a' : '#20402e' }, g);
          T(g, x, p[1] + 8, bad ? '22' : '35', 'testdrive-lbl', 'middle', { style: 'font-size:30px' });
        });
        T(g, 250, 450, 'Door sticker: 35 PSI', 'testdrive-lbl', 'middle', { style: 'fill:#ffd23c' });
      } else if (spot === 'tire' && v === 'align') {
        mk('rect', { x: 120, y: 40, width: 260, height: 380, rx: 30, fill: '#17181d' }, g);
        for (i = 0; i < 9; i++) { mk('rect', { x: 210, y: 60 + i * 40, width: 60, height: 24, rx: 4, fill: '#33353d' }, g); mk('rect', { x: 290, y: 60 + i * 40, width: 70, height: 24, rx: 4, fill: '#33353d' }, g); }
        mk('rect', { x: 130, y: 50, width: 70, height: 360, rx: 20, fill: '#55575f' }, g);
        T(g, 165, 455, 'worn edge', 'testdrive-lbl', 'middle', { style: 'fill:#ff8a80' });
        T(g, 330, 455, 'all 35 PSI', 'testdrive-lbl', 'middle', { style: 'fill:#7be0a8' });
      } else if (spot === 'tire') {
        mk('circle', { cx: 250, cy: 240, r: 170, fill: '#17181d' }, g);
        mk('circle', { cx: 250, cy: 240, r: 95, fill: '#9aa2ad' }, g); mk('circle', { cx: 250, cy: 240, r: 24, fill: '#5a5f6c' }, g);
        if (v === 'wobble') {
          mk('rect', { x: 330, y: 220, width: 18, height: 40, rx: 4, fill: 'none', stroke: '#ffd23c', 'stroke-width': 4, 'stroke-dasharray': '6 5' }, g);
          T(g, 250, 460, 'missing weight', 'testdrive-lbl', 'middle', { style: 'fill:#ffd23c' });
          [-1, 1].forEach(function (s) { mk('path', { d: 'M' + (250 + s * 195) + ' 160 Q' + (250 + s * 225) + ' 240 ' + (250 + s * 195) + ' 320', fill: 'none', stroke: '#ff8a80', 'stroke-width': 7, 'stroke-linecap': 'round' }, g); });
        } else {
          mk('ellipse', { cx: 250, cy: 74, rx: 62, ry: 30, fill: '#17181d', stroke: '#ff8a80', 'stroke-width': 5 }, g);
          T(g, 250, 460, 'bump (bulge)', 'testdrive-lbl', 'middle', { style: 'fill:#ff8a80' });
        }
      } else if (spot === 'under') {
        if (v === 'susp') {
          mk('rect', { x: 60, y: 40, width: 380, height: 30, rx: 8, fill: '#3a6ea5' }, g);
          var zz = 'M200 80'; for (i = 0; i < 8; i++) zz += ' L' + (i % 2 ? 200 : 300) + ' ' + (100 + i * 34);
          mk('path', { d: zz, fill: 'none', stroke: '#c9a227', 'stroke-width': 14, 'stroke-linejoin': 'round' }, g);
          mk('rect', { x: 330, y: 80, width: 40, height: 280, rx: 10, fill: '#6b7080' }, g);
          mk('circle', { cx: 250, cy: 420, r: 60, fill: '#17181d' }, g);
          T(g, 250, 500, 'springs + shocks OK', 'testdrive-lbl', 'middle', { style: 'fill:#7be0a8' });
        } else {
          mk('rect', { x: 40, y: 40, width: 420, height: 60, rx: 12, fill: '#3a3d46' }, g);
          T(g, 250, 80, 'bottom of the car', 'testdrive-lbl');
          mk('rect', { x: 0, y: 340, width: 500, height: 180, fill: '#8d949e' }, g);
          if (v === 'gas') {
            mk('line', { x1: 60, y1: 140, x2: 440, y2: 140, stroke: '#9aa2ad', 'stroke-width': 12 }, g); T(g, 250, 190, 'fuel line', 'testdrive-lbl');
            mk('ellipse', { cx: 250, cy: 410, rx: 200, ry: 50, fill: '#a9b0ba', stroke: 'url(#tdrain)', 'stroke-width': 8 }, g);
            for (i = 0; i < 3; i++) mk('ellipse', { cx: 300, cy: 200 + i * 50, rx: 8, ry: 13, fill: '#d8e8f2' }, g);
          } else {
            mk('ellipse', { cx: 250, cy: 410, rx: 200, ry: 50, fill: '#3ecf8e', opacity: 0.85 }, g);
            for (i = 0; i < 3; i++) mk('ellipse', { cx: 260, cy: 140 + i * 60, rx: 8, ry: 13, fill: '#3ecf8e' }, g);
            T(g, 250, 500, 'sweet smell', 'testdrive-lbl');
          }
        }
      } else if (spot === 'coolant') {
        mk('rect', { x: 150, y: 60, width: 200, height: 380, rx: 24, fill: '#eef2f5', stroke: '#9aa2ad', 'stroke-width': 6 }, g);
        var lvl = v === 'low' ? 340 : 220;
        mk('rect', { x: 156, y: lvl, width: 188, height: 434 - lvl, rx: 18, fill: '#3ecf8e' }, g);
        mk('line', { x1: 130, y1: 170, x2: 370, y2: 170, stroke: '#1d2230', 'stroke-width': 5 }, g); T(g, 380, 179, 'MAX', 'testdrive-lbl', 'start');
        mk('line', { x1: 130, y1: 300, x2: 370, y2: 300, stroke: '#1d2230', 'stroke-width': 5 }, g); T(g, 380, 309, 'MIN', 'testdrive-lbl', 'start');
      } else if (spot === 'wiring') {
        ['#d23c3c', '#2f6fd6', '#d9b42a'].forEach(function (col, k) { mk('path', { d: 'M20 ' + (140 + k * 60) + ' Q250 ' + (60 + k * 60) + ' 480 ' + (180 + k * 60), fill: 'none', stroke: col, 'stroke-width': 18, 'stroke-linecap': 'round' }, g); });
        if (v === 'melt') {
          mk('ellipse', { cx: 250, cy: 170, rx: 90, ry: 60, fill: '#1a1a1a' }, g);
          for (i = 0; i < 3; i++) mk('circle', { cx: 210 + i * 40, cy: 80 - i * 10, r: 26, fill: '#55575f', opacity: 0.7 }, g);
          T(g, 250, 420, 'melted, black', 'testdrive-lbl', 'middle', { style: 'fill:#ff8a80' });
        }
      } else if (spot === 'exhaust') {
        mk('rect', { x: 0, y: 40, width: 500, height: 40, fill: '#3a3d46' }, g);
        mk('rect', { x: 20, y: 230, width: 460, height: 26, fill: '#6b7080' }, g);
        mk('rect', { x: 170, y: 200, width: 160, height: 86, rx: 30, fill: '#7a7f8c' }, g);
        T(g, 250, 330, 'catalytic converter', 'testdrive-lbl');
        if (v === 'egg') for (i = 0; i < 4; i++) mk('path', { d: 'M' + (90 + i * 100) + ' 190 q-20 -30 0 -60 q20 -30 0 -60', fill: 'none', stroke: '#b9c94a', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      } else if (spot === 'engine') {
        mk('rect', { x: 110, y: 80, width: 280, height: 200, rx: 20, fill: '#4a4f5c' }, g);
        for (i = 0; i < 4; i++) mk('circle', { cx: 160 + i * 60, cy: 150, r: 22, fill: '#2a2d36' }, g);
        mk('path', { d: 'M60 400 H440', fill: 'none', stroke: '#7be0a8', 'stroke-width': 8 }, g);
        T(g, 250, 370, 'idle: steady', 'testdrive-lbl', 'middle', { style: 'fill:#7be0a8' });
      }
    }

    /* ---------- the moving road ---------- */
    function persp(s) { return Math.pow(s, 2.2); }
    function roadDraw() {
      var hw0 = 18, hw1 = 760, cx = 800, y1 = RB;
      S.road.setAttribute('points', (cx - hw0) + ',' + HZ + ' ' + (cx + hw0) + ',' + HZ + ' ' + (cx + hw1) + ',' + y1 + ' ' + (cx - hw1) + ',' + y1);
      S.edgeL.setAttribute('points', (cx - hw0) + ',' + HZ + ' ' + (cx - hw0 + 2) + ',' + HZ + ' ' + (cx - hw1 + 40) + ',' + y1 + ' ' + (cx - hw1 + 10) + ',' + y1);
      S.edgeR.setAttribute('points', (cx + hw0 - 2) + ',' + HZ + ' ' + (cx + hw0) + ',' + HZ + ' ' + (cx + hw1 - 10) + ',' + y1 + ' ' + (cx + hw1 - 40) + ',' + y1);
      S.dashes.forEach(function (d) {
        var a = persp(d.s), b = persp(Math.min(1, d.s + 0.05)), ya = HZ + (y1 - HZ) * a, yb = HZ + (y1 - HZ) * b, wa = 1 + 12 * a, wb = 1 + 12 * b;
        d.el.setAttribute('points', (cx - wa) + ',' + ya + ' ' + (cx + wa) + ',' + ya + ' ' + (cx + wb) + ',' + yb + ' ' + (cx - wb) + ',' + yb);
      });
      S.posts.forEach(function (p) {
        var a = persp(p.s), y = HZ + (y1 - HZ) * a, off = hw0 + 40 + (hw1 + 140) * a, h = 6 + 90 * a, w = 2 + 12 * a;
        p.l.setAttribute('x', cx - off - w); p.l.setAttribute('y', y - h); p.l.setAttribute('width', w); p.l.setAttribute('height', h);
        p.r.setAttribute('x', cx + off); p.r.setAttribute('y', y - h); p.r.setAttribute('width', w); p.r.setAttribute('height', h);
      });
    }
    function driving() { return st && (st.phase === 'go' || st.phase === 'sym' || st.phase === 'stop'); }
    function loop(dt, now) {
      var c = st.cases[st.i] || {}, live = driving();
      /* speed */
      if (st.auto) { st.speed += (st.auto.v - st.speed) * Math.min(1, dt * st.auto.k); }
      else if (live && brakeOn()) st.speed -= 24 * dt;
      else if (live && gasOn() && st.engine) st.speed += 15 * dt * Math.max(0.15, 1 - st.speed / 82);
      else st.speed -= 3 * dt;
      st.speed = Math.max(0, Math.min(78, st.speed));
      /* steering */
      var sk = IN.key || IN.hold;
      if (sk) st.wheelA = Math.max(-120, Math.min(120, st.wheelA + sk * 160 * dt));
      else if (!IN.drag) st.wheelA *= Math.max(0, 1 - dt * 3);
      var pull = 0;
      if (c.trig === 'pull' && live && (st.phase === 'sym' || st.phase === 'stop') && st.speed > 8 && !steering()) pull = (c.side === 'right' ? 1 : -1) * 90;
      if (st.forceX !== null) st.x += (st.forceX - st.x) * Math.min(1, dt * 1.5);
      else st.x += ((live ? st.wheelA / 110 * 260 : 0) + pull) * Math.min(1, st.speed / 40) * dt;
      st.x = Math.max(-340, Math.min(340, st.x));
      /* road */
      if (!RM) { var adv = st.speed * dt * 0.016; S.dashes.forEach(function (d) { d.s = (d.s + adv) % 1; }); S.posts.forEach(function (p) { p.s = (p.s + adv * 0.8) % 1; }); }
      S.world.setAttribute('transform', 'translate(' + (-st.x) + ',0)');
      roadDraw();
      if (st.aheadV) { st.aheadS = Math.min(1.25, st.aheadS + dt * st.aheadV); var a = persp(st.aheadS); S.ahead.setAttribute('transform', 'translate(800,' + (HZ + (RB - HZ) * a) + ') scale(' + (0.08 + 2.6 * a) + ')'); }
      /* gauges */
      S.needle.setAttribute('transform', 'rotate(' + (-125 + 250 * Math.min(1, st.speed / 80)) + ' ' + SC[0] + ' ' + SC[1] + ')');
      S.spd.textContent = Math.round(st.speed);
      /* symptoms */
      var shakeNow = c.trig === 'shake' && st.engine && st.speed > 52 && (live || st.phase === 'anim');
      if (st.forceShake) shakeNow = true;
      var jit = shakeNow && !RM ? Math.sin(now / 22) * 5 : 0;
      S.wheelRot.setAttribute('transform', 'rotate(' + (st.wheelA + jit) + ' ' + WC[0] + ' ' + WC[1] + ')');
      S.hood.setAttribute('transform', 'translate(0,' + ((shakeNow && !RM ? Math.sin(now / 30) * 3 : 0) + (st.hoodY || 0)) + ')');
      S.shk.setAttribute('opacity', shakeNow ? 1 : 0);
      sndSet('sh', shakeNow ? 0.35 : 0);
      var sq = st.squeal > 0 || (c.trig === 'belt' && st.phase === 'sym' && Math.abs(st.wheelA) > 30);
      if (st.squeal > 0) st.squeal -= dt;
      var gr = (c.trig === 'grind' && live && brakeOn() && st.speed > 1) || st.forceGrind;
      sndSet('sq', sq ? 0.05 : 0); sndSet('sq2', sq ? 0.012 : 0);
      sndSet('gr', gr ? 0.5 : 0); sndSet('gr2', gr ? 0.05 : 0);
      if (sq || gr) { S.sndT.textContent = gr ? 'GRRRR! EEEE!' : 'EEEEEE!'; S.snd.setAttribute('opacity', 1); } else S.snd.setAttribute('opacity', 0);
      S.drift.setAttribute('opacity', pull || st.forceDrift ? 1 : 0); S.drift.lastChild.textContent = c.side === 'left' ? '◀ DRIFTING' : 'DRIFTING ▶';
      if (snd.eng) { snd.eng.set(st.engine ? 0.025 : 0); snd.eng.f(40 + st.speed * 1.3); sndSet('eng2', st.engine ? 0.05 + st.speed / 900 : 0); }
      st.puffT -= dt; if (st.puff && st.puffT <= 0) { st.puffT = RM ? 0.5 : 0.09; puff(st.puff); }
      /* progress through the case */
      if (st.phase === 'go' && st.speed >= st.goal) symStart(c);
      else if (st.phase === 'sym') {
        if (c.trig === 'belt' && sq) { st.symT += dt; if (st.symT > 1) symDone(c); }
        if (c.trig === 'grind' && gr) st.symT += dt;
        if (c.trig === 'grind' && st.speed < 0.5) { if (st.symT > 0.6) symDone(c); else { st.phase = 'go'; step('Hold GAS to speed up to 35 mph again.', [S.gas.g]); } }
        if (c.trig === 'shake' && shakeNow) { st.symT += dt; if (st.symT > 1.8) symDone(c); }
        if (c.trig === 'pull' && pull) { st.symT += dt; if (st.symT > 1.6) symDone(c); }
      } else if (st.phase === 'stop' && st.speed < 0.5) { st.phase = 'parked'; later(inspect, 500); }
    }
    function puff(kind) {
      var x = rnd(500, 1100), col = kind === 'steam' ? '#ffffff' : (kind === 'fire' ? '#ff7a1a' : '#33343a');
      var y = kind === 'vent' ? 650 : 560;
      if (kind === 'vent') { x = Math.random() < 0.5 ? 215 : 1415; col = '#3a3b42'; }
      var p = mk('circle', { cx: x, cy: y, r: rnd(24, 46), fill: col, opacity: 0 }, kind === 'vent' ? S.fx : S.fxOut);
      if (RM || !p.animate) { p.setAttribute('opacity', 0.6); p.setAttribute('cy', y - rnd(60, 300)); setTimeout(function () { p.remove(); }, 1200); return; }
      var an = p.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { transform: 'translate(' + rnd(-160, 160) + 'px,' + rnd(-420, -280) + 'px) scale(3)', opacity: 0 }], { duration: rnd(1400, 2300), easing: 'ease-out', fill: 'forwards' });
      an.onfinish = function () { p.remove(); };
    }

    /* ---------- one customer car ---------- */
    function reset() {
      ui.stopTalk(); clearTimers(); killSounds(); fb.innerHTML = ''; act.innerHTML = '';
      st = { i: 0, cases: makeCases(), mistakes: 0, clean: 0, speed: 0, x: 0, wheelA: 0, forceX: null, engine: false, phase: 'start', squeal: 0, puff: null, puffT: 0 };
      build(); roadDraw();
      var my = ++gen, last = performance.now();
      requestAnimationFrame(function f(t) {
        if (my !== gen) return;
        if (!alive()) { killSounds(); clearTimers(); return; }
        var dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
        loop(dt, t); requestAnimationFrame(f);
      });
      newCar();
    }
    function newCar() {
      var c = st.cases[st.i];
      st.phase = 'start'; st.engine = false; st.speed = 0; st.x = 0; st.forceX = null; st.wheelA = 0; st.symT = 0; st.auto = null; st.puff = null;
      st.forceShake = false; st.forceDrift = false; st.hoodY = 0; st.forceGrind = false; st.squeal = 0; st.aheadV = 0; st.miss = false; st.wrongC = {}; st.wrongA = {};
      S.ahead.setAttribute('opacity', 0); S.fx.innerHTML = ''; S.fxOut.innerHTML = ''; S.cloud.setAttribute('opacity', 0); S.cloud.style.pointerEvents = 'none';
      S.startC.setAttribute('fill', '#b8322a'); S.startT.textContent = 'START';
      showShop(false); bubble('Customer: “' + c.complaint + '”');
      act.innerHTML = '';
      say('<div class="testdrive-order"><b>Work order, car ' + (st.i + 1) + ' of ' + ROUND + '.</b> The customer says: “' + ui.esc(c.complaint) + '” Take it for a test drive and notice what happens.</div>', '', 'Read the work order');
      step('Tap START to start the engine.', [S.start]);
    }
    function startEngine() {
      if (!st || st.phase !== 'start') return;
      F.audio(); sounds(); sfx.crank();
      st.phase = 'cranking'; nextOn([]);
      var c = st.cases[st.i];
      later(function () {
        st.engine = true; sfx.vroom(); S.startC.setAttribute('fill', '#2f8a57'); S.startT.textContent = 'ON';
        if (c.trig === 'belt') { st.squeal = 1.6; bubble('EEEEEE! It squeals as it starts.'); }
        else bubble('');
        st.phase = 'go'; st.goal = { belt: 15, grind: 35, smell: 40, shake: 60, pull: 40 }[c.trig];
        step(c.trig === 'shake' ? 'Hold GAS to reach highway speed: 60 mph.' : 'Hold GAS to speed up to ' + st.goal + ' mph.', [S.gas.g]);
      }, 1000);
    }
    function symStart(c) {
      st.phase = 'sym'; st.symT = 0;
      if (c.trig === 'belt') return step('Turn the steering wheel left or right (drag it, or hold ◀ or ▶).', [S.wheelG, document.getElementById('tdsl'), document.getElementById('tdsr')]);
      if (c.trig === 'grind') return step('Hold BRAKE to stop the car. Listen.', [S.brake.g]);
      if (c.trig === 'shake') { bubble('Highway speed…'); return step('Keep holding GAS. Watch the steering wheel.', [S.gas.g]); }
      if (c.trig === 'pull') { bubble('Straight, flat road.'); return step('Let go of the steering wheel and watch the road.', []); }
      if (c.trig === 'smell') {
        st.auto = { v: st.speed, k: 2 };
        S.puffs.forEach(function (p) { p.setAttribute('fill', '#e9edf2'); });
        S.cloudL.lastChild.textContent = '👃 Tap to sniff'; S.cloud.setAttribute('opacity', 1); S.cloud.style.pointerEvents = '';
        bubble('Sniff… what’s that smell?');
        return step('Tap the smell cloud to sniff it.', [S.cloud]);
      }
    }
    function sniff() {
      if (!st || st.phase !== 'sym') return;
      var c = st.cases[st.i]; F.audio(); sfx.click();
      S.puffs.forEach(function (p) { p.setAttribute('fill', c.tint); });
      S.cloudL.lastChild.textContent = '👃 ' + c.smell;
      st.auto = null; S.cloud.style.pointerEvents = 'none';
      symDone(c);
    }
    function symDone(c) {
      st.phase = 'stop';
      bubble(c.trig === 'smell' ? 'It smells like: ' + c.smell.toLowerCase() + '.' : 'There it is: ' + c.word.toLowerCase() + '.');
      say('<b>You noticed it.</b> ' + ui.esc(c.sym) + (c.trig === 'pull' ? ' (You can steer it back.)' : ''), '');
      if (c.trig === 'grind' || st.speed < 0.5) { st.phase = 'parked'; return later(inspect, 900); }
      if (c.trig === 'belt') st.squeal = 0;
      step(c.trig === 'smell' && c.cause === 'fuel' ? 'Hold BRAKE to pull over and stop.' : 'Hold BRAKE to stop the car.', [S.brake.g]);
    }

    /* ---------- inspect, then cause, then what to do ---------- */
    function inspect() {
      var c = st.cases[st.i];
      st.phase = 'inspect'; st.engine = false; st.auto = null; S.cloud.setAttribute('opacity', 0); S.cloud.style.pointerEvents = 'none'; S.drift.setAttribute('opacity', 0);
      S.startC.setAttribute('fill', '#b8322a'); S.startT.textContent = 'START';
      bubble(''); showShop(true); S.spotL.innerHTML = ''; S.list.innerHTML = '';
      setPanel('CLUE', '', true, function (g) { T(g, 250, 230, 'Tap a glowing spot', 'testdrive-lbl'); T(g, 250, 270, 'on the car.', 'testdrive-lbl'); });
      st.checked = [];
      st.spotEls = c.spots.map(function (sp) {
        var p = SPOTS[sp[0]], g = mk('g', { class: 'testdrive-hit', role: 'button', tabindex: 0, 'aria-label': 'Check: ' + p[2] }, S.spotL);
        mk('circle', { cx: p[0], cy: p[1], r: 56, fill: 'rgba(255,225,77,.25)', stroke: '#ffcf33', 'stroke-width': 6, 'stroke-dasharray': '14 8' }, g);
        T(g, p[0], p[1] + 13, '🔍', 'testdrive-lbl', 'middle', { style: 'font-size:38px' });
        var ly = sp[0] === 'tire' || sp[0] === 'pad' || sp[0] === 'exhaust' || sp[0] === 'under' ? p[1] + 100 : p[1] - 72;
        if (sp[0] === 'under') ly = p[1] + 92;
        var lab = pill(g, p[0], ly, p[2], 'rgba(12,14,22,.88)');
        var fn = function () { check(c, sp, g); };
        g.addEventListener('click', fn); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
        g.lab = lab; return g;
      });
      say('<b>Back at the shop.</b> Check the car for clues. Customer said: “' + ui.esc(c.complaint) + '” You noticed: ' + ui.esc(c.sym), '');
      step('Tap each glowing spot to check it.', st.spotEls);
    }
    function check(c, sp, g) {
      var review = st.phase === 'cause' || st.phase === 'act';
      if (st.phase !== 'inspect' && !review) return;
      F.audio(); sfx.click();
      var info = CLUE[sp[0]][sp[1]], head = info[0], text = info[1];
      if (sp[0] === 'tire' && sp[1] === 'press') text = 'The front ' + c.side + ' tire has only 22 PSI. The others have 35, the number on the door sticker.';
      var good = sp[1] === 'ok' || sp[1] === 'even' || sp[1] === 'susp' || sp[1] === 'smooth';
      setPanel(SPOTS[sp[0]][2].toUpperCase(), head, good, function (pg) { drawClue(sp[0], sp[1], pg, c); });
      if (review) return;
      if (st.checked.indexOf(sp[0]) < 0) {
        st.checked.push(sp[0]);
        g.firstChild.setAttribute('stroke', good ? '#3ecf8e' : '#ff6b6b'); g.firstChild.setAttribute('stroke-dasharray', ''); g.firstChild.setAttribute('fill', 'rgba(255,255,255,.35)');
        var n = st.checked.length;
        T(S.list, 1110, 762 + n * 52, n + '. ' + head, 'testdrive-dk', 'start', { style: 'font-size:23px;fill:' + (good ? '#1f6b40' : '#a3231a') });
      }
      say('<b>' + ui.esc(SPOTS[sp[0]][2]) + ':</b> ' + ui.esc(text), '', 'Read the clue');
      var left = st.spotEls.filter(function (e, k) { return st.checked.indexOf(c.spots[k][0]) < 0; });
      if (left.length) return step('Tap each glowing spot to check it. ' + left.length + ' left.', left);
      later(function () { askCause(c); }, 700);
    }
    function clueList(c) {
      return '<ul class="testdrive-clues">' + c.spots.map(function (sp) { return '<li><b>' + ui.esc(SPOTS[sp[0]][2]) + ':</b> ' + ui.esc(CLUE[sp[0]][sp[1]][0]) + '</li>'; }).join('') + '</ul>';
    }
    function opts(list, wrong, label, onPick, intro) {
      act.innerHTML = '<div style="width:100%">' + intro + ui.sayBtn(plain(intro) + ' ' + list.map(function (o, n) { return 'Choice ' + (n + 1) + ': ' + o[1] + '.'; }).join(' '), 'Read the choices') +
        '<div class="testdrive-opts">' + list.map(function (o) { return '<button class="testdrive-opt" data-k="' + o[0] + '"' + (wrong[o[0]] ? ' disabled' : '') + '>' + ui.esc(o[1]) + '</button>'; }).join('') + '</div></div>';
      var btns = [].slice.call(act.querySelectorAll('.testdrive-opt'));
      btns.forEach(function (b) { b.onclick = function () { onPick(b.getAttribute('data-k')); }; });
      nextOn(btns.filter(function (b) { return !b.disabled; }));
      return btns;
    }
    function askCause(c) {
      st.phase = 'cause';
      step('Pick the cause below the picture.');
      opts(c.choices.map(function (k) { return [k, CAUSE[k][0]]; }), st.wrongC, '', function (k) { pickCause(c, k); },
        '<p style="margin:0 0 4px"><b>What is causing it?</b> You noticed: ' + ui.esc(c.sym) + '</p>' + clueList(c));
    }
    function pickCause(c, k) {
      if (st.phase !== 'cause') return;
      act.innerHTML = ''; nextOn([]);
      if (k === c.cause) {
        say('<b>✓ Right: ' + ui.esc(CAUSE[k][0]) + '.</b> ' + ui.esc(c.why), 'good');
        return later(function () { askAct(c); }, 200);
      }
      st.wrongC[k] = 1; miss(); st.phase = 'anim';
      step('Watch what happens.');
      S.fx.innerHTML = '';
      F.tone(160, 0.35, 0.2, 'square'); later(function () { F.tone(110, 0.5, 0.2, 'square'); }, 300);
      bigText('STILL ' + c.word + '!', 560, '#ff8a80');
      later(function () {
        S.fx.innerHTML = '';
        say('<b>✗ Not ' + ui.esc(CAUSE[k][0].toLowerCase()) + '.</b> The shop fixed the wrong thing: the customer paid, and the car is still ' + ui.esc(c.word.toLowerCase()) + '. ' + ui.esc(CAUSE[k][1]) +
          '<div class="rightans"><b>Right answer: ' + ui.esc(CAUSE[c.cause][0]).replace(/\.$/, '') + '.</b> ' + ui.esc(c.why) + '</div>', 'bad');
        tryAgain(function () { askCause(c); });
      }, RM ? 500 : 1500);
    }
    function askAct(c) {
      st.phase = 'act'; showShop(true);
      step('Pick what to do below the picture.');
      var list = c.actOrder.map(function (i) { return [String(i), c.acts[i][0]]; });
      opts(list, st.wrongA, '', function (k) { pickAct(c, +k); }, '<p style="margin:0 0 4px"><b>The cause is ' + ui.esc(CAUSE[c.cause][0].toLowerCase()) + '. What should the driver do?</b></p>');
    }
    function pickAct(c, i) {
      if (st.phase !== 'act') return;
      var o = c.acts[i], right = c.acts.filter(function (a) { return a[1] === 'ok'; })[0];
      act.innerHTML = ''; nextOn([]);
      if (o[1] === 'ok') {
        if (!st.miss) st.clean++;
        st.phase = 'fixed'; S.fx.innerHTML = '';
        sfx.clip(); bigText('FIXED!', 560, '#7be0a8');
        say('<b>✓ Right.</b> ' + ui.esc(o[2]) + '<div class="rightans">' + ui.esc(c.fix) + '</div>', 'good');
        act.innerHTML = '<button class="btn primary" id="tdnext">' + (st.i + 1 < ROUND ? 'Next customer 🚗' : 'See my results') + '</button>';
        byId('tdnext').onclick = function () { ui.stopTalk(); st.i++; if (st.i >= ROUND) return done(); newCar(); };
        return step(st.i + 1 < ROUND ? 'Tap Next customer below the picture.' : 'Tap See my results below the picture.', [byId('tdnext')]);
      }
      st.wrongA[i] = 1; miss(); st.phase = 'anim';
      step('Watch what happens.');
      consequence(o[3], c, function () {
        say('<b>✗ “' + ui.esc(o[0]) + '” was the wrong move.</b> ' + ui.esc(o[2]) + '<div class="rightans"><b>Right answer: ' + ui.esc(right[0]).replace(/\.$/, '') + '.</b> ' + ui.esc(right[2]) + '</div>', 'bad');
        tryAgain(function () { undo(); askAct(c); });
      });
    }
    function tryAgain(fn) {
      act.innerHTML = '<button class="btn primary" id="tdtry">Try again</button>';
      byId('tdtry').onclick = function () { ui.stopTalk(); fn(); };
      step('Read why, then tap Try again below the picture.', [byId('tdtry')]);
    }
    function miss() { if (!st.miss) st.miss = true; st.mistakes++; showStats(); }
    function undo() {
      S.fx.innerHTML = ''; S.fxOut.innerHTML = ''; st.puff = null; st.auto = null; st.speed = 0; st.engine = false; st.forceX = null; st.x = 0;
      st.forceShake = false; st.forceDrift = false; st.hoodY = 0; st.forceGrind = false; st.squeal = 0; st.aheadV = 0; S.ahead.setAttribute('opacity', 0); bubble('');
      S.startC.setAttribute('fill', '#b8322a'); S.startT.textContent = 'START';
    }

    /* ---------- what happens after a wrong move (played in the driver's view) ---------- */
    function consequence(kind, c, cb) {
      var D = RM ? 0.35 : 1;
      showShop(false); S.fx.innerHTML = ''; fb.innerHTML = '';
      st.engine = true; st.speed = 45; st.auto = { v: 45, k: 3 }; st.forceX = 0; S.startC.setAttribute('fill', '#2f8a57'); S.startT.textContent = 'ON';
      bubble('Later that week, on the road…');
      var end = function (ms) { later(function () { st.auto = { v: 0, k: 2 }; cb(); }, ms * D); };
      if (kind === 'snap') {
        st.squeal = 2.2 * D;
        later(function () { bubble('EEEEEE… louder and louder…'); }, 900 * D);
        later(function () { st.squeal = 0; F.noise(0.25, 0.7, 3000); sfx.click(); flash(); bigText('SNAP!'); bubble('The belt broke. The parts it spins stop working.'); st.auto = { v: 0, k: 1 }; st.engine = false; }, 2400 * D);
        return end(3800);
      }
      if (kind === 'nostop') {
        st.speed = 40; st.auto = { v: 40, k: 3 }; S.ahead.setAttribute('opacity', 1); st.aheadS = 0.12; st.aheadV = 0.18;
        later(function () { bubble('Traffic stops ahead. You brake hard…'); st.forceGrind = true; st.auto = { v: 22, k: 0.6 }; st.aheadV = 0.4; }, 1000 * D);
        later(function () { st.forceGrind = false; F.noise(0.8, 0.9, 1400); F.tone(60, 0.5, 0.4, 'sine'); flash(); shake(); bigText('CRUNCH!'); st.speed = 0; st.auto = { v: 0, k: 5 }; st.aheadV = 0; bubble('The worn brakes couldn’t stop the car in time.'); }, 2900 * D);
        return end(4000);
      }
      if (kind === 'steam' || kind === 'burn') {
        if (kind === 'steam') {
          bubble('Drip, drip… the coolant runs low.');
          later(function () { st.puff = 'steam'; F.noise(2.2, 0.25, 7000); bigText('OVERHEATED!'); st.auto = { v: 0, k: 1 }; bubble('Steam pours out. The engine overheats.'); }, 1600 * D);
          return end(3600);
        }
        st.auto = { v: 0, k: 2 }; bubble('You stop and twist the hot radiator cap…');
        later(function () { st.engine = false; st.puff = 'steam'; F.noise(1.6, 0.6, 8000); flash(); shake(); bigText('BURNS!'); bubble('Boiling coolant sprays out at you.'); later(function () { st.puff = null; }, 1800); }, 1800 * D);
        return end(3600);
      }
      if (kind === 'cat') {
        bubble('Rotten-egg smell… it gets worse.');
        later(function () { st.puff = 'smoke'; bubble('The engine loses power.'); st.auto = { v: 15, k: 1 }; }, 1300 * D);
        later(function () { st.puff = null; F.tone(70, 0.6, 0.3, 'sawtooth'); bigText('$$$ REPAIR BILL'); bubble('The catalytic converter is ruined. That’s an expensive part.'); }, 2700 * D);
        return end(3900);
      }
      if (kind === 'smoke' || kind === 'zap') {
        if (kind === 'zap') {
          st.auto = { v: 0, k: 2 }; bubble('You spray water into the vents…');
          later(function () { st.engine = false; F.sparks(S.fx, 215, 660, 14); F.sparks(S.fx, 1415, 660, 14); flash(); shake(); bigText('ZAP! SHORT CIRCUIT'); bubble('Water carries electricity. More parts short out.'); }, 1400 * D);
          return end(3200);
        }
        bubble('The smell gets stronger…');
        later(function () { st.puff = 'vent'; bubble('Smoke comes out of the dashboard vents!'); }, 1200 * D);
        later(function () { bigText('SMOKE!'); st.auto = { v: 0, k: 1.5 }; }, 2200 * D);
        later(function () { st.puff = null; }, 3600 * D);
        return end(3800);
      }
      if (kind === 'fire') {
        bubble('The gas smell gets stronger…');
        later(function () { F.explode(svg, S.fx, 800, 560, true); st.puff = 'fire'; bigText('FIRE!', 300); bubble('Leaking gas hit the hot engine and caught fire.'); st.auto = { v: 0, k: 2 }; }, 1600 * D);
        later(function () { st.puff = 'smoke'; }, 3000 * D);
        later(function () { st.puff = null; }, 4200 * D);
        return end(4000);
      }
      if (kind === 'blowout') {
        st.speed = 62; st.auto = { v: 62, k: 3 }; bubble('Back on the highway, 62 mph…');
        later(function () { F.noise(0.5, 1, 2500); F.tone(50, 0.6, 0.5, 'sine'); flash(); shake(); bigText('BANG! BLOWOUT!'); st.forceX = c && Math.random() < 0.5 ? 260 : -260; st.auto = { v: 0, k: 0.8 }; bubble('The tire blew out. The car swerves.'); }, 1800 * D);
        return end(3800);
      }
      if (kind === 'wear') {
        st.speed = 60; st.auto = { v: 60, k: 3 }; if (c.trig === 'shake') st.forceShake = true; else st.forceX = c.side === 'right' ? 200 : -200;
        bubble('Months go by…');
        later(function () { bigText('TIRES WORN OUT'); bubble('The tires wore out early. Now you need new ones.'); F.tone(110, 0.5, 0.2, 'square'); }, 2000 * D);
        later(function () { st.forceShake = false; }, 3400 * D);
        return end(3600);
      }
      if (kind === 'stillshake') {
        st.speed = 60; st.auto = { v: 60, k: 3 }; st.forceShake = true; bubble('Highway speed again…');
        later(function () { bigText('STILL SHAKING'); }, 1500 * D);
        later(function () { st.forceShake = false; }, 3000 * D);
        return end(3000);
      }
      if (kind === 'stillpull') {
        st.forceX = c.side === 'right' ? 220 : -220; bubble('You let go of the wheel…');
        st.forceDrift = true;
        later(function () { bigText('STILL PULLING'); }, 1400 * D);
        return end(3000);
      }
      if (kind === 'hard') {
        bubble('Bump… bounce… bounce…');
        for (var i = 0; i < 8; i++) (function (i) { later(function () { st.hoodY = i === 7 ? 0 : (i % 2 ? -14 : 8); F.noise(0.06, 0.3, 700); }, i * 220 * D); })(i);
        later(function () { bigText('TOO HARD: BOUNCY'); bubble('Too much air: a bouncy ride and less grip.'); }, 1900 * D);
        return end(3400);
      }
      if (kind === 'flat') {
        bubble('Flap… flap… flap…');
        st.forceX = c.side === 'right' ? 140 : -140;
        for (var j = 0; j < 7; j++) (function (j) { later(function () { F.noise(0.08, 0.3, 900); }, j * 260 * D); })(j);
        later(function () { bigText('FLAT TIRE'); st.auto = { v: 0, k: 1 }; st.forceX = c.side === 'right' ? 360 : -360; bubble('The low tire overheated and went flat.'); }, 2000 * D);
        return end(3400);
      }
      end(500);
    }

    /* ---------- the end ---------- */
    function done() {
      clearTimers(); st.phase = 'done'; st.engine = false; st.auto = { v: 0, k: 3 }; showShop(false); S.fx.innerHTML = ''; S.fxOut.innerHTML = ''; st.puff = null;
      bubble('All six cars are fixed. Shop closed!');
      var pct = Math.round(st.clean / ROUND * 100);
      ui.setBest('sim:testdrive', pct); if (!st.mistakes) ui.confetti();
      var rows = st.cases.map(function (c) {
        var right = c.acts.filter(function (a) { return a[1] === 'ok'; })[0][0];
        return '<tr><td>“' + ui.esc(c.complaint) + '”</td><td><b>' + ui.esc(CAUSE[c.cause][0]) + '</b></td><td>' + ui.esc(right) + '</td></tr>';
      }).join('');
      say('<b>🏁 You solved ' + st.clean + ' of ' + ROUND + ' cars with no mistakes.</b> Mistakes: ' + st.mistakes + '.' +
        '<div class="rightans"><b>Remember:</b> Squeal when starting or turning = a loose or worn belt. Squeal or grind when braking = worn brake pads. ' +
        'Sweet smell = coolant leak. Burning near the wheels = brakes. Rotten eggs = catalytic converter or fuel. Burning plastic = electrical. Gas smell = fuel leak (dangerous). ' +
        'Shaking = tires out of balance, a broken belt inside a tire, worn suspension, or an engine misfire. Pulling to one side = tire pressure or alignment.</div>' +
        '<table class="testdrive-tbl"><tr><td><b>Customer said</b></td><td><b>Cause</b></td><td><b>What to do</b></td></tr>' + rows + '</table>', st.mistakes ? '' : 'good', 'Read');
      act.innerHTML = '<button class="btn primary" id="tdagain">Do it again</button>';
      byId('tdagain').onclick = reset;
      step('Read your results, or tap Do it again.', [byId('tdagain')]);
    }
    reset();
  };
})();
