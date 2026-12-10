/* asl.cool/carcare: "Battery, starter, or alternator?" simulator (2026-12-10).
   Part 1: drag five parts (battery, ignition switch, starter, alternator, battery light) into a side-view diagram of the
   starting and charging system. Turn the key: power flows battery -> starter, the starter gear spins the flywheel, the engine
   starts, the belt spins the alternator, and arrows plus a charge meter show the battery charging. Two quick questions.
   Part 2: five random cars (dead battery, bad starter, bad alternator, corroded/loose terminal, plus one repeat).
   Tools: turn the key and listen, a meter clipped on the battery (engine off and running), the headlights, a magnifier,
   and a jump pack. Then pick BATTERY, STARTER, ALTERNATOR, or CONNECTION.
   Realistic mistake: a new battery on a car with a bad alternator drains while driving and the car dies again.
   Facts match data1.js (road notes), sim-meter.js and sim-nostart.js: 12.6 V full, about 12.4 OK, 12.2 or less low,
   under about 12 dead; running 13.5 to 14.5 V on most cars. All art drawn here. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'charging', unit: 'road', icon: '🔋', title: 'Battery, starter, or alternator?', sub: 'Build the starting system, then find which part is causing the trouble.' });

  function css() {
    if (document.getElementById('charging-css')) return;
    var s = document.createElement('style'); s.id = 'charging-css';
    s.textContent =
      '.charging-part,.charging-tool{cursor:grab}.charging-part.drag,.charging-tool.drag{cursor:grabbing}' +
      '.charging-part.sel,.charging-tool.sel{filter:drop-shadow(0 0 8px #ffcf33) drop-shadow(0 0 3px #ffcf33)}' +
      '.charging-btn{cursor:pointer}.charging-keyon{cursor:grab}' +
      '.charging-slot{fill:rgba(255,225,77,.08);stroke:#ffcf33;stroke-width:4;stroke-dasharray:12 9;opacity:.8}' +
      '.charging-slot.near{fill:rgba(255,225,77,.32);stroke-width:7;opacity:1}.charging-slot.used{display:none}' +
      '.sim.charging-pick .charging-slot{cursor:pointer;fill:rgba(255,225,77,.22)}' +
      '.charging-zones{display:none}.charging-aim .charging-zones{display:inline}' +
      '.charging-lbl{font:800 20px system-ui,sans-serif;fill:#c9d3e0;pointer-events:none}' +
      '.charging-plbl{font:900 24px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.charging-tlbl{font:800 21px system-ui,sans-serif;fill:#2b3142;pointer-events:none}' +
      '.charging-lcd{font:800 38px ui-monospace,Menlo,monospace;fill:#14281a;pointer-events:none}' +
      '.charging-eng-t{font:900 26px system-ui,sans-serif;fill:#ffe14d;pointer-events:none}' +
      '.charging-say{font:900 46px system-ui,sans-serif;fill:#ffe14d;stroke:#14161f;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
      '.charging-bub{font:700 22px system-ui,sans-serif;fill:#14161f;pointer-events:none}' +
      '.charging-spin{transform-box:fill-box;transform-origin:center}' +
      '.charging-crank .charging-eng{animation:chspin 1.1s linear infinite}.charging-slow .charging-eng{animation-duration:2.6s}' +
      '.charging-run .charging-eng{animation:chspin .45s linear infinite}' +
      '.charging-crank .charging-pin{animation:chspin .2s linear infinite}.charging-slow .charging-pin{animation-duration:.5s}' +
      '.charging-run .charging-alt{animation:chspin .3s linear infinite}' +
      '.charging-beltl{stroke-dasharray:16 10}' +
      '.charging-run .charging-beltl{animation:chbelt .3s linear infinite}.charging-crank .charging-beltl{animation:chbelt 1s linear infinite}' +
      '.charging-run .charging-body{animation:chrum .14s linear infinite}.charging-crank .charging-body{animation:chrum .3s linear infinite}' +
      '@keyframes chspin{to{transform:rotate(360deg)}}@keyframes chbelt{to{stroke-dashoffset:-26}}' +
      '@keyframes chrum{0%,100%{transform:translate(0,0)}50%{transform:translate(1.5px,-1.5px)}}' +
      '.charging-flow{fill:none;stroke:#ffe14d;stroke-width:8;stroke-linecap:round;stroke-dasharray:4 22;opacity:0;pointer-events:none}' +
      '.charging-arrow{opacity:0;pointer-events:none}' +
      '.charging-crank .charging-fS,.charging-zap .charging-fS{opacity:1;animation:chflow .45s linear infinite}' +
      '.charging-chg .charging-fA,.charging-chg .charging-fL{opacity:1;animation:chflow .45s linear infinite}' +
      '.charging-crank .charging-aS,.charging-chg .charging-aA{opacity:1}' +
      '@keyframes chflow{to{stroke-dashoffset:-26}}' +
      '.charging-clues{margin-top:10px;padding:10px 14px;border-radius:12px;background:var(--card2);border:2px solid var(--line);font-size:16px}' +
      '.charging-clues ul{margin:4px 0 0;padding-left:20px}.charging-clues li{margin:3px 0}' +
      '.charging-quote{margin:4px 0;font-style:italic}' +
      '.charging-picks{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;width:100%}' +
      '.charging-pickb{text-align:left;padding:12px 14px;border-radius:12px;border:2px solid var(--line);background:var(--card2);font-weight:800;font-size:18px;color:var(--ink);cursor:pointer}' +
      '.charging-pickb small{display:block;font-weight:600;font-size:14px;opacity:.85}' +
      '.charging-pickb:hover{border-color:var(--purple)}.charging-pickb[disabled]{opacity:.45;cursor:default}' +
      '.charging-tbl{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.charging-tbl td,.charging-tbl th{border:1px solid var(--line);padding:5px 8px;text-align:left;vertical-align:top}' +
      '@media (prefers-reduced-motion:reduce){.charging-crank .charging-eng,.charging-run .charging-eng,.charging-crank .charging-pin,.charging-run .charging-alt,' +
      '.charging-run .charging-beltl,.charging-crank .charging-beltl,.charging-run .charging-body,.charging-crank .charging-body,' +
      '.charging-crank .charging-fS,.charging-zap .charging-fS,.charging-chg .charging-fA,.charging-chg .charging-fL{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.charging = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var NB = ' ';
    var NCARS = 5;
    /* layout (viewBox 1200 x 840): dashboard on top, engine bay, tray at the bottom */
    var K = { x: 180, y: 82 }, BLP = { x: 430, y: 82 }, B = { x: 200, y: 405 }, S = { x: 345, y: 562 }, A = { x: 1010, y: 290 };
    var FW = { x: 450, y: 470, r: 82 }, CP = { x: 850, y: 470, r: 44 }, APR = 24;
    var PP = { x: 270, y: 310 }, PN = { x: 130, y: 310 }, GND = { x: 520, y: 262 };
    var MET = { x: 200, y: 212 }, PACK = { x: 405, y: 210 };
    var HL = { x: 790, y: 82 };
    var KEY_OFF = -60, KEY_ON = 0, KEY_START = 40;

    var PARTS = {
      battery: { name: 'Battery', s: 0.5, line: 'Stores electricity. It powers the starter, and it runs things when the engine is off.',
        where: 'The battery goes in the big spot beside the engine, with thick cables.' },
      key: { name: 'Ignition switch', s: 0.85, line: 'The driver’s control. Turning the key to START (or pushing the START button) tells the starter to spin.',
        where: 'The ignition switch goes on the dashboard, on the left, where the driver turns the key.' },
      starter: { name: 'Starter', s: 0.75, line: 'A small, strong motor. Its little gear spins the flywheel to crank the engine.',
        where: 'The starter goes down by the flywheel, at the back of the engine, so its gear can reach the flywheel’s teeth.' },
      alt: { name: 'Alternator', s: 0.7, line: 'Spun by the belt. It makes electricity while the engine runs and recharges the battery.',
        where: 'The alternator goes up on the belt, at the front of the engine. The belt is what spins it.' },
      light: { name: 'Battery light', s: 0.9, line: 'A warning light. It means the battery isn’t being charged (often the alternator or the belt).',
        where: 'The battery light goes on the dashboard, next to the key, where the driver can see it.' }
    };
    var SLOTWHY = {
      battery: 'This big spot is the battery tray.',
      key: 'This dashboard spot is where the driver turns the key.',
      light: 'This dashboard spot is the warning light the driver sees.',
      starter: 'This spot is next to the flywheel’s teeth. Only the starter’s gear meshes there.',
      alt: 'This spot is on the belt. Only the alternator is spun by the belt.'
    };
    var SLOT = {
      battery: { x: B.x, y: B.y, w: 260, h: 180, r: 140 },
      key: { x: K.x, y: K.y, w: 110, h: 110, r: 80 },
      light: { x: BLP.x, y: BLP.y, w: 120, h: 92, r: 80 },
      starter: { x: S.x, y: S.y, w: 180, h: 96, r: 100 },
      alt: { x: A.x, y: A.y, circle: 76, r: 100 }
    };
    var NAMES = ['Maya', 'Jordan', 'Ms. Patel', 'Coach Reed', 'Luis', 'Grandpa Joe', 'Ava', 'Mr. Kim', 'Tasha', 'Diego', 'Priya', 'Sam'];
    var RIDES = ['hatchback', 'pickup', 'minivan', 'sedan', 'SUV', 'little compact car'];
    var STORY = {
      battery: ['I left the dome light on all night. Now it won’t start.', 'My battery is six years old. It’s been slow on cold mornings, and today it won’t start.'],
      alternator: ['The battery light came on while I was driving. Then the lights got dim, and it died.', 'I got a jump this morning and drove to school. Now it’s dead again.'],
      starter: ['I turn the key and hear one loud click. The radio and lights work fine.', 'It worked yesterday. Today nothing happens when I turn the key, but the dash lights are bright.'],
      terminal: ['It just clicks. The battery is only a year old.', 'Some days it starts, some days it just clicks.']
    };
    var SYM = {
      slow: ['Slow crank', 'Rrr…… rrr…… The engine turns over very slowly and does not start.'],
      click: ['Fast clicking', 'Click-click-click-click! Fast clicking. The engine doesn’t turn.'],
      one: ['One loud click', 'CLUNK. One loud click, then nothing. The engine doesn’t turn.'],
      nothing: ['Nothing', 'Nothing at all. No click, no crank. The dash lights stay bright.'],
      start: ['Starts', 'Rrr-rrr-VROOM! It starts.']
    };
    var BIG = { slow: 'rrr…… rrr……', click: 'click-click-click', one: 'CLUNK!', nothing: '…silence…', start: 'VROOM!' };
    var KINDNAME = { battery: 'Dead battery', alternator: 'Bad alternator', starter: 'Bad starter', terminal: 'Corroded, loose terminal' };
    var PICKS = [
      ['battery', '🔋', 'BATTERY', 'Charge or replace the battery'],
      ['starter', '⚙️', 'STARTER', 'Replace the starter'],
      ['alternator', '🌀', 'ALTERNATOR', 'Replace the alternator'],
      ['terminal', '🔧', 'CONNECTION', 'Clean and tighten the battery terminal']
    ];
    var ANSWERNAME = { battery: 'BATTERY', starter: 'STARTER', alternator: 'ALTERNATOR', terminal: 'CONNECTION' };

    function r2(a, b) { return Math.round(rnd(a, b) * 100) / 100; }
    function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function plain(h) { return h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/\s+([.,:;!?])/g, '$1').trim(); }
    function speak(h) { return plain(h).replace(/(\d) V\b/g, '$1 volts').replace(/ \+/g, ' positive').replace(/ −/g, ' negative'); }
    function voltWord(v) { return v >= 12.6 ? 'full' : v >= 12.4 ? 'about 75%, OK' : v >= 12.2 ? 'about 50%, low' : v >= 12.0 ? 'very low' : 'dead'; }
    function chargeOf(v) { return Math.max(2, Math.min(100, Math.round((v - 11.8) / 0.8 * 100))); }

    var st = { mistakes: 0 }, L = {}, P = {}, car = null, timers = [], tweens = {};
    box.innerHTML = '<div class="simbar"><div class="simstep" id="chstep"></div><div class="simstats" id="chstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="chsvg" viewBox="0 0 1200 840" aria-label="The starting and charging system: a dashboard with the key and the battery light, the battery, the starter by the flywheel, and the alternator on the belt"></svg></div>' +
      '<div id="chclues" class="charging-clues"></div><div id="chfb" class="simfb"></div><div class="actions" id="chact"></div>';
    var svg = document.getElementById('chsvg'), stepEl = document.getElementById('chstep'), statsEl = document.getElementById('chstats');
    var cluesEl = document.getElementById('chclues'), fb = document.getElementById('chfb'), act = document.getElementById('chact');

    /* ================= helpers ================= */
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; Object.keys(tweens).forEach(function (k) { tweens[k] = 0; }); }
    function tween(name, from, to, ms, fn, done) {
      var id = (tweens[name] || 0) + 1; tweens[name] = id;
      if (RM || ms <= 0) { fn(to); if (done) done(); return; }
      var t0 = performance.now();
      (function step(now) {
        if (tweens[name] !== id) return;
        var k = Math.min(1, (now - t0) / ms); fn(from + (to - from) * k);
        if (k < 1) requestAnimationFrame(step); else if (done) done();
      })(t0);
    }
    function say(html, kind, label) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(speak(html), label || 'Read'); }
    function bad(title, why, right) {
      st.mistakes++; showStats();
      say('<b>✗ ' + title + '</b> ' + why + (right ? '<div class="rightans">' + right + '</div>' : ''), 'bad', 'Read why');
    }
    function good(title, more) { say('<b>✓ ' + title + '</b> ' + (more || ''), 'good'); }
    function info(title, more) { say('<b>' + title + '</b> ' + (more || ''), ''); }
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function setBar(msg, glow) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); nextOn(glow); showStats(); }
    function showStats() {
      var a = st.part === 1 ? 'Part 1: Build it' : st.part === 2 ? 'Car ' + Math.min(st.idx + 1, NCARS) + ' of ' + NCARS : 'Done';
      statsEl.innerHTML = '<span>' + a + '</span><span>Mistakes: ' + st.mistakes + '</span>';
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function polar(cx, cy, r, deg) { var a = (deg - 90) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    function txt(x, y, s, cls, parent, extra) { var a = { x: x, y: y, 'text-anchor': 'middle', class: cls }; for (var k in (extra || {})) a[k] = extra[k]; var sty = (a['font-size'] ? 'font-size:' + a['font-size'] + 'px;' : '') + (a.fill && cls ? 'fill:' + a.fill + ';' : ''); if (sty) a.style = sty; var t = mk('text', a, parent || svg); t.textContent = s; return t; }

    /* ================= part drawings (centered on 0,0) ================= */
    function drawBattery(g) {
      mk('rect', { x: -125, y: -92, width: 250, height: 180, fill: 'rgba(0,0,0,0)' }, g);
      mk('rect', { x: -115, y: -66, width: 230, height: 146, rx: 14, fill: 'url(#chbat)', stroke: '#0d0d10', 'stroke-width': 4 }, g);
      mk('rect', { x: -122, y: -80, width: 244, height: 26, rx: 8, fill: '#4a4c55', stroke: '#0d0d10', 'stroke-width': 4 }, g);
      [[-70, '#9a9da6'], [70, '#9a9da6']].forEach(function (p) {
        mk('rect', { x: p[0] - 15, y: -96, width: 30, height: 18, fill: p[1], stroke: '#333', 'stroke-width': 2 }, g);
        mk('ellipse', { cx: p[0], cy: -96, rx: 15, ry: 5, fill: '#c9ccd3' }, g);
      });
      txt(70, -8, '+', '', g, { fill: '#ff5a4a', 'font-size': 52, 'font-weight': 900 });
      txt(-70, -8, '−', '', g, { fill: '#d9dee6', 'font-size': 52, 'font-weight': 900 });
      txt(0, 52, '12' + NB + 'V', '', g, { fill: '#d9dee6', 'font-size': 30, 'font-weight': 900 });
    }
    function drawKey(g) {
      mk('circle', { cx: 0, cy: 0, r: 52, fill: 'rgba(0,0,0,0)' }, g);
      mk('circle', { cx: 0, cy: 0, r: 46, fill: '#2a2f3d', stroke: '#8a93a8', 'stroke-width': 5 }, g);
      mk('circle', { cx: 0, cy: 0, r: 30, fill: '#3a4152' }, g);
      var bow = mk('g', {}, g);
      mk('rect', { x: -12, y: -44, width: 24, height: 88, rx: 11, fill: '#c4cad6', stroke: '#2b2f3a', 'stroke-width': 4 }, bow);
      mk('rect', { x: -4, y: -30, width: 8, height: 60, rx: 4, fill: '#8f98a8' }, bow);
      mk('circle', { cx: 0, cy: -32, r: 5, fill: '#2b2f3a' }, bow);
      bow.setAttribute('transform', 'rotate(' + KEY_OFF + ')');
      return bow;
    }
    function drawLight(g) {
      mk('rect', { x: -58, y: -44, width: 116, height: 88, fill: 'rgba(0,0,0,0)' }, g);
      mk('rect', { x: -52, y: -38, width: 104, height: 76, rx: 14, fill: '#0c0d12', stroke: '#596179', 'stroke-width': 4 }, g);
      var ic = mk('g', {}, g);
      var body = mk('rect', { x: -30, y: -12, width: 60, height: 34, rx: 4, fill: 'none', stroke: '#4a2a2a', 'stroke-width': 6 }, ic);
      var t1 = mk('rect', { x: -22, y: -20, width: 10, height: 8, fill: '#4a2a2a' }, ic);
      var t2 = mk('rect', { x: 12, y: -20, width: 10, height: 8, fill: '#4a2a2a' }, ic);
      var p = txt(17, 14, '+', '', ic, { fill: '#4a2a2a', 'font-size': 22, 'font-weight': 900 });
      var m = txt(-17, 14, '−', '', ic, { fill: '#4a2a2a', 'font-size': 22, 'font-weight': 900 });
      return { stroke: [body], fill: [t1, t2, p, m], ic: ic };
    }
    function drawStarter(g) {
      mk('rect', { x: -92, y: -56, width: 184, height: 108, fill: 'rgba(0,0,0,0)' }, g);
      mk('rect', { x: -82, y: -26, width: 130, height: 52, rx: 16, fill: '#7b8494', stroke: '#2a2d33', 'stroke-width': 4 }, g);
      mk('rect', { x: -88, y: -20, width: 14, height: 40, rx: 5, fill: '#5d6571' }, g);
      mk('rect', { x: -60, y: -52, width: 70, height: 28, rx: 12, fill: '#a3abb8', stroke: '#2a2d33', 'stroke-width': 4 }, g);
      mk('rect', { x: 44, y: -6, width: 20, height: 12, fill: '#5d6571' }, g);
      var pin = mk('g', { class: 'charging-spin charging-pin' }, g);
      mk('circle', { cx: 64, cy: 0, r: 17, fill: '#c9ccd3', stroke: '#2a2d33', 'stroke-width': 3 }, pin);
      for (var i = 0; i < 8; i++) { var q = polar(64, 0, 19, i * 45); mk('circle', { cx: q[0], cy: q[1], r: 4, fill: '#9a9da6' }, pin); }
      mk('circle', { cx: 64, cy: 0, r: 5, fill: '#2a2d33' }, pin);
    }
    function drawAlt(g) {
      mk('circle', { cx: 0, cy: 0, r: 72, fill: 'rgba(0,0,0,0)' }, g);
      mk('circle', { cx: 0, cy: 0, r: 64, fill: '#b3bac5', stroke: '#4a505c', 'stroke-width': 5 }, g);
      for (var i = 0; i < 12; i++) { var a = polar(0, 0, 40, i * 30), b = polar(0, 0, 58, i * 30); mk('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#6a707c', 'stroke-width': 5, 'stroke-linecap': 'round' }, g); }
      mk('circle', { cx: 0, cy: 0, r: APR + 6, fill: 'none', stroke: '#1c1d22', 'stroke-width': 10 }, g);
      var rot = mk('g', { class: 'charging-spin charging-alt' }, g);
      mk('circle', { cx: 0, cy: 0, r: APR, fill: '#2c2f36' }, rot);
      for (var j = 0; j < 3; j++) { var c = polar(0, 0, 18, j * 120); mk('line', { x1: 0, y1: 0, x2: c[0], y2: c[1], stroke: '#8a909c', 'stroke-width': 5, 'stroke-linecap': 'round' }, rot); }
      mk('circle', { cx: 0, cy: 0, r: 6, fill: '#c9ccd3' }, rot);
    }

    /* ================= scene ================= */
    function drawScene(built) {
      svg.innerHTML = ''; L = {}; P = {};
      svg.setAttribute('class', 'sim');
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="chglow"><stop offset="0" stop-color="#fffbe6"/><stop offset=".5" stop-color="#ffe9a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="chbat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3d45"/><stop offset="1" stop-color="#202127"/></linearGradient>';
      /* dashboard */
      mk('rect', { x: 0, y: 0, width: 1200, height: 150, fill: '#1b1d26' }, svg);
      mk('rect', { x: 14, y: 10, width: 1172, height: 132, rx: 22, fill: '#11131a', stroke: '#2f3444', 'stroke-width': 3 }, svg);
      txt(600, 34, 'DASHBOARD', 'charging-lbl', svg, { 'font-size': 16 });
      L.keyLbls = mk('g', { opacity: 0 }, svg);
      [['OFF', KEY_OFF], ['ON', KEY_ON], ['START', KEY_START + 12]].forEach(function (p) {
        var q = polar(K.x, K.y, 66, p[1]); var t = txt(q[0] + (p[0] === 'START' ? 26 : p[0] === 'OFF' ? -14 : 0), q[1] + 6, p[0], 'charging-lbl', L.keyLbls, { 'font-size': 18 });
        if (p[0] === 'START') t.style.fill = '#ffcf33';
      });
      /* headlight switch + beam (Part 2) */
      L.lightsUI = mk('g', { display: 'none' }, svg);
      L.lsw = mk('g', { class: 'charging-btn', role: 'button', tabindex: 0, 'aria-label': 'Headlight switch' }, L.lightsUI);
      mk('rect', { x: 580, y: 44, width: 110, height: 80, rx: 16, fill: '#2a2f3d', stroke: '#596179', 'stroke-width': 4 }, L.lsw);
      L.lswT = txt(635, 80, 'OFF', 'charging-lbl', L.lsw, { 'font-size': 22 });
      txt(635, 110, 'LIGHTS', 'charging-lbl', L.lsw, { 'font-size': 18 });
      mk('ellipse', { cx: HL.x, cy: HL.y, rx: 40, ry: 26, fill: '#d9dee6', stroke: '#26324a', 'stroke-width': 4 }, L.lightsUI);
      L.beam = mk('circle', { cx: HL.x, cy: HL.y, r: 62, fill: 'url(#chglow)', opacity: 0, 'pointer-events': 'none' }, L.lightsUI);
      txt(HL.x, 134, 'HEADLIGHT', 'charging-lbl', L.lightsUI, { 'font-size': 16 });
      var lgo = function () { toggleLights(); };
      L.lsw.addEventListener('click', lgo); L.lsw.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lgo(); } });
      L.engTxt = txt(1060, 74, 'ENGINE OFF', 'charging-eng-t', svg);
      L.engSub = txt(1060, 108, '', 'charging-lbl', svg, { 'font-size': 18 });

      /* engine bay */
      mk('rect', { x: 0, y: 150, width: 1200, height: 490, fill: '#30343c' }, svg);
      L.body = mk('g', { class: 'charging-body' }, svg);
      mk('rect', { x: 500, y: 228, width: 280, height: 36, rx: 12, fill: '#5a606c', stroke: '#24272d', 'stroke-width': 4 }, L.body);
      mk('rect', { x: 480, y: 252, width: 320, height: 268, rx: 26, fill: '#454a54', stroke: '#24272d', 'stroke-width': 4 }, L.body);
      for (var i = 0; i < 4; i++) mk('circle', { cx: 560 + i * 62, cy: 300, r: 16, fill: '#5a606c', stroke: '#2a2d33', 'stroke-width': 4 }, L.body);
      txt(660, 410, 'ENGINE', 'charging-lbl', L.body, { 'font-size': 26 });
      txt(500, 618, 'back of engine', 'charging-lbl', svg, { 'font-size': 16 });
      txt(800, 618, 'front of engine', 'charging-lbl', svg, { 'font-size': 16 });
      /* flywheel */
      var fw = mk('g', { class: 'charging-spin charging-eng' }, svg);
      mk('circle', { cx: FW.x, cy: FW.y, r: FW.r, fill: '#5d636e', stroke: '#9aa0ab', 'stroke-width': 12, 'stroke-dasharray': '7 6' }, fw);
      mk('circle', { cx: FW.x, cy: FW.y, r: FW.r - 18, fill: '#4a505b' }, fw);
      for (var h = 0; h < 6; h++) { var hp = polar(FW.x, FW.y, 40, h * 60); mk('circle', { cx: hp[0], cy: hp[1], r: 8, fill: '#30343c' }, fw); }
      mk('circle', { cx: FW.x, cy: FW.y, r: 14, fill: '#9aa0ab' }, fw);
      txt(FW.x, FW.y - FW.r - 14, 'FLYWHEEL', 'charging-plbl', svg, { 'font-size': 20 });
      /* crank pulley + belt */
      var cp = mk('g', { class: 'charging-spin charging-eng' }, svg);
      mk('circle', { cx: CP.x, cy: CP.y, r: CP.r, fill: '#2c2f36' }, cp);
      for (var c = 0; c < 4; c++) { var e = polar(CP.x, CP.y, 34, c * 90); mk('line', { x1: CP.x, y1: CP.y, x2: e[0], y2: e[1], stroke: '#8a909c', 'stroke-width': 6, 'stroke-linecap': 'round' }, cp); }
      mk('circle', { cx: CP.x, cy: CP.y, r: CP.r + 6, fill: 'none', stroke: '#1c1d22', 'stroke-width': 10 }, svg);
      mk('circle', { cx: A.x, cy: A.y, r: APR + 6, fill: 'none', stroke: '#1c1d22', 'stroke-width': 10 }, svg);
      L.belt = mk('g', {}, svg);
      beltLines();
      txt(1000, 455, 'BELT', 'charging-plbl', svg, { 'font-size': 20 });

      /* charge meter (left edge) */
      mk('rect', { x: 12, y: 330, width: 34, height: 150, rx: 8, fill: '#15171d', stroke: '#596179', 'stroke-width': 3 }, svg);
      L.chgFill = mk('rect', { x: 16, y: 334, width: 26, height: 142, rx: 5, fill: '#3ecf8e' }, svg);
      L.chgTxt = txt(29, 322, '100%', 'charging-lbl', svg, { 'font-size': 17 });
      txt(29, 500, 'CHARGE', 'charging-lbl', svg, { 'font-size': 12 });

      /* wires (shown once everything is in place) */
      L.wires = mk('g', { opacity: built ? 1 : 0 }, svg);
      var dS = 'M ' + PP.x + ',' + PP.y + ' C 300,330 290,470 300,522';
      var dA = 'M ' + (A.x - 10) + ',' + (A.y - 64) + ' L ' + (A.x - 10) + ',172 L 300,172 L 300,290 L ' + (PP.x + 8) + ',' + (PP.y - 4);
      var dK = 'M ' + (K.x + 40) + ',' + (K.y + 26) + ' L 360,108 L 360,520';
      var dL = 'M ' + (A.x - 45) + ',' + (A.y - 45) + ' L ' + (A.x - 45) + ',146 L 500,146 L 500,' + BLP.y + ' L ' + (BLP.x + 52) + ',' + BLP.y;
      var dG = 'M ' + PN.x + ',' + PN.y + ' C 70,250 120,180 230,180 L 470,180 L ' + GND.x + ',' + GND.y;
      mk('path', { d: dG, fill: 'none', stroke: '#151515', 'stroke-width': 16, 'stroke-linecap': 'round' }, L.wires);
      mk('path', { d: dK, fill: 'none', stroke: '#c48a1a', 'stroke-width': 6, 'stroke-linecap': 'round' }, L.wires);
      mk('path', { d: dL, fill: 'none', stroke: '#7a8294', 'stroke-width': 5, 'stroke-linecap': 'round' }, L.wires);
      mk('path', { d: dA, fill: 'none', stroke: '#b80f18', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, L.wires);
      mk('path', { d: dS, fill: 'none', stroke: '#b80f18', 'stroke-width': 18, 'stroke-linecap': 'round' }, L.wires);
      L.clamp = {};
      [['pos', PP, '#c9a64a'], ['neg', PN, '#a8acb4']].forEach(function (q) {
        var cg = mk('g', {}, L.wires); L.clamp[q[0]] = cg;
        mk('rect', { x: q[1].x - 26, y: q[1].y - 6, width: 52, height: 20, rx: 6, fill: q[2], stroke: '#3a3320', 'stroke-width': 3 }, cg);
        mk('circle', { cx: q[1].x + 18, cy: q[1].y + 4, r: 6, fill: '#6b6f78' }, cg);
      });
      L.crust = mk('g', { opacity: 0 }, L.wires);
      mk('circle', { cx: GND.x, cy: GND.y, r: 9, fill: '#9aa0ab', stroke: '#151515', 'stroke-width': 3 }, L.wires);
      /* flows (yellow dashes) and arrows */
      L.flows = mk('g', {}, svg);
      mk('path', { d: dS, class: 'charging-flow charging-fS' }, L.flows);
      mk('path', { d: dK, class: 'charging-flow charging-fS', 'stroke-width': 5 }, L.flows);
      mk('path', { d: dA, class: 'charging-flow charging-fA' }, L.flows);
      [[700, 172], [480, 172], [300, 235]].forEach(function (p, i) { arrow(p[0], p[1], i < 2 ? 180 : 90, 'charging-aA'); });
      arrow(296, 420, 95, 'charging-aS');
      L.chgLbl = txt(650, 205, '⚡ CHARGING THE BATTERY', 'charging-plbl', L.flows, { 'font-size': 20, class: 'charging-plbl charging-arrow charging-aA' });
      L.noChg = txt(1060, 525, '✗ NOT CHARGING', 'charging-plbl', svg, { 'font-size': 22, opacity: 0, fill: '#ff6b5e' });

      /* slots */
      L.slots = mk('g', {}, svg);
      Object.keys(SLOT).forEach(function (k) {
        var s = SLOT[k], el = s.circle ? mk('circle', { cx: s.x, cy: s.y, r: s.circle, class: 'charging-slot' }, L.slots) :
          mk('rect', { x: s.x - s.w / 2, y: s.y - s.h / 2, width: s.w, height: s.h, rx: 14, class: 'charging-slot' }, L.slots);
        el.setAttribute('role', 'button'); el.setAttribute('tabindex', 0); el.setAttribute('aria-label', 'Empty spot');
        s.el = el;
        var hit = function () { if (!st.sel || st.part !== 1) return; var p = st.sel; unsel(); dropPart(p, s.x, s.y); };
        el.addEventListener('click', hit); el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hit(); } });
        if (built) el.classList.add('used');
      });

      /* tray */
      mk('rect', { x: 0, y: 640, width: 1200, height: 200, fill: '#e9edf4' }, svg);
      L.trayT = txt(600, 668, built ? 'TOOLS: drag them onto the engine bay' : 'PARTS: drag each one into its spot', 'charging-tlbl', svg);
      L.trayLbls = mk('g', {}, svg);

      /* parts */
      L.parts = mk('g', {}, svg);
      var homes = shuffle([110, 330, 545, 790, 1040]);
      ['battery', 'key', 'starter', 'alt', 'light'].forEach(function (id, i) { makePart(id, [homes[i], 742], built); });

      /* meter, jump pack, crust, zones, fx */
      drawMeter(); drawPack();
      L.zones = mk('g', { class: 'charging-zones' }, svg);
      L.zone = {};
      [['bat', B.x, 360, 118, 'the battery'], ['belt', 935, 385, 62, 'the belt'], ['starter', S.x, S.y, 74, 'the starter'], ['alt', A.x, A.y, 78, 'the alternator']].forEach(function (z) {
        var r = mk('circle', { cx: z[1], cy: z[2], r: z[3], class: 'tring', role: 'button', tabindex: 0, 'aria-label': z[4] }, L.zones);
        L.zone[z[0]] = { x: z[1], y: z[2], r: z[3], ring: r };
        var hit = function () { if (!st.tsel) return; var t = st.tsel; untsel(); dropTool(t, z[1], z[2]); };
        r.addEventListener('click', hit); r.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hit(); } });
      });
      L.tools = mk('g', {}, svg);
      L.fx = mk('g', {}, svg);
      setCharge(100);
      if (built) { L.keyLbls.setAttribute('opacity', 1); L.lightsUI.setAttribute('display', ''); }
    }
    function arrow(x, y, deg, cls) {
      var g = mk('g', { class: 'charging-arrow ' + cls, transform: 'translate(' + x + ',' + y + ') rotate(' + deg + ')' }, L.flows);
      mk('path', { d: 'M 18,0 L -12,-16 L -12,16 Z', fill: '#ffe14d', stroke: '#14161f', 'stroke-width': 3 }, g);
    }
    function beltLines() {
      /* outer tangent lines between the crank pulley and the alternator pulley */
      var r1 = CP.r + 6, r2 = APR + 6, dx = A.x - CP.x, dy = A.y - CP.y, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx), al = Math.acos((r1 - r2) / d);
      [1, -1].forEach(function (sg) {
        var a = th + sg * al;
        var p1 = [CP.x + r1 * Math.cos(a), CP.y + r1 * Math.sin(a)], p2 = [A.x + r2 * Math.cos(a), A.y + r2 * Math.sin(a)];
        mk('line', { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: '#1c1d22', 'stroke-width': 10 }, L.belt);
        var l = mk('line', { x1: sg > 0 ? p2[0] : p1[0], y1: sg > 0 ? p2[1] : p1[1], x2: sg > 0 ? p1[0] : p2[0], y2: sg > 0 ? p1[1] : p2[1], stroke: '#3a3d45', 'stroke-width': 4, class: 'charging-beltl' }, L.belt);
        l.setAttribute('stroke-linecap', 'butt');
      });
    }
    function drawMeter() {
      L.meter = mk('g', { display: 'none' }, svg);
      mk('path', { d: 'M ' + (MET.x + 53) + ',246 C ' + (MET.x + 65) + ',270 ' + (MET.x + 75) + ',280 ' + PP.x + ',' + (PP.y - 6), fill: 'none', stroke: '#c0141d', 'stroke-width': 6 }, L.meter);
      mk('path', { d: 'M ' + (MET.x - 53) + ',246 C ' + (MET.x - 65) + ',270 ' + (MET.x - 71) + ',280 ' + PN.x + ',' + (PN.y - 6), fill: 'none', stroke: '#111', 'stroke-width': 6 }, L.meter);
      mk('circle', { cx: PP.x, cy: PP.y - 6, r: 7, fill: '#d0242c' }, L.meter);
      mk('circle', { cx: PN.x, cy: PN.y - 6, r: 7, fill: '#1a1a1a', stroke: '#888', 'stroke-width': 2 }, L.meter);
      mk('rect', { x: MET.x - 98, y: MET.y - 42, width: 196, height: 84, rx: 14, fill: '#f2c230', stroke: '#3a3320', 'stroke-width': 4 }, L.meter);
      mk('rect', { x: MET.x - 84, y: MET.y - 32, width: 168, height: 52, rx: 6, fill: '#b9c9a8' }, L.meter);
      L.lcd = txt(MET.x, MET.y + 8, '', 'charging-lcd', L.meter);
      txt(MET.x, MET.y + 36, 'DC VOLTS', '', L.meter, { 'font-size': 13, 'font-weight': 900, fill: '#3a3320' });
    }
    function drawPack() {
      L.pack = mk('g', { display: 'none' }, svg);
      mk('path', { d: 'M ' + (PACK.x - 30) + ',' + (PACK.y + 30) + ' C 330,270 290,290 ' + (PP.x + 14) + ',' + (PP.y - 10), fill: 'none', stroke: '#c0141d', 'stroke-width': 8 }, L.pack);
      mk('path', { d: 'M ' + (PACK.x + 30) + ',' + (PACK.y + 30) + ' C 460,250 480,250 ' + (GND.x - 6) + ',' + (GND.y - 4), fill: 'none', stroke: '#111', 'stroke-width': 8 }, L.pack);
      mk('rect', { x: PACK.x - 62, y: PACK.y - 34, width: 124, height: 70, rx: 14, fill: '#e2561f', stroke: '#3a1a0a', 'stroke-width': 4 }, L.pack);
      txt(PACK.x, PACK.y - 4, 'JUMP PACK', '', L.pack, { 'font-size': 18, 'font-weight': 900, fill: '#fff' });
      L.packOn = txt(PACK.x, PACK.y + 24, 'ON', '', L.pack, { 'font-size': 18, 'font-weight': 900, fill: '#bfffcf' });
    }

    /* ================= state visuals ================= */
    function setCharge(p) {
      p = Math.max(0, Math.min(100, p)); st.charge = p;
      var h = 142 * p / 100;
      L.chgFill.setAttribute('y', 334 + 142 - h); L.chgFill.setAttribute('height', h);
      L.chgFill.setAttribute('fill', p >= 60 ? '#3ecf8e' : p >= 30 ? '#f5c537' : '#ff5a4a');
      L.chgTxt.textContent = Math.round(p) + '%';
    }
    function chargeTo(p, ms, done) { tween('chg', st.charge, p, ms, setCharge, done); }
    function setVolts(v) { st.volts = v; if (L.lcd) L.lcd.textContent = v.toFixed(2); }
    function voltsTo(v, ms, done) { tween('volt', st.volts || v, v, ms, setVolts, done); }
    function setBL(on) {
      st.bl = on; var col = on ? '#ff3b30' : '#4a2a2a';
      L.bl.stroke.forEach(function (e) { e.setAttribute('stroke', col); });
      L.bl.fill.forEach(function (e) { e.setAttribute('fill', col); });
      L.bl.ic.style.filter = on ? 'drop-shadow(0 0 8px #ff3b30)' : '';
    }
    function setEngine(s, chg) {
      st.eng = s; st.chg = s === 'run' && !!chg;
      svg.classList.toggle('charging-crank', s === 'crank' || s === 'slow');
      svg.classList.toggle('charging-slow', s === 'slow');
      svg.classList.toggle('charging-run', s === 'run');
      svg.classList.toggle('charging-chg', st.chg);
      L.noChg.setAttribute('opacity', s === 'run' && !chg ? 1 : 0);
      L.engTxt.textContent = { off: 'ENGINE OFF', crank: 'CRANKING…', slow: 'CRANKING…', run: 'RUNNING' }[s];
      L.engSub.textContent = s === 'run' ? (chg ? 'alternator charging' : 'battery light ON') : '';
    }
    function setKey(a) { st.keyA = a; if (P.key) P.key.bow.setAttribute('transform', 'rotate(' + a + ')'); }
    function springKey(to, ms, cb) {
      var from = st.keyA;
      tween('key', from, to, RM ? 0 : (ms || 300), setKey, cb);
    }
    function sayBig(text, ms, x, y) {
      var t = txt(x || 660, y || 485, text, 'charging-say', L.fx);
      if (!RM) t.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
      later(function () { t.remove(); }, ms);
    }
    function bubble(x, y, text) {
      var g = mk('g', {}, L.fx), w = Math.max(220, text.length * 11.5 + 30), bx = Math.max(10, Math.min(1190 - w, x - w / 2)), by = Math.max(156, y - 140);
      mk('rect', { x: bx, y: by, width: w, height: 54, rx: 16, fill: '#fff', stroke: '#30343c', 'stroke-width': 3 }, g);
      txt(bx + w / 2, by + 35, text, 'charging-bub', g);
      later(function () { g.remove(); }, 2800);
    }
    function shakeEl(el, ms) {
      if (RM || !el) return;
      el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(4px,-3px)' }, { transform: 'translate(-4px,3px)' }, { transform: 'translate(0,0)' }], { duration: 90, iterations: Math.max(1, Math.round(ms / 90)) });
    }

    /* ================= parts (Part 1 drag) ================= */
    function makePart(id, home, built) {
      var def = PARTS[id], p = { id: id, home: home, placed: !!built, x: home[0], y: home[1], s: def.s };
      p.g = mk('g', { class: built ? '' : 'charging-part', role: 'button', tabindex: 0, 'aria-label': def.name }, L.parts);
      var inner = mk('g', {}, p.g);
      if (id === 'battery') drawBattery(inner);
      if (id === 'key') { p.bow = drawKey(inner); }
      if (id === 'light') L.bl = drawLight(inner);
      if (id === 'starter') drawStarter(inner);
      if (id === 'alt') drawAlt(inner);
      p.lbl = txt(home[0], 822, def.name, 'charging-tlbl', L.trayLbls);
      p.place = function (x, y, s) { p.x = x; p.y = y; p.s = s; p.g.setAttribute('transform', 'translate(' + x + ',' + y + ') scale(' + s + ')'); };
      P[id] = p;
      if (built) { placeDone(p, true); } else p.place(home[0], home[1], def.s);
      var grab = null;
      p.g.addEventListener('pointerdown', function (ev) {
        if (id === 'key' && p.placed) return keyDown(ev);
        if (st.part !== 1 || st.phase !== 'build' || p.placed || st.busy) return;
        ev.preventDefault(); F.audio();
        L.parts.appendChild(p.g); p.g.setPointerCapture(ev.pointerId);
        var q = toSvg(ev); grab = { dx: q.x - p.x, dy: q.y - p.y, sx: p.x, sy: p.y };
        p.place(p.x, p.y, Math.min(1, def.s + 0.1)); p.g.classList.add('drag');
      });
      p.g.addEventListener('pointermove', function (ev) {
        if (id === 'key' && p.placed) return keyMove(ev);
        if (!grab) return; var q = toSvg(ev); p.place(q.x - grab.dx, q.y - grab.dy, p.s);
        var n = nearSlot(p.x, p.y); Object.keys(SLOT).forEach(function (k) { SLOT[k].el.classList.toggle('near', k === n); });
      });
      function up(ev) {
        if (id === 'key' && p.placed) return keyUp(ev);
        if (!grab) return; var g = grab; grab = null; p.g.classList.remove('drag');
        Object.keys(SLOT).forEach(function (k) { SLOT[k].el.classList.remove('near'); });
        if (Math.hypot(p.x - g.sx, p.y - g.sy) < 12) { p.place(g.sx, g.sy, def.s); return pick(p); }
        dropPart(p, p.x, p.y);
      }
      p.g.addEventListener('pointerup', up); p.g.addEventListener('pointercancel', up);
      p.g.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
        if (id === 'key' && p.placed) { if (keyLive()) { if (st.eng === 'run') engineOff(); else autoTurn(); } return; }
        if (st.part === 1 && st.phase === 'build' && !p.placed) pick(p);
      });
    }
    function pick(p) {
      if (st.sel === p) { unsel(); return showStep(); }
      unsel(); st.sel = p; p.g.classList.add('sel'); svg.classList.add('charging-pick');
      info(PARTS[p.id].name + ' picked up.', 'Now tap the spot where it goes.');
      showStep();
    }
    function unsel() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; svg.classList.remove('charging-pick'); }
    function nearSlot(x, y) {
      var best = null, bd = 1e9;
      Object.keys(SLOT).forEach(function (k) { if (P[k] && P[k].placed) return; var s = SLOT[k], d = Math.hypot(s.x - x, s.y - y); if (d < s.r && d < bd) { bd = d; best = k; } });
      return best;
    }
    function goHome(p) {
      var from = [p.x, p.y], to = p.home, s = PARTS[p.id].s;
      tween('home' + p.id, 0, 1, 350, function (k) { var e = 1 - Math.pow(1 - k, 3); p.place(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, s); });
    }
    function placeDone(p, quiet) {
      var s = SLOT[p.id]; p.placed = true; p.place(s.x, s.y, 1); p.g.classList.remove('charging-part', 'sel', 'cc-next');
      s.el.classList.add('used'); p.lbl.style.display = 'none';
      var LB = { battery: [B.x, 520, 'BATTERY'], key: [K.x, 0, ''], light: [BLP.x - 20, 140, 'BATTERY LIGHT'], starter: [S.x - 8, 636, 'STARTER'], alt: [A.x + 74, 398, 'ALTERNATOR'] }[p.id];
      if (LB[2]) txt(LB[0], LB[1], LB[2], 'charging-plbl', svg, { 'font-size': p.id === 'light' ? 16 : 22 });
      if (p.id === 'key') { L.keyLbls.setAttribute('opacity', 1); p.g.classList.add('charging-keyon'); p.g.setAttribute('aria-label', 'Ignition key: turn it to START'); }
      if (!quiet) sfx.clip();
    }
    function dropPart(p, x, y) {
      if (st.busy) return goHome(p);
      var n = nearSlot(x, y);
      if (!n) { goHome(p); return showStep(); }
      if (n === p.id) {
        placeDone(p);
        good(PARTS[p.id].name + ' is in.', PARTS[p.id].line);
        drawCluesP1();
        if (Object.keys(PARTS).every(function (k) { return P[k].placed; })) allBuilt();
        else showStep();
        return;
      }
      goHome(p);
      var close = (p.id === 'key' && n === 'light') || (p.id === 'light' && n === 'key');
      bad(close ? 'Close, but swap them.' : 'Not there.', (close ? 'Both go on the dashboard. ' : '') + 'That spot is for the ' + PARTS[n].name.toLowerCase() + '. ' + SLOTWHY[n], PARTS[p.id].where);
      showStep();
    }
    function allBuilt() {
      st.phase = 'turn'; L.trayT.textContent = 'All five parts are in place.';
      if (!RM) L.wires.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'forwards' });
      L.wires.setAttribute('opacity', 1);
      st.meterOn = true; L.meter.setAttribute('display', ''); setVolts(12.6);
      good('All five parts are in. The wires are hooked up.', 'We clipped a meter onto the battery so you can watch the volts. Engine off, it reads 12.6 V: a full battery. The thick red cable goes from the battery to the starter. The thin wires go to the key and the battery light.');
      showStep();
    }
    function drawCluesP1() {
      cluesEl.innerHTML = '<b>🔧 What each part does</b><ul>' + ['battery', 'key', 'starter', 'alt', 'light'].map(function (k) {
        return '<li><b>' + PARTS[k].name + ':</b> ' + (P[k] && P[k].placed ? ui.esc(PARTS[k].line) : '<span style="color:var(--mute)">put it in place to find out</span>') + '</li>';
      }).join('') + '</ul>';
    }

    /* ================= the key ================= */
    var kd = null;
    function keyLive() {
      if (st.busy) return false;
      if (st.part === 1) return st.phase === 'turn';
      return !!car && (car.phase === 'diag' || car.phase === 'retry');
    }
    function ang(ev) { var p = toSvg(ev), a = Math.atan2(p.y - K.y, p.x - K.x) * 180 / Math.PI + 90; if (a > 180) a -= 360; return a; }
    function keyDown(ev) {
      if (!keyLive()) return; ev.preventDefault(); F.audio(); untsel();
      P.key.g.setPointerCapture(ev.pointerId); kd = { a0: ang(ev), base: st.keyA, moved: false };
    }
    function keyMove(ev) {
      if (!kd) return; var d = ang(ev) - kd.a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      if (Math.abs(d) > 6) kd.moved = true;
      var a = Math.max(KEY_OFF, Math.min(KEY_START, kd.base + d)); setKey(a);
      if (st.eng !== 'run' && st.keyA > -20 && !st.bl && !st.keyOnShown) { st.keyOnShown = true; setBL(true); }
      if (a >= KEY_START - 6) { kd = null; if (st.eng === 'run') grind(); else turnKey(); }
    }
    function keyUp() {
      if (!kd) return; var d = kd; kd = null;
      if (!d.moved) { if (st.eng === 'run') engineOff(); else autoTurn(); return; }
      st.keyOnShown = false; if (st.eng !== 'run') setBL(false);
      springKey(st.eng === 'run' ? KEY_ON : KEY_OFF);
    }
    function autoTurn() {
      st.busy = true; setBL(true); showStep();
      springKey(KEY_ON, 260, function () { later(function () { springKey(KEY_START, 220, function () { st.busy = false; turnKey(); }); }, 380); });
    }
    function grind() {
      st.busy = true; F.noise(0.5, 0.45, 2500); F.tone(140, 0.4, 0.2, 'sawtooth'); shakeEl(P.starter.g, 500);
      sayBig('GRRRIND!', 1200);
      later(function () {
        st.busy = false; springKey(KEY_ON);
        bad('It’s already running!', 'Turning the key to START while the engine runs grinds the starter’s gear against the spinning flywheel. That can break teeth on both.', 'To shut it off, tap the key once (or turn it back to OFF).');
        showStep();
      }, 900);
    }
    function engineOff() {
      clearDie(); setEngine('off'); setBL(false); springKey(KEY_OFF); sfx.click();
      if (st.meterOn) voltsTo(car ? car.v : 12.6, 500);
      if (st.lightsOn) lightLevel();
      if (st.part === 2 && car) info('Engine off.', 'The meter shows the battery at rest again.');
      showStep();
    }

    /* ================= Part 1: watch it work ================= */
    function turnKey() {
      if (st.part === 2) return carKey();
      st.busy = true; st.keyOnShown = false; setBL(true);
      setEngine('crank'); sfx.crank(); setKey(KEY_START);
      voltsTo(10.4, 300); chargeTo(95, 1200);
      sayBig('rrr-rrr-rrr', 1500);
      later(function () {
        sfx.vroom(); setEngine('run', true); springKey(KEY_ON, 250);
        later(function () { setBL(false); }, 500);
        voltsTo(14.1, 1100); chargeTo(100, 2200);
        sayBig('VROOM!', 1300);
      }, 1500);
      later(function () {
        st.busy = false; st.phase = 'q1';
        good('Vroom! It started.', '<ol style="margin:6px 0 0;padding-left:22px"><li>Key to ON: the battery light came on for a moment. That’s a bulb check.</li>' +
          '<li>Key to START: power flowed from the battery to the starter (the yellow dashes). The starter’s gear spun the flywheel, and the engine cranked. The meter dipped while it cranked.</li>' +
          '<li>The engine started, so the starter’s gear pulled back, and the key sprang back to ON.</li>' +
          '<li>Now the belt spins the alternator. It sends power back into the battery (the yellow arrows). The meter went up to about 14 V, and the battery light went out.</li></ol>');
        askQ();
      }, 4000);
      showStep();
    }
    var QS = [
      { q: 'The engine is running. Which part is charging the battery now?', right: 'alt',
        opts: [['alt', 'Alternator'], ['battery', 'Battery'], ['starter', 'Starter'], ['key', 'Ignition switch']],
        why: { battery: 'The battery is the part being charged. Watch the arrows: power flows INTO it.', starter: 'The starter only works while you crank. Its gear pulled back once the engine started.', key: 'The ignition switch is just the driver’s control. It doesn’t make power.' },
        yes: 'The belt spins the alternator, and the alternator recharges the battery.', ans: 'The alternator, spun by the belt.' },
      { q: 'Engine off, the meter read 12.6 V. Engine running, it reads about 14.1 V. Is the battery being charged?', right: 'yes',
        opts: [['yes', 'Yes. Running, about 13.5 to 14.5 V means it’s charging.'], ['no12', 'No. Running, it should still read 12.6 V.'], ['nohigh', 'No. Anything over 13 V is too high.']],
        why: { no12: 'If it still read about 12.6 V with the engine running, nothing would be charging the battery. The battery would slowly run down.', nohigh: 'On most cars, about 13.5 to 14.5 V with the engine running is normal. The alternator has to push a little harder than the battery to charge it.' },
        yes: 'A full battery at rest is about 12.6 V. With the engine running, about 13.5 to 14.5 V (on most cars) means the alternator is charging it.', ans: 'Yes. About 13.5 to 14.5 V with the engine running means it’s charging.' }
    ];
    function askQ() {
      var q = QS[st.qi], miss = 0;
      st.phase = 'q';
      act.innerHTML = '<div class="charging-picks">' + shuffle(q.opts).map(function (o) { return '<button class="charging-pickb" data-k="' + o[0] + '">' + ui.esc(o[1]) + '</button>'; }).join('') + '</div>';
      showStep();
      [].forEach.call(act.querySelectorAll('.charging-pickb'), function (b) {
        b.onclick = function () {
          var k = b.dataset.k;
          if (k === q.right) {
            good('Right.', q.yes);
            st.qi++;
            if (st.qi < QS.length) return later(askQ, 50);
            st.phase = 'p1done';
            act.innerHTML = '<button class="btn primary" id="chp2">Part 2: Diagnose ' + NCARS + ' cars ▶</button>';
            document.getElementById('chp2').onclick = startPart2;
            return showStep();
          }
          miss++; b.disabled = true;
          bad('Not quite.', q.why[k] || '', miss >= 2 ? 'The answer: ' + q.ans : 'Try again. Look at the arrows and the meter.');
          showStep();
        };
      });
    }

    /* ================= Part 2: the cars ================= */
    function makeCar(kind, i, names) {
      var c = { kind: kind, who: names[i], ride: pickOne(RIDES), story: pickOne(STORY[kind]), clues: [], ck: {}, miss: 0, wrong: {}, fixed: false, phase: 'diag', side: Math.random() < 0.5 ? 'pos' : 'neg' };
      if (kind === 'battery') { c.sym = pickOne(['slow', 'click']); c.v = r2(11.5, 11.95); c.runV = r2(13.8, 14.4); c.lights = 'dim'; }
      if (kind === 'alternator') { c.sym = pickOne(['slow', 'click']); c.v = r2(11.7, 12.1); c.runV = r2(12.1, 12.4); c.lights = 'dim'; }
      if (kind === 'starter') { c.sym = Math.random() < 0.6 ? 'one' : 'nothing'; c.story = STORY.starter[c.sym === 'one' ? 0 : 1]; c.v = r2(12.55, 12.75); c.runV = r2(13.9, 14.4); c.lights = 'bright'; }
      if (kind === 'terminal') { c.sym = 'click'; c.v = r2(12.5, 12.7); c.runV = r2(13.9, 14.4); c.lights = 'flicker'; }
      return c;
    }
    function startPart2() {
      clearTimers();
      var extra = pickOne(['battery', 'alternator', 'starter']);
      var kinds = shuffle(['battery', 'alternator', 'starter', 'terminal', extra]), names = shuffle(NAMES);
      st.part = 2; st.idx = 0; st.cars = kinds.map(function (k, i) { return makeCar(k, i, names); });
      loadCar();
    }
    function loadCar() {
      clearTimers();
      car = st.cars[st.idx]; st.busy = false; st.sel = null; st.tsel = null; st.meterOn = false; st.lightsOn = false; st.keyOnShown = false;
      drawScene(true);
      setEngine('off'); setBL(false); setKey(KEY_OFF);
      setCharge(chargeOf(car.v)); setVolts(car.v);
      drawCrust(); makeTools();
      act.innerHTML = ''; fb.innerHTML = '';
      info(car.who + '’s ' + car.ride + ' won’t start.', '“' + ui.esc(car.story) + '”');
      drawClues(); showPicks(); showStep();
      svg.closest('.simwrap').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function drawCrust() {
      L.crust.innerHTML = '';
      var Pt = car.side === 'pos' ? PP : PN;
      for (var i = 0; i < 16; i++) mk('circle', { cx: Pt.x + rnd(-30, 30), cy: Pt.y + rnd(-12, 14), r: rnd(5, 11), fill: i % 3 === 0 ? '#7fc9b5' : i % 3 === 1 ? '#e9efe6' : '#b8e0d2', stroke: '#9fb5ad', 'stroke-width': 1 }, L.crust);
      if (car.kind === 'terminal') { L.crust.setAttribute('opacity', 0.55); L.clamp[car.side].setAttribute('transform', 'rotate(' + (car.side === 'pos' ? -12 : 12) + ' ' + Pt.x + ' ' + Pt.y + ') translate(0,-6)'); }
    }
    function has(k) { return car && car.ck[k] !== undefined; }
    function clue(k, text) {
      if (car.ck[k] === undefined) { car.ck[k] = car.clues.length; car.clues.push(text); } else car.clues[car.ck[k]] = text;
      drawClues(); showStep();
    }
    function drawClues() {
      cluesEl.innerHTML = '<b>🗒️ ' + ui.esc(car.who) + '’s ' + ui.esc(car.ride) + '</b><div class="charging-quote">“' + ui.esc(car.story) + '”</div>' +
        '<b>Clues:</b>' + (car.clues.length ? '<ul>' + car.clues.map(function (c) { return '<li>' + ui.esc(c) + '</li>'; }).join('') + '</ul>' : ' <span style="color:var(--mute)">none yet. Use the key, the tools, and the lights.</span>');
    }

    /* tools in the tray */
    function makeTools() {
      st.tools = {};
      st.tools.meter = makeTool('meter', [230, 750], 'Meter', function (g) {
        mk('rect', { x: -60, y: -58, width: 120, height: 116, fill: 'rgba(0,0,0,0)' }, g);
        mk('rect', { x: -44, y: -54, width: 88, height: 104, rx: 12, fill: '#f2c230', stroke: '#3a3320', 'stroke-width': 4 }, g);
        mk('rect', { x: -32, y: -44, width: 64, height: 30, rx: 4, fill: '#b9c9a8' }, g);
        mk('circle', { cx: 0, cy: 16, r: 18, fill: '#2b3142' }, g);
        mk('line', { x1: 0, y1: 16, x2: -8, y2: 2, stroke: '#fff', 'stroke-width': 4 }, g);
        mk('path', { d: 'M -20,50 C -30,62 -40,58 -50,50', fill: 'none', stroke: '#111', 'stroke-width': 5 }, g);
        mk('path', { d: 'M 20,50 C 30,62 40,58 50,50', fill: 'none', stroke: '#c0141d', 'stroke-width': 5 }, g);
      });
      st.tools.pack = makeTool('pack', [520, 750], 'Jump pack', function (g) {
        mk('rect', { x: -70, y: -48, width: 140, height: 100, fill: 'rgba(0,0,0,0)' }, g);
        mk('rect', { x: -58, y: -34, width: 116, height: 66, rx: 14, fill: '#e2561f', stroke: '#3a1a0a', 'stroke-width': 4 }, g);
        mk('rect', { x: -34, y: -22, width: 68, height: 22, rx: 5, fill: '#2b1a10' }, g);
        mk('circle', { cx: 0, cy: 16, r: 8, fill: '#bfffcf' }, g);
        mk('path', { d: 'M -30,32 C -40,48 -54,46 -62,40', fill: 'none', stroke: '#c0141d', 'stroke-width': 6 }, g);
        mk('path', { d: 'M 30,32 C 40,48 54,46 62,40', fill: 'none', stroke: '#111', 'stroke-width': 6 }, g);
      });
      st.tools.look = makeTool('look', [810, 745], 'Magnifier', function (g) {
        mk('circle', { cx: 0, cy: 0, r: 52, fill: 'rgba(0,0,0,0)' }, g);
        mk('line', { x1: 26, y1: 26, x2: 54, y2: 54, stroke: '#5b3b1f', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
        mk('circle', { cx: 0, cy: 0, r: 34, fill: 'rgba(170,215,255,.35)', stroke: '#30343c', 'stroke-width': 8 }, g);
      });
      txt(1060, 735, 'Also try:', 'charging-tlbl', svg, { 'font-size': 18 });
      txt(1060, 762, 'the KEY and', 'charging-tlbl', svg, { 'font-size': 18 });
      txt(1060, 789, 'the LIGHTS', 'charging-tlbl', svg, { 'font-size': 18 });
    }
    function makeTool(id, home, label, draw) {
      var t = { id: id, home: home, x: home[0], y: home[1] };
      t.g = mk('g', { class: 'charging-tool', role: 'button', tabindex: 0, 'aria-label': label }, L.tools);
      draw(t.g);
      t.lbl = txt(home[0], 828, label, 'charging-tlbl', L.trayLbls);
      t.place = function (x, y) { t.x = x; t.y = y; t.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); };
      t.goHome = function () { var from = [t.x, t.y]; tween('t' + id, 0, 1, 330, function (k) { var e = 1 - Math.pow(1 - k, 3); t.place(from[0] + (home[0] - from[0]) * e, from[1] + (home[1] - from[1]) * e); }); };
      t.hide = function (h) { t.g.style.display = h ? 'none' : ''; t.lbl.style.display = h ? 'none' : ''; };
      var grab = null;
      t.g.addEventListener('pointerdown', function (ev) {
        if (st.busy || !car || car.phase !== 'diag') return; ev.preventDefault(); F.audio();
        L.tools.appendChild(t.g); t.g.setPointerCapture(ev.pointerId);
        var q = toSvg(ev); grab = { dx: q.x - t.x, dy: q.y - t.y, sx: t.x, sy: t.y };
        t.g.classList.add('drag'); svg.classList.add('charging-aim');
      });
      t.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var q = toSvg(ev); t.place(q.x - grab.dx, q.y - grab.dy);
        var n = nearZone(t.x, t.y); Object.keys(L.zone).forEach(function (k) { L.zone[k].ring.classList.toggle('near', k === n); });
      });
      function up() {
        if (!grab) return; var g = grab; grab = null; t.g.classList.remove('drag'); svg.classList.remove('charging-aim');
        Object.keys(L.zone).forEach(function (k) { L.zone[k].ring.classList.remove('near'); });
        if (Math.hypot(t.x - g.sx, t.y - g.sy) < 12) { t.place(g.sx, g.sy); return tpick(t); }
        dropTool(t, t.x, t.y);
      }
      t.g.addEventListener('pointerup', up); t.g.addEventListener('pointercancel', up);
      t.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && car && car.phase === 'diag' && !st.busy) { e.preventDefault(); tpick(t); } });
      t.place(home[0], home[1]);
      return t;
    }
    function tpick(t) {
      if (st.tsel === t) { untsel(); return showStep(); }
      untsel(); st.tsel = t; t.g.classList.add('sel'); svg.classList.add('charging-aim');
      info(t.lbl.textContent + ' picked up.', 'Now tap the spot where it goes (a yellow circle).');
      showStep();
    }
    function untsel() { if (st.tsel) st.tsel.g.classList.remove('sel'); st.tsel = null; if (svg) svg.classList.remove('charging-aim'); }
    function nearZone(x, y) { var best = null, bd = 1e9; Object.keys(L.zone).forEach(function (k) { var z = L.zone[k], d = Math.hypot(z.x - x, z.y - y); if (d < z.r + 30 && d < bd) { bd = d; best = k; } }); return best; }
    function dropTool(t, x, y) {
      untsel();
      var z = nearZone(x, y);
      if (!z) { t.goHome(); return showStep(); }
      if (t.id === 'meter') {
        if (z !== 'bat') { t.goHome(); return info('Clip the meter onto the battery.', 'Red lead on the + post, black lead on the − post.'); }
        t.hide(true); st.meterOn = true; L.meter.setAttribute('display', ''); sfx.clip();
        setVolts(st.eng === 'run' ? st.runNow : car.v);
        return meterClue(true);
      }
      if (t.id === 'pack') {
        if (z !== 'bat') { t.goHome(); return info('The jump pack hooks to the battery.', 'Red clamp on the + post, black clamp on bare metal on the engine.'); }
        if (st.eng === 'run') { t.goHome(); return info('It’s already running.', 'A jump only helps a car that won’t start.'); }
        t.hide(true); car.jumpOn = true; L.pack.setAttribute('display', ''); sfx.clip();
        info('Jump pack hooked up.', 'Pack OFF while clamping: red clamp on +, black clamp on bare metal on the engine. Then you turned the pack ON. Now turn the key.');
        return showStep();
      }
      if (t.id === 'look') {
        t.place(L.zone[z].x, L.zone[z].y);
        later(function () { t.goHome(); }, 1100);
        if (z === 'bat') {
          if (car.kind === 'terminal' && !car.fixed) {
            L.crust.setAttribute('opacity', 1); wiggle();
            bubble(B.x + 60, 300, 'Crusty, and the clamp twists!');
            clue('look', 'Battery terminal: white and blue-green crust, and the clamp twists by hand.');
            return good('Found something!', 'White and blue-green crust on the ' + (car.side === 'pos' ? '+' : '−') + ' post, and the clamp twists by hand. Power can’t get through a dirty, loose connection, even from a full battery.');
          }
          bubble(B.x + 60, 300, 'Clean and tight.');
          clue('look', 'Battery terminals: clean and tight.');
          return info('The battery terminals are clean and tight.', 'No crust, and the clamps don’t move.');
        }
        if (z === 'belt') {
          if (st.eng === 'run') return beltSnag(t);
          bubble(935, 380, 'Tight, no cracks.');
          clue('belt', 'Belt: tight, no cracks.');
          return info('The belt is tight and not cracked.', 'A broken or slipping belt can’t spin the alternator. This one looks fine.');
        }
        if (z === 'starter') { bubble(S.x, 520, 'Looks OK outside.'); return info('The starter looks OK from the outside.', 'You can’t see a worn-out starter. Listen to it and test the battery instead.'); }
        bubble(A.x, A.y, 'Looks OK outside.');
        return info('The alternator looks OK from the outside.', 'You can’t see if it charges. Test it with the meter while the engine runs.');
      }
    }
    function wiggle() {
      var Pt = car.side === 'pos' ? PP : PN, g = L.clamp[car.side], b0 = car.side === 'pos' ? -12 : 12;
      if (RM) return;
      g.style.transformOrigin = Pt.x + 'px ' + Pt.y + 'px';
      g.animate([0, 14, -14, 0].map(function (a) { return { transform: 'rotate(' + (b0 + a) + 'deg) translate(0px,-6px)' }; }), { duration: 260, iterations: 3 });
    }
    function beltSnag(t) {
      st.busy = true;
      var wrap = svg.closest('.simwrap'); if (wrap && !RM) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
      F.noise(0.25, 0.5, 1800); sfx.click();
      var r = mk('rect', { x: 0, y: 0, width: 1200, height: 840, fill: '#ff2a00', opacity: 0.35 }, L.fx);
      if (!RM) r.animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: 700, fill: 'forwards' });
      sayBig('SNAG!', 1200, 935, 330);
      later(function () {
        r.remove(); st.busy = false;
        bad('Hands off the belt while the engine runs!', 'A moving belt and fan can grab fingers, a sleeve, a glove, or hair in a split second.', 'Turn the engine off first (tap the key), then look at the belt.');
        showStep();
      }, 900);
    }
    function meterClue(fresh) {
      if (st.eng === 'run') {
        var v = st.runNow, ok = v >= 13.5;
        clue('run', 'Meter, engine running: ' + v.toFixed(2) + ' V = ' + (ok ? 'charging (13.5 to 14.5 V is normal).' : 'NOT charging (should be about 13.5 to 14.5 V).'));
        say((ok ? '<b>✓ Running: ' + v.toFixed(2) + ' V.</b> That’s in the normal 13.5 to 14.5 V range on most cars. The alternator is charging the battery.' :
          '<b>Running: only ' + v.toFixed(2) + ' V.</b> With the engine running, it should be about 13.5 to 14.5 V on most cars. About 12 V means the battery is doing all the work. Nothing is charging it.'), ok ? 'good' : 'bad');
      } else {
        clue('volts', 'Meter, engine off: ' + car.v.toFixed(2) + ' V = ' + voltWord(car.v) + '.');
        say('<b>Engine off: ' + car.v.toFixed(2) + ' V (' + voltWord(car.v) + ').</b><div class="rightans">About 12.6 V or more = full. About 12.4 = OK. 12.2 or less = low. Under about 12 = dead.</div>', car.v >= 12.4 ? 'good' : '');
      }
      showStep();
    }
    var LIGHTS = {
      dim: ['Headlights are dim and yellow: the battery is low.', 0.3],
      bright: ['Headlights are bright: the battery has plenty of power.', 0.9],
      flicker: ['Headlights flicker: a bad connection somewhere.', 0.8],
      dimrun: ['Headlights are dim, even with the engine running, and getting dimmer.', 0.3],
      brightrun: ['Headlights are bright with the engine running.', 0.95]
    };
    function lightState() {
      if (car.fixed && st.eng === 'run') return 'brightrun';
      if (st.eng === 'run') return st.chg ? 'brightrun' : 'dimrun';
      if (car.fixed) return 'bright';
      return car.lights;
    }
    function lightLevel() {
      var s = lightState();
      L.beam.setAttribute('opacity', st.lightsOn ? LIGHTS[s][1] : 0);
      if (!RM && st.lightsOn && s === 'flicker') L.beam.animate([{ opacity: 0.8 }, { opacity: 0.1 }, { opacity: 0.8 }], { duration: 400, iterations: 4 });
      return s;
    }
    function toggleLights() {
      if (!car || st.busy || car.phase === 'done') return;
      st.lightsOn = !st.lightsOn; sfx.click(); L.lswT.textContent = st.lightsOn ? 'ON' : 'OFF';
      var s = lightLevel();
      if (!st.lightsOn) { info('Lights off.', 'Don’t leave them on. They drain the battery.'); return showStep(); }
      clue('lights', LIGHTS[s][0]);
      info('Headlight test:', LIGHTS[s][0]);
    }

    /* turning the key on a customer car */
    function symSound(sym) {
      var i;
      if (sym === 'click') for (i = 0; i < 12; i++) later(function () { F.tone(170, 0.035, 0.25, 'square'); }, i * 75);
      if (sym === 'slow') for (i = 0; i < 4; i++) later(function () { F.noise(0.42, 0.3, 240); F.tone(45, 0.4, 0.18, 'sawtooth'); }, i * 540);
      if (sym === 'one') { F.tone(110, 0.25, 0.5, 'square'); F.noise(0.12, 0.5, 900); }
      if (sym === 'start') { sfx.crank(); later(sfx.vroom, 900); }
    }
    function carKey() {
      st.busy = true; st.keyOnShown = false; setBL(true); setKey(KEY_START); untsel();
      var jumped = !!car.jumpOn, sym;
      if (car.fixed) sym = 'start';
      else if (jumped) sym = (car.kind === 'battery' || car.kind === 'alternator') ? 'start' : car.kind === 'terminal' ? 'click' : car.sym;
      else sym = car.sym;
      var ms = { slow: 2200, click: 1100, one: 900, nothing: 900, start: 1900 }[sym];
      symSound(sym); sayBig(BIG[sym], ms);
      if (sym === 'slow' || sym === 'start') setEngine(sym === 'slow' ? 'slow' : 'crank');
      if (sym === 'click') { svg.classList.add('charging-zap'); later(function () { svg.classList.remove('charging-zap'); }, 1000); }
      if (sym === 'one') shakeEl(P.starter.g, 300);
      if (st.meterOn && (sym === 'slow' || sym === 'start')) voltsTo(sym === 'slow' ? car.v - 2.6 : car.v - 1.8, 300);
      later(function () {
        if (sym === 'start') return carStarted(jumped);
        st.busy = false; setEngine('off'); springKey(KEY_OFF); setBL(false); if (st.meterOn) voltsTo(car.v, 300);
        if (jumped) {
          car.jumpOn = false; L.pack.setAttribute('display', 'none'); st.tools.pack.hide(false); st.tools.pack.place(st.tools.pack.home[0], st.tools.pack.home[1]);
          clue('jump', 'Jump test: no help. Still ' + SYM[sym][0].toLowerCase() + '.');
          if (car.kind === 'terminal') info('Still clicking, even with the jump.', 'The battery already reads full. Extra power doesn’t help when it can’t get through to the starter. You turned the pack off and unhooked it.');
          else info('No change: still ' + SYM[sym][0].toLowerCase() + '.', 'The jump added power, but nothing changed. So the battery wasn’t the problem. You turned the pack off and unhooked it.');
          return showStep();
        }
        clue('key', 'Key: ' + SYM[sym][0].toLowerCase() + '.');
        var hintTxt = (sym === 'slow' || sym === 'click') ? 'Slow cranking or fast clicking usually means the starter isn’t getting enough power: a low battery or a bad connection.' :
          'One loud click (or nothing) while the lights stay bright often points to the starter. Test the battery to be sure.';
        say('<b>' + ui.esc(SYM[sym][1]) + '</b> ' + hintTxt, '');
        showStep();
      }, ms);
      showStep();
    }
    function carStarted(jumped) {
      var chg = car.fixed || car.kind !== 'alternator';
      setEngine('run', chg); springKey(KEY_ON, 250);
      st.runNow = car.fixed ? r2(13.9, 14.3) : car.runV;
      later(function () { setBL(!chg); }, 500);
      if (st.meterOn) voltsTo(st.runNow, 900);
      if (st.lightsOn) lightLevel();
      if (chg) chargeTo(Math.min(100, st.charge + 25), 3000);
      if (jumped) { car.jumpOn = false; later(function () { L.pack.setAttribute('display', 'none'); st.tools.pack.hide(false); st.tools.pack.place(st.tools.pack.home[0], st.tools.pack.home[1]); }, 900); }
      later(function () {
        st.busy = false;
        if (car.fixed) {
          car.phase = 'done'; clue('end', 'Fixed! It starts and charges.');
          good('Vroom! ' + car.who + '’s car starts' + (st.meterOn ? ', and the meter reads ' + st.runNow.toFixed(2) + ' V' : '') + '.', 'The battery light is off, so the alternator is charging. ' + afterTip());
          act.innerHTML = '<button class="btn primary" id="chnext">' + (st.idx + 1 < NCARS ? 'Next car ▶' : 'See my results') + '</button>';
          document.getElementById('chnext').onclick = function () { st.idx++; if (st.idx < NCARS) loadCar(); else finish(); };
          return showStep();
        }
        clue('jump', 'Jump test: it started!');
        if (st.meterOn) { later(function () { meterClue(true); }, 50); }
        else info('It started with the jump!', 'You turned the pack off and unhooked it (black first, then red). Leave it running. Is it charging? Clip the meter on and watch the battery light.');
        if (!chg) {
          /* bad alternator: it runs on the battery alone, then dies */
          tween('chg', st.charge, Math.max(2, st.charge - 30), 9000, setCharge);
          tween('run', st.runNow, st.runNow - 0.45, 9000, function (v) { st.runNow = v; if (st.meterOn) setVolts(v); if (st.lightsOn) lightLevel(); });
          st.dieT = later(dieAgain, 9500);
        }
        showStep();
      }, 1700);
    }
    function clearDie() { if (st.dieT) { clearTimeout(st.dieT); st.dieT = null; } tweens.run = 0; }
    function dieAgain() {
      if (st.eng !== 'run' || !car || car.fixed) return;
      st.dieT = null; st.busy = true;
      F.noise(0.25, 0.3, 300); later(function () { F.noise(0.2, 0.25, 260); }, 300);
      sayBig('sputter… dead', 1600);
      later(function () {
        st.busy = false; setEngine('off'); setBL(false); springKey(KEY_OFF); if (st.meterOn) voltsTo(car.v, 400); if (st.lightsOn) lightLevel();
        clue('died', 'It ran for a little while on the jump, then died again.');
        info('It died again!', 'It ran for a little while on the jump, then quit, just like the customer said. The battery light was on the whole time.');
        showStep();
      }, 900);
    }
    function afterTip() {
      return { battery: 'Tip: a battery that keeps dying may be old. A shop can test it.', alternator: 'Tip: after a new alternator, charge the battery fully too. It was run down.',
        starter: 'Tip: a starter that clicks once is often worn out inside.', terminal: 'Tip: corrosion comes back. Check the terminals when you check under the hood.' }[car.kind];
    }

    /* the four answers */
    function showPicks() {
      act.innerHTML = '<div class="charging-picks">' + PICKS.map(function (p) {
        return '<button class="charging-pickb" data-k="' + p[0] + '"' + (car.wrong[p[0]] ? ' disabled' : '') + '>' + p[1] + ' ' + p[2] + '<small>' + ui.esc(p[3]) + '</small></button>';
      }).join('') + '</div>';
      [].forEach.call(act.querySelectorAll('.charging-pickb'), function (b) { b.onclick = function () { if (!st.busy && car.phase === 'diag') choose(b.dataset.k); }; });
    }
    function hint(c) {
      return { battery: 'Hint: read the battery volts with the engine off, then try the jump pack.',
        alternator: 'Hint: jump it, let it run, and read the meter with the engine running. Watch the battery light.',
        starter: 'Hint: the battery is full and the lights are bright. Which part actually turns the engine?',
        terminal: 'Hint: the battery is full. Look closely at the battery terminals with the magnifier.' }[c.kind];
    }
    function answer(c) {
      return { battery: 'Answer: BATTERY. It reads low, and a jump starts it. Running, it charges at about 14 V.',
        alternator: 'Answer: ALTERNATOR. It starts with a jump, but running volts stay near 12 V and the battery light stays on.',
        starter: 'Answer: STARTER. Full battery, bright lights, one click (or nothing), and a jump doesn’t help.',
        terminal: 'Answer: CONNECTION. Clean and tighten the crusty, loose battery terminal.' }[c.kind];
    }
    function wrongWhy(k, c) {
      var v = c.v.toFixed(2) + ' V';
      if (k === 'starter') return { battery: 'The starter is fine. It ' + (c.sym === 'slow' ? 'cranked slowly' : 'clicked') + ' because the battery is low (' + v + '). With a jump, it starts right up.',
        alternator: 'The starter is fine. With a jump, it cranks and starts. The trouble is that the battery keeps running down.',
        terminal: 'Not so fast. A starter costs a lot. The battery is full (' + v + '), so check the connection between them first.' }[c.kind];
      if (k === 'alternator') return { battery: has('run') ? 'Running, the meter read ' + c.runV.toFixed(2) + ' V. That’s in the 13.5 to 14.5 V range, so the alternator is charging fine. The battery is the weak link.' :
          'The alternator only works once the engine runs. Jump it, then read the meter with the engine running before you blame it.',
        starter: 'The alternator only matters once the engine is running. This engine never even cranks, and the battery is full (' + v + ').',
        terminal: 'The alternator only matters once the engine is running. This engine never even cranks, and the battery is full (' + v + ').' }[c.kind];
      if (k === 'terminal') return (has('look') ? 'You looked: the terminals are clean and tight.' : 'Look at the terminals first. These are clean and tight.') + ' ' +
        { battery: 'The battery itself is low (' + v + ').', alternator: 'The battery keeps running down.', starter: 'Power reaches the starter, but it won’t turn.' }[c.kind];
      return '';
    }
    function choose(k) {
      var c = car;
      if (k === c.kind) return fixIt();
      c.miss++; c.wrong[k] = true;
      var right = c.miss >= 2 ? answer(c) : hint(c);
      if (k === 'battery' && c.kind === 'alternator') return drainShow(right);
      if (k === 'battery' && c.kind === 'starter') return newBatteryClunk(right);
      if (k === 'battery') { bad('The battery is fine.', 'It reads ' + c.v.toFixed(2) + ' V: full. The power is stuck at the crusty, loose terminal. Swapping a good battery wastes money.', right); showPicks(); return showStep(); }
      bad('Not the ' + ANSWERNAME[k].toLowerCase() + '.', wrongWhy(k, c), right);
      showPicks(); showStep();
    }
    function swap(p, cb) {
      var base = 'translate(' + p.x + 'px,' + p.y + 'px)', down = 'translate(' + p.x + 'px,' + (p.y + 120) + 'px)';
      if (RM) return cb();
      p.g.animate([{ transform: base, opacity: 1 }, { transform: down, opacity: 0 }], { duration: 450, easing: 'ease-in' }).onfinish = function () {
        p.g.animate([{ transform: down, opacity: 0 }, { transform: base, opacity: 1 }], { duration: 450, easing: 'ease-out' }).onfinish = cb;
      };
      sfx.clip();
    }
    function forceMeter() { if (!st.meterOn) { st.meterOn = true; L.meter.setAttribute('display', ''); st.tools.meter.hide(true); } }
    function drainShow(right) {
      st.busy = true; clearDie(); car.phase = 'oops'; showStep();
      if (st.eng === 'run') setEngine('off');
      if (car.jumpOn) { car.jumpOn = false; L.pack.setAttribute('display', 'none'); st.tools.pack.hide(false); }
      forceMeter();
      info('You put in a brand-new battery…', 'Watch what happens when the customer drives away.');
      swap(P.battery, function () {
        setCharge(100); setVolts(12.7); sayBig('NEW BATTERY', 1200);
        later(function () {
          symSound('start'); setEngine('crank'); setKey(KEY_START);
          later(function () {
            setEngine('run', false); springKey(KEY_ON, 250); setBL(true);
            st.runNow = 12.6;
            sayBig('Driving… 🚗💨', 5200);
            if (st.lightsOn) { lightLevel(); tween('beam', 0.6, 0.04, 5000, function (o) { L.beam.setAttribute('opacity', o); }); }
            chargeTo(3, 5000);
            tween('volt', 12.55, 10.9, 5000, setVolts);
          }, 1100);
          later(function () {
            F.noise(0.25, 0.3, 300); later(function () { F.noise(0.2, 0.25, 260); }, 300);
            setEngine('off'); springKey(KEY_OFF); setBL(false);
            sayBig('DIED AGAIN!', 1800);
          }, 6400);
          later(function () {
            st.busy = false; car.phase = 'diag'; setVolts(car.v); setCharge(chargeOf(car.v));
            st.mistakes++;
            say('<b>✗ The new battery died too.</b> The old battery wasn’t the real problem. The alternator isn’t charging, so the car ran on battery power only. The battery light stayed on, and the meter dropped while driving, until the new battery was empty. This is a very common, expensive mistake.<div class="rightans">' + right + '</div>', 'bad', 'Read why');
            clue('newbat', 'A new battery drained while driving, and the car died again.');
            showPicks(); showStep();
          }, 7800);
        }, 900);
      });
    }
    function newBatteryClunk(right) {
      st.busy = true; car.phase = 'oops'; showStep();
      info('You put in a brand-new battery…', 'Now turn the key.');
      swap(P.battery, function () {
        sayBig('NEW BATTERY', 1000);
        later(function () {
          setKey(KEY_START); setBL(true); symSound(car.sym); sayBig(BIG[car.sym], 1100); if (car.sym === 'one') shakeEl(P.starter.g, 300);
          later(function () {
            springKey(KEY_OFF); setBL(false); st.busy = false; car.phase = 'diag';
            st.mistakes++;
            say('<b>✗ Still ' + SYM[car.sym][0].toLowerCase() + '.</b> The old battery was full (' + car.v.toFixed(2) + ' V), and the lights were bright. A new battery can’t fix a starter that won’t spin. You paid for a battery you didn’t need.<div class="rightans">' + right + '</div>', 'bad', 'Read why');
            showPicks(); showStep();
          }, 1300);
        }, 1100);
      });
    }
    function fixIt() {
      var c = car; st.busy = true; clearDie(); c.phase = 'fixing'; untsel();
      if (c.jumpOn) { c.jumpOn = false; L.pack.setAttribute('display', 'none'); st.tools.pack.hide(false); st.tools.pack.place(st.tools.pack.home[0], st.tools.pack.home[1]); }
      if (st.eng === 'run') setEngine('off');
      springKey(KEY_OFF); setBL(false);
      var why = {
        battery: 'The clues: low volts (' + c.v.toFixed(2) + ' V), a ' + SYM[c.sym][0].toLowerCase() + ', dim lights, and a jump starts it right up. Running, it charges at about 14 V, so the alternator is fine.',
        alternator: 'The clues: it starts with a jump but dies again. With the engine running, the meter stays near 12 V instead of 13.5 to 14.5 V, and the battery light stays on. Nothing recharges the battery.',
        starter: 'The clues: the battery is full (' + c.v.toFixed(2) + ' V), the lights are bright, and a jump changes nothing. Power reaches the starter, but it won’t spin the engine.',
        terminal: 'The clues: the battery is full (' + c.v.toFixed(2) + ' V), but the terminal is crusty and loose. Power can’t get through to the starter.'
      }[c.kind];
      var did = {
        battery: 'You charged the battery and had it tested. It couldn’t hold a charge, so you put in a new one.',
        alternator: 'You put in a new alternator and charged the battery.',
        starter: 'You put in a new starter.',
        terminal: 'With gloves and safety glasses on, you cleaned the post and clamp with a terminal brush and tightened the clamp.'
      }[c.kind];
      good('Right: the ' + ANSWERNAME[c.kind] + '.', why + ' <div class="rightans">' + did + ' Now turn the key.</div>');
      act.innerHTML = '';
      var finish2 = function () { st.busy = false; c.fixed = true; c.phase = 'retry'; showStep(); };
      if (c.kind === 'battery') swap(P.battery, function () { setCharge(100); setVolts(12.65); c.v = 12.65; finish2(); });
      else if (c.kind === 'alternator') swap(P.alt, function () { chargeTo(100, 800); setVolts(12.65); c.v = 12.65; finish2(); });
      else if (c.kind === 'starter') swap(P.starter, finish2);
      else {
        var Pt = c.side === 'pos' ? PP : PN;
        L.crust.setAttribute('opacity', 1);
        if (!RM) L.crust.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1100, fill: 'forwards' });
        later(function () { L.crust.setAttribute('opacity', 0); L.clamp[c.side].setAttribute('transform', ''); sfx.clip(); finish2(); }, 1150);
        bubble(Pt.x + 60, 300, 'Scrub, scrub… tight!');
      }
      c.lights = 'bright';
      showStep();
    }

    /* ================= step bar ================= */
    function showStep() {
      var msg = '', glow = [];
      if (st.part === 1) {
        if (st.phase === 'build' && st.sel) {
          msg = 'Now tap the spot where the ' + PARTS[st.sel.id].name.toLowerCase() + ' goes.';
          glow = Object.keys(SLOT).filter(function (k) { return !P[k].placed; }).map(function (k) { return SLOT[k].el; });
        } else if (st.phase === 'build') {
          msg = 'Drag each part into its spot in the system.';
          glow = Object.keys(P).filter(function (k) { return !P[k].placed; }).map(function (k) { return P[k].g; });
        } else if (st.phase === 'turn') {
          msg = st.busy ? 'Watch the power flow.' : 'Turn the key to START: drag it, or tap it.';
          glow = st.busy ? [] : [P.key.g];
        } else if (st.phase === 'q1' || st.phase === 'q') {
          msg = QS[st.qi] ? QS[st.qi].q : '';
          glow = [].slice.call(act.querySelectorAll('.charging-pickb:not([disabled])'));
        } else if (st.phase === 'p1done') {
          msg = 'Nice! Now find the trouble in real cars.';
          glow = [document.getElementById('chp2')];
        }
      } else if (st.part === 2 && car) {
        if (st.busy) msg = car.phase === 'oops' ? 'Watch what happens.' : car.phase === 'fixing' ? 'Fixing it…' : 'Listen and watch.';
        else if (car.phase === 'retry') { msg = 'Fixed? Turn the key to check.'; glow = [P.key.g]; }
        else if (car.phase === 'done') { msg = st.idx + 1 < NCARS ? 'Fixed! Tap Next car.' : 'Fixed! Tap See my results.'; glow = [document.getElementById('chnext')]; }
        else if (st.tsel) { msg = 'Now tap where the ' + st.tsel.lbl.textContent.toLowerCase() + ' goes.'; glow = Object.keys(L.zone).map(function (k) { return L.zone[k].ring; }); }
        else if (car.jumpOn) { msg = 'The jump pack is on. Turn the key.'; glow = [P.key.g]; }
        else if (st.eng === 'run') {
          msg = 'It’s running. Is it charging? Check the meter and the battery light, then pick below or tap the key to shut it off.';
          glow = [P.key.g];
          if (!st.meterOn) glow.push(st.tools.meter.g);
          glow = glow.concat([].slice.call(act.querySelectorAll('.charging-pickb:not([disabled])')));
        } else {
          msg = 'What’s wrong: battery, starter, alternator, or connection? Test it, then pick below.';
          if (!has('key')) glow.push(P.key.g);
          if (!st.meterOn) glow.push(st.tools.meter.g);
          if (!has('lights')) glow.push(L.lsw);
          if (!has('look')) glow.push(st.tools.look.g);
          if (!has('jump') && !car.jumpOn) glow.push(st.tools.pack.g);
          if ((has('key') && has('volts')) || glow.length === 0) glow = glow.concat([].slice.call(act.querySelectorAll('.charging-pickb:not([disabled])')));
        }
      } else msg = 'All done! Read your results, or tap Do it again.';
      setBar(msg, glow);
    }

    /* ================= start + finish ================= */
    function startPart1() {
      clearTimers(); car = null;
      st = { mistakes: 0, part: 1, phase: 'build', qi: 0, busy: false };
      drawScene(false); setEngine('off'); setBL(false); setKey(KEY_OFF);
      fb.innerHTML = ''; act.innerHTML = '';
      info('Part 1: Build the starting and charging system.', 'Drag each part from the tray into its dashed spot. Can’t drag? Tap a part, then tap its spot.');
      drawCluesP1(); showStep();
    }
    function finish() {
      clearTimers(); st.part = 3; var cars = st.cars; car = null;
      var pct = Math.max(0, 100 - st.mistakes * 8);
      ui.setBest('sim:charging', pct); if (!st.mistakes) ui.confetti();
      svg.setAttribute('class', 'sim'); svg.innerHTML = '';
      mk('rect', { x: 0, y: 0, width: 1200, height: 840, fill: '#1b1d26' }, svg);
      txt(600, 380, NCARS + ' cars diagnosed!', 'charging-say', svg);
      txt(600, 450, 'Mistakes: ' + st.mistakes, 'charging-lbl', svg, { 'font-size': 28 });
      cluesEl.innerHTML = '<b>Your cars</b><table class="charging-tbl"><tr><th>Car</th><th>What it did</th><th>The trouble</th><th>Fix</th></tr>' + cars.map(function (c) {
        return '<tr><td>' + ui.esc(c.who) + '’s ' + ui.esc(c.ride) + '</td><td>' + SYM[c.sym][0] + '</td><td>' + KINDNAME[c.kind] + '</td><td>' +
          { battery: 'Charge or replace the battery', alternator: 'Replace the alternator (and charge the battery)', starter: 'Replace the starter', terminal: 'Clean and tighten the terminal' }[c.kind] + '</td></tr>';
      }).join('') + '</table>';
      var rec = '<b>Starting:</b> key to START sends battery power to the starter. The starter’s gear spins the flywheel and cranks the engine. ' +
        '<b>Charging:</b> once the engine runs, the belt spins the alternator, and it recharges the battery. A battery light while driving means the battery isn’t being charged (often the alternator or the belt). ' +
        '<b>Meter on the battery:</b> engine off, about 12.6 V is full, 12.2 or less is low, under about 12 is dead. Engine running, about 13.5 to 14.5 V on most cars means it’s charging. About 12 V means it isn’t. ' +
        '<b>Dead battery:</b> slow crank or clicks, low volts, and a jump starts it and it keeps charging. ' +
        '<b>Bad starter:</b> one loud click or nothing, a full battery, bright lights, and a jump doesn’t help. ' +
        '<b>Bad alternator:</b> starts with a jump but dies again, battery light on, dim lights, about 12 V running. A new battery won’t fix it: it drains too. ' +
        '<b>Corroded or loose terminal:</b> clicks with a full battery. Clean and tighten it.';
      say('<b>' + (st.mistakes ? '🔋 All ' + NCARS + ' cars fixed.' : '🎉 Perfect! All ' + NCARS + ' cars, no mistakes.') + '</b> Mistakes: ' + st.mistakes + '.<div class="rightans"><b>Remember:</b> ' + rec + '</div>', 'good');
      act.innerHTML = '<button class="btn primary" id="chagain">Do it again</button><button class="btn" id="chcars">Just 5 new cars</button>';
      document.getElementById('chagain').onclick = startPart1;
      document.getElementById('chcars').onclick = function () { var m = 0; st.mistakes = m; startPart2(); };
      showStep();
    }
    startPart1();
  };
})();
