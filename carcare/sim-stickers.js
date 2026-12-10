/* asl.cool/carcare: Sticker hunt (2026-12-09).
   Walk around a drawn car with a "camera" (front, driver's door open, under the hood, rear) and tap where each
   label lives: VIN plate on the dash (driver's side, read through the windshield), VIN on the door jamb sticker,
   the tire pressure placard (close-up = her photo img/diagrams/door-sticker.jpg), the emissions (VECI) sticker under
   the hood, the VIN stamped in the metal, the oil change reminder on the windshield, and the registration sticker.
   Each find opens a close-up with what it tells you. Wrong taps say where that thing usually lives.
   Course facts (data1.js, vin unit): VIN = 17 characters since 1981, never I, O or Q; found on the dash at the bottom of
   the windshield (driver's side), the driver's door jamb sticker, the title and registration, and stamped on the frame
   and engine. Door sticker: date built, tire size and pressure, GVWR, codes. VECI: under the hood (hood or radiator
   support): engine size, engine family, emissions rules met (LEV, ULEV, SULEV). Left = driver's side.
   LATER, HER PHOTOS: put a picture path in VIEWS[v].bg (1600 x 1000) and fix the [x, y, w, h] boxes in TARGETS and DECOYS. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'stickers', unit: 'vin', icon: '🏷️', title: 'Sticker hunt', sub: 'Walk around the car and find the VIN, the tire sticker, the emissions label and more.' });

(function () {
  /* ======== DATA ======== */
  var VIEWS = {
    front: { name: 'Front', bg: null },
    door: { name: 'Driver’s door open', bg: null },
    hood: { name: 'Under the hood', bg: null },
    rear: { name: 'Rear', bg: null }
  };
  var VIEW_ORDER = ['front', 'door', 'hood', 'rear'];
  var TARGETS = [
    { id: 'vindash', view: 'front', box: [1010, 405, 160, 80], name: 'VIN plate on the dash', short: 'VIN plate (dash)',
      where: 'On the dash at the bottom of the windshield, on the DRIVER’S side. You read it from outside, through the glass.',
      tells: ['The car’s 17-character ID number (every car since 1981).', 'Used for parts, recalls, insurance, the title and history reports.', 'It never uses the letters I, O or Q.'] },
    { id: 'oil', view: 'front', box: [945, 225, 105, 70], name: 'Oil change reminder sticker', short: 'Oil change sticker',
      where: 'In the top corner of the windshield on the driver’s side, where the driver can see it.',
      tells: ['When the next oil change is due: a date or a mileage, whichever comes first.', 'Often the oil type, like 5W-30.', 'A new one goes on after every oil change.'] },
    { id: 'vindoor', view: 'door', box: [890, 315, 120, 130], name: 'VIN on the door jamb sticker', short: 'VIN (door jamb)',
      where: 'On the driver’s door jamb: the pillar (the B-pillar) the door closes against.',
      tells: ['The VIN again, so you can check it matches the dash.', 'The date the car was built.', 'GVWR: the most the car may weigh fully loaded.', 'Codes for paint, axle and transmission.'] },
    { id: 'tire', view: 'door', box: [890, 455, 120, 125], name: 'Tire pressure placard', short: 'Tire pressure placard',
      where: 'On the driver’s door jamb (B-pillar), next to the VIN sticker. Sometimes in the owner’s manual too.',
      tells: ['The correct COLD tire pressure for this car. Fill to this number, not the sidewall’s maximum.', 'The tire size (front, rear and spare).', 'How many people the car seats and its load limit.'] },
    { id: 'veci', view: 'hood', box: [960, 95, 240, 145], name: 'Emissions (VECI) sticker', short: 'Emissions (VECI) sticker',
      where: 'Under the hood: on the underside of the hood or on the radiator support.',
      tells: ['VECI = Vehicle Emission Control Information.', 'Engine size and engine family.', 'Which emissions rules the car meets, like LEV, ULEV or SULEV.', 'Sometimes a vacuum hose diagram.'] },
    { id: 'vinstamp', view: 'hood', box: [600, 585, 300, 70], name: 'VIN stamped in the metal', short: 'VIN stamped in metal',
      where: 'Often stamped into the metal of the frame or engine. Stickers can be swapped, but stamped metal is much harder to fake.',
      tells: ['The VIN (or sometimes just part of it), pressed into metal.', 'Police and inspectors check it matches the stickers and the title.', 'Helps identify stolen cars and parts.'] },
    { id: 'reg', view: 'rear', box: [835, 585, 100, 70], name: 'Registration sticker', short: 'Registration sticker',
      where: 'On the rear license plate in many states, like Illinois. The registration card goes in the glove box.',
      tells: ['Shows the car’s registration is paid up for this year (month and year).', 'The registration card and the title both list the VIN.', 'Keep the registration card in the car; keep the title at home.'] }
  ];
  var DECOYS = [
    { view: 'front', box: [430, 405, 180, 80], msg: 'That’s the PASSENGER side of the dash. From the front of the car, the driver’s side is on YOUR right (see the steering wheel).' },
    { view: 'front', box: [760, 228, 80, 50], msg: 'That’s the rearview mirror.' },
    { view: 'front', box: [600, 595, 400, 100], msg: 'That’s the grille. It lets air in to the radiator.' },
    { view: 'front', box: [715, 705, 170, 65], msg: 'That’s the front license plate. The VIN is on the car itself, not the plate.' },
    { view: 'front', box: [370, 565, 200, 70], msg: 'That’s a headlight.' },
    { view: 'front', box: [1030, 565, 200, 70], msg: 'That’s a headlight.' },
    { view: 'front', box: [440, 470, 720, 90], msg: 'That’s the hood. The emissions sticker is UNDER it: switch to the under-the-hood view.' },
    { view: 'door', box: [360, 245, 205, 505], msg: 'That’s the inside of the door. The stickers are on the door JAMB: the pillar the door closes against.' },
    { view: 'door', box: [195, 690, 260, 200], msg: 'That’s the tire. Its sidewall shows the tire’s MAXIMUM pressure, not what to fill to. The right pressure is on the door jamb sticker.' },
    { view: 'door', box: [590, 300, 260, 340], msg: 'That’s the driver’s seat.' },
    { view: 'door', box: [1020, 250, 230, 480], msg: 'That’s the rear door. Look at the pillar between the two doors.' },
    { view: 'door', box: [1310, 465, 90, 70], msg: 'That’s the fuel door.' },
    { view: 'hood', box: [300, 400, 220, 170], msg: 'That’s the battery. Its label warns about acid and explosive hydrogen gas.' },
    { view: 'hood', box: [760, 680, 90, 70], msg: 'That’s the radiator cap. Never open it when the engine is hot!' },
    { view: 'hood', box: [990, 720, 130, 60], msg: 'That’s a CAUTION FAN warning label: keep hands away from the fan. Not the emissions label.' },
    { view: 'hood', box: [700, 420, 110, 80], msg: 'That’s the oil fill cap.' },
    { view: 'hood', box: [1090, 320, 110, 90], msg: 'That’s the brake fluid reservoir, on the master cylinder near the firewall.' },
    { view: 'hood', box: [370, 620, 120, 100], msg: 'That’s the windshield washer reservoir (blue cap).' },
    { view: 'rear', box: [680, 580, 240, 120], msg: 'That’s the license plate. Look closely at its corner.' },
    { view: 'rear', box: [500, 230, 600, 190], msg: 'That’s the rear window.' },
    { view: 'rear', box: [360, 480, 190, 90], msg: 'That’s a taillight.' },
    { view: 'rear', box: [1050, 480, 190, 90], msg: 'That’s a taillight.' },
    { view: 'rear', box: [1120, 770, 120, 60], msg: 'That’s the exhaust pipe.' }
  ];
  var CAR = '#1f3d7a', CAR2 = '#2c5299', CAR3 = '#173062', GLASS = '#a9cde3';
  var VIN = makeVin('1TS4A2C5_R3048715');

  function makeVin(v) {
    var tr = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
    var w = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2], sum = 0;
    for (var i = 0; i < 17; i++) { var c = v.charAt(i); sum += (i === 8 ? 0 : (/\d/.test(c) ? +c : tr[c])) * w[i]; }
    var d = sum % 11;
    return v.slice(0, 8) + (d === 10 ? 'X' : String(d)) + v.slice(9);
  }

  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function css() {
    if (document.getElementById('stickers-css')) return;
    var s = document.createElement('style'); s.id = 'stickers-css';
    s.textContent =
      '.stk-cams{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px}.stk-cams .btn{padding:6px 12px;font-size:15px}.stk-cams .btn.on{background:var(--blue);color:#0b1020;border-color:var(--blue)}' +
      '.stk-svg{cursor:crosshair}' +
      '.stk-list{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.stk-item{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:999px;padding:6px 12px;font-size:15px;cursor:pointer}' +
      '.stk-item.cur{border-color:#ffcf33;box-shadow:0 0 0 2px rgba(255,207,51,.3)}.stk-item.got{border-color:var(--good);background:var(--goodbg);color:var(--goodink);cursor:default}' +
      '.stk-tag{font:800 22px system-ui,sans-serif;fill:#fff;stroke:#0b3b22;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.stk-mono{font:800 30px ui-monospace,Menlo,Consolas,monospace;letter-spacing:2px}' +
      '.stk-t{font:700 22px system-ui,sans-serif;fill:#1c2030}.stk-s{font:600 16px system-ui,sans-serif;fill:#1c2030}.stk-h{font:800 34px system-ui,sans-serif;fill:#1c2030}' +
      '.stk-pulse{animation:stkpulse 1.1s ease-in-out infinite}@keyframes stkpulse{50%{opacity:.3}}' +
      '.stk-tbl{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.stk-tbl td{border-top:1px solid var(--line);padding:6px;vertical-align:top}' +
      '@media (prefers-reduced-motion:reduce){.stk-pulse{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.stickers = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    var st;
    box.innerHTML = '<div class="simbar"><div class="simstep" id="stkstep"></div><div class="simstats" id="stkstats"></div></div>' +
      '<div class="stk-cams" id="stkcams"></div>' +
      '<div class="simwrap"><svg class="sim stk-svg" id="stksvg" viewBox="0 0 1600 1000" aria-label="A car. Tap where the sticker or label is."></svg></div>' +
      '<div class="stk-list" id="stklist"></div>' +
      '<div id="stkfb" class="simfb"></div><div class="actions" id="stkact"></div>';
    var svg = document.getElementById('stksvg'), stepEl = document.getElementById('stkstep'), fb = document.getElementById('stkfb'), act = document.getElementById('stkact'), stats = document.getElementById('stkstats'), cams = document.getElementById('stkcams'), listEl = document.getElementById('stklist');

    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function txt(parent, x, y, s, cls, attrs) { var a = { x: x, y: y, class: cls || 'stk-t' }; for (var k in attrs || {}) a[k] = attrs[k]; var t = mk('text', a, parent); t.textContent = s; return t; }
    function tgt(id) { return TARGETS.filter(function (t) { return t.id === id; })[0]; }
    function nFound() { return Object.keys(st.found).length; }
    function showStats() { stats.innerHTML = '<span>Found: ' + nFound() + ' / ' + TARGETS.length + '</span><span>Wrong taps: ' + st.wrong + '</span>'; }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function stepMsg() {
      var t = tgt(st.look), m, g = [], back = document.getElementById('stkback'), again = document.getElementById('stkagain');
      if (st.close && back) { m = /results/.test(back.textContent) ? 'Read below, then tap the picture for your results.' : 'Read below, then tap the picture to go back.'; g = [back, st.closeG]; }
      else if (st.done) { m = 'Read your results, or tap Do it again.'; g = [again]; }
      else { m = 'Find the ' + t.name + ': tap it on the car, or switch views above.'; g = [].slice.call(cams.querySelectorAll('.stk-cam')); }
      stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m);
      nextOn(g);
    }

    /* ======== the views ======== */
    function ground(g) {
      mk('rect', { width: 1600, height: 1000, fill: '#d3d8e0' }, g);
      mk('rect', { y: 820, width: 1600, height: 180, fill: '#8d9199' }, g);
      mk('rect', { y: 816, width: 1600, height: 6, fill: '#757a83' }, g);
    }
    function wheel(g, cx, cy, r) { mk('circle', { cx: cx, cy: cy, r: r, fill: '#1d1e23' }, g); mk('circle', { cx: cx, cy: cy, r: r * 0.58, fill: '#a9b0ba' }, g); mk('circle', { cx: cx, cy: cy, r: r * 0.2, fill: '#6c737d' }, g); for (var i = 0; i < 5; i++) { var a = i * Math.PI * 2 / 5; mk('circle', { cx: cx + Math.cos(a) * r * 0.36, cy: cy + Math.sin(a) * r * 0.36, r: r * 0.06, fill: '#4d545e' }, g); } }
    var DRAW = {};
    DRAW.front = function (g) {
      ground(g);
      mk('ellipse', { cx: 800, cy: 850, rx: 520, ry: 30, fill: '#000', opacity: 0.2 }, g);
      mk('rect', { x: 360, y: 700, width: 110, height: 150, rx: 22, fill: '#1d1e23' }, g); mk('rect', { x: 1130, y: 700, width: 110, height: 150, rx: 22, fill: '#1d1e23' }, g);
      mk('path', { d: 'M 340,520 Q 340,480 380,470 L 1220,470 Q 1260,480 1260,520 L 1272,770 Q 1272,810 1232,810 L 368,810 Q 328,810 328,770 Z', fill: CAR }, g);
      mk('path', { d: 'M 560,206 L 1040,206 Q 1062,208 1072,228 L 1204,470 L 396,470 L 528,228 Q 538,208 560,206 Z', fill: CAR }, g);
      mk('path', { d: 'M 572,230 L 1028,230 L 1158,462 L 442,462 Z', fill: GLASS }, g);
      /* inside, seen through the glass: seats, steering wheel on the driver's side (your right), dash */
      mk('rect', { x: 600, y: 320, width: 80, height: 70, rx: 18, fill: '#3b4150', opacity: 0.55 }, g);
      mk('rect', { x: 930, y: 320, width: 80, height: 70, rx: 18, fill: '#3b4150', opacity: 0.55 }, g);
      mk('ellipse', { cx: 970, cy: 418, rx: 74, ry: 24, fill: 'none', stroke: '#1b1d22', 'stroke-width': 11 }, g);
      mk('path', { d: 'M 970,418 v 22', stroke: '#1b1d22', 'stroke-width': 11 }, g);
      mk('path', { d: 'M 456,438 L 1144,438 L 1158,462 L 442,462 Z', fill: '#23262d' }, g);
      mk('path', { d: 'M 600,250 L 700,250 L 560,430 L 520,430 Z', fill: '#fff', opacity: 0.18 }, g);
      /* VIN plate (driver's side) */
      mk('rect', { x: 1060, y: 444, width: 64, height: 12, rx: 2, fill: '#c9ced6', stroke: '#8d939c', 'stroke-width': 1.5 }, g);
      for (var i = 0; i < 9; i++) mk('rect', { x: 1064 + i * 6.6, y: 448, width: 4, height: 4, fill: '#3a3f48' }, g);
      /* oil change sticker (top corner, driver's side) */
      mk('rect', { x: 974, y: 238, width: 46, height: 34, rx: 4, fill: '#fff', stroke: '#c9ced6', 'stroke-width': 2 }, g);
      mk('rect', { x: 974, y: 238, width: 46, height: 9, rx: 3, fill: '#d32f2f' }, g);
      mk('path', { d: 'M 980,254 h 34 M 980,261 h 26 M 980,267 h 30', stroke: '#555', 'stroke-width': 2 }, g);
      /* mirror and wipers */
      mk('path', { d: 'M 800,230 v 12', stroke: '#222', 'stroke-width': 6 }, g);
      mk('rect', { x: 766, y: 240, width: 68, height: 24, rx: 8, fill: '#2b2f38' }, g);
      mk('path', { d: 'M 500,460 L 740,442 M 800,460 L 1020,446', stroke: '#15161a', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      /* hood */
      mk('path', { d: 'M 398,472 L 1202,472 L 1262,560 L 338,560 Z', fill: CAR2 }, g);
      mk('path', { d: 'M 800,478 V 556', stroke: CAR, 'stroke-width': 4 }, g);
      /* lights, grille, bumper, plate */
      mk('path', { d: 'M 372,580 L 560,580 Q 570,630 540,632 L 380,632 Q 360,620 372,580 Z', fill: '#e9f1f7', stroke: '#8b97a6', 'stroke-width': 3 }, g);
      mk('path', { d: 'M 1228,580 L 1040,580 Q 1030,630 1060,632 L 1220,632 Q 1240,620 1228,580 Z', fill: '#e9f1f7', stroke: '#8b97a6', 'stroke-width': 3 }, g);
      mk('rect', { x: 610, y: 600, width: 380, height: 90, rx: 20, fill: '#1a1d24' }, g);
      for (var b = 0; b < 4; b++) mk('rect', { x: 630, y: 614 + b * 18, width: 340, height: 6, rx: 3, fill: '#3b414c' }, g);
      mk('circle', { cx: 800, cy: 645, r: 18, fill: '#c9ced6' }, g);
      mk('rect', { x: 340, y: 700, width: 920, height: 70, rx: 24, fill: CAR3 }, g);
      mk('rect', { x: 720, y: 712, width: 160, height: 52, rx: 6, fill: '#f4f4f4', stroke: '#555', 'stroke-width': 3 }, g);
      txt(g, 800, 748, 'CAR 4U', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:28px;fill:#1f3d7a' });
      mk('ellipse', { cx: 326, cy: 470, rx: 44, ry: 26, fill: CAR }, g); mk('ellipse', { cx: 1274, cy: 470, rx: 44, ry: 26, fill: CAR }, g);
    };
    DRAW.door = function (g) {
      ground(g);
      mk('ellipse', { cx: 810, cy: 860, rx: 700, ry: 26, fill: '#000', opacity: 0.2 }, g);
      mk('path', { d: 'M 120,560 Q 120,470 220,455 L 470,440 L 600,240 Q 615,214 650,212 L 1100,212 Q 1140,214 1170,250 L 1300,440 L 1450,455 Q 1500,465 1500,540 L 1500,740 Q 1500,790 1460,790 L 160,790 Q 120,790 120,740 Z', fill: CAR }, g);
      mk('circle', { cx: 310, cy: 790, r: 112, fill: '#14161b' }, g); mk('circle', { cx: 1250, cy: 790, r: 112, fill: '#14161b' }, g);
      wheel(g, 1250, 790, 96);
      /* front wheel: the sidewall says MAX pressure (a decoy) */
      wheel(g, 310, 790, 96);
      txt(g, 310, 712, 'MAX PRESS 51 PSI', 'stk-s', { 'text-anchor': 'middle', style: 'font-size:13px;fill:#cfd3da' });
      /* rear door and window */
      mk('path', { d: 'M 1010,250 L 1150,250 Q 1170,252 1180,270 L 1262,430 L 1010,430 Z', fill: GLASS }, g);
      mk('path', { d: 'M 1004,240 V 760 M 1004,760 H 1280', stroke: CAR3, 'stroke-width': 4, fill: 'none' }, g);
      mk('rect', { x: 1150, y: 480, width: 56, height: 12, rx: 5, fill: '#c9ced6' }, g);
      mk('rect', { x: 1320, y: 476, width: 70, height: 50, rx: 10, fill: CAR, stroke: CAR3, 'stroke-width': 3 }, g);
      /* the open front door's opening */
      mk('path', { d: 'M 606,246 L 888,246 L 888,744 L 526,744 L 526,470 Z', fill: '#2b2f38' }, g);
      /* seat and steering wheel inside */
      mk('path', { d: 'M 770,320 Q 800,318 806,340 L 830,600 L 780,610 L 748,350 Q 746,322 770,320 Z', fill: '#4a505c' }, g);
      mk('rect', { x: 610, y: 570, width: 220, height: 50, rx: 16, fill: '#545b68' }, g);
      mk('rect', { x: 760, y: 280, width: 50, height: 40, rx: 12, fill: '#4a505c' }, g);
      mk('ellipse', { cx: 620, cy: 430, rx: 18, ry: 72, fill: 'none', stroke: '#15161a', 'stroke-width': 12, transform: 'rotate(-14 620 430)' }, g);
      mk('path', { d: 'M 526,470 L 640,470 L 640,500 L 526,520 Z', fill: '#1d2026' }, g);
      /* door sill */
      mk('rect', { x: 526, y: 740, width: 362, height: 26, fill: '#8d939c' }, g);
      /* B-pillar (door jamb) with the two stickers */
      mk('rect', { x: 884, y: 236, width: 128, height: 530, fill: CAR2 }, g);
      mk('rect', { x: 884, y: 236, width: 14, height: 530, fill: CAR3 }, g);
      mk('rect', { x: 960, y: 620, width: 30, height: 40, rx: 6, fill: '#b8bec8' }, g);
      mk('circle', { cx: 975, cy: 640, r: 7, fill: '#6c737d' }, g);
      /* certification label (VIN, date, GVWR) */
      mk('rect', { x: 906, y: 330, width: 92, height: 100, rx: 4, fill: '#f6f6f2', stroke: '#9aa0a8', 'stroke-width': 2 }, g);
      for (var i = 0; i < 7; i++) mk('rect', { x: 914, y: 342 + i * 9, width: i % 3 ? 60 : 76, height: 3.5, fill: '#666' }, g);
      for (var k = 0; k < 18; k++) mk('rect', { x: 914 + k * 4.2, y: 408, width: k % 3 ? 2 : 3, height: 16, fill: '#222' }, g);
      /* tire placard (yellow header) */
      mk('rect', { x: 906, y: 468, width: 92, height: 100, rx: 4, fill: '#fff', stroke: '#9aa0a8', 'stroke-width': 2 }, g);
      mk('rect', { x: 912, y: 474, width: 80, height: 16, rx: 3, fill: '#f2d21b' }, g);
      mk('rect', { x: 912, y: 498, width: 80, height: 62, fill: 'none', stroke: '#c62828', 'stroke-width': 2 }, g);
      for (var r = 0; r < 3; r++) mk('rect', { x: 916, y: 506 + r * 18, width: 50, height: 4, fill: '#555' }, g);
      mk('rect', { x: 972, y: 502, width: 18, height: 54, fill: '#f2d21b' }, g);
      /* the open door, swung toward you */
      mk('path', { d: 'M 560,248 L 378,280 L 372,722 L 560,746 Z', fill: '#3a3f4a', stroke: '#22252c', 'stroke-width': 4 }, g);
      mk('path', { d: 'M 556,256 L 384,286 L 386,440 L 556,452 Z', fill: GLASS, opacity: 0.85 }, g);
      mk('path', { d: 'M 392,520 L 548,530 L 548,556 L 392,548 Z', fill: '#2b2f38' }, g);
      mk('circle', { cx: 450, cy: 650, r: 34, fill: '#2b2f38', stroke: '#555b66', 'stroke-width': 4 }, g);
      mk('rect', { x: 500, y: 480, width: 38, height: 14, rx: 6, fill: '#9aa3ad' }, g);
      mk('rect', { x: 560, y: 300, width: 10, height: 40, fill: '#6c737d' }, g); mk('rect', { x: 556, y: 640, width: 10, height: 40, fill: '#6c737d' }, g);
      txt(g, 950, 196, 'B-PILLAR', 'stk-s', { 'text-anchor': 'middle', style: 'font-size:18px;font-weight:800;fill:#3a4254' });
    };
    DRAW.hood = function (g) {
      ground(g);
      /* fenders and bay */
      mk('path', { d: 'M 210,300 L 1390,300 L 1440,840 L 160,840 Z', fill: CAR }, g);
      mk('path', { d: 'M 280,320 L 1320,320 L 1350,800 L 250,800 Z', fill: '#2d3038' }, g);
      /* the hood, open: its underside */
      mk('path', { d: 'M 250,40 L 1350,40 L 1290,300 L 310,300 Z', fill: '#4a4f5a' }, g);
      mk('path', { d: 'M 290,60 L 1310,60 L 1262,282 L 338,282 Z', fill: '#5d636f' }, g);
      for (var i = 0; i < 6; i++) mk('path', { d: 'M ' + (380 + i * 160) + ',70 L ' + (400 + i * 150) + ',272', stroke: '#4a4f5a', 'stroke-width': 6 }, g);
      mk('path', { d: 'M 460,300 L 430,140', stroke: '#9aa3ad', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      /* VECI label on the hood's underside */
      mk('rect', { x: 980, y: 112, width: 200, height: 112, rx: 6, fill: '#f6f6f2', stroke: '#9aa0a8', 'stroke-width': 2 }, g);
      mk('rect', { x: 988, y: 120, width: 184, height: 14, fill: '#1c2030' }, g);
      for (var r = 0; r < 4; r++) mk('rect', { x: 990, y: 144 + r * 12, width: r % 2 ? 110 : 150, height: 4, fill: '#666' }, g);
      mk('path', { d: 'M 1100,190 h 30 v 20 h 30 M 1130,190 v -10 h 30', fill: 'none', stroke: '#444', 'stroke-width': 2 }, g);
      mk('rect', { x: 990, y: 196, width: 40, height: 18, fill: 'none', stroke: '#444', 'stroke-width': 2 }, g);
      /* firewall */
      mk('rect', { x: 280, y: 320, width: 1040, height: 40, fill: '#23262d' }, g);
      /* engine */
      mk('rect', { x: 560, y: 400, width: 480, height: 270, rx: 24, fill: '#5c6270' }, g);
      mk('rect', { x: 590, y: 420, width: 420, height: 90, rx: 20, fill: '#2b2f38' }, g);
      for (var c = 0; c < 4; c++) mk('circle', { cx: 650 + c * 100, cy: 465, r: 14, fill: '#444a55' }, g);
      mk('circle', { cx: 755, cy: 460, r: 30, fill: '#f2c230', stroke: '#8a6d10', 'stroke-width': 4 }, g);
      txt(g, 755, 467, 'OIL', 'stk-s', { 'text-anchor': 'middle', style: 'font-size:16px;font-weight:800' });
      mk('path', { d: 'M 880,520 v 60', stroke: '#e2b100', 'stroke-width': 6 }, g); mk('circle', { cx: 880, cy: 512, r: 12, fill: 'none', stroke: '#e2b100', 'stroke-width': 7 }, g);
      /* the VIN stamped into the metal */
      mk('rect', { x: 610, y: 600, width: 280, height: 44, rx: 6, fill: '#7b818d' }, g);
      txt(g, 750, 630, VIN.slice(0, 17), 'stk-mono', { 'text-anchor': 'middle', style: 'font-size:19px;letter-spacing:1px;fill:#4a4f59;paint-order:stroke;stroke:#9aa1ac;stroke-width:1px' });
      /* battery */
      mk('rect', { x: 310, y: 410, width: 200, height: 150, rx: 10, fill: '#2b2d33' }, g);
      mk('rect', { x: 336, y: 394, width: 34, height: 20, fill: '#c62828' }, g); mk('rect', { x: 450, y: 394, width: 34, height: 20, fill: '#555' }, g);
      mk('rect', { x: 340, y: 450, width: 140, height: 60, rx: 6, fill: '#f2c230' }, g);
      txt(g, 410, 486, '⚠ ACID', 'stk-s', { 'text-anchor': 'middle', style: 'font-weight:800' });
      /* washer, brake fluid, coolant */
      mk('rect', { x: 380, y: 630, width: 100, height: 80, rx: 12, fill: '#e8edf2', opacity: 0.85 }, g); mk('circle', { cx: 430, cy: 630, r: 18, fill: '#2f7fe0' }, g);
      mk('rect', { x: 1100, y: 340, width: 90, height: 60, rx: 8, fill: '#efe6c2', opacity: 0.9 }, g); mk('circle', { cx: 1145, cy: 336, r: 16, fill: '#e2b100' }, g);
      mk('rect', { x: 1120, y: 560, width: 100, height: 90, rx: 12, fill: '#f4f4f4', opacity: 0.85 }, g); mk('rect', { x: 1124, y: 600, width: 92, height: 46, rx: 10, fill: '#3ecf8e', opacity: 0.6 }, g); mk('circle', { cx: 1170, cy: 558, r: 15, fill: '#222' }, g);
      /* radiator support (front) with radiator cap and a fan warning label */
      mk('rect', { x: 260, y: 740, width: 1080, height: 40, fill: '#1d2026' }, g);
      mk('circle', { cx: 805, cy: 712, r: 26, fill: '#b8bec8', stroke: '#6c737d', 'stroke-width': 4 }, g);
      mk('rect', { x: 1000, y: 728, width: 110, height: 44, rx: 4, fill: '#f2c230' }, g);
      txt(g, 1055, 748, 'CAUTION', 'stk-s', { 'text-anchor': 'middle', style: 'font-size:14px;font-weight:800' }); txt(g, 1055, 766, 'FAN', 'stk-s', { 'text-anchor': 'middle', style: 'font-size:14px;font-weight:800' });
      txt(g, 800, 30, 'HOOD (open): look at its underside too', 'stk-s', { 'text-anchor': 'middle', style: 'font-size:24px;font-weight:800;fill:#3a4254' });
    };
    DRAW.rear = function (g) {
      ground(g);
      mk('ellipse', { cx: 800, cy: 850, rx: 520, ry: 30, fill: '#000', opacity: 0.2 }, g);
      mk('rect', { x: 360, y: 700, width: 110, height: 150, rx: 22, fill: '#1d1e23' }, g); mk('rect', { x: 1130, y: 700, width: 110, height: 150, rx: 22, fill: '#1d1e23' }, g);
      mk('path', { d: 'M 340,500 Q 340,460 380,450 L 1220,450 Q 1260,460 1260,500 L 1272,770 Q 1272,810 1232,810 L 368,810 Q 328,810 328,770 Z', fill: CAR }, g);
      mk('path', { d: 'M 560,206 L 1040,206 Q 1062,208 1072,228 L 1180,450 L 420,450 L 528,228 Q 538,208 560,206 Z', fill: CAR }, g);
      mk('path', { d: 'M 574,232 L 1026,232 L 1110,420 L 490,420 Z', fill: GLASS }, g);
      mk('path', { d: 'M 620,250 L 690,250 L 590,400 L 550,400 Z', fill: '#fff', opacity: 0.18 }, g);
      mk('rect', { x: 760, y: 236, width: 80, height: 8, rx: 3, fill: '#c62828' }, g);
      mk('path', { d: 'M 400,452 L 1200,452 L 1230,540 L 370,540 Z', fill: CAR2 }, g);
      mk('path', { d: 'M 372,486 L 548,486 L 548,560 L 380,560 Q 360,530 372,486 Z', fill: '#c62828', stroke: '#7a1414', 'stroke-width': 3 }, g);
      mk('path', { d: 'M 1228,486 L 1052,486 L 1052,560 L 1220,560 Q 1240,530 1228,486 Z', fill: '#c62828', stroke: '#7a1414', 'stroke-width': 3 }, g);
      mk('rect', { x: 760, y: 494, width: 80, height: 12, rx: 6, fill: '#c9ced6' }, g);
      mk('rect', { x: 340, y: 700, width: 920, height: 70, rx: 24, fill: CAR3 }, g);
      /* license plate with the registration sticker in its corner */
      mk('rect', { x: 690, y: 590, width: 220, height: 104, rx: 10, fill: '#f4f4f4', stroke: '#555', 'stroke-width': 4 }, g);
      txt(g, 800, 616, 'YOUR STATE', 'stk-s', { 'text-anchor': 'middle', style: 'font-size:15px;font-weight:800;fill:#1f3d7a' });
      txt(g, 800, 670, 'CAR 4U', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:46px;font-weight:900;fill:#1f3d7a' });
      mk('rect', { x: 858, y: 598, width: 44, height: 26, rx: 3, fill: '#ff8a1c', stroke: '#a65000', 'stroke-width': 1.5 }, g);
      txt(g, 880, 617, '27', 'stk-s', { 'text-anchor': 'middle', style: 'font-size:16px;font-weight:900;fill:#222' });
      mk('rect', { x: 1150, y: 780, width: 70, height: 26, rx: 12, fill: '#6c737d', stroke: '#3a3f48', 'stroke-width': 3 }, g);
    };

    /* ======== close-ups ======== */
    var CLOSE = {};
    function card(g, title) {
      mk('rect', { x: 150, y: 80, width: 1300, height: 840, rx: 26, fill: '#eef0f4', stroke: '#1c2030', 'stroke-width': 4 }, g);
      txt(g, 800, 140, title, 'stk-h', { 'text-anchor': 'middle', style: 'font:800 34px system-ui,sans-serif;fill:#1c2030' });
    }
    CLOSE.vindash = function (g) {
      card(g, 'VIN plate: seen through the windshield');
      mk('rect', { x: 220, y: 180, width: 1160, height: 320, fill: GLASS, opacity: 0.6 }, g);
      mk('rect', { x: 220, y: 380, width: 1160, height: 220, fill: '#23262d' }, g);
      mk('rect', { x: 330, y: 420, width: 940, height: 110, rx: 10, fill: '#c9ced6', stroke: '#8d939c', 'stroke-width': 4 }, g);
      VIN.split('').forEach(function (ch, i) { txt(g, 372 + i * 51.5, 495, ch, 'stk-mono', { 'text-anchor': 'middle', style: 'font-size:48px;fill:#1c2030' }); });
      [[0, '1st: country (1 = USA)'], [8, '9th: check digit'], [9, '10th: model year (R = 2024)']].forEach(function (c, k) {
        var x = 372 + c[0] * 51.5;
        mk('rect', { x: x - 24, y: 438, width: 48, height: 74, rx: 6, fill: 'none', stroke: '#e8458b', 'stroke-width': 4 }, g);
        mk('path', { d: 'M ' + x + ',514 V ' + (640 + k * 70), stroke: '#e8458b', 'stroke-width': 3 }, g);
        txt(g, x + 10, 650 + k * 70, c[1], 'stk-t', { style: 'font-size:24px;fill:#9b1f5a;font-weight:800' });
      });
      txt(g, 800, 880, '17 characters. Never the letters I, O or Q.', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:26px' });
    };
    CLOSE.oil = function (g) {
      card(g, 'Oil change reminder (windshield corner)');
      mk('rect', { x: 500, y: 200, width: 600, height: 620, rx: 24, fill: '#fff', stroke: '#c9ced6', 'stroke-width': 4 }, g);
      mk('rect', { x: 500, y: 200, width: 600, height: 110, rx: 24, fill: '#d32f2f' }, g); mk('rect', { x: 500, y: 280, width: 600, height: 30, fill: '#d32f2f' }, g);
      txt(g, 800, 272, 'NEXT OIL CHANGE', 'stk-h', { 'text-anchor': 'middle', style: 'fill:#fff;font-size:44px' });
      [['DATE', '06 / 15 / 2027'], ['OR MILES', '48,250'], ['OIL', '5W-30, 5 qt'], ['DONE AT', '43,250 mi']].forEach(function (r, i) {
        txt(g, 560, 400 + i * 110, r[0], 'stk-t', { style: 'font-size:28px;fill:#6b7080;font-weight:800' });
        txt(g, 1040, 400 + i * 110, r[1], 'stk-t', { 'text-anchor': 'end', style: 'font-size:40px;font-weight:900' });
        mk('path', { d: 'M 560,' + (424 + i * 110) + ' H 1040', stroke: '#c9ced6', 'stroke-width': 3, 'stroke-dasharray': '8 8' }, g);
      });
      txt(g, 800, 870, 'Whichever comes first: the date or the miles.', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:26px' });
    };
    CLOSE.vindoor = function (g) {
      card(g, 'Door jamb sticker (B-pillar)');
      mk('rect', { x: 300, y: 180, width: 1000, height: 660, rx: 14, fill: '#f6f6f2', stroke: '#9aa0a8', 'stroke-width': 4 }, g);
      var L = [['DATE BUILT', '03/24'], ['GVWR', '4,850 LB (2,200 KG)'], ['GAWR FRONT', '2,500 LB'], ['GAWR REAR', '2,400 LB']];
      L.forEach(function (r, i) { txt(g, 340, 250 + i * 60, r[0] + ':', 'stk-t', { style: 'font-size:28px;font-weight:800' }); txt(g, 640, 250 + i * 60, r[1], 'stk-t', { style: 'font-size:28px' }); });
      txt(g, 340, 500, 'THIS VEHICLE CONFORMS TO ALL APPLICABLE U.S. FEDERAL', 'stk-s', { style: 'font-size:20px' });
      txt(g, 340, 526, 'MOTOR VEHICLE SAFETY STANDARDS IN EFFECT ON THE DATE ABOVE.', 'stk-s', { style: 'font-size:20px' });
      txt(g, 340, 600, 'VIN:', 'stk-t', { style: 'font-size:30px;font-weight:800' });
      mk('rect', { x: 420, y: 562, width: 600, height: 54, rx: 6, fill: 'rgba(232,69,139,.12)', stroke: '#e8458b', 'stroke-width': 3 }, g);
      txt(g, 720, 602, VIN, 'stk-mono', { 'text-anchor': 'middle', style: 'font-size:34px;fill:#1c2030' });
      txt(g, 340, 670, 'TYPE: PASSENGER CAR     PAINT: K23     TR: A6     AXLE: 3', 'stk-s', { style: 'font-size:22px;font-weight:700' });
      for (var k = 0; k < 90; k++) mk('rect', { x: 340 + k * 10, y: 710, width: k % 3 ? 4 : 7, height: 90, fill: '#222' }, g);
      txt(g, 1080, 260, 'Same VIN as', 'stk-t', { style: 'font-size:24px;fill:#9b1f5a;font-weight:800' }); txt(g, 1080, 290, 'the dash?', 'stk-t', { style: 'font-size:24px;fill:#9b1f5a;font-weight:800' });
    };
    CLOSE.tire = function (g) {
      card(g, 'Tire and loading placard (door jamb)');
      mk('image', { href: 'img/diagrams/door-sticker.jpg', x: 250, y: 168, width: 1100, height: 688 }, g);
      mk('rect', { x: 762, y: 504, width: 234, height: 222, rx: 12, fill: 'none', stroke: '#e8458b', 'stroke-width': 7 }, g);
      mk('rect', { x: 520, y: 864, width: 560, height: 44, rx: 10, fill: '#e8458b' }, g);
      txt(g, 800, 895, 'Fill to THIS pressure, checked COLD', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:26px;font-weight:900;fill:#fff' });
    };
    CLOSE.veci = function (g) {
      card(g, 'Emissions (VECI) label, under the hood');
      mk('rect', { x: 280, y: 180, width: 1040, height: 680, rx: 14, fill: '#f6f6f2', stroke: '#9aa0a8', 'stroke-width': 4 }, g);
      mk('rect', { x: 300, y: 200, width: 1000, height: 60, fill: '#1c2030' }, g);
      txt(g, 800, 242, 'VEHICLE EMISSION CONTROL INFORMATION', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:32px;font-weight:900;fill:#fff' });
      [['ENGINE FAMILY', 'RSTXV02.0ABC'], ['ENGINE SIZE (DISPLACEMENT)', '2.0 L'], ['MEETS', 'U.S. EPA TIER 3 · ULEV'], ['SPARK PLUG GAP', '0.040 IN']].forEach(function (r, i) {
        txt(g, 330, 330 + i * 64, r[0] + ':', 'stk-t', { style: 'font-size:26px;font-weight:800' });
        txt(g, 1270, 330 + i * 64, r[1], 'stk-t', { 'text-anchor': 'end', style: 'font-size:28px' });
      });
      mk('rect', { x: 970, y: 434, width: 316, height: 44, rx: 6, fill: 'none', stroke: '#e8458b', 'stroke-width': 4 }, g);
      txt(g, 330, 620, 'VACUUM HOSE ROUTING', 'stk-t', { style: 'font-size:22px;font-weight:800' });
      mk('rect', { x: 340, y: 650, width: 120, height: 70, fill: 'none', stroke: '#333', 'stroke-width': 3 }, g); mk('circle', { cx: 620, cy: 690, r: 36, fill: 'none', stroke: '#333', 'stroke-width': 3 }, g); mk('rect', { x: 760, y: 650, width: 140, height: 80, rx: 10, fill: 'none', stroke: '#333', 'stroke-width': 3 }, g);
      mk('path', { d: 'M 460,685 H 584 M 656,690 H 760 M 400,720 V 800 H 830 V 730', fill: 'none', stroke: '#333', 'stroke-width': 3 }, g);
      txt(g, 960, 690, 'LEV = low emission', 'stk-s', { style: 'font-size:22px' }); txt(g, 960, 724, 'ULEV = ultra-low', 'stk-s', { style: 'font-size:22px' }); txt(g, 960, 758, 'SULEV = super ultra-low', 'stk-s', { style: 'font-size:22px' });
    };
    CLOSE.vinstamp = function (g) {
      card(g, 'VIN stamped into the metal');
      mk('rect', { x: 220, y: 300, width: 1160, height: 260, rx: 20, fill: '#8a909b' }, g);
      for (var i = 0; i < 40; i++) mk('path', { d: 'M 220,' + (310 + i * 6) + ' H 1380', stroke: i % 2 ? '#959ba6' : '#80868f', 'stroke-width': 2, opacity: 0.6 }, g);
      VIN.split('').forEach(function (ch, i) {
        txt(g, 286 + i * 64, 462, ch, 'stk-mono', { 'text-anchor': 'middle', style: 'font-size:66px;fill:#5d636d;paint-order:stroke;stroke:#b3b9c2;stroke-width:2px' });
      });
      txt(g, 800, 660, 'Often stamped into the frame or engine.', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:30px' });
      txt(g, 800, 710, 'A sticker can be peeled off or swapped. Stamped metal is much harder to fake.', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:26px' });
    };
    CLOSE.reg = function (g) {
      card(g, 'Registration sticker (rear license plate)');
      mk('rect', { x: 330, y: 200, width: 940, height: 440, rx: 40, fill: '#f4f4f4', stroke: '#555', 'stroke-width': 8 }, g);
      txt(g, 800, 280, 'YOUR STATE', 'stk-h', { 'text-anchor': 'middle', style: 'font-size:46px;fill:#1f3d7a' });
      txt(g, 760, 520, 'CAR 4U', 'stk-h', { 'text-anchor': 'middle', style: 'font-size:180px;fill:#1f3d7a' });
      mk('rect', { x: 1060, y: 220, width: 180, height: 110, rx: 8, fill: '#ff8a1c', stroke: '#a65000', 'stroke-width': 4 }, g);
      txt(g, 1150, 270, 'MAR', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:30px;font-weight:900' });
      txt(g, 1150, 316, '2027', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:40px;font-weight:900' });
      mk('rect', { x: 1052, y: 212, width: 196, height: 126, rx: 12, fill: 'none', stroke: '#e8458b', 'stroke-width': 6 }, g);
      txt(g, 800, 720, 'Good through March 2027. Renew every year.', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:30px' });
      txt(g, 800, 770, 'The registration card (glove box) and the title list the VIN.', 'stk-t', { 'text-anchor': 'middle', style: 'font-size:26px' });
    };

    /* ======== flow ======== */
    function reset() {
      ui.stopTalk();
      st = { view: 'front', found: {}, wrong: 0, miss: {}, look: TARGETS[0].id, done: false, close: false };
      svg.innerHTML = '';
      st.viewL = mk('g', {}, svg); st.markL = mk('g', {}, svg); st.hintL = mk('g', {}, svg); st.closeL = mk('g', {}, svg);
      drawCams(); drawList(); show('front', true); stepMsg(); showStats();
      fb.innerHTML = ''; act.innerHTML = '';
      say('Use the camera buttons to walk around the car. The checklist shows what to find. Tap a checklist item to look for it.', 'Use the camera buttons to walk around the car. The checklist shows what to find. Tap a checklist item to look for it.', '');
    }
    function drawCams() {
      cams.innerHTML = '<button class="btn" id="stkprev" aria-label="Previous camera view">◀</button>' +
        VIEW_ORDER.map(function (v) { return '<button class="btn stk-cam" data-v="' + v + '">📷 ' + ui.esc(VIEWS[v].name) + '</button>'; }).join('') +
        '<button class="btn" id="stknext" aria-label="Next camera view">▶</button>';
      document.getElementById('stkprev').onclick = function () { turn(-1); };
      document.getElementById('stknext').onclick = function () { turn(1); };
      [].forEach.call(cams.querySelectorAll('.stk-cam'), function (b) { b.onclick = function () { show(b.dataset.v); }; });
    }
    function turn(d) { var i = VIEW_ORDER.indexOf(st.view); show(VIEW_ORDER[(i + d + VIEW_ORDER.length) % VIEW_ORDER.length]); }
    function show(v, instant) {
      if (st.close) closeUp(false);
      st.view = v; F.tone(1200, 0.05, 0.08, 'square');
      [].forEach.call(cams.querySelectorAll('.stk-cam'), function (b) { b.classList.toggle('on', b.dataset.v === v); });
      st.viewL.innerHTML = ''; st.hintL.innerHTML = '';
      if (VIEWS[v].bg) mk('image', { href: VIEWS[v].bg, width: 1600, height: 1000 }, st.viewL); else DRAW[v](st.viewL);
      mk('text', { x: 24, y: 980, class: 'stk-tag', style: 'font-size:26px' }, st.viewL).textContent = '📷 ' + VIEWS[v].name;
      drawMarks();
      if (!instant && !RM) st.viewL.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 260 });
    }
    function drawMarks() {
      st.markL.innerHTML = '';
      TARGETS.forEach(function (t) {
        if (!st.found[t.id] || t.view !== st.view) return;
        var b = t.box;
        mk('rect', { x: b[0], y: b[1], width: b[2], height: b[3], rx: 14, fill: 'rgba(62,207,142,.15)', stroke: '#3ecf8e', 'stroke-width': 5 }, st.markL);
        mk('text', { x: b[0] + b[2] / 2, y: b[1] - 10, 'text-anchor': 'middle', class: 'stk-tag' }, st.markL).textContent = '✓ ' + t.short;
      });
    }
    function drawList() {
      listEl.innerHTML = '<b style="width:100%">Checklist:</b>' + TARGETS.map(function (t) {
        var got = st.found[t.id];
        return '<button class="stk-item' + (got ? ' got' : '') + (t.id === st.look && !got ? ' cur' : '') + '" data-id="' + t.id + '">' + (got ? '✅ ' : '⬜ ') + ui.esc(t.short) + '</button>';
      }).join('');
      [].forEach.call(listEl.querySelectorAll('.stk-item'), function (b) {
        b.onclick = function () {
          var t = tgt(b.dataset.id);
          if (st.found[t.id]) { openClose(t, false); return; }
          st.look = t.id; drawList(); stepMsg(); fb.innerHTML = '';
        };
      });
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function inBox(b, p, pad) { pad = pad || 0; return p.x >= b[0] - pad && p.x <= b[0] + b[2] + pad && p.y >= b[1] - pad && p.y <= b[1] + b[3] + pad; }
    svg.addEventListener('pointerdown', function (ev) {
      if (!st) return;
      if (st.close) { var b = document.getElementById('stkback'); if (b && b.onclick) b.onclick(); return; }
      if (st.done) return;
      F.audio(); tap(toSvg(ev));
    });
    function tap(p) {
      var hit = TARGETS.filter(function (t) { return t.view === st.view && inBox(t.box, p, 12); })[0];
      if (hit && !st.found[hit.id]) return found(hit, p);
      if (hit) return openClose(hit, false);
      var want = tgt(st.look), dec = DECOYS.filter(function (d) { return d.view === st.view && inBox(d.box, p); })[0];
      st.wrong++; st.miss[want.id] = (st.miss[want.id] || 0) + 1; showStats(); F.tone(240, 0.12, 0.12, 'square');
      var dot = mk('circle', { cx: p.x, cy: p.y, r: 18, fill: 'none', stroke: '#f2668b', 'stroke-width': 5 }, st.hintL);
      dot.animate([{ opacity: 1, r: 10 }, { opacity: 0, r: 40 }], { duration: RM ? 1 : 700, fill: 'forwards' });
      var where = want.view !== st.view ? 'It isn’t in this view. Try the ' + VIEWS[want.view].name.toLowerCase() + ' view.' : 'It’s somewhere in this view.';
      var html = '<b>✗ That’s not the ' + ui.esc(want.short) + '.</b> ' + (dec ? ui.esc(dec.msg) + ' ' : '') + '<div class="rightans"><b>Where it usually lives:</b> ' + ui.esc(want.where) + ' ' + ui.esc(where) + '</div>';
      say(html, 'That is not the ' + want.short + '. ' + (dec ? dec.msg + ' ' : '') + 'Where it usually lives: ' + want.where + ' ' + where, 'bad');
      if (st.miss[want.id] >= 3 && want.view === st.view) {
        var b = want.box;
        mk('rect', { x: b[0] - 30, y: b[1] - 30, width: b[2] + 60, height: b[3] + 60, rx: 24, fill: 'rgba(255,225,77,.15)', stroke: '#ffcf33', 'stroke-width': 6, 'stroke-dasharray': '14 10', class: 'stk-pulse' }, st.hintL);
      }
    }
    function found(t, p) {
      st.found[t.id] = true; sfx.clip(); setTimeout(sfx.clip, 120);
      st.hintL.innerHTML = '';
      var next = TARGETS.filter(function (x) { return !st.found[x.id]; })[0];
      if (next && (st.look === t.id || st.found[st.look])) st.look = next.id;
      drawMarks(); drawList(); showStats(); stepMsg();
      openClose(t, true, p);
    }
    function openClose(t, fresh, p) {
      st.close = true; st.closeL.innerHTML = '';
      mk('rect', { width: 1600, height: 1000, fill: '#0b0c1c', opacity: 0.55 }, st.closeL);
      var g = mk('g', { style: 'cursor:pointer' }, st.closeL); st.closeG = g; CLOSE[t.id](g);
      var o = p || { x: t.box[0] + t.box[2] / 2, y: t.box[1] + t.box[3] / 2 };
      if (!RM) g.animate([{ transform: 'translate(' + o.x + 'px,' + o.y + 'px) scale(.08) translate(-800px,-500px)', opacity: 0.3 }, { transform: 'translate(800px,500px) scale(1) translate(-800px,-500px)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
      var tells = '<ul>' + t.tells.map(function (s) { return '<li>' + ui.esc(s) + '</li>'; }).join('') + '</ul>';
      say((fresh ? '<b>✓ Found it: ' + ui.esc(t.name) + '.</b> ' : '<b>' + ui.esc(t.name) + '.</b> ') + '<b>Where:</b> ' + ui.esc(t.where) + '<br><b>What it tells you:</b>' + tells,
        (fresh ? 'Found it: ' : '') + t.name + '. Where: ' + t.where + ' What it tells you: ' + t.tells.join(' '), fresh ? 'good' : '');
      var all = nFound() === TARGETS.length;
      act.innerHTML = '<button class="btn primary" id="stkback">' + (all && !st.done ? 'See my results' : '◀ Back to the car') + '</button>';
      document.getElementById('stkback').onclick = function () { closeUp(true); if (all && !st.done) done(); else stepMsg(); };
      stepMsg();
    }
    function closeUp(clearFb) { st.close = false; st.closeL.innerHTML = ''; act.innerHTML = st.done ? act.innerHTML : ''; if (clearFb && !st.done) fb.innerHTML = ''; if (st.done) doneButtons(); else stepMsg(); }
    function done() {
      st.done = true; stepMsg();
      var pct = Math.max(0, 100 - st.wrong * 5); ui.setBest('sim:stickers', pct); if (!st.wrong) ui.confetti();
      var rows = TARGETS.map(function (t) { return '<tr><td><b>' + ui.esc(t.name) + '</b></td><td>' + ui.esc(t.where) + '</td><td>' + ui.esc(t.tells[0]) + '</td></tr>'; }).join('');
      fb.innerHTML = '<div class="msg ' + (st.wrong ? '' : 'good') + '"><b>' + (st.wrong ? '✓ You found all 7.' : '🎉 You found all 7 with no wrong taps!') + '</b> Wrong taps: ' + st.wrong + '.' +
        '<div class="rightans"><b>Remember:</b> the VIN is on the dash and the door jamb, and often stamped on the frame or engine (sometimes only part of it), plus the title and registration. Tire pressure: the door jamb sticker, never the sidewall. Emissions: under the hood. Left = the driver’s side.</div>' +
        '<table class="stk-tbl"><tr><td><b>Sticker</b></td><td><b>Where</b></td><td><b>What it’s for</b></td></tr>' + rows + '</table></div>' +
        ui.sayBtn('You found all 7. Wrong taps: ' + st.wrong + '. ' + TARGETS.map(function (t) { return t.name + ': ' + t.where + ' ' + t.tells[0]; }).join(' '), 'Read');
      doneButtons();
    }
    function doneButtons() { act.innerHTML = '<button class="btn primary" id="stkagain">Do it again</button>'; document.getElementById('stkagain').onclick = reset; stepMsg(); }
    reset();
  };
})();
