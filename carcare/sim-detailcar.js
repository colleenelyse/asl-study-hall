/* asl.cool/carcare: "Detail the car" simulator, 2026-12-09.
   The class order (data2.js 'detailorder' + Detailing notes): shade and a cool surface, wheels first, rinse, wash (two buckets, car soap,
   top to bottom), rinse, dry with microfiber, clay bar with lubricant, polish with a DA polisher, wax thin, let it haze, buff off with
   microfiber, glass last. Pick a tool from the tray and scrub (drag back and forth) over the car. Each grime layer is an SVG mask that
   is erased where the tool passes; progress is counted on sample points per layer.
   Mistakes shown: washing in the sun (spots bake on), dish soap (strips wax), wheel brush on paint (scratches), dry towel on dirty paint
   (swirls), bath towel (lint, scratches), dirty mitt (two-bucket method), clay without lube, a dropped clay bar, wrong order
   (wheels after the body splashes brake dust back on; wax before clay; polish before wash...).
   Pictures: tray icons from her batch 11 (img/sim/detail-*.png). The car and grime are drawn in CAR / GRIME below, so photos can replace them.
   Batch 21 (2026-12-09): her detailing art (img/sim/detail21-*.png). Tray icons use her tool sprites where she has one. The paint steps
   (rinse, wash, rinse, dry, clay, polish, wax, haze, buff, and the splash re-wash) happen on a CLOSE-UP PAINT PANEL beside / below the car
   (PANEL below): her 1000x600 panel plus one canvas mask per overlay (mud, foam, water beads, water spots, bonded contaminants, swirls,
   oxidation, wax haze). Rubbing erases a mask with destination-out (stamps <= half the brush radius apart); foam, water and wax are painted
   INTO their masks. A step is done at 90% of the overlay's alpha gone. Each panel stroke is also sent to the car (mapped panel -> car
   coordinates), so the car's grime clears in step and the before/after slider and the sparkle ending work as before. If her pictures fail
   to load, the panel stays hidden and the car works exactly as it did. All steps, mistakes, explanations and scoring are unchanged. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'detailcar', unit: 'detail', icon: '✨', title: 'Detail the car', sub: 'Pick the right tool, in the right order, and scrub.' });

(function () {
  var CSS = '.dc-tray{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin-top:10px}' +
    '.dc-tool{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:var(--ink);font:700 13px system-ui,sans-serif;line-height:1.15;text-align:center;cursor:pointer}' +
    '.dc-tool img,.dc-tool svg{width:54px;height:54px;object-fit:contain;border-radius:8px}' +
    '.dc-tool.on{border-color:#ffcf33;background:#3a3420;box-shadow:0 0 0 3px rgba(255,207,51,.35)}.dc-tool.shade{border-color:#3ecf8e}' +
    '.dc-meter{display:inline-block;width:46px;height:8px;border-radius:4px;background:#353a62;vertical-align:middle;overflow:hidden;margin-left:4px}.dc-meter i{display:block;height:100%}' +
    '.sim .dc-lbl{font:800 34px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
    '.sim.dc-scrub{cursor:crosshair}.dc-ba{margin-top:12px}.dc-ba input{width:100%;margin-top:6px}' +
    '.dc-scrubrow{margin-top:10px}.dc-scrubbtn{min-height:48px;padding:8px 18px;font-size:16px}.dc-scrubbtn.going{opacity:.75}' +
    '.dc-choice{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}' +
    '.dc-tool{position:relative}.dc-tool img.dc-spr{background:radial-gradient(circle,#f6f8fb 0,#d7e0ea 100%);padding:3px;box-sizing:border-box}' +
    '.dc-tool img.dc-badge{position:absolute;top:5px;right:7px;width:26px;height:26px;padding:1px;background:#f6f8fb;border-radius:6px;box-sizing:border-box}' +
    '.dc-views{display:grid;grid-template-columns:1fr;gap:10px}.dc-pbox{display:none}.dc-views.two .dc-pbox{display:block}' +
    '@media (min-width:820px){.dc-views.two{grid-template-columns:1.2fr 1fr;align-items:start}}' +
    '.dc-pcap{font:800 14px system-ui,sans-serif;color:var(--ink);margin:0 0 4px}' +
    '.dc-pwrap{position:relative;border-radius:14px;overflow:hidden;background:#dfe6ee}' +
    '.dc-pc{width:100%;height:auto;aspect-ratio:5/3;display:block;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair}';
  function addCss() { if (document.getElementById('dc-style')) return; var s = document.createElement('style'); s.id = 'dc-style'; s.textContent = CSS; document.head.appendChild(s); }
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- CAR: side view, facing right (viewBox 1600 x 900). Replace with a picture later; keep these shapes for the masks. ---------- */
  var BODY = 'M 200 640 L 200 545 Q 204 500 250 492 L 420 470 Q 470 462 525 400 L 610 332 Q 642 312 692 310 L 958 310 Q 1010 312 1050 340 L 1160 440 L 1362 468 Q 1412 478 1420 522 L 1420 620 Q 1416 652 1380 655 L 1282 655 A 112 112 0 0 0 1058 655 L 542 655 A 112 112 0 0 0 318 655 L 232 655 Q 200 652 200 640 Z';
  var WIN = 'M 548 432 L 622 350 Q 648 328 692 326 L 800 326 L 800 432 Z M 814 432 L 814 326 L 952 326 Q 998 328 1030 352 L 1112 432 Z';
  var WHEELS = [[430, 680], [1170, 680]];
  var CAR = {
    defs: function (d, p) {
      d.innerHTML += '<linearGradient id="' + p + 'paint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b8fe8"/><stop offset=".55" stop-color="#2d69c4"/><stop offset="1" stop-color="#1c4688"/></linearGradient>' +
        '<linearGradient id="' + p + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#d9f0ff"/></linearGradient>' +
        '<radialGradient id="' + p + 'rim"><stop offset="0" stop-color="#eef1f4"/><stop offset=".7" stop-color="#b3bac2"/><stop offset="1" stop-color="#7d858e"/></radialGradient>' +
        '<linearGradient id="' + p + 'glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfeaff"/><stop offset=".5" stop-color="#7fb4dc"/><stop offset="1" stop-color="#4d7ea6"/></linearGradient>' +
        '<linearGradient id="' + p + 'gleam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<clipPath id="' + p + 'cbody"><path d="' + BODY + '"/></clipPath><clipPath id="' + p + 'cwin"><path d="' + WIN + '"/></clipPath>' +
        '<clipPath id="' + p + 'cwheel"><circle cx="' + WHEELS[0][0] + '" cy="' + WHEELS[0][1] + '" r="64"/><circle cx="' + WHEELS[1][0] + '" cy="' + WHEELS[1][1] + '" r="64"/></clipPath>' +
        '<filter id="' + p + 'blur"><feGaussianBlur stdDeviation="14"/></filter>';
    },
    scene: function (g, p, mk) {
      mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: 'url(#' + p + 'sky)' }, g);
      mk('rect', { x: 0, y: 700, width: 1600, height: 200, fill: '#9aa0a6' }, g);
      mk('rect', { x: 0, y: 700, width: 1600, height: 8, fill: '#80868c' }, g);
      mk('rect', { x: 70, y: 260, width: 34, height: 450, fill: '#6b4a2e' }, g);
      [[90, 210, 120], [20, 280, 90], [170, 270, 90], [90, 320, 80]].forEach(function (c) { mk('circle', { cx: c[0], cy: c[1], r: c[2], fill: '#3f8f4a' }, g); });
    },
    body: function (g, p, mk) {
      mk('ellipse', { cx: 810, cy: 772, rx: 640, ry: 22, fill: '#000', opacity: 0.22 }, g);
      var body = mk('path', { d: BODY, fill: 'url(#' + p + 'paint)', stroke: '#14325f', 'stroke-width': 3 }, g);
      mk('path', { d: 'M 250 500 L 420 478 Q 470 470 525 410 L 610 340 Q 642 320 692 318 L 958 318 Q 1008 320 1046 346 L 1156 446 L 1360 476', fill: 'none', stroke: '#fff', 'stroke-width': 10, opacity: 0.22, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M 205 600 L 1418 600', stroke: '#14325f', 'stroke-width': 2, opacity: 0.5 }, g);
      ['M 545 438 L 545 645', 'M 807 330 L 807 645', 'M 1112 442 L 1098 645', 'M 230 440 L 1150 440'].forEach(function (d) { mk('path', { d: d, stroke: '#14325f', 'stroke-width': 2.5, fill: 'none', opacity: 0.7 }, g); });
      [[730, 470], [1040, 470]].forEach(function (h) { mk('rect', { x: h[0], y: h[1], width: 48, height: 11, rx: 5, fill: '#163a70' }, g); });
      mk('path', { d: 'M 1384 488 L 1416 494 Q 1420 510 1416 522 L 1380 518 Z', fill: '#fff6c8', stroke: '#14325f', 'stroke-width': 2 }, g);
      mk('path', { d: 'M 202 512 L 224 508 L 226 548 L 201 550 Z', fill: '#e0383e', stroke: '#14325f', 'stroke-width': 2 }, g);
      mk('path', { d: 'M 1118 418 L 1146 410 L 1150 438 L 1120 440 Z', fill: '#1c4688', stroke: '#14325f', 'stroke-width': 2 }, g);
      return body;
    },
    windows: function (g, p, mk) { var w = mk('path', { d: WIN, fill: 'url(#' + p + 'glass)', stroke: '#1b2330', 'stroke-width': 4 }, g); mk('path', { d: 'M 640 360 L 700 340 M 850 345 L 930 336', stroke: '#fff', 'stroke-width': 6, opacity: 0.5, 'stroke-linecap': 'round' }, g); return w; },
    wheels: function (g, p, mk) {
      WHEELS.forEach(function (w) {
        mk('circle', { cx: w[0], cy: w[1], r: 92, fill: '#1b1c1f' }, g);
        mk('circle', { cx: w[0], cy: w[1], r: 64, fill: 'url(#' + p + 'rim)', stroke: '#5b626a', 'stroke-width': 3 }, g);
        for (var k = 0; k < 5; k++) { var a = (k * 72 - 90) * Math.PI / 180; mk('line', { x1: w[0], y1: w[1], x2: w[0] + 58 * Math.cos(a), y2: w[1] + 58 * Math.sin(a), stroke: '#9aa2ab', 'stroke-width': 12, 'stroke-linecap': 'round' }, g); }
        mk('circle', { cx: w[0], cy: w[1], r: 15, fill: '#7d858e', stroke: '#4d545c', 'stroke-width': 2 }, g);
      });
    }
  };

  /* ---------- GRIME: each returns sample points [{x, y, r}] used to measure progress ---------- */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var GRIME = {
    grid: function (test, step, x0, x1, y0, y1) { var pts = []; for (var x = x0; x <= x1; x += step) for (var y = y0; y <= y1; y += step) if (test(x, y)) pts.push({ x: x, y: y, r: step * 0.45 }); return pts; },
    scatter: function (n, test, x0, x1, y0, y1) { var pts = [], tries = 0; while (pts.length < n && tries++ < n * 40) { var x = rnd(x0, x1), y = rnd(y0, y1); if (test(x, y)) pts.push({ x: x, y: y }); } return pts; },
    dust: function (g, mk, inBody) { mk('rect', { x: 190, y: 300, width: 1240, height: 370, fill: '#b39a72', opacity: 0.5 }, g); GRIME.scatter(160, inBody, 200, 1420, 300, 660).forEach(function (p) { mk('circle', { cx: p.x, cy: p.y, r: rnd(1.5, 4), fill: '#8c7350', opacity: 0.7 }, g); }); return GRIME.grid(inBody, 44, 210, 1410, 318, 650); },
    top: function (g, mk, inBody) {
      var pts = [];
      [[700, 318], [880, 316], [1220, 455], [1300, 466], [330, 482], [600, 372]].forEach(function (c) {
        if (!inBody(c[0], c[1] + 8)) return; var x = c[0], y = c[1] + 10;
        mk('ellipse', { cx: x, cy: y, rx: 20, ry: 9, fill: '#f4f1ea', stroke: '#cfc8b8', 'stroke-width': 1.5 }, g);
        for (var i = 0; i < 4; i++) mk('circle', { cx: x + rnd(-26, 26), cy: y + rnd(-4, 16), r: rnd(3, 6), fill: '#f4f1ea' }, g);
        mk('circle', { cx: x + 3, cy: y, r: 4, fill: '#6f6a5e' }, g);
        pts.push({ x: x, y: y, r: 22 });
      });
      GRIME.scatter(22, inBody, 1330, 1418, 478, 540).forEach(function (p) { mk('ellipse', { cx: p.x, cy: p.y, rx: rnd(2, 4), ry: rnd(1.5, 3), fill: '#2b2418' }, g); mk('path', { d: 'M ' + p.x + ' ' + p.y + ' l ' + rnd(-10, -4) + ' ' + rnd(-2, 2), stroke: '#c9b46a', 'stroke-width': 2, opacity: 0.7 }, g); pts.push({ x: p.x, y: p.y, r: 6 }); });
      return pts;
    },
    mud: function (g, mk, inBody) {
      var pts = GRIME.scatter(70, function (x, y) { return inBody(x, y) && y > 575; }, 205, 1418, 575, 656);
      pts.forEach(function (p) { p.r = rnd(5, 14); mk('circle', { cx: p.x, cy: p.y, r: p.r, fill: '#6b4f2f', opacity: 0.85 }, g); mk('circle', { cx: p.x + rnd(-14, 14), cy: p.y - rnd(4, 18), r: rnd(2, 5), fill: '#6b4f2f', opacity: 0.8 }, g); });
      return pts;
    },
    bonded: function (g, mk, inBody) {
      var pts = GRIME.scatter(26, function (x, y) { return inBody(x, y) && y > 590; }, 210, 1418, 590, 652);
      pts.forEach(function (p) { p.r = 5; mk('circle', { cx: p.x, cy: p.y, r: rnd(2.5, 4.5), fill: '#111' }, g); });
      GRIME.scatter(10, function (x, y) { return inBody(x, y) && y < 480; }, 260, 1380, 312, 480).forEach(function (p) { mk('ellipse', { cx: p.x, cy: p.y, rx: 5, ry: 4, fill: '#d99a1e', stroke: '#8a5a00', 'stroke-width': 1 }, g); p.r = 6; pts.push(p); });
      return pts;
    },
    swirl: function (g, mk, inBody) {
      var pts = [];
      [[640, 520], [940, 520], [380, 545], [1250, 540]].forEach(function (c) {
        for (var i = 0; i < 9; i++) { var r = rnd(8, 34); mk('circle', { cx: c[0] + rnd(-30, 30), cy: c[1] + rnd(-20, 20), r: r, fill: 'none', stroke: '#fff', 'stroke-width': 1.3, opacity: 0.45, 'stroke-dasharray': rnd(10, 40) + ' ' + rnd(6, 20) }, g); }
        pts.push({ x: c[0], y: c[1], r: 40 });
      });
      return pts;
    },
    spots: function (g, mk, inBody, n, y1) {
      var pts = GRIME.scatter(n || 26, inBody, 230, 1400, 315, y1 || 520);
      pts.forEach(function (p) { p.r = rnd(5, 11); mk('circle', { cx: p.x, cy: p.y, r: p.r, fill: '#fff', 'fill-opacity': 0.12, stroke: '#f2f2ee', 'stroke-width': 2, opacity: 0.8 }, g); });
      return pts;
    },
    oxid: function (g, mk, inBody, p) { mk('ellipse', { cx: 1240, cy: 470, rx: 120, ry: 40, fill: '#e9e3d6', opacity: 0.55, filter: 'url(#' + p + 'blur)' }, g); mk('ellipse', { cx: 780, cy: 330, rx: 130, ry: 36, fill: '#e9e3d6', opacity: 0.5, filter: 'url(#' + p + 'blur)' }, g); return [{ x: 1200, y: 468, r: 30 }, { x: 1280, y: 472, r: 30 }, { x: 730, y: 330, r: 30 }, { x: 830, y: 330, r: 30 }]; },
    glass: function (g, mk, inWin) { mk('rect', { x: 540, y: 320, width: 580, height: 120, fill: '#8a7d66', opacity: 0.55 }, g); for (var i = 0; i < 9; i++) mk('path', { d: 'M ' + rnd(560, 1080) + ' ' + rnd(330, 350) + ' q 20 40 ' + rnd(-20, 20) + ' 80', stroke: '#6b5f4b', 'stroke-width': rnd(3, 7), fill: 'none', opacity: 0.6 }, g); return GRIME.grid(inWin, 30, 555, 1105, 330, 430); },
    bdust: function (g, mk) { var pts = []; WHEELS.forEach(function (w) { mk('circle', { cx: w[0], cy: w[1], r: 64, fill: '#4a3220', opacity: 0.78 }, g); for (var i = 0; i < 30; i++) mk('circle', { cx: w[0] + rnd(-58, 58), cy: w[1] + rnd(-58, 58), r: rnd(2, 5), fill: '#2a1c10' }, g); [[0, 0], [-35, -30], [35, -30], [-35, 30], [35, 30], [0, -48], [0, 48], [-48, 0], [48, 0]].forEach(function (o) { pts.push({ x: w[0] + o[0], y: w[1] + o[1], r: 18 }); }); }); return pts; },
    suds: function (g, mk, inBody, lower) { GRIME.scatter(lower ? 60 : 220, function (x, y) { return inBody(x, y) && (!lower || y > 560); }, 205, 1418, lower ? 560 : 310, 655).forEach(function (p) { mk('circle', { cx: p.x, cy: p.y, r: rnd(6, 16), fill: '#fff', 'fill-opacity': 0.75, stroke: '#dfe9f2', 'stroke-width': 1.5 }, g); }); return GRIME.grid(function (x, y) { return inBody(x, y) && (!lower || y > 560); }, 44, 210, 1410, lower ? 570 : 318, 650); },
    water: function (g, mk, inBody) { GRIME.scatter(170, inBody, 205, 1418, 310, 655).forEach(function (p) { mk('ellipse', { cx: p.x, cy: p.y, rx: rnd(3, 7), ry: rnd(4, 9), fill: '#d8f0ff', opacity: 0.75, stroke: '#9fc9e6', 'stroke-width': 1 }, g); }); return GRIME.grid(inBody, 44, 210, 1410, 318, 650); },
    splash: function (g, mk, inBody) { var pts = GRIME.scatter(40, function (x, y) { return inBody(x, y) && y > 570 && (Math.abs(x - 430) < 220 || Math.abs(x - 1170) < 220); }, 205, 1418, 570, 655); pts.forEach(function (p) { p.r = 8; mk('circle', { cx: p.x, cy: p.y, r: rnd(2, 6), fill: '#3a2614' }, g); }); return pts; },
    haze: function (g, mk) { return mk('rect', { x: 190, y: 300, width: 1240, height: 370, fill: '#ffffff', opacity: 0.32 }, g); }
  };

  /* ---------- PANEL: her batch 21 close-up of the paint (1000 x 600; work surface x=30 y=30 w=940 h=540 r=35) ---------- */
  var PIMG = 'img/sim/detail21-', PW = 1000, PH = 600, MS = 0.5, MW = 500, MH = 300;
  var SPR_N = ['paint-panel', 'overlay-mud', 'overlay-foam', 'overlay-water-beads', 'overlay-water-spots', 'overlay-bonded-contaminants', 'overlay-swirl-marks',
    'overlay-oxidation', 'overlay-wax-haze', 'hose-nozzle', 'water-spray', 'spray-bottle', 'wash-mitt', 'microfiber-towel', 'clay-bar', 'polisher-body', 'pad-polishing',
    'wax-applicator', 'sparkle'];
  /* natural sizes and anchors, from her anchors.json */
  var SZ = { 'hose-nozzle': [320, 220], 'water-spray': [450, 240], 'spray-bottle': [220, 350], 'wash-mitt': [300, 250], 'microfiber-towel': [300, 240], 'clay-bar': [300, 200],
    'polisher-body': [420, 250], 'pad-polishing': [240, 100], 'wax-applicator': [240, 145], sparkle: [200, 200] };
  var SPR = {}, sprState = 0, sprWait = [];
  function loadSprites(done) {
    if (sprState === 2) return done(true); if (sprState === -1) return done(false);
    sprWait.push(done); if (sprState === 1) return; sprState = 1;
    var left = SPR_N.length, fail = false;
    function fin() { sprState = fail ? -1 : 2; var w = sprWait; sprWait = []; w.forEach(function (f) { f(!fail); }); }
    SPR_N.forEach(function (n) { var im = new Image(); im.onload = function () { if (--left === 0) fin(); }; im.onerror = function () { fail = true; if (--left === 0) fin(); }; SPR[n] = im; im.src = PIMG + n + '.png'; });
  }
  /* overlay layers, bottom to top. empty: mask starts clear (painted in later). partial: mask starts from the car's grime points.
     region: mask starts filled only there. ride: other layers rubbed off together with this one. a: content opacity. tint: white film. draw: content drawn in code */
  var PLDEF = [
    { k: 'oxid', img: 'overlay-oxidation' },
    { k: 'swirl', img: 'overlay-swirl-marks', partial: true, ride: ['scratch'] },
    { k: 'scratch', draw: true },
    { k: 'spots', img: 'overlay-water-spots', partial: true, ride: ['streaks'] },
    { k: 'streaks', draw: true },
    { k: 'bonded', img: 'overlay-bonded-contaminants' },
    { k: 'filmLow', img: 'overlay-mud', a: 0.5, region: [0, 453, 1000, 147] },
    { k: 'filmTop', img: 'overlay-mud', a: 0.5, region: [0, 0, 1000, 453] },
    { k: 'mud', img: 'overlay-mud' },
    { k: 'splash', img: 'overlay-mud', a: 0.9, empty: true },
    { k: 'haze', img: 'overlay-wax-haze', tint: 0.3, empty: true },
    { k: 'foam', img: 'overlay-foam', empty: true },
    { k: 'beads', img: 'overlay-water-beads', empty: true }
  ];
  /* car grime layer -> panel layer. The panel is the car body "unrolled": panel top = roofline, panel bottom = rocker panel. */
  var PLMAP = { dust: 'mud', top: 'filmTop', mud: 'filmLow', suds: 'foam', suds2: 'foam', water: 'beads', bonded: 'bonded', swirl: 'swirl', spots: 'spots', oxid: 'oxid', waxon: 'haze', waxoff: 'haze', splash: 'splash' };
  var PANEL_STEPS = { rinse: 1, wash: 1, rinse2: 1, dry: 1, clay: 1, polish: 1, wax: 1, haze: 1, buff: 1, resplash: 1, rerinse: 1 };
  var PR = { hose: 85, mitt: 72, towel: 74, lube: 80, clay: 60, polisher: 68, wax: 66, wbrush: 45, glass: 50 };
  function c2p(x, y) { return { x: 30 + (x - 210) / 1200 * 940, y: 30 + (y - 318) / 332 * 540 }; }
  function p2c(x, y) { return { x: 210 + (x - 30) / 940 * 1200, y: 318 + (y - 30) / 540 * 332 }; }
  function clampS(q) { return { x: Math.max(30, Math.min(970, q.x)), y: Math.max(30, Math.min(570, q.y)) }; }
  function rrPath(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.lineTo(a + w - r, b); x.arcTo(a + w, b, a + w, b + r, r); x.lineTo(a + w, b + h - r); x.arcTo(a + w, b + h, a + w - r, b + h, r); x.lineTo(a + r, b + h); x.arcTo(a, b + h, a, b + h - r, r); x.lineTo(a, b + r); x.arcTo(a, b, a + r, b, r); x.closePath(); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* ---------- tray icons (small drawings; batch 11 pictures where they read well) ---------- */
  function ic(body) { return '<svg viewBox="0 0 48 48" aria-hidden="true">' + body + '</svg>'; }
  var ICON = {
    hose: ic('<path d="M6 40 Q6 24 20 24 L30 24" fill="none" stroke="#2f9e44" stroke-width="6" stroke-linecap="round"/><rect x="28" y="18" width="12" height="12" rx="3" fill="#ffcf33"/><path d="M40 20 l6 -4 M40 24 l7 0 M40 28 l6 4" stroke="#7cc6ff" stroke-width="2.5" stroke-linecap="round"/>'),
    rinseb: ic('<path d="M8 16 L40 16 L36 42 L12 42 Z" fill="#9aa4ad" stroke="#4d545c" stroke-width="2"/><rect x="10" y="17" width="28" height="7" fill="#7cc6ff"/><path d="M8 16 Q24 2 40 16" fill="none" stroke="#4d545c" stroke-width="2"/>'),
    mitt: ic('<path d="M12 42 L12 20 Q12 8 24 8 Q36 8 36 20 L36 42 Z" fill="#e85d8f"/><circle cx="18" cy="18" r="3" fill="#ffd3e3"/><circle cx="28" cy="14" r="3" fill="#ffd3e3"/><circle cx="24" cy="26" r="3" fill="#ffd3e3"/><circle cx="17" cy="32" r="3" fill="#ffd3e3"/><circle cx="30" cy="31" r="3" fill="#ffd3e3"/><rect x="10" y="38" width="28" height="6" rx="2" fill="#a8305a"/>'),
    dish: ic('<rect x="15" y="14" width="18" height="30" rx="5" fill="#9be15d" stroke="#4d8a1e" stroke-width="2"/><rect x="20" y="6" width="8" height="8" fill="#fff" stroke="#4d8a1e" stroke-width="2"/><text x="24" y="34" font-size="9" text-anchor="middle" font-weight="800" fill="#2d5a10">DISH</text>'),
    wbrush: ic('<rect x="4" y="24" width="30" height="8" rx="3" fill="#333"/><rect x="30" y="16" width="14" height="24" rx="3" fill="#f08c00"/><path d="M32 16 v-6 M36 16 v-7 M40 16 v-6 M32 40 v6 M36 40 v7 M40 40 v6" stroke="#f08c00" stroke-width="2.5"/><circle cx="12" cy="12" r="7" fill="none" stroke="#ccc" stroke-width="3"/>'),
    bath: ic('<rect x="6" y="12" width="36" height="26" rx="4" fill="#f2c2d4" stroke="#b5718b" stroke-width="2"/><path d="M6 20 H42 M6 30 H42" stroke="#b5718b" stroke-width="2" stroke-dasharray="2 2"/>'),
    lube: ic('<rect x="14" y="18" width="18" height="26" rx="4" fill="#7cc6ff" stroke="#2b6ca3" stroke-width="2"/><path d="M18 18 L18 10 L32 8 L36 14 L28 14 L28 18" fill="#eee" stroke="#555" stroke-width="2"/><circle cx="42" cy="10" r="1.6" fill="#7cc6ff"/><circle cx="44" cy="15" r="1.6" fill="#7cc6ff"/><text x="23" y="35" font-size="7" text-anchor="middle" font-weight="800" fill="#123">LUBE</text>'),
    clay: ic('<rect x="8" y="16" width="32" height="18" rx="8" fill="#5b7fd6" stroke="#2c4a8f" stroke-width="2"/><path d="M14 22 Q24 18 34 24" stroke="#8fa9ea" stroke-width="2" fill="none"/>'),
    glass: ic('<rect x="14" y="18" width="18" height="26" rx="4" fill="#4dabf7" stroke="#1864ab" stroke-width="2"/><path d="M18 18 L18 10 L32 8 L36 14 L28 14 L28 18" fill="#eee" stroke="#555" stroke-width="2"/><text x="23" y="35" font-size="6.5" text-anchor="middle" font-weight="800" fill="#fff">GLASS</text>')
  };
  var TOOLS = [
    { id: 'hose', name: 'Hose', icon: ICON.hose, spr: 'hose-nozzle', r: 70 },
    { id: 'soapb', name: 'Soap bucket (car wash soap)', img: 'detail-bucket', spr: 'wash-bucket', bucket: true },
    { id: 'rinseb', name: 'Rinse bucket (plain water)', icon: ICON.rinseb, bucket: true },
    { id: 'mitt', name: 'Wash mitt', icon: ICON.mitt, spr: 'wash-mitt', r: 55 },
    { id: 'dish', name: 'Dish soap', icon: ICON.dish },
    { id: 'wbrush', name: 'Wheel cleaner + wheel brush', icon: ICON.wbrush, r: 42 },
    { id: 'towel', name: 'Microfiber towel', img: 'detail-towels', spr: 'microfiber-towel', r: 58 },
    { id: 'bath', name: 'Bath towel', icon: ICON.bath },
    { id: 'lube', name: 'Clay lubricant', icon: ICON.lube, spr: 'spray-bottle', r: 60 },
    { id: 'clay', name: 'Clay bar', icon: ICON.clay, spr: 'clay-bar', r: 38 },
    { id: 'polisher', name: 'DA polisher + polish', img: 'detail-polisher', spr: 'polisher-body', badge: 'polish-bottle', r: 52 },
    { id: 'wax', name: 'Wax + applicator pad', img: 'detail-wax', spr: 'wax-tin', badge: 'wax-applicator', r: 52 },
    { id: 'glass', name: 'Glass cleaner + microfiber', icon: ICON.glass, r: 50 }
  ];
  var TNAME = {}; TOOLS.forEach(function (t) { TNAME[t.id] = t; });

  CC.sims.detailcar = function (box, ui) {
    addCss();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    box.innerHTML = '<div class="simbar"><div class="simstep" id="dcstep"></div><div class="simstats" id="dcstats"></div></div>' +
      '<div class="dc-views" id="dcviews"><div class="simwrap"><svg class="sim" id="dcsvg" viewBox="0 0 1600 900" aria-label="A dirty blue car, side view"></svg></div>' +
      '<div class="dc-pbox"><div class="dc-pcap" id="dcpcap">Close-up of the paint: scrub here</div><div class="dc-pwrap"><canvas class="dc-pc" id="dcpc" width="1000" height="600" aria-label="Close-up of the car paint. Drag the tool over it."></canvas></div></div></div>' +
      '<div class="dc-scrubrow"><button type="button" class="btn primary dc-scrubbtn" id="dcscrub" hidden>✋ Scrub it</button></div><div class="dc-tray" id="dctray"></div><div id="dcfb" class="simfb"></div><div class="actions" id="dcact"></div><div id="dcba"></div>';
    var svg = document.getElementById('dcsvg'), stepEl = document.getElementById('dcstep'), stats = document.getElementById('dcstats'), tray = document.getElementById('dctray'), fb = document.getElementById('dcfb'), act = document.getElementById('dcact'), baBox = document.getElementById('dcba');
    var st, bodyEl, winEl;
    var views = document.getElementById('dcviews'), pcv = document.getElementById('dcpc'), pcap = document.getElementById('dcpcap');
    var scrubBtn = document.getElementById('dcscrub');
    var pn = { ok: false, on: false, ctx: pcv.getContext('2d'), L: {}, order: [], pp: null, held: false, haze: 0.5, raf: 0, flash: null, sparkles: null, fades: [] };

    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function bad(head, html, right, text) { st.mistakes++; showStats(); say('<b>✗ ' + head + '</b> ' + html + (right ? ' <div class="rightans">' + right + '</div>' : ''), text, 'bad'); }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function inPath(el, x, y) { try { var p = svg.createSVGPoint(); p.x = x; p.y = y; return el.isPointInFill(p); } catch (e) { return x > 210 && x < 1410 && y > 320 && y < 650; } }
    function inBody(x, y) { return inPath(bodyEl, x, y); }
    function inWin(x, y) { return inPath(winEl, x, y); }
    function inWheel(x, y) { return WHEELS.some(function (w) { return Math.hypot(w[0] - x, w[1] - y) < 92; }); }
    function lbl(x, y, s, cls) { var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: cls || 'dc-lbl' }, st.fx); t.textContent = s; if (!RM) t.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2200, fill: 'forwards' }); setTimeout(function () { t.remove(); }, 2300); }

    /* ---------- the close-up paint panel (her batch 21 art) ---------- */
    function pnBuild() {
      pn.L = {}; pn.order = []; pn.haze = 0.5; pn.flash = null; pn.sparkles = null; pn.fades = []; pn.pp = null; pn.held = false;
      if (!pn.ok) return;
      PLDEF.forEach(function (d) {
        var c = cv(PW, PH), x = c.getContext('2d'), m = cv(MW, MH);
        if (d.tint) { x.fillStyle = 'rgba(255,255,255,' + d.tint + ')'; rrPath(x, 30, 30, 940, 540, 35); x.fill(); }
        if (d.img) { x.globalAlpha = d.a || 1; x.drawImage(SPR[d.img], 0, 0, PW, PH); x.globalAlpha = 1; }
        var P = { k: d.k, d: d, content: c, cx: x, mask: m, mx: m.getContext('2d', { willReadFrequently: true }), disp: cv(PW, PH), fade: 1, dirty: true, mdirty: true, rem: 0, full: 0, imgA: null, lastM: 0 };
        P.mx.fillStyle = '#fff';
        if (d.region) P.mx.fillRect(d.region[0] * MS, d.region[1] * MS, d.region[2] * MS, d.region[3] * MS);
        else if (!d.empty && !d.partial) P.mx.fillRect(0, 0, MW, MH);
        if (!d.draw) {
          /* how much of this overlay there is, sampled on a 250 x 150 grid: progress = remaining alpha relative to the start */
          var a = cv(MW, MH), ax = a.getContext('2d', { willReadFrequently: true }); ax.drawImage(c, 0, 0, MW, MH);
          var px = ax.getImageData(0, 0, MW, MH).data, n = 0, arr = new Uint8Array((MW / 2) * (MH / 2));
          for (var yy = 0; yy < MH; yy += 2) for (var xx = 0; xx < MW; xx += 2) { var v = px[(yy * MW + xx) * 4 + 3]; arr[n++] = v; P.full += v / 255; }
          P.imgA = arr;
        }
        pn.L[d.k] = P; pn.order.push(P);
      });
    }
    function pnInit() {
      pn.ok = sprState === 2; pn.on = false; views.classList.remove('two'); pnBuild();
      if (sprState === 0 || sprState === 1) loadSprites(function (ok) {
        var c = st && cur();
        if (!ok || pn.ok || !c || !(c.id === 'shade' || (c.id === 'wheels' && !st.deferred))) return;   /* late load: only before the paint work starts */
        pn.ok = true; pnBuild();
        Object.keys(st.L).forEach(function (id) { var L = st.L[id]; if (L && L.pl) pnMade(L); });
        pnShow();
      });
    }
    function pnRem(P, force) {
      if (!P.imgA) return 0;
      var now = performance.now();
      if (P.mdirty && (force || now - P.lastM > 110)) {
        var px = P.mx.getImageData(0, 0, MW, MH).data, a = P.imgA, n = 0, r = 0;
        for (var yy = 0; yy < MH; yy += 2) for (var xx = 0; xx < MW; xx += 2) { var v = a[n++]; if (v) r += px[(yy * MW + xx) * 4 + 3] * v; }
        P.rem = r / 65025; P.mdirty = false; P.lastM = now;
      }
      return P.rem;
    }
    function pnMeasureAll() { if (pn.ok) pn.order.forEach(function (P) { pnRem(P, true); }); }
    function pnProg(L) {
      var P = pn.L[L.pl], r = pnRem(P, L.plBase == null);
      if (L.add) return P.full ? Math.min(1, r / P.full) : 1;
      if (L.plBase == null) L.plBase = r;
      return L.plBase > 0.5 ? Math.max(0, 1 - r / L.plBase) : 1;
    }
    function pnStamp(P, a, b, r, add, alpha) {
      var x = P.mx, dx = b.x - a.x, dy = b.y - a.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (r * 0.45)));
      x.save(); x.globalCompositeOperation = add ? 'source-over' : 'destination-out'; x.fillStyle = '#fff'; if (alpha) x.globalAlpha = alpha;
      for (var i = 0; i <= n; i++) { x.beginPath(); x.arc((a.x + dx * i / n) * MS, (a.y + dy * i / n) * MS, r * MS, 0, Math.PI * 2); x.fill(); }
      x.restore(); P.dirty = true; P.mdirty = true;
    }
    function pnFill(P, reg) { P.mx.save(); P.mx.globalCompositeOperation = 'source-over'; P.mx.globalAlpha = 1; P.mx.fillStyle = '#fff'; if (reg) P.mx.fillRect(reg[0] * MS, reg[1] * MS, reg[2] * MS, reg[3] * MS); else P.mx.fillRect(0, 0, MW, MH); P.mx.restore(); P.fade = 1; P.dirty = P.mdirty = true; }
    function pnClear(P) { P.mx.clearRect(0, 0, MW, MH); P.fade = 1; P.dirty = P.mdirty = true; }
    /* rub the panel along the last pointer segment: erase the active layers (wax paints in), and paint foam / water where they come from */
    function pnRub(s) {
      if (!pn.ok || !s.plast || !s.pcur) return;
      var a = clampS(s.plast), b = clampS(s.pcur), r = PR[st.tool] || 50, c = cur(), id = c && c.id;
      s.paths.forEach(function (o) { var L = o.L; if (!L.pl) return; var P = pn.L[L.pl]; pnStamp(P, a, b, r, L.add); if (!L.add) (P.d.ride || []).forEach(function (k) { pnStamp(pn.L[k], a, b, r, false); }); });
      if (st.tool === 'mitt' && s.paths.length) pnStamp(pn.L.foam, a, b, r * 0.9, true);
      if (st.tool === 'hose' && (id === 'rinse2' || id === 'rerinse')) pnStamp(pn.L.beads, a, b, r, true, 0.5);
      pnDraw();
    }
    /* a car grime layer was made: set its panel layer up to match */
    function pnMade(L) {
      var P = pn.L[L.pl]; if (!P) return;
      if (P.d.partial) pnPts(L, L.pts);
      if (L.id === 'water') pnFill(P);
      if (L.id === 'splash') pnFill(P, [0, 453, 1000, 147]);
      if ((L.id === 'suds' || L.id === 'suds2') && pnRem(P, true) < P.full * 0.35) pnFill(P, L.id === 'suds2' ? [0, 453, 1000, 147] : null);
      if (L.id === 'waxon') pn.haze = 0.5;
      pnDraw();
    }
    /* grime points added to the car (swirls from a dirty mitt or towel, water spots from the sun) show up in the same spot on the panel */
    function pnPts(L, pts) {
      if (!pn.ok || !L.pl) return; var P = pn.L[L.pl]; if (!P || !P.d.partial) return;
      pts.forEach(function (q) { var c = clampS(c2p(q.x, q.y)); pnStamp(P, c, c, Math.max(36, (q.r || 10) * 2.4), true); });
      pnDraw();
    }
    function pnScratch(x0, y0, x1, y1) {
      if (!pn.ok) return; var a = c2p(x0, y0), b = c2p(x1, y1), P = pn.L.scratch, x = P.cx;
      x.save(); x.strokeStyle = 'rgba(240,246,255,.9)'; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); x.restore();
      pnStamp(P, a, b, 10, true);
    }
    function pnStreaks() {
      if (!pn.ok) return; var P = pn.L.streaks, x = P.cx;
      x.save(); x.lineCap = 'round';
      for (var i = 0; i < 9; i++) { var sx = 80 + Math.random() * 840, sy = 50 + Math.random() * 200, len = 140 + Math.random() * 220; x.strokeStyle = 'rgba(236,240,244,' + (0.22 + Math.random() * 0.2).toFixed(2) + ')'; x.lineWidth = 6 + Math.random() * 10; x.beginPath(); x.moveTo(sx, sy); x.bezierCurveTo(sx + 10, sy + len * 0.3, sx - 10, sy + len * 0.6, sx + 4, sy + len); x.stroke(); }
      x.restore(); pnFill(P); pnFlash('#fff3c4', 900);
    }
    function pnFlash(color, dur) { if (!pn.ok) return; pn.flash = { color: color, t0: performance.now(), dur: dur }; pnDraw(); }
    function pnFinish(L) {
      if (!pn.ok || !L.pl) return; var P = pn.L[L.pl];
      if (L.add) { pnFill(P); return pnDraw(); }
      [P].concat((P.d.ride || []).map(function (k) { return pn.L[k]; })).forEach(function (Q) { if (RM) pnClear(Q); else pn.fades.push({ P: Q, t0: performance.now() }); });
      pnDraw();
    }
    function pnShow() {
      var c = cur(), on = pn.ok && (!!st.over || !!(c && PANEL_STEPS[c.id]));
      if (on !== pn.on) { pn.on = on; views.classList.toggle('two', on); }
      if (on) { pcap.textContent = st.over ? 'Close-up of the paint: clean and glossy' : 'Close-up of the paint: scrub here'; pnDraw(); }
    }
    function pnDraw() { if (!pn.ok || pn.raf) return; pn.raf = requestAnimationFrame(pnFrame); }
    function pnFrame(now) {
      pn.raf = 0; if (!pn.ok || !pn.on) return;
      var x = pn.ctx, more = false;
      pn.fades = pn.fades.filter(function (f) { var k = (now - f.t0) / 450; if (k >= 1) { pnClear(f.P); return false; } f.P.fade = 1 - Math.max(0, k); more = true; return true; });
      x.clearRect(0, 0, PW, PH); x.drawImage(SPR['paint-panel'], 0, 0, PW, PH);
      x.save(); rrPath(x, 30, 30, 940, 540, 35); x.clip();
      pn.order.forEach(function (P) {
        var al = (P.k === 'haze' ? pn.haze : 1) * P.fade; if (al <= 0) return;
        if (P.dirty) { var d = P.disp.getContext('2d'); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, PW, PH); d.drawImage(P.mask, 0, 0, PW, PH); d.globalCompositeOperation = 'source-in'; d.drawImage(P.content, 0, 0); d.globalCompositeOperation = 'source-over'; P.dirty = false; }
        x.globalAlpha = al; x.drawImage(P.disp, 0, 0); x.globalAlpha = 1;
      });
      if (pn.flash) { var k = (now - pn.flash.t0) / pn.flash.dur; if (k < 1) { x.globalAlpha = 0.45 * Math.sin(Math.PI * Math.max(0, k)); x.fillStyle = pn.flash.color; x.fillRect(0, 0, PW, PH); x.globalAlpha = 1; more = true; } else pn.flash = null; }
      x.restore();
      if (pn.sparkles && pnSparkles(x, now)) more = true;
      if (pnTool(x, now)) more = true;
      if (more) pnDraw();
    }
    function spr(x, n, px, py, ax, ay, s, rot) { var z = SZ[n]; x.save(); x.translate(px, py); if (rot) x.rotate(rot); x.drawImage(SPR[n], -ax * s, -ay * s, z[0] * s, z[1] * s); x.restore(); }
    function pnSparkles(x, now) {
      var t = now - pn.sparkles.t0, tw = !RM && t < 4000;
      pn.sparkles.pts.forEach(function (p, i) { var s = tw ? 0.2 + 0.35 * Math.max(0, Math.sin(t / 260 - i * 1.3)) : 0.42; x.drawImage(SPR.sparkle, p[0] - 100 * s, p[1] - 100 * s, 200 * s, 200 * s); });
      return tw;
    }
    /* the tool sprite at the pointer, held at its contact point (her anchors.json) */
    function pnTool(x, now) {
      var t = st.tool, p = pn.pp; if (!t || !p || st.over) return false;
      var r = PR[t] || 50, anim = false;
      x.save(); x.strokeStyle = 'rgba(255,207,51,.9)'; x.lineWidth = 3; if (x.setLineDash) x.setLineDash([10, 8]); x.beginPath(); x.arc(p.x, p.y, r, 0, Math.PI * 2); x.stroke(); x.restore();
      if (t === 'mitt') spr(x, 'wash-mitt', p.x, p.y, 150, 105, 0.44);
      else if (t === 'towel') spr(x, 'microfiber-towel', p.x, p.y, 150, 110, 0.44);
      else if (t === 'clay') spr(x, 'clay-bar', p.x, p.y, 150, 100, 0.38);
      else if (t === 'wax') spr(x, 'wax-applicator', p.x, p.y, 120, 85, 0.5);
      else if (t === 'hose' || t === 'lube') {
        var hose = t === 'hose', tip = { x: p.x - (hose ? 190 : 130), y: p.y - (hose ? 130 : 95) }, ang = Math.atan2(p.y - tip.y, p.x - tip.x), d = Math.hypot(p.x - tip.x, p.y - tip.y);
        if (pn.held) {
          var w = RM ? 0 : Math.sin(now / 45) * 0.1, k = d / 440, k2 = (hose ? 0.55 : 0.32) * (1 + w);
          x.save(); x.globalAlpha = hose ? 0.9 : 0.65; x.translate(tip.x, tip.y); x.rotate(ang); x.drawImage(SPR['water-spray'], -10 * k, -120 * k2, 450 * k, 240 * k2); x.restore();
          anim = !RM;
        }
        if (hose) spr(x, 'hose-nozzle', tip.x, tip.y, 306, 80, 0.5, ang); else spr(x, 'spray-bottle', tip.x, tip.y, 192, 50, 0.42);
      } else if (t === 'polisher') {
        var o = pn.held && !RM ? { x: Math.cos(now / 22) * 6, y: Math.sin(now / 22) * 6 } : { x: 0, y: 0 }, sp = (2 * r) / 240 * 1.02;
        spr(x, 'pad-polishing', p.x + o.x, p.y + o.y, 120, 50, sp);
        spr(x, 'polisher-body', p.x, p.y - 35 * sp, 140, 220, sp);
        x.save(); x.font = '800 22px system-ui, sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = '#0b0c1c'; x.fillStyle = '#fff';
        var ty = Math.min(586, p.y + 30 * sp + 30); x.strokeText('Polishing pad + polish', p.x, ty); x.fillText('Polishing pad + polish', p.x, ty); x.restore();
        anim = pn.held && !RM;
      }
      return anim;
    }
    function toPanel(ev) { var b = pcv.getBoundingClientRect(); return { x: (ev.clientX - b.left) / (b.width || 1) * PW, y: (ev.clientY - b.top) / (b.height || 1) * PH }; }

    /* ---------- layers ---------- */
    function layer(id, clip, draw, opts) {
      opts = opts || {};
      var m = mk('mask', { id: 'dc-m-' + id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1600, height: 900 }, st.defs);
      var base = mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: opts.add ? '#000' : '#fff' }, m);
      var er = mk('g', {}, m);
      var parent = opts.parent || st.groups[clip];
      var g = mk('g', { mask: 'url(#dc-m-' + id + ')' }, parent);
      var inner = mk('g', {}, g);
      var L = { id: id, g: g, inner: inner, base: base, er: er, add: !!opts.add, clean: false, pts: [] };
      L.pts = draw(inner) || [];
      L.pts.forEach(function (p) { p.r = p.r || 8; p.done = false; });
      st.L[id] = L;
      L.pl = PLMAP[id] || null; L.plBase = null;
      if (pn.ok && L.pl) pnMade(L);
      if (opts.snap) st.snap.push({ clip: clip, html: inner.innerHTML });
      return L;
    }
    function prog(L) { if (L.pl && pn.ok) return pnProg(L); if (!L.pts.length) return 1; var d = 0; L.pts.forEach(function (p) { if (p.done) d++; }); return d / L.pts.length; }
    function finish(L) {
      if (L.clean) return; L.clean = true; pnFinish(L);
      if (L.add) { L.base.setAttribute('fill', '#fff'); return; }
      if (!RM) L.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' });
      setTimeout(function () { L.g.setAttribute('opacity', 0); }, 460);
    }
    function addPts(L, pts) { pts.forEach(function (p) { p.done = false; p.r = p.r || 10; L.pts.push(p); }); pnPts(L, pts); }

    /* ---------- steps (course order) ---------- */
    var SAY = {
      shade: 'It’s a hot, sunny afternoon. Get ready to wash the car.',
      wheels: 'Start the wash. Which part of the car do you clean first?',
      rinse: 'Rinse the whole car to knock off loose dirt.',
      wash: 'Wash the body with the mitt: two-bucket method, top to bottom.',
      rinse2: 'Rinse all the soap off.',
      dry: 'Dry the car.',
      clay: 'The paint still feels rough: tar and tree sap are stuck on. Remove them.',
      polish: 'Fix the swirl marks, old water spots that etched into the clear coat, and dull, oxidized paint.',
      wax: 'Protect the paint: put a THIN coat of wax on the whole body.',
      haze: 'Let the wax dry to a haze…',
      buff: 'Buff the wax off.',
      glass: 'Last step: clean the windows.',
      resplash: 'Brake dust splashed on the clean paint. Wash those lower panels again.',
      rerinse: 'Rinse the soap off the lower panels.'
    };
    function makeSteps() {
      return [{ id: 'shade' }, { id: 'wheels', tool: 'wbrush', layers: ['bdust'] }, { id: 'rinse', tool: 'hose', layers: ['dust'] }, { id: 'wash', tool: 'mitt', layers: ['top', 'mud'] },
        { id: 'rinse2', tool: 'hose', layers: ['suds'] }, { id: 'dry', tool: 'towel', layers: ['water'] }, { id: 'clay', tool: 'clay', layers: ['bonded'] },
        { id: 'polish', tool: 'polisher', layers: ['swirl', 'spots', 'oxid'] }, { id: 'wax', tool: 'wax', layers: ['waxon'] }, { id: 'haze' },
        { id: 'buff', tool: 'towel', layers: ['waxoff'] }, { id: 'glass', tool: 'glass', layers: ['glass'] }];
    }
    function S(id) { return st.steps.filter(function (s) { return s.id === id; })[0]; }
    function idx(id) { return st.steps.indexOf(S(id)); }
    function cur() {
      for (var i = 0; i < st.steps.length; i++) { var s = st.steps[i]; if (s.done) continue; if (s.id === 'wheels' && st.deferred) continue; if (st.deferred && i >= idx('dry')) return S('wheels'); return s; }
      return null;
    }
    function enter() {
      var s = cur(); if (!s) return allDone();
      if (s.entered) return showStep(); s.entered = true;
      if (s.id === 'rinse2' && !st.L.suds) layer('suds', 'body', function (g) { return GRIME.suds(g, mk, inBody); });
      if (s.id === 'rerinse') layer('suds2', 'body', function (g) { return GRIME.suds(g, mk, inBody, true); });
      if (s.id === 'dry') layer('water', 'body', function (g) { return GRIME.water(g, mk, inBody); });
      if (s.id === 'wax') {
        var on = layer('waxon', 'body', function () { return GRIME.grid(inBody, 44, 210, 1410, 318, 650); }, { add: true });
        st.L.waxoff = null;
        var off = layer('waxoff', 'body', function (g) { st.hazeRect = GRIME.haze(g, mk); return GRIME.grid(inBody, 44, 210, 1410, 318, 650); }, { parent: on.inner });
        st.L.waxoff = off;
      }
      if (s.id === 'haze') {
        st.busy = true; setTool(null);
        say('<b>Wait for the wax to haze.</b> Wax goes on thin, dries to a light haze, and then you buff it off. Wiping it while it’s wet just smears it.', 'Wait for the wax to haze. Wax goes on thin, dries to a light haze, and then you buff it off.', '');
        var t0 = performance.now();
        (function h(now) { var k = Math.min(1, (now - t0) / 3500); pn.haze = 0.5 + 0.5 * k; pnDraw(); st.hazeRect.setAttribute('opacity', (0.32 + 0.33 * k).toFixed(2)); st.hazeRect.setAttribute('fill', k > 0.5 ? '#eef0f2' : '#ffffff'); showStats(); if (k < 1) return requestAnimationFrame(h); st.busy = false; s.done = true; say('<b>✓ Hazed.</b> Now buff it off.', 'Hazed. Now buff it off.', 'good'); enter(); })(t0);
      }
      showStep();
    }
    /* the YOUR TURN bar: one short thing to do now, and the glow on what to touch (teacher rule: always obvious) */
    var PICK = {
      shade: 'Hot sun! Pick what to do first, below the car.',
      wheels: 'Which part do you clean first? Pick a tool below.',
      rinse: 'Rinse off the loose dirt. Pick a tool below.',
      wash: 'Wash the body, two buckets, top to bottom. Pick a tool below.',
      rinse2: 'Rinse all the soap off. Pick a tool below.',
      dry: 'Dry the car. Pick a tool below.',
      clay: 'Tar and sap are stuck on. Pick a tool below.',
      polish: 'Fix the swirls, etched spots, and dull paint. Pick a tool below.',
      wax: 'Protect the paint with a thin coat. Pick a tool below.',
      buff: 'Buff the wax off. Pick a tool below.',
      glass: 'Last step: clean the windows. Pick a tool below.',
      resplash: 'Wash the splashed lower panels again. Pick a tool below.',
      rerinse: 'Rinse the soap off the lower panels. Pick a tool below.'
    };
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function trayBtns(ids) { return [].filter.call(tray.querySelectorAll('.dc-tool'), function (b) { return !b.disabled && (!ids || ids.indexOf(b.dataset.t) >= 0); }); }
    function turn() {
      var s = cur(), t = st.tool, where = pn.on && t !== 'wbrush' ? 'the close-up' : 'the car', area = pn.on && t !== 'wbrush' ? [pcv.parentNode] : [t === 'glass' ? winEl : bodyEl];
      if (st.over) return ['Read your results, or tap Do it again.', [document.getElementById('dcagain')]];
      if (st.dropOpen) return ['The clay bar fell! Pick what to do below.', [document.getElementById('dckeep'), document.getElementById('dctoss')]];
      if (s && s.id === 'haze') return ['Wait for the wax to dry to a haze…', []];
      if (!t) {
        if (s && s.id === 'wheels' && st.deferred) return ['Clean the wheels before you dry. Pick a tool below.', trayBtns()];
        return [s ? PICK[s.id] : 'Done!', trayBtns()];
      }
      if (t === 'wbrush') return ['Scrub both wheels: drag back and forth over them.', [st.wheelsG]];
      if (t === 'hose') return ['Spray: drag the hose back and forth over ' + where + '.', area];
      if (t === 'mitt') {
        if (st.soap <= 0) return ['Dip the mitt: tap a bucket below.', trayBtns(['soapb', 'rinseb'])];
        if (st.dirt >= 1) return ['The mitt is full of grit. Tap a bucket below.', trayBtns(['soapb', 'rinseb'])];
        return ['Scrub: drag the mitt back and forth over ' + where + '.', area];
      }
      if (t === 'towel') return ['Wipe: drag the towel back and forth over ' + where + '.', area];
      if (t === 'lube') return ['Spray: drag over ' + where + ', then tap Clay bar below.', area.concat(trayBtns(['clay']))];
      if (t === 'clay') {
        if (st.lube <= 0 && st.lubeEver) return ['Out of lube! Tap Clay lubricant below.', trayBtns(['lube'])];
        return ['Scrub: drag the clay bar over ' + where + '.', area];
      }
      if (t === 'polisher') return ['Polish: drag the polisher over ' + where + '.', area];
      if (t === 'wax') return ['Spread a thin coat: drag the wax over ' + where + '.', area];
      if (t === 'glass') return ['Clean: drag back and forth over the windows.', [winEl]];
      return ['Drag the tool over ' + where + '.', area];
    }
    function showStep() {
      if (!st) return; pnShow();
      var r = turn(), m = r[0], sv = scrubVerb();
      scrubBtn.hidden = !sv; if (sv && !auto) scrubBtn.textContent = '✋ ' + sv + ' it';
      if (sv && /drag/.test(m)) { m = m.replace(/\.$/, '') + ', or tap ' + sv + ' it.'; r[1] = (r[1] || []).concat([scrubBtn]); }
      if (stepEl.getAttribute('data-m') !== m) { stepEl.setAttribute('data-m', m); stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); }
      nextOn(r[1]); showStats();
    }
    function stepProg(s) { if (!s || !s.layers) return null; var t = 0, d = 0; s.layers.forEach(function (id) { var L = st.L[id]; if (!L) return; if (L.pl && pn.ok) { t += 1; d += prog(L); return; } t += L.pts.length; L.pts.forEach(function (p) { if (p.done) d++; }); }); return t ? d / t : 1; }
    function meter(v, color) { return '<span class="dc-meter"><i style="width:' + Math.round(Math.max(0, Math.min(1, v)) * 100) + '%;background:' + color + '"></i></span>'; }
    function showStats() {
      var s = cur(), p = stepProg(s), h = '<span>Mistakes: ' + st.mistakes + '</span>';
      if (p !== null) h += '<span>This step: ' + Math.round(Math.min(1, p / 0.9) * 100) + '%</span>';
      if (st.tool === 'mitt') h += '<span>🧤 soap' + meter(st.soap, '#7cc6ff') + ' grit' + meter(st.dirt, '#b5651d') + '</span>';
      if (st.tool === 'clay' || st.tool === 'lube') h += '<span>lube' + meter(st.lube, '#7cc6ff') + '</span>';
      stats.innerHTML = h;
    }
    function checkStep() {
      [cur(), st.deferred ? S('wheels') : null].forEach(function (s) {
        if (!s || !s.layers || s.done) return;
        s.layers.forEach(function (id) { var L = st.L[id]; if (L && !L.clean && prog(L) >= 0.9) finish(L); });
        /* keep the car in step with the panel: its grime fades as the panel gets cleaned */
        if (pn.ok) s.layers.forEach(function (id) { var L = st.L[id]; if (L && L.pl && !L.add && !L.clean && L.plBase != null) L.inner.setAttribute('opacity', (1 - 0.7 * prog(L)).toFixed(2)); });
        if (s.layers.every(function (id) { return st.L[id] && st.L[id].clean; })) stepDone(s);
      });
    }
    var GOOD = {
      wheels: 'Wheels first: they are the dirtiest part, so their grime can’t splash onto a clean body.',
      rinse: 'Rinsed. The loose grit is gone, so the mitt won’t rub it into the paint.',
      wash: 'Washed, top to bottom. The dirtiest part (the bottom) was last.',
      rinse2: 'Soap rinsed off.',
      dry: 'Dried with clean microfiber. No water spots.',
      clay: 'Clayed. The paint feels smooth as glass now.',
      polish: 'Polished. Polish is a fine abrasive: it took off a tiny layer of clear coat with the swirls, etched spots, and dull oxidation.',
      wax: 'Wax is on, thin and even.',
      buff: 'Buffed. Wax protects the paint and makes water bead up.',
      glass: 'Glass is clean, and it was last, so nothing dripped on it.',
      resplash: 'Lower panels washed again.',
      rerinse: 'Rinsed.'
    };
    function stepDone(s) {
      s.done = true; setTool(null); sfx.clip();
      var g = s.id === 'wheels' && st.deferred ? 'Wheels clean.' : GOOD[s.id];
      say('<b>✓</b> ' + g, g, 'good');
      if (s.id === 'wash' && !S('wheels').done) st.washedFirst = true;
      if (s.id === 'wheels' && st.deferred) {
        st.deferred = false;
        if (S('wash').done) return splash();
      }
      enter();
    }
    function splash() {
      layer('splash', 'body', function (g) { return GRIME.splash(g, mk, inBody); });
      var at = 0; for (var i = 0; i < st.steps.length; i++) if (!st.steps[i].done) { at = i; break; }
      var add = [{ id: 'resplash', tool: 'mitt', layers: ['splash'] }];
      if (S('rinse2').done) add.push({ id: 'rerinse', tool: 'hose', layers: ['suds2'] });
      st.steps.splice.apply(st.steps, [at, 0].concat(add));
      if (!RM) st.L.splash.g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
      bad('Splash!', 'You cleaned the wheels AFTER the body. Spraying and scrubbing the wheels splashed brake dust and dirty water right back onto the clean paint.', 'Do the wheels and tires FIRST. Now wash the splashed lower panels again.',
        'Splash! You cleaned the wheels after the body, so brake dust splashed back onto the clean paint. Do the wheels first. Now wash the lower panels again.');
      enter();
    }

    /* ---------- tool picking ---------- */
    var WET = { hose: 1, mitt: 1, wbrush: 1, soapb: 1, rinseb: 1, dish: 1 };
    function nextFor(t) { if (t === 'lube') t = 'clay'; var c = cur(), ci = st.steps.indexOf(c); for (var i = ci; i < st.steps.length; i++) { var s = st.steps[i]; if (!s.done && s.tool === t) return s; } return null; }
    function done(id) { var s = S(id); return s && s.done; }
    function early(t) {
      var c = cur().id;
      if (t === 'mitt') return ['Rinse first.', 'The hose knocks off loose dirt and grit, so the mitt doesn’t grind it into the paint.', 'Rinse the whole car with the hose.'];
      if (t === 'hose') return ['Not yet.', c === 'wash' ? 'Wash first, then rinse the soap off.' : 'The car is already rinsed.', SAY[c]];
      if (t === 'towel') {
        if (c === 'rinse2') return ['Rinse first.', 'There is still soap on the car. Dried-on soap leaves streaks.', 'Rinse the soap off with the hose.'];
        return ['Not yet.', 'You use the microfiber towel to buff the wax off after it hazes.', SAY[c]];
      }
      if (t === 'clay' || t === 'lube') {
        if (!done('wash')) return ['Wash first.', 'Clay grabs any loose dirt on the paint and grinds it in. Clay only a clean car.', 'Order: wash, dry, clay, polish, wax.'];
        return ['Dry it first.', 'For your class: your teacher says dry the car, then clay it, so you can see and feel what’s still stuck on. On a real car: some detailers clay while the car is still wet, using clay lube.', 'Order: wash, dry, clay, polish, wax.'];
      }
      if (t === 'polisher') {
        if (!done('wash')) return ['Wash first!', 'Polishing a dirty car grinds the dirt into the paint and makes more scratches.', 'Order: wash, clay, polish, wax.'];
        return ['Clay first.', 'The polisher would drag the stuck-on tar and sap across the paint and scratch it.', 'Order: wash, clay, polish, wax.'];
      }
      if (t === 'wax') {
        if (!done('clay')) return ['Wax over contaminants!', 'Wax would seal the tar, sap and grime onto the paint. Then you would have to strip the wax off to clay and polish.', 'Order: wash, clay, polish, THEN wax.'];
        return ['Polish first.', 'Polish corrects, wax protects. Polishing after waxing would cut the fresh wax right off.', 'Polish the swirls, etched spots, and dull paint first.'];
      }
      if (t === 'glass') return ['Glass is last.', 'Do the glass at the end, so drips, polish dust and wax don’t land on clean glass.', SAY[c]];
      if (t === 'wbrush') return ['Not now.', 'The wheels are already clean.', SAY[c]];
      return ['Not yet.', '', SAY[c]];
    }
    function setTool(t) {
      st.tool = t; st.dmgOnce = false; st.dryScrub = false;
      [].forEach.call(tray.querySelectorAll('.dc-tool'), function (b) { b.classList.toggle('on', b.dataset.t === t); });
      svg.classList.toggle('dc-scrub', !!t);
      if (st.cursor) st.cursor.setAttribute('r', t && TNAME[t].r ? TNAME[t].r : 0);
      pnDraw(); showStep();
    }
    function pick(t) {
      var c = cur();
      if (st.busy && c && c.id === 'haze') return say('Wait: the wax is still drying to a haze.', 'Wait: the wax is still drying.', '');
      if (st.busy || st.over) return;
      F.audio(); ui.stopTalk();
      if (t === 'shade') {
        if (st.shade) return say('The car is already in the shade.', 'The car is already in the shade.', '');
        st.shade = true; S('shade').done = true; tray.querySelector('[data-t="shade"]').disabled = true;
        st.shadeEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'forwards' }); st.sun.setAttribute('opacity', 0.35);
        say('<b>✓ In the shade, on a cool surface.</b> In hot sun, water and soap dry on the paint before you can rinse them, and leave spots.', 'In the shade, on a cool surface. In hot sun, water and soap dry before you can rinse them, and leave spots.', 'good');
        return enter();
      }
      if (t === 'dish') {
        st.mistakes++; showStats();
        var dull = mk('path', { d: BODY, fill: '#9aa3ad', opacity: 0 }, st.fx);
        dull.animate([{ opacity: 0 }, { opacity: 0.45, offset: 0.3 }, { opacity: 0.45, offset: 0.7 }, { opacity: 0 }], { duration: 2400, fill: 'forwards' }); setTimeout(function () { dull.remove(); }, 2500);
        lbl(810, 280, 'Wax stripped!'); pnFlash('#9aa3ad', 2400);
        return say('<b>✗ Not dish soap!</b> Dish soap is made to cut grease. On a car it strips the wax off and dries out rubber and plastic trim. <div class="rightans">Use car wash soap in the soap bucket.</div>', 'Not dish soap! It strips the wax and dries out rubber and plastic. Use car wash soap.', 'bad');
      }
      if (t === 'bath') {
        st.mistakes++; showStats();
        var pts = []; for (var i = 0; i < 4; i++) { var x0 = 300 + Math.random() * 900, y0 = 450 + Math.random() * 150; scratchLine(x0, y0, x0 + 120, y0 + 10); pts.push(1); }
        for (var j = 0; j < 30; j++) mk('circle', { cx: 260 + Math.random() * 1100, cy: 340 + Math.random() * 300, r: 2, fill: '#f7e6ee' }, st.L.swirl.inner);
        lbl(810, 280, 'Lint + scratches');
        return say('<b>✗ Not a bath towel.</b> Bath towels are rough on clear coat: they leave lint and fine scratches. <div class="rightans">Dry and buff with clean microfiber towels.</div>', 'Not a bath towel. They leave lint and fine scratches. Dry and buff with clean microfiber.', 'bad');
      }
      if (!st.shade && WET[t]) return sun();
      if (!st.shade) return say('Get the car ready first. ' + SAY.shade, 'Get the car ready first.', '');
      if (TNAME[t].bucket) return bucket(t);
      if (t === st.tool) return;
      if (t === 'wbrush' && st.deferred) { setTool(t); return say('Wheel cleaner + brush. Scrub both wheels.', 'Scrub both wheels.', ''); }
      if (c && c.tool === t) {
        setTool(t);
        if (t === 'mitt' && st.soap <= 0) say('Wash mitt picked up. Dip it in a bucket first (tap the bucket in the tray).', 'Dip the mitt in a bucket first.', '');
        else if (t === 'clay' && st.lube <= 0) say('Clay bar ready. Scrub gently.', 'Clay bar ready. Scrub gently.', '');
        else fb.innerHTML = '<div class="msg">' + ui.esc(TNAME[t].name) + ' ready. Drag back and forth over ' + (t === 'wbrush' ? 'both wheels' : t === 'glass' ? 'the windows' : pn.on ? 'the close-up' : 'the car') + ' to scrub.</div>';
        return;
      }
      if (c && c.id === 'clay' && t === 'lube') { setTool(t); return say('Spray the clay lubricant: drag over the paint.', 'Spray the clay lubricant over the paint.', ''); }
      if (c && c.id === 'wheels' && t === 'hose') { st.deferred = true; setTool(t); showStep(); fb.innerHTML = '<div class="msg">Hose ready. Drag over the car to rinse it.</div>'; return; }
      if (t === 'towel' && !(done('wash') || (st.L.top.clean && st.L.mud.clean)) ) { setTool(t); st.dryScrub = true; return fb.innerHTML = '<div class="msg">Microfiber towel ready.</div>'; }
      if (st.deferred && c && c.id === 'wheels') return say('The wheels are still dirty. Clean them before you dry the car.', 'The wheels are still dirty. Clean them before you dry the car.', '');
      var nf = nextFor(t);
      if (!nf) return say('You’re done with that tool. ' + ui.esc(SAY[c.id]), 'You’re done with that tool. ' + SAY[c.id], '');
      var e = early(t);
      bad(e[0], e[1], 'Next: ' + e[2], e[0] + ' ' + e[1] + ' Next: ' + e[2]);
      if (t === 'polisher' && !done('wash')) { for (var k = 0; k < 3; k++) { var sx = 320 + Math.random() * 800, sy = 380 + Math.random() * 220; scratchLine(sx, sy, sx + 110, sy + 8); } lbl(810, 280, 'Scratch!'); }
    }
    function sun() {
      st.mistakes++; showStats(); setTool(null);
      var g = mk('g', {}, st.L.spots.inner), pts = GRIME.spots(g, mk, inBody, 18, 640);
      addPts(st.L.spots, pts);
      if (!RM) [].forEach.call(g.children, function (c, i) { c.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 400, delay: i * 40, fill: 'backwards' }); });
      for (var i = 0; i < 6; i++) { var w = mk('path', { d: 'M ' + (380 + i * 170) + ' 300 q 12 -20 0 -40 q -12 -20 0 -40', stroke: '#fff', 'stroke-width': 4, fill: 'none', opacity: 0 }, st.fx); w.animate([{ opacity: 0, transform: 'translateY(0)' }, { opacity: 0.7, offset: 0.3 }, { opacity: 0, transform: 'translateY(-40px)' }], { duration: 1600, delay: i * 90 }); setTimeout(function (el) { return function () { el.remove(); }; }(w), 2000); }
      lbl(810, 260, 'Sizzle! Spots baked on'); pnStreaks();
      F.noise(0.8, 0.12, 5000);
      say('<b>✗ Too hot!</b> The paint is hot in the sun. Water dries in seconds and leaves <b>water spots</b> (minerals) baked onto the paint. Fresh spots usually come off with another wash and a microfiber dry, but spots baked on in hot sun can etch into the clear coat, and those need polishing. <div class="rightans">Wash in the shade, on a cool surface: tap “Park in the shade” first.</div>',
        'Too hot! In the sun, water dries in seconds and leaves water spots baked onto the paint. Fresh spots usually come off with another wash and a microfiber dry, but spots baked on in hot sun can etch into the clear coat, and those need polishing. Wash in the shade, on a cool surface.', 'bad');
    }
    function bucket(t) {
      if (st.tool !== 'mitt') return say('Pick up the wash mitt first, then dip it in a bucket.', 'Pick up the wash mitt first, then dip it in a bucket.', '');
      if (t === 'rinseb') {
        st.dirt = 0; st.soap = 0; st.dirtyWarned = false; st.fullNote = false; F.noise(0.4, 0.15, 1500); showStep();
        return say('<b>✓ Rinsed the mitt</b> in the plain-water bucket. The grit sinks to the bottom of this bucket, not into your soap. Now load it with soap.', 'Rinsed the mitt in the plain water bucket. Now load it with soap.', 'good');
      }
      if (st.dirt > 0.35) {
        return bad('Dirty mitt in the soap!', 'Now the grit from the car is in your clean soap, and it goes right back on the paint.', 'Two-bucket method: rinse the mitt in the PLAIN WATER bucket first, then dip it in the soap.', 'Dirty mitt in the soap! Now grit is in your soap. Rinse the mitt in the plain water bucket first, then dip it in the soap.');
      }
      st.soap = 1; st.dryWarned = false; F.noise(0.4, 0.12, 1200); showStep();
      say('<b>✓ Soapy mitt.</b> Car wash soap is gentle and leaves the wax alone. Scrub the car, top first.', 'Soapy mitt. Scrub the car, top first.', 'good');
    }

    /* ---------- scrubbing ---------- */
    function activeLayers() {
      var c = cur(), t = st.tool, out = [];
      if (!c || !t) return out;
      if (t === 'wbrush' && st.deferred) return [st.L.bdust];
      if (c.tool !== t) return out;
      c.layers.forEach(function (id) {
        var L = st.L[id]; if (!L || L.clean) return;
        if (id === 'mud' && prog(st.L.top) < 0.85) return;
        out.push(L);
      });
      return out;
    }
    function scratchLine(x0, y0, x1, y1) { pnScratch(x0, y0, x1, y1); mk('path', { d: 'M ' + x0 + ' ' + y0 + ' L ' + x1 + ' ' + y1, stroke: '#eaf2ff', 'stroke-width': 1.6, opacity: 0.7, fill: 'none' }, st.L.swirl.inner); addPts(st.L.swirl, [{ x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: 20 }]); }
    function swirlAt(x, y) { for (var i = 0; i < 3; i++) mk('circle', { cx: x + F.rnd(-10, 10), cy: y + F.rnd(-10, 10), r: F.rnd(8, 22), fill: 'none', stroke: '#eaf2ff', 'stroke-width': 1.4, opacity: 0.6, 'stroke-dasharray': '14 8' }, st.L.swirl.inner); addPts(st.L.swirl, [{ x: x, y: y, r: 22 }]); }
    function strokeStart(p) {
      st.stroke = { last: p, paths: [] };
      activeLayers().forEach(function (L) {
        var el = mk('path', { d: 'M ' + p.x.toFixed(0) + ' ' + p.y.toFixed(0) + ' l .1 0', stroke: L.add ? '#fff' : '#000', 'stroke-width': TNAME[st.tool].r * 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, L.er);
        st.stroke.paths.push({ L: L, el: el, d: el.getAttribute('d') });
      });
      mark(p);
    }
    function mark(p) {
      var r = TNAME[st.tool].r, n = 0;
      st.stroke.paths.forEach(function (o) { o.L.pts.forEach(function (q) { if (!q.done && Math.hypot(q.x - p.x, q.y - p.y) < r + q.r * 0.6) { q.done = true; n++; } }); });
      if (st.tool === 'mitt' && n) {
        st.dirt = Math.min(1, st.dirt + n / 38); st.soap = Math.max(0, st.soap - n / 60);
        if (st.dirt >= 0.7 && !st.fullNote) { st.fullNote = true; say('Your mitt is getting full of grit. Time to rinse it (two-bucket method).', 'Your mitt is getting full of grit. Time to rinse it.', ''); }
      }
      return n;
    }
    function strokeMove(p) {
      var s = st.stroke, seg = Math.hypot(p.x - s.last.x, p.y - s.last.y);
      if (seg < 7) return;
      var t = st.tool, onPaint = !!s.panel || (inBody(p.x, p.y) && !inWin(p.x, p.y));
      /* misuse that damages the paint */
      if (t === 'wbrush' && onPaint) { scratchLine(s.last.x, s.last.y, p.x, p.y); if (!st.dmgOnce) { st.dmgOnce = true; bad('Scratches!', 'That wheel brush is full of brake dust and grit. On the paint, it scratches the clear coat.', 'Keep wheel tools for the wheels only.', 'Scratches! The wheel brush is full of brake dust and grit. Keep wheel tools for the wheels only.'); } s.last = p; return; }
      if (t === 'towel' && st.dryScrub && onPaint) {
        swirlAt(p.x, p.y);
        if (!st.dmgOnce) { st.dmgOnce = true; bad('Swirl marks!', 'Rubbing a dirty car with a dry towel drags the grit across the paint and leaves swirl marks.', 'Wash and rinse first. Only dry a clean, wet car.', 'Swirl marks! Rubbing a dirty car with a dry towel drags grit across the paint. Wash first, then dry.'); setTimeout(function () { setTool(null); st.dryScrub = false; }, 50); }
        s.last = p; return;
      }
      if (t === 'mitt' && onPaint) {
        if (st.soap <= 0) { if (!st.dryWarned) { st.dryWarned = true; say('The mitt is dry. Dip it in the <b>soap bucket</b> (tap it in the tray).', 'The mitt is dry. Dip it in the soap bucket.', ''); } s.last = p; return; }
        if (st.dirt >= 1) {
          swirlAt(p.x, p.y);
          if (!st.dirtyWarned) { st.dirtyWarned = true; bad('The mitt is full of grit!', 'Scrubbing with a dirty mitt rubs that grit into the paint and makes swirl marks.', 'Two-bucket method: rinse the mitt in the PLAIN WATER bucket, then load it in the SOAP bucket.', 'The mitt is full of grit and is scratching the paint. Rinse it in the plain water bucket, then load it in the soap bucket.'); }
          s.last = p; return;
        }
        st.soap = Math.max(0, st.soap - seg / 30000);
        if (cur().id === 'wash' && p.y > 578 && prog(st.L.top) < 0.85 && !st.L.mud.clean && !st.bottomWarned) {
          st.bottomWarned = true;
          bad('Top to bottom!', 'The bottom of the car is the dirtiest. Start there and your mitt carries that grit up onto the rest of the paint, and dirty water runs down over the parts you already washed.', 'Wash the roof, hood, trunk and upper panels first. The bottom comes last.', 'Top to bottom! The bottom is the dirtiest. Wash the top first; the bottom comes last.');
        }
        if (!RM && Math.random() < 0.4) { var b = mk('circle', { cx: p.x + F.rnd(-30, 30), cy: p.y + F.rnd(-20, 20), r: F.rnd(5, 11), fill: '#fff', opacity: 0.8 }, st.fx); b.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 1400, fill: 'forwards' }); setTimeout(function () { b.remove(); }, 1500); }
      }
      if (t === 'lube') { st.lubeEver = true; st.outNote = false; st.lube = Math.min(1, st.lube + seg / 700); if (!RM) { var d = mk('circle', { cx: p.x + F.rnd(-40, 40), cy: p.y + F.rnd(-30, 30), r: 4, fill: '#bfe3ff', opacity: 0.9 }, st.fx); d.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }); setTimeout(function () { d.remove(); }, 950); } if (Math.random() < 0.15) F.noise(0.08, 0.05, 6000); showStats(); s.last = p; return; }
      if (t === 'clay' && onPaint) {
        if (st.lube <= 0 && !st.lubeEver) {
          scratchLine(s.last.x, s.last.y, p.x, p.y);
          if (!st.dmgOnce) { st.dmgOnce = true; bad('No lube!', 'Dry clay sticks and drags across the paint and leaves marks (marring).', 'Spray clay lubricant first, then glide the clay. Don’t press hard.', 'No lube! Dry clay drags and mars the paint. Spray clay lubricant first, then glide.'); }
          st.stroke = null; return;   /* stop the stroke: no dry clay on paint */
        }
        if (st.lube <= 0) { if (!st.outNote) { st.outNote = true; say('The clay is starting to drag: out of lube. Spray more clay lubricant.', 'Out of lube. Spray more clay lubricant.', ''); } s.last = p; return; }
        st.lube = Math.max(0, st.lube - seg / 12000);
      }
      if (t === 'hose' && !RM) { for (var i = 0; i < 3; i++) { var w = mk('line', { x1: p.x, y1: p.y - 40, x2: p.x + F.rnd(-20, 20), y2: p.y + F.rnd(-10, 10), stroke: '#9fd6ff', 'stroke-width': 3, opacity: 0.8 }, st.fx); w.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }); setTimeout(function (el) { return function () { el.remove(); }; }(w), 420); } }
      if (Math.random() < 0.2) F.noise(0.06, t === 'polisher' ? 0.1 : 0.05, t === 'polisher' ? 600 : 2500);
      if (s.panel) pnRub(s);
      s.paths.forEach(function (o) { o.d += ' L ' + p.x.toFixed(0) + ' ' + p.y.toFixed(0); o.el.setAttribute('d', o.d); });
      s.last = p; mark(p);
      if (t === 'clay' && !st.dropAsked && prog(st.L.bonded) > 0.45) return dropClay();
      checkStep(); showStats();
    }
    function dropClay() {
      st.dropAsked = true; st.busy = true; st.stroke = null; setTool(null); F.tone(220, 0.15, 0.2, 'triangle');
      lbl(810, 280, 'Oops! Dropped the clay');
      fb.innerHTML = '<div class="msg"><b>Oops! The clay bar slipped and fell on the ground.</b> What do you do?</div>' + ui.sayBtn('Oops! The clay bar fell on the ground. What do you do?', 'Read') +
        '<div class="dc-choice"><button class="btn" id="dckeep">Brush it off and keep going</button><button class="btn" id="dctoss">Throw it away and use a fresh piece</button></div>';
      st.dropOpen = true; showStep();
      document.getElementById('dctoss').onclick = function () { st.busy = false; st.dropOpen = false; say('<b>✓ Right.</b> A dropped clay bar picks up grit that you can’t get out, and that grit would scratch the paint. Always toss it.', 'Right. A dropped clay bar picks up grit that would scratch the paint. Always toss it.', 'good'); showStep(); };
      document.getElementById('dckeep').onclick = function () {
        st.busy = false; st.dropOpen = false; for (var i = 0; i < 5; i++) { var x = 320 + Math.random() * 900, y = 470 + Math.random() * 150; scratchLine(x, y, x + 90, y + 6); }
        lbl(810, 280, 'Scratch!');
        bad('Scratched!', 'Grit from the ground is stuck inside the clay. You can’t brush it out, and now it’s scratching the paint.', 'If you drop the clay bar, throw it away and use a fresh piece.', 'Scratched! Grit from the ground is stuck in the clay. If you drop the clay bar, throw it away.');
        showStep();
      };
    }

    /* ---------- the end ---------- */
    function allDone() {
      st.over = true; setTool(null); showStep();
      var gl = mk('g', { 'clip-path': 'url(#dccbody)' }, st.fx);
      mk('path', { d: BODY, fill: '#fff', opacity: 0.08 }, gl);
      var band = mk('rect', { x: -400, y: 280, width: 260, height: 420, fill: 'url(#dcgleam)', transform: 'skewX(-20)' }, gl);
      if (!RM) band.animate([{ transform: 'skewX(-20deg) translateX(0)' }, { transform: 'skewX(-20deg) translateX(2300px)' }], { duration: 1800, iterations: 2, easing: 'ease-in-out' });
      if (pn.ok) { pn.sparkles = { t0: performance.now(), pts: [[250, 165], [720, 290], [470, 470], [860, 150]] }; pnDraw(); }
      [[700, 320], [1240, 470], [400, 500], [960, 560], [1380, 520]].forEach(function (s, i) {
        var star = pn.ok ? mk('image', { href: PIMG + 'sparkle.png', x: s[0] - 34, y: s[1] - 34, width: 68, height: 68 }, st.fx) : mk('path', { d: 'M ' + s[0] + ' ' + (s[1] - 22) + ' L ' + (s[0] + 5) + ' ' + (s[1] - 5) + ' L ' + (s[0] + 22) + ' ' + s[1] + ' L ' + (s[0] + 5) + ' ' + (s[1] + 5) + ' L ' + s[0] + ' ' + (s[1] + 22) + ' L ' + (s[0] - 5) + ' ' + (s[1] + 5) + ' L ' + (s[0] - 22) + ' ' + s[1] + ' L ' + (s[0] - 5) + ' ' + (s[1] - 5) + ' Z', fill: '#fff' }, st.fx);
        if (!RM) star.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.2)' }], { duration: 1200, delay: 300 + i * 250, iterations: 2, fill: 'both' }); else star.setAttribute('opacity', 0.8);
        star.style.transformBox = 'fill-box'; star.style.transformOrigin = 'center';
      });
      F.tone(1320, 0.3, 0.12); setTimeout(function () { F.tone(1760, 0.4, 0.1); }, 160);
      var pct = Math.max(0, 100 - st.mistakes * 8);
      ui.setBest('sim:detailcar', pct); if (!st.mistakes) ui.confetti();
      var rec = 'Park in the shade on a cool surface. Wheels and tires first. Rinse. Wash with car soap and two buckets, top to bottom. Rinse. Dry with microfiber. Clay bar with lubricant. Polish with a DA polisher. Wax on thin, let it haze, buff it off with microfiber. Glass last. (The interior and engine bay are separate jobs.)';
      say('<b>🎉 It shines!</b> Mistakes: ' + st.mistakes + '. <div class="rightans"><b>The order:</b> ' + rec + ' Remember: polish <b>corrects</b>, wax <b>protects</b>.</div>', 'It shines! Mistakes: ' + st.mistakes + '. The order: ' + rec + ' Polish corrects, wax protects.', 'good');
      act.innerHTML = '<button class="btn primary" id="dcagain">Do it again</button>';
      document.getElementById('dcagain').onclick = reset;
      showStep();
      beforeAfter();
    }
    function beforeAfter() {
      baBox.innerHTML = '<div class="dc-ba"><b>Before and after:</b> slide to compare. ' + ui.sayBtn('Before and after. Slide to compare.') + '<div class="simwrap"><svg class="sim" id="dcbasvg" viewBox="0 0 1600 900" aria-label="Before and after"></svg></div><input type="range" id="dcbar" min="0" max="1600" value="800" aria-label="Before and after slider"></div>';
      var s2 = document.getElementById('dcbasvg'), d = mk('defs', {}, s2);
      function m2(tag, a, p) { return mk(tag, a, p); }
      CAR.defs(d, 'dca'); CAR.defs(d, 'dcb');
      d.innerHTML += '<clipPath id="dcbacut"><rect id="dcbarect" x="0" y="0" width="800" height="900"/></clipPath>';
      var after = mk('g', {}, s2); CAR.scene(after, 'dca', m2); CAR.body(after, 'dca', m2);
      var gl = mk('g', { 'clip-path': 'url(#dcacbody)' }, after); mk('path', { d: 'M 230 470 Q 700 380 1400 500 L 1400 520 Q 700 410 230 500 Z', fill: '#fff', opacity: 0.25 }, gl);
      CAR.windows(after, 'dca', m2); CAR.wheels(after, 'dca', m2);
      var before = mk('g', { 'clip-path': 'url(#dcbacut)' }, s2); CAR.scene(before, 'dcb', m2); CAR.body(before, 'dcb', m2);
      var gb = mk('g', { 'clip-path': 'url(#dcbcbody)' }, before); st.snap.filter(function (x) { return x.clip === 'body'; }).forEach(function (x) { mk('g', {}, gb).innerHTML = x.html.replace(/#dcblur/g, '#dcbblur'); });
      CAR.windows(before, 'dcb', m2);
      var gw = mk('g', { 'clip-path': 'url(#dcbcwin)' }, before); st.snap.filter(function (x) { return x.clip === 'win'; }).forEach(function (x) { mk('g', {}, gw).innerHTML = x.html; });
      CAR.wheels(before, 'dcb', m2);
      var gwh = mk('g', { 'clip-path': 'url(#dcbcwheel)' }, before); st.snap.filter(function (x) { return x.clip === 'wheel'; }).forEach(function (x) { mk('g', {}, gwh).innerHTML = x.html; });
      var line = mk('line', { x1: 800, y1: 0, x2: 800, y2: 900, stroke: '#fff', 'stroke-width': 6 }, s2);
      var tb = mk('text', { x: 40, y: 70, class: 'dc-lbl', 'text-anchor': 'start' }, s2); tb.textContent = 'BEFORE';
      var ta = mk('text', { x: 1560, y: 70, class: 'dc-lbl', 'text-anchor': 'end' }, s2); ta.textContent = 'AFTER';
      var bar = document.getElementById('dcbar'), rect = s2.querySelector('#dcbarect');
      function set(v) { rect.setAttribute('width', v); line.setAttribute('x1', v); line.setAttribute('x2', v); }
      bar.oninput = function () { set(+bar.value); };
      var dragging = false;
      function at(ev) { var p = s2.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; var q = p.matrixTransform(s2.getScreenCTM().inverse()); var v = Math.max(0, Math.min(1600, q.x)); bar.value = v; set(v); }
      s2.addEventListener('pointerdown', function (e) { dragging = true; s2.setPointerCapture(e.pointerId); at(e); });
      s2.addEventListener('pointermove', function (e) { if (dragging) at(e); });
      s2.addEventListener('pointerup', function () { dragging = false; });
    }

    /* ---------- set up ---------- */
    function reset() {
      ui.stopTalk(); svg.innerHTML = ''; fb.innerHTML = ''; act.innerHTML = ''; baBox.innerHTML = '';
      st = { mistakes: 0, L: {}, snap: [], steps: makeSteps(), tool: null, soap: 0, dirt: 0, lube: 0, shade: false, deferred: false, groups: {} };
      pnInit();
      st.defs = mk('defs', {}, svg); CAR.defs(st.defs, 'dc');
      var sc = mk('g', {}, svg); CAR.scene(sc, 'dc', mk);
      st.sun = mk('g', {}, svg); mk('circle', { cx: 1470, cy: 100, r: 56, fill: '#ffd43b' }, st.sun);
      for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; mk('line', { x1: 1470 + 70 * Math.cos(a), y1: 100 + 70 * Math.sin(a), x2: 1470 + 98 * Math.cos(a), y2: 100 + 98 * Math.sin(a), stroke: '#ffd43b', 'stroke-width': 7, 'stroke-linecap': 'round' }, st.sun); }
      var carG = mk('g', {}, svg);
      bodyEl = CAR.body(carG, 'dc', mk);
      st.groups.body = mk('g', { 'clip-path': 'url(#dccbody)' }, carG);
      winEl = CAR.windows(carG, 'dc', mk);
      st.groups.win = mk('g', { 'clip-path': 'url(#dccwin)' }, carG);
      st.wheelsG = mk('g', {}, carG); CAR.wheels(st.wheelsG, 'dc', mk);
      st.groups.wheel = mk('g', { 'clip-path': 'url(#dccwheel)' }, carG);
      /* the grime, bottom layer first */
      layer('oxid', 'body', function (g) { return GRIME.oxid(g, mk, inBody, 'dc'); }, { snap: 1 });
      layer('swirl', 'body', function (g) { return GRIME.swirl(g, mk, inBody); }, { snap: 1 });
      layer('spots', 'body', function (g) { return GRIME.spots(g, mk, inBody); }, { snap: 1 });
      layer('bonded', 'body', function (g) { return GRIME.bonded(g, mk, inBody); }, { snap: 1 });
      layer('mud', 'body', function (g) { return GRIME.mud(g, mk, inBody); }, { snap: 1 });
      layer('top', 'body', function (g) { return GRIME.top(g, mk, inBody); }, { snap: 1 });
      layer('dust', 'body', function (g) { return GRIME.dust(g, mk, inBody); }, { snap: 1 });
      layer('glass', 'win', function (g) { return GRIME.glass(g, mk, inWin); }, { snap: 1 });
      layer('bdust', 'wheel', function (g) { return GRIME.bdust(g, mk); }, { snap: 1 });
      st.shadeEl = mk('g', { opacity: 0, 'pointer-events': 'none' }, svg);
      mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#0b2a14', opacity: 0.22 }, st.shadeEl);
      [[200, 40, 240], [520, 10, 220], [860, 30, 230], [1180, 0, 220]].forEach(function (c) { mk('circle', { cx: c[0], cy: c[1], r: c[2], fill: '#2f7a3a' }, st.shadeEl); });
      st.fx = mk('g', { 'pointer-events': 'none' }, svg);
      st.cursor = mk('circle', { cx: -100, cy: -100, r: 0, fill: 'rgba(255,255,255,.12)', stroke: '#ffcf33', 'stroke-width': 3, 'stroke-dasharray': '10 8', 'pointer-events': 'none' }, svg);
      /* tray */
      var order = TOOLS.slice().sort(function () { return Math.random() - 0.5; });
      tray.innerHTML = '<button class="dc-tool shade" data-t="shade"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="21" y="26" width="6" height="18" fill="#6b4a2e"/><circle cx="24" cy="18" r="14" fill="#3f8f4a"/></svg>Park in the shade</button>' +
        order.map(function (t) { return '<button class="dc-tool" data-t="' + t.id + '">' + (t.spr ? '<img class="dc-spr" src="' + PIMG + t.spr + '.png" alt="">' + (t.badge ? '<img class="dc-badge" src="' + PIMG + t.badge + '.png" alt="">' : '') : t.img ? '<img src="img/sim/' + t.img + '.png" alt="">' : t.icon) + ui.esc(t.name) + '</button>'; }).join('');
      [].forEach.call(tray.querySelectorAll('.dc-tool'), function (b) { b.onclick = function () { pick(b.dataset.t); }; });
      enter();
      say('Pick a tool from the tray, then scrub: drag back and forth over the car, or tap Scrub it. Use the tools in the right order.', 'Pick a tool from the tray, then scrub: drag back and forth over the car, or tap Scrub it. Use the tools in the right order.', '');
    }
    /* ---------- Scrub it: no dragging needed (tap the button and the tool sweeps by itself, through the same stroke code) ---------- */
    var auto = null;
    function scrubVerb() {
      var t = st && st.tool, c = st && cur();
      if (!t || st.over || st.busy || st.dropOpen || !c || c.id === 'haze' || TNAME[t].bucket) return '';
      return t === 'hose' || t === 'lube' ? 'Spray' : t === 'towel' || t === 'glass' ? 'Wipe' : t === 'wax' ? 'Spread' : t === 'polisher' ? 'Polish' : 'Scrub';
    }
    function sweepPts() {
      var t = st.tool, c = cur(), pts = [], row = 0, i, x, y;
      var topFirst = c && c.id === 'wash' && t === 'mitt' && !st.L.mud.clean && prog(st.L.top) < 0.85;   /* wash top to bottom, like a careful student */
      if (pn.on && t !== 'wbrush') {
        for (y = 60; y <= (topFirst ? 420 : 545); y += 55, row++) for (i = 0; i <= 23; i++) { x = 40 + i * 40; pts.push({ x: row % 2 ? 1000 - x : x, y: y }); }
        return { panel: true, pts: pts };
      }
      if (t === 'wbrush') { WHEELS.forEach(function (w) { for (var k = 0; k < 44; k++) { var a = k * 0.9, rr = 14 + (k % 11) * 7; pts.push({ x: w[0] + rr * Math.cos(a), y: w[1] + rr * Math.sin(a) }); } }); return { panel: false, pts: pts }; }
      for (y = 330; y <= (topFirst ? 570 : 645); y += 30, row++) for (i = 0; i <= 40; i++) {
        x = 210 + i * 30; if (row % 2) x = 1620 - x;
        if (t === 'glass' ? inWin(x, y) : inBody(x, y) && !inWin(x, y)) pts.push({ x: x, y: y });
      }
      return { panel: false, pts: pts };
    }
    function autoStop() {
      if (!auto) return; clearInterval(auto.iv); auto = null;
      scrubBtn.classList.remove('going');
      if (st && st.stroke) { pn.held = false; pn.pp = null; up(); } else if (st) showStep();
    }
    function autoGo() {
      if (auto) return autoStop();
      if (!st || !scrubVerb()) return;
      F.audio(); ui.stopTalk();
      if (pn.on && st.tool !== 'wbrush' && !pn.ok) return;
      var me = st, t0 = st.tool, c0 = cur(), pass = 0, set = null, i = 0, full0 = st.fullNote, started = false;
      auto = { iv: 0 }; scrubBtn.classList.add('going'); scrubBtn.textContent = '■ Stop';
      function start(q) {
        if (set.panel) { var c = clampS(q); pn.pp = q; pn.held = true; strokeStart(p2c(c.x, c.y)); st.stroke.panel = true; st.stroke.plast = q; st.stroke.pcur = q; pnDraw(); }
        else { st.cursor.setAttribute('cx', q.x); st.cursor.setAttribute('cy', q.y); strokeStart(q); }
      }
      function move(q) {
        var s = st.stroke; if (!s) return false;
        if (set.panel) { s.pcur = q; var c = clampS(q), cp = p2c(c.x, c.y); strokeMove(cp); if (st.stroke === s && s.last === cp) s.plast = q; pn.pp = q; pnDraw(); }
        else { st.cursor.setAttribute('cx', q.x); st.cursor.setAttribute('cy', q.y); strokeMove(q); }
        return true;
      }
      auto.iv = setInterval(function () {
        if (!document.body.contains(svg) || st !== me || st.over || st.busy || st.tool !== t0 || cur() !== c0) return autoStop();
        for (var k = 0; k < 2; k++) {
          if (!set || i >= set.pts.length) {
            if (started) { pn.held = false; up(); }
            if (++pass > 4 || st.tool !== t0 || cur() !== c0) return autoStop();
            set = sweepPts(); i = 0; if (!set.pts.length) return autoStop();
            start(set.pts[i++]); started = true; continue;
          }
          if (!move(set.pts[i++])) return autoStop();   /* the stroke was stopped (dry clay) */
          /* stop where a student would stop: the mitt needs the buckets, the clay needs lube, or there's enough lube */
          if (t0 === 'mitt' && (st.soap <= 0 || st.dirt >= 1 || (st.fullNote && !full0))) return autoStop();
          if (t0 === 'clay' && st.lube <= 0) return autoStop();
          if (t0 === 'lube' && st.lube >= 1) return autoStop();
          if (st.tool !== t0 || cur() !== c0 || st.busy) return autoStop();
        }
      }, RM ? 40 : 30);
    }
    scrubBtn.addEventListener('click', autoGo);
    svg.addEventListener('pointerdown', function (ev) {
      if (auto) autoStop();
      if (!st.tool || st.busy || st.over) return;
      if (pn.on && st.tool !== 'wbrush') return say('Scrub the <b>close-up of the paint</b> (the blue panel) for this step: drag the tool over it.', 'Scrub the close-up of the paint, the blue panel, for this step. Drag the tool over it.', '');
      ev.preventDefault(); svg.setPointerCapture(ev.pointerId); var p = toSvg(ev); st.cursor.setAttribute('cx', p.x); st.cursor.setAttribute('cy', p.y); strokeStart(p); });
    svg.addEventListener('pointermove', function (ev) { if (!st.tool) return; var p = toSvg(ev); st.cursor.setAttribute('cx', p.x); st.cursor.setAttribute('cy', p.y); if (st.stroke && !st.busy) strokeMove(p); });
    function up() { if (!st.stroke) return; st.stroke = null; pnMeasureAll(); checkStep(); showStep(); }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('pointerleave', function () { if (st.cursor) { st.cursor.setAttribute('cx', -100); } });
    pcv.addEventListener('pointerdown', function (ev) {
      if (auto) autoStop();
      if (!pn.on || !st.tool || st.busy || st.over) return; ev.preventDefault(); try { pcv.setPointerCapture(ev.pointerId); } catch (e) {}
      var q = toPanel(ev), c = clampS(q); pn.pp = q; pn.held = true;
      strokeStart(p2c(c.x, c.y)); st.stroke.panel = true; st.stroke.plast = q; st.stroke.pcur = q; pnDraw();
    });
    pcv.addEventListener('pointermove', function (ev) {
      if (!pn.on || !st.tool) return; var q = toPanel(ev), s = st.stroke; pn.pp = q;
      if (s && s.panel && !st.busy) { s.pcur = q; var c = clampS(q), cp = p2c(c.x, c.y); strokeMove(cp); if (st.stroke === s && s.last === cp) s.plast = q; }
      pnDraw();
    });
    function pup() { pn.held = false; pnDraw(); up(); }
    pcv.addEventListener('pointerup', pup); pcv.addEventListener('pointercancel', pup);
    pcv.addEventListener('pointerleave', function () { if (!pn.held) { pn.pp = null; pnDraw(); } });
    reset();
  };
})();
