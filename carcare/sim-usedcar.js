/* asl.cool/carcare: Used-car detective (2026-12-09). Unit 8 "Buying a Used Car".
   A used car for sale, picked at random (body type, color, year, miles) with a random set of hidden red flags.
   About a third of the cars are mostly clean. Walk around it with the arrows (front, driver side, rear, under the hood,
   underneath, interior, tires, trunk, paperwork), use the tools (flashlight, magnet, penny, paper towel, OBD scanner,
   VIN compare, test drive), tap what you see and log it as a red flag or OK. Then decide: buy, negotiate,
   pre-purchase inspection, or walk away. Ends with "what you missed".
   All car art is drawn in code in the ART functions below (exported as CC.usedcarArt, also used by sim-carbuy.js),
   so her photos can replace them later. VIN year codes and check digit are copied from app.js (vinPage),
   like sim-vindetective.js, because app.js keeps them private.
   Batch 24 (2026-12-10): her blue sedan photo (img/sim/usedcar-side-blue.png) is the driver-side view for blue sedans
   with no accident repair, with her scratch, chip, and rocker-rust decals placed from anchors.json. Every other car
   (other colors and body types, and every repainted-panel car) keeps the drawn car, because her photo and decals are blue.
   Batch 25: the same photo cars use her front and rear three-quarter photos on the Front and Rear tabs, with three
   photo-only findings (cracked windshield with a close-up, cloudy headlight, scuffed front or rear bumper). */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'usedcar', unit: 'usedcar', icon: '🕵️', title: 'Used-car detective', sub: 'Inspect a used car for sale. Find the red flags, then decide.' });

