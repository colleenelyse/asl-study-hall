/* asl.cool/carcare: Follow the coolant, the cooling system (2026-12-10). The cooling-system twin of sim-oilpath.js.
   Part 1: build it. Drag 7 parts to their spots on an engine-bay diagram (radiator, water pump, thermostat, hoses,
           heater core, overflow tank, radiator cap). Tap a part, then tap its spot, also works. Each part says what it does.
   Part 2: warm it up. Start a cold engine: coolant moves only through the engine and the heater core while the thermostat
           is closed. The gauge climbs to normal, the thermostat opens, and coolant flows through the radiator (blue = cold,
           red = hot). Tap questions: where the coolant is cooled, what heats the cabin, and (stopped in traffic) the fan.
   Part 3: safety. When is it safe to open the radiator cap? Wrong answers = steam burst.
   Part 4: troubleshoot 4 random cars (of 7 causes). Each wrong pick gets a why and the right answer.
   Facts from the class notes (data1.js unit 'vin' under-hood checks and fluid colors, the overheating notes, glossary.js).
   All SVG drawn here; no pictures added. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'coolpath', unit: 'vin', icon: '🌡️', title: 'Follow the coolant', sub: 'Build the cooling system, then watch the thermostat open as the engine warms up.' });

  var CSS = '.coolp-lbl{font:800 22px system-ui,sans-serif;fill:#1b1e3a;pointer-events:none}' +
    '.coolp-lblw{font:800 22px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
    '.coolp-big{font:800 34px system-ui,sans-serif;fill:#1b1e3a;pointer-events:none}' +
    '.coolp-gt{font:800 26px system-ui,sans-serif;fill:#eef0fa;pointer-events:none}' +
    '.coolp-tag{font:900 28px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
    '.coolp-tile{cursor:grab}.coolp-tile.drag{cursor:grabbing}.coolp-tile.drag .coolp-tbg{filter:drop-shadow(6px 14px 8px rgba(0,0,0,.3))}' +
    '.coolp-tile.sel .coolp-tbg{stroke:#ffb800;stroke-width:7}' +
    '.coolp-tname{font:800 25px system-ui,sans-serif;fill:#1b1e3a;pointer-events:none}' +
    '.coolp-slot{fill:rgba(255,207,51,.16);stroke:#ffb800;stroke-width:5;stroke-dasharray:14 10;cursor:pointer}' +
    '.coolp-slot.line{fill:none;stroke-width:8}.coolp-slot.near{fill:rgba(255,207,51,.45);stroke-width:9}' +
    '.coolp-slothit{fill:none;stroke:rgba(0,0,0,0);stroke-width:60;cursor:pointer}' +
    '.coolp-hs{fill:rgba(0,0,0,0);stroke:#ffcf33;stroke-width:5;stroke-dasharray:12 9;cursor:pointer}' +
    '.coolp-hs.show{stroke:#ff7a1c;stroke-width:9}' +
    '.coolp-flow{fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round;stroke-dasharray:8 22;opacity:0;transition:opacity .4s;pointer-events:none}' +
    '.coolp-flow.on{opacity:.9;animation:coolpflow .8s linear infinite}' +
    '@keyframes coolpflow{to{stroke-dashoffset:-30}}' +
    '.coolp-belt{fill:none;stroke:#1d2028;stroke-width:11;stroke-linejoin:round}' +
    '.coolp-belt.run{stroke-dasharray:22 6;animation:coolpflow .5s linear infinite}' +
    '.coolp-spin{animation:coolpspin .6s linear infinite}' +
    '@keyframes coolpspin{to{transform:rotate(360deg)}}' +
    '.coolp-air path{animation:coolpair 1.1s linear infinite}' +
    '@keyframes coolpair{from{transform:translateX(-18px);opacity:.2}50%{opacity:1}to{transform:translateX(18px);opacity:.2}}' +
    '.coolp-ring{fill:none;stroke:#ff3b2a;stroke-width:8;animation:coolpring 1s ease-in-out infinite}' +
    '@keyframes coolpring{50%{stroke-opacity:.25}}' +
    '.coolp-ch{display:flex;flex-direction:column;gap:8px;width:100%}.coolp-ch .choice{width:100%}' +
    '.coolp-q{font-weight:800;width:100%;display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
    '.coolp-safe{border:3px solid var(--yellow,#f5c537)}' +
    '@media (prefers-reduced-motion:reduce){.coolp-flow.on,.coolp-belt.run,.coolp-spin,.coolp-air path,.coolp-ring{animation:none}}';
  function addCss() { if (document.getElementById('coolpath-style')) return; var s = document.createElement('style'); s.id = 'coolpath-style'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉|♨️|⚠️|🔧|🌡️/g, '').replace(/→/g, ' to ').replace(/°F/g, ' degrees').replace(/50\/50/g, '50 50').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- the parts ---------- */
  var KEYS = ['rad', 'pump', 'therm', 'hoses', 'heater', 'tank', 'cap'];
  var PART = {
    rad: { name: 'Radiator', loc: 'at the very front of the car, where outside air can flow through it',
      does: 'The <b>radiator</b> sits at the very front of the car. Air flows through its thin fins and cools the hot coolant inside.',
      short: 'It cools the coolant with air.' },
    pump: { name: 'Water pump', loc: 'on the front of the engine, where the belt turns it',
      does: 'The <b>water pump</b> pushes coolant through the engine and the radiator. The belt turns it, so it spins any time the engine runs.',
      short: 'It pushes the coolant around. It doesn’t heat or cool anything.' },
    therm: { name: 'Thermostat', loc: 'on top of the engine, right where the coolant leaves the engine',
      does: 'The <b>thermostat</b> is a valve where coolant leaves the engine. It stays closed while the engine is cold and opens when it warms up, letting coolant flow to the radiator.',
      short: 'It’s a valve that opens and closes. It doesn’t heat or cool anything.' },
    hoses: { name: 'Radiator hoses', loc: 'between the engine and the radiator: the upper hose on top, the lower hose on the bottom',
      does: 'The <b>upper hose</b> carries hot coolant from the thermostat to the radiator. The <b>lower hose</b> brings the cooled coolant back to the water pump.',
      short: 'They carry coolant between the engine and the radiator.' },
    heater: { name: 'Heater core', loc: 'behind the dashboard, inside the car',
      does: 'The <b>heater core</b> is like a small radiator behind the dash. Hot coolant flows through it, and the blower fan pushes air across it to heat the cabin.',
      short: 'It heats the air inside the car.' },
    tank: { name: 'Overflow tank', loc: 'next to the radiator, joined to the radiator neck by a small hose',
      does: 'The <b>overflow tank</b> (reservoir) holds extra coolant. Coolant grows as it heats up and flows into the tank, then flows back as it cools. You check the level here, between MIN and MAX.',
      short: 'It holds extra coolant.' },
    cap: { name: 'Radiator cap', loc: 'on top of the radiator',
      does: 'The <b>radiator cap</b> is a pressure cap. It keeps the cooling system under pressure, so the coolant can get hotter than boiling without boiling. Extra coolant gets pushed past it to the overflow tank.',
      short: 'It holds the system under pressure.' },
    fan: { name: 'Cooling fan', short: 'It pulls air through the radiator when the car is stopped or slow.' }
  };
  /* drop spots: [x, y] points with a radius (lines use sampled points) */
  var SLOT = {
    rad: { pts: [[150, 230], [150, 330], [150, 430], [150, 530], [150, 630], [150, 690]], r: 90 },
    cap: { pts: [[150, 166]], r: 48 },
    tank: { pts: [[295, 115]], r: 78 },
    pump: { pts: [[455, 575]], r: 70 },
    therm: { pts: [[535, 240]], r: 56 },
    heater: { pts: [[1165, 360]], r: 115 },
    hoses: { pts: null, r: 55 }
  };
  var PATH = {
    jack: 'M492,590 L560,590 L560,670 L860,670 L860,285 L585,285 L560,262',
    upper: 'M503,240 C440,240 330,212 216,212',
    lower: 'M216,688 C300,690 360,640 407,598',
    hsup: 'M860,322 L1080,322',
    hcore: 'M1090,330 L1240,330 L1240,356 L1100,356 L1100,382 L1240,382 L1240,402 L1100,402',
    hret: 'M1100,402 L1100,785 L505,785 L505,640 L492,618',
    r1: 'M120,236 L120,664', r2: 'M150,236 L150,664', r3: 'M180,236 L180,664',
    tankh: 'M172,186 C210,186 240,174 262,168'
  };
  var GC = [1220, 200]; /* temperature gauge center */

  /* ---------- the 7 troubles ---------- */
  var CASES = {
    closed: { name: 'Thermostat stuck closed',
      say: 'My temperature gauge shoots up to H about ten minutes after I start the car.',
      clues: ['Gauge climbs to H fast, every time.', 'Overflow tank is full. No puddle.', 'Temperature check: the engine is very hot, but the radiator and upper hose are still cool.'],
      view: { eng: 1, upper: 0.08, radTop: 0.08, radBot: 0.05, lower: 0.05, heater: 1, g: 0.96, steam: 1 },
      sig: 'A thermostat stuck closed keeps the hot coolant in the engine. The engine overheats fast, and the radiator stays cool.',
      fix: 'The thermostat is <b>stuck closed</b>. Hot coolant can’t get out of the engine to the radiator, so the engine overheats fast while the radiator stays cool. <b>Fix:</b> replace the thermostat.' },
    open: { name: 'Thermostat stuck open',
      say: 'It’s January. My heater only blows cold air, and the temperature gauge stays near C, even after a long drive.',
      clues: ['Outside: 15°F.', 'Gauge stays near C. It never reaches the middle.', 'The heater blows cold air.'],
      view: { eng: 0.14, upper: 0.12, radTop: 0.12, radBot: 0.06, lower: 0.06, heater: 0.14, g: 0.12, snow: 1 },
      sig: 'A thermostat stuck open sends coolant to the radiator all the time. The engine never warms up, and in winter the heater blows cold air.',
      fix: 'The thermostat is <b>stuck open</b>. Coolant goes through the radiator all the time, even when the engine is cold, so the engine never warms up. Cool coolant in the heater core means no cabin heat in winter. <b>Fix:</b> replace the thermostat.' },
    pump: { name: 'Water pump failed or belt broken',
      say: 'The car overheated on the way to school, and the red battery light came on at the same time.',
      clues: ['Gauge at H.', 'Battery light ON at the same time.', 'Overflow tank is full. No puddle.'],
      view: { eng: 0.98, upper: 0.4, radTop: 0.36, radBot: 0.3, lower: 0.3, heater: 0.6, g: 0.96, steam: 1, batt: 1 },
      sig: 'A failed water pump or a broken belt stops the coolant from moving. The engine overheats, and if that belt also turns the alternator, the battery light comes on too.',
      fix: 'The <b>belt broke</b>. The belt turns the water pump, so the coolant stopped moving and the engine overheated. On this car the same belt turns the alternator, so the battery light came on too. A failed water pump overheats the engine the same way. <b>Fix:</b> replace the belt (or the water pump). Don’t drive it: get it towed.' },
    leak: { name: 'Low coolant or a leak',
      say: 'The temperature gauge creeps up toward H. There’s a puddle under the front of the car, and it smells sweet.',
      clues: ['Gauge creeping toward H.', 'Overflow tank is below MIN.', 'Green puddle under the front of the car. It smells sweet.'],
      view: { eng: 0.9, upper: 0.8, radTop: 0.8, radBot: 0.6, lower: 0.6, heater: 0.8, g: 0.86, steam: 1, low: 1, puddle: 1 },
      sig: 'Low coolant from a leak makes the engine overheat. You usually find a low overflow tank and a puddle that smells sweet.',
      fix: '<b>Low coolant from a leak.</b> Coolant is leaking out, so there isn’t enough left to carry the heat away. Coolant smells sweet. <b>Fix:</b> find and fix the leak (a hose, the radiator, or the water pump), then fill with 50/50 coolant. Antifreeze tastes sweet but is poisonous to people and pets, so clean up the puddle.' },
    fan: { name: 'Cooling fan not working',
      say: 'On the highway my temperature gauge is normal. In stop-and-go traffic it climbs toward H. When I get moving again, it goes back down.',
      clues: ['Highway: gauge normal, in the middle.', 'Stopped in traffic: gauge climbs toward H.', 'Overflow tank is full. No puddle.'],
      view: { eng: 0.82, upper: 0.8, radTop: 0.8, radBot: 0.66, lower: 0.66, heater: 0.8, g: 0.82 },
      sig: 'A dead cooling fan makes the engine overheat when you are stopped or in slow traffic. On the highway it’s fine, because the wind pushes air through the radiator.',
      fix: 'The <b>cooling fan isn’t working</b>. On the highway, the wind pushes air through the radiator. Stopped in traffic, only the fan moves air through it, so the engine heats up. <b>Fix:</b> repair or replace the fan.' },
    clog: { name: 'Clogged radiator',
      say: 'No leaks, and the overflow tank is full, but the engine runs hot on hot days and on the highway. The front of the radiator is caked with bugs and dirt.',
      clues: ['Overflow tank is full. No puddle.', 'Runs hot on hot days and at highway speed.', 'The radiator’s fins are packed with bugs and dirt.'],
      view: { eng: 0.86, upper: 0.86, radTop: 0.84, radBot: 0.78, lower: 0.78, heater: 0.86, g: 0.84, debris: 1 },
      sig: 'A clogged radiator can’t get rid of the heat. The engine runs hot even with a full tank, often on hot days or when it works hard.',
      fix: 'The <b>radiator is clogged</b>. Air can’t get through the packed fins (and scale inside can block the coolant), so the radiator can’t get rid of the heat. See how little the coolant cools on its way down? <b>Fix:</b> gently clean the fins, or flush or replace the radiator.' },
    heater: { name: 'Bad heater core',
      say: 'The engine temperature is normal, but the heater barely blows warm air. The windows fog up, and there’s a sweet smell inside the car.',
      clues: ['Gauge normal, in the middle.', 'Heater barely warm. Windows fog up.', 'Sweet smell INSIDE the car. Damp carpet on the passenger side.'],
      view: { eng: 0.5, upper: 0.5, radTop: 0.5, radBot: 0.24, lower: 0.24, heater: 0.2, g: 0.5, fog: 1 },
      sig: 'A bad heater core gives poor heat in the cabin. If it leaks, you get a sweet smell inside the car and foggy windows, but the engine temperature stays normal.',
      fix: 'The <b>heater core is leaking</b>. It’s behind the dash, so the leaking coolant makes a sweet smell inside the car and fogs up the windows. Little hot coolant gets through it, so there’s little heat. <b>Fix:</b> replace the heater core. It’s a big job, because the dash has to come apart.' }
  };
  var CKEYS = ['closed', 'open', 'pump', 'leak', 'fan', 'clog', 'heater'];

  CC.sims.coolpath = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    box.innerHTML = '<div class="simbar"><div class="simstep" id="cpstep"></div><div class="simstats" id="cpstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="cpsvg" viewBox="0 0 1600 1000" aria-label="An engine bay and the inside of a car, showing the cooling system"></svg></div>' +
      '<div id="cpfb" class="simfb"></div><div class="actions" id="cpact"></div>';
    var svg = box.querySelector('#cpsvg'), stepEl = box.querySelector('#cpstep'), fb = box.querySelector('#cpfb'), act = box.querySelector('#cpact'), stats = box.querySelector('#cpstats');
    var wrap = box.querySelector('.simwrap');
    var st = null, L = {};

    /* ---------- small helpers ---------- */
    function txt(x, y, s, cls, parent, anchor) { var e = mk('text', { x: x, y: y, 'text-anchor': anchor || 'middle', class: cls }, parent); e.textContent = s; return e; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text, label) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || strip(html), label || 'Read'); }
    function showStats() { stats.innerHTML = '<span>Part ' + st.part + ' of 4</span><span>Mistakes: ' + st.mistakes + '</span><span>♨️ Burns: ' + st.burns + '</span>'; }
    function nextOn(els) {
      els = (els || []).filter(function (e) { return !!e; });
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { if (els.indexOf(e) < 0) e.classList.remove('cc-next'); });
      els.forEach(function (e) { e.classList.add('cc-next'); });
    }
    function setStep(s, els) { if (stepEl.getAttribute('data-m') !== s) { stepEl.setAttribute('data-m', s); stepEl.innerHTML = '<b>' + ui.esc(s) + '</b> ' + ui.sayBtn(s); } nextOn(els); showStats(); }
    function plain(label) { return label.replace(/^[^A-Za-z]+/, '').replace(/\s*→\s*$/, ''); }
    function miss(html) { st.mistakes++; showStats(); say(html, 'bad', null, 'Read why'); sfx.click(); }
    function later(fn, ms) { var id = setTimeout(function () { if (svg.isConnected) fn(); }, ms); st.timers.push(id); return id; }
    function btn(label, primary, fn, bar) { var b = document.createElement('button'); b.className = 'btn' + (primary ? ' primary' : ''); b.textContent = label; b.onclick = fn; act.appendChild(b); if (primary) setStep(bar || 'Tap “' + plain(label) + '” below the picture.', [b]); return b; }
    function show(el, on, ms) { if (!el) return; el.style.transition = RM ? 'none' : 'opacity ' + (ms || 400) + 'ms'; el.style.opacity = on ? 1 : 0; }
    function spinAt(el, cx, cy) { el.style.transformBox = 'view-box'; el.style.transformOrigin = cx + 'px ' + cy + 'px'; return el; }
    function onKey(el, fn) { el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); }
    /* choice buttons (neutral, no marks); opts = [label, 1] for the right one, [label, whyHtml or function] for wrong ones */
    function ask(q, opts, onRight) {
      var o = shuffle(opts.slice());
      act.innerHTML = '<div class="coolp-q">' + ui.esc(q) + ' ' + ui.sayBtn(q + ' ' + o.map(function (x, i) { return (i + 1) + '. ' + x[0] + '.'; }).join(' '), 'Read') + '</div>' +
        '<div class="coolp-ch">' + o.map(function (x, i) { return '<button class="choice" data-i="' + i + '">' + ui.esc(x[0]) + '</button>'; }).join('') + '</div>';
      setStep(q + ' Pick an answer below the picture.', [].slice.call(act.querySelectorAll('.choice')));
      [].forEach.call(act.querySelectorAll('.choice'), function (b) {
        b.onclick = function () {
          if (st.busy) return;
          var x = o[+b.dataset.i];
          if (x[1] === 1) { act.innerHTML = ''; sfx.clip(); onRight(x); return; }
          b.disabled = true; b.classList.remove('cc-next');
          if (typeof x[1] === 'function') x[1](); else miss(x[1]);
        };
      });
    }

    /* ---------- colors: blue = cold, red = hot ---------- */
    function heatCol(g) {
      var c;
      if (g <= 0.5) { var k = Math.max(0, g / 0.5); c = [47 + (229 - 47) * k, 128 + (57 - 128) * k, 237 + (43 - 237) * k]; }
      else { var k2 = Math.min(1, (g - 0.5) / 0.5); c = [229 + (165 - 229) * k2, 57 + (14 - 57) * k2, 43 + (8 - 43) * k2]; }
      return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
    }
    function pipe(parent, d, key, w) {
      mk('path', { d: d, fill: 'none', stroke: '#4a5160', 'stroke-width': (w || 16) + 10, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, parent);
      L.col[key] = mk('path', { d: d, fill: 'none', stroke: heatCol(0), 'stroke-width': w || 16, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, parent);
    }
    function flowPath(key) { L.flow[key] = mk('path', { d: PATH[key], class: 'coolp-flow' }, L.flowG); }
    function flows(on, list) { list.forEach(function (k) { L.flow[k].classList.toggle('on', on); }); }
    var ENG_FLOW = ['jack', 'hsup', 'hcore', 'hret'], RAD_FLOW = ['upper', 'r1', 'r2', 'r3', 'lower'];

    /* ---------- the scene ---------- */
    function drawScene() {
      svg.innerHTML = '';
      L = { p: {}, col: {}, flow: {}, slot: {} };
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="coolp-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e97a6"/><stop offset=".5" stop-color="#b9c0cc"/><stop offset="1" stop-color="#8a93a2"/></linearGradient>' +
        '<linearGradient id="coolp-radg" x1="0" y1="0" x2="0" y2="1"><stop id="coolp-rg0" offset="0" stop-color="#2f80ed"/><stop id="coolp-rg1" offset="1" stop-color="#2f80ed"/></linearGradient>' +
        '<linearGradient id="coolp-leg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + heatCol(0) + '"/><stop offset=".5" stop-color="' + heatCol(0.25) + '"/><stop offset="1" stop-color="' + heatCol(0.5) + '"/></linearGradient>';
      L.rg0 = defs.querySelector('#coolp-rg0'); L.rg1 = defs.querySelector('#coolp-rg1');
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#e6e9ef' }, svg);
      mk('rect', { x: 1000, y: 0, width: 600, height: 810, fill: '#d3d8e2' }, svg);
      mk('line', { x1: 1000, y1: 0, x2: 1000, y2: 810, stroke: '#4a5170', 'stroke-width': 8 }, svg);
      var fw = txt(1022, 560, 'FIREWALL', 'coolp-lbl', svg); fw.setAttribute('transform', 'rotate(-90 1022 560)'); fw.style.fontSize = '18px';
      txt(20, 790, '◀ FRONT OF CAR', 'coolp-lbl', svg, 'start');

      L.world = mk('g', {}, svg);
      var E = mk('g', {}, L.world);
      /* fan (always there) */
      mk('circle', { cx: 320, cy: 450, r: 90, fill: 'rgba(30,34,48,.08)', stroke: '#4a5160', 'stroke-width': 6 }, E);
      L.fanB = spinAt(mk('g', {}, E), 320, 450);
      for (var b = 0; b < 5; b++) mk('ellipse', { cx: 320, cy: 405, rx: 20, ry: 44, fill: '#5d6577', transform: 'rotate(' + b * 72 + ' 320 450)' }, L.fanB);
      mk('circle', { cx: 320, cy: 450, r: 17, fill: '#2b3040' }, E);
      txt(320, 572, 'FAN', 'coolp-lbl', E);
      /* engine */
      mk('rect', { x: 520, y: 300, width: 380, height: 420, fill: 'url(#coolp-metal)', stroke: '#4a5160', 'stroke-width': 4 }, E);
      mk('rect', { x: 520, y: 228, width: 380, height: 72, fill: 'url(#coolp-metal)', stroke: '#4a5160', 'stroke-width': 4 }, E);
      mk('path', { d: 'M560,228 L560,212 Q560,200 574,200 L866,200 Q880,200 880,212 L880,228 Z', fill: '#3d4a6b', stroke: '#232a40', 'stroke-width': 4 }, E);
      [600, 720].forEach(function (x) { mk('rect', { x: x, y: 330, width: 100, height: 300, rx: 10, fill: '#5d6577' }, E); });
      pipe(E, PATH.jack, 'jack', 14);
      txt(710, 470, 'ENGINE', 'coolp-lblw', E).style.fontSize = '34px';
      /* alternator + crank pulley (always there) */
      mk('rect', { x: 413, y: 372, width: 84, height: 76, rx: 16, fill: '#8e97a6', stroke: '#4a5160', 'stroke-width': 4 }, E);
      txt(455, 360, 'ALTERNATOR', 'coolp-lbl', E).style.fontSize = '18px';

      /* ---- the 7 parts (hidden until placed) ---- */
      var g;
      g = L.p.rad = mk('g', {}, L.world);
      mk('rect', { x: 90, y: 230, width: 120, height: 440, fill: 'url(#coolp-radg)' }, g);
      for (var y = 240; y < 670; y += 13) mk('line', { x1: 90, y1: y, x2: 210, y2: y, stroke: 'rgba(20,24,36,.28)', 'stroke-width': 3 }, g);
      [105, 135, 165, 195].forEach(function (x) { mk('line', { x1: x, y1: 232, x2: x, y2: 668, stroke: 'rgba(20,24,36,.18)', 'stroke-width': 2 }, g); });
      mk('rect', { x: 84, y: 196, width: 132, height: 36, rx: 8, fill: '#7d8696', stroke: '#4a5160', 'stroke-width': 4 }, g);
      mk('rect', { x: 84, y: 668, width: 132, height: 36, rx: 8, fill: '#7d8696', stroke: '#4a5160', 'stroke-width': 4 }, g);
      mk('rect', { x: 138, y: 180, width: 24, height: 18, fill: '#7d8696', stroke: '#4a5160', 'stroke-width': 3 }, g);
      L.debris = mk('g', { opacity: 0 }, g);
      for (var d = 0; d < 90; d++) mk('circle', { cx: rnd(94, 206), cy: rnd(236, 664), r: rnd(4, 10), fill: ['#c9a86a', '#6b4a22', '#e8d8a8', '#2a2016'][d % 4] }, L.debris);
      var rl = txt(150, 458, 'RADIATOR', 'coolp-lblw', g); rl.setAttribute('transform', 'rotate(-90 150 450)');

      g = L.p.cap = mk('g', {}, L.world);
      mk('rect', { x: 122, y: 156, width: 56, height: 26, rx: 7, fill: '#2b3040', stroke: '#11141c', 'stroke-width': 3 }, g);
      [132, 144, 156, 168].forEach(function (x) { mk('line', { x1: x, y1: 160, x2: x, y2: 178, stroke: '#5d6577', 'stroke-width': 3 }, g); });
      txt(150, 140, 'CAP', 'coolp-lblw', g).style.fontSize = '18px';

      g = L.p.tank = mk('g', {}, L.world);
      mk('path', { d: PATH.tankh, fill: 'none', stroke: '#2b3040', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      mk('rect', { x: 250, y: 62, width: 90, height: 108, rx: 12, fill: 'rgba(255,255,255,.7)', stroke: '#4a5160', 'stroke-width': 4 }, g);
      L.tankFill = mk('rect', { x: 254, y: 92, width: 82, height: 74, fill: '#59c36a' }, g);
      mk('rect', { x: 280, y: 48, width: 30, height: 16, rx: 4, fill: '#2b3040' }, g);
      [[96, 'MAX'], [140, 'MIN']].forEach(function (m) { mk('line', { x1: 250, y1: m[0], x2: 272, y2: m[0], stroke: '#1b1e3a', 'stroke-width': 3 }, g); txt(346, m[0] + 6, m[1], 'coolp-lbl', g, 'start').style.fontSize = '16px'; });
      txt(295, 34, 'OVERFLOW TANK', 'coolp-lbl', g).style.fontSize = '18px';

      g = L.p.heater = mk('g', {}, L.world);
      pipe(g, PATH.hsup, 'hsup', 14);
      pipe(g, PATH.hret, 'hret', 14);
      mk('rect', { x: 1080, y: 310, width: 172, height: 104, rx: 8, fill: '#7d8696', stroke: '#4a5160', 'stroke-width': 4 }, g);
      L.col.heater = mk('path', { d: PATH.hcore, fill: 'none', stroke: heatCol(0), 'stroke-width': 12, 'stroke-linejoin': 'round' }, g);
      for (var x = 1090; x < 1250; x += 12) mk('line', { x1: x, y1: 314, x2: x, y2: 410, stroke: 'rgba(20,24,36,.22)', 'stroke-width': 2 }, g);
      txt(1166, 446, 'HEATER CORE', 'coolp-lblw', g);
      L.cabin = mk('g', {}, g);
      L.cabinAir = mk('g', { class: RM ? '' : 'coolp-air' }, L.cabin);
      [338, 362, 386].forEach(function (yy) { mk('path', { d: 'M1270,' + yy + ' L1380,' + yy + ' M1366,' + (yy - 10) + ' L1382,' + yy + ' L1366,' + (yy + 10), fill: 'none', stroke: heatCol(0), 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, L.cabinAir); });
      /* a seat */
      mk('path', { d: 'M1446,444 Q1446,430 1462,430 L1540,430 L1556,300 Q1560,284 1574,288 Q1584,292 1582,306 L1566,470 Q1564,486 1548,486 L1460,486 Q1446,486 1446,472 Z', fill: '#5d6577', stroke: '#2b3040', 'stroke-width': 4 }, L.cabin);
      mk('rect', { x: 1556, y: 252, width: 30, height: 40, rx: 10, fill: '#5d6577', stroke: '#2b3040', 'stroke-width': 4, transform: 'rotate(8 1571 272)' }, L.cabin);
      txt(1510, 520, 'SEAT', 'coolp-lbl', L.cabin).style.fontSize = '18px';
      L.cabinTxt = txt(1300, 640, 'Cabin air: cold', 'coolp-lbl', L.cabin); L.cabinTxt.style.fontSize = '26px';

      g = L.p.pump = mk('g', {}, L.world);
      mk('circle', { cx: 455, cy: 575, r: 48, fill: '#5b6475', stroke: '#2b3040', 'stroke-width': 4 }, g);
      mk('rect', { x: 490, y: 570, width: 32, height: 36, fill: '#5b6475' }, g);
      mk('circle', { cx: 455, cy: 575, r: 34, fill: '#c9ced8', stroke: '#2b3040', 'stroke-width': 4 }, g);
      L.pumpSp = spinAt(mk('g', {}, g), 455, 575);
      for (var s1 = 0; s1 < 3; s1++) mk('line', { x1: 455, y1: 547, x2: 455, y2: 603, stroke: '#4a5160', 'stroke-width': 6, transform: 'rotate(' + s1 * 60 + ' 455 575)' }, L.pumpSp);
      txt(512, 545, 'WATER PUMP', 'coolp-lblw', g, 'start');

      g = L.p.therm = mk('g', {}, L.world);
      mk('rect', { x: 503, y: 214, width: 64, height: 54, rx: 12, fill: '#7d8696', stroke: '#4a5160', 'stroke-width': 4 }, g);
      mk('circle', { cx: 535, cy: 240, r: 20, fill: '#2b3040' }, g);
      L.valve = mk('rect', { x: 531, y: 222, width: 8, height: 36, rx: 3, fill: '#ffcf33' }, g);
      txt(535, 190, 'THERMOSTAT', 'coolp-lblw', g);
      L.thermTag = txt(612, 262, '', 'coolp-lblw', g, 'start'); L.thermTag.style.fontSize = '20px';

      g = L.p.hoses = mk('g', {}, L.world);
      pipe(g, PATH.upper, 'upper', 16);
      pipe(g, PATH.lower, 'lower', 16);
      txt(390, 196, 'UPPER HOSE', 'coolp-lblw', g).style.fontSize = '18px';
      txt(300, 730, 'LOWER HOSE', 'coolp-lblw', g).style.fontSize = '18px';

      /* belt and pulleys go on top of the pump */
      var B = mk('g', {}, L.world);
      L.belt = mk('path', { d: 'M413,410 L413,700 A42,42 0 0 0 497,700 L497,410 A42,42 0 0 0 413,410 Z', class: 'coolp-belt' }, B);
      L.beltBroke = mk('g', { opacity: 0 }, B);
      mk('path', { d: 'M413,470 Q380,560 400,660 Q420,720 470,742', fill: 'none', stroke: '#1d2028', 'stroke-width': 11, 'stroke-linecap': 'round' }, L.beltBroke);
      mk('path', { d: 'M497,430 Q540,470 530,520', fill: 'none', stroke: '#1d2028', 'stroke-width': 11, 'stroke-linecap': 'round' }, L.beltBroke);
      mk('circle', { cx: 455, cy: 410, r: 30, fill: '#9aa3b2', stroke: '#2b3040', 'stroke-width': 4 }, B);
      L.altSp = spinAt(mk('g', {}, B), 455, 410);
      for (var s2 = 0; s2 < 3; s2++) mk('line', { x1: 455, y1: 388, x2: 455, y2: 432, stroke: '#4a5160', 'stroke-width': 5, transform: 'rotate(' + s2 * 60 + ' 455 410)' }, L.altSp);
      mk('circle', { cx: 455, cy: 700, r: 42, fill: '#9aa3b2', stroke: '#2b3040', 'stroke-width': 4 }, B);
      L.crankSp = spinAt(mk('g', {}, B), 455, 700);
      for (var s3 = 0; s3 < 3; s3++) mk('line', { x1: 455, y1: 664, x2: 455, y2: 736, stroke: '#4a5160', 'stroke-width': 6, transform: 'rotate(' + s3 * 60 + ' 455 700)' }, L.crankSp);
      txt(455, 765, 'BELT', 'coolp-lbl', B).style.fontSize = '18px';

      /* flow arrows, air, effects */
      L.flowG = mk('g', {}, L.world);
      ['jack', 'hsup', 'hcore', 'hret', 'upper', 'r1', 'r2', 'r3', 'lower'].forEach(flowPath);
      L.air = mk('g', { class: RM ? '' : 'coolp-air', opacity: 0 }, L.world);
      [300, 450, 600].forEach(function (yy) { mk('path', { d: 'M14,' + yy + ' L66,' + yy + ' M54,' + (yy - 11) + ' L68,' + yy + ' L54,' + (yy + 11), fill: 'none', stroke: '#4ab0f5', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, L.air); });
      txt(40, 250, 'AIR', 'coolp-lbl', L.air);
      L.extra = mk('g', {}, L.world);
      L.slots = mk('g', {}, svg);
      L.hot = mk('g', {}, svg);
      L.fx = mk('g', {}, svg);

      /* dashboard: temperature gauge + battery light */
      var D = mk('g', {}, svg);
      mk('rect', { x: 1030, y: 40, width: 556, height: 220, rx: 22, fill: '#1b1e3a', stroke: '#4a5170', 'stroke-width': 6 }, D);
      drawGauge(D);
      L.batt = mk('rect', { x: 1420, y: 96, width: 120, height: 76, rx: 14, fill: '#14161f', stroke: '#4a5170', 'stroke-width': 4 }, D);
      L.battIcon = mk('g', {}, D);
      mk('rect', { x: 1446, y: 116, width: 68, height: 42, rx: 5, fill: 'none', stroke: '#4a4f5e', 'stroke-width': 6 }, L.battIcon);
      mk('rect', { x: 1456, y: 108, width: 12, height: 8, fill: '#4a4f5e' }, L.battIcon); mk('rect', { x: 1492, y: 108, width: 12, height: 8, fill: '#4a4f5e' }, L.battIcon);
      txt(1480, 212, 'Battery light', 'coolp-gt', D).style.fontSize = '20px';
      /* legend */
      var G = mk('g', {}, svg);
      txt(1340, 716, 'Coolant temperature', 'coolp-lbl', G);
      mk('rect', { x: 1160, y: 734, width: 360, height: 24, rx: 12, fill: 'url(#coolp-leg)', stroke: '#4a5160', 'stroke-width': 2 }, G);
      txt(1160, 790, 'COLD', 'coolp-lbl', G, 'start').style.fontSize = '18px'; txt(1520, 790, 'HOT', 'coolp-lbl', G, 'end').style.fontSize = '18px';
      L.panel = mk('g', {}, svg);
      KEYS.forEach(function (k) { L.p[k].style.opacity = 0; });
      L.cabin.style.opacity = 0;
    }
    function drawGauge(D) {
      function pt(g, r) { var a = (-70 + 140 * g) * Math.PI / 180; return [GC[0] + r * Math.sin(a), GC[1] - r * Math.cos(a)]; }
      function arc(g0, g1, r, col, w) { var a = pt(g0, r), b = pt(g1, r); mk('path', { d: 'M' + a[0] + ',' + a[1] + ' A' + r + ',' + r + ' 0 0 1 ' + b[0] + ',' + b[1], fill: 'none', stroke: col, 'stroke-width': w }, D); }
      arc(0, 1, 120, '#4a5170', 10); arc(0, 0.14, 120, '#4ab0f5', 12); arc(0.86, 1, 120, '#f2464b', 12);
      for (var i = 0; i <= 8; i++) { var q1 = pt(i / 8, 104), q2 = pt(i / 8, 128); mk('line', { x1: q1[0], y1: q1[1], x2: q2[0], y2: q2[1], stroke: '#eef0fa', 'stroke-width': i === 4 ? 7 : 3 }, D); }
      var c = pt(0, 84), h = pt(1, 84); txt(c[0], c[1] + 10, 'C', 'coolp-gt', D); txt(h[0], h[1] + 10, 'H', 'coolp-gt', D);
      txt(GC[0], GC[1] + 48, '🌡️ TEMP', 'coolp-gt', D).style.fontSize = '22px';
      L.needle = mk('g', {}, D);
      mk('line', { x1: GC[0], y1: GC[1] + 14, x2: GC[0], y2: GC[1] - 112, stroke: '#ff5a3c', 'stroke-width': 7, 'stroke-linecap': 'round' }, L.needle);
      mk('circle', { cx: GC[0], cy: GC[1], r: 13, fill: '#eef0fa' }, D);
    }
    function needle(g) { L.needle.setAttribute('transform', 'rotate(' + (-70 + 140 * Math.max(0, Math.min(1, g))) + ' ' + GC[0] + ' ' + GC[1] + ')'); }
    function battLamp(on) {
      [].forEach.call(L.battIcon.querySelectorAll('rect'), function (r) { if (r.getAttribute('fill') === 'none') r.setAttribute('stroke', on ? '#ff3b2a' : '#4a4f5e'); else r.setAttribute('fill', on ? '#ff3b2a' : '#4a4f5e'); });
      L.batt.style.filter = on ? 'drop-shadow(0 0 12px #ff3b2a)' : '';
    }
    /* v = { eng, upper, radTop, radBot, lower, heater, g } */
    function paintView(v) {
      L.col.jack.setAttribute('stroke', heatCol(v.eng));
      L.col.hsup.setAttribute('stroke', heatCol(v.heater)); L.col.heater.setAttribute('stroke', heatCol(v.heater)); L.col.hret.setAttribute('stroke', heatCol(v.heater * 0.85));
      L.col.upper.setAttribute('stroke', heatCol(v.upper)); L.col.lower.setAttribute('stroke', heatCol(v.lower));
      L.rg0.setAttribute('stop-color', heatCol(v.radTop)); L.rg1.setAttribute('stop-color', heatCol(v.radBot));
      [].forEach.call(L.cabinAir.querySelectorAll('path'), function (p) { p.setAttribute('stroke', heatCol(v.heater)); });
      L.cabinTxt.textContent = 'Cabin air: ' + (v.heater < 0.18 ? 'cold' : v.heater < 0.38 ? 'barely warm' : 'warm');
      needle(v.g);
      status();
    }
    /* Part 2: colors come from the engine temperature and the thermostat */
    function liveView() {
      var g = st.g, open = st.therm === 'open';
      return { g: g, eng: g, heater: g, upper: open ? g : 0, radTop: open ? g * 0.96 : 0, radBot: open ? g * 0.45 : 0, lower: open ? g * 0.45 : 0 };
    }
    function tempTo(target, ms, cb) {
      var from = st.g, t0 = performance.now(), my = ++st.tTok;
      if (RM || !ms) { st.g = target; paintView(liveView()); if (cb) cb(); return; }
      (function step(now) {
        if (my !== st.tTok || !svg.isConnected) return;
        var k = Math.min(1, (now - t0) / ms); st.g = from + (target - from) * k; paintView(liveView());
        if (k < 1) requestAnimationFrame(step); else if (cb) cb();
      })(t0);
    }
    function status() {
      if (!L.s1 || !L.s1.isConnected) return;
      var g = st.g, open = st.therm === 'open';
      L.s1.textContent = 'Thermostat: ' + (open ? 'OPEN' : 'CLOSED');
      L.s1.style.fill = open ? '#16804e' : '#1f5fae';
      L.s2.textContent = open ? 'Hot coolant goes through the radiator to be cooled.' : 'Coolant stays in the engine and the heater core. The radiator is skipped.';
      L.s3.textContent = 'Engine: ' + (g < 0.15 ? 'cold' : g < 0.45 ? 'warming up' : g <= 0.56 ? 'normal' : g < 0.8 ? 'getting hot' : 'too hot');
      L.s4.textContent = st.fan ? 'Cooling fan: ON' : st.air ? 'Air: from driving' : '';
    }
    function statusPanel() {
      var P = L.panel; P.innerHTML = '';
      mk('rect', { x: 14, y: 818, width: 1572, height: 170, rx: 16, fill: '#fffdf5', stroke: '#9aa3b8', 'stroke-width': 4 }, P);
      L.s1 = txt(40, 878, '', 'coolp-big', P, 'start'); L.s1.style.fontSize = '40px';
      L.s2 = txt(40, 940, '', 'coolp-lbl', P, 'start'); L.s2.style.fontSize = '28px';
      L.s3 = txt(1560, 878, '', 'coolp-big', P, 'end');
      L.s4 = txt(1560, 940, '', 'coolp-lbl', P, 'end'); L.s4.style.fontSize = '28px';
      status();
    }
    function setTherm(state) {
      st.therm = state;
      L.valve.setAttribute('transform', state === 'open' ? 'rotate(90 535 240)' : '');
      L.valve.style.opacity = state === 'none' ? 0 : 1;
      L.thermTag.textContent = state === 'open' ? 'OPEN' : state === 'closed' ? 'CLOSED' : '';
      L.thermTag.style.fill = state === 'open' ? '#3ecf8e' : '#fff';
      status();
    }
    function running(on) {
      st.run = on;
      L.belt.classList.toggle('run', on && !RM);
      [L.altSp, L.crankSp, L.pumpSp].forEach(function (e) { e.classList.toggle('coolp-spin', on && !RM); });
    }
    function fan(on) { st.fan = on; L.fanB.classList.toggle('coolp-spin', on && !RM); }
    function steamOn(x, y) {
      var g = mk('g', { 'data-steam': 1 }, L.extra);
      for (var i = 0; i < 5; i++) {
        var c = mk('circle', { cx: x + rnd(-60, 60), cy: y, r: rnd(18, 30), fill: '#ffffff', opacity: RM ? 0.5 : 0 }, g);
        if (!RM) c.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { opacity: 0.75, offset: 0.3 }, { transform: 'translate(' + rnd(-30, 30) + 'px,-140px) scale(1.8)', opacity: 0 }], { duration: 2200, delay: i * 440, iterations: Infinity, easing: 'ease-out' });
      }
      return g;
    }

    /* ---------- dragging (mouse and touch) ---------- */
    function moveTo(o, x, y) { o.x = x; o.y = y; o.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function goHome(o) {
      var fx = o.x, fy = o.y, t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / 320), e = 1 - Math.pow(1 - k, 3); moveTo(o, fx + (o.hx - fx) * e, fy + (o.hy - fy) * e); if (k < 1) requestAnimationFrame(step); })(t0);
    }
    function draggable(o) {
      var grab = null;
      o.g.addEventListener('pointerdown', function (ev) {
        if (st.busy || !o.can()) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = { dx: p.x - o.x, dy: p.y - o.y, sx: o.x, sy: o.y, p: p };
        o.g.parentNode.appendChild(o.g);
        o.g.setPointerCapture(ev.pointerId); o.g.classList.add('drag'); svg.classList.add('dragging');
      });
      o.g.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); grab.p = p; moveTo(o, p.x - grab.dx, p.y - grab.dy); if (o.move) o.move(p); });
      function up() {
        if (!grab) return; var g0 = grab; grab = null; o.g.classList.remove('drag'); svg.classList.remove('dragging');
        if (Math.hypot(o.x - g0.sx, o.y - g0.sy) < 12) { moveTo(o, g0.sx, g0.sy); if (o.tap) o.tap(); return; }
        o.drop(g0.p);
      }
      o.g.addEventListener('pointerup', up); o.g.addEventListener('pointercancel', up);
      onKey(o.g, function () { if (o.tap) o.tap(); });
    }

    /* ================= Part 1: build it ================= */
    function tileIcon(k, g) {
      var c = [107, 58];
      if (k === 'rad') { mk('rect', { x: 72, y: 26, width: 70, height: 66, fill: '#2f80ed' }, g); for (var y = 32; y < 92; y += 9) mk('line', { x1: 72, y1: y, x2: 142, y2: y, stroke: 'rgba(0,0,0,.3)', 'stroke-width': 2 }, g); mk('rect', { x: 66, y: 16, width: 82, height: 12, rx: 3, fill: '#7d8696' }, g); mk('rect', { x: 66, y: 90, width: 82, height: 12, rx: 3, fill: '#7d8696' }, g); }
      else if (k === 'pump') { mk('circle', { cx: c[0], cy: c[1], r: 40, fill: '#5b6475' }, g); mk('circle', { cx: c[0], cy: c[1], r: 27, fill: '#c9ced8' }, g); for (var i = 0; i < 3; i++) mk('line', { x1: 107, y1: 36, x2: 107, y2: 80, stroke: '#4a5160', 'stroke-width': 5, transform: 'rotate(' + i * 60 + ' 107 58)' }, g); }
      else if (k === 'therm') { mk('rect', { x: 78, y: 18, width: 58, height: 46, rx: 10, fill: '#7d8696' }, g); mk('circle', { cx: 107, cy: 41, r: 16, fill: '#2b3040' }, g); mk('rect', { x: 103, y: 26, width: 8, height: 30, rx: 3, fill: '#ffcf33' }, g); mk('path', { d: 'M95,68 L119,74 L95,80 L119,86 L95,92 L119,98', fill: 'none', stroke: '#b9c0cc', 'stroke-width': 5 }, g); }
      else if (k === 'hoses') { mk('path', { d: 'M60,36 C100,36 120,18 156,22', fill: 'none', stroke: '#2b3040', 'stroke-width': 14, 'stroke-linecap': 'round' }, g); mk('path', { d: 'M60,90 C100,92 120,74 156,70', fill: 'none', stroke: '#2b3040', 'stroke-width': 14, 'stroke-linecap': 'round' }, g); }
      else if (k === 'heater') { mk('rect', { x: 66, y: 30, width: 84, height: 58, rx: 6, fill: '#7d8696' }, g); mk('path', { d: 'M74,40 L142,40 L142,56 L74,56 L74,72 L142,72', fill: 'none', stroke: '#e5392b', 'stroke-width': 7 }, g); mk('line', { x1: 50, y1: 46, x2: 66, y2: 46, stroke: '#2b3040', 'stroke-width': 9 }, g); mk('line', { x1: 50, y1: 76, x2: 66, y2: 76, stroke: '#2b3040', 'stroke-width': 9 }, g); }
      else if (k === 'tank') { mk('rect', { x: 78, y: 20, width: 58, height: 80, rx: 9, fill: 'rgba(255,255,255,.8)', stroke: '#4a5160', 'stroke-width': 3 }, g); mk('rect', { x: 81, y: 46, width: 52, height: 51, fill: '#59c36a' }, g); mk('rect', { x: 96, y: 10, width: 22, height: 12, rx: 3, fill: '#2b3040' }, g); mk('line', { x1: 78, y1: 42, x2: 92, y2: 42, stroke: '#1b1e3a', 'stroke-width': 2 }, g); mk('line', { x1: 78, y1: 74, x2: 92, y2: 74, stroke: '#1b1e3a', 'stroke-width': 2 }, g); }
      else { mk('circle', { cx: c[0], cy: c[1], r: 38, fill: '#2b3040' }, g); mk('circle', { cx: c[0], cy: c[1], r: 24, fill: 'none', stroke: '#5d6577', 'stroke-width': 5 }, g); mk('rect', { x: 63, y: 52, width: 14, height: 12, fill: '#2b3040' }, g); mk('rect', { x: 137, y: 52, width: 14, height: 12, fill: '#2b3040' }, g); }
    }
    function slotScore(k, p) {
      var s = SLOT[k], best = 9;
      s.pts.forEach(function (q) { best = Math.min(best, Math.hypot(p.x - q[0], p.y - q[1]) / s.r); });
      return best;
    }
    function nearestSlot(p) {
      var bk = null, bs = 1;
      KEYS.forEach(function (k) { var s = slotScore(k, p); if (s < bs) { bs = s; bk = k; } });
      return bk;
    }
    function buildStage() {
      st.stage = 'build'; st.part = 1; st.placed = {}; st.sel = null;
      /* sample the hose paths for drop testing */
      var pts = [];
      [L.col.upper, L.col.lower].forEach(function (pth) { var len = pth.getTotalLength(); for (var i = 1; i < 10; i++) { var q = pth.getPointAtLength(len * i / 10); pts.push([q.x, q.y]); } });
      SLOT.hoses.pts = pts;
      /* the dashed spots */
      L.slots.innerHTML = '';
      function slotEl(k, el) { el.setAttribute('tabindex', 0); el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'An empty spot for a part'); L.slot[k] = el; el.addEventListener('click', function () { slotTap(k); }); onKey(el, function () { slotTap(k); }); return el; }
      slotEl('rad', mk('rect', { x: 84, y: 196, width: 132, height: 508, rx: 10, class: 'coolp-slot' }, L.slots));
      slotEl('cap', mk('rect', { x: 120, y: 150, width: 60, height: 34, rx: 8, class: 'coolp-slot' }, L.slots));
      slotEl('tank', mk('rect', { x: 250, y: 56, width: 90, height: 114, rx: 12, class: 'coolp-slot' }, L.slots));
      slotEl('pump', mk('circle', { cx: 455, cy: 575, r: 52, class: 'coolp-slot' }, L.slots));
      slotEl('therm', mk('rect', { x: 501, y: 212, width: 68, height: 58, rx: 12, class: 'coolp-slot' }, L.slots));
      slotEl('heater', mk('rect', { x: 1076, y: 306, width: 180, height: 112, rx: 10, class: 'coolp-slot' }, L.slots));
      var hg = slotEl('hoses', mk('g', {}, L.slots));
      [PATH.upper, PATH.lower].forEach(function (d) { mk('path', { d: d, class: 'coolp-slot line' }, hg); mk('path', { d: d, class: 'coolp-slothit' }, hg); });
      /* the parts tray */
      L.panel.innerHTML = '';
      L.tray = mk('rect', { x: 0, y: 810, width: 1600, height: 190, fill: '#c9cfdb' }, L.panel);
      txt(800, 840, 'PARTS: drag each one to its spot (or tap a part, then tap its spot)', 'coolp-lbl', L.panel);
      st.tiles = shuffle(KEYS.slice()).map(function (k, i) {
        var o = { k: k, hx: 14 + i * 226, hy: 852, g: mk('g', { class: 'coolp-tile', tabindex: 0, role: 'button', 'aria-label': PART[k].name }, L.panel) };
        mk('rect', { x: 0, y: 0, width: 212, height: 140, rx: 16, fill: '#fff', stroke: '#9aa3b8', 'stroke-width': 3, class: 'coolp-tbg' }, o.g);
        tileIcon(k, o.g);
        txt(106, 128, PART[k].name, 'coolp-tname', o.g);
        moveTo(o, o.hx, o.hy);
        o.can = function () { return st.stage === 'build'; };
        o.move = function (p) { var n = nearestSlot(p); KEYS.forEach(function (kk) { if (L.slot[kk]) setNear(kk, kk === n); }); };
        o.drop = function (p) { KEYS.forEach(function (kk) { setNear(kk, false); }); var n = nearestSlot(p); if (!n) { goHome(o); return say('Drop it on one of the dashed spots.', ''); } tryPlace(o, n); };
        o.tap = function () {
          if (st.sel === o) { unsel(); return buildPrompt(); }
          unsel(); st.sel = o; o.g.classList.add('sel');
          say('<b>' + PART[k].name + '</b> picked up. Now tap its spot in the picture.', '');
          setStep('Now tap the spot where the ' + PART[k].name.toLowerCase() + ' goes.', emptySlots());
        };
        draggable(o); return o;
      });
      buildPrompt();
      say('Coolant carries heat away from the engine. Put each part of the cooling system in its spot. Each part tells you what it does.', '');
    }
    function setNear(k, on) { var el = L.slot[k]; if (!el) return; (el.tagName === 'g' ? [].slice.call(el.querySelectorAll('.coolp-slot')) : [el]).forEach(function (e) { e.classList.toggle('near', on); }); }
    function emptySlots() { return KEYS.filter(function (k) { return !st.placed[k]; }).map(function (k) { return L.slot[k]; }); }
    function unsel() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; }
    function buildPrompt() {
      var n = KEYS.length - Object.keys(st.placed).length;
      setStep('Drag each part to its spot. ' + n + ' part' + (n === 1 ? '' : 's') + ' to go.', st.tiles.map(function (t) { return t.g; }).concat(emptySlots()));
    }
    function slotTap(k) {
      if (st.stage !== 'build' || st.busy) return;
      if (!st.sel) return say('First pick a part from the tray below (drag it here, or tap it and then tap this spot).', '');
      var o = st.sel; unsel(); tryPlace(o, k);
    }
    function tryPlace(o, k) {
      if (o.k !== k) {
        goHome(o); buildPrompt();
        return miss('<b>✗ That spot is for the ' + PART[k].name.toLowerCase() + '.</b> It goes ' + PART[k].loc + '.' +
          '<div class="rightans">The <b>' + PART[o.k].name.toLowerCase() + '</b> goes ' + PART[o.k].loc + '.</div>');
      }
      o.g.remove(); st.tiles = st.tiles.filter(function (t) { return t !== o; });
      st.placed[k] = 1; if (L.slot[k]) { L.slot[k].remove(); delete L.slot[k]; }
      show(L.p[k], true, 500); if (k === 'heater') show(L.cabin, true, 500);
      sfx.clip();
      if (st.tiles.length) { say('<b>✓ ' + PART[k].name + '.</b> ' + PART[k].does, 'good'); return buildPrompt(); }
      L.panel.innerHTML = '';
      say('<b>✓ ' + PART[k].name + '.</b> ' + PART[k].does + '<div class="rightans"><b>The cooling system is built!</b> The path: <b>water pump → engine → thermostat → upper hose → radiator → lower hose → back to the pump</b>. Some hot coolant also takes a side trip through the heater core.</div>', 'good');
      warmStage();
    }

    /* ================= Part 2: warm it up ================= */
    var TAPS = {
      rad: { r: [80, 196, 140, 508] }, cap: { c: [150, 168, 40] }, tank: { r: [244, 50, 102, 126] },
      pump: { c: [455, 575, 56] }, therm: { c: [535, 240, 44] }, heater: { r: [1070, 300, 192, 124] }, fan: { c: [320, 450, 92] }
    };
    function hotspots(list, fn) {
      L.hot.innerHTML = ''; var els = {};
      list.forEach(function (k) {
        var t = TAPS[k], el = t.r ? mk('rect', { x: t.r[0], y: t.r[1], width: t.r[2], height: t.r[3], rx: 12, class: 'coolp-hs' }, L.hot) : mk('circle', { cx: t.c[0], cy: t.c[1], r: t.c[2], class: 'coolp-hs' }, L.hot);
        el.setAttribute('tabindex', 0); el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'A part of the cooling system');
        el.addEventListener('click', function () { fn(k); }); onKey(el, function () { fn(k); });
        els[k] = el;
      });
      return els;
    }
    function tapQ(q, want, hint, fact, then) {
      var list = ['rad', 'cap', 'tank', 'pump', 'therm', 'heater', 'fan'], tries = 0, els;
      els = hotspots(list, function (k) {
        if (st.busy) return;
        if (k !== want) {
          tries++;
          var why = '<b>✗ That’s the ' + PART[k].name.toLowerCase() + '.</b> ' + PART[k].short;
          if (tries >= 2) { els[want].classList.add('show'); return miss(why + '<div class="rightans">It’s the <b>' + PART[want].name.toLowerCase() + '</b> (the orange outline). ' + hint + '</div>'); }
          return miss(why + '<div class="rightans">Hint: ' + hint + '</div>');
        }
        sfx.clip(); L.hot.innerHTML = '';
        say('<b>✓ The ' + PART[want].name.toLowerCase() + '.</b> ' + fact, 'good');
        then();
      });
      setStep(q, list.map(function (k) { return els[k]; }));
    }
    function warmStage() {
      st.stage = 'warm'; st.part = 2; act.innerHTML = '';
      st.g = 0; statusPanel(); setTherm('closed'); paintView(liveView()); showStats();
      btn('🔑 Start the cold engine', true, function () {
        act.innerHTML = ''; st.busy = true; setStep('Watch where the coolant goes…');
        sfx.crank(); later(sfx.vroom, 700);
        later(function () {
          running(true); flows(true, ENG_FLOW);
          say('The engine is running. The <b>water pump</b> is turning, and the coolant is moving. Watch the colors: <b>blue = cold</b>, <b>red = hot</b>.', '');
          tempTo(0.24, 3200, function () {
            st.busy = false;
            ask('The engine is still cold. Why isn’t any coolant going to the radiator yet?', [
              ['The thermostat is closed, so the engine warms up faster', 1],
              ['The water pump is off until the engine gets hot', '<b>✗ No.</b> The belt turns the water pump, so it spins any time the engine runs. Look: coolant is already moving through the engine and the heater core.<div class="rightans">The <b>thermostat</b> is closed. It keeps the coolant in the engine until the engine warms up.</div>'],
              ['The radiator cap is blocking it', '<b>✗ No.</b> The radiator cap seals the top of the radiator and holds pressure. It doesn’t block the flow from the engine.<div class="rightans">The <b>thermostat</b> is closed. It keeps the coolant in the engine until the engine warms up.</div>'],
              ['The coolant is too low', '<b>✗ No.</b> The overflow tank is full, and coolant is moving through the engine. It just isn’t going to the radiator yet.<div class="rightans">The <b>thermostat</b> is closed. It keeps the coolant in the engine until the engine warms up.</div>']
            ], warmMore);
          });
        }, 800);
      });
    }
    function warmMore() {
      say('<b>✓ Right.</b> While the engine is cold, the <b>thermostat stays closed</b>. Coolant goes around only inside the engine (and through the heater core), so the engine warms up fast. Watch the gauge.', 'good');
      st.busy = true; setStep('Watch the temperature gauge and the thermostat…');
      tempTo(0.5, RM ? 0 : 4200, function () {
        setTherm('open'); sfx.click(); F.tone(660, 0.12, 0.12, 'sine');
        flows(true, RAD_FLOW); show(L.air, true, 500); st.air = true; paintView(liveView());
        st.busy = false;
        say('<b>The gauge reached the middle: normal.</b> The thermostat <b>opened</b>. Now hot coolant leaves the engine through the upper hose, cools down in the radiator, and comes back through the lower hose to the pump.', '');
        later(function () {
          tapQ('Hot coolant reaches the radiator. Which part cools the coolant with air? Tap it.', 'rad',
            'It’s at the very front of the car, where air rushes in.',
            'Hot coolant goes in at the top. Air flowing through the thin fins takes the heat away, so the coolant comes out the bottom cooler (red at the top, bluer at the bottom).',
            heaterQ);
        }, RM ? 0 : 600);
      });
    }
    function heaterQ() {
      later(function () {
        tapQ('It’s a cold winter morning. Which part heats the air inside the car? Tap it.', 'heater',
          'Look behind the dashboard, inside the car.',
          'It’s like a small radiator behind the dash. Hot coolant flows through it, and the blower fan pushes air across it into the cabin. That’s why the heater blows cold air until the engine warms up.',
          trafficStep);
      }, RM ? 0 : 400);
    }
    function trafficStep() {
      act.innerHTML = '';
      btn('🚦 Stop in traffic', true, function () {
        act.innerHTML = ''; st.busy = true; show(L.air, false, 400); st.air = false; status();
        setStep('Watch the gauge while the car sits in traffic…');
        say('The car is stopped in traffic. No wind is blowing through the radiator now.', '');
        tempTo(0.72, RM ? 0 : 2600, function () {
          st.busy = false;
          tapQ('No air is moving through the radiator, and the gauge is climbing. Which part pulls air through it? Tap it.', 'fan',
            'Look right behind the radiator.',
            'It pulls air through the radiator when the car is stopped or moving slowly. On the highway, the wind does most of that work.',
            function () {
              fan(true); show(L.air, true, 400); st.busy = true; sfx.vroom(); status();
              setStep('Watch the gauge…');
              tempTo(0.5, RM ? 0 : 2200, function () {
                st.busy = false;
                say('<b>✓ Back to normal.</b> The cooling fan pulled air through the radiator, and the gauge dropped back to the middle. The fan does this job when the car is stopped or slow. On the highway, the wind does most of it.', 'good');
                act.innerHTML = ''; btn('Next: safety →', true, safetyStage);
              });
            });
        });
      });
    }

    /* ================= Part 3: safety ================= */
    function steamBurst(then) {
      st.busy = true; st.burns++; st.mistakes++; showStats();
      wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
      F.noise(1.8, 0.55, 3200); F.noise(0.6, 0.4, 900);
      var g = mk('g', {}, L.fx);
      for (var i = 0; i < (RM ? 6 : 26); i++) {
        var c = mk('circle', { cx: 150 + rnd(-20, 20), cy: 160, r: rnd(16, 34), fill: i % 3 ? '#ffffff' : '#dfe8f2', opacity: RM ? 0.8 : 0 }, g);
        if (!RM) c.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0.95 }, { transform: 'translate(' + rnd(-160, 220) + 'px,' + rnd(-160, -40) + 'px) scale(3)', opacity: 0 }], { duration: rnd(1000, 1800), delay: i * 30, easing: 'ease-out', fill: 'forwards' });
      }
      var t = txt(380, 150, 'PSSSHHH!', 'boomtxt', g); t.style.fontSize = '80px';
      if (!RM) t.animate([{ transform: 'scale(.2) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
      later(function () { g.remove(); st.busy = false; then(); }, RM ? 400 : 1500);
    }
    function safetyStage() {
      st.stage = 'safety'; st.part = 3; act.innerHTML = '';
      running(false); fan(false); flows(false, ENG_FLOW.concat(RAD_FLOW)); show(L.air, false, 300); L.panel.innerHTML = '';
      st.g = 0.9; paintView(liveView()); L.thermTag.textContent = '';
      var steam = steamOn(700, 190);
      say('<b>Part 3: Safety.</b> You pulled over with a hot engine and turned it off. The overflow tank looks low, and you want to check the coolant.', '');
      var burn = function (why) {
        return function () {
          steamBurst(function () {
            say('<b>♨️ Burned!</b> ' + why + '<div class="rightans">Wait until the engine and the overflow tank are cool to the touch.</div>', 'bad', null, 'Read why');
          });
        };
      };
      ask('When is it safe to open the radiator cap?', [
        ['When the engine and the overflow tank are cool to the touch', 1],
        ['Right away, if you hold a rag over the cap', burn('A rag doesn’t stop it. The coolant is under pressure and hotter than boiling. When the cap comes off, the pressure drops and it sprays out as scalding steam and coolant.')],
        ['While the engine is running, so the coolant keeps moving', burn('A running engine keeps the coolant hot and under pressure, and the water pump pushes it out even harder.')],
        ['As soon as the gauge drops back to the middle', burn('The middle of the gauge is normal running temperature. The coolant is still hotter than boiling and under pressure.')]
      ], function () {
        steam.remove();
        say('<b>⚠️ Never open the radiator cap on a hot engine.</b> The coolant is under pressure and hotter than boiling, so it can spray out and burn you. Wait at least 30 minutes, until the engine and the overflow tank are cool to the touch. Many overflow tanks are under pressure too, so never open one hot either. Then add 50/50 coolant at the overflow tank.', 'good coolp-safe');
        btn('Next: fix 4 cars →', true, function () { st.ci = 0; caseStage(); });
      });
    }

    /* ================= Part 4: troubleshoot ================= */
    function clearCase() {
      L.extra.innerHTML = ''; L.hot.innerHTML = ''; L.panel.innerHTML = '';
      L.debris.setAttribute('opacity', 0); battLamp(false);
      L.belt.style.opacity = 1; L.beltBroke.setAttribute('opacity', 0);
      L.tankFill.setAttribute('y', 92); L.tankFill.setAttribute('height', 74);
      running(false); fan(false); flows(false, ENG_FLOW.concat(RAD_FLOW)); show(L.air, false, 0);
      setTherm('none');
    }
    function caseStage() {
      st.stage = 'case'; st.part = 4; act.innerHTML = ''; fb.innerHTML = '';
      clearCase();
      var key = st.cases[st.ci], c = CASES[key], v = c.view;
      paintView(v);
      if (v.steam) steamOn(700, 190);
      if (v.batt) battLamp(true);
      if (v.low) { L.tankFill.setAttribute('y', 148); L.tankFill.setAttribute('height', 18); }
      if (v.debris) L.debris.setAttribute('opacity', 1);
      if (v.puddle) { mk('ellipse', { cx: 330, cy: 796, rx: 130, ry: 14, fill: '#59c36a', opacity: 0.85 }, L.extra); }
      if (v.snow) { var s = txt(1330, 540, '❄️ 15°F outside', 'coolp-lbl', L.extra); s.style.fontSize = '28px'; }
      if (v.fog) {
        mk('rect', { x: 1006, y: 270, width: 594, height: 430, fill: '#ffffff', opacity: 0.55 }, L.extra);
        var f1 = txt(1330, 524, 'Foggy windows', 'coolp-big', L.extra); f1.style.fill = '#4a5170';
        txt(1330, 560, 'Sweet smell inside', 'coolp-lbl', L.extra).style.fill = '#4a5170';
      }
      /* the work order card */
      var P = L.panel;
      mk('rect', { x: 14, y: 814, width: 1572, height: 176, rx: 16, fill: '#fffdf5', stroke: '#9aa3b8', 'stroke-width': 4 }, P);
      txt(40, 856, 'WORK ORDER: car ' + (st.ci + 1) + ' of 4', 'coolp-big', P, 'start').style.fontSize = '30px';
      c.clues.forEach(function (cl, i) { txt(40, 900 + i * 36, '•  ' + cl, 'coolp-lbl', P, 'start').style.fontSize = '25px'; });
      say('<b>Car ' + (st.ci + 1) + ' of 4.</b> The driver says: “' + c.say + '” Read the work order and the picture.', '');
      var others = shuffle(CKEYS.filter(function (k) { return k !== key; })).slice(0, 3);
      var opts = shuffle([key].concat(others));
      var q = 'What is the most likely cause?';
      act.innerHTML = '<div class="coolp-q">' + ui.esc(q) + ' ' + ui.sayBtn(q + ' ' + opts.map(function (k, i) { return (i + 1) + '. ' + CASES[k].name + '.'; }).join(' '), 'Read') + '</div>' +
        '<div class="coolp-ch">' + opts.map(function (k) { return '<button class="choice" data-k="' + k + '">' + ui.esc(CASES[k].name) + '</button>'; }).join('') + '</div>';
      var bs = [].slice.call(act.querySelectorAll('.choice')), missed = false;
      setStep('Car ' + (st.ci + 1) + ' of 4: ' + q + ' Pick an answer below the picture.', bs);
      bs.forEach(function (b) {
        b.onclick = function () {
          if (st.busy) return;
          var k = b.dataset.k;
          if (k !== key) {
            if (!missed) { missed = true; st.caseMiss.push(key); }
            bs.forEach(function (x) { if (x.dataset.k !== key) { x.disabled = true; x.classList.remove('cc-next'); } });
            var rb = bs.filter(function (x) { return x.dataset.k === key; })[0];
            miss('<b>✗ Probably not: ' + CASES[k].name.toLowerCase() + '.</b> ' + CASES[k].sig + ' That doesn’t match this car.' +
              '<div class="rightans">The answer: <b>' + CASES[key].name + '</b>. ' + CASES[key].sig + ' Tap it to see what happened.</div>');
            setStep('The answer is “' + CASES[key].name + '.” Tap it to see what happened.', [rb]);
            return;
          }
          act.innerHTML = ''; sfx.clip(); reveal(key);
        };
      });
    }
    function ring(parent, shape) { return shape.r ? mk('rect', { x: shape.r[0], y: shape.r[1], width: shape.r[2], height: shape.r[3], rx: 14, class: 'coolp-ring' }, parent) : mk('circle', { cx: shape.c[0], cy: shape.c[1], r: shape.c[2], class: 'coolp-ring' }, parent); }
    function drips(x0, y0, y1) {
      for (var i = 0; i < 3; i++) {
        var d = mk('ellipse', { cx: x0, cy: y0, rx: 6, ry: 9, fill: '#59c36a' }, L.extra);
        if (!RM) d.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + (y1 - y0) + 'px)', opacity: 0.4 }], { duration: 900, delay: i * 300, iterations: Infinity, easing: 'ease-in' });
      }
    }
    function reveal(key) {
      var c = CASES[key], X = L.extra, tag;
      if (key === 'closed') { setTherm('closed'); ring(X, TAPS.therm); tag = [650, 150, 'STUCK CLOSED']; L.thermTag.textContent = ''; }
      else if (key === 'open') { setTherm('open'); running(true); flows(true, ENG_FLOW.concat(RAD_FLOW)); ring(X, TAPS.therm); tag = [650, 150, 'STUCK OPEN']; L.thermTag.textContent = ''; }
      else if (key === 'pump') { L.belt.style.opacity = 0; L.beltBroke.setAttribute('opacity', 1); ring(X, TAPS.pump); tag = [620, 770, 'BELT BROKE']; }
      else if (key === 'leak') { ring(X, { c: [330, 680, 70] }); drips(330, 700, 790); tag = [330, 600, 'LEAK']; }
      else if (key === 'fan') { ring(X, TAPS.fan); tag = [320, 330, 'FAN DEAD']; }
      else if (key === 'clog') { ring(X, TAPS.rad); tag = [150, 750, 'CLOGGED']; }
      else { ring(X, TAPS.heater); drips(1166, 420, 520); tag = [1166, 290, 'LEAKING']; }
      var t = txt(tag[0], tag[1], tag[2], 'coolp-tag', X);
      if (!RM) t.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 400, fill: 'forwards' });
      t.style.transformBox = 'fill-box'; t.style.transformOrigin = 'center';
      say('<b>✓ ' + c.name + '.</b> ' + c.fix, 'good');
      st.ci++;
      if (st.ci < 4) btn('Next car →', true, caseStage);
      else btn('See my results →', true, finish);
    }

    /* ================= End ================= */
    function finish() {
      st.stage = 'done'; act.innerHTML = ''; clearCase(); L.panel.innerHTML = '';
      st.g = 0.5; setTherm('open'); running(true); flows(true, ENG_FLOW.concat(RAD_FLOW)); show(L.air, true, 300); paintView(liveView());
      var pct = Math.max(0, 100 - st.mistakes * 5);
      ui.setBest('sim:coolpath', pct); if (!st.mistakes) ui.confetti();
      var cases = st.cases.map(function (k) { return '<b>' + CASES[k].name + '</b>' + (st.caseMiss.indexOf(k) >= 0 ? ' (missed)' : '') + ': ' + CASES[k].sig; }).join('<br>');
      var html = '<b>🎉 You followed the coolant all the way around!</b> Mistakes: ' + st.mistakes + '. Burns: ' + st.burns + '. Score: ' + pct + '%.' +
        '<div class="rightans"><b>The path:</b> water pump (turned by the belt) → through the engine → thermostat → upper hose → radiator → lower hose → back to the pump. Some hot coolant also flows through the heater core behind the dash to heat the cabin.<br>' +
        '<b>Warming up:</b> the thermostat stays closed while the engine is cold, so coolant stays in the engine (and the heater core) and the engine warms up fast. At normal temperature it opens, and coolant flows through the radiator. Air through the radiator cools it, and the fan pulls air through when you’re stopped or slow.<br>' +
        '<b>Cap and tank:</b> the radiator cap holds the system under pressure. The overflow tank holds extra coolant; check it between MIN and MAX.<br>' +
        '<b>Safety:</b> never open the radiator cap (or a pressurized overflow tank) when the engine is hot. Wait until it’s cool to the touch.<br>' +
        '<b>Your 4 cars:</b><br>' + cases + '</div>';
      say(html, 'good', null, 'Read the recap');
      btn('Do it again', true, reset, 'Read your results, or tap Do it again.');
    }

    function reset() {
      if (st) st.timers.forEach(clearTimeout);
      ui.stopTalk();
      st = { stage: 'build', part: 1, mistakes: 0, burns: 0, busy: false, timers: [], g: 0, tTok: 0, therm: 'none', run: false, fan: false,
        cases: shuffle(CKEYS.slice()).slice(0, 4), ci: 0, caseMiss: [] };
      act.innerHTML = ''; fb.innerHTML = '';
      drawScene(); setTherm('none'); paintView(liveView()); showStats();
      buildStage();
    }
    reset();
  };
})();
