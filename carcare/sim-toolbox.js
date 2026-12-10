/* asl.cool/carcare: Toolbox challenge (2026-12-09).
   A job card appears; 8 of her tool photos hang on a pegboard (img/tools/tool-*.png, the same ones as the workbench).
   Drag the right tool onto the job. A wrong tool fails on screen (pliers round off the nut, a hammer bounces, the car
   sinks off a jack, a screwdriver snaps...), then the why, and the right tool glows. 10 jobs a round; timer is optional.
   Uses and tips come from CC.toolInfo (bench.js) so the wording matches the class. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'toolbox', unit: 'tools', icon: '🧰', title: 'Toolbox challenge', sub: 'Read the job. Drag the right tool off the pegboard.' });

  function css() {
    if (document.getElementById('toolbox-css')) return;
    var s = document.createElement('style'); s.id = 'toolbox-css';
    s.textContent =
      '.toolbox-tool{cursor:grab}.toolbox-tool.drag{cursor:grabbing}.toolbox-tool image{filter:drop-shadow(4px 8px 5px rgba(0,0,0,.35))}' +
      '.toolbox-tool.drag image{filter:drop-shadow(12px 24px 12px rgba(0,0,0,.4))}' +
      '.toolbox-name{font:700 27px system-ui,sans-serif;fill:#fff;stroke:#3a2412;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.toolbox-names-off .toolbox-name{display:none}' +
      '.toolbox-zone{fill:rgba(255,225,77,.08);stroke:#ffcf33;stroke-width:6;stroke-dasharray:18 12;opacity:0;transition:opacity .2s}' +
      '.sim.dragging .toolbox-zone{opacity:.8}.toolbox-zone.near{opacity:1!important;fill:rgba(255,225,77,.22)}' +
      '.toolbox-hint .toolbox-glow{opacity:1;animation:toolboxpulse 1s ease-in-out infinite}' +
      '.toolbox-glow{fill:rgba(120,255,160,.25);stroke:#5dff9a;stroke-width:6;opacity:0}' +
      '@keyframes toolboxpulse{50%{opacity:.35}}' +
      '.toolbox-card{font:800 34px system-ui,sans-serif;fill:#1c2030}.toolbox-cardsm{font:700 24px system-ui,sans-serif;fill:#5a6078}' +
      '.toolbox-pop{font:900 64px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:8px;paint-order:stroke;transform-box:fill-box;transform-origin:center;pointer-events:none}' +
      '.toolbox-pop.good{fill:#7dffa8;stroke:#0d4a22}' +
      '.toolbox-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.toolbox-bar .btn{padding:5px 11px;font-size:14px}' +
      '.toolbox-miss{margin:6px 0 0 18px;padding:0}.toolbox-miss li{margin:3px 0}' +
      '@media (prefers-reduced-motion:reduce){.toolbox-hint .toolbox-glow{animation:none}}';
    document.head.appendChild(s);
  }

  /* picture sizes (px) of her tool photos, for fitting them in a slot */
  var SZ = { adjustable: [640, 222], ballpeen: [640, 278], breaker: [640, 84], combo: [640, 145], creeper: [640, 287], deadblow: [640, 276], dikes: [640, 294], extension: [640, 131], filterwrench: [640, 336], flat: [640, 128], floorjack: [631, 640], gauge: [580, 640], impact: [605, 640], jackstand: [416, 640], line: [640, 143], locking: [640, 262], multimeter: [519, 640], needlenose: [640, 255], openend: [640, 171], phillips: [640, 144], prybar: [640, 95], ratchet: [640, 149], slipjoint: [640, 210], socket: [413, 640], torque: [640, 111], torx: [640, 155], treadgauge: [287, 640], ujoint: [640, 268] };
  var NAMES = { adjustable: 'Adjustable wrench', ballpeen: 'Ball-peen hammer', breaker: 'Breaker bar', combo: 'Combination wrench', creeper: 'Creeper', deadblow: 'Dead-blow hammer', dikes: 'Diagonal cutters', extension: 'Extension', filterwrench: 'Oil filter wrench', flat: 'Flat screwdriver', floorjack: 'Floor jack', gauge: 'Tire pressure gauge', impact: 'Impact gun', jackstand: 'Jack stand', line: 'Line wrench', locking: 'Locking pliers', multimeter: 'Multimeter', needlenose: 'Needle-nose pliers', openend: 'Open-end wrench', phillips: 'Phillips screwdriver', prybar: 'Pry bar', ratchet: 'Ratchet', slipjoint: 'Slip-joint pliers', socket: 'Socket', torque: 'Torque wrench', torx: 'Torx driver', treadgauge: 'Tread depth gauge', ujoint: 'Universal joint' };
  var FAM = {
    wrench: ['combo', 'openend', 'line', 'adjustable'], sock: ['ratchet', 'socket', 'extension', 'ujoint', 'breaker', 'torque', 'impact'],
    driver: ['flat', 'phillips', 'torx'], pliers: ['slipjoint', 'needlenose', 'locking', 'dikes'], hammer: ['ballpeen', 'deadblow', 'prybar'],
    lift: ['floorjack', 'jackstand', 'creeper'], check: ['gauge', 'treadgauge', 'multimeter', 'filterwrench']
  };
  function famOf(k) { for (var f in FAM) if (FAM[f].indexOf(k) >= 0) return f; return ''; }
  /* [job text, right tool, scene, tools kept OFF the pegboard because they could also do the job] */
  var JOBS = [
    ['Remove the old oil filter', 'filterwrench', 'filter', []],
    ['Check the tire pressure', 'gauge', 'valve', []],
    ['Break a stuck lug nut loose by hand', 'breaker', 'lug', ['impact']],
    ['Tighten the lug nuts to spec (the final step)', 'torque', 'lug', []],
    ['Cut a zip tie', 'dikes', 'zip', []],
    ['Measure the tread depth', 'treadgauge', 'tread', []],
    ['Lift the car at a lift point', 'floorjack', 'car', []],
    ['Hold the car up so you can work under it', 'jackstand', 'car', []],
    ['Reach a bolt deep in the engine', 'extension', 'deep', ['ujoint']],
    ['Spin a socket fast without lifting the tool off the bolt', 'ratchet', 'nut', []],
    ['Loosen a brake line fitting', 'line', 'brakeline', []],
    ['Tap a stuck part loose without the hammer bouncing', 'deadblow', 'part', []],
    ['Take out a star-shaped screw on a taillight', 'torx', 'screw-torx', []],
    ['Take out a cross-head (+) screw on a door panel', 'phillips', 'screw-ph', []],
    ['Take out a slotted screw', 'flat', 'screw-slot', []],
    ['Check the battery voltage', 'multimeter', 'battery', []],
    ['Pull out a cotter pin in a tight spot', 'needlenose', 'pin', ['locking']],
    ['Clamp onto a stripped, rounded-off bolt head', 'locking', 'nut', []],
    ['Hit a metal punch to drive out a pin', 'ballpeen', 'punch', ['deadblow']],
    ['Take the lug nuts off fast', 'impact', 'lug', []],
    ['Turn a bolt you can’t reach straight on', 'ujoint', 'angle', ['extension']],
    ['Turn a nut you can only reach from the side', 'openend', 'nut', ['combo', 'line', 'adjustable']],
    ['Roll under the car to work', 'creeper', 'car', []],
    ['Turn an odd-size nut when you don’t have the right wrench', 'adjustable', 'nut', ['locking', 'combo', 'openend']],
    ['Pry two stuck parts apart', 'prybar', 'part', []],
    ['Hold a bolt head still while you turn the nut', 'combo', 'nut', ['openend', 'adjustable', 'line', 'locking']],
    ['Squeeze a spring hose clamp to slide it off', 'slipjoint', 'hose', ['locking', 'needlenose']],
    ['Snap onto the ratchet to grab a 10 mm nut', 'socket', 'nut', []]
  ];
  /* extra "why" lines for wrong tool > right tool (or wrong > any) */
  var WHY = {
    'slipjoint>*': 'Pliers grab on only two points, so they round off nuts and bolts.',
    'needlenose>*': 'Needle-nose tips are thin. They bend, and they round off nuts and bolts.',
    'adjustable>line': 'It grips only two sides of the soft brake fitting, so it rounds it off.',
    'openend>line': 'It grips only two sides of the soft brake fitting, so it rounds it off.',
    'combo>line': 'The open end grips only two sides of the soft brake fitting and rounds it off. The box end won’t fit over the line.',
    'floorjack>jackstand': 'A floor jack only lifts. It can slowly leak down or slip. Never go under a car held up only by a jack.',
    'creeper>jackstand': 'A creeper holds YOU, not the car.',
    'jackstand>floorjack': 'A jack stand can’t lift. The floor jack lifts first, then the stands hold.',
    'impact>torque': 'An impact gun is fast but not exact. It can over-tighten and stretch the studs. The final tightening is always a torque wrench.',
    'torque>breaker': 'Never use a torque wrench to loosen bolts. It ruins its accuracy.',
    'torque>impact': 'Never use a torque wrench to loosen bolts. It ruins its accuracy.',
    'ratchet>breaker': 'A really stuck nut can break the little teeth inside a ratchet. A breaker bar has no ratchet and a long handle.',
    'breaker>torque': 'A breaker bar has no scale, so you can’t hit the exact spec.',
    'ratchet>torque': 'A ratchet doesn’t measure. You can’t hit the exact spec.',
    'combo>torque': 'A wrench doesn’t measure. You can’t hit the exact spec.',
    'ballpeen>deadblow': 'A steel hammer bounces back and can dent the part.',
    'deadblow>ballpeen': 'A dead-blow is soft on purpose. Hitting a steel punch is a job for the ball-peen hammer.',
    'flat>prybar': 'Never use a screwdriver as a pry bar. The tip can snap and fly at your face.',
    'phillips>prybar': 'Never use a screwdriver as a pry bar. The tip can snap and fly at your face.',
    'torx>prybar': 'Never use a screwdriver as a pry bar. The tip can snap and fly at your face.',
    'flat>screw-ph': 'A flat blade in a cross-head screw slips out and strips it.',
    'flat>screw-torx': 'A flat blade in a star screw slips out and strips it.',
    'phillips>screw-torx': 'A Phillips tip only touches the star in a few spots. It slips out and strips the screw.',
    'torx>screw-ph': 'A star tip doesn’t fit a cross. It slips and strips the screw.',
    'phillips>screw-slot': 'A cross tip in a straight slot wobbles and slips out.',
    'torx>screw-slot': 'A star tip in a straight slot wobbles and slips out.',
    'extension>socket': 'The extension goes between the ratchet and the socket. It still needs a socket on the end to grab the nut.',
    'ratchet>socket': 'The ratchet is the handle. It needs a socket on it to grab the nut.',
    'socket>ratchet': 'A socket alone has no handle. It snaps onto the ratchet.',
    'ujoint>extension': 'A universal joint turns at an angle, but it won’t make the socket reach deeper. That’s the extension.',
    'gauge>treadgauge': 'That’s the tire pressure gauge. Tread depth is measured with the tread depth gauge, in 32nds of an inch.',
    'treadgauge>gauge': 'That’s the tread depth gauge. Air pressure is checked with the tire pressure gauge.',
    'dikes>*': 'Diagonal cutters are for cutting. On a nut they just chew it up.',
    'filterwrench>*': 'An oil filter wrench only fits around a round oil filter.'
  };
  var NUTTY = { nut: 1, lug: 1, brakeline: 1, deep: 1, angle: 1 };
  var PLIERS = { slipjoint: 1, needlenose: 1, locking: 1, dikes: 1 };
  var HAMMER = { ballpeen: 1, deadblow: 1 };
  var DRIVER = { flat: 1, phillips: 1, torx: 1 };

  CC.sims.toolbox = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var Z = { x: 640, y: 28, w: 920, h: 362 }; /* the job's drop zone */
    var CX = Z.x + Z.w / 2, CY = Z.y + Z.h / 2;
    var st = null, timerId = null, names = true, timerOn = false;

    box.innerHTML = '<div class="simbar"><div class="simstep toolbox-step"></div><div class="simstats toolbox-stats"></div></div>' +
      '<div class="toolbox-bar"><button class="btn toolbox-names" type="button">🏷️ Hide tool names (harder)</button><button class="btn toolbox-timer" type="button">⏱ Timer: off</button></div>' +
      '<div class="simwrap" style="margin-top:8px"><svg class="sim toolbox-svg" viewBox="0 0 1600 1000" aria-label="A job on the workbench and a pegboard with eight tools"></svg></div>' +
      '<div class="simfb toolbox-fb"></div><div class="actions toolbox-act"></div>';
    var svg = box.querySelector('.toolbox-svg'), stepEl = box.querySelector('.toolbox-step'), fb = box.querySelector('.toolbox-fb'), act = box.querySelector('.toolbox-act'), stats = box.querySelector('.toolbox-stats');
    var nameBtn = box.querySelector('.toolbox-names'), timeBtn = box.querySelector('.toolbox-timer');
    nameBtn.onclick = function () { names = !names; svg.classList.toggle('toolbox-names-off', !names); nameBtn.textContent = names ? '🏷️ Hide tool names (harder)' : '🏷️ Show tool names'; };
    timeBtn.onclick = function () { timerOn = !timerOn; timeBtn.textContent = timerOn ? '⏱ Timer: 20 s a job' : '⏱ Timer: off'; if (st && st.phase === 'job') startTimer(); else stopTimer(); showStats(); };

    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function alive() { return document.body.contains(svg); }
    function info(k) { return (CC.toolInfo && CC.toolInfo[k]) || ['', '']; }
    function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
    function plain(h) { return h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function showStats() {
      stats.innerHTML = '<span>Job ' + Math.min(st.i + 1, 10) + ' of 10</span><span>✓ ' + st.right + '</span><span>🔥 Streak: ' + st.streak + '</span><span>Mistakes: ' + st.mistakes + '</span>' +
        (timerOn && st.phase === 'job' ? '<span>⏱ ' + st.left + ' s</span>' : '');
    }
    function setStep(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    function allTools() { return st.tools.map(function (k) { return st.T[k] && st.T[k].g; }); }
    function hexPts(cx, cy, r, rot) { var p = []; for (var i = 0; i < 6; i++) { var a = (rot || 0) + i * Math.PI / 3; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return p.join(' '); }
    function roundPath(cx, cy, r) { /* a hex with its corners worn round */
      var c = [], i, d = '';
      for (i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; c.push([cx + r * 0.94 * Math.cos(a), cy + r * 0.94 * Math.sin(a)]); }
      function lerp(p, q, k) { return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }
      function f(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
      for (i = 0; i < 6; i++) {
        var cur = c[i], prev = c[(i + 5) % 6], next = c[(i + 1) % 6], pin = lerp(cur, prev, 0.32), pout = lerp(cur, next, 0.32);
        d += (i ? ' L ' : 'M ') + f(pin) + ' Q ' + f(cur) + ' ' + f(pout);
      }
      return d + ' Z';
    }
    function fit(k, mw, mh) { var s = SZ[k] || [640, 200], sc = Math.min(mw / s[0], mh / s[1]); return [s[0] * sc, s[1] * sc]; }

    /* ---------- the scene for each job ---------- */
    function nutAt(g, x, y, r, col) {
      mk('circle', { cx: x, cy: y, r: r * 0.42, fill: '#9aa0ad' }, g);
      var n = mk('polygon', { points: hexPts(x, y, r, Math.PI / 6), fill: col || '#c5cad3', stroke: '#565c68', 'stroke-width': 5 }, g);
      mk('circle', { cx: x, cy: y, r: r * 0.45, fill: 'none', stroke: '#8a909c', 'stroke-width': 4 }, g);
      st.nut = { el: n, x: x, y: y, r: r };
      return n;
    }
    function drawScene(job) {
      var g = st.scene; g.innerHTML = ''; st.nut = null; st.car = null;
      var sc = job[2];
      mk('rect', { x: Z.x, y: Z.y, width: Z.w, height: Z.h, rx: 22, fill: '#2b3040' }, g);
      mk('rect', { x: Z.x, y: Z.y + Z.h - 70, width: Z.w, height: 70, fill: '#232735' }, g);
      st.anchor = [CX, CY];
      if (sc === 'nut') {
        mk('rect', { x: CX - 300, y: CY - 110, width: 600, height: 220, rx: 18, fill: '#6d7482', stroke: '#454b57', 'stroke-width': 6 }, g);
        mk('circle', { cx: CX - 230, cy: CY - 60, r: 14, fill: '#454b57' }, g); mk('circle', { cx: CX + 230, cy: CY + 60, r: 14, fill: '#454b57' }, g);
        if (job[1] === 'locking') { mk('circle', { cx: CX, cy: CY, r: 32, fill: '#9aa0ad' }, g); mk('path', { d: roundPath(CX, CY, 78), fill: '#b9a993', stroke: '#6a5a44', 'stroke-width': 5 }, g); }
        else nutAt(g, CX, CY, 70);
        if (job[1] === 'openend') { mk('rect', { x: CX - 300, y: CY - 175, width: 600, height: 70, rx: 10, fill: '#3d4352' }, g); mk('rect', { x: CX - 300, y: CY + 105, width: 600, height: 70, rx: 10, fill: '#3d4352' }, g); }
      } else if (sc === 'lug') {
        mk('circle', { cx: CX, cy: CY, r: 168, fill: '#1d1f24' }, g);
        mk('circle', { cx: CX, cy: CY, r: 112, fill: '#b9bec8', stroke: '#7d8390', 'stroke-width': 8 }, g);
        mk('circle', { cx: CX, cy: CY, r: 34, fill: '#8a909c' }, g);
        for (var i = 4; i >= 0; i--) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; nutAt(g, CX + 70 * Math.cos(a), CY + 70 * Math.sin(a), 19, '#dfe3ea'); }
        st.anchor = [st.nut.x, st.nut.y];
      } else if (sc === 'filter') {
        mk('path', { d: 'M' + (CX - 380) + ',' + Z.y + ' h760 v110 q-40,30 -120,30 h-520 q-80,0 -120,-30 z', fill: '#5b6170' }, g);
        mk('rect', { x: CX - 90, y: Z.y + 135, width: 180, height: 26, fill: '#3b404c' }, g);
        mk('rect', { x: CX - 95, y: Z.y + 158, width: 190, height: 160, rx: 16, fill: '#1f5fbf', stroke: '#123a78', 'stroke-width': 6 }, g);
        for (var f = 0; f < 6; f++) mk('line', { x1: CX - 95, y1: Z.y + 180 + f * 22, x2: CX + 95, y2: Z.y + 180 + f * 22, stroke: '#2b70d6', 'stroke-width': 4 }, g);
        mk('text', { x: CX, y: Z.y + 250, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: '#fff' }, g).textContent = 'OIL FILTER';
        st.anchor = [CX, Z.y + 240];
      } else if (sc === 'valve' || sc === 'tread') {
        mk('circle', { cx: CX, cy: CY + 330, r: 420, fill: '#1d1f24' }, g);
        if (sc === 'valve') {
          mk('circle', { cx: CX, cy: CY + 330, r: 300, fill: '#b9bec8' }, g);
          mk('rect', { x: CX - 14, y: CY - 50, width: 28, height: 70, rx: 8, fill: '#111' }, g);
          mk('rect', { x: CX - 10, y: CY - 74, width: 20, height: 28, rx: 4, fill: '#8a909c' }, g);
          st.anchor = [CX, CY - 60];
        } else {
          for (var t = -5; t <= 5; t++) mk('rect', { x: CX + t * 70 - 26, y: Z.y + 10, width: 52, height: 200, rx: 8, fill: '#2d3038', transform: 'rotate(' + (t * 4) + ' ' + CX + ' ' + (CY + 330) + ')' }, g);
          mk('rect', { x: CX - 400, y: Z.y + 108, width: 800, height: 22, fill: '#111' }, g);
          st.anchor = [CX, Z.y + 110];
        }
      } else if (sc === 'zip' || sc === 'hose') {
        mk('rect', { x: Z.x + 40, y: CY - 55, width: Z.w - 80, height: 110, rx: 55, fill: '#1e1f24' }, g);
        mk('rect', { x: Z.x + 40, y: CY - 50, width: Z.w - 80, height: 24, rx: 12, fill: '#33353d' }, g);
        if (sc === 'zip') { mk('rect', { x: CX - 14, y: CY - 70, width: 28, height: 140, rx: 6, fill: '#f2f2ee', stroke: '#b8b8b0', 'stroke-width': 3 }, g); mk('rect', { x: CX - 22, y: CY - 98, width: 44, height: 36, rx: 6, fill: '#f2f2ee', stroke: '#b8b8b0', 'stroke-width': 3 }, g); mk('path', { d: 'M' + (CX + 10) + ',' + (CY - 90) + ' q90,-40 150,-10', stroke: '#f2f2ee', 'stroke-width': 18, fill: 'none', 'stroke-linecap': 'round' }, g); st.anchor = [CX, CY - 70]; }
        else { mk('rect', { x: CX - 22, y: CY - 68, width: 44, height: 136, rx: 10, fill: 'none', stroke: '#c9ced8', 'stroke-width': 10 }, g); mk('rect', { x: CX - 34, y: CY - 104, width: 22, height: 44, rx: 6, fill: '#c9ced8' }, g); mk('rect', { x: CX + 12, y: CY - 104, width: 22, height: 44, rx: 6, fill: '#c9ced8' }, g); st.anchor = [CX, CY - 85]; }
      } else if (sc === 'car') {
        var c = st.car = mk('g', {}, g);
        mk('path', { d: 'M' + (CX - 380) + ',' + (CY + 70) + ' v-60 q10,-40 70,-48 l90,-12 q60,-80 150,-90 h170 q90,0 150,80 l120,20 q40,8 40,50 v60 z', fill: '#c8343c', stroke: '#7d1a20', 'stroke-width': 6 }, c);
        mk('path', { d: 'M' + (CX - 130) + ',' + (CY - 70) + ' q50,-62 120,-66 h80 v66 z M' + (CX + 90) + ',' + (CY - 136) + ' h50 q70,6 110,66 h-160 z', fill: '#9fd0ee' }, c);
        [CX - 230, CX + 230].forEach(function (x) { mk('circle', { cx: x, cy: CY + 74, r: 62, fill: '#1d1f24' }, c); mk('circle', { cx: x, cy: CY + 74, r: 30, fill: '#b9bec8' }, c); });
        mk('path', { d: 'M' + (CX - 120) + ',' + (CY + 70) + ' l18,-22 l18,22 z', fill: '#ffe14d', stroke: '#7a5a00', 'stroke-width': 3 }, c);
        mk('rect', { x: Z.x, y: CY + 136, width: Z.w, height: Z.y + Z.h - CY - 136, fill: '#4a4e5a' }, g);
        st.anchor = [CX - 102, CY + 112];
      } else if (sc === 'deep') {
        mk('rect', { x: CX - 340, y: Z.y + 20, width: 680, height: Z.h - 40, rx: 20, fill: '#6d7482', stroke: '#454b57', 'stroke-width': 6 }, g);
        mk('rect', { x: CX - 60, y: Z.y + 20, width: 120, height: Z.h - 80, fill: '#20232c' }, g);
        mk('rect', { x: CX - 300, y: Z.y + 60, width: 180, height: 90, rx: 12, fill: '#5a6170' }, g); mk('rect', { x: CX + 120, y: Z.y + 60, width: 180, height: 90, rx: 12, fill: '#5a6170' }, g);
        mk('polygon', { points: (CX - 34) + ',' + (Z.y + Z.h - 60) + ' ' + (CX - 34) + ',' + (Z.y + Z.h - 100) + ' ' + (CX + 34) + ',' + (Z.y + Z.h - 100) + ' ' + (CX + 34) + ',' + (Z.y + Z.h - 60), fill: '#c5cad3' }, g);
        mk('text', { x: CX + 90, y: Z.y + Z.h - 70, 'font-size': 26, 'font-weight': 700, fill: '#ffe14d' }, g).textContent = '← bolt way down here';
        st.anchor = [CX, CY];
      } else if (sc === 'angle') {
        mk('rect', { x: CX - 300, y: CY + 20, width: 600, height: 120, rx: 14, fill: '#6d7482' }, g);
        nutAt(g, CX + 120, CY + 30, 38);
        mk('rect', { x: CX - 340, y: CY - 150, width: 520, height: 70, rx: 30, fill: '#8a6a3a', transform: 'rotate(18 ' + CX + ' ' + CY + ')' }, g);
        mk('text', { x: CX - 300, y: CY - 120, 'font-size': 26, 'font-weight': 700, fill: '#ffe14d' }, g).textContent = 'pipe in the way';
        st.anchor = [CX + 120, CY + 30];
      } else if (sc === 'brakeline') {
        mk('rect', { x: CX + 40, y: CY - 90, width: 300, height: 180, rx: 16, fill: '#6d7482' }, g);
        mk('path', { d: 'M' + (Z.x + 40) + ',' + (CY - 120) + ' q200,0 260,80 t140,40', stroke: '#c58a3a', 'stroke-width': 18, fill: 'none' }, g);
        nutAt(g, CX - 40, CY, 52, '#d6b064');
        mk('rect', { x: CX - 120, y: CY - 9, width: 160, height: 18, fill: '#c58a3a' }, g);
        st.nut.el.parentNode.appendChild(st.nut.el);
      } else if (sc === 'part' || sc === 'punch') {
        mk('rect', { x: CX - 320, y: CY - 40, width: 640, height: 150, rx: 16, fill: '#5a6170' }, g);
        mk('rect', { x: CX - 140, y: CY - 130, width: 280, height: 120, rx: 14, fill: sc === 'part' ? '#8a5a34' : '#6d7482', stroke: '#3d2a18', 'stroke-width': 5 }, g);
        if (sc === 'part') mk('text', { x: CX, y: CY - 60, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: '#ffe1b0' }, g).textContent = 'STUCK (rust)';
        else { mk('rect', { x: CX - 12, y: CY - 270, width: 24, height: 160, fill: '#9aa0ad', stroke: '#565c68', 'stroke-width': 3 }, g); mk('rect', { x: CX - 18, y: CY - 280, width: 36, height: 22, rx: 4, fill: '#9aa0ad' }, g); }
        st.anchor = [CX, CY - (sc === 'punch' ? 260 : 70)];
      } else if (sc.indexOf('screw') === 0) {
        mk('rect', { x: CX - 340, y: CY - 140, width: 680, height: 280, rx: 30, fill: sc === 'screw-torx' ? '#7a1010' : '#c9b79c', stroke: '#2a2a2a', 'stroke-width': 4 }, g);
        mk('circle', { cx: CX, cy: CY, r: 60, fill: '#c5cad3', stroke: '#565c68', 'stroke-width': 5 }, g);
        if (sc === 'screw-slot') mk('rect', { x: CX - 46, y: CY - 7, width: 92, height: 14, fill: '#3b404c' }, g);
        else if (sc === 'screw-ph') mk('path', { d: 'M' + (CX - 30) + ',' + (CY - 6) + ' h24 v-24 h12 v24 h24 v12 h-24 v24 h-12 v-24 h-24 z', fill: '#3b404c' }, g);
        else { var p = []; for (var s = 0; s < 12; s++) { var aa = s * Math.PI / 6, rr = s % 2 ? 17 : 30; p.push((CX + rr * Math.cos(aa)) + ',' + (CY + rr * Math.sin(aa))); } mk('polygon', { points: p.join(' '), fill: '#3b404c' }, g); }
        st.anchor = [CX, CY];
      } else if (sc === 'battery') {
        mk('rect', { x: CX - 220, y: CY - 90, width: 440, height: 230, rx: 14, fill: '#2b2e36', stroke: '#111', 'stroke-width': 5 }, g);
        mk('rect', { x: CX - 160, y: CY - 122, width: 50, height: 36, rx: 6, fill: '#c03030' }, g); mk('rect', { x: CX + 110, y: CY - 122, width: 50, height: 36, rx: 6, fill: '#444' }, g);
        mk('text', { x: CX - 135, y: CY - 50, 'text-anchor': 'middle', 'font-size': 44, 'font-weight': 900, fill: '#ff6b6b' }, g).textContent = '+';
        mk('text', { x: CX + 135, y: CY - 50, 'text-anchor': 'middle', 'font-size': 44, 'font-weight': 900, fill: '#ccc' }, g).textContent = '−';
        mk('text', { x: CX, y: CY + 40, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#ffe14d' }, g).textContent = '12 V';
      } else if (sc === 'pin') {
        mk('rect', { x: Z.x + 60, y: CY - 30, width: Z.w - 120, height: 60, fill: '#9aa0ad' }, g);
        mk('rect', { x: CX - 70, y: CY - 70, width: 140, height: 140, rx: 10, fill: '#c5cad3', stroke: '#565c68', 'stroke-width': 5 }, g);
        mk('path', { d: 'M' + (CX - 6) + ',' + (CY - 110) + ' v220 M' + (CX + 6) + ',' + (CY - 110) + ' v200 q0,30 30,40', stroke: '#d6b064', 'stroke-width': 8, fill: 'none' }, g);
        mk('rect', { x: CX - 420, y: CY - 160, width: 200, height: 320, rx: 16, fill: '#4b5160' }, g); mk('rect', { x: CX + 220, y: CY - 160, width: 200, height: 320, rx: 16, fill: '#4b5160' }, g);
        st.anchor = [CX, CY - 100];
      }
      mk('text', { x: Z.x + 24, y: Z.y + 44, style: 'font:700 24px system-ui,sans-serif;fill:#c9cfe6' }, g).textContent = 'JOB ' + (st.i + 1) + ' OF 10';
    }

    /* ---------- pegboard ---------- */
    function slotXY(i) { var c = i % 4, r = Math.floor(i / 4); return [215 + c * 390, 540 + r * 282]; }
    function drawBoard() {
      var g = st.board; g.innerHTML = '';
      mk('rect', { x: 20, y: 420, width: 1560, height: 565, rx: 16, fill: '#b98a56', stroke: '#7a5530', 'stroke-width': 8 }, g);
      mk('rect', { x: 20, y: 420, width: 1560, height: 565, rx: 16, fill: 'url(#toolboxholes)' }, g);
      st.tools.forEach(function (k, i) {
        var p = slotXY(i), sz = fit(k, 300, 175);
        var t = { k: k, home: p, w: sz[0], h: sz[1], x: p[0], y: p[1] };
        mk('rect', { x: p[0] - 26, y: p[1] - sz[1] / 2 - 26, width: 10, height: 26, rx: 4, fill: '#5a4026' }, g);
        mk('rect', { x: p[0] + 16, y: p[1] - sz[1] / 2 - 26, width: 10, height: 26, rx: 4, fill: '#5a4026' }, g);
        var lbl = mk('text', { x: p[0], y: p[1] + 120, 'text-anchor': 'middle', class: 'toolbox-name' }, g); lbl.textContent = NAMES[k];
        t.g = mk('g', { class: 'toolbox-tool', tabindex: 0, role: 'button', 'aria-label': NAMES[k] }, st.toolLayer);
        t.glow = mk('rect', { x: -sz[0] / 2 - 18, y: -sz[1] / 2 - 18, width: sz[0] + 36, height: sz[1] + 36, rx: 22, class: 'toolbox-glow' }, t.g);
        t.img = mk('image', { href: 'img/tools/tool-' + k + '.png', x: -sz[0] / 2, y: -sz[1] / 2, width: sz[0], height: sz[1] }, t.g);
        place(t, p[0], p[1]); drag(t);
        t.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (st.phase === 'job') judge(t); } });
        st.T[k] = t;
      });
    }
    function place(t, x, y, rot, sc) { t.x = x; t.y = y; t.g.setAttribute('transform', 'translate(' + x + ',' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + (sc ? ' scale(' + sc + ')' : '')); }
    function tween(t, to, ms, rot, sc, done) {
      var from = [t.x, t.y], t0 = performance.now();
      if (RM) ms = 1;
      (function f(now) { var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); place(t, from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, (rot || 0) * e, sc ? 1 + (sc - 1) * e : 0); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0);
    }
    function goHome(t) { tween(t, t.home, 380); }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function inZone(x, y) { return x > Z.x - 40 && x < Z.x + Z.w + 40 && y > Z.y - 40 && y < Z.y + Z.h + 60; }
    function drag(t) {
      var grab = null, moved = 0;
      t.g.addEventListener('pointerdown', function (ev) {
        if (!st || st.phase !== 'job' || st.busy) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - t.x, p.y - t.y]; moved = 0; t.start = [t.x, t.y];
        st.toolLayer.appendChild(t.g); t.g.setPointerCapture(ev.pointerId); t.g.classList.add('drag'); svg.classList.add('dragging');
      });
      t.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); moved++;
        place(t, p.x - grab[0], p.y - grab[1]); st.zone.classList.toggle('near', inZone(p.x, p.y));
      });
      function up(ev) {
        if (!grab) return; grab = null; t.g.classList.remove('drag'); svg.classList.remove('dragging'); st.zone.classList.remove('near');
        var p = ev && ev.clientX !== undefined ? toSvg(ev) : { x: t.x, y: t.y };
        /* a tap (no real movement) tries this tool on the job, the same as Enter */
        if (t.start && Math.hypot(t.x - t.start[0], t.y - t.start[1]) < 12) { place(t, t.start[0], t.start[1]); return judge(t); }
        if (inZone(p.x, p.y) || inZone(t.x, t.y)) judge(t); else goHome(t);
      }
      t.g.addEventListener('pointerup', up); t.g.addEventListener('pointercancel', function () { if (grab) { grab = null; t.g.classList.remove('drag'); svg.classList.remove('dragging'); goHome(t); } });
    }

    /* ---------- effects ---------- */
    function pop(x, y, txt, good) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'toolbox-pop' + (good ? ' good' : '') }, st.fx); t.textContent = txt;
      if (!RM) t.animate([{ transform: 'scale(.2) rotate(-10deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-5deg)', opacity: 1, offset: 0.35 }, { transform: 'scale(1) rotate(-5deg)', opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500, easing: 'ease-out', fill: 'forwards' });
      setTimeout(function () { t.remove(); }, 1500);
    }
    function shavings(x, y) {
      for (var i = 0; i < 14; i++) {
        var a = rnd(0, Math.PI * 2), d = rnd(40, 130), s = mk('rect', { x: x, y: y, width: rnd(4, 10), height: 3, fill: i % 2 ? '#d9dde4' : '#9aa0ad' }, st.fx);
        if (!RM) s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 80) + 'px) rotate(' + rnd(-200, 200) + 'deg)', opacity: 0 }], { duration: rnd(500, 900), fill: 'forwards' });
        (function (s) { setTimeout(function () { s.remove(); }, 950); })(s);
      }
    }
    function failKind(k, job) {
      var sc = job[2], right = job[1];
      if (k === 'floorjack' && right === 'jackstand') return 'drop';
      if (k === 'creeper' && sc === 'car' && right !== 'creeper') return 'drop';
      if (k === 'impact' && right === 'torque') return 'overtight';
      if (DRIVER[k] && (right === 'prybar' || sc === 'part' || sc === 'punch')) return 'snap';
      if (HAMMER[k] && right !== 'ballpeen' && right !== 'deadblow') return 'bounce';
      if (k === 'ballpeen' && right === 'deadblow') return 'bounce';
      if (NUTTY[sc] && st.nut && (PLIERS[k] || ((k === 'adjustable' || k === 'openend' || k === 'combo') && right === 'line'))) return 'round';
      if (DRIVER[k] && sc.indexOf('screw') === 0) return 'slip';
      if (k === 'torque' && (right === 'breaker' || right === 'impact')) return 'torquebad';
      return 'nope';
    }
    function failAnim(t, kind, done) {
      var a = st.anchor, ax = a[0], ay = a[1];
      st.toolLayer.appendChild(t.g);
      tween(t, [ax + 40, ay - 30], 320, 0, 0, function () {
        if (kind === 'round' && st.nut) {
          var n = st.nut, wob = 0;
          sfx.click();
          var iv = setInterval(function () { wob++; place(t, ax + 40 + (wob % 2 ? 14 : -14), ay - 30, wob % 2 ? 8 : -8); if (wob % 2) F.noise(0.05, 0.25, 5000); if (wob > 7) { clearInterval(iv); fin(); } }, RM ? 10 : 110);
          function fin() {
            var r = mk('path', { d: roundPath(n.x, n.y, n.r), fill: '#b9a993', stroke: '#6a5a44', 'stroke-width': 5 }, st.fx);
            n.el.setAttribute('opacity', 0); shavings(n.x, n.y); pop(ax, ay - 90, 'ROUNDED!');
            setTimeout(function () { r.remove(); n.el.setAttribute('opacity', 1); done(); }, 1500);
          }
        } else if (kind === 'bounce') {
          F.tone(1800, 0.25, 0.12, 'triangle'); F.tone(2400, 0.2, 0.06, 'sine');
          if (!RM) t.g.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(0,-160px) rotate(-25deg)', offset: 0.3 }, { transform: 'translate(0,0)', offset: 0.55 }, { transform: 'translate(0,-70px) rotate(10deg)', offset: 0.75 }, { transform: 'translate(0,0)' }], { duration: 900, composite: 'add' });
          pop(ax, ay - 90, 'BOING!'); setTimeout(done, 1300);
        } else if (kind === 'drop' && st.car) {
          F.noise(0.9, 0.35, 300);
          if (!RM) st.car.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(0,10px) rotate(-1deg)', offset: 0.5 }, { transform: 'translate(0,46px) rotate(-3deg)' }], { duration: 900, easing: 'ease-in', fill: 'forwards' });
          setTimeout(function () { sfx.boom(); var wrap = svg.closest('.simwrap'); if (wrap && !RM) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); } pop(ax, ay - 160, 'CRASH!'); }, 850);
          setTimeout(done, 2100);
        } else if (kind === 'overtight' && st.nut) {
          F.noise(0.7, 0.3, 2500);
          var n2 = st.nut, glow = mk('circle', { cx: n2.x, cy: n2.y, r: n2.r * 1.4, fill: '#ff4b12', opacity: 0 }, st.fx);
          if (!RM) glow.animate([{ opacity: 0 }, { opacity: 0.8 }, { opacity: 0.3 }], { duration: 1200, fill: 'forwards' }); else glow.setAttribute('opacity', 0.5);
          pop(ax, ay - 110, 'TOO TIGHT!'); setTimeout(function () { glow.remove(); done(); }, 1600);
        } else if (kind === 'snap') {
          F.tone(900, 0.1, 0.2, 'square'); F.noise(0.15, 0.4, 6000);
          place(t, ax + 40, ay - 30, -24);
          var tip = mk('rect', { x: ax - 10, y: ay - 6, width: 34, height: 10, fill: '#c5cad3', stroke: '#565c68', 'stroke-width': 2 }, st.fx);
          if (!RM) tip.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-260px,-220px) rotate(-720deg)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
          F.sparks(st.fx, ax, ay, 8); pop(ax, ay - 100, 'SNAP!'); setTimeout(function () { tip.remove(); done(); }, 1400);
        } else if (kind === 'slip') {
          F.sparks(st.fx, ax, ay, 10);
          tween(t, [ax + 170, ay + 60], 260, 30);
          for (var i = 0; i < 4; i++) mk('line', { x1: ax - 40 + i * 8, y1: ay - 30 + i * 18, x2: ax + 30 + i * 8, y2: ay - 10 + i * 18, stroke: '#eef1f6', 'stroke-width': 3, opacity: 0.8 }, st.fx);
          pop(ax, ay - 100, 'SLIP!'); setTimeout(done, 1400);
        } else if (kind === 'torquebad') {
          var cl = 0; var iv2 = setInterval(function () { cl++; sfx.click(); place(t, ax + 40, ay - 30, cl % 2 ? -6 : 6); if (cl > 4) { clearInterval(iv2); pop(ax, ay - 100, 'NO!'); setTimeout(done, 1200); } }, RM ? 10 : 130);
        } else {
          var w = 0; var iv3 = setInterval(function () { w++; place(t, ax + 40 + (w % 2 ? 22 : -22), ay - 30, w % 2 ? 6 : -6); if (w > 5) { clearInterval(iv3); F.tone(200, 0.15, 0.15, 'square'); pop(ax, ay - 100, '✗'); setTimeout(done, 1000); } }, RM ? 10 : 90);
        }
      });
    }
    function goodAnim(t, done) {
      var a = st.anchor; st.toolLayer.appendChild(t.g);
      tween(t, [a[0] + t.w * 0.18, a[1] - 10], 360, 0, 0, function () {
        sfx.clip();
        if (!RM) t.g.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0deg)' }], { duration: 600, composite: 'add' });
        pop(a[0], a[1] - 110, '✓', true);
        var ring = mk('circle', { cx: a[0], cy: a[1], r: 30, fill: 'none', stroke: '#5dff9a', 'stroke-width': 8 }, st.fx);
        if (!RM) ring.animate([{ r: 30, opacity: 1 }, { r: 220, opacity: 0 }], { duration: 800, fill: 'forwards' });
        setTimeout(function () { ring.remove(); }, 820);
        setTimeout(done, 500);
      });
    }

    /* ---------- the game ---------- */
    function pickJobs() {
      var used = {}, out = [];
      shuffle(JOBS.slice()).forEach(function (j) { if (out.length < 10 && !used[j[1]]) { used[j[1]] = 1; out.push(j); } });
      return out;
    }
    function pickTools(job) {
      var right = job[1], bad = {}; job[3].forEach(function (k) { bad[k] = 1; }); bad[right] = 1;
      var fam = shuffle((FAM[famOf(right)] || []).filter(function (k) { return !bad[k]; })).slice(0, 3);
      fam.forEach(function (k) { bad[k] = 1; });
      var rest = shuffle(Object.keys(SZ).filter(function (k) { return !bad[k]; })).slice(0, 7 - fam.length);
      return shuffle([right].concat(fam, rest));
    }
    function reset() {
      ui.stopTalk(); stopTimer();
      st = { i: 0, right: 0, streak: 0, best: 0, mistakes: 0, jobs: pickJobs(), missed: [], phase: 'job', T: {} };
      fb.innerHTML = ''; act.innerHTML = '';
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<pattern id="toolboxholes" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="5" fill="#6e4a26" opacity=".55"/></pattern>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#d9d2c8' }, svg);
      /* job card clipboard on the left */
      var cb = mk('g', {}, svg);
      mk('rect', { x: 34, y: 40, width: 570, height: 350, rx: 18, fill: '#8a5a34' }, cb);
      mk('rect', { x: 56, y: 70, width: 526, height: 302, rx: 8, fill: '#fbf8f0' }, cb);
      mk('rect', { x: 250, y: 28, width: 140, height: 50, rx: 10, fill: '#9aa0ad', stroke: '#565c68', 'stroke-width': 4 }, cb);
      st.card = mk('g', {}, cb);
      st.scene = mk('g', {}, svg);
      st.zone = mk('rect', { x: Z.x - 8, y: Z.y - 8, width: Z.w + 16, height: Z.h + 16, rx: 26, class: 'toolbox-zone' }, svg);
      st.board = mk('g', {}, svg);
      st.toolLayer = mk('g', {}, svg);
      st.fx = mk('g', {}, svg);
      showJob();
    }
    function wrapText(s, n) { var w = s.split(' '), lines = [''], i; for (i = 0; i < w.length; i++) { var l = lines[lines.length - 1]; if ((l + ' ' + w[i]).trim().length > n && l) lines.push(w[i]); else lines[lines.length - 1] = (l + ' ' + w[i]).trim(); } return lines; }
    function showJob() {
      var job = st.jobs[st.i];
      st.phase = 'job'; st.busy = false; st.firstTry = true; st.T = {};
      st.tools = pickTools(job);
      st.toolLayer.innerHTML = ''; st.fx.innerHTML = '';
      drawScene(job); drawBoard();
      st.card.innerHTML = '';
      mk('text', { x: 84, y: 120, class: 'toolbox-cardsm' }, st.card).textContent = 'JOB CARD #' + (st.i + 1);
      wrapText(job[0], 24).forEach(function (l, i) { mk('text', { x: 84, y: 180 + i * 46, class: 'toolbox-card' }, st.card).textContent = l; });
      mk('line', { x1: 84, y1: 340, x2: 560, y2: 340, stroke: '#d6cfbf', 'stroke-width': 3 }, st.card);
      setStep(job[0] + ': drag (or tap) the right tool to use it on the job.');
      nextOn(allTools());
      fb.innerHTML = ''; act.innerHTML = '';
      if (timerOn) startTimer(); showStats();
    }
    function startTimer() {
      stopTimer(); st.left = 20;
      timerId = setInterval(function () {
        if (!alive()) return stopTimer();
        if (st.phase !== 'job' || st.busy) return;
        st.left--; showStats();
        if (st.left <= 0) { stopTimer(); timeUp(); }
      }, 1000);
    }
    function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
    function timeUp() {
      var job = st.jobs[st.i], k = job[1];
      st.mistakes++; st.streak = 0; st.firstTry = false; showStats();
      hint(k);
      setStep('Drag (or tap) the glowing ' + NAMES[k] + ' onto the job.'); nextOn([st.T[k] && st.T[k].g]);
      say('<b>⏱ Time’s up!</b> The right tool is the <b>' + NAMES[k] + '</b> (it’s glowing). ' + ui.esc(info(k)[0]) + ' <div class="rightans">Drag the ' + NAMES[k] + ' onto the job.</div>',
        'Time’s up! The right tool is the ' + NAMES[k] + '. ' + info(k)[0] + ' Drag it onto the job.', 'bad');
    }
    function hint(k) { if (st.T[k]) st.T[k].g.classList.add('toolbox-hint'); }
    function judge(t) {
      var job = st.jobs[st.i], right = job[1];
      if (st.busy) return;
      st.busy = true; nextOn([]);
      if (t.k === right) {
        t.g.classList.remove('toolbox-hint');
        return goodAnim(t, function () {
          stopTimer();
          if (st.firstTry) { st.right++; st.streak++; st.best = Math.max(st.best, st.streak); } else st.missed.push(job);
          st.phase = 'after'; showStats();
          var inf = info(right);
          var streakTxt = st.firstTry && st.streak >= 3 ? ' 🔥 ' + st.streak + ' in a row!' : '';
          say('<b>✓ Yes: the ' + NAMES[right] + '.</b>' + streakTxt + ' It’s for: ' + ui.esc(low(inf[0])) + (inf[1] ? ' <div class="rightans">Tip: ' + ui.esc(inf[1]) + '</div>' : ''),
            'Yes: the ' + NAMES[right] + '.' + streakTxt.replace('🔥', '') + ' It is for: ' + low(inf[0]) + ' Tip: ' + inf[1], 'good');
          var last = st.i === 9;
          act.innerHTML = '<button class="btn primary toolbox-next" type="button">' + (last ? 'See my results' : 'Next job →') + '</button>';
          setStep(last ? 'Tap See my results below the picture.' : 'Tap Next job below the picture.');
          nextOn([act.querySelector('.toolbox-next')]);
          act.querySelector('.toolbox-next').onclick = function () { ui.stopTalk(); st.i++; if (st.i >= 10) done(); else showJob(); };
          act.querySelector('.toolbox-next').focus();
        });
      }
      st.mistakes++; st.streak = 0; st.firstTry = false; showStats();
      var kind = failKind(t.k, job);
      setStep('Watch what the ' + NAMES[t.k] + ' does.');
      failAnim(t, kind, function () {
        if (st.car) { st.car.getAnimations && st.car.getAnimations().forEach(function (a) { a.cancel(); }); }
        goHome(t); st.busy = false;
        var w = WHY[t.k + '>' + right] || WHY[t.k + '>' + job[2]] || (NUTTY[job[2]] ? WHY[t.k + '>*'] : '') || '';
        if (!w && kind === 'drop') w = 'The car isn’t held up safely.';
        var wi = info(t.k), ri = info(right);
        var html = '<b>✗ Not the ' + NAMES[t.k] + '.</b> ' + (w ? ui.esc(w) + ' ' : '') + 'The ' + NAMES[t.k] + ' is for: ' + ui.esc(low(wi[0])) +
          ' <div class="rightans">Right tool: the <b>' + NAMES[right] + '</b> (glowing on the board). It’s for: ' + ui.esc(low(ri[0])) + ' Drag it onto the job.</div>';
        say(html, plain('Not the ' + NAMES[t.k] + '. ' + w + ' The ' + NAMES[t.k] + ' is for: ' + low(wi[0]) + ' Right tool: the ' + NAMES[right] + '. It is for: ' + low(ri[0])), 'bad');
        hint(right);
        if (kind === 'drop') drawScene(job);
        setStep('Drag (or tap) the glowing ' + NAMES[right] + ' onto the job.'); nextOn([st.T[right] && st.T[right].g]);
      });
    }
    function done() {
      stopTimer(); st.phase = 'done';
      setStep('Read your results, or tap Do it again.');
      st.toolLayer.innerHTML = ''; st.fx.innerHTML = '';
      var pct = st.right * 10;
      ui.setBest('sim:toolbox', pct); if (st.right === 10) ui.confetti();
      var miss = st.missed.map(function (j) { return '<li>' + ui.esc(j[0]) + ': <b>' + NAMES[j[1]] + '</b></li>'; }).join('');
      say('<b>🧰 ' + st.right + ' of 10 on the first try.</b> Best streak: ' + st.best + '. Mistakes: ' + st.mistakes + '.' +
        (miss ? '<div class="rightans"><b>Practice these:</b><ul class="toolbox-miss">' + miss + '</ul></div>' : '<div class="rightans">Perfect round! You know your tools.</div>'),
        st.right + ' of 10 on the first try. Best streak: ' + st.best + '. Mistakes: ' + st.mistakes + '.' + (st.missed.length ? ' Practice these: ' + st.missed.map(function (j) { return j[0] + ': ' + NAMES[j[1]]; }).join('. ') + '.' : ' Perfect round!'), 'good');
      act.innerHTML = '<button class="btn primary toolbox-again" type="button">Do it again</button>';
      act.querySelector('.toolbox-again').onclick = reset;
      nextOn([act.querySelector('.toolbox-again')]);
      showStats();
    }
    reset();
  };
})();