(function () {
  var NS = 'http:' + '/' + '/www.w3.org/2000/svg';
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function txt(parent, x, y, s, cls, extra) { var a = { x: x, y: y, 'text-anchor': 'middle', class: cls || 'usedcar-lbl' }; for (var k in (extra || {})) a[k] = extra[k]; var t = mk('text', a, parent); t.textContent = s; return t; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function plain(h) { return String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function c(v) { v = f < 0 ? v * (1 + f) : v + (255 - v) * f; return Math.max(0, Math.min(255, Math.round(v))); }
    return '#' + ((1 << 24) + (c(r) << 16) + (c(g) << 8) + c(b)).toString(16).slice(1);
  }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---- same VIN data and math as app.js (VIN decoder) ---- */
  var YEARS = 'ABCDEFGHJKLMNPRSTVWXY123456789';
  var WMI = ['1FA', '1G1', '1HG', '4T1', '1C4', '2T1', '2HG', '3VW', '3FA', 'JTD', 'JHM', 'JN1', 'KMH', 'KNA'];
  function yearCode(y) { return YEARS[(y - 1980) % 30]; }
  function checkDigit(v) {
    var tr = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
    var w = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2], s = 0;
    for (var i = 0; i < 17; i++) { var c = v[i]; s += (/\d/.test(c) ? +c : tr[c]) * w[i]; }
    var r = s % 11; return r === 10 ? 'X' : String(r);
  }
  function fixCheck(s) { return s.slice(0, 8) + checkDigit(s) + s.slice(9); }
  function makeVin(y) {
    var s = pick(WMI);
    for (var i = 0; i < 5; i++) s += pick('ABCDEFGHJKLMNPRSTUVWXYZ123456789');
    s += '0' + yearCode(y) + pick('ABCDEFGHJKLMNPRSTUVWXYZ0123456789');
    for (var j = 0; j < 6; j++) s += rint(0, 9);
    return fixCheck(s);
  }

  /* =====================================================================
     ART: every picture of the car is drawn here (flat illustration, no brands).
     Swap any of these for a photo later: each one draws into an SVG group and
     returns the spots the game needs (hotspot corners, wheel, tailpipe...).
     ===================================================================== */
  var ART = {};
  ART.defs = function (svg) {
    var d = mk('defs', {}, svg);
    d.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ucglass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58728e"/><stop offset="1" stop-color="#1c2531"/></linearGradient>' +
      '<linearGradient id="ucsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fbcec"/><stop offset="1" stop-color="#dcecf8"/></linearGradient>' +
      '<radialGradient id="ucpenny" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f3ae74"/><stop offset="1" stop-color="#a5532a"/></radialGradient>' +
      '<radialGradient id="ucwet" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#5a3c1c"/><stop offset="1" stop-color="#140d07"/></radialGradient>';
    return d;
  };
  /* Side views. Local box 1000 x 400, car faces RIGHT, ground at y = 398. */
  var BODY = {
    sedan: { bot: 320, ar: 78, wheels: [235, 770], wr: 64, wy: 330,
      body: 'M 70,320 L 62,268 Q 60,240 95,232 L 270,214 L 712,210 Q 860,214 925,240 Q 952,252 950,288 L 944,320 L 848,320 A 78 78 0 0 0 692,320 L 313,320 A 78 78 0 0 0 157,320 Z',
      cab: 'M 262,216 L 372,142 Q 392,128 420,127 L 596,125 Q 628,126 650,140 L 752,212 Z',
      win: ['M 298,212 L 382,150 Q 396,140 416,140 L 500,139 L 500,212 Z', 'M 516,212 L 516,139 L 596,138 Q 618,139 634,150 L 722,212 Z'],
      lines: ['M 508,134 L 508,318', 'M 738,212 Q 744,262 736,318', 'M 292,216 Q 282,262 300,318'], handles: [[452, 234], [676, 234]],
      hl: 'M 900,238 Q 934,246 946,262 L 940,270 L 902,264 Z', tl: 'M 64,246 L 98,242 L 98,268 L 64,272 Z', mir: 'M 728,208 L 752,194 L 766,196 L 762,212 Z',
      belt: 'M 110,246 L 920,250', rk: [313, 692, 300], pipe: [92, 322],
      panels: { fender: [738, 950, 852, 268], fdoor: [508, 738, 622, 266], rdoor: [292, 508, 400, 266], quarter: [62, 292, 175, 262] } },
    hatch: { bot: 320, ar: 78, wheels: [230, 720], wr: 64, wy: 330,
      body: 'M 100,320 L 92,252 Q 92,226 120,220 L 262,214 L 690,208 Q 820,212 880,238 Q 902,250 900,286 L 896,320 L 798,320 A 78 78 0 0 0 642,320 L 308,320 A 78 78 0 0 0 152,320 Z',
      cab: 'M 104,224 L 150,150 Q 168,126 205,124 L 560,122 Q 590,124 610,138 L 712,210 Z',
      win: ['M 152,212 L 178,158 Q 188,140 212,138 L 300,137 L 300,212 Z', 'M 314,212 L 314,137 L 458,136 L 458,212 Z', 'M 474,212 L 474,136 L 556,135 Q 578,136 594,148 L 680,212 Z'],
      lines: ['M 466,132 L 466,318', 'M 692,210 Q 698,262 690,318', 'M 307,214 Q 300,262 310,318'], handles: [[420, 232], [630, 232]],
      hl: 'M 856,238 Q 888,246 900,262 L 894,270 L 856,264 Z', tl: 'M 94,228 L 112,226 L 112,266 L 94,268 Z', mir: 'M 684,206 L 708,192 L 720,194 L 716,210 Z',
      belt: 'M 124,240 L 880,246', rk: [308, 642, 300], pipe: [118, 322],
      panels: { fender: [692, 900, 800, 262], fdoor: [466, 692, 578, 260], rdoor: [307, 466, 388, 260], quarter: [92, 307, 200, 256] } },
    suv: { bot: 312, ar: 86, wheels: [240, 780], wr: 72, wy: 324,
      body: 'M 74,312 L 66,214 Q 66,190 96,186 L 250,182 L 700,178 Q 860,182 928,206 Q 952,216 950,262 L 946,312 L 866,312 A 86 86 0 0 0 694,312 L 326,312 A 86 86 0 0 0 154,312 Z',
      cab: 'M 80,190 L 112,98 Q 122,82 150,82 L 640,80 Q 668,82 690,98 L 790,182 Z',
      win: ['M 116,176 L 136,104 Q 142,94 160,94 L 300,94 L 300,176 Z', 'M 316,176 L 316,94 L 490,93 L 490,176 Z', 'M 506,176 L 506,93 L 636,93 Q 660,94 676,110 L 752,176 Z'],
      lines: ['M 498,90 L 498,310', 'M 778,182 Q 786,250 776,310', 'M 310,182 Q 300,250 312,310'], handles: [[452, 204], [722, 204]],
      hl: 'M 900,206 Q 936,214 948,232 L 942,240 L 900,236 Z', tl: 'M 68,194 L 92,192 L 92,244 L 68,246 Z', mir: 'M 770,178 L 796,162 L 810,164 L 806,182 Z',
      belt: 'M 100,200 L 930,212', rails: 'M 150,78 L 640,76', rk: [326, 694, 290], pipe: [98, 314],
      panels: { fender: [778, 950, 866, 246], fdoor: [498, 778, 640, 244], rdoor: [310, 498, 405, 244], quarter: [66, 310, 190, 240] } },
    pickup: { bot: 312, ar: 86, wheels: [220, 800], wr: 72, wy: 324,
      body: 'M 60,312 L 58,196 L 470,196 L 480,186 L 720,182 Q 870,186 930,208 Q 954,220 952,262 L 948,312 L 886,312 A 86 86 0 0 0 714,312 L 306,312 A 86 86 0 0 0 134,312 Z',
      cab: 'M 482,188 L 512,96 Q 520,82 540,82 L 650,82 Q 672,84 690,100 L 780,186 Z',
      win: ['M 500,178 L 524,100 Q 530,94 546,94 L 600,94 L 600,178 Z', 'M 614,178 L 614,94 L 648,94 Q 666,96 678,110 L 744,178 Z'],
      lines: ['M 606,92 L 606,310', 'M 778,186 Q 786,250 776,310', 'M 474,196 L 474,310'], handles: [[566, 208], [736, 208]],
      hl: 'M 904,208 Q 938,216 950,234 L 944,242 L 904,238 Z', tl: 'M 58,202 L 76,202 L 76,250 L 58,250 Z', mir: 'M 770,182 L 796,166 L 810,168 L 806,186 Z',
      belt: 'M 62,208 L 930,216', bedrail: 'M 58,197 L 472,197', rk: [306, 714, 290], pipe: [90, 314],
      panels: { fender: [778, 950, 866, 246], fdoor: [606, 778, 690, 244], rdoor: [474, 606, 540, 244], quarter: [58, 474, 265, 250] } },
    coupe: { bot: 320, ar: 78, wheels: [240, 780], wr: 64, wy: 330,
      body: 'M 70,320 L 64,264 Q 64,240 96,234 L 300,222 L 720,218 Q 870,222 935,248 Q 955,258 952,292 L 946,320 L 858,320 A 78 78 0 0 0 702,320 L 318,320 A 78 78 0 0 0 162,320 Z',
      cab: 'M 240,226 L 400,150 Q 430,138 470,137 L 580,136 Q 616,138 640,154 L 744,220 Z',
      win: ['M 300,220 L 408,160 Q 426,151 446,150 L 446,220 Z', 'M 460,220 L 460,150 L 586,149 Q 610,150 628,162 L 712,220 Z'],
      lines: ['M 744,220 Q 750,266 742,318', 'M 452,224 Q 446,266 454,318'], handles: [[692, 244]],
      hl: 'M 906,246 Q 938,256 950,272 L 944,280 L 906,274 Z', tl: 'M 66,252 L 100,248 L 100,270 L 66,274 Z', mir: 'M 732,214 L 756,200 L 768,202 L 764,218 Z',
      belt: 'M 100,252 L 935,258', spoiler: 'M 70,238 L 70,228 L 150,228 L 150,236', rk: [318, 702, 300], pipe: [92, 322],
      panels: { fender: [744, 952, 852, 274], fdoor: [452, 744, 598, 268], quarter: [64, 452, 250, 264] } }
  };
  var PANELNAME = { fender: 'front fender', fdoor: 'front door', rdoor: 'rear door', quarter: 'rear quarter panel' };
  ART.BODY = BODY;
  ART.wheel = function (g, cx, cy, r) {
    mk('circle', { cx: cx, cy: cy, r: r, fill: '#1b1c20' }, g);
    mk('circle', { cx: cx, cy: cy, r: r * 0.9, fill: 'none', stroke: '#2e3037', 'stroke-width': r * 0.07 }, g);
    mk('circle', { cx: cx, cy: cy, r: r * 0.62, fill: '#b9bec7', stroke: '#7f8590', 'stroke-width': 3 }, g);
    mk('circle', { cx: cx, cy: cy, r: r * 0.5, fill: '#8e949e' }, g);
    for (var i = 0; i < 5; i++) { var a = i * Math.PI * 2 / 5 - Math.PI / 2; mk('line', { x1: cx, y1: cy, x2: cx + Math.cos(a) * r * 0.56, y2: cy + Math.sin(a) * r * 0.56, stroke: '#cfd4db', 'stroke-width': r * 0.14, 'stroke-linecap': 'round' }, g); }
    mk('circle', { cx: cx, cy: cy, r: r * 0.15, fill: '#5f656f' }, g);
  };
  /* o: { x, y, s, mirror, panel, tint, gaps, rust, sticker } */
  ART.carSide = function (parent, car, o) {
    o = o || {};
    var B = BODY[car.type], s = o.s || 1, x = o.x || 0, y = o.y || 0;
    var g = mk('g', { transform: o.mirror ? 'translate(' + (x + 1000 * s) + ',' + y + ') scale(' + (-s) + ',' + s + ')' : 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    var col = car.color, dk = shade(col, -0.4), lt = shade(col, 0.32);
    mk('ellipse', { cx: 505, cy: 398, rx: 470, ry: 14, fill: '#000', opacity: 0.25 }, g);
    B.wheels.forEach(function (wx) { mk('path', { d: 'M ' + (wx - B.ar) + ',' + B.bot + ' A ' + B.ar + ' ' + B.ar + ' 0 0 1 ' + (wx + B.ar) + ',' + B.bot + ' Z', fill: '#141519' }, g); });
    mk('path', { d: B.body, fill: col }, g);
    mk('path', { d: B.cab, fill: col }, g);
    if (o.panel && B.panels[o.panel]) {
      var cid = 'ucclip' + (++ART.n), cp = mk('clipPath', { id: cid }, g); mk('path', { d: B.body }, cp); mk('path', { d: B.cab }, cp);
      var P = B.panels[o.panel]; mk('rect', { x: P[0], y: 60, width: P[1] - P[0], height: B.bot, fill: o.tint || shade(col, 0.1), 'clip-path': 'url(#' + cid + ')' }, g);
    }
    mk('path', { d: B.body, fill: 'none', stroke: dk, 'stroke-width': 3 }, g);
    mk('path', { d: B.cab, fill: 'none', stroke: dk, 'stroke-width': 3 }, g);
    mk('path', { d: B.belt, stroke: lt, 'stroke-width': 7, opacity: 0.55, 'stroke-linecap': 'round' }, g);
    if (B.rails) mk('path', { d: B.rails, stroke: '#2c2e33', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
    if (B.bedrail) mk('path', { d: B.bedrail, stroke: dk, 'stroke-width': 9 }, g);
    if (B.spoiler) mk('path', { d: B.spoiler, fill: 'none', stroke: dk, 'stroke-width': 8 }, g);
    B.win.forEach(function (w) { mk('path', { d: w, fill: 'url(#ucglass)', stroke: dk, 'stroke-width': 2 }, g); });
    B.win.forEach(function (w, i) { if (i === B.win.length - 1) mk('path', { d: w, fill: '#fff', opacity: 0.08, transform: 'translate(10,6) scale(.96)' }, g); });
    B.lines.forEach(function (l, i) {
      var wide = o.gaps && o.panel && ((o.panel === 'fdoor' && i < 2) || (o.panel === 'fender' && i === 1) || (o.panel === 'rdoor' && (i === 0 || i === 2)) || (o.panel === 'quarter' && i === 2));
      mk('path', { d: l, fill: 'none', stroke: wide ? '#0b0c0e' : dk, 'stroke-width': wide ? 8 : 3 }, g);
    });
    B.handles.forEach(function (h) { mk('rect', { x: h[0], y: h[1], width: 36, height: 9, rx: 4, fill: dk }, g); });
    mk('rect', { x: B.rk[0], y: B.rk[2], width: B.rk[1] - B.rk[0], height: B.bot - B.rk[2], fill: '#000', opacity: 0.22 }, g);
    if (o.rust) {
      (car.rustSpots || []).forEach(function (r) {
        var rx = B.rk[0] + r[0] * (B.rk[1] - B.rk[0]), ry = B.rk[2] + r[1] * (B.bot - B.rk[2]);
        mk('ellipse', { cx: rx, cy: ry, rx: r[2], ry: r[2] * 0.6, fill: '#8a4a1f' }, g);
        mk('circle', { cx: rx - r[2] * 0.3, cy: ry - 3, r: r[2] * 0.35, fill: '#c0702f' }, g);
        mk('circle', { cx: rx + r[2] * 0.4, cy: ry + 2, r: r[2] * 0.22, fill: '#5a2c10' }, g);
      });
    }
    mk('path', { d: B.hl, fill: '#fdf6d8', stroke: dk, 'stroke-width': 2 }, g);
    mk('path', { d: B.tl, fill: '#c4262e', stroke: dk, 'stroke-width': 2 }, g);
    mk('path', { d: B.mir, fill: col, stroke: dk, 'stroke-width': 2 }, g);
    if (o.sticker) mk('rect', { x: B.panels.fdoor[0] + 4, y: B.rk[2] - 64, width: 18, height: 30, rx: 2, fill: '#f4f4ef', stroke: '#888' }, g);
    if (o.scratches) {
      var S = ART.spots(car.type).scratches;
      [[0, 22, 0.9, 6], [0.15, 42, 0.7, 26], [0.3, 60, 0.5, 46]].forEach(function (k) {
        var x0 = S[0] + k[0] * (S[2] - S[0]), x1 = S[0] + k[2] * (S[2] - S[0]), ya = S[1] + k[1], yb = S[1] + k[3];
        var d = 'M ' + x0 + ',' + ya + ' L ' + x1 + ',' + yb;
        mk('path', { d: d, stroke: '#2b2f36', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.55 }, g);
        mk('path', { d: d, stroke: '#d6dade', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      });
    }
    if (o.chips) {
      var C = ART.spots(car.type).chips;
      [[0.2, 0.3, 7], [0.42, 0.22, 5], [0.55, 0.5, 9], [0.3, 0.62, 4], [0.75, 0.38, 6], [0.65, 0.72, 4], [0.85, 0.6, 3]].forEach(function (k) {
        mk('ellipse', { cx: C[0] + k[0] * (C[2] - C[0]), cy: C[1] + k[1] * (C[3] - C[1]), rx: k[2], ry: k[2] * 0.75, fill: '#c9ced5', stroke: dk, 'stroke-width': 1.5 }, g);
      });
    }
    B.wheels.forEach(function (wx) { ART.wheel(g, wx, B.wy, B.wr); });
    return { g: g, pt: function (lx, ly) { return [o.mirror ? x + (1000 - lx) * s : x + lx * s, y + ly * s]; },
      rect: function (lx0, ly0, lx1, ly1) { var a = this.pt(lx0, ly0), b = this.pt(lx1, ly1); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])]; } };
  };
  ART.n = 0;
  /* Where the drawn car shows door scratches (front 40% of the front door) and fender chips (front of the fender),
     in the side view's local box: [x0, y0, x1, y1]. The paint-and-gaps check uses the rest of those panels. */
  ART.spots = function (type) {
    var B = BODY[type], D = B.panels.fdoor, F = B.panels.fender, y0 = B.rk[2] - 88, y1 = B.rk[2] - 12;
    var dm = D[0] + 0.6 * (D[1] - D[0]), fm = F[0] + 0.55 * (F[1] - F[0]);
    return { scratches: [dm, y0, D[1] - 10, y1], chips: [fm, y0, F[1] - 10, y1], doorSplit: dm, fenderSplit: fm };
  };
  /* Her photo (batch 24): blue sedan, driver side, facing left. Native 1568 x 1003; the decals sit at
     anchors.json's image_rect_normalized (whole-image rectangles, slight nonuniform scale allowed). */
  var PHOTO = { W: 1568, H: 1003, base: 'img/sim/usedcar-side-blue.png',
    decals: [['scratches', 'img/sim/usedcar-scratches.png', [0.34040475, 0.46238166, 0.14121889, 0.22022739]],
      ['rust', 'img/sim/usedcar-rocker-rust.png', [0.35693268, 0.66634488, 0.19078069, 0.09929998]],
      ['chips', 'img/sim/usedcar-chips.png', [0.14936224, 0.4718847, 0.05331633, 0.083939]]],
    panels: { fender: [60, 465, 460, 580], fdoor: [480, 520, 855, 690], rdoor: [875, 520, 1185, 690], quarter: [1210, 470, 1510, 590] } };
  ART.PHOTO = PHOTO;
  /* o: { x, y, s, rust, scratches, chips, sticker }. Returns rect(x0, y0, x1, y1) in photo pixels -> [x, y, w, h] on the stage. */
  ART.carSidePhoto = function (parent, car, o) {
    o = o || {}; var s = o.s || 1, x = o.x || 0, y = o.y || 0;
    var g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    mk('ellipse', { cx: 790, cy: 805, rx: 760, ry: 22, fill: '#000', opacity: 0.25 }, g);
    mk('image', { href: PHOTO.base, x: 0, y: 0, width: PHOTO.W, height: PHOTO.H }, g);
    PHOTO.decals.forEach(function (d) {
      if (!o[d[0]]) return;
      var r = d[2];
      mk('image', { href: d[1], x: r[0] * PHOTO.W, y: r[1] * PHOTO.H, width: r[2] * PHOTO.W, height: r[3] * PHOTO.H, preserveAspectRatio: 'none' }, g);
    });
    if (o.sticker) mk('rect', { x: 836, y: 612, width: 22, height: 38, rx: 3, fill: '#f4f4ef', stroke: '#888', 'stroke-width': 2 }, g);
    return { g: g, rect: function (x0, y0, x1, y1) { return [x + x0 * s, y + y0 * s, (x1 - x0) * s, (y1 - y0) * s]; } };
  };
  /* Batch 25: the same blue sedan from the front-driver and rear-driver three-quarter angles (same 1568 x 1003 canvas).
     Placements from her anchors.json; the crack is clipped to her windshield mask, the haze is her vector headlight shape. */
  var PHOTO3 = {
    front: { base: 'img/sim/usedcar-front-blue.png',
      glass: 'M 436 383 Q 517 300 604 265 Q 724 246 854 265 L 740 400 Q 587 409 436 383 Z',
      lamp: 'M 412 578 Q 426 550 455 538 Q 533 514 641 503 Q 628 533 589 555 Q 523 579 412 583 Z',
      crack: ['img/sim/usedcar-windshield-crack.png', [0.3355240401245244, 0.25017255924534093, 0.1355499827049464, 0.16463516880908774]],
      scuff: [0.1324569523330218, 0.5978524055163701, 0.10526714460318601, 0.05380132893245729] },
    rear: { base: 'img/sim/usedcar-rear-blue.png',
      scuff: [0.7137368661606565, 0.5803892669816637, 0.18125468607171102, 0.09415232563180026] },
    scuffImg: 'img/sim/usedcar-bumper-scuff.png'
  };
  ART.PHOTO3 = PHOTO3;
  /* Layers inside one view, in her layer order. which: 'front' | 'rear'. o: { crack, scuff, haze (0 to 1), sooty } */
  ART.photoLayers = function (g, which, o) {
    var V = PHOTO3[which], W = PHOTO.W, Hh = PHOTO.H;
    mk('image', { href: V.base, x: 0, y: 0, width: W, height: Hh }, g);
    if (which === 'front' && o.crack) {
      var cid = 'ucwsclip' + (++ART.n), cp = mk('clipPath', { id: cid }, g); mk('path', { d: V.glass }, cp);
      var r = V.crack[1];
      mk('image', { href: V.crack[0], x: r[0] * W, y: r[1] * Hh, width: r[2] * W, height: r[3] * Hh, preserveAspectRatio: 'none', 'clip-path': 'url(#' + cid + ')' }, g);
    }
    if (o.scuff) { var q = V.scuff; mk('image', { href: PHOTO3.scuffImg, x: q[0] * W, y: q[1] * Hh, width: q[2] * W, height: q[3] * Hh, preserveAspectRatio: 'none' }, g); }
    if (which === 'front' && o.haze) {
      var hid = 'uchaze' + (++ART.n), lg = mk('linearGradient', { id: hid, x1: 0, y1: 0, x2: 0, y2: 1 }, g);
      mk('stop', { 'stop-color': '#e9dda8', 'stop-opacity': 0.75 }, lg); mk('stop', { offset: 1, 'stop-color': '#dce0cc', 'stop-opacity': 0.65 }, lg);
      mk('path', { d: V.lamp, fill: 'url(#' + hid + ')', opacity: o.haze }, g);
    }
  };
  /* o: { x, y, s, crack, scuff, haze, vinPlate } or for the rear { sooty }. Returns rect() like carSidePhoto, plus the tailpipe spot. */
  ART.carEndPhoto = function (parent, car, which, o) {
    o = o || {}; var s = o.s || 1, x = o.x || 0, y = o.y || 0;
    var g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    mk('ellipse', which === 'front' ? { cx: 800, cy: 840, rx: 720, ry: 34, fill: '#000', opacity: 0.22 } : { cx: 790, cy: 850, rx: 740, ry: 36, fill: '#000', opacity: 0.22 }, g);
    ART.photoLayers(g, which, o);
    if (which === 'front' && o.vinPlate) mk('rect', { x: 742, y: 388, width: 40, height: 13, rx: 2, fill: '#c9ccd2', stroke: '#666', 'stroke-width': 2, transform: 'rotate(-6 762 394)' }, g);
    var pipe = [1158, 744];
    if (which === 'rear') {
      /* a drawn exhaust tip just under the bumper (the photo hides it), so the tailpipe check still works */
      mk('ellipse', { cx: pipe[0], cy: pipe[1], rx: 30, ry: 13, fill: '#2a2b30', stroke: '#8d9199', 'stroke-width': 5 }, g);
      mk('ellipse', { cx: pipe[0], cy: pipe[1] + 1, rx: 18, ry: 7, fill: o.sooty ? '#0a0806' : '#77777a' }, g);
    }
    return { g: g, pipe: [x + pipe[0] * s, y + pipe[1] * s], rect: function (x0, y0, x1, y1) { return [x + x0 * s, y + y0 * s, (x1 - x0) * s, (y1 - y0) * s]; } };
  };
  /* Batch 26 (partial): her hood-open overview and her close engine scene, both 1568 x 1003 and both CLEAN.
     Problems are never painted on these pictures, so a bad car looks like a good one until the student taps a part:
     then a close-up (ART.hoodCloseup) crops her engine picture and draws the problem on top in code.
     Regions are her anchors.json hit areas, [left, top, right, bottom] in her pixels. Nothing is dragged or removed. */
  var HOOD = { open: 'img/sim/usedcar-hood-open.png', bay: 'img/sim/usedcar-engine-bay.png', overview: [196, 431, 721, 572],
    regions: { cover: [410, 282, 910, 483], oilcap: [471, 331, 576, 413], dipstick: [551, 601, 611, 680], battery: [1115, 481, 1440, 714],
      coolant: [124, 280, 336, 514], washer: [143, 523, 259, 695], brake: [1064, 204, 1170, 324], fuse: [1191, 306, 1461, 483], hose: [935, 352, 1114, 649] },
    /* close-up crops [x, y, w, h] */
    zoom: { cover: [390, 262, 560, 300], oilcap: [430, 300, 260, 140], battery: [1090, 460, 380, 270], coolant: [90, 270, 300, 250],
      washer: [110, 505, 200, 200], brake: [1030, 190, 180, 150], fuse: [1170, 290, 310, 210], hose: [905, 340, 250, 320] } };
  ART.HOOD = HOOD;
  /* which: 'open' (the whole car, hood up) or 'bay' (the engine close up). o: { x, y, s } */
  ART.hoodPhoto = function (parent, which, o) {
    o = o || {}; var s = o.s || 1, x = o.x || 0, y = o.y || 0;
    var g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    if (which === 'open') mk('ellipse', { cx: 790, cy: 845, rx: 720, ry: 34, fill: '#000', opacity: 0.22 }, g);
    mk('image', { href: which === 'open' ? HOOD.open : HOOD.bay, x: 0, y: 0, width: PHOTO.W, height: PHOTO.H }, g);
    return { g: g, rect: function (x0, y0, x1, y1) { return [x + x0 * s, y + y0 * s, (x1 - x0) * s, (y1 - y0) * s]; } };
  };
  /* The close-up of one part: her picture, plus the problem drawn in code when the car has it. F = the car's findings. */
  ART.hoodCloseup = function (g, part, F) {
    mk('image', { href: HOOD.bay, x: 0, y: 0, width: PHOTO.W, height: PHOTO.H }, g);
    if (part === 'oilcap') {
      /* what is under the cap, drawn beside it (the cap in the picture stays put) */
      mk('circle', { cx: 640, cy: 372, r: 40, fill: '#16171a', stroke: '#4a4d55', 'stroke-width': 5 }, g);
      if (F.milky) [[626, 360, 14], [652, 378, 12], [632, 388, 9], [655, 356, 8]].forEach(function (b) { mk('ellipse', { cx: b[0], cy: b[1], rx: b[2], ry: b[2] * 0.7, fill: '#d9c59a', stroke: '#b89c66', 'stroke-width': 2 }, g); });
      else mk('ellipse', { cx: 630, cy: 362, rx: 12, ry: 6, fill: '#fff', opacity: 0.18 }, g);
      txt(g, 640, 430, 'Under the cap', 'usedcar-tiny', { style: 'font-size:15px;fill:#fff;stroke:#000;stroke-width:3px;paint-order:stroke' });
    } else if (part === 'coolant' && F.milky) {
      mk('path', { d: 'M 136,428 L 322,424 L 322,442 q -30,12 -60,0 q -30,14 -60,2 q -34,12 -66,-2 Z', fill: '#6b4a2a', opacity: 0.92 }, g);
      [[170, 450], [240, 454], [292, 446]].forEach(function (q) { mk('ellipse', { cx: q[0], cy: q[1], rx: 12, ry: 6, fill: '#5a3d22', opacity: 0.9 }, g); });
    } else if (part === 'cover' && F.oilleak) {
      var wid = 'ucwet' + (++ART.n), rg = mk('radialGradient', { id: wid, cx: 0.5, cy: 0.4, r: 0.6 }, g);
      mk('stop', { offset: 0, 'stop-color': '#5a3c1c' }, rg); mk('stop', { offset: 1, 'stop-color': '#140d07' }, rg);
      mk('path', { d: 'M 430,468 Q 660,486 900,466', stroke: '#1a1008', 'stroke-width': 9, fill: 'none', opacity: 0.85 }, g);
      ['M 450,472 q 16,30 6,74 l 16,0 q 8,-44 -6,-74 Z', 'M 610,480 q 14,24 4,58 l 14,0 q 6,-36 -4,-58 Z', 'M 860,470 q 18,28 8,66 l 16,0 q 6,-40 -8,-66 Z'].forEach(function (d) { mk('path', { d: d, fill: 'url(#' + wid + ')', opacity: 0.95 }, g); });
      [[464, 556], [624, 548], [876, 546]].forEach(function (q) { mk('ellipse', { cx: q[0], cy: q[1], rx: 6, ry: 9, fill: '#120b05' }, g); mk('circle', { cx: q[0] - 2, cy: q[1] - 3, r: 2, fill: '#fff', opacity: 0.4 }, g); });
    } else if (part === 'battery' && F.battery) {
      /* crust around BOTH posts; no polarity is taken from the picture's colors */
      [[1160, 522], [1348, 522]].forEach(function (p) {
        [[-18, 6, 11, '#e9efe9'], [14, 4, 9, '#86c9bb'], [-4, 14, 10, '#d8e6df'], [20, 14, 7, '#e9efe9'], [-22, -6, 7, '#9fd4c6'], [4, -10, 6, '#e3ece6']].forEach(function (b) {
          mk('ellipse', { cx: p[0] + b[0], cy: p[1] + b[1], rx: b[2], ry: b[2] * 0.75, fill: b[3], stroke: '#9aa89f', 'stroke-width': 1.5 }, g);
        });
      });
    } else if (part === 'hose' && F.cel) {
      mk('path', { d: 'M 958,512 l 12,6 l 10,-5 l 12,8 l 10,-4 l 10,6', fill: 'none', stroke: '#c9ccd2', 'stroke-width': 6, opacity: 0.55 }, g);
      mk('path', { d: 'M 958,512 l 12,6 l 10,-5 l 12,8 l 10,-4 l 10,6', fill: 'none', stroke: '#050505', 'stroke-width': 3 }, g);
    }
  };
  /* Front and rear (head-on). */
  var FR = { sedan: { W: 900, h1: 330, h2: 560 }, hatch: { W: 860, h1: 340, h2: 590 }, suv: { W: 960, h1: 430, h2: 690 }, pickup: { W: 1000, h1: 450, h2: 700 }, coupe: { W: 900, h1: 300, h2: 510 } };
  function frBase(g, car, cx, gy, rear) {
    var D = FR[car.type], W = D.W, L = cx - W / 2, R = cx + W / 2, yh = gy - D.h1, yr = gy - D.h2, col = car.color, dk = shade(col, -0.4), lt = shade(col, 0.22);
    mk('ellipse', { cx: cx, cy: gy, rx: W / 2 + 40, ry: 20, fill: '#000', opacity: 0.28 }, g);
    [L + 40, R - 170].forEach(function (tx) { mk('rect', { x: tx, y: gy - 98, width: 130, height: 98, rx: 18, fill: '#18191d' }, g); });
    mk('path', { d: 'M ' + (L + 130) + ',' + (yh - 50) + ' L ' + (L + 190) + ',' + yr + ' L ' + (R - 190) + ',' + yr + ' L ' + (R - 130) + ',' + (yh - 50) + ' Z', fill: col, stroke: dk, 'stroke-width': 3 }, g);
    mk('path', { d: 'M ' + (L + 152) + ',' + (yh - 58) + ' L ' + (L + 205) + ',' + (yr + 14) + ' L ' + (R - 205) + ',' + (yr + 14) + ' L ' + (R - 152) + ',' + (yh - 58) + ' Z', fill: 'url(#ucglass)' }, g);
    mk('path', { d: 'M ' + (L + 270) + ',' + (yh - 62) + ' L ' + (L + 310) + ',' + (yr + 18) + ' L ' + (L + 350) + ',' + (yr + 18) + ' L ' + (L + 310) + ',' + (yh - 62) + ' Z', fill: '#fff', opacity: 0.1 }, g);
    mk('path', { d: 'M ' + (L + 60) + ',' + yh + ' L ' + (L + 130) + ',' + (yh - 50) + ' L ' + (R - 130) + ',' + (yh - 50) + ' L ' + (R - 60) + ',' + yh + ' Z', fill: lt, stroke: dk, 'stroke-width': 3 }, g);
    [[L, 1], [R, -1]].forEach(function (m) { var e = m[0], k = m[1]; mk('path', { d: 'M ' + (e + k * 132) + ',' + (yh - 60) + ' L ' + (e + k * 54) + ',' + (yh - 88) + ' L ' + (e + k * 48) + ',' + (yh - 44) + ' L ' + (e + k * 128) + ',' + (yh - 40) + ' Z', fill: col, stroke: dk, 'stroke-width': 3 }, g); });
    mk('path', { d: 'M ' + (L + 10) + ',' + (gy - 60) + ' L ' + L + ',' + (yh + 60) + ' Q ' + (L + 6) + ',' + (yh + 6) + ' ' + (L + 60) + ',' + yh + ' L ' + (R - 60) + ',' + yh + ' Q ' + (R - 6) + ',' + (yh + 6) + ' ' + R + ',' + (yh + 60) + ' L ' + (R - 10) + ',' + (gy - 60) + ' Q ' + (R - 14) + ',' + (gy - 36) + ' ' + (R - 44) + ',' + (gy - 36) + ' L ' + (L + 44) + ',' + (gy - 36) + ' Q ' + (L + 14) + ',' + (gy - 36) + ' ' + (L + 10) + ',' + (gy - 60) + ' Z', fill: col, stroke: dk, 'stroke-width': 3 }, g);
    mk('rect', { x: L + 24, y: gy - 124, width: W - 48, height: 70, rx: 24, fill: shade(col, -0.14) }, g);
    return { L: L, R: R, yh: yh, yr: yr, gy: gy, cx: cx, W: W, dk: dk };
  }
  /* o: { cx, gy, gapRight, newRight } (right = the car's DRIVER side when you face its front) */
  ART.carFront = function (parent, car, o) {
    o = o || {}; var g = mk('g', {}, parent), f = frBase(g, car, o.cx || 800, o.gy || 840), L = f.L, R = f.R, yh = f.yh, cx = f.cx;
    [[L, 1, o.newRight ? '#e2cf8a' : '#e9edf1'], [R, -1, o.newRight ? '#f7fbff' : '#e9edf1']].forEach(function (m) {
      var e = m[0], k = m[1];
      mk('path', { d: 'M ' + (e + k * 34) + ',' + (yh + 30) + ' L ' + (e + k * 214) + ',' + (yh + 40) + ' L ' + (e + k * 204) + ',' + (yh + 98) + ' L ' + (e + k * 44) + ',' + (yh + 92) + ' Z', fill: m[2], stroke: f.dk, 'stroke-width': 3 }, g);
      mk('circle', { cx: e + k * 115, cy: yh + 66, r: 22, fill: '#fffbe8', opacity: m[2] === '#e2cf8a' ? 0.4 : 0.95 }, g);
    });
    mk('rect', { x: cx - 170, y: yh + 50, width: 340, height: 110, rx: 28, fill: '#1d1f24' }, g);
    for (var i = 0; i < 4; i++) mk('line', { x1: cx - 148, y1: yh + 72 + i * 22, x2: cx + 148, y2: yh + 72 + i * 22, stroke: '#3a3d45', 'stroke-width': 6 }, g);
    mk('rect', { x: cx - 85, y: f.gy - 178, width: 170, height: 52, rx: 6, fill: '#f4f4f0', stroke: '#333', 'stroke-width': 3 }, g);
    txt(g, cx, f.gy - 140, car.plate, 'usedcar-plate');
    mk('rect', { x: cx - 230, y: f.gy - 112, width: 460, height: 38, rx: 18, fill: '#222429' }, g);
    mk('line', { x1: L + 60, y1: yh, x2: L + 130, y2: yh - 50, stroke: '#0d0e10', 'stroke-width': 3 }, g);
    mk('line', { x1: R - 60, y1: yh, x2: R - 130, y2: yh - 50, stroke: '#0d0e10', 'stroke-width': o.gapRight ? 11 : 3 }, g);
    mk('rect', { x: R - 238, y: yh - 82, width: 64, height: 20, rx: 3, fill: '#c9ccd2', stroke: '#777' }, g);
    return f;
  };
  /* o: { cx, gy, sooty, price } (left = the car's DRIVER side when you face its rear) */
  ART.carRear = function (parent, car, o) {
    o = o || {}; var g = mk('g', {}, parent), f = frBase(g, car, o.cx || 800, o.gy || 840), L = f.L, R = f.R, yh = f.yh, cx = f.cx;
    [[L, 1], [R, -1]].forEach(function (m) {
      var e = m[0], k = m[1];
      mk('path', { d: 'M ' + (e + k * 22) + ',' + (yh + 24) + ' L ' + (e + k * 190) + ',' + (yh + 30) + ' L ' + (e + k * 186) + ',' + (yh + 92) + ' L ' + (e + k * 28) + ',' + (yh + 98) + ' Z', fill: '#c4262e', stroke: f.dk, 'stroke-width': 3 }, g);
      mk('rect', { x: Math.min(e + k * 40, e + k * 90), y: yh + 54, width: 50, height: 18, fill: '#f0a02a' }, g);
    });
    mk('rect', { x: L + 210, y: yh + 12, width: f.W - 420, height: 140, rx: 16, fill: 'none', stroke: f.dk, 'stroke-width': 3 }, g);
    mk('rect', { x: cx - 85, y: yh + 70, width: 170, height: 52, rx: 6, fill: '#f4f4f0', stroke: '#333', 'stroke-width': 3 }, g);
    txt(g, cx, yh + 108, car.plate, 'usedcar-plate');
    var sy = f.yr + (yh - 58 - f.yr) * 0.25;
    mk('rect', { x: cx - 120, y: sy, width: 240, height: 92, rx: 6, fill: '#fff', stroke: '#c22', 'stroke-width': 4 }, g);
    txt(g, cx, sy + 40, 'FOR SALE', 'usedcar-sign');
    txt(g, cx, sy + 76, money(car.price) + ' · 555-0142', 'usedcar-sign2');
    var px = L + 190, py = f.gy - 66;
    mk('ellipse', { cx: px, cy: py, rx: 28, ry: 17, fill: '#2a2b30', stroke: '#8d9199', 'stroke-width': 5 }, g);
    mk('ellipse', { cx: px, cy: py + 1, rx: 17, ry: 9, fill: o.sooty ? '#0a0806' : '#77777a' }, g);
    if (o.sooty) mk('path', { d: 'M ' + (px - 6) + ',' + (py + 12) + ' q 3,14 6,0', fill: '#0a0806' }, g);
    f.pipe = [px, py];
    return f;
  };
  /* Under the hood, seen from the front of the car looking down. o: { leak, milky } */
  ART.engineBay = function (parent, car, o) {
    o = o || {}; var g = mk('g', {}, parent), col = car.color, dk = shade(col, -0.4);
    mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#23262c' }, g);
    mk('rect', { x: 0, y: 0, width: 1600, height: 90, fill: '#16181c' }, g);
    mk('path', { d: 'M 0,0 L 170,0 L 120,900 L 0,900 Z', fill: col, stroke: dk, 'stroke-width': 4 }, g);
    mk('path', { d: 'M 1600,0 L 1430,0 L 1480,900 L 1600,900 Z', fill: col, stroke: dk, 'stroke-width': 4 }, g);
    mk('rect', { x: 300, y: 790, width: 1000, height: 70, rx: 10, fill: '#2d3036' }, g);
    for (var i = 0; i < 40; i++) mk('line', { x1: 310 + i * 25, y1: 796, x2: 310 + i * 25, y2: 854, stroke: '#1a1c20', 'stroke-width': 4 }, g);
    /* battery */
    mk('rect', { x: 210, y: 130, width: 220, height: 200, rx: 12, fill: '#1d1e22', stroke: '#0d0d10', 'stroke-width': 4 }, g);
    mk('rect', { x: 226, y: 146, width: 188, height: 30, rx: 6, fill: '#2a2b31' }, g);
    mk('circle', { cx: 252, cy: 160, r: 18, fill: '#c0262f' }, g); mk('circle', { cx: 390, cy: 160, r: 18, fill: '#2a2a2e', stroke: '#555', 'stroke-width': 3 }, g);
    /* air box */
    mk('rect', { x: 200, y: 420, width: 250, height: 280, rx: 30, fill: '#2c2f36', stroke: '#16171b', 'stroke-width': 4 }, g);
    mk('path', { d: 'M 450,520 C 520,520 540,480 600,480', fill: 'none', stroke: '#18191d', 'stroke-width': 58, 'stroke-linecap': 'round' }, g);
    /* engine */
    mk('rect', { x: 600, y: 220, width: 450, height: 420, rx: 40, fill: '#34373f', stroke: '#16171b', 'stroke-width': 5 }, g);
    for (var j = 0; j < 6; j++) mk('rect', { x: 640 + j * 66, y: 380, width: 40, height: 200, rx: 12, fill: '#2b2e35' }, g);
    if (o.leak) {
      ['M 610,600 q 40,40 90,10 q 40,40 100,6 q 30,50 90,2 l 0,40 q -150,40 -280,0 Z', 'M 1000,560 q 30,30 46,80 l -30,10 q -20,-40 -16,-90 Z'].forEach(function (d) { mk('path', { d: d, fill: 'url(#ucwet)', opacity: 0.95 }, g); });
      [[660, 690], [760, 700], [1030, 680]].forEach(function (p) { mk('ellipse', { cx: p[0], cy: p[1], rx: 9, ry: 14, fill: '#120b05' }, g); mk('circle', { cx: p[0] - 3, cy: p[1] - 5, r: 3, fill: '#fff', opacity: 0.4 }, g); });
    }
    /* oil cap */
    mk('circle', { cx: 720, cy: 300, r: 46, fill: '#16171a', stroke: '#f2c21b', 'stroke-width': 6 }, g);
    mk('path', { d: 'M 694,310 L 742,310 L 752,296 L 762,300 L 748,316 L 694,316 Z M 700,310 L 704,294 L 726,294 L 730,310 Z M 712,294 L 712,286 L 722,286', fill: '#f2c21b' }, g);
    /* dipstick */
    mk('path', { d: 'M 560,720 L 546,440', stroke: '#5f636b', 'stroke-width': 12, 'stroke-linecap': 'round' }, g);
    mk('circle', { cx: 544, cy: 410, r: 26, fill: 'none', stroke: '#ffb400', 'stroke-width': 13 }, g);
    /* brake fluid + coolant + washer */
    mk('rect', { x: 1180, y: 160, width: 120, height: 120, rx: 18, fill: 'rgba(240,230,190,.7)', stroke: '#cfc7a2', 'stroke-width': 3 }, g);
    mk('rect', { x: 1184, y: 200, width: 112, height: 76, rx: 12, fill: '#d6a93a', opacity: 0.8 }, g);
    mk('circle', { cx: 1240, cy: 160, r: 24, fill: '#1b1b1e' }, g);
    mk('rect', { x: 1150, y: 390, width: 190, height: 250, rx: 26, fill: 'rgba(245,245,245,.55)', stroke: '#d8d8d8', 'stroke-width': 4 }, g);
    mk('rect', { x: 1156, y: 470, width: 178, height: 164, rx: 20, fill: '#2fbf71', opacity: 0.8 }, g);
    if (o.milky) {
      mk('path', { d: 'M 1156,470 L 1334,470 L 1334,500 q -30,14 -60,0 q -30,16 -60,2 q -30,14 -58,-2 Z', fill: '#6b4a2a', opacity: 0.95 }, g);
      [[1190, 512], [1260, 520], [1300, 508]].forEach(function (p) { mk('ellipse', { cx: p[0], cy: p[1], rx: 14, ry: 8, fill: '#5a3d22' }, g); });
    }
    mk('line', { x1: 1150, y1: 460, x2: 1180, y2: 460, stroke: '#333', 'stroke-width': 4 }, g); mk('line', { x1: 1150, y1: 560, x2: 1180, y2: 560, stroke: '#333', 'stroke-width': 4 }, g);
    txt(g, 1215, 452, 'MAX', 'usedcar-tiny'); txt(g, 1215, 552, 'MIN', 'usedcar-tiny');
    mk('circle', { cx: 1245, cy: 384, r: 32, fill: '#1b1b1e' }, g);
    mk('circle', { cx: 1400, cy: 740, r: 26, fill: '#2a6ad8', stroke: '#173f86', 'stroke-width': 4 }, g);
    txt(g, 320, 372, 'Battery'); txt(g, 545, 358, 'Dipstick'); txt(g, 720, 222, 'Oil cap'); txt(g, 1245, 690, 'Coolant tank'); txt(g, 825, 676, 'Engine'); txt(g, 325, 740, 'Air filter');
    return g;
  };
  /* Underneath: on a creeper, looking up. Front of the car is on the right. o: { frame, leak } */
  ART.underside = function (parent, car, o) {
    o = o || {}; var g = mk('g', {}, parent);
    mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#121418' }, g);
    mk('rect', { x: 140, y: 110, width: 1320, height: 680, rx: 70, fill: '#23262c' }, g);
    [[180, 60], [180, 750], [1260, 60], [1260, 750]].forEach(function (p) { mk('rect', { x: p[0], y: p[1], width: 160, height: 92, rx: 20, fill: '#0e0f12' }, g); for (var i = 1; i < 6; i++) mk('line', { x1: p[0] + i * 27, y1: p[1] + 6, x2: p[0] + i * 27, y2: p[1] + 86, stroke: '#24262b', 'stroke-width': 5 }, g); });
    mk('rect', { x: 180, y: 220, width: 1240, height: 42, fill: '#3a3e46', stroke: '#2a2d33', 'stroke-width': 3 }, g);
    mk('rect', { x: 180, y: 638, width: 1240, height: 42, fill: '#3a3e46', stroke: '#2a2d33', 'stroke-width': 3 }, g);
    [520, 1000].forEach(function (x) { mk('rect', { x: x, y: 262, width: 28, height: 376, fill: '#353840' }, g); });
    if (o.frame) {
      [[610, 650, 46, 20], [690, 664, 60, 22], [780, 652, 40, 18], [850, 666, 30, 14]].forEach(function (r) { mk('ellipse', { cx: r[0], cy: r[1], rx: r[2], ry: r[3], fill: '#9a5222' }, g); mk('ellipse', { cx: r[0] + 6, cy: r[1] + 2, rx: r[2] * 0.5, ry: r[3] * 0.45, fill: '#c46a2a' }, g); });
      [[700, 660], [800, 656]].forEach(function (p) { mk('ellipse', { cx: p[0], cy: p[1], rx: 16, ry: 9, fill: '#050505' }, g); });
      for (var k = 0; k < 7; k++) mk('rect', { x: 600 + k * 38, y: 682 + (k % 2) * 6, width: 12, height: 8, fill: '#7a3e18' }, g);
    } else {
      [[640, 660], [760, 652]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 6, fill: '#6b4a2e', opacity: 0.6 }, g); });
    }
    mk('path', { d: 'M 1080,450 L 900,450 M 880,450 L 560,450 M 330,450 L 190,450', stroke: '#8f6d55', 'stroke-width': 30, 'stroke-linecap': 'round' }, g);
    mk('rect', { x: 780, y: 428, width: 110, height: 44, rx: 18, fill: '#8a735f' }, g);
    mk('rect', { x: 330, y: 405, width: 240, height: 90, rx: 40, fill: '#7d6a5c' }, g);
    [[640, 446], [700, 456], [470, 440], [980, 452]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 5, fill: '#b5682e', opacity: 0.8 }, g); });
    mk('rect', { x: 820, y: 370, width: 260, height: 160, rx: 40, fill: '#555a64' }, g);
    mk('rect', { x: 260, y: 520, width: 330, height: 100, rx: 30, fill: '#2d3036' }, g);
    mk('rect', { x: 1080, y: 340, width: 220, height: 220, rx: 18, fill: '#4a4e57' }, g);
    mk('circle', { cx: 1190, cy: 520, r: 14, fill: '#8c9099' }, g);
    if (o.leak) {
      mk('rect', { x: 1084, y: 470, width: 212, height: 86, rx: 16, fill: 'url(#ucwet)', opacity: 0.9 }, g);
      [[1120, 580], [1200, 596], [1260, 576]].forEach(function (p) { mk('ellipse', { cx: p[0], cy: p[1], rx: 8, ry: 13, fill: '#1a1008' }, g); });
    }
    txt(g, 730, 720, 'Frame rail'); txt(g, 1190, 330, 'Oil pan'); txt(g, 640, 410, 'Exhaust pipe'); txt(g, 950, 360, 'Transmission'); txt(g, 425, 660, 'Gas tank');
    return g;
  };
  /* Inside, from the driver's seat. o: { started, cel, worn } */
  ART.interior = function (parent, car, o) {
    o = o || {}; var g = mk('g', {}, parent), d = {};
    mk('rect', { x: 0, y: 0, width: 1600, height: 260, fill: 'url(#ucsky)' }, g);
    mk('path', { d: 'M 0,0 L 140,0 L 40,260 L 0,260 Z M 1600,0 L 1460,0 L 1560,260 L 1600,260 Z', fill: '#1d1f24' }, g);
    mk('path', { d: 'M 0,220 Q 800,150 1600,220 L 1600,640 L 0,640 Z', fill: '#2a2c32' }, g);
    mk('path', { d: 'M 0,220 Q 800,150 1600,220 L 1600,240 Q 800,172 0,240 Z', fill: '#3a3d45' }, g);
    mk('rect', { x: 380, y: 200, width: 500, height: 200, rx: 40, fill: '#17181c' }, g);
    [[510, 300, 'mph'], [750, 300, 'rpm']].forEach(function (c, i) {
      mk('circle', { cx: c[0], cy: c[1], r: 82, fill: '#0d0e11', stroke: '#4a4d55', 'stroke-width': 4 }, g);
      for (var t = 0; t <= 8; t++) { var a = (-210 + t * 30) * Math.PI / 180; mk('line', { x1: c[0] + Math.cos(a) * 70, y1: c[1] + Math.sin(a) * 70, x2: c[0] + Math.cos(a) * 58, y2: c[1] + Math.sin(a) * 58, stroke: '#cfd3da', 'stroke-width': 3 }, g); }
      var na = (i === 1 && o.started ? -170 : -210) * Math.PI / 180;
      mk('line', { x1: c[0], y1: c[1], x2: c[0] + Math.cos(na) * 64, y2: c[1] + Math.sin(na) * 64, stroke: '#ff5a3c', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      mk('circle', { cx: c[0], cy: c[1], r: 7, fill: '#ff5a3c' }, g);
    });
    mk('rect', { x: 466, y: 334, width: 90, height: 28, rx: 4, fill: '#18261c' }, g);
    var od = mk('text', { x: 511, y: 356, 'text-anchor': 'middle', class: 'usedcar-odo' }, g); od.textContent = ('000000' + car.miles).slice(-6);
    d.lights = mk('g', {}, g);
    var L = [['cel', 630, 246, '#ffb21c'], ['oil', 630, 290, '#ff3b30'], ['bat', 630, 334, '#ff3b30']];
    d.lamp = {};
    L.forEach(function (l) {
      var lg = mk('g', { opacity: (l[0] === 'cel' && o.started && o.cel) ? 1 : 0.12 }, d.lights);
      if (l[0] === 'cel') mk('path', { d: 'M ' + (l[1] - 22) + ',' + (l[2] - 6) + ' h 8 v -8 h 20 v 6 h 10 l 6,-6 v 26 l -6,-6 h -6 v 8 h -24 l -8,-8 Z', fill: l[3] }, lg);
      else if (l[0] === 'oil') mk('path', { d: 'M ' + (l[1] - 24) + ',' + (l[2] + 8) + ' h 34 l 14,-14 l 4,4 l -12,16 h -40 Z M ' + (l[1] - 14) + ',' + (l[2] - 6) + ' h 18 v 6 h -18 Z', fill: l[3] }, lg);
      else { mk('rect', { x: l[1] - 22, y: l[2] - 12, width: 44, height: 26, rx: 3, fill: 'none', stroke: l[3], 'stroke-width': 5 }, lg); mk('path', { d: 'M ' + (l[1] - 14) + ',' + (l[2] - 18) + ' v 6 M ' + (l[1] + 14) + ',' + (l[2] - 18) + ' v 6', stroke: l[3], 'stroke-width': 5 }, lg); }
      d.lamp[l[0]] = lg;
    });
    mk('circle', { cx: 630, cy: 560, r: 170, fill: 'none', stroke: '#1c1d22', 'stroke-width': 36 }, g);
    mk('path', { d: 'M 470,560 L 560,560 M 700,560 L 790,560 M 630,600 L 630,720', stroke: '#1c1d22', 'stroke-width': 30 }, g);
    mk('rect', { x: 560, y: 520, width: 140, height: 100, rx: 30, fill: '#25272d' }, g);
    if (o.worn) { mk('path', { d: 'M 500,430 A 170 170 0 0 1 560,400', stroke: '#6d6f76', 'stroke-width': 14, fill: 'none' }, g); mk('path', { d: 'M 700,400 A 170 170 0 0 1 760,430', stroke: '#6d6f76', 'stroke-width': 14, fill: 'none' }, g); }
    mk('rect', { x: 1020, y: 240, width: 240, height: 330, rx: 20, fill: '#1f2126' }, g);
    mk('rect', { x: 1045, y: 265, width: 190, height: 120, rx: 8, fill: '#0f1a24' }, g);
    [1080, 1140, 1200].forEach(function (x) { mk('circle', { cx: x, cy: 440, r: 20, fill: '#2f3239', stroke: '#45484f', 'stroke-width': 3 }, g); });
    mk('circle', { cx: 1340, cy: 460, r: 46, fill: '#1b1c20', stroke: o.started ? '#3ecf8e' : '#d0453c', 'stroke-width': 6 }, g);
    txt(g, 1340, 456, 'START', 'usedcar-btn'); txt(g, 1340, 478, 'STOP', 'usedcar-btn');
    mk('rect', { x: 0, y: 640, width: 1600, height: 260, fill: '#2b2622' }, g);
    mk('path', { d: 'M 260,640 L 320,640 L 312,664 L 268,664 Z', fill: '#0c0c0e', stroke: '#555', 'stroke-width': 3 }, g);
    for (var p = 0; p < 6; p++) mk('rect', { x: 274 + p * 6, y: 648, width: 3, height: 8, fill: '#c0a050' }, g);
    txt(g, 290, 700, 'OBD port');
    mk('path', { d: 'M 590,640 L 600,760 M 740,640 L 745,720', stroke: '#3a3b40', 'stroke-width': 14 }, g);
    mk('rect', { x: 540, y: 750, width: 120, height: 82, rx: 12, fill: '#1b1b1e' }, g);
    if (o.worn) { mk('rect', { x: 556, y: 762, width: 88, height: 58, rx: 10, fill: '#9aa0a8' }, g); mk('rect', { x: 540, y: 750, width: 120, height: 82, rx: 12, fill: 'none', stroke: '#1b1b1e', 'stroke-width': 10 }, g); }
    else for (var r = 0; r < 5; r++) mk('line', { x1: 552, y1: 764 + r * 14, x2: 648, y2: 764 + r * 14, stroke: '#34353b', 'stroke-width': 5 }, g);
    mk('rect', { x: 720, y: 710, width: 54, height: 150, rx: 10, fill: '#1b1b1e' }, g);
    if (o.worn) mk('rect', { x: 728, y: 790, width: 38, height: 52, rx: 8, fill: '#8c9199' }, g);
    txt(g, 660, 890, 'Pedals');
    mk('path', { d: 'M 60,900 L 90,760 L 330,740 L 330,900 Z', fill: o.flood ? '#5f5038' : '#3d4148' }, g);
    if (o.flood) { mk('path', { d: 'M 84,800 Q 200,792 330,790', stroke: '#c9b48a', 'stroke-width': 6, fill: 'none' }, g); [[150, 840], [240, 860], [290, 820]].forEach(function (q) { mk('ellipse', { cx: q[0], cy: q[1], rx: 26, ry: 10, fill: '#4a3c28' }, g); }); }
    mk('path', { d: 'M 90,760 L 330,740 L 300,690 L 110,700 Z', fill: '#3a332d', stroke: '#1d1916', 'stroke-width': 4 }, g);
    txt(g, 200, 680, 'Carpet');
    mk('path', { d: 'M 1270,900 L 1300,720 Q 1450,690 1600,700 L 1600,900 Z', fill: '#3a3d44' }, g);
    mk('rect', { x: 1300, y: 850, width: 300, height: 18, fill: '#505560' }, g);
    mk('circle', { cx: 1360, cy: 859, r: 16, fill: o.flood ? '#8a4b1c' : '#b9bec7', stroke: '#2a2c31', 'stroke-width': 3 }, g);
    txt(g, 1440, 828, 'Seat bolt');
    mk('circle', { cx: 1480, cy: 330, r: 56, fill: 'rgba(255,255,255,.08)', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 3 }, g);
    txt(g, 1480, 346, '👃', 'usedcar-emoji');
    txt(g, 1480, 420, 'Smell the air');
    return d;
  };
  /* One tire's tread, seen head-on. o: { depth: [inner, center, outer] in 32nds } */
  var GROOVES = [470, 570, 670];
  ART.tire = function (parent, car, o) {
    o = o || {}; var g = mk('g', {}, parent), dp = o.depth || [7, 7, 7];
    mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#30333b' }, g);
    mk('rect', { x: 0, y: 700, width: 1600, height: 200, fill: '#474b53' }, g);
    mk('path', { d: 'M 320,140 Q 570,-40 820,140 L 820,60 L 320,60 Z', fill: car.color, stroke: shade(car.color, -0.4), 'stroke-width': 4 }, g);
    mk('rect', { x: 370, y: 110, width: 400, height: 760, rx: 70, fill: '#1e1f23' }, g);
    var ribs = [[380, 456], [484, 556], [584, 656], [684, 760]];
    ribs.forEach(function (rb, i) {
      var depthHere = i === 0 ? dp[0] : i === 3 ? dp[2] : Math.min(dp[i - 1], dp[i]);
      var smooth = depthHere <= 2;
      mk('rect', { x: rb[0], y: 124, width: rb[1] - rb[0], height: 732, rx: 16, fill: smooth ? '#2c2d33' : '#26272c' }, g);
      if (!smooth) for (var y = 150; y < 840; y += 46) mk('line', { x1: rb[0] + 8, y1: y + (i % 2) * 20, x2: rb[1] - 8, y2: y + 10 + (i % 2) * 20, stroke: '#141518', 'stroke-width': 4 }, g);
      else mk('rect', { x: rb[0] + 12, y: 140, width: 10, height: 700, rx: 5, fill: '#fff', opacity: 0.06 }, g);
    });
    GROOVES.forEach(function (gx, i) {
      var d = dp[i], w = 8 + d * 2.4;
      mk('rect', { x: gx - w / 2, y: 120, width: w, height: 740, fill: d <= 2 ? '#3a3b42' : d <= 4 ? '#151519' : '#050506' }, g);
    });
    txt(g, 420, 96, '◀ inner edge'); txt(g, 720, 96, 'outer edge ▶');
    return g;
  };
  /* The penny, Lincoln's head silhouette. headDown = how you put it in a groove. */
  ART.penny = function (parent, x, y, r, headDown) {
    var g = mk('g', { transform: 'translate(' + x + ',' + y + ')' }, parent);
    mk('circle', { cx: 0, cy: 0, r: r, fill: 'url(#ucpenny)', stroke: '#7a3c1a', 'stroke-width': Math.max(2, r * 0.04) }, g);
    mk('circle', { cx: 0, cy: 0, r: r * 0.88, fill: 'none', stroke: '#c97a45', 'stroke-width': Math.max(1.5, r * 0.025) }, g);
    var head = mk('g', { transform: (headDown ? 'rotate(180) ' : '') + 'translate(0,' + (-0.1 * r) + ') scale(' + (1.2 * r) + ')' }, g);
    mk('path', { d: 'M -0.18,-0.5 Q 0.12,-0.62 0.22,-0.38 Q 0.3,-0.25 0.26,-0.12 L 0.34,-0.02 L 0.26,0.04 Q 0.27,0.16 0.14,0.2 L 0.14,0.36 Q 0.3,0.42 0.4,0.6 L -0.42,0.6 Q -0.36,0.36 -0.2,0.3 Q -0.34,0.1 -0.32,-0.12 Q -0.32,-0.4 -0.18,-0.5 Z', fill: '#8a4420', opacity: 0.6 }, head);
    return g;
  };
  ART.magnet = function (parent, x, y) {
    var g = mk('g', { transform: 'translate(' + x + ',' + y + ')' }, parent);
    mk('path', { d: 'M -44,-10 L -44,40 A 44 44 0 0 0 44,40 L 44,-10 L 20,-10 L 20,40 A 20 20 0 0 1 -20,40 L -20,-10 Z', fill: '#d4252f', stroke: '#7a1016', 'stroke-width': 4 }, g);
    mk('rect', { x: -44, y: -34, width: 24, height: 26, fill: '#cfd3da', stroke: '#6f747c', 'stroke-width': 3 }, g);
    mk('rect', { x: 20, y: -34, width: 24, height: 26, fill: '#cfd3da', stroke: '#6f747c', 'stroke-width': 3 }, g);
    return g;
  };
  /* Trunk open, floor lifted. o: { flood } */
  ART.trunk = function (parent, car, o) {
    o = o || {}; var g = mk('g', {}, parent), col = car.color, dk = shade(col, -0.4);
    mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: col }, g);
    mk('rect', { x: 0, y: 0, width: 1600, height: 150, fill: shade(col, -0.25) }, g);
    mk('rect', { x: 160, y: 180, width: 1280, height: 640, rx: 30, fill: '#1f2125', stroke: '#0b0b0d', 'stroke-width': 18 }, g);
    mk('path', { d: 'M 300,210 L 1300,210 L 1340,470 L 260,470 Z', fill: '#3d4047', stroke: '#2a2c31', 'stroke-width': 4 }, g);
    mk('path', { d: 'M 200,500 L 1400,500 L 1420,800 L 180,800 Z', fill: '#34363c' }, g);
    mk('ellipse', { cx: 800, cy: 660, rx: 390, ry: 130, fill: '#121316' }, g);
    if (o.flood) {
      mk('ellipse', { cx: 800, cy: 668, rx: 370, ry: 116, fill: 'none', stroke: '#6b5a3e', 'stroke-width': 18 }, g);
      mk('path', { d: 'M 440,640 Q 800,600 1160,640', stroke: '#c9b48a', 'stroke-width': 6, fill: 'none' }, g);
      [[560, 720], [1040, 710], [800, 760]].forEach(function (q) { mk('ellipse', { cx: q[0], cy: q[1], rx: 34, ry: 12, fill: '#8a4b1c' }, g); });
    }
    mk('ellipse', { cx: 800, cy: 660, rx: 250, ry: 86, fill: '#1b1c20', stroke: '#2c2d33', 'stroke-width': 6 }, g);
    mk('ellipse', { cx: 800, cy: 660, rx: 110, ry: 38, fill: o.flood ? '#7c6a58' : '#8a8f98', stroke: '#555', 'stroke-width': 4 }, g);
    mk('rect', { x: 1090, y: 560, width: 120, height: 40, rx: 8, fill: '#3a3d44' }, g);
    txt(g, 800, 270, 'Trunk floor (lifted)'); txt(g, 800, 870, 'Spare-tire well');
    return g;
  };
  /* Paperwork on a table: the title and the maintenance records. */
  ART.papers = function (parent, car, o) {
    o = o || {}; var g = mk('g', {}, parent);
    mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#6b4a2e' }, g);
    for (var i = 0; i < 14; i++) mk('path', { d: 'M 0,' + (i * 66 + 20) + ' Q 800,' + (i * 66 + (i % 2 ? 40 : 0)) + ' 1600,' + (i * 66 + 24), stroke: '#5d4027', 'stroke-width': 3, fill: 'none' }, g);
    mk('rect', { x: 100, y: 60, width: 740, height: 790, fill: '#f4efe1', stroke: '#7d9a8a', 'stroke-width': 10 }, g);
    mk('rect', { x: 122, y: 82, width: 696, height: 746, fill: 'none', stroke: '#a9c0b2', 'stroke-width': 3, 'stroke-dasharray': '10 6' }, g);
    txt(g, 470, 150, 'CERTIFICATE OF TITLE', 'usedcar-doch');
    txt(g, 470, 188, 'MOTOR VEHICLE DEPARTMENT', 'usedcar-doc');
    var rows = [['VIN', car.vinTitle], ['YEAR', String(car.year)], ['BODY', car.typeName.toUpperCase()], ['COLOR', car.colorName.toUpperCase()], ['OWNER', car.titleOwner.toUpperCase()], ['TITLE BRAND', car.titleBrand]];
    rows.forEach(function (r, k) {
      var yy = 270 + k * 92;
      var a = mk('text', { x: 150, y: yy, class: 'usedcar-docl' }, g); a.textContent = r[0];
      var b = mk('text', { x: 150, y: yy + 40, class: k === 0 ? 'usedcar-docv usedcar-mono' : 'usedcar-docv' }, g); b.textContent = r[1];
      mk('line', { x1: 150, y1: yy + 52, x2: 790, y2: yy + 52, stroke: '#cbbf9e', 'stroke-width': 2 }, g);
    });
    if (car.titleBrand !== 'CLEAN') {
      var st = mk('text', { x: 470, y: 560, 'text-anchor': 'middle', class: 'usedcar-stamp', transform: 'rotate(-18 470 560)' }, g); st.textContent = car.titleBrand;
    }
    mk('path', { d: 'M 900,140 L 1060,140 L 1090,110 L 1500,110 L 1500,830 L 900,830 Z', fill: '#e9cf8f', stroke: '#b89a52', 'stroke-width': 4 }, g);
    mk('rect', { x: 940, y: 170, width: 520, height: 620, fill: '#fbfaf5', stroke: '#ccc' }, g);
    txt(g, 1200, 222, 'SERVICE RECORDS', 'usedcar-doch2');
    car.records.forEach(function (r, k) { var t = mk('text', { x: 970, y: 290 + k * 62, class: 'usedcar-docv2' }, g); t.textContent = r; });
    return g;
  };
  /* Road for the test drive. Car faces right. */
  ART.road = function (parent) {
    var g = mk('g', {}, parent), L = {};
    mk('rect', { x: 0, y: 0, width: 1600, height: 640, fill: 'url(#ucsky)' }, g);
    mk('path', { d: 'M 0,560 Q 250,470 520,540 Q 800,440 1100,530 Q 1350,470 1600,520 L 1600,640 L 0,640 Z', fill: '#9cc79a' }, g);
    mk('rect', { x: 0, y: 590, width: 1600, height: 50, fill: '#7fb069' }, g);
    L.trees = mk('g', {}, g);
    for (var i = 0; i < 6; i++) { var tx = i * 400 + 120; mk('rect', { x: tx - 8, y: 540, width: 16, height: 60, fill: '#6b4a2e' }, L.trees); mk('circle', { cx: tx, cy: 520, r: 46, fill: '#4f8a4a' }, L.trees); mk('circle', { cx: tx + 26, cy: 540, r: 30, fill: '#5c9a55' }, L.trees); }
    mk('rect', { x: 0, y: 640, width: 1600, height: 260, fill: '#3b3e45' }, g);
    mk('rect', { x: 0, y: 650, width: 1600, height: 6, fill: '#e8e8e8' }, g);
    mk('rect', { x: 0, y: 880, width: 1600, height: 6, fill: '#e8e8e8' }, g);
    L.dash = mk('g', {}, g);
    for (var j = 0; j < 16; j++) mk('rect', { x: j * 120, y: 712, width: 64, height: 7, fill: '#f2c21b' }, L.dash);
    L.bumps = mk('g', {}, g);
    L.sign = mk('g', { opacity: 0 }, g);
    mk('rect', { x: -5, y: 470, width: 10, height: 180, fill: '#8a8f98' }, L.sign);
    mk('path', { d: 'M -22,400 L 22,400 L 52,430 L 52,474 L 22,504 L -22,504 L -52,474 L -52,430 Z', fill: '#c8202a', stroke: '#fff', 'stroke-width': 5 }, L.sign);
    txt(L.sign, 0, 462, 'STOP', 'usedcar-stop');
    L.car = mk('g', {}, g);
    L.fx = mk('g', {}, g);
    return L;
  };
  CC.usedcarArt = ART;

  /* =================== the car for sale =================== */
  var COLORS = [['#c8ccd2', 'silver'], ['#2f5d9e', 'blue'], ['#9e2a2b', 'red'], ['#eeeeea', 'white'], ['#33363d', 'black'], ['#4f6b4a', 'green'], ['#7a7f88', 'gray'], ['#b8925a', 'tan']];
  var TYPENAME = { sedan: 'compact sedan', hatch: 'hatchback', suv: 'small SUV', pickup: 'pickup truck', coupe: 'sport coupe' };
  var NAMES = ['Jordan Lee', 'Casey Park', 'Riley Diaz', 'Morgan Shaw', 'Taylor Brooks', 'Avery Kim', 'Sam Novak', 'Jamie Cole'];
  var FLAG = {
    rocker: { n: 'Rust on the rocker panels', cat: 'fix', cost: 450, where: 'Driver side: the strip under the doors', how: 'Look', diag: 'Rust on the rocker panels. Still surface rust: about $450 to repair.' },
    frame: { n: 'Rotted frame', cat: 'walk', where: 'Underneath', how: '🔦 Flashlight', diag: 'The frame is rusted through in two spots. Not safe in a crash. I would not buy it.' },
    scratches: { n: 'Deep scratches on the driver door', cat: 'fix', cost: 400, where: 'Driver side: the front door', how: 'Look', diag: 'Deep scratches through the paint on the driver door. Cosmetic: the body shop can fill, prime, and paint the spot for about $400.' },
    chips: { n: 'Chipped paint on the front fender', cat: 'fix', cost: 100, where: 'Driver side: the front fender', how: 'Look', diag: 'Paint chips on the front fender. Cosmetic: touch-up paint and primer, about $100.' },
    windshield: { n: 'Cracked windshield', cat: 'fix', cost: 300, where: 'Front: the windshield', how: 'Look closely (zoom in)', diag: 'The windshield has a star-shaped crack from a stone chip, in front of the driver. A new windshield: about $300.' },
    haze: { n: 'Cloudy headlight', cat: 'fix', cost: 80, where: 'Front: the driver-side headlight', how: 'Look', diag: 'The driver-side headlight lens is cloudy. Polishing and resealing the lens: about $80.' },
    battery: { n: 'Corroded battery terminals', cat: 'fix', cost: 40, where: 'Under the hood: the battery', how: 'Look closely', diag: 'Crusty corrosion on both battery terminals. Cleaning the terminals and clamps: about $40. The battery itself tested OK.' },
    scuff: { n: 'Scuffed bumper', cat: 'fix', cost: 150, where: 'Front or rear bumper', how: 'Look', diag: 'Scuffed paint on the BUMPER. Cosmetic: sanding and repainting the plastic bumper cover, about $150.' },
    paint: { n: 'Paint doesn’t match, uneven gaps', cat: 'inspect', cost: 900, where: 'Driver side and front', how: 'Look closely', diag: 'This car was in an accident. The PANEL was repaired and repainted. Frame is straight. Worth about $900 less.' },
    filler: { n: 'Body filler (magnet won’t stick)', cat: 'inspect', cost: 0, where: 'Driver side', how: '🧲 Magnet', diag: 'Thick body filler in the PANEL (part of that accident repair).' },
    tirewear: { n: 'Uneven tire wear', cat: 'fix', cost: 260, where: 'Tires', how: 'Look, 🪙 penny', diag: 'Front tires are worn on the inside edge: two new tires, about $260.' },
    treadlow: { n: 'Tread worn out (2/32 inch)', cat: 'fix', cost: 560, where: 'Tires', how: '🪙 Penny / tread gauge', diag: 'Tires are down to 2/32 inch. All four need replacing: about $560.' },
    pull: { n: 'Pulls to one side', cat: 'fix', cost: 120, where: 'Test drive', how: '🚗 Test drive', diag: 'Alignment is off: about $120.' },
    oilleak: { n: 'Oil leak', cat: 'inspect', cost: 300, where: 'Under the hood and underneath', how: 'Look, 🔦 flashlight', diag: 'Valve cover gasket is leaking oil: about $300.' },
    milky: { n: 'Milky oil (coolant in the oil)', cat: 'walk', where: 'Under the hood', how: '🧻 Paper towel on the dipstick', diag: 'Coolant is mixing into the oil: blown head gasket. $2,500 or more. Walk away.' },
    smoke: { n: 'Smoke at startup', cat: 'walk', where: 'Test drive and the tailpipe', how: '🚗 Test drive', diag: '' },
    cel: { n: 'Check-engine light stays on', cat: 'inspect', cost: 240, where: 'Interior: the dash', how: 'Press START, 🔌 scanner', diag: 'Code P0171 (engine running lean): a cracked air intake hose. About $240.' },
    cleared: { n: 'Codes cleared recently (monitors NOT READY)', cat: 'inspect', cost: 450, where: 'Interior', how: '🔌 OBD scanner', diag: 'The codes had been erased. After a 20-minute drive the light came back: P0301, a misfire. New coil and spark plugs: about $450.' },
    flood: { n: 'Flood damage', cat: 'walk', where: 'Interior and trunk', how: '🔦 Flashlight, 👃 smell', diag: 'Water got into this car: rusty seat bolts, silt under the carpet, corroded wiring. Flood cars get electrical problems for years. Walk away.' },
    odo: { n: 'Mileage doesn’t match the wear', cat: 'walk', where: 'Interior and paperwork', how: 'Look', diag: '' },
    title: { n: 'Title problem', cat: 'walk', where: 'Paperwork', how: 'Read the title', diag: '' },
    vin: { n: 'VINs don’t match', cat: 'walk', where: 'Dash, door sticker, title', how: '🔢 VIN compare', diag: '' },
    brakes: { n: 'Grinding brakes', cat: 'fix', cost: 380, where: 'Test drive', how: '🚗 Test drive', diag: 'Brake pads are worn to the metal and the rotors are scored: about $380.' },
    clunk: { n: 'Clunk over bumps', cat: 'inspect', cost: 650, where: 'Test drive', how: '🚗 Test drive', diag: 'Worn sway-bar links and a front strut mount: about $650.' },
    slip: { n: 'Slipping transmission', cat: 'walk', where: 'Test drive', how: '🚗 Test drive', diag: 'The transmission slips between gears: a rebuild is about $3,200. Walk away.' }
  };
  function rollFlags() {
    var P = pick(['clean', 'clean', 'clean', 'fixer', 'flood', 'wreck', 'tired', 'engine', 'hider', 'trans', 'rust', 'burner']), f = [], v = {};
    function maybe(k, p) { if (Math.random() < p) f.push(k); }
    if (P === 'clean') maybe('treadlow', 0.4);
    else if (P === 'fixer') { f.push('tirewear', 'pull', pick(['brakes', 'rocker'])); }
    else if (P === 'flood') { f.push('flood'); maybe('title', 0.5); v.title = 'SALVAGE'; maybe('cel', 0.4); }
    else if (P === 'wreck') { f.push('paint', 'filler'); if (Math.random() < 0.5) { f.push('vin'); v.vin = 'door'; } else { f.push('title'); v.title = 'REBUILT'; } if (Math.random() < 0.5) f.push('tirewear', 'pull'); }
    else if (P === 'tired') { f.push('odo', 'brakes'); maybe('clunk', 0.5); maybe('treadlow', 0.5); }
    else if (P === 'engine') { f.push('milky', 'smoke'); v.smoke = 'white'; maybe('oilleak', 0.5); }
    else if (P === 'hider') { f.push('cleared', 'oilleak'); maybe('rocker', 0.5); if (Math.random() < 0.3) { f.push('title'); v.title = 'OWNER'; } }
    else if (P === 'trans') { f.push('slip', 'cel'); maybe('clunk', 0.5); if (Math.random() < 0.35) { f.push('vin'); v.vin = pick(['title', 'year']); } }
    else if (P === 'rust') { f.push('frame', 'rocker'); maybe('clunk', 0.5); }
    else { f.push('smoke', 'oilleak'); v.smoke = 'blue'; maybe('cel', 0.5); }
    /* cosmetic paint damage: bargaining points, not deal-breakers */
    if (P === 'clean') maybe('chips', 0.2);
    else { maybe('scratches', 0.3); maybe('chips', 0.3); }
    return { flags: f, v: v, profile: P };
  }
  function makeCar() {
    var roll = rollFlags(), wreck = roll.flags.indexOf('paint') >= 0;
    /* about half the cars without accident repair are her photographed blue sedan */
    var usePhoto = !wreck && Math.random() < 0.5;
    var type = usePhoto ? 'sedan' : pick(['sedan', 'sedan', 'hatch', 'suv', 'pickup']), col = usePhoto ? COLORS[1] : pick(COLORS), year = rint(2011, 2019);
    var car = { type: type, typeName: TYPENAME[type], color: col[0], colorName: col[1], year: year, F: {}, v: roll.v, profile: roll.profile };
    roll.flags.forEach(function (k) { car.F[k] = true; });
    car.photo = type === 'sedan' && col[1] === 'blue' && !wreck;
    if (car.photo) {
      /* batch 25: defects her front and rear photos can show. Saved on the car, so every view agrees. */
      var pc = roll.profile === 'clean' ? 0.12 : 0.25;
      if (Math.random() < pc) car.F.windshield = true;
      if (Math.random() < pc) { car.F.haze = true; car.v.haze = 0.55 + Math.random() * 0.4; }
      if (Math.random() < pc) { car.F.scuff = true; car.v.scuff = pick(['front', 'rear']); }
      if (Math.random() < pc) car.F.battery = true; /* batch 26: shown only in the battery close-up */
    }
    car.v.panel = pick(['fdoor', 'fender']);
    car.v.smoke = car.v.smoke || 'blue';
    car.seller = pick(NAMES); car.sellerFirst = car.seller.split(' ')[0];
    car.miles = car.F.odo ? rint(38, 46) * 1000 + rint(0, 999) : rint(68, 145) * 1000 + rint(0, 999);
    var base = 3200 + (year - 2010) * 700 + { sedan: 0, hatch: -300, suv: 1500, pickup: 2600 }[type] - Math.max(0, car.miles - 80000) * 0.02;
    if (car.F.odo) base -= 400;
    car.price = Math.max(2900, Math.round(base / 100) * 100);
    car.vin = makeVin(year); car.vinDoor = car.vin; car.vinTitle = car.vin; car.listYear = year;
    if (car.F.vin) {
      if (car.v.vin === 'door') { car.vinDoor = fixCheck(car.vin.slice(0, 11) + String(100000 + rint(0, 899999)).slice(-6)); }
      else if (car.v.vin === 'title') { car.vinTitle = makeVin(year); }
      else { car.listYear = Math.min(2021, year + rint(2, 3)); }
    }
    car.titleBrand = car.F.title && car.v.title !== 'OWNER' ? car.v.title : 'CLEAN';
    car.titleOwner = car.F.title && car.v.title === 'OWNER' ? pick(NAMES.filter(function (n) { return n !== car.seller; })) : car.seller;
    var base32 = car.F.treadlow ? 2 : rint(6, 8);
    car.depth = [base32, Math.max(2, base32 - 1), base32];
    if (car.F.tirewear) car.depth[0] = car.F.treadlow ? 1 : 2;
    car.rustSpots = []; for (var i = 0; i < 9; i++) car.rustSpots.push([Math.random(), 0.25 + Math.random() * 0.6, 8 + Math.random() * 12]);
    car.plate = pick(['KT', 'MR', 'JX', 'PL', 'ZB']) + ' ' + rint(1000, 9899);
    var nowYear = 2026, rec = [], m0 = car.F.odo ? 96000 : Math.max(5000, car.miles - 26000);
    for (var k = 0; k < 5; k++) {
      var mm = car.F.odo ? m0 + k * 5200 : m0 + k * 5100;
      if (!car.F.odo && mm > car.miles - 2000) break;
      rec.push((nowYear - 3 + Math.floor(k / 2)) + '  Oil change   ' + mm.toLocaleString('en-US') + ' mi');
    }
    car.records = rec.length ? rec : ['(no receipts)'];
    car.oddHigh = car.F.odo ? (m0 + 5200).toLocaleString('en-US') : '';
    return car;
  }

  /* =================== CSS (added once) =================== */
  function css() {
    if (document.getElementById('usedcar-css')) return;
    var s = document.createElement('style'); s.id = 'usedcar-css';
    s.textContent =
      '.usedcar-list{display:flex;gap:12px;align-items:center;background:#f7f4ea;color:#1c2030;border-radius:14px;padding:10px 14px;margin-bottom:8px;flex-wrap:wrap}' +
      '.usedcar-list .ph{width:150px;flex:none}.usedcar-list .ph svg{width:100%;height:auto;display:block}.usedcar-list .pr{font-size:22px;color:#0a7a45;font-weight:800}' +
      '.usedcar-list .q{font-style:italic;color:#3a3f55}.usedcar-list .say{color:#0b3a66;border-color:#2f7fe0}.usedcar-list .tg{display:inline-block;background:#1c2030;color:#fff;border-radius:6px;padding:1px 8px;font-size:13px;font-weight:800;margin-right:6px}' +
      '.usedcar-nav{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0 8px}.usedcar-nav .arr{font-size:20px;padding:6px 14px}' +
      '.usedcar-vb{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:999px;padding:5px 11px;font-weight:700;font-size:14px;cursor:pointer}' +
      '.usedcar-vb.on{border-color:var(--yellow);background:rgba(245,197,55,.22)}.usedcar-vb.seen:after{content:" ✓";color:var(--good)}' +
      '.usedcar-tools{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}' +
      '.usedcar-tool{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:12px;padding:7px 10px;font-weight:700;font-size:15px;cursor:pointer}' +
      '.usedcar-tool.on{border-color:var(--purple);background:rgba(166,133,242,.25);color:#efe8ff}.usedcar-tool.drive{border-color:var(--blue)}' +
      '.sim .usedcar-hot{fill:rgba(255,225,77,.03);stroke:rgba(255,207,51,.6);stroke-width:4;stroke-dasharray:12 9;cursor:pointer}' +
      '.sim .usedcar-hot:hover,.sim .usedcar-hot:focus{fill:rgba(255,225,77,.18);stroke:#ffcf33;outline:none}' +
      '.sim .usedcar-hot.flag{stroke:#ff5a6e;stroke-dasharray:none;fill:rgba(255,90,110,.14)}.sim .usedcar-hot.ok{stroke:#3ecf8e;stroke-dasharray:none;fill:rgba(62,207,142,.06)}' +
      '.sim.usedcar-dragmode .usedcar-hot{pointer-events:none}.sim.usedcar-dragmode{cursor:grab}' +
      '.sim .usedcar-lbl{font:800 28px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
      '.sim .usedcar-tiny{font:800 18px system-ui,sans-serif;fill:#333;pointer-events:none}.sim .usedcar-btn{font:900 15px system-ui,sans-serif;fill:#eee;pointer-events:none}' +
      '.sim .usedcar-emoji{font-size:54px;pointer-events:none}.sim .usedcar-odo{font:800 22px ui-monospace,Menlo,monospace;fill:#8dffb0;letter-spacing:2px}' +
      '.sim .usedcar-plate{font:800 30px ui-monospace,Menlo,monospace;fill:#1c2a55}.sim .usedcar-sign{font:900 34px system-ui,sans-serif;fill:#c22}.sim .usedcar-sign2{font:800 22px system-ui,sans-serif;fill:#222}' +
      '.sim .usedcar-doch{font:900 38px Georgia,serif;fill:#2b3a33}.sim .usedcar-doch2{font:900 30px Georgia,serif;fill:#3b3320}.sim .usedcar-doc{font:700 22px Georgia,serif;fill:#4b5a53}' +
      '.sim .usedcar-docl{font:800 20px system-ui,sans-serif;fill:#6b7a72;letter-spacing:1px}.sim .usedcar-docv{font:700 30px Georgia,serif;fill:#1d2622}.sim .usedcar-mono{font:800 30px ui-monospace,Menlo,monospace;letter-spacing:2px}' +
      '.sim .usedcar-docv2{font:600 25px ui-monospace,Menlo,monospace;fill:#333;white-space:pre}.sim .usedcar-stamp{font:900 110px system-ui,sans-serif;fill:none;stroke:#d4202e;stroke-width:6px;opacity:.85}' +
      '.sim .usedcar-stop{font:900 26px system-ui,sans-serif;fill:#fff}.sim .usedcar-big{font:900 80px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:8px;paint-order:stroke}' +
      '.sim .usedcar-hud{font:800 26px system-ui,sans-serif;fill:#fff}' +
      '.usedcar-ask{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.usedcar-ask .btn{font-size:17px}' +
      '.usedcar-note{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.usedcar-note:empty{display:none}.usedcar-note b{width:100%;font-size:14px;color:var(--mute)}' +
      '.usedcar-note span{border-radius:999px;padding:4px 10px;font-size:14px;font-weight:700;background:var(--card2);border:1px solid var(--line)}' +
      '.usedcar-note span.f{border-color:#ff6b7f;color:#ffd0dc}.usedcar-note span.o{border-color:#3ecf8e;color:#b6f5d6}' +
      '.usedcar-panel{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-top:10px}.usedcar-panel:empty{display:none}' +
      '.usedcar-vins{display:flex;flex-direction:column;gap:6px;margin:8px 0}.usedcar-vins .r{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.usedcar-vins .r>span{width:110px;font-weight:800;font-size:14px}' +
      '.usedcar-vins .vinrow{justify-content:flex-start}.usedcar-vins .vb.diff{outline:3px solid #ff4b4b;outline-offset:1px}.usedcar-vins .vb.y{outline:3px solid var(--blue)}' +
      '.usedcar-dec{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin-top:8px}' +
      '.usedcar-dec button{border:2px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:12px;font-weight:800;font-size:17px;cursor:pointer;text-align:left}' +
      '.usedcar-dec button small{font-weight:600;color:var(--mute);font-size:13px}.usedcar-dec button:hover:not(:disabled){border-color:var(--purple)}.usedcar-dec button:disabled{opacity:.45}' +
      '.usedcar-chk{display:flex;flex-direction:column;gap:6px;margin:8px 0}.usedcar-chk label{display:flex;gap:8px;align-items:center;font-size:16px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 10px;cursor:pointer}' +
      '.usedcar-chk input{width:20px;height:20px}' +
      '.usedcar-report{background:#f7f4ea;color:#1c2030;border-radius:12px;padding:12px 14px;margin-top:10px}.usedcar-report h4{margin:0 0 6px}.usedcar-report li{margin:4px 0}.usedcar-report .say{color:#0b3a66;border-color:#2f7fe0}' +
      '.usedcar-scan{background:#0f1a24;color:#8dffb0;font:700 16px ui-monospace,Menlo,monospace;border-radius:12px;padding:12px 14px;border:4px solid #2b3440;max-width:520px;white-space:pre-wrap}' +
      '.usedcar-towel{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.usedcar-towel svg{width:220px;height:auto}' +
      '.usedcar-hold{touch-action:none;user-select:none;-webkit-user-select:none;font-size:19px;padding:14px 22px}.usedcar-hold.on{background:var(--yellow);color:#2a1f00;border-color:var(--yellow)}' +
      '.usedcar-sum{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.usedcar-sum td,.usedcar-sum th{border-bottom:1px solid var(--line);padding:6px 4px;text-align:left;vertical-align:top}' +
      '.usedcar-sum .y{color:var(--goodink)}.usedcar-sum .n{color:var(--badink)}.usedcar-sum .m{color:#cfe9ff}' +
      '.usedcar-big{font-size:26px;font-weight:900}';
    document.head.appendChild(s);
  }

  /* =================== the simulator =================== */
  var VIEWS = [['front', 'Front'], ['side', 'Driver side'], ['rear', 'Rear'], ['hood', 'Under the hood'], ['under', 'Underneath'], ['interior', 'Interior'], ['tires', 'Tires'], ['trunk', 'Trunk'], ['papers', 'Paperwork']];
  var VIEWHELP = {
    front: 'Front: check the gaps around the hood and the headlights. The VIN plate is at the bottom of the windshield, on the driver’s side.',
    side: 'Driver side: look at the paint, the gaps between panels, and the strip under the doors. Try the magnet on each panel. The door sticker has a VIN.',
    rear: 'Rear: check the tailpipe and the gaps around the trunk.',
    hood: 'Under the hood, engine off and cool: check the oil with the paper towel, check the coolant, look for leaks.',
    under: 'Underneath: it’s dark under a car. Use the flashlight on the frame, the oil pan and the exhaust.',
    interior: 'Inside: press START and watch the dash lights. Plug in the scanner. Check the pedals, the carpet, and the smell.',
    tires: 'Tires: look at how the tread wears. Drag the penny into a groove.',
    trunk: 'Trunk: the floor is lifted. Use the flashlight in the spare-tire well.',
    papers: 'Paperwork: read the title. Copy its VIN with the VIN tool. Read the service records.'
  };
  var TOOLS = [['look', '👆 Look'], ['flash', '🔦 Flashlight'], ['magnet', '🧲 Magnet'], ['penny', '🪙 Penny / tread gauge'], ['towel', '🧻 Paper towel'], ['obd', '🔌 OBD scanner'], ['vin', '🔢 VIN compare'], ['drive', '🚗 Test drive']];
  var TOOLHOME = { magnet: 'side', penny: 'tires', towel: 'hood', obd: 'interior' };
  var TOOLSAY = {
    look: 'Look: tap anything with a dashed outline to inspect it.',
    flash: 'Flashlight: move it around dark places (underneath, under the carpet, the spare-tire well), then tap what you see.',
    magnet: 'Magnet: drag it onto each body panel. Magnets stick to steel, not to plastic body filler. Some cars have aluminum or plastic panels, so compare with the same panel on the other side.',
    penny: 'Penny: drag it into a tread groove, Lincoln’s head down.',
    towel: 'Paper towel: tap the yellow dipstick to pull it and wipe it on the towel.',
    obd: 'OBD scanner: tap the OBD port under the dash to plug it in.',
    vin: 'VIN compare: tap the VIN on the dash (front view), on the door sticker (driver side), and on the title (paperwork).'
  };
  var PPI_COST = 150;

  CC.sims.usedcar = function (box, ui) {
    css();
    var FX = CC.simFx || {}, sfx = FX.sfx || { clip: function () {}, click: function () {}, crank: function () {}, vroom: function () {}, spark: function () {}, boom: function () {} };
    function tone(f, d, v, t) { if (FX.tone) FX.tone(f, d, v, t); }
    function noise(d, v, lp) { if (FX.noise) FX.noise(d, v, lp); }
    var car, st, hots = [], L = {};

    box.innerHTML = '<div class="simbar"><div class="simstep" id="ucstep"></div><div class="simstats" id="ucstats"></div></div>' +
      '<div id="uclist"></div><div class="usedcar-nav" id="ucnav"></div>' +
      '<div class="simwrap"><svg class="sim" id="ucsvg" viewBox="0 0 1600 900" aria-label="The used car for sale"></svg></div>' +
      '<div class="usedcar-tools" id="uctools"></div>' +
      '<div id="ucfb" class="simfb"></div><div id="ucpanel" class="usedcar-panel"></div><div class="usedcar-note" id="ucnote"></div><div class="actions" id="ucact"></div>';
    var svg = box.querySelector('#ucsvg'), stepEl = box.querySelector('#ucstep'), stats = box.querySelector('#ucstats'), fb = box.querySelector('#ucfb'),
      panel = box.querySelector('#ucpanel'), note = box.querySelector('#ucnote'), act = box.querySelector('#ucact'), nav = box.querySelector('#ucnav'), tools = box.querySelector('#uctools'), list = box.querySelector('#uclist');

    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(plain(html), 'Read'); refresh(); }
    function hint(t) { say('💡 ' + ui.esc(t)); }
    function step(t) { stepEl.innerHTML = '<b>' + ui.esc(t) + '</b> ' + ui.sayBtn(t); }
    /* the yellow glow (cc-next) on what to touch now; everything else loses it */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e && e.classList) e.classList.add('cc-next'); });
    }
    function sl(nl) { return [].slice.call(nl); }
    function toolBtn(t) { return tools.querySelector('[data-t="' + t + '"]'); }
    /* the bar + glow while inspecting: the ONE next thing to do in this view */
    function refresh() {
      if (!st || st.mode !== 'inspect') return;
      var qa = fb.querySelectorAll('[data-a]');
      if (qa.length) { step('Red flag or OK? Tap one below the picture.'); return nextOn(sl(qa)); }
      var py = panel.querySelectorAll('[data-y]');
      if (py.length) { step('What model year is character 10? Pick below.'); return nextOn(sl(py)); }
      var pm = panel.querySelectorAll('[data-m]');
      if (pm.length) { step('Do all three VINs and the year match? Pick below.'); return nextOn(sl(pm)); }
      if (st.deciding) {
        var off = panel.querySelector('#ucoffer');
        if (off) { step('Tick the findings to point out. Then tap Make my offer.'); return nextOn(sl(panel.querySelectorAll('.usedcar-chk label')).concat([off])); }
        step('Your call: buy, negotiate, inspect, or walk away? Pick below.');
        return nextOn(sl(panel.querySelectorAll('[data-d]:not([disabled])')));
      }
      var r = viewStep(); step(r[0]); nextOn(r[1]);
    }
    function viewStep() {
      var plainH = [], darkH = [], dropH = [], toolH = [], startH = null, navH = null;
      hots.forEach(function (h) {
        if (h.nav) { if (h.next) navH = h; return; }
        if (h.tool === 'start') { startH = h; return; }
        if (h.tool === 'vin') { if (!st.vins[h.which]) toolH.push(h); return; }
        if (st.log[h.id]) return;
        if (h.drop) { dropH.push(h); return; }
        if (h.tool === 'towel' || h.tool === 'obd') { toolH.push(h); return; }
        if (h.dark) { darkH.push(h); return; }
        if (h.needStart && !st.started) return;
        plainH.push(h);
      });
      function els(a) { return a.map(function (h) { return h.el; }); }
      var TN = { magnet: '🧲 Magnet', penny: '🪙 Penny', towel: '🧻 Paper towel', obd: '🔌 OBD scanner', vin: '🔢 VIN compare' };
      if (dropH.length && st.tool === dropH[0].drop) return st.tool === 'magnet' ? ['Drag the magnet onto a body panel.', [L.mag]] : ['Drag the penny into a tread groove.', [L.pen]];
      if (darkH.length && st.tool === 'flash') return ['Shine the flashlight around. Tap what you see.', els(darkH)];
      var tNow = toolH.filter(function (h) { return h.tool === st.tool; });
      if (tNow.length) return [{ vin: 'Tap the VIN here to copy it.', towel: 'Tap the yellow dipstick to pull it.', obd: 'Tap the OBD port under the dash.' }[st.tool], els(tNow)];
      if (startH && !st.started) return st.starting ? ['Watch the dash lights…', []] : ['Tap the START button. Watch the dash lights.', [startH.el]];
      if (navH) return [navH.say, [navH.el]];
      if (plainH.length) return ['Tap a dashed box to inspect it.', els(plainH)];
      if (darkH.length) return ['It’s dark in there. Pick the 🔦 Flashlight below the picture.', [toolBtn('flash')]];
      var need = toolH.length ? toolH[0].tool : dropH.length ? dropH[0].drop : null;
      if (need) return ['Pick the ' + TN[need] + ' tool below the picture.', [toolBtn(need)]];
      if (!VIEWS.every(function (x) { return st.seen[x[0]]; })) return ['All done here. Tap ▶ above the picture.', [nav.querySelector('#ucnext')]];
      if (!DSTAGES.every(function (x) { return st.log['td-' + x.k]; })) return ['Tap 🚗 Test drive below the picture.', [toolBtn('drive')]];
      return ['Done? Tap Done inspecting: decide (at the bottom).', [act.querySelector('#ucdecide')]];
    }
    function showStats() {
      var red = 0, ok = 0; Object.keys(st.log).forEach(function (k) { if (st.log[k].bad) red++; else ok++; });
      stats.innerHTML = '<span>🚩 Red flags: ' + red + '</span><span>✓ OK: ' + ok + '</span><span>Mistakes: ' + st.mistakes + '</span>';
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function inR(p, r) { return p.x >= r[0] && p.x <= r[0] + r[2] && p.y >= r[1] && p.y <= r[1] + r[3]; }
    function found(f) { return Object.keys(st.log).some(function (k) { return st.log[k].flag === f; }); }
    function known(f) { return found(f) || st.ppiFound[f]; }
    function cats() { var c = { walk: [], inspect: [], fix: [] }; Object.keys(car.F).forEach(function (f) { c[FLAG[f].cat].push(f); }); return c; }
    function names(arr) { return arr.map(function (f) { return FLAG[f].n.toLowerCase(); }).join(', '); }
    function diag(f) {
      if (f === 'smoke') return car.v.smoke === 'blue' ? 'Blue smoke: the engine burns oil (worn piston rings). $3,000+ of engine work. Walk away.' : 'White, sweet-smelling smoke: it burns coolant (head gasket). $2,500+. Walk away.';
      if (f === 'rocker' && car.photo) return 'Flaking rust on the driver-side rocker panel. I checked how deep it goes: cutting out the bad metal and welding in a patch is about $450.';
      if (f === 'scuff') return FLAG.scuff.diag.replace('BUMPER', car.v.scuff + ' bumper');
      if (f === 'odo') return 'The pedals, seat and steering wheel look like 150,000+ miles of wear, not ' + car.miles.toLocaleString('en-US') + '. Ask to see the mileage records.';
      return FLAG[f].diag.replace('PANEL', PANELNAME[car.v.panel]);
    }

    /* ---------- the listing card ---------- */
    function drawListing() {
      list.innerHTML = '<div class="usedcar-list"><div class="ph"><svg viewBox="0 0 1000 420" aria-hidden="true"></svg></div><div style="flex:1;min-width:220px">' +
        '<div><span class="tg">FOR SALE</span><b>' + car.listYear + ' ' + car.typeName + '</b> · ' + car.colorName + ' · ' + car.miles.toLocaleString('en-US') + ' miles</div>' +
        '<div class="pr">' + money(car.price) + '</div><div class="q">“Runs great. Never been in an accident. Clean title.” — ' + ui.esc(car.sellerFirst) + ', private seller</div></div>' +
        ui.sayBtn('For sale: ' + car.listYear + ' ' + car.typeName + ', ' + car.miles + ' miles, ' + money(car.price) + '. The seller says: runs great, never been in an accident, clean title.', 'Read') + '</div>';
      var ps = list.querySelector('svg'); ART.defs(ps);
      if (car.photo) ART.carSidePhoto(ps, car, { x: 30, y: -79, s: 0.6 }); else ART.carSide(ps, car, { x: 0, y: 10, s: 1 });
    }
    function drawNav() {
      if (st.mode !== 'inspect') { nav.innerHTML = ''; return; }
      var i = VIEWS.map(function (v) { return v[0]; }).indexOf(st.view);
      nav.innerHTML = '<button class="btn arr" id="ucprev" aria-label="Previous view">◀</button>' + VIEWS.map(function (v) { return '<button class="usedcar-vb' + (v[0] === st.view ? ' on' : '') + (st.seen[v[0]] ? ' seen' : '') + '" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '<button class="btn arr" id="ucnext" aria-label="Next view">▶</button>';
      nav.querySelector('#ucprev').onclick = function () { go(VIEWS[(i + VIEWS.length - 1) % VIEWS.length][0]); };
      nav.querySelector('#ucnext').onclick = function () { go(VIEWS[(i + 1) % VIEWS.length][0]); };
      [].forEach.call(nav.querySelectorAll('.usedcar-vb'), function (b) { b.onclick = function () { go(b.dataset.v); }; });
    }
    function drawTools() {
      if (st.mode === 'drive') { tools.innerHTML = '<button class="usedcar-tool" id="ucback">⬅ Back to the car</button>'; tools.querySelector('#ucback').onclick = endDrive; return; }
      if (st.mode !== 'inspect') { tools.innerHTML = ''; return; }
      tools.innerHTML = TOOLS.map(function (t) { return '<button class="usedcar-tool' + (t[0] === st.tool ? ' on' : '') + (t[0] === 'drive' ? ' drive' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('');
      [].forEach.call(tools.querySelectorAll('.usedcar-tool'), function (b) { b.onclick = function () { setTool(b.dataset.t); }; });
    }
    function setTool(t) {
      FX.audio && FX.audio(); st.deciding = false;
      if (t === 'drive') return startDrive();
      st.tool = t; drawTools();
      if (t === 'towel') st.hoodClose = true;
      if (TOOLHOME[t] && st.view !== TOOLHOME[t]) { st.view = TOOLHOME[t]; drawNav(); }
      draw();
      hint(TOOLSAY[t]);
    }
    function go(v) { if (panel.querySelector('.usedcar-zoom')) panel.innerHTML = ''; st.view = v; st.seen[v] = true; st.deciding = false; drawNav(); draw(); say('<b>' + ui.esc(VIEWHELP[v]) + '</b>'); }

    /* ---------- drawing one view + its hotspots ---------- */
    function H(id, r, o) { o = o || {}; o.id = id; o.r = r; return o; }
    function draw() {
      svg.innerHTML = ''; ART.defs(svg); svg.classList.remove('usedcar-dragmode');
      L.scene = mk('g', {}, svg); L.dark = mk('g', {}, svg); L.hot = mk('g', {}, svg); L.tool = mk('g', {}, svg); L.fx = mk('g', {}, svg);
      st.seen[st.view] = true;
      hots = (VIEWDRAW[st.view] || function () { return []; })();
      /* darkness + flashlight */
      if (st.darkRects && st.darkRects.length) {
        var mid = 'ucmask' + (++ART.n), m = mk('mask', { id: mid }, L.dark);
        mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#fff' }, m);
        L.hole = mk('circle', { cx: -999, cy: -999, r: 190, fill: '#000' }, m);
        L.holeSoft = mk('circle', { cx: -999, cy: -999, r: 230, fill: '#000', opacity: 0.5 }, m);
        st.darkRects.forEach(function (r) { mk('rect', { x: r[0], y: r[1], width: r[2], height: r[3], fill: '#040507', opacity: 0.95, mask: 'url(#' + mid + ')' }, L.dark); });
      } else L.hole = null;
      hots.forEach(function (h) {
        if (h.drop) return;
        var cls = 'usedcar-hot' + (st.log[h.id] ? (st.log[h.id].bad ? ' flag' : ' ok') : '');
        var el = mk('rect', { x: h.r[0], y: h.r[1], width: h.r[2], height: h.r[3], rx: 16, class: cls, tabindex: 0, role: 'button', 'aria-label': h.label || h.id }, L.hot);
        h.el = el;
        if (h.tool === 'vin' && st.vins[h.which]) el.setAttribute('class', 'usedcar-hot ok');
        el.addEventListener('click', function () { tapHot(h); });
        el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapHot(h); } });
      });
      if (st.tool === 'magnet' && st.view === 'side') { svg.classList.add('usedcar-dragmode'); L.magHome = [1470, 120]; L.mag = ART.magnet(L.tool, L.magHome[0], L.magHome[1]); L.toolLbl = txt(L.tool, 1470, 210, 'Drag me'); }
      if (st.tool === 'penny' && st.view === 'tires') { svg.classList.add('usedcar-dragmode'); L.penHome = [1230, 220]; L.pen = ART.penny(L.tool, L.penHome[0], L.penHome[1], 62, true); L.toolLbl = txt(L.tool, 1230, 330, 'Drag the penny into a groove'); }
      if (st.flash && L.hole) moveLight(st.flash[0], st.flash[1]);
      refresh();
    }
    function moveLight(x, y) { if (!L.hole) return; L.hole.setAttribute('cx', x); L.hole.setAttribute('cy', y); L.holeSoft.setAttribute('cx', x); L.holeSoft.setAttribute('cy', y); }

    var VIEWDRAW = {
      front: function () {
        st.darkRects = [];
        if (car.photo) {
          /* her front three-quarter photo (batch 25); the windshield opens a close-up, because the crack is faint */
          var pf = ART.carEndPhoto(L.scene, car, 'front', { x: 55, y: 20, s: 0.95, crack: car.F.windshield, scuff: car.F.scuff && car.v.scuff === 'front', haze: car.F.haze ? car.v.haze : 0, vinPlate: true });
          return [
            H('windshield', pf.rect(515, 262, 726, 386), { flag: 'windshield', zoom: 'front', label: 'windshield', short: 'Windshield',
              see: 'Up close: a star-shaped crack spreads out from a small chip in the windshield, in front of the driver.', why: 'A crack in the driver’s view can fail a safety inspection, and cracks spread with bumps and temperature changes. Get it fixed. Look only: don’t touch cracked glass.',
              okSee: 'Up close: the windshield is clear. No chips or cracks.', okWhy: 'A clear windshield is what you want. Tiny specks that aren’t chips are fine.' }),
            H('dashvin', pf.rect(740, 360, 830, 445), { tool: 'vin', which: 'dash', label: 'VIN plate on the dash', info: 'That’s the VIN plate, at the bottom of the windshield on the driver’s side. Pick the 🔢 VIN tool to copy it.' }),
            H('fgap', pf.rect(640, 446, 800, 528), { flag: 'paint', label: 'gap between the hood and the driver-side fender', short: 'Hood and fender gap',
              see: '', why: '', okSee: 'The hood gaps are thin and even on both sides.', okWhy: 'Even gaps are what the factory makes.' }),
            H('lights', pf.rect(400, 498, 636, 592), { flag: 'haze', label: 'driver-side headlight', short: 'Headlights',
              see: 'The driver-side headlight lens is cloudy and yellow-gray.', why: 'A cloudy lens lets less light through, so you see less at night. Polishing the lens or a new one fixes it. Use it to bargain.',
              okSee: 'The driver-side headlight lens is clear, and both headlights look the same age.', okWhy: 'Clear lenses light the road well, and matching lights mean no sign that one corner was replaced.' }),
            H('fbumper', pf.rect(180, 594, 400, 680), { flag: 'scuff', bad: car.F.scuff && car.v.scuff === 'front', label: 'front bumper', short: 'Front bumper',
              see: 'Dark scuff marks and scraped paint on the front bumper, at the driver-side corner.', why: 'The bumper cover is plastic. A scuff is cosmetic, often from a parking bump. Check that it isn’t cracked or loose, then use it to bargain.',
              okSee: 'The front bumper paint is clean. No scuffs.', okWhy: 'A few stone specks are normal. Scrapes and paint marks from another car are worth noting.' })
          ];
        }
        var f = ART.carFront(L.scene, car, { cx: 800, gy: 850, gapRight: car.F.paint, newRight: car.F.paint && car.v.panel === 'fender' });
        return [
          H('dashvin', [f.R - 270, f.yh - 112, 120, 62], { tool: 'vin', which: 'dash', label: 'VIN plate on the dash', info: 'That’s the VIN plate, at the bottom of the windshield on the driver’s side. Pick the 🔢 VIN tool to copy it.' }),
          H('fgap', [f.R - 150, f.yh - 60, 150, 110], { flag: 'paint', label: 'gap between the hood and the driver-side fender', short: 'Hood and fender gap',
            see: 'The gap between the hood and the driver-side fender is wide. On the other side it’s thin and even.', why: 'Uneven panel gaps mean panels were bent, removed or replaced, usually after an accident.',
            okSee: 'The hood gaps are thin and even on both sides.', okWhy: 'Even gaps are what the factory makes.' }),
          H('lights', [f.R - 230, f.yh + 22, 210, 86], { flag: 'paint', bad: car.F.paint && car.v.panel === 'fender', label: 'driver-side headlight', short: 'Headlights',
            see: 'The driver-side headlight is crystal clear and new. The other one is yellow and foggy.', why: 'One brand-new headlight on an old car usually means the front corner was hit and fixed.',
            okSee: 'Both headlights are the same age and look the same.', okWhy: 'Matching headlights: no sign that one corner was hit.' })
        ];
      },
      side: function () {
        st.darkRects = [];
        var acc = car.F.paint, pnl = car.v.panel, out = [];
        var ROCK = { flag: 'rocker', label: 'rocker panel under the doors', short: 'Rocker panels',
          see: car.photo ? 'Flaking orange rust along the strip under the doors. In a few spots it looks like it may have rusted through.' : 'Bubbling paint and orange rust along the strip under the doors.',
          why: 'Rust spreads under the paint. It can be fixed, but it costs money, so use it to bargain, and have a mechanic check how deep it goes.',
          okSee: 'The strip under the doors is solid, with clean paint.', okWhy: 'No rust here.' };
        var SCR = { flag: 'scratches', label: 'front of the driver door', short: 'Door scratches',
          see: 'Long, deep scratches across the driver door. They go through the paint to the gray layer underneath.', why: 'Deep scratches are cosmetic: the car drives the same. But bare metal can rust, so they should be painted. Use them to bargain.',
          okSee: 'The driver door paint is smooth and shiny. No deep scratches.', okWhy: 'Tiny swirl marks are normal on a used car. Scratches through the paint are not.' };
        var CHP = { flag: 'chips', label: 'front of the fender', short: 'Fender chips',
          see: 'Small chips on the front fender where the paint has flaked off, showing gray underneath.', why: 'Chips are cosmetic, often from gravel hitting the car on the road. Touch them up so they don’t rust, and use them to bargain.',
          okSee: 'The paint on the front fender is smooth, with no chips.', okWhy: 'A few tiny specks are normal. Chips that show the layer underneath are worth noting.' };
        var DVIN = { tool: 'vin', which: 'door', label: 'door sticker with the VIN', info: 'That’s the door jamb sticker. It lists the VIN. Pick the 🔢 VIN tool to copy it.' };
        function magnet(k, r) {
          out.push(H('mag-' + k, r, { drop: 'magnet', flag: 'filler', bad: car.F.filler && pnl === k, label: PANELNAME[k], short: 'Magnet: ' + PANELNAME[k],
            see: 'The magnet slides right off the ' + PANELNAME[k] + '!', why: 'Magnets stick to steel, not to plastic body filler. Thick filler hides a dent repair from an accident. (Some cars have aluminum or plastic panels where a magnet never sticks, so check that it sticks on the same panel on the other side.)',
            okSee: 'Clack! The magnet sticks to the ' + PANELNAME[k] + '. Solid steel.', okWhy: 'It’s steel, no thick filler under the paint.' }));
        }
        if (car.photo) {
          /* her photo: hotspots in the photo's own pixels (see ART.PHOTO). Photo cars never have the repainted panel. */
          var p = ART.carSidePhoto(L.scene, car, { x: 55, y: 26, s: 0.95, rust: car.F.rocker, scratches: car.F.scratches, chips: car.F.chips, sticker: true });
          out.push(H('rocker', p.rect(460, 676, 1115, 770), ROCK));
          out.push(H('chips', p.rect(215, 455, 340, 580), CHP));
          out.push(H('scratches', p.rect(530, 505, 770, 650), SCR));
          out.push(H('paint', p.rect(785, 440, 955, 580), { flag: 'paint', label: 'paint and the gap between the doors', short: 'Paint and gaps',
            see: '', why: '', okSee: 'The paint color matches from panel to panel and the gaps are even.', okWhy: 'No sign of body work.' }));
          out.push(H('doorvin', p.rect(800, 582, 900, 674), DVIN));
          Object.keys(ART.PHOTO.panels).forEach(function (k) { var Q = ART.PHOTO.panels[k]; magnet(k, p.rect(Q[0], Q[1], Q[2], Q[3])); });
          return out;
        }
        var c = ART.carSide(L.scene, car, { x: 140, y: 280, s: 1.3, mirror: true, panel: acc ? pnl : null, tint: acc ? shade(car.color, car.color === '#eeeeea' ? -0.08 : 0.14) : null, gaps: acc, rust: car.F.rocker, scratches: car.F.scratches, chips: car.F.chips, sticker: true });
        var B = BODY[car.type], SP = ART.spots(car.type);
        var lookP = acc ? pnl : (B.panels.rdoor ? 'rdoor' : 'fdoor'), P = B.panels[lookP];
        /* the paint check shares the front door with the scratches and the fender with the chips, so it takes the other part */
        var px1 = lookP === 'fdoor' ? SP.doorSplit - 8 : lookP === 'fender' ? SP.fenderSplit - 8 : P[1] - 24;
        out.push(H('rocker', c.rect(B.rk[0], B.rk[2] - 6, B.rk[1], B.bot + 4), ROCK));
        out.push(H('paint', c.rect(P[0] + 24, B.rk[2] - 90, px1, B.rk[2] - 10), { flag: 'paint', label: 'paint on the ' + PANELNAME[lookP], short: 'Paint and gaps',
          see: 'The ' + PANELNAME[pnl] + ' is a slightly different shade than the panels next to it, and the gaps around it are uneven.', why: 'Paint that doesn’t quite match and uneven gaps between panels are signs of a past accident and body work.',
          okSee: 'The paint color matches from panel to panel and the gaps are even.', okWhy: 'No sign of body work.' }));
        out.push(H('scratches', c.rect(SP.scratches[0], SP.scratches[1], SP.scratches[2], SP.scratches[3]), SCR));
        out.push(H('chips', c.rect(SP.chips[0], SP.chips[1], SP.chips[2], SP.chips[3]), CHP));
        out.push(H('doorvin', c.rect(B.panels.fdoor[0] - 16, B.rk[2] - 80, B.panels.fdoor[0] + 40, B.rk[2] - 24), DVIN));
        Object.keys(B.panels).forEach(function (k) { var Q = B.panels[k]; magnet(k, c.rect(Q[0] + 10, B.rk[2] - 110, Q[1] - 10, B.rk[2] - 4)); });
        return out;
      },
      rear: function () {
        st.darkRects = [];
        var sooty = car.F.smoke && car.v.smoke === 'blue';
        if (car.photo) {
          /* her rear three-quarter photo (batch 25) */
          var pr = ART.carEndPhoto(L.scene, car, 'rear', { x: 55, y: 20, s: 0.95, scuff: car.F.scuff && car.v.scuff === 'rear', sooty: sooty });
          return [
            H('tailpipe', pr.rect(1088, 712, 1228, 800), { flag: 'smoke', bad: sooty, label: 'tailpipe', short: 'Tailpipe',
              see: 'Wet, oily black soot inside the tailpipe.', why: 'Oily soot means the engine is burning oil. Watch for blue smoke on the test drive.',
              okSee: 'Dry, light gray soot inside the tailpipe.', okWhy: 'That’s normal.' }),
            H('trunkgap', pr.rect(1100, 330, 1490, 410), { label: 'trunk lid gaps', short: 'Trunk gaps',
              okSee: 'The gaps around the trunk lid are thin and even.', okWhy: 'No sign the rear was hit.' }),
            H('rbumper', pr.rect(1100, 595, 1420, 690), { flag: 'scuff', bad: car.F.scuff && car.v.scuff === 'rear', label: 'rear bumper', short: 'Rear bumper',
              see: 'Dark scuff marks and scraped paint on the rear bumper.', why: 'The bumper cover is plastic. A scuff is cosmetic, often from a parking bump. Check that it isn’t cracked or loose, then use it to bargain.',
              okSee: 'The rear bumper paint is clean. No scuffs.', okWhy: 'A few light marks are normal. Scrapes and paint marks from another car are worth noting.' })
          ];
        }
        var f = ART.carRear(L.scene, car, { cx: 800, gy: 850, sooty: sooty });
        return [
          H('tailpipe', [f.pipe[0] - 70, f.pipe[1] - 50, 140, 100], { flag: 'smoke', bad: sooty, label: 'tailpipe', short: 'Tailpipe',
            see: 'Wet, oily black soot inside the tailpipe.', why: 'Oily soot means the engine is burning oil. Watch for blue smoke on the test drive.',
            okSee: 'Dry, light gray soot inside the tailpipe.', okWhy: 'That’s normal.' }),
          H('trunkgap', [f.L + 200, f.yh - 6, f.W - 400, 50], { label: 'trunk lid gaps', short: 'Trunk gaps',
            okSee: 'The gaps around the trunk lid are thin and even.', okWhy: 'No sign the rear was hit.' })
        ];
      },
      hood: function () {
        st.darkRects = [];
        if (car.photo) return hoodPhotoView();
        ART.engineBay(L.scene, car, { leak: car.F.oilleak, milky: car.F.milky });
        return [
          H('dipstick', [486, 372, 120, 120], { tool: 'towel', flag: 'milky', label: 'oil dipstick', short: 'Dipstick oil',
            info: 'That’s the dipstick. Pick the 🧻 paper towel, then tap the dipstick to see the oil’s real color.',
            see: 'On the paper towel the oil is light brown and milky, like coffee with cream.', why: 'Milky oil means coolant is getting into the oil, often a blown head gasket. That’s a very expensive repair.',
            okSee: 'On the paper towel the oil is amber-brown and see-through.', okWhy: 'That’s normal oil.' }),
          H('oilcap', [664, 244, 112, 112], { flag: 'milky', label: 'oil cap', short: 'Under the oil cap',
            see: 'Under the oil cap: tan, mayonnaise-like gunk.', why: 'It can mean coolant is mixing into the oil, like milky oil. But short trips in cold weather can also leave water (condensation) under the cap. Check the dipstick and the coolant level, and have a mechanic test it.',
            okSee: 'Under the oil cap: dark oil, no gunk.', okWhy: 'Normal.' }),
          H('coolant', [1140, 350, 210, 300], { flag: 'milky', label: 'coolant tank', short: 'Coolant',
            see: 'Brown, oily sludge floats on top of the coolant.', why: 'Oil in the coolant means oil and coolant are mixing, often a blown head gasket.',
            okSee: 'The coolant is clean and bright, between MIN and MAX.', okWhy: 'Normal.' }),
          H('engineside', [596, 560, 470, 170], { flag: 'oilleak', label: 'bottom of the engine', short: 'Engine leaks',
            see: 'Black, wet oil grime runs down the side of the engine.', why: 'Fresh, wet oil on the outside means a leak, often a gasket.',
            okSee: 'A little dusty, but dry. No wet oil.', okWhy: 'Dust is normal. Wet oil would not be.' }),
          H('battery', [200, 120, 240, 220], { label: 'battery', short: 'Battery',
            okSee: 'The battery posts are clean, no crusty white or blue corrosion.', okWhy: 'Normal.' })
        ];
      },
      under: function () {
        st.darkRects = [[0, 0, 1600, 900]];
        ART.underside(L.scene, car, { frame: car.F.frame, leak: car.F.oilleak });
        return [
          H('frame', [570, 616, 330, 92], { dark: true, flag: 'frame', label: 'frame rail', short: 'Frame',
            see: 'The frame rail is flaking apart, with holes rusted all the way through.', why: 'The frame holds the car together in a crash. A rotted frame makes the car unsafe.',
            okSee: 'The frame rails are solid. Just a few light rust spots on the surface.', okWhy: 'A little surface rust underneath is normal on an older car. Holes and flaking are not.' }),
          H('pan', [1070, 330, 240, 290], { dark: true, flag: 'oilleak', label: 'oil pan', short: 'Oil pan',
            see: 'The oil pan is wet and dripping fresh oil.', why: 'A dripping oil pan or gasket means an oil leak. Low oil can wreck an engine.',
            okSee: 'The oil pan is dry.', okWhy: 'No leak.' }),
          H('exhaust', [330, 400, 560, 100], { dark: true, label: 'exhaust pipe and muffler', short: 'Exhaust',
            okSee: 'Light orange surface rust on the exhaust pipe and muffler. No holes.', okWhy: 'Exhaust pipes get hot and almost always rust a little on the surface. That’s normal. Holes or loud rattles would not be.' }),
          H('trans', [816, 366, 268, 168], { dark: true, label: 'transmission', short: 'Transmission',
            okSee: 'The transmission case is dry. No red fluid.', okWhy: 'Normal.' })
        ];
      },
      interior: function () {
        st.darkRects = [[0, 640, 480, 260], [1120, 640, 480, 260]];
        L.cab = ART.interior(L.scene, car, { started: st.started, cel: car.F.cel, worn: car.F.odo, flood: car.F.flood });
        return [
          H('start', [1284, 404, 112, 112], { tool: 'start', label: 'START button' }),
          H('dash', [400, 200, 460, 200], { flag: 'cel', needStart: true, label: 'dashboard warning lights', short: 'Dash lights',
            see: 'The check-engine light stays ON with the engine running.', why: 'A check-engine light that stays on means the car’s computer found a problem. Read the code with a scanner and have a mechanic find the cause.',
            okSee: 'All the warning lights came on for a second when you pressed START (the bulb check), then went off.', okWhy: 'That’s normal. A light that never comes on at all could mean someone removed the bulb.' }),
          H('obd', [236, 616, 110, 70], { tool: 'obd', flag: car.F.cel ? 'cel' : 'cleared', bad: car.F.cel || car.F.cleared, label: 'OBD port', short: 'OBD scan',
            info: 'That’s the OBD port. Pick the 🔌 OBD scanner, then tap the port to plug it in.',
            see: car.F.cel ? 'Scanner: 1 code stored, P0171 (engine running lean).' : 'Scanner: no codes, BUT 5 of 7 readiness monitors say NOT READY. That means the codes were cleared recently.',
            why: car.F.cel ? 'A stored code means the computer found a problem. A mechanic needs to find what is causing it and what it costs.' : 'Codes get cleared when someone erases them, and also after a dead or disconnected battery or a recent repair. Erasing codes can hide a problem, so ask the seller why. A mechanic can drive it until the monitors finish and see if a code comes back.',
            okSee: 'Scanner: no codes. All readiness monitors READY.', okWhy: 'The computer hasn’t found any problems, and nobody erased codes recently.' }),
          H('pedals', [520, 700, 280, 170], { flag: 'odo', label: 'pedals and steering wheel', short: 'Pedal wear',
            see: 'The brake pedal rubber is worn through to the metal, and the steering wheel is worn shiny. The odometer says only ' + car.miles.toLocaleString('en-US') + ' miles.', why: 'That’s the wear of 150,000+ miles. The odometer may have been rolled back. That’s fraud.',
            okSee: 'Some wear on the pedals, about right for ' + car.miles.toLocaleString('en-US') + ' miles.', okWhy: 'Wear that matches the miles is normal.' }),
          H('carpet', [50, 680, 300, 220], { dark: true, flag: 'flood', label: 'under the carpet', short: 'Under the carpet',
            see: 'Under the carpet: dried mud, sand, and a water line.', why: 'Mud and a water line under the carpet are signs of flood damage. Flood cars rust and have electrical problems later.',
            okSee: 'Under the carpet: dry and clean.', okWhy: 'No water got in here.' }),
          H('bolts', [1310, 800, 260, 100], { dark: true, flag: 'flood', label: 'seat bolts', short: 'Seat bolts',
            see: 'The seat bolts are rusty. Inside a car, they should not be.', why: 'Rust on bolts inside the car means water sat in there: a flood sign.',
            okSee: 'The seat bolts are clean and shiny.', okWhy: 'No water damage.' }),
          H('smell', [1410, 264, 140, 180], { flag: 'flood', label: 'smell the air', short: 'Smell',
            see: 'It smells musty, like a damp basement, under a LOT of air freshener.', why: 'A musty smell is a flood sign. Heavy air freshener can be covering it up.',
            okSee: 'It smells normal.', okWhy: 'No musty smell.' })
        ];
      },
      tires: function () {
        st.darkRects = [];
        ART.tire(L.scene, car, { depth: car.depth });
        L.inset = mk('g', {}, L.scene);
        var out = [H('tread', [380, 120, 380, 740], { flag: 'tirewear', label: 'tread wear pattern', short: 'Tread wear',
          see: 'The inside edge of the tire is worn almost smooth. The outside edge still has deep tread.', why: 'Uneven wear means an alignment or suspension problem. You’ll need an alignment and maybe new tires.',
          okSee: 'The tread is worn evenly across the tire.', okWhy: 'Even wear: alignment is OK.' })];
        GROOVES.forEach(function (gx, i) {
          var d = car.depth[i], low = d <= 2;
          out.push(H('g' + i, [gx - 46, 110, 92, 760], { drop: 'penny', depth: d, flag: car.F.treadlow ? 'treadlow' : 'tirewear', bad: low, label: ['inner', 'center', 'outer'][i] + ' groove', short: 'Penny: ' + ['inner', 'center', 'outer'][i] + ' groove',
            see: 'You can see ALL of Lincoln’s head. Tread gauge: about ' + d + '/32 inch.', why: car.F.treadlow ? 'At 2/32 inch the tire is worn out and must be replaced. If Lincoln’s head shows, replace the tire.' : 'This groove is worn out (2/32 inch or less) while the others aren’t: uneven wear. It needs an alignment and a new tire.',
            okSee: 'Part of Lincoln’s head is covered. Tread gauge: about ' + d + '/32 inch.', okWhy: 'More than 2/32 inch: still OK.' }));
        });
        return out;
      },
      trunk: function () {
        st.darkRects = [[400, 520, 800, 290]];
        ART.trunk(L.scene, car, { flood: car.F.flood });
        return [
          H('well', [420, 540, 760, 260], { dark: true, flag: 'flood', label: 'spare-tire well', short: 'Spare-tire well',
            see: 'Silt, a dried water line, and rust in the spare-tire well.', why: 'Water collects in the spare-tire well. Silt and a water line there are flood signs.',
            okSee: 'The spare-tire well is dry and clean.', okWhy: 'No water got in.' }),
          H('spare', [1080, 540, 140, 80], { label: 'jack', short: 'Jack',
            okSee: 'The jack and the spare tire are both there.', okWhy: 'Good. You’ll need them for a flat.' }),
          H('seal', [170, 186, 1260, 40], { label: 'trunk seal', short: 'Trunk seal',
            okSee: 'The rubber seal around the trunk is soft and not torn.', okWhy: 'Normal.' })
        ];
      },
      papers: function () {
        st.darkRects = [];
        ART.papers(L.scene, car);
        var tsee = car.titleBrand !== 'CLEAN' ? 'The title is branded ' + car.titleBrand + '.' : car.titleOwner !== car.seller ? 'The owner on the title is ' + car.titleOwner + ', not ' + car.seller + '.' : '';
        var twhy = car.titleBrand === 'SALVAGE' ? 'Salvage means an insurance company declared it a total loss (wreck, flood or fire). The seller said “clean title.” Walk away.' :
          car.titleBrand === 'REBUILT' ? 'Rebuilt means it was a salvage car that was repaired and passed inspection. It’s worth much less, harder to insure and resell, and the seller hid it.' :
          'The title isn’t in the seller’s name. The car could be stolen, or the seller can’t legally sell it. (A dealer, or a family member selling for an estate, may have legal papers that let them sell it. Ask for proof.)';
        return [
          H('titlevin', [130, 230, 680, 90], { tool: 'vin', which: 'title', label: 'VIN on the title', info: 'That’s the VIN on the title. Pick the 🔢 VIN tool to copy it.' }),
          H('title', [130, 600, 680, 210], { flag: 'title', label: 'title owner and brand', short: 'Title',
            see: tsee, why: twhy, okSee: 'A CLEAN title, in ' + car.seller + '’s name.', okWhy: 'That’s how it should be.' }),
          H('records', [930, 160, 540, 640], { flag: 'odo', label: 'service records', short: 'Service records',
            see: 'An old receipt shows an oil change at ' + car.oddHigh + ' miles. The odometer now says ' + car.miles.toLocaleString('en-US') + '.', why: 'Mileage can’t go down. The odometer was rolled back. That’s fraud.',
            okSee: 'Oil changes about every 5,000 miles, and the miles go up in order.', okWhy: 'Records are a good sign: they show the car was cared for. For your class: your teacher says change the oil about every 4,000 miles. On a real car: many owner’s manuals say 5,000 to 7,500 miles (check yours).' })
        ];
      }
    };

    /* ---------- tapping things ---------- */
    function tapHot(h) {
      if (st.mode !== 'inspect') return;
      FX.audio && FX.audio();
      if (h.nav) return h.nav();
      if (h.tool === 'start') return startEngine();
      if (h.tool === 'vin') { if (st.tool !== 'vin') return hint(h.info); return grabVin(h); }
      if (h.tool === 'towel') { if (st.log[h.id]) return inspect(h); if (st.tool !== 'towel') return hint(h.info); return pullDipstick(h); }
      if (h.tool === 'obd') { if (st.log[h.id]) return inspect(h); if (st.tool !== 'obd') return hint(h.info); return plugObd(h); }
      if (h.dark && st.tool !== 'flash' && !st.log[h.id]) return hint('It’s too dark to see in there. Pick the 🔦 flashlight and shine it around.');
      if (h.needStart && !st.started) return hint('The car is off. Press the START button first and watch the dash lights.');
      inspect(h);
    }
    function isBad(h) { return h.bad !== undefined ? !!h.bad : !!car.F[h.flag]; }
    /* close-up for faint things (the windshield crack) and for every under-the-hood part on photo cars.
       z: 'front' (the windshield) or { box: [x, y, w, h] in her pixels, title, part } for the engine picture */
    function zoomView(z) {
      if (z === 'front') z = { box: [470, 240, 420, 180], title: 'the windshield' };
      panel.innerHTML = '<div class="usedcar-zoom"><b>🔍 Close-up: ' + ui.esc(z.title) + '</b></div>';
      var zs = document.createElementNS(NS, 'svg');
      zs.setAttribute('viewBox', z.box.join(' ')); zs.setAttribute('role', 'img');
      zs.setAttribute('aria-label', 'Close-up of ' + z.title);
      zs.setAttribute('style', 'width:100%;max-width:760px;height:auto;display:block;margin-top:6px;border-radius:12px;background:#e9e6e2');
      var zg = mk('g', {}, zs);
      if (z.part) ART.hoodCloseup(zg, z.part, car.F);
      else ART.photoLayers(zg, 'front', { crack: car.F.windshield, haze: car.F.haze ? car.v.haze : 0 });
      panel.firstChild.appendChild(zs);
    }
    /* Under the hood on photo cars: her overview first, then a camera cut to her engine picture.
       Look and record only: every part opens a close-up; nothing is dragged, opened or pulled. */
    function grow(r, m) { m = m || 84; if (r[2] < m) { r[0] -= (m - r[2]) / 2; r[2] = m; } if (r[3] < m) { r[1] -= (m - r[3]) / 2; r[3] = m; } return r; }
    function hoodPhotoView() {
      if (!st.hoodClose) {
        var po = ART.hoodPhoto(L.scene, 'open', { x: 55, y: 20, s: 0.95 }), O = ART.HOOD.overview;
        return [H('openbay', po.rect(O[0], O[1], O[2], O[3]), { label: 'engine compartment: look closer', say: 'Tap the engine compartment to look closer.', next: true,
          nav: function () { st.hoodClose = true; draw(); say('<b>Engine off and cool.</b> Tap each part for a close-up. Look only: don’t reach in or pull on anything.'); } })];
      }
      var pe = ART.hoodPhoto(L.scene, 'bay', { x: 102, y: 4, s: 0.89 }), R = ART.HOOD.regions, ZB = ART.HOOD.zoom;
      function r(k) { var q = R[k]; return grow(pe.rect(q[0], q[1], q[2], q[3])); }
      function z(k, title) { return { box: ZB[k], title: title, part: k }; }
      var back = mk('g', {}, L.scene);
      mk('rect', { x: 14, y: 14, width: 250, height: 78, rx: 39, fill: '#111216', opacity: 0.85 }, back);
      txt(back, 139, 63, '◀ Whole car', 'usedcar-lbl');
      return [
        H('engineside', r('cover'), { flag: 'oilleak', zoom: z('cover', 'the engine cover and the edge under it'), label: 'engine cover', short: 'Engine leaks',
          see: 'Up close: black, wet oil grime runs down from under the edge of the engine cover.', why: 'Fresh, wet oil on the outside means a leak, often a gasket.',
          okSee: 'Up close: a little dusty around the engine cover, but dry. No wet oil.', okWhy: 'Dust is normal. Wet oil would not be.' }),
        H('oilcap', r('oilcap'), { flag: 'milky', zoom: z('oilcap', 'the oil filler cap'), label: 'oil filler cap', short: 'Under the oil cap',
          see: 'Under the oil cap: tan, mayonnaise-like gunk.', why: 'It can mean coolant is mixing into the oil, like milky oil. But short trips in cold weather can also leave water (condensation) under the cap. Check the dipstick and the coolant level, and have a mechanic test it.',
          okSee: 'Under the oil cap: dark oil, no gunk.', okWhy: 'Normal.' }),
        H('dipstick', r('dipstick'), { tool: 'towel', flag: 'milky', label: 'oil dipstick', short: 'Dipstick oil',
          info: 'That’s the dipstick (the yellow handle). Pick the 🧻 paper towel, then tap the dipstick to see the oil’s real color.',
          see: 'On the paper towel the oil is light brown and milky, like coffee with cream.', why: 'Milky oil means coolant is getting into the oil, often a blown head gasket. That’s a very expensive repair.',
          okSee: 'On the paper towel the oil is amber-brown and see-through.', okWhy: 'That’s normal oil.' }),
        H('coolant', r('coolant'), { flag: 'milky', zoom: z('coolant', 'the coolant reservoir'), label: 'coolant reservoir', short: 'Coolant',
          see: 'Up close: brown, oily sludge floats on top of the coolant.', why: 'Oil in the coolant means oil and coolant are mixing, often a blown head gasket.',
          okSee: 'Up close: the coolant is clean and bright, with nothing floating on top.', okWhy: 'Normal.' }),
        H('washer', r('washer'), { zoom: z('washer', 'the washer fluid filler'), label: 'washer fluid filler', short: 'Washer fluid',
          okSee: 'Up close: the washer fluid cap is on, and the tank isn’t cracked.', okWhy: 'Normal. Washer fluid is cheap to top off.' }),
        H('brakefluid', r('brake'), { zoom: z('brake', 'the brake fluid reservoir'), label: 'brake fluid reservoir', short: 'Brake fluid',
          okSee: 'Up close: the brake fluid is light colored, and the level is between MIN and MAX.', okWhy: 'Normal. Very dark brake fluid, or a level below MIN, is worth asking a mechanic about.' }),
        H('fusebox', r('fuse'), { zoom: z('fuse', 'the fuse box'), label: 'fuse box', short: 'Fuse box',
          okSee: 'Up close: the fuse box cover is closed and latched. No melted or burned plastic.', okWhy: 'Normal. Melted spots would mean an electrical problem.' }),
        H('hose', r('hose'), { flag: 'cel', zoom: z('hose', 'the air intake hose'), label: 'air intake hose', short: 'Intake hose',
          see: 'Up close: a thin crack in the rubber air intake hose, near the clamp.', why: 'A cracked intake hose lets in air the engine computer doesn’t measure. That can turn on the check-engine light. The hose is a cheap part, but have it checked.',
          okSee: 'Up close: the rubber air intake hose is soft, with no cracks, and the clamps are tight.', okWhy: 'Normal.' }),
        H('battery', r('battery'), { flag: 'battery', zoom: z('battery', 'the battery'), label: 'battery', short: 'Battery',
          see: 'Up close: crusty white and blue-green buildup around both battery posts.', why: 'Corrosion on the terminals can cause hard starts. Cleaning it is cheap, but it can also mean an old battery, so have it tested. Don’t touch the crust with bare hands.',
          okSee: 'Up close: the battery posts are clean, no crusty white or blue corrosion.', okWhy: 'Normal.' }),
        H('stepback', [14, 14, 250, 78], { label: 'step back to the whole car', nav: function () { st.hoodClose = false; if (panel.querySelector('.usedcar-zoom')) panel.innerHTML = ''; draw(); } })
      ];
    }
    function inspect(h) {
      if (h.zoom) zoomView(h.zoom); else if (panel.querySelector('.usedcar-zoom')) panel.innerHTML = '';
      var bad = isBad(h), seeTxt = bad ? h.see : h.okSee;
      if (st.log[h.id]) {
        var lg = st.log[h.id];
        return say('<b>' + (lg.bad ? '🚩 Logged as a red flag:' : '✓ Logged as OK:') + '</b> ' + ui.esc(seeTxt), lg.bad ? 'bad' : 'good');
      }
      fb.innerHTML = '<div class="msg"><b>🔍 What you see:</b> ' + ui.esc(seeTxt) + '<div class="usedcar-ask"><button class="btn" data-a="1">🚩 Red flag</button><button class="btn" data-a="0">👍 Looks OK</button></div></div>' + ui.sayBtn('What you see: ' + seeTxt, 'Read');
      [].forEach.call(fb.querySelectorAll('[data-a]'), function (b) { b.onclick = function () { answer(h, b.dataset.a === '1'); }; });
      fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      refresh();
    }
    function answer(h, saysBad) {
      var bad = isBad(h), right = saysBad === bad;
      st.log[h.id] = { bad: bad, flag: bad ? h.flag : null, short: h.short || h.label };
      if (!right) { st.mistakes++; st.falseCalls++; }
      if (h.el) h.el.setAttribute('class', 'usedcar-hot ' + (bad ? 'flag' : 'ok'));
      if (right && bad) { sfx.clip(); say('<b>✓ Red flag logged.</b> ' + ui.esc(h.why), 'good'); }
      else if (right) { sfx.clip(); say('<b>✓ Right, that’s normal.</b> ' + ui.esc(h.okWhy), 'good'); }
      else if (bad) say('<b>✗ That IS a red flag.</b> ' + ui.esc(h.why) + '<div class="rightans">Logged as a red flag. Keep looking closely at everything.</div>', 'bad');
      else say('<b>✗ That one is normal.</b> ' + ui.esc(h.okWhy) + '<div class="rightans">Logged as OK. Save your red flags for real problems, so the seller takes you seriously.</div>', 'bad');
      showStats(); drawNote();
      if (st.afterAnswer) { var f = st.afterAnswer; st.afterAnswer = null; f(); }
      refresh();
    }
    function drawNote() {
      var keys = Object.keys(st.log);
      if (!keys.length) { note.innerHTML = ''; return; }
      note.innerHTML = '<b>📝 Your notes</b>' + keys.map(function (k) { var l = st.log[k]; return '<span class="' + (l.bad ? 'f' : 'o') + '">' + (l.bad ? '🚩 ' : '✓ ') + ui.esc(l.short) + '</span>'; }).join('');
    }

    /* ---------- flashlight, magnet, penny (pointer) ---------- */
    var drag = null;
    svg.addEventListener('pointermove', function (ev) {
      if (st.mode !== 'inspect') return;
      var p = toSvg(ev);
      if (st.tool === 'flash' && L.hole) { st.flash = [p.x, p.y]; moveLight(p.x, p.y); }
      if (drag) { drag.x = p.x - drag.dx; drag.y = p.y - drag.dy; drag.g.setAttribute('transform', 'translate(' + drag.x + ',' + drag.y + ')'); }
    });
    svg.addEventListener('pointerdown', function (ev) {
      if (st.mode !== 'inspect') return;
      var p = toSvg(ev);
      if (st.tool === 'flash' && L.hole) { st.flash = [p.x, p.y]; moveLight(p.x, p.y); }
      var spr = st.tool === 'magnet' && st.view === 'side' ? { g: L.mag, home: L.magHome, kind: 'magnet' } : st.tool === 'penny' && st.view === 'tires' ? { g: L.pen, home: L.penHome, kind: 'penny' } : null;
      if (!spr || !spr.g || st.busy) return;
      ev.preventDefault(); FX.audio && FX.audio();
      if (spr.g.getAnimations) spr.g.getAnimations().forEach(function (a) { a.cancel(); });
      var near = Math.hypot(p.x - spr.home[0], p.y - spr.home[1]) < 110;
      drag = { g: spr.g, kind: spr.kind, home: spr.home, dx: near ? p.x - spr.home[0] : 0, dy: near ? p.y - spr.home[1] : 0, x: p.x, y: p.y };
      drag.x = p.x - drag.dx; drag.y = p.y - drag.dy; spr.g.setAttribute('transform', 'translate(' + drag.x + ',' + drag.y + ')');
      if (L.toolLbl) L.toolLbl.style.opacity = 0;
      try { svg.setPointerCapture(ev.pointerId); } catch (e) { }
    });
    function homeSpr(d) { d.g.setAttribute('transform', 'translate(' + d.home[0] + ',' + d.home[1] + ')'); if (L.toolLbl) L.toolLbl.style.opacity = ''; }
    function up() {
      if (!drag) return; var d = drag; drag = null;
      var p = { x: d.x, y: d.y + (d.kind === 'magnet' ? -30 : 0) };
      var target = hots.filter(function (h) { return h.drop === d.kind && inR(p, h.r); })[0];
      if (!target) { homeSpr(d); return hint(d.kind === 'magnet' ? 'Drop the magnet on a body panel: the fender, a door, or the rear quarter panel.' : 'Drop the penny into one of the three dark grooves in the tread.'); }
      if (d.kind === 'magnet') magnetTest(d, target); else pennyTest(d, target);
    }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

    function afterDrop(h, resetFn) {
      if (st.log[h.id]) { inspect(h); setTimeout(resetFn, 1000); }
      else { st.afterAnswer = resetFn; inspect(h); }
    }
    function magnetTest(d, h) {
      st.busy = true;
      if (isBad(h)) {
        tone(140, 0.2, 0.2, 'triangle');
        d.g.animate([{ transform: 'translate(' + d.x + 'px,' + d.y + 'px)' }, { transform: 'translate(' + (d.x + 10) + 'px,' + (d.y + 60) + 'px) rotate(8deg)', offset: 0.3 }, { transform: 'translate(' + (d.x + 30) + 'px,' + (d.y + 520) + 'px) rotate(40deg)' }], { duration: RM ? 10 : 900, easing: 'ease-in', fill: 'forwards' });
        txt(L.fx, d.x, d.y - 60, 'Slides off!', 'usedcar-lbl');
        setTimeout(function () { tone(90, 0.15, 0.3, 'square'); }, 800);
        setTimeout(function () { st.busy = false; afterDrop(h, function () { if (d.g.getAnimations) d.g.getAnimations().forEach(function (a) { a.cancel(); }); homeSpr(d); }); }, RM ? 100 : 950);
      } else {
        sfx.click(); tone(900, 0.05, 0.15, 'square');
        d.g.setAttribute('transform', 'translate(' + d.x + ',' + d.y + ')');
        setTimeout(function () { st.busy = false; afterDrop(h, function () { homeSpr(d); }); }, 250);
      }
    }
    function pennyTest(d, h) {
      var gx = h.r[0] + h.r[2] / 2;
      d.g.setAttribute('transform', 'translate(' + gx + ',' + Math.max(200, Math.min(760, d.y)) + ') scale(.6)');
      sfx.clip();
      /* close-up: groove cross-section, penny in head-down, rubber in front up to the tread depth (10 px per 1/32 inch) */
      var I = L.inset; I.innerHTML = '';
      mk('rect', { x: 1000, y: 380, width: 560, height: 490, rx: 20, fill: '#f2f2ee', stroke: '#888', 'stroke-width': 3 }, I);
      txt(I, 1280, 425, 'Close-up: ' + ['inner', 'center', 'outer'][h.id.slice(1) | 0] + ' groove', 'usedcar-tiny', { style: 'font-size:26px' });
      var cx = 1280, gb = 820, r = 140, k = 280 / 24;
      ART.penny(I, cx, gb - r, r, true);
      var depthPx = h.depth * k;
      mk('rect', { x: 1030, y: gb - depthPx, width: 500, height: depthPx + 20, fill: '#1e1f23', opacity: 0.88 }, I);
      mk('line', { x1: 1030, y1: gb - depthPx, x2: 1530, y2: gb - depthPx, stroke: '#ffcf33', 'stroke-width': 4, 'stroke-dasharray': '10 6' }, I);
      txt(I, 1110, gb - depthPx - 12, 'tread top', 'usedcar-tiny', { style: 'font-size:22px;fill:#7a5a00' });
      txt(I, 1280, 860, 'Gauge: ' + h.depth + '/32 inch', 'usedcar-tiny', { style: 'font-size:28px' });
      setTimeout(function () { afterDrop(h, function () { homeSpr(d); }); }, 200);
    }

    /* ---------- dipstick, scanner, START ---------- */
    function pullDipstick(h) {
      if (car.photo) { sfx.click(); return towel(h); } /* her dipstick is painted in: no pulling animation, just the towel */
      var rod = mk('line', { x1: 544, y1: 410, x2: 544, y2: 410, stroke: '#c9ccd2', 'stroke-width': 10, 'stroke-linecap': 'round' }, L.fx);
      var t0 = performance.now(), dur = RM ? 1 : 600;
      (function f(now) { var k = Math.min(1, (now - t0) / dur); rod.setAttribute('y2', 410 - 330 * k); if (k < 1) requestAnimationFrame(f); else towel(h); })(t0);
      sfx.click();
    }
    function towel(h) {
      var bad = isBad(h), c1 = bad ? '#c9a77a' : '#8a5a1c', c2 = bad ? '#e6d2b0' : '#b47a2e';
      panel.innerHTML = '<div class="usedcar-towel"><svg viewBox="0 0 300 220" aria-label="Oil wiped on a white paper towel"><rect x="10" y="10" width="280" height="200" rx="6" fill="#fbfbf7" stroke="#ccc"/>' +
        '<path d="M10,70 H290 M10,140 H290" stroke="#eee" stroke-width="3"/><path d="M40,110 C 90,70 150,150 260,100 C 200,140 120,140 40,130 Z" fill="' + c1 + '"/><ellipse cx="150" cy="118" rx="70" ry="12" fill="' + c2 + '" opacity=".7"/></svg>' +
        '<div><b>🧻 Paper towel test.</b> Wipe the dipstick on a white towel to see the oil’s true color.<br>Normal: amber to dark brown and see-through.<br>Milky light brown: coolant in the oil.</div></div>';
      inspect(h);
    }
    function plugObd(h) {
      sfx.clip();
      var bad = isBad(h);
      var lines = 'OBD-II SCAN\n------------\n' + (bad && car.F.cel ? 'Codes stored: 1\n  P0171  System too lean\nMonitors: 7 of 7 READY' : bad ? 'Codes stored: 0\nMonitors: 2 of 7 READY\n  5 NOT READY  (!)\nNote: codes cleared recently' : 'Codes stored: 0\nMonitors: 7 of 7 READY');
      panel.innerHTML = '<div class="usedcar-scan">' + ui.esc(lines) + '</div>';
      inspect(h);
    }
    function startEngine() {
      if (st.started) return say('The engine is already running. Tap the dash lights to inspect them.', 'good');
      st.starting = true; sfx.crank && sfx.crank();
      var lamps = L.cab && L.cab.lamp;
      if (lamps) Object.keys(lamps).forEach(function (k) { lamps[k].setAttribute('opacity', 1); });
      say('<b>🔑 Bulb check:</b> every warning light comes on for a second when you start the car. That shows the bulbs work.');
      setTimeout(function () {
        sfx.vroom && sfx.vroom(); st.started = true;
        draw();
        say('<b>Engine running.</b> All the lights should go off now. ' + (car.F.cel ? 'Look at the dash.' : '') + ' Tap the dash lights to inspect them. <div class="rightans">Tip: if the check-engine light NEVER comes on, even at START, the bulb may have been removed. If it’s off but a scanner says the monitors are NOT READY, the codes were cleared recently. Someone may have erased them to hide a problem, but a dead or disconnected battery or a recent repair clears them too. Ask the seller why.</div>');
      }, RM ? 300 : 1400);
    }

    /* ---------- VIN compare ---------- */
    function grabVin(h) {
      sfx.clip();
      st.vins[h.which] = h.which === 'dash' ? car.vin : h.which === 'door' ? car.vinDoor : car.vinTitle;
      if (h.el) h.el.setAttribute('class', 'usedcar-hot ok');
      vinPanel();
      var left = ['dash', 'door', 'title'].filter(function (k) { return !st.vins[k]; });
      if (left.length) hint('Copied. Still to copy: ' + left.map(function (k) { return { dash: 'the dash plate (Front)', door: 'the door sticker (Driver side)', title: 'the title (Paperwork)' }[k]; }).join(', ') + '.');
      else { fb.innerHTML = ''; refresh(); }
    }
    function vinBoxes(v, ref, showDiff) {
      var out = ''; for (var i = 0; i < 17; i++) out += '<span class="vb small' + (showDiff && ref && v[i] !== ref[i] ? ' diff' : '') + (i === 9 ? ' y' : '') + '"><small>' + (i + 1) + '</small>' + v[i] + '</span>';
      return '<div class="vinrow">' + out + '</div>';
    }
    function vinPanel() {
      var showDiff = !!st.log.vincheck;
      var rows = [['dash', 'Dash plate'], ['door', 'Door sticker'], ['title', 'Title']].map(function (r) {
        return '<div class="r"><span>' + r[1] + '</span>' + (st.vins[r[0]] ? vinBoxes(st.vins[r[0]], st.vins.dash || car.vin, showDiff) : '<i>not copied yet</i>') + '</div>';
      }).join('');
      var html = '<b>🔢 VIN compare</b> ' + ui.sayBtn('Copy the VIN from the dash, the door sticker and the title. All three must match each other, and character 10 must match the year in the listing.', 'Read') + '<div class="usedcar-vins">' + rows + '</div>';
      var all = st.vins.dash && st.vins.door && st.vins.title;
      if (all && !st.yearOK) {
        var right = car.year, opts = shuffle([right, right - 1, right + 1].filter(function (y, i, a) { return a.indexOf(y) === i; }));
        html += '<div><b>Character 10 is “' + car.vin[9] + '”. What model year is that?</b> <span class="usedcar-ask" style="display:inline-flex">' + opts.map(function (y) { return '<button class="btn" data-y="' + y + '">' + y + '</button>'; }).join('') + '</span> <button class="btn ghost" id="ucyt">📅 Year codes</button></div><div id="ucyg"></div>';
      } else if (all && !st.log.vincheck) {
        html += '<div>Character 10 says <b>' + car.year + '</b>. The listing says <b>' + car.listYear + '</b>.</div><div><b>Do the three VINs and the year all match?</b></div><div class="usedcar-ask"><button class="btn" data-m="0">👍 Everything matches</button><button class="btn" data-m="1">🚩 Something doesn’t match</button></div>';
      } else if (all) {
        html += '<div>' + (st.log.vincheck.bad ? '🚩 Logged: the VINs or the year don’t match.' : '✓ Logged: all three VINs match, and the year matches the listing.') + '</div>';
      }
      panel.innerHTML = html;
      [].forEach.call(panel.querySelectorAll('[data-y]'), function (b) {
        b.onclick = function () {
          if (+b.dataset.y === car.year) { st.yearOK = true; sfx.clip(); say('<b>✓ Yes.</b> ' + car.vin[9] + ' = ' + car.year + '.', 'good'); vinPanel(); }
          else { st.mistakes++; showStats(); say('<b>✗ Not ' + b.dataset.y + '.</b> ' + b.dataset.y + ' would be the code “' + yearCode(+b.dataset.y) + '”. <div class="rightans">Use the year codes: 2001–2009 are the digits 1–9. From 2010 the letters start again at A, skipping I, O, Q, U and Z.</div>', 'bad'); }
        };
      });
      var yt = panel.querySelector('#ucyt');
      if (yt) yt.onclick = function () { var r = ''; for (var y = 2001; y <= 2030; y++) r += '<div class="yc"><b>' + yearCode(y) + '</b><span>' + y + '</span></div>'; panel.querySelector('#ucyg').innerHTML = '<div class="ygrid">' + r + '</div>'; };
      [].forEach.call(panel.querySelectorAll('[data-m]'), function (b) {
        b.onclick = function () {
          var why = car.v.vin === 'door' ? 'The door sticker’s VIN doesn’t match the dash. That door came from a different car (often after a crash), or the car is pieced together from stolen parts.' :
            car.v.vin === 'title' ? 'The title’s VIN doesn’t match the car. The paperwork is for a different car. The car could be stolen.' :
            'Character 10 says ' + car.year + ', but the listing says ' + car.listYear + '. The seller is lying about the year to get more money.';
          answer({ id: 'vincheck', flag: 'vin', bad: !!car.F.vin, short: 'VIN check', why: why, okWhy: 'All three VINs match, and character 10 matches the listing year. That’s what you want.' }, b.dataset.m === '1');
          vinPanel();
        };
      });
      refresh();
    }

    /* ---------- test drive ---------- */
    var DSTAGES = [
      { k: 'smoke', say: 'Test 1 of 5: Tap Press START below. Watch the tailpipe.', btn: '🔑 Press START' },
      { k: 'clunk', say: 'Test 2 of 5: Hold the GAS button below. Drive over the bumps.', hold: 'gas' },
      { k: 'pull', say: 'Test 3 of 5: Hold the GAS button below to speed up.', hold: 'gas' },
      { k: 'brakes', say: 'Test 4 of 5: Stop sign ahead! Hold the BRAKE button below.', hold: 'brake' },
      { k: 'slip', say: 'Test 5 of 5: Merge onto the highway. Hold the GAS button below.', hold: 'gas' }
    ];
    var DRIVEHOT = {
      smoke: function () { return { id: 'td-smoke', flag: 'smoke', short: 'Startup smoke', see: car.v.smoke === 'blue' ? 'A cloud of blue-gray smoke came out of the tailpipe when it started.' : 'Thick white smoke that smells sweet came out of the tailpipe.', why: car.v.smoke === 'blue' ? 'Blue smoke means the engine is burning oil (worn rings or valve seals). Big, expensive engine work.' : 'Thick, sweet white smoke means it’s burning coolant, often a blown head gasket. Very expensive.', okSee: 'It started right up. No smoke.', okWhy: 'A little clear vapor on a cold day is normal. Blue or thick white smoke is not.' }; },
      clunk: function () { return { id: 'td-clunk', flag: 'clunk', short: 'Bumps', see: 'CLUNK! A loud knock from the front every time you went over a bump.', why: 'A clunk over bumps means worn suspension parts (struts, links, ball joints). A mechanic needs to check it. It can be a safety problem.', okSee: 'Smooth and quiet over the bumps.', okWhy: 'The suspension sounds healthy.' }; },
      pull: function () { return { id: 'td-pull', flag: 'pull', short: 'Steering pull', see: 'When you loosened your grip, the car drifted to the right on its own.', why: 'Pulling to one side means an alignment, tire or brake problem. It also wears tires unevenly.', okSee: 'The car went straight on its own.', okWhy: 'Good alignment.' }; },
      brakes: function () { return { id: 'td-brakes', flag: 'brakes', short: 'Brakes', see: 'GRRRIND! A metal-on-metal grinding sound when you braked.', why: 'Grinding means the brake pads are worn down to the metal and chewing up the rotors. They need pads and rotors right away.', okSee: 'The car stopped smoothly and quietly.', okWhy: 'Healthy brakes.' }; },
      slip: function () { return { id: 'td-slip', flag: 'slip', short: 'Transmission', see: 'The engine raced to 5,000 RPM, but the car barely sped up.', why: 'When the engine revs up but the car doesn’t speed up, the transmission is slipping. A rebuild can cost $3,000 or more.', okSee: 'The engine revved and the car sped up smoothly. The shifts felt normal.', okWhy: 'The transmission works.' }; }
    };
    var D = null;
    function startDrive() {
      st.mode = 'drive'; st.tool = 'look'; st.deciding = false; fb.innerHTML = ''; panel.innerHTML = '';
      drawNav(); drawTools();
      svg.innerHTML = ''; ART.defs(svg);
      var R = ART.road(svg);
      var wrap = mk('g', {}, R.car), inner = mk('g', {}, wrap);
      ART.carSide(inner, car, { x: 300, y: 770 - 398 * 0.6, s: 0.6 });
      var B = BODY[car.type];
      D = { R: R, wrap: wrap, v: 0, dist: 0, rpm: 0, gas: false, brake: false, cruise: false, raf: 0, bumps: [], signAt: null,
        wheel: [300 + B.wheels[1] * 0.6, 770 - 398 * 0.6 + B.wy * 0.6], pipe: [300 + B.pipe[0] * 0.6, 770 - 398 * 0.6 + B.pipe[1] * 0.6], drift: 0 };
      /* gauges */
      var hud = mk('g', {}, svg);
      mk('rect', { x: 1100, y: 20, width: 480, height: 220, rx: 24, fill: '#111216', opacity: 0.85 }, hud);
      D.needles = [];
      [[1220, 140, 'MPH'], [1460, 140, 'RPM']].forEach(function (c) {
        mk('circle', { cx: c[0], cy: c[1], r: 90, fill: '#0b0c0f', stroke: '#4a4d55', 'stroke-width': 4 }, hud);
        for (var t = 0; t <= 8; t++) { var a = (-210 + t * 30) * Math.PI / 180; mk('line', { x1: c[0] + Math.cos(a) * 80, y1: c[1] + Math.sin(a) * 80, x2: c[0] + Math.cos(a) * 66, y2: c[1] + Math.sin(a) * 66, stroke: t > 6 && c[2] === 'RPM' ? '#ff5a3c' : '#cfd3da', 'stroke-width': 3 }, hud); }
        D.needles.push(mk('line', { x1: c[0], y1: c[1], x2: c[0], y2: c[1] - 70, stroke: '#ff5a3c', 'stroke-width': 6, 'stroke-linecap': 'round' }, hud));
        txt(hud, c[0], c[1] + 60, c[2], 'usedcar-hud');
      });
      D.readout = txt(hud, 1340, 225, '', 'usedcar-hud');
      st.dstage = DSTAGES.map(function (s) { return s.k; }).filter(function (k) { return !st.log['td-' + k]; })[0];
      if (!st.dstage) { stageDone(true); } else runStage();
      D.raf = requestAnimationFrame(loop);
    }
    function gauge() {
      var mph = Math.round(D.v * 5), rpm = D.rpm;
      D.needles[0].setAttribute('transform', 'rotate(' + (-120 + Math.min(100, mph) * 2.4) + ' 1220 140)');
      D.needles[1].setAttribute('transform', 'rotate(' + (-120 + Math.min(7000, rpm) / 7000 * 240) + ' 1460 140)');
      D.readout.textContent = mph + ' mph · ' + (Math.round(rpm / 100) * 100) + ' rpm';
    }
    function loop() {
      if (st.mode !== 'drive' || !D) return;
      var s = st.dstage;
      if (D.gas) {
        var acc = s === 'slip' && car.F.slip ? 0.012 : 0.07;
        D.v = Math.min(D.vmax || 6, D.v + acc);
        var target = s === 'slip' ? (car.F.slip ? 5200 : 1400 + D.v * 230) : 900 + D.v * 260;
        D.rpm += (target - D.rpm) * 0.08;
        if (s === 'slip') D.heldT = (D.heldT || 0) + 1;
      } else if (D.brake) { D.v = Math.max(0, D.v - 0.07); D.rpm += (800 - D.rpm) * 0.1; }
      else if (!D.cruise) { D.v = Math.max(0, D.v - 0.03); D.rpm += ((D.on ? 800 : 0) - D.rpm) * 0.08; }
      D.dist += D.v;
      if (!RM || D.v > 0) {
        D.R.dash.setAttribute('transform', 'translate(' + (-(D.dist * 3) % 120) + ',0)');
        D.R.trees.setAttribute('transform', 'translate(' + (-(D.dist * 1.5) % 400) + ',0)');
      }
      D.bumps.forEach(function (b) {
        var x = b.at - D.dist * 3; b.el.setAttribute('transform', 'translate(' + x + ',0)');
        if (!b.hit && x < D.wheel[0]) { b.hit = true; bounce(); }
      });
      if (D.signAt !== null) { var sx = D.signAt - D.dist * 3; D.R.sign.setAttribute('transform', 'translate(' + Math.max(1180, sx) + ',0)'); }
      D.wrap.setAttribute('transform', 'translate(0,' + D.drift + ')');
      gauge();
      checkStage();
      D.raf = requestAnimationFrame(loop);
    }
    function bounce() {
      D.wrap.firstChild.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: RM ? 1 : 320 });
      if (car.F.clunk) { tone(70, 0.25, 0.6, 'square'); noise(0.15, 0.6, 400); pop('CLUNK!', D.wheel[0], D.wheel[1] - 120); }
      else noise(0.08, 0.15, 300);
    }
    function pop(t, x, y) {
      if (!D) return;
      var e = txt(D.R.fx, x, y, t, 'usedcar-big');
      e.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1)' }], { duration: 1100, fill: 'forwards' });
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
      setTimeout(function () { e.remove(); }, 1200);
    }
    function holdBtn(label, key) {
      return '<button class="btn usedcar-hold" data-hold="' + key + '">' + label + '</button>';
    }
    function wireHold() {
      [].forEach.call(panel.querySelectorAll('[data-hold]'), function (b) {
        var k = b.dataset.hold;
        function on(e) { if (e) e.preventDefault(); FX.audio && FX.audio(); D[k] = true; b.classList.add('on'); if (k === 'gas') D.cruise = false; }
        function off() { D[k] = false; b.classList.remove('on'); }
        b.addEventListener('pointerdown', function (e) { on(e); try { b.setPointerCapture(e.pointerId); } catch (x) { } });
        b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
        b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) on(e); });
        b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') off(); });
      });
    }
    function runStage() {
      var S = DSTAGES.filter(function (x) { return x.k === st.dstage; })[0];
      step(S.say); D.asked = false; D.heldT = 0; D.endT = 0; D.gas = D.brake = false;
      D.bumps.forEach(function (b) { b.el.remove(); }); D.bumps = []; D.signAt = null; D.R.sign.setAttribute('opacity', 0);
      if (S.k === 'smoke') {
        D.v = 0; D.on = false; D.rpm = 0;
        panel.innerHTML = '<div class="usedcar-ask"><button class="btn primary" id="ucstart">' + S.btn + '</button></div>';
        nextOn([panel.querySelector('#ucstart')]);
        panel.querySelector('#ucstart').onclick = function () {
          this.disabled = true; sfx.crank && sfx.crank(); step('Watch the tailpipe…'); nextOn([]);
          setTimeout(function () {
            if (!D) return;
            sfx.vroom && sfx.vroom(); D.on = true; D.rpm = 1100;
            if (car.F.smoke) smoke();
            setTimeout(function () { ask(); }, 2600);
          }, 900);
        };
      } else if (S.k === 'clunk') {
        D.vmax = 3; D.cruise = false; D.stageStart = D.dist;
        [500, 1100, 1700].forEach(function (a) { var el = mk('g', {}, D.R.bumps); mk('ellipse', { cx: 0, cy: 790, rx: 44, ry: 13, fill: '#e6b422', stroke: '#222', 'stroke-width': 3 }, el); D.bumps.push({ at: D.dist * 3 + a + 400, el: el }); });
        panel.innerHTML = '<div class="usedcar-ask">' + holdBtn('⬆ Hold the GAS', 'gas') + '</div>'; wireHold(); nextOn(sl(panel.querySelectorAll('[data-hold]')));
      } else if (S.k === 'pull') {
        D.vmax = 6; D.cruise = false;
        panel.innerHTML = '<div class="usedcar-ask">' + holdBtn('⬆ Hold the GAS', 'gas') + '<button class="btn" id="ucloose" disabled>✋ Loosen your grip</button></div>'; wireHold(); nextOn(sl(panel.querySelectorAll('[data-hold]')));
        panel.querySelector('#ucloose').onclick = function () {
          this.disabled = true; D.cruise = true; step('Watch the car…'); nextOn([]);
          if (car.F.pull) {
            var t0 = performance.now();
            (function f(now) { if (!D) return; var k = Math.min(1, (now - t0) / 1400); D.drift = 50 * k; if (k < 1) requestAnimationFrame(f); else { pop('Drifting right!', 700, 560); setTimeout(function () { if (!D) return; D.drift = 0; ask(); }, 900); } })(t0);
          } else { pop('Straight ✓', 700, 560); setTimeout(ask, 1300); }
        };
      } else if (S.k === 'brakes') {
        D.vmax = 6; D.v = Math.max(D.v, 6); D.cruise = true; D.signAt = D.dist * 3 + 1700; D.R.sign.setAttribute('opacity', 1);
        panel.innerHTML = '<div class="usedcar-ask">' + holdBtn('⬇ Hold the BRAKE', 'brake') + '</div>'; wireHold(); nextOn(sl(panel.querySelectorAll('[data-hold]')));
      } else {
        D.vmax = 13; D.cruise = false;
        panel.innerHTML = '<div class="usedcar-ask">' + holdBtn('⬆ Hold the GAS (floor it)', 'gas') + '</div>'; wireHold(); nextOn(sl(panel.querySelectorAll('[data-hold]')));
      }
    }
    function smoke() {
      var n = 0, col = car.v.smoke === 'blue' ? '#8d9bbd' : '#f4f4f4';
      var iv = setInterval(function () {
        if (!D || n++ > (RM ? 4 : 16)) return clearInterval(iv);
        var c = mk('circle', { cx: D.pipe[0], cy: D.pipe[1], r: 14, fill: col, opacity: 0.85 }, D.R.fx);
        c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 0.85 }, { transform: 'translate(' + (-120 - Math.random() * 80) + 'px,' + (-40 - Math.random() * 60) + 'px) scale(4)', opacity: 0 }], { duration: 1800, fill: 'forwards' });
        c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
        setTimeout(function () { c.remove(); }, 1900);
      }, 160);
      pop(car.v.smoke === 'blue' ? 'Blue smoke!' : 'White smoke!', D.pipe[0] + 60, D.pipe[1] - 140);
    }
    function checkStage() {
      if (D.asked) return;
      var s = st.dstage;
      if (s === 'clunk' && D.bumps.length && D.bumps[2].hit && !D.endT) { D.endT = setTimeout(function () { if (!D) return; D.endT = 0; D.gas = false; D.cruise = false; ask(); }, 900); }
      if (s === 'pull') { var lb = panel.querySelector('#ucloose'); if (lb && lb.disabled && D.v >= 5.6 && !D.cruise && !lb.dataset.used) { lb.disabled = false; lb.dataset.used = 1; D.cruise = true; D.gas = false; step('Tap Loosen your grip below. Does the car go straight?'); nextOn([lb]); } }
      if (s === 'brakes') {
        if (D.brake && D.v > 0.2 && car.F.brakes) {
          D.gt = (D.gt || 0) + 1;
          if (D.gt % 14 === 1) { noise(0.22, 0.35, 2600); tone(95, 0.22, 0.25, 'sawtooth'); grindSparks(); }
          if (D.gt === 2) pop('GRRRIND!', D.wheel[0], D.wheel[1] - 130);
        }
        if (D.v <= 0.01 && D.brake) { D.brake = false; D.cruise = false; ask(); }
      }
      if (s === 'slip' && (D.v >= 11 || D.heldT > 240)) {
        if (car.F.slip && !D.slipShown) { D.slipShown = true; pop('Revs up… no speed!', 700, 560); }
        D.gas = false; D.cruise = true; ask();
      }
    }
    function grindSparks() {
      for (var i = 0; i < 10; i++) {
        var a = Math.PI + Math.random() * 1.2, d = 40 + Math.random() * 90, l = mk('line', { x1: D.wheel[0], y1: D.wheel[1] + 20, x2: D.wheel[0] + Math.cos(a) * 12, y2: D.wheel[1] + 20 + Math.sin(a) * 12, stroke: i % 2 ? '#fff6a8' : '#ffb21c', 'stroke-width': 4, 'stroke-linecap': 'round' }, D.R.fx);
        l.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px)', opacity: 0 }], { duration: 400, fill: 'forwards' });
        setTimeout(function (e) { return function () { e.remove(); }; }(l), 450);
      }
    }
    function ask() {
      if (!D || D.asked) return; D.asked = true;
      [].forEach.call(panel.querySelectorAll('[data-hold]'), function (b) { b.disabled = true; b.classList.remove('on'); });
      var h = DRIVEHOT[st.dstage]();
      fb.innerHTML = '<div class="msg"><b>How did that feel?</b><div class="usedcar-ask"><button class="btn" data-a="1">🚩 Something’s wrong</button><button class="btn" data-a="0">👍 Felt normal</button></div></div>';
      step('How did that feel? Pick an answer below.'); nextOn(sl(fb.querySelectorAll('[data-a]')));
      [].forEach.call(fb.querySelectorAll('[data-a]'), function (b) {
        b.onclick = function () {
          var said = b.dataset.a === '1', bad = !!car.F[h.flag];
          answer(h, said);
          fb.querySelector('.msg').insertAdjacentHTML('afterbegin', '<div><b>What happened:</b> ' + ui.esc(bad ? h.see : h.okSee) + '</div>');
          stageDone(false);
        };
      });
    }
    function stageDone(all) {
      var next = DSTAGES.map(function (s) { return s.k; }).filter(function (k) { return !st.log['td-' + k]; })[0];
      if (!next || all) { st.dstage = null; step('Test drive done. Tap Back to the car below.'); panel.innerHTML = '<div class="usedcar-ask"><button class="btn primary" id="ucdback">⬅ Back to the car</button></div>'; panel.querySelector('#ucdback').onclick = endDrive; nextOn([panel.querySelector('#ucdback')]); return; }
      panel.innerHTML = '<div class="usedcar-ask"><button class="btn primary" id="ucdnext">Next ▶</button><button class="btn" id="ucdback">⬅ Back to the car</button></div>';
      step('Tap Next below for the next test.'); nextOn([panel.querySelector('#ucdnext')]);
      panel.querySelector('#ucdnext').onclick = function () { st.dstage = next; fb.innerHTML = ''; runStage(); };
      panel.querySelector('#ucdback').onclick = endDrive;
    }
    function endDrive() {
      if (D) cancelAnimationFrame(D.raf); D = null;
      st.mode = 'inspect'; panel.innerHTML = ''; drawNav(); drawTools(); draw();
    }

    /* ---------- deciding ---------- */
    function decidePanel(extra) {
      st.tool = 'look'; st.deciding = true; drawTools();
      var red = Object.keys(st.log).filter(function (k) { return st.log[k].bad; }).length;
      var msg = 'Your call. You logged ' + red + ' red flag' + (red === 1 ? '' : 's') + '. What do you do?';
      panel.innerHTML = (extra || '') + '<div><b>' + msg + '</b> ' + ui.sayBtn(msg + ' Buy it at the asking price, negotiate using your findings, pay for a pre-purchase inspection, or walk away.') + '</div><div class="usedcar-dec">' +
        '<button data-d="buy">✅ Buy it at the asking price<br><small>' + money(car.price) + '</small></button>' +
        '<button data-d="nego">🤝 Negotiate<br><small>use your findings to ask for less</small></button>' +
        '<button data-d="ppi"' + (st.ppi ? ' disabled' : '') + '>🔧 Pre-purchase inspection<br><small>' + (st.ppi ? 'done' : 'a mechanic checks it: ' + money(PPI_COST)) + '</small></button>' +
        '<button data-d="walk">🚶 Walk away</button></div><div id="ucsub"></div>';
      [].forEach.call(panel.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { decide(b.dataset.d); }; });
      panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      refresh();
    }
    function decide(d) {
      var c = cats(), probs = Object.keys(car.F), sub = panel.querySelector('#ucsub');
      var mech = probs.filter(function (f) { return f !== 'title' && f !== 'vin' && FLAG[f].cat !== 'walk'; });
      if (d === 'ppi') {
        st.ppi = true;
        var tip = c.walk.some(known) ? '<div class="msg">💡 You already had a deal-breaker (' + names(c.walk.filter(known)) + '). Walking away right then would have saved ' + money(PPI_COST) + '. Still, smart to be sure.</div>' : '';
        var rep = probs.filter(function (f) { return f !== 'title' && f !== 'vin'; });
        rep.forEach(function (f) { st.ppiFound[f] = true; });
        var lis = rep.length ? rep.map(function (f) { return '<li>🔧 ' + ui.esc(diag(f)) + '</li>'; }).join('') : '<li>✅ Everything checks out. Normal wear for its age.</li>';
        var plainRep = rep.length ? rep.map(diag).join(' ') : 'Everything checks out. Normal wear for its age.';
        if (car.F.title || car.F.vin) { lis += '<li>📄 (The mechanic checks the car, not the paperwork. Checking the title and VINs is YOUR job.)</li>'; }
        sfx.clip();
        return decidePanel(tip + '<div class="usedcar-report"><h4>🔧 Mechanic’s pre-purchase inspection (' + money(PPI_COST) + ')</h4><ul>' + lis + '</ul>' + ui.sayBtn('Mechanic’s report: ' + plainRep, 'Read') + '</div>');
      }
      if (d === 'buy') {
        if (!probs.length && st.ppi) return finish('buy', '<b>✓ Good call: buy it.</b> You checked it yourself, a mechanic agreed it’s clean, and the price is fair.');
        st.mistakes++; showStats();
        var why, right;
        if (c.walk.length) { why = 'This car has a deal-breaker: ' + names(c.walk) + '. No price makes that worth it.'; right = 'Walk away.'; }
        else if (!st.ppi && !probs.length) { why = 'It looks clean to you, but no mechanic has checked it. A mechanic can put it on a lift and find what you can’t see.'; right = 'Get a pre-purchase inspection first. Then buy.'; }
        else if (!st.ppi) { why = 'You’d pay full price for a car with problems (' + names(probs) + '), and no mechanic has looked at it.'; right = c.inspect.length ? 'Get a pre-purchase inspection, then negotiate.' : 'Negotiate using what you found.'; }
        else { why = 'The mechanic found problems that cost money. Paying the full asking price means YOU pay for them.'; right = 'Negotiate: point out the findings and ask for less.'; }
        say('<b>✗ Not yet.</b> ' + ui.esc(why) + '<div class="rightans">' + ui.esc(right) + '</div>', 'bad'); return;
      }
      if (d === 'walk') {
        if (c.walk.length) {
          var knew = c.walk.filter(known);
          return finish('walk', knew.length ? '<b>✓ Good call: walk away.</b> ' + ui.esc(FLAG[knew[0]].n) + ' is a deal-breaker. No price fixes that.' : '<b>✓ Right call: walk away.</b> But you didn’t log WHY. This car has a deal-breaker: ' + ui.esc(names(c.walk)) + '.');
        }
        if (c.inspect.length && !st.ppi) return finish('walk', '<b>OK call: walk away.</b> Walking away is always safe. But this car’s problems (' + ui.esc(names(c.inspect)) + ') might be cheap to fix. A ' + money(PPI_COST) + ' inspection would have told you, and you could have bargained.');
        st.mistakes++; showStats();
        if (!probs.length) say('<b>✗ You walked away from a good car.</b> Nothing serious was wrong with this one.' + '<div class="rightans">' + (st.ppi ? 'The mechanic said it’s clean. Buy it.' : 'Get a pre-purchase inspection. If it’s clean, buy it.') + '</div>', 'bad');
        else say('<b>✗ No need to walk away.</b> These problems can be fixed for about ' + money(cost(probs)) + ': ' + ui.esc(names(probs)) + '.<div class="rightans">Negotiate: use them to ask for a lower price.</div>', 'bad');
        return;
      }
      if (d === 'nego') {
        var known2 = probs.filter(known), loggedRed = Object.keys(st.log).filter(function (k) { return st.log[k].bad; });
        if (!known2.length) {
          sub.innerHTML = '<div class="msg">You haven’t logged any problems to bargain with.' + (probs.length ? ' Keep inspecting, or get a pre-purchase inspection.' : ' If it’s clean and fairly priced, there’s nothing to bargain with.') + '</div>';
          return;
        }
        sub.innerHTML = '<div class="msg"><b>Which findings will you point out to ' + ui.esc(car.sellerFirst) + '?</b><div class="usedcar-chk">' + known2.map(function (f) { return '<label><input type="checkbox" value="' + f + '"> ' + ui.esc(FLAG[f].n) + (st.ppi && FLAG[f].cost ? ' <small>(about ' + money(FLAG[f].cost) + ')</small>' : '') + '</label>'; }).join('') + '</div><button class="btn primary" id="ucoffer">💬 Make my offer</button></div>';
        sub.querySelector('#ucoffer').onclick = function () {
          var ticked = [].filter.call(sub.querySelectorAll('input'), function (i) { return i.checked; }).map(function (i) { return i.value; });
          if (!ticked.length) return hint('Tick at least one finding to point out.');
          if (c.walk.length) {
            st.mistakes++; showStats(); sub.innerHTML = '';
            return say('<b>✗ Some problems aren’t worth any discount.</b> This car has: ' + ui.esc(names(c.walk)) + '.' + (c.walk.some(known) ? '' : ' (You didn’t log it, but it’s there.)') + '<div class="rightans">Walk away.</div>', 'bad');
          }
          if (c.inspect.length && !st.ppi) {
            st.mistakes++; showStats(); sub.innerHTML = '';
            return say('<b>✗ You don’t know the price of the problems yet.</b> ' + (c.inspect.some(known) ? 'What will the ' + ui.esc(names(c.inspect.filter(known))) + ' cost to fix? $100? $2,000?' : 'This car has problems you haven’t found that only a mechanic can price.') + '<div class="rightans">Get a pre-purchase inspection first, then bargain with real repair prices.</div>', 'bad');
          }
          var off = cost(ticked), newP = Math.max(500, Math.round((car.price - off) / 50) * 50), missedT = known2.filter(function (f) { return ticked.indexOf(f) < 0; });
          return finish('nego', '<b>✓ Smart: negotiate.</b> You pointed out ' + ui.esc(names(ticked)) + '. ' + ui.esc(car.sellerFirst) + ' says: “Fair enough. ' + money(newP) + ' and it’s yours.” You saved ' + money(car.price - newP) + '.' + (missedT.length ? ' (You could also have mentioned: ' + ui.esc(names(missedT)) + '.)' : '') + (st.ppi ? '' : ' Before you pay, a pre-purchase inspection is still a good idea.'));
        };
        refresh();
      }
    }
    function cost(arr) { var t = 0, acc = false; arr.forEach(function (f) { if (f === 'paint' || f === 'filler') { if (!acc) { t += 900; acc = true; } } else t += FLAG[f].cost || 0; }); return t; }

    function finish(kind, verdict) {
      st.mode = 'done'; drawNav(); drawTools();
      var probs = Object.keys(car.F), missed = 0;
      var rows = probs.map(function (f) {
        var by = found(f) ? 'y' : st.ppiFound[f] ? 'm' : 'n'; if (by !== 'y') missed++;
        return '<tr><td>' + (by === 'y' ? '✅' : by === 'm' ? '🔧' : '❌') + '</td><td><b>' + ui.esc(FLAG[f].n) + '</b><br><small>' + ui.esc(FLAG[f].where) + ' · ' + ui.esc(FLAG[f].how) + '</small></td><td class="' + by + '">' + (by === 'y' ? 'You found it' : by === 'm' ? 'The mechanic found it' : 'Missed') + '</td></tr>';
      }).join('');
      var pct = Math.max(0, 100 - st.mistakes * 10 - missed * 8);
      ui.setBest('sim:usedcar', pct); if (!st.mistakes && !missed) ui.confetti && ui.confetti();
      var recap = 'The detective’s order: walk around it (gaps, paint, rust, tires), look under the hood (dipstick on a paper towel, coolant, leaks), look underneath with a flashlight, sit inside (START for the bulb check, plug in a scanner, flood signs, wear versus miles), read the paperwork (title brand, title name, all VINs match), test-drive it, then get a pre-purchase inspection before you pay.';
      var sumTxt = plain(verdict) + ' This car had ' + (probs.length ? probs.length + ' problem' + (probs.length === 1 ? '' : 's') : 'no problems') + '. You missed ' + missed + '. Mistakes: ' + st.mistakes + '. ' + recap;
      panel.innerHTML = '<div class="msg ' + (kind === 'walk' && !cats().walk.length && cats().inspect.length ? '' : 'good') + '">' + verdict + '</div>' +
        '<div class="usedcar-big">' + pct + '%</div><div>Mistakes: <b>' + st.mistakes + '</b> · Problems missed: <b>' + missed + '</b>' + (st.falseCalls ? ' · Wrong calls on what you saw: <b>' + st.falseCalls + '</b>' : '') + '</div>' +
        '<h4 style="margin:12px 0 4px">What this car really had</h4>' + (probs.length ? '<table class="usedcar-sum">' + rows + '</table>' : '<p>Nothing! This car was clean. Your job was to check everything and not cry wolf.</p>') +
        '<div class="rightans" style="margin-top:10px"><b>Recap:</b> ' + ui.esc(recap) + '</div>' + ui.sayBtn(sumTxt, 'Read');
      fb.innerHTML = '';
      act.innerHTML = '<button class="btn primary" id="ucagain">🔄 Do it again (new car)</button>';
      act.querySelector('#ucagain').onclick = reset;
      step('Read your results, or tap Do it again.'); nextOn([act.querySelector('#ucagain')]);
      panel.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }

    function reset() {
      ui.stopTalk && ui.stopTalk();
      if (D) { cancelAnimationFrame(D.raf); D = null; }
      car = makeCar();
      st = { view: 'front', tool: 'look', log: {}, seen: {}, mistakes: 0, falseCalls: 0, vins: {}, started: false, ppi: false, ppiFound: {}, mode: 'inspect', darkRects: [], flash: null, yearOK: false, busy: false };
      drawListing(); drawNav(); drawTools(); draw(); showStats();
      fb.innerHTML = ''; panel.innerHTML = ''; note.innerHTML = '';
      say('<b>🕵️ You’re the detective.</b> Walk around the car with the arrows. Tap anything with a dashed outline and decide: red flag or OK? Use the tools. When you’re done, decide what to do.');
      act.innerHTML = '<button class="btn primary" id="ucdecide">🧾 Done inspecting: decide</button>';
      act.querySelector('#ucdecide').onclick = function () { if (st.mode === 'drive') endDrive(); if (st.mode === 'inspect') decidePanel(); };
      refresh();
    }
    reset();
  };
})();
