/* asl.cool/forensics — diagrams (2026-12-11). FS.dia({ d: 'id', ...options, alt }) returns an inline SVG string.
   Catalog and options: forensics-materials/FORMAT.md. Drawn on the dark zoom box (#141631): light ink, kit colors.
   No photos of bodies: everything here is a clean drawing. */
(function () {
  window.FS = window.FS || {};
  var INK = '#e9eaf6', MUTE = '#9aa0c3', DIM = '#5b6091', FILL = '#262a52', FILL2 = '#323766',
    GOLD = '#f5c537', PINK = '#f2668b', TEAL = '#4fd1c5', BLUE = '#4ab0f5', PURP = '#a685f2', GREEN = '#3ecf8e',
    LIV = '#9b3fb5', LIVD = '#6a1f86', BONE = '#efe6cf', BONEL = '#bfb59b', PAPER = '#f3ead9', RIDGE = '#2b2b3a';
  var uid = 0;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function svg(w, h, body, alt) { return '<svg class="fdia" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(alt || 'Diagram') + '" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">' + body + '</svg>'; }
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (o.size || 15) + '" font-weight="' + (o.bold ? 800 : 600) + '" fill="' + (o.fill || INK) + '" text-anchor="' + (o.anchor || 'middle') + '"' + (o.extra || '') + '>' + esc(s) + '</text>';
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function L(x1, y1, x2, y2, c, w, extra) { return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"' + (extra || '') + '/>'; }
  function P(d, o) { o = o || {}; return '<path d="' + d + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.w == null ? 2 : o.w) + '" stroke-linecap="round" stroke-linejoin="round"' + (o.extra || '') + '/>'; }
  function C(x, y, r, o) { o = o || {}; return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.w == null ? 2 : o.w) + '"' + (o.extra || '') + '/>'; }
  function E(x, y, rx, ry, o) { o = o || {}; return '<ellipse cx="' + r1(x) + '" cy="' + r1(y) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.w == null ? 2 : o.w) + '"' + (o.extra || '') + '/>'; }
  function R(x, y, w, h, o) { o = o || {}; return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + (o.rx || 0) + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.stroke || INK) + '" stroke-width="' + (o.w == null ? 2 : o.w) + '"' + (o.extra || '') + '/>'; }
  function arrow(x1, y1, x2, y2, c, w) {
    c = c || INK; var a = Math.atan2(y2 - y1, x2 - x1), s = 9;
    return L(x1, y1, x2, y2, c, w || 2) + P('M' + r1(x2 - s * Math.cos(a - 0.45)) + ' ' + r1(y2 - s * Math.sin(a - 0.45)) + 'L' + r1(x2) + ' ' + r1(y2) + 'L' + r1(x2 - s * Math.cos(a + 0.45)) + ' ' + r1(y2 - s * Math.sin(a + 0.45)), { stroke: c, w: w || 2 });
  }
  function hiBox(x, y, w, h) { return R(x, y, w, h, { rx: 12, stroke: GOLD, w: 4, fill: 'rgba(245,197,55,.12)' }); }
  function letter(i) { return 'ABCDEFGH'.charAt(i); }
  function lbl(f, name, i) { return f.lab === false ? letter(i) : name; }
  // label text: the name, or "?" for the highlighted thing when lab:false
  function tag(f, key, name) { if (f.lab === false) return key === f.hi ? '?' : ''; return name; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var D = {};

  /* ===================== UNIT 1 ===================== */
  // body outlines lying down (side view), sitting, upright
  D.livor = function (f) {
    var pos = f.pos || 'back', liv = f.fixed ? LIVD : LIV, id = 'lv' + (++uid), h = '', W = 540, H = 230;
    var title = { back: 'Lying face up (on the back)', front: 'Lying face down', side: 'Lying on one side', sit: 'Sitting upright', hang: 'Upright (standing position)' }[pos];
    var shapes = '', press = '', clip = '';
    if (pos === 'back' || pos === 'front' || pos === 'side') {
      var g = 176; // ground
      shapes = C(70, g - 26, 25) + R(96, g - 50, 192, 48, { rx: 22 }) + R(282, g - 42, 196, 36, { rx: 17 }) +
        (pos === 'back' ? R(468, g - 76, 16, 46, { rx: 7 }) : pos === 'front' ? R(470, g - 20, 24, 16, { rx: 6 }) : R(468, g - 46, 26, 22, { rx: 8 }));
      var nose = pos === 'back' ? P('M62 ' + (g - 50) + 'L70 ' + (g - 62) + 'L78 ' + (g - 50), { fill: FILL }) : pos === 'front' ? P('M62 ' + (g - 2) + 'L70 ' + (g + 8) + 'L78 ' + (g - 2), { fill: FILL }) : '';
      var low = f.up ? [0, g - 33] : [g - 22, H]; // band of pooled blood: the low side (or the UP side when the body was moved)
      clip = '<clipPath id="' + id + '"><rect x="0" y="' + low[0] + '" width="' + W + '" height="' + (low[1] - low[0]) + '"/></clipPath>';
      h += L(20, g + 2, W - 20, g + 2, DIM, 3);
      h += '<g fill="' + FILL + '" stroke="none">' + shapes.replace(/stroke="#e9eaf6"/g, 'stroke="none"').replace(/fill="none"/g, 'fill="' + FILL + '"') + '</g>';
      h += '<g clip-path="url(#' + id + ')">' + shapes.replace(/fill="none"/g, 'fill="' + liv + '"').replace(/stroke="#e9eaf6"/g, 'stroke="none"') + '</g>';
      if (f.press && !f.up) {
        var pts = pos === 'back' ? [134, 250, 408] : pos === 'front' ? [150, 320, 446] : [190, 350];
        pts.forEach(function (x) { press += E(x, g - 6, 26, 7, { fill: '#e7dcef', stroke: 'none' }); });
      }
      h += press + shapes + nose;
      h += R(126, g - 44, 140, 14, { rx: 7, stroke: MUTE, w: 1.5 });
    } else if (pos === 'sit') {
      W = 420; H = 290;
      h += P('M230 170 H330 M250 170 V270 M320 170 V270 M232 60 V170', { stroke: DIM, w: 6 }); // chair
      shapes = C(205, 48, 24) + R(180, 76, 48, 96, { rx: 18 }) + R(184, 140, 140, 36, { rx: 16 }) + R(292, 150, 32, 104, { rx: 14 }) + R(292, 246, 52, 18, { rx: 7 }) + R(170, 90, 22, 80, { rx: 10 });
      clip = '<clipPath id="' + id + '"><path d="M178 132 H230 V180 H330 V280 H284 V176 H178 Z"/></clipPath>';
      h += '<g>' + shapes.replace(/fill="none"/g, 'fill="' + FILL + '"').replace(/stroke="#e9eaf6"/g, 'stroke="none"') + '</g>';
      h += '<g clip-path="url(#' + id + ')">' + shapes.replace(/fill="none"/g, 'fill="' + liv + '"').replace(/stroke="#e9eaf6"/g, 'stroke="none"') + '</g>' + shapes;
      h += L(20, 272, 400, 272, DIM, 3);
    } else { // upright
      W = 300; H = 330;
      shapes = C(150, 40, 24) + R(124, 68, 52, 110, { rx: 20 }) + R(98, 74, 20, 104, { rx: 10 }) + R(182, 74, 20, 104, { rx: 10 }) + R(126, 172, 22, 120, { rx: 10 }) + R(152, 172, 22, 120, { rx: 10 }) + R(118, 288, 30, 14, { rx: 6 }) + R(152, 288, 30, 14, { rx: 6 });
      clip = '<clipPath id="' + id + '"><path d="M90 150 H210 V184 H90 Z M110 236 H190 V310 H110 Z"/></clipPath>';
      h += '<g>' + shapes.replace(/fill="none"/g, 'fill="' + FILL + '"').replace(/stroke="#e9eaf6"/g, 'stroke="none"') + '</g>';
      h += '<g clip-path="url(#' + id + ')">' + shapes.replace(/fill="none"/g, 'fill="' + liv + '"').replace(/stroke="#e9eaf6"/g, 'stroke="none"') + '</g>' + shapes;
      h += L(20, 304, 280, 304, DIM, 3);
    }
    var leg = R(W - 196, 10, 18, 18, { rx: 4, fill: liv, stroke: 'none' }) + T(W - 172, 24, f.fixed ? 'Livor: fixed (won’t blanch)' : 'Livor (pooled blood)', { anchor: 'start', size: 13, fill: MUTE });
    if (f.press && !f.up && pos !== 'sit' && pos !== 'hang') leg += R(W - 196, 34, 18, 12, { rx: 4, fill: '#e7dcef', stroke: 'none' }) + T(W - 172, 45, 'Pale pressure points', { anchor: 'start', size: 13, fill: MUTE });
    return svg(W, H, '<defs>' + clip + '</defs>' + T(16, 24, title, { anchor: 'start', bold: true }) + leg + h, f.alt);
  };

  // her rigor timeline (hours)
  D.rigor = function (f) {
    var W = 640, H = 210, x0 = 30, x1 = 610, k = (x1 - x0) / 48, y = 96, h = '';
    function X(t) { return x0 + t * k; }
    var seg = [[0, 2, '#3b4070', 'None yet'], [2, 8, '#7a5cc7', 'Face, jaw, neck, upper body'], [8, 12, '#a685f2', 'Spreads down'], [12, 24, PINK, 'Whole body stiff'], [24, 36, '#c98a3c', 'Leaves, head first'], [36, 48, '#3b4070', 'Gone']];
    seg.forEach(function (s, i) {
      h += R(X(s[0]), y, X(s[1]) - X(s[0]), 34, { fill: s[2], stroke: '#141631', w: 2 });
      var mid = (X(s[0]) + X(s[1])) / 2, up = i % 2 === 0;
      h += L(mid, up ? y : y + 34, mid, up ? y - 12 : y + 46, MUTE, 1.5) + T(mid, up ? y - 18 : y + 62, s[3], { size: 13 });
    });
    [0, 2, 8, 12, 24, 36, 48].forEach(function (t) { h += L(X(t), y + 34, X(t), y + 40, INK, 2) + T(X(t), y + (t === 2 ? 100 : 84), t + ' h', { size: 13, fill: MUTE }); });
    if (typeof f.at === 'number') h += P('M' + r1(X(f.at)) + ' ' + (y - 2) + 'l-8 -14h16z', { fill: GOLD, stroke: GOLD, w: 1 }) + L(X(f.at), y, X(f.at), y + 34, GOLD, 3) + T(X(f.at), y - 40, f.at + ' hours', { fill: GOLD, bold: true, size: 14 });
    return svg(W, H, T(16, 24, 'Rigor mortis (death stiffness) over time', { anchor: 'start', bold: true }) + h + T(W / 2, H - 6, 'Hours since death', { size: 13, fill: MUTE }), f.alt);
  };

  // her algor model: 98.6 for hour 1, −1.4°F/h to 83.2 at 12 h, then −0.7°F/h to room temperature (70)
  function algorT(t) { if (t <= 1) return 98.6; if (t <= 12) return 98.6 - 1.4 * (t - 1); return Math.max(70, 83.2 - 0.7 * (t - 12)); }
  FS.algorT = algorT;
  D.algor = function (f) {
    var W = 600, H = 330, x0 = 64, x1 = 576, y0 = 290, y1 = 40, tmax = 36, h = '';
    function X(t) { return x0 + (x1 - x0) * t / tmax; }
    function Y(v) { return y0 - (y0 - y1) * (v - 68) / (100 - 68); }
    for (var v = 70; v <= 100; v += 5) h += L(x0, Y(v), x1, Y(v), '#2c3060', 1) + T(x0 - 8, Y(v) + 5, v + '°', { anchor: 'end', size: 13, fill: MUTE });
    for (var t = 0; t <= tmax; t += 6) h += L(X(t), y0, X(t), y1, '#2c3060', 1) + T(X(t), y0 + 20, t + ' h', { size: 13, fill: MUTE });
    h += L(x0, y0, x1, y0, INK, 2) + L(x0, y0, x0, y1, INK, 2);
    var d = 'M' + X(0) + ' ' + Y(98.6) + 'L' + X(1) + ' ' + Y(98.6) + 'L' + X(12) + ' ' + Y(83.2);
    var tr = 12 + (83.2 - 70) / 0.7; d += 'L' + r1(X(tr)) + ' ' + Y(70) + 'L' + X(tmax) + ' ' + Y(70);
    h += P(d, { stroke: TEAL, w: 4 });
    h += C(X(12), Y(83.2), 5, { fill: TEAL, stroke: TEAL }) + T(X(12) + 10, Y(83.2) - 10, '83.2°F at 12 h', { anchor: 'start', size: 13, fill: TEAL });
    h += T(X(5.5), Y(92) - 14, '−1.4°F per hour', { anchor: 'start', size: 13 }) + T(X(19), Y(78) - 12, '−0.7°F per hour', { anchor: 'start', size: 13 });
    h += T(X(0.2), Y(98.6) - 10, '98.6°F', { anchor: 'start', size: 13, fill: TEAL }) + T(X(tmax) - 4, Y(70) - 16, 'room (70°F)', { anchor: 'end', size: 12, fill: MUTE });
    if (typeof f.temp === 'number') h += L(x0, Y(f.temp), x1, Y(f.temp), GOLD, 2, ' stroke-dasharray="6 5"') + T(x1 - 4, Y(f.temp) - 6, f.temp + '°F', { anchor: 'end', fill: GOLD, size: 13, bold: true });
    if (typeof f.at === 'number') { var tv = algorT(f.at); h += L(X(f.at), y0, X(f.at), Y(tv), GOLD, 2, ' stroke-dasharray="6 5"') + C(X(f.at), Y(tv), 6, { fill: GOLD, stroke: GOLD }); }
    return svg(W, H, T(16, 24, 'Algor mortis: liver temperature after death', { anchor: 'start', bold: true }) + h + T((x0 + x1) / 2, H - 4, 'Hours since death', { size: 13, fill: MUTE }), f.alt);
  };

  // 5 stages of decomposition (stylized, no gore)
  D.decomp = function (f) {
    var keys = ['fresh', 'bloat', 'active', 'advanced', 'dry'], names = ['Fresh', 'Bloat', 'Active Decay', 'Advanced Decay', 'Dry Remains'];
    var W = 640, H = 200, w = 120, h = '';
    keys.forEach(function (k, i) {
      var x = 10 + i * (w + 6), cx = x + w / 2, cy = 112;
      if (f.hi === k) h += hiBox(x, 36, w, 150);
      else h += R(x, 36, w, 150, { rx: 12, stroke: '#2c3060', w: 2 });
      var body = '';
      if (k === 'fresh') body = C(cx - 36, cy, 11, { fill: FILL2 }) + R(cx - 24, cy - 11, 66, 22, { rx: 10, fill: FILL2 });
      if (k === 'bloat') body = C(cx - 38, cy, 12, { fill: FILL2 }) + E(cx + 8, cy - 2, 40, 20, { fill: FILL2 }) + P('M' + (cx - 6) + ' ' + (cy - 24) + 'q6 -8 12 0', { stroke: MUTE, w: 1.5 });
      if (k === 'active') { body = C(cx - 36, cy + 2, 10, { fill: FILL2 }) + R(cx - 25, cy - 8, 62, 18, { rx: 8, fill: FILL2 }); for (var j = 0; j < 5; j++) body += fly(cx - 30 + j * 15, cy - 30 - (j % 2) * 10); }
      if (k === 'advanced') { body = P('M' + (cx - 44) + ' ' + (cy + 10) + 'q6 -18 18 -12 q20 -6 40 -2 q14 -2 22 8', { fill: FILL, stroke: INK }) + ribs(cx - 6, cy - 4, 5, BONEL); }
      if (k === 'dry') body = C(cx - 36, cy + 2, 10, { stroke: BONE, fill: 'none' }) + ribs(cx - 4, cy, 6, BONE) + L(cx + 22, cy + 6, cx + 44, cy + 6, BONE, 3);
      h += body + L(x + 10, cy + 22, x + w - 10, cy + 22, DIM, 2);
      h += T(cx, 172, lbl(f, names[i], i), { size: 13, bold: f.hi === k });
    });
    return svg(W, H, T(16, 22, 'Stages of decomposition, in order →', { anchor: 'start', bold: true }) + h, f.alt);
  };
  function fly(x, y) { return E(x, y, 4, 3, { fill: INK, stroke: 'none' }) + E(x - 3, y - 4, 4, 2.5, { fill: 'rgba(233,234,246,.45)', stroke: 'none' }) + E(x + 3, y - 4, 4, 2.5, { fill: 'rgba(233,234,246,.45)', stroke: 'none' }); }
  function ribs(x, y, n, c) { var s = ''; for (var i = 0; i < n; i++) s += P('M' + (x + i * 8) + ' ' + (y - 10) + 'q-5 10 0 20', { stroke: c, w: 2.5 }); return s + L(x - 4, y, x + n * 8, y, c, 2.5); }

  // blowfly life cycle wheel
  function larva(x, y, len, col) { var s = '', segs = Math.max(3, Math.round(len / 7)); s += R(x - len / 2, y - len / 7 - 2, len, len / 3.5 + 4, { rx: len / 7 + 2, fill: col || PAPER, stroke: '#8a8070', w: 1.5 }); for (var i = 1; i < segs; i++) s += L(x - len / 2 + i * len / segs, y - len / 7, x - len / 2 + i * len / segs, y + len / 7 + 1, '#8a8070', 1); return s; }
  function adultFly(x, y, s) { s = s || 1; return E(x - 14 * s, y - 10 * s, 16 * s, 8 * s, { fill: 'rgba(200,220,255,.35)', stroke: MUTE, w: 1 }) + E(x + 14 * s, y - 10 * s, 16 * s, 8 * s, { fill: 'rgba(200,220,255,.35)', stroke: MUTE, w: 1 }) + E(x, y, 9 * s, 14 * s, { fill: '#2f7d5b', stroke: GREEN, w: 1.5 }) + C(x, y - 15 * s, 7 * s, { fill: '#7a2430', stroke: PINK, w: 1 }); }
  D.flycycle = function (f) {
    var W = 560, H = 460, cx = 280, cy = 236, R0 = 160, h = '';
    var st = [['egg', 'Eggs', '1–23 h'], ['i1', '1st instar', '24–27 h'], ['i2', '2nd instar', '22–24 h'], ['i3', '3rd instar', 'about 5 days'], ['migrating', 'Migrating (pre-pupa)', 'leaves the body'], ['pupa', 'Pupa', 'several weeks'], ['adult', 'Adult fly', 'lays eggs']];
    st.forEach(function (s, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / st.length, x = cx + R0 * Math.cos(a), y = cy + R0 * Math.sin(a);
      var a2 = a + 2 * Math.PI / st.length, mx = cx + (R0 - 4) * Math.cos(a + Math.PI / st.length), my = cy + (R0 - 4) * Math.sin(a + Math.PI / st.length);
      h += '<path d="M' + r1(cx + R0 * Math.cos(a + 0.3)) + ' ' + r1(cy + R0 * Math.sin(a + 0.3)) + ' A' + R0 + ' ' + R0 + ' 0 0 1 ' + r1(cx + R0 * Math.cos(a2 - 0.3)) + ' ' + r1(cy + R0 * Math.sin(a2 - 0.3)) + '" fill="none" stroke="' + DIM + '" stroke-width="3"/>';
      var ta = a2 - 0.3; h += arrow(cx + R0 * Math.cos(ta - 0.06), cy + R0 * Math.sin(ta - 0.06), cx + R0 * Math.cos(ta), cy + R0 * Math.sin(ta), DIM, 3);
      if (f.hi === s[0]) h += C(x, y, 44, { stroke: GOLD, w: 4, fill: 'rgba(245,197,55,.12)' });
      else h += C(x, y, 40, { stroke: '#2c3060', w: 2, fill: '#1b1e3d' });
      var ic = '';
      if (s[0] === 'egg') { for (var j = 0; j < 4; j++) ic += E(x - 9 + j * 6, y + (j % 2) * 5 - 2, 3, 7, { fill: PAPER, stroke: '#8a8070', w: 1 }); }
      if (s[0] === 'i1') ic = larva(x, y, 22);
      if (s[0] === 'i2') ic = larva(x, y, 36);
      if (s[0] === 'i3') ic = larva(x, y, 54);
      if (s[0] === 'migrating') ic = larva(x, y, 50, '#e8dcc0') + arrow(x + 12, y + 14, x + 30, y + 22, MUTE, 1.5);
      if (s[0] === 'pupa') ic = R(x - 22, y - 9, 44, 18, { rx: 9, fill: '#7a4a24', stroke: '#c48a52', w: 1.5 });
      if (s[0] === 'adult') ic = adultFly(x, y + 6, 1);
      h += ic;
      var lx = cx + (R0 + 66) * Math.cos(a), ly = cy + (R0 + 58) * Math.sin(a);
      var nm = f.lab === false ? (f.hi === s[0] ? '?' : letter(i)) : s[1];
      h += T(lx, ly, nm, { size: 14, bold: f.hi === s[0] }) + (f.lab === false ? '' : T(lx, ly + 17, s[2], { size: 12, fill: MUTE }));
    });
    h += T(cx, cy - 6, 'Blowfly', { bold: true, size: 17 }) + T(cx, cy + 16, 'life cycle', { size: 15, fill: MUTE }) + T(cx, cy + 36, '(about 2 weeks)', { size: 12, fill: MUTE });
    return svg(W, H, h, f.alt);
  };

  // posterior spiracles of a maggot: n slits each
  D.spiracle = function (f) {
    var n = f.n || 1, W = 480, H = 240, h = '';
    h += P('M30 60 H250 Q330 60 330 120 Q330 180 250 180 H30', { fill: PAPER, stroke: '#8a8070', w: 2 });
    for (var i = 1; i < 6; i++) h += L(30 + i * 40, 62, 30 + i * 40, 178, '#b8ad95', 1.5);
    [[268, 98], [268, 142]].forEach(function (c) {
      h += C(c[0], c[1], 20, { fill: '#5a3a1e', stroke: '#2a1a0c', w: 2 });
      for (var j = 0; j < n; j++) { var off = (j - (n - 1) / 2) * 10; h += '<rect x="' + (c[0] - 3 + off) + '" y="' + (c[1] - 12) + '" width="6" height="24" rx="3" fill="' + PAPER + '" transform="rotate(20 ' + c[0] + ' ' + c[1] + ')"/>'; }
    });
    h += arrow(440, 120, 296, 120, MUTE, 2) + T(344, 98, 'posterior', { size: 13, fill: MUTE, anchor: 'start' }) + T(344, 112, 'spiracles', { size: 13, fill: MUTE, anchor: 'start' });
    h += T(40, 40, 'Rear end of a maggot (close-up)', { anchor: 'start', bold: true }) + T(40, 212, '← head end (mouth hooks)', { anchor: 'start', size: 13, fill: MUTE });
    return svg(W, H, h, f.alt);
  };

  // adult blowfly heads: male eyes almost touch; female eyes farther apart
  D.flyeyes = function (f) {
    var sex = f.sex || 'both', list = sex === 'both' ? ['m', 'f'] : [sex], W = Math.max(460, 220 * list.length + 20), H = 230, h = '';
    list.forEach(function (s, i) {
      var cx = list.length === 1 ? W / 2 : 120 + i * 220, cy = 120, gap = s === 'm' ? 3 : 26;
      h += C(cx, cy, 62, { fill: '#2f3a3a', stroke: MUTE });
      var ew = s === 'm' ? 36 : 26;
      h += E(cx - gap / 2 - ew, cy - 12, ew, 40, { fill: '#8e2230', stroke: PINK, w: 2 }) + E(cx + gap / 2 + ew, cy - 12, ew, 40, { fill: '#8e2230', stroke: PINK, w: 2 });
      h += L(cx - 10, cy + 50, cx - 16, cy + 74, MUTE, 3) + L(cx + 10, cy + 50, cx + 16, cy + 74, MUTE, 3);
      var name = f.lab === false || sex === 'both' && f.lab === false ? letter(i) : (s === 'm' ? 'Male: eyes almost touch' : 'Female: eyes farther apart');
      h += T(cx, 216, f.lab === false ? letter(i) : name, { size: 14 });
    });
    return svg(W, H, T(16, 22, 'Adult blowfly heads (front view)', { anchor: 'start', bold: true }) + h, f.alt);
  };

  /* ===================== UNIT 2 ===================== */
  D.sevens = function (f) {
    var names = ['Secure the Scene', 'Separate the Witnesses', 'Scan the Scene', 'See the Scene', 'Sketch the Scene', 'Search the Scene', 'Secure the Evidence'];
    var notes = ['safety; keep people out', 'interview each one alone', 'look; place evidence markers', 'photograph: overall, mid, close', 'draw the scene and evidence', 'use a search pattern', 'collect, package, chain of custody'];
    var W = 520, H = 7 * 50 + 40, h = '';
    names.forEach(function (n, i) {
      var y = 36 + i * 50, on = f.hi === i + 1;
      h += (on ? hiBox(14, y - 4, W - 28, 44) : R(14, y - 4, W - 28, 44, { rx: 10, stroke: '#2c3060', fill: '#1b1e3d' }));
      h += C(42, y + 18, 15, { fill: GOLD, stroke: 'none' }) + T(42, y + 23, String(i + 1), { fill: '#2a2000', bold: true });
      var hide = f.lab === false && (f.hi ? on : true);
      h += T(70, y + (hide ? 25 : 16), hide ? '?' : n, { anchor: 'start', bold: true, size: 16 }) + (hide ? '' : T(70, y + 34, notes[i], { anchor: 'start', size: 13, fill: MUTE }));
    });
    return svg(W, H, T(16, 22, 'The 7 S’s of Crime Scene Investigation', { anchor: 'start', bold: true }) + h, f.alt);
  };

  function searchPanel(p, x, y, w, hh) {
    var s = R(x, y, w, hh, { rx: 6, stroke: MUTE, w: 2, fill: '#1b1e3d' }), c = GOLD, i;
    if (p === 'line') { for (i = 0; i < 5; i++) { var lx = x + 18 + i * (w - 36) / 4; s += arrow(lx, y + hh - 12, lx, y + 16, c, 2.5) + C(lx, y + hh - 10, 5, { fill: TEAL, stroke: 'none' }); } }
    if (p === 'grid') { for (i = 0; i < 4; i++) { var gx = x + 16 + i * (w - 32) / 3, gy = y + 16 + i * (hh - 32) / 3; s += L(gx, y + 10, gx, y + hh - 10, c, 2) + L(x + 10, gy, x + w - 10, gy, BLUE, 2); } }
    if (p === 'spiral') { var d = 'M' + (x + w / 2) + ' ' + (y + hh / 2), rr = 2, a = 0; for (i = 0; i < 70; i++) { a += 0.32; rr += Math.min(w, hh) / 150; d += 'L' + r1(x + w / 2 + rr * Math.cos(a)) + ' ' + r1(y + hh / 2 + rr * Math.sin(a)); } s += P(d, { stroke: c, w: 2.5 }); }
    if (p === 'zone') { s += L(x + w / 2, y + 4, x + w / 2, y + hh - 4, c, 2.5) + L(x + 4, y + hh / 2, x + w - 4, y + hh / 2, c, 2.5); ['1', '2', '3', '4'].forEach(function (z, j) { s += T(x + w / 4 + (j % 2) * w / 2, y + hh / 4 + Math.floor(j / 2) * hh / 2 + 6, z, { bold: true, fill: c, size: 18 }); }); }
    if (p === 'wheel') { for (i = 0; i < 8; i++) { var aa = i * Math.PI / 4; s += arrow(x + w / 2, y + hh / 2, x + w / 2 + (w / 2 - 12) * Math.cos(aa), y + hh / 2 + (hh / 2 - 12) * Math.sin(aa), c, 2.2); } s += C(x + w / 2, y + hh / 2, 5, { fill: TEAL, stroke: 'none' }); }
    return s;
  }
  var SNAME = { line: 'Line (strip) search', grid: 'Grid search', spiral: 'Spiral search', zone: 'Zone (quadrant) search', wheel: 'Wheel (ray) search' };
  D.search = function (f) {
    if (f.p === 'all') {
      var ks = ['line', 'grid', 'spiral', 'zone', 'wheel'], h = '';
      ks.forEach(function (k, i) { var x = 12 + i * 128; h += searchPanel(k, x, 36, 116, 116) + T(x + 58, 172, f.lab === false ? letter(i) : SNAME[k].replace(' search', ''), { size: 13 }); });
      return svg(660, 190, T(16, 22, 'Five search patterns', { anchor: 'start', bold: true }) + h, f.alt);
    }
    return svg(360, 280, T(16, 22, f.lab === false ? 'Which search pattern is this?' : SNAME[f.p], { anchor: 'start', bold: true }) + searchPanel(f.p, 30, 40, 300, 220), f.alt);
  };

  D.photos = function (f) {
    var ks = ['overall', 'mid', 'close'], nm = ['Overall', 'Mid-range', 'Close-up'], h = '';
    ks.forEach(function (k, i) {
      var x = 14 + i * 206, y = 40, w = 194, hh = 150;
      h += (f.hi === k ? hiBox(x - 4, y - 4, w + 8, hh + 8) : '') + R(x, y, w, hh, { rx: 8, fill: '#1b1e3d', stroke: MUTE });
      if (k === 'overall') h += R(x + 14, y + 20, w - 28, hh - 40, { stroke: DIM }) + R(x + 24, y + 70, 50, 26, { stroke: DIM, fill: FILL }) + R(x + 120, y + 34, 40, 50, { stroke: DIM }) + C(x + 100, y + 100, 4, { fill: GOLD, stroke: 'none' }) + T(x + 100, y + 92, '1', { size: 10, fill: GOLD });
      if (k === 'mid') h += R(x + 10, y + 60, 90, 50, { stroke: DIM, fill: FILL }) + C(x + 130, y + 104, 9, { fill: GOLD, stroke: 'none' }) + P('M' + (x + 122) + ' ' + (y + 86) + 'l8 -14 8 14z', { fill: '#ffd96a', stroke: '#2a2000', w: 1 }) + T(x + 130, y + 83, '1', { size: 10, fill: '#2a2000', bold: true });
      if (k === 'close') { h += C(x + w / 2, y + 70, 32, { fill: GOLD, stroke: 'none' }); h += R(x + 30, y + 118, w - 60, 16, { fill: PAPER, stroke: 'none' }); for (var j = 0; j <= 10; j++) h += L(x + 32 + j * (w - 64) / 10, y + 118, x + 32 + j * (w - 64) / 10, y + (j % 5 ? 124 : 128), RIDGE, 1.5); h += T(x + w - 38, y + 112, 'scale', { size: 11, fill: MUTE }); }
      h += T(x + w / 2, y + hh + 24, nm[i], { size: 14, bold: f.hi === k });
    });
    return svg(640, 222, T(16, 24, 'Three kinds of crime scene photos', { anchor: 'start', bold: true }) + h, f.alt);
  };

  D.package = function (f) {
    var ks = ['vial', 'baggie', 'box', 'can', 'paperbag', 'bindle'], nm = ['Glass vial', 'Plastic baggie', 'Padded locked box', 'Sealed metal can', 'Paper bag', 'Paper bindle'], h = '';
    ks.forEach(function (k, i) {
      var x = 12 + (i % 3) * 210, y = 36 + Math.floor(i / 3) * 150, cx = x + 100, cy = y + 60, on = f.hi === k;
      h += on ? hiBox(x, y - 4, 200, 140) : R(x, y - 4, 200, 140, { rx: 12, stroke: '#2c3060', fill: '#1b1e3d' });
      if (k === 'vial') h += R(cx - 14, cy - 40, 28, 76, { rx: 12, stroke: '#bcd7ff', fill: 'rgba(188,215,255,.12)' }) + R(cx - 16, cy - 50, 32, 14, { rx: 3, fill: '#c94c4c', stroke: 'none' }) + R(cx - 12, cy + 4, 24, 28, { rx: 9, fill: '#7a1c22', stroke: 'none' });
      if (k === 'baggie') h += R(cx - 40, cy - 38, 80, 80, { rx: 6, stroke: '#bcd7ff', fill: 'rgba(188,215,255,.10)' }) + L(cx - 40, cy - 28, cx + 40, cy - 28, BLUE, 3) + C(cx - 8, cy + 10, 6, { fill: '#e8e8e8', stroke: 'none' }) + C(cx + 10, cy + 16, 5, { fill: '#e8e8e8', stroke: 'none' });
      if (k === 'box') h += R(cx - 56, cy - 30, 112, 70, { rx: 6, fill: '#3b3f56', stroke: MUTE }) + R(cx - 48, cy - 22, 96, 54, { rx: 4, fill: '#55506e', stroke: 'none' }) + R(cx - 10, cy - 44, 20, 18, { rx: 3, stroke: GOLD, w: 3 }) + R(cx - 13, cy - 32, 26, 16, { rx: 3, fill: GOLD, stroke: 'none' });
      if (k === 'can') h += E(cx, cy - 34, 34, 10, { fill: '#9aa3b5', stroke: '#d5dae5' }) + P('M' + (cx - 34) + ' ' + (cy - 34) + 'V' + (cy + 34) + 'A34 10 0 0 0 ' + (cx + 34) + ' ' + (cy + 34) + 'V' + (cy - 34), { fill: '#7d8597', stroke: '#d5dae5' }) + T(cx, cy + 6, 'ASH', { size: 12, fill: '#20232f', bold: true });
      if (k === 'paperbag') h += P('M' + (cx - 34) + ' ' + (cy - 34) + 'H' + (cx + 34) + 'L' + (cx + 40) + ' ' + (cy + 42) + 'H' + (cx - 40) + 'Z', { fill: '#b98a55', stroke: '#e0bb8a' }) + P('M' + (cx - 34) + ' ' + (cy - 34) + 'l6 10 6 -10 6 10 6 -10 6 10 6 -10 6 10 6 -10 6 10 6 -10 6 10', { stroke: '#e0bb8a', w: 1.5 });
      if (k === 'bindle') h += P('M' + (cx - 40) + ' ' + (cy - 30) + 'H' + (cx + 40) + 'V' + (cy + 34) + 'H' + (cx - 40) + 'Z', { fill: PAPER, stroke: '#cfc4ad' }) + L(cx - 40, cy - 8, cx + 40, cy - 8, '#cfc4ad', 1.5) + L(cx - 40, cy + 14, cx + 40, cy + 14, '#cfc4ad', 1.5) + L(cx - 14, cy - 30, cx - 14, cy + 34, '#cfc4ad', 1.5) + L(cx + 14, cy - 30, cx + 14, cy + 34, '#cfc4ad', 1.5);
      h += T(cx, y + 126, f.lab === false ? letter(i) : nm[i], { size: 14, bold: on });
    });
    return svg(650, 340, T(16, 22, 'Evidence containers', { anchor: 'start', bold: true }) + h, f.alt);
  };

  D.evtree = function (f) {
    var h = '';
    function box(x, y, w, t, sub, col) { return R(x - w / 2, y, w, sub ? 56 : 38, { rx: 10, fill: '#1b1e3d', stroke: col || MUTE }) + T(x, y + 24, t, { bold: true, size: 15 }) + (sub ? T(x, y + 44, sub, { size: 12, fill: MUTE }) : ''); }
    h += box(340, 34, 160, 'Evidence', '', GOLD);
    h += L(340, 72, 340, 88) + L(160, 88, 500, 88) + L(160, 88, 160, 102) + L(500, 88, 500, 102);
    h += box(160, 102, 280, 'Direct', 'first-hand: eyewitness, confession, video', TEAL);
    h += box(500, 102, 280, 'Circumstantial', 'implies a fact: found at the scene', PINK);
    h += L(500, 158, 500, 172) + L(400, 172, 600, 172) + L(400, 172, 400, 186) + L(600, 172, 600, 186);
    h += box(400, 186, 196, 'Physical', 'not living: glass, prints, tires', BLUE);
    h += box(600, 186, 196, 'Biological', 'from living things: blood, hair', GREEN);
    h += R(20, 268, 660, 92, { rx: 12, fill: 'rgba(245,197,55,.08)', stroke: GOLD });
    h += T(350, 292, 'Any evidence can ALSO be sorted as:', { size: 14, fill: MUTE });
    h += T(190, 320, 'Class', { bold: true }) + T(190, 340, 'narrows it to a group (blood type)', { size: 12, fill: MUTE });
    h += T(510, 320, 'Individual', { bold: true }) + T(510, 340, 'points to one source (DNA, fingerprints)', { size: 12, fill: MUTE });
    return svg(710, 376, h, f.alt);
  };

  D.custody = function (f) {
    var h = '';
    h += R(30, 40, 230, 280, { rx: 10, fill: 'rgba(188,215,255,.10)', stroke: '#bcd7ff' });
    h += R(30, 64, 230, 22, { fill: '#c94c4c', stroke: 'none' }) + T(145, 80, 'EVIDENCE · SEALED · initials + date', { size: 11, fill: '#fff', bold: true });
    h += R(56, 110, 178, 150, { rx: 6, fill: PAPER, stroke: 'none' });
    ['Case #:', 'Item #:', 'Description:', 'Collected by:', 'Date / time:', 'Location:'].forEach(function (t, i) { h += T(66, 134 + i * 22, t, { anchor: 'start', size: 12, fill: RIDGE, bold: true }) + L(150, 136 + i * 22, 224, 136 + i * 22, '#9b927d', 1); });
    h += T(380, 52, 'Chain of custody log', { bold: true });
    h += R(290, 64, 300, 210, { rx: 8, fill: '#1b1e3d', stroke: MUTE });
    ['From', 'To', 'Date / time', 'Why'].forEach(function (t, i) { h += T(320 + i * 72, 88, t, { size: 12, fill: MUTE, anchor: 'start' }); });
    for (var i = 0; i < 5; i++) h += L(300, 100 + i * 34, 580, 100 + i * 34, '#2c3060', 1.5);
    h += T(440, 300, 'Every person who handles it signs.', { size: 13, fill: MUTE });
    h += T(440, 318, 'A broken seal = it may be tampered with.', { size: 13, fill: PINK });
    return svg(620, 340, h, f.alt);
  };

  D.locard = function (f) {
    var h = '';
    function person(x, col, label) { return C(x, 90, 22, { fill: col, stroke: 'none' }) + R(x - 26, 116, 52, 90, { rx: 20, fill: col, stroke: 'none' }) + T(x, 232, label, { size: 14 }); }
    if (!f.second) {
      h += person(150, '#3a6ea5', 'Person A') + person(450, '#a5523a', 'Person B');
      h += arrow(200, 140, 400, 140, GOLD, 3) + arrow(400, 176, 200, 176, TEAL, 3);
      h += T(300, 128, 'hair, fibers, soil →', { size: 13, fill: GOLD }) + T(300, 200, '← skin cells, fibers', { size: 13, fill: TEAL });
      h += T(300, 270, 'Locard’s Exchange Principle: every contact leaves a trace.', { bold: true, size: 15 });
      return svg(600, 290, h, f.alt);
    }
    h += E(110, 170, 46, 26, { fill: '#c08a3e', stroke: 'none' }) + C(70, 142, 18, { fill: '#c08a3e', stroke: 'none' }) + P('M58 130l4 -14 8 10M74 128l8 -12 4 14', { fill: '#c08a3e', stroke: '#c08a3e' }) + T(110, 232, 'Original source (a cat)', { size: 13 });
    h += person(330, '#3a6ea5', 'Carrier (the attacker)') + person(540, '#a5523a', 'Victim');
    h += arrow(160, 160, 290, 150, GOLD, 3) + arrow(370, 150, 500, 150, GOLD, 3);
    h += T(225, 140, 'cat hair', { size: 13, fill: GOLD }) + T(435, 140, 'same cat hair', { size: 13, fill: GOLD });
    h += T(320, 270, 'Secondary transfer: source → carrier → victim', { bold: true, size: 15 });
    return svg(640, 290, h, f.alt);
  };

  /* ===================== UNIT 3 ===================== */
  function boneSeg(x1, y1, x2, y2, w, col) { col = col || BONE; return L(x1, y1, x2, y2, col, w) + C(x1, y1, w * 0.62, { fill: col, stroke: 'none' }) + C(x2, y2, w * 0.62, { fill: col, stroke: 'none' }); }
  D.skeleton = function (f) {
    var W = 520, H = 640, cx = 210, h = '', hi = f.hi;
    function col(k) { return hi === k ? GOLD : BONE; }
    var parts = {
      skull: function () { return E(cx, 52, 30, 36, { fill: col('skull'), stroke: 'none' }) + E(cx - 11, 50, 8, 9, { fill: '#141631', stroke: 'none' }) + E(cx + 11, 50, 8, 9, { fill: '#141631', stroke: 'none' }) + P('M' + (cx - 3) + ' 66l3 -7 3 7z', { fill: '#141631', stroke: 'none' }); },
      mandible: function () { return P('M' + (cx - 22) + ' 76 Q' + cx + ' 104 ' + (cx + 22) + ' 76', { stroke: col('mandible'), w: 7 }); },
      vertebrae: function () { var s = ''; for (var i = 0; i < 17; i++) s += R(cx - 6, 96 + i * 13.5, 12, 10, { rx: 3, fill: col('vertebrae'), stroke: 'none' }); return s; },
      clavicle: function () { return P('M' + (cx - 8) + ' 116 q-30 -8 -62 2 M' + (cx + 8) + ' 116 q30 -8 62 2', { stroke: col('clavicle'), w: 6 }); },
      scapula: function () { return P('M' + (cx - 66) + ' 122 l-14 44 l30 -6 z M' + (cx + 66) + ' 122 l14 44 l-30 -6 z', { fill: col('scapula'), stroke: col('scapula'), w: 2 }); },
      sternum: function () { return R(cx - 7, 124, 14, 66, { rx: 6, fill: col('sternum'), stroke: 'none' }); },
      ribs: function () { var s = ''; for (var i = 0; i < 7; i++) { var y = 130 + i * 12, wd = 46 + i * 2 - (i > 4 ? (i - 4) * 6 : 0); s += P('M' + (cx - 8) + ' ' + y + ' q-' + wd + ' 4 -' + (wd - 4) + ' 22 M' + (cx + 8) + ' ' + y + ' q' + wd + ' 4 ' + (wd - 4) + ' 22', { stroke: col('ribs'), w: 3.5 }); } return s; },
      pelvis: function () { return P('M' + (cx - 10) + ' 318 C' + (cx - 70) + ' 300 ' + (cx - 74) + ' 340 ' + (cx - 46) + ' 368 L' + (cx - 14) + ' 376 Z M' + (cx + 10) + ' 318 C' + (cx + 70) + ' 300 ' + (cx + 74) + ' 340 ' + (cx + 46) + ' 368 L' + (cx + 14) + ' 376 Z', { fill: col('pelvis'), stroke: col('pelvis'), w: 2 }) + E(cx - 30, 352, 9, 8, { fill: '#141631', stroke: 'none' }) + E(cx + 30, 352, 9, 8, { fill: '#141631', stroke: 'none' }); },
      sacrum: function () { return P('M' + (cx - 11) + ' 322 H' + (cx + 11) + ' L' + cx + ' 360 Z', { fill: col('sacrum'), stroke: '#141631', w: 1.5 }); },
      coccyx: function () { return P('M' + cx + ' 362 v12', { stroke: col('coccyx'), w: 5 }); },
      humerus: function () { return boneSeg(cx - 80, 128, cx - 92, 238, 9, col('humerus')) + boneSeg(cx + 80, 128, cx + 92, 238, 9, col('humerus')); },
      radius: function () { return boneSeg(cx - 88, 248, cx - 92, 340, 5, col('radius')) + boneSeg(cx + 88, 248, cx + 92, 340, 5, col('radius')); },
      ulna: function () { return boneSeg(cx - 100, 246, cx - 106, 338, 5, col('ulna')) + boneSeg(cx + 100, 246, cx + 106, 338, 5, col('ulna')); },
      carpals: function () { var s = ''; [[-99, 350], [-91, 352], [-105, 354], [-97, 359]].forEach(function (p) { s += C(cx + p[0], p[1], 4, { fill: col('carpals'), stroke: 'none' }) + C(cx - p[0], p[1], 4, { fill: col('carpals'), stroke: 'none' }); }); return s; },
      metacarpals: function () { var s = ''; for (var i = 0; i < 5; i++) { s += L(cx - 110 + i * 6, 364, cx - 114 + i * 7, 386, col('metacarpals'), 3) + L(cx + 110 - i * 6, 364, cx + 114 - i * 7, 386, col('metacarpals'), 3); } return s; },
      phalanges: function () { var s = ''; for (var i = 0; i < 5; i++) { s += L(cx - 114 + i * 7, 390, cx - 116 + i * 8, 410, col('phalanges'), 2.5) + L(cx + 114 - i * 7, 390, cx + 116 - i * 8, 410, col('phalanges'), 2.5); } for (i = 0; i < 5; i++) { s += L(cx - 46 + i * 7, 612, cx - 48 + i * 7, 624, col('phalanges'), 2.5) + L(cx + 18 + i * 7, 612, cx + 20 + i * 7, 624, col('phalanges'), 2.5); } return s; },
      femur: function () { return boneSeg(cx - 40, 368, cx - 30, 486, 10, col('femur')) + boneSeg(cx + 40, 368, cx + 30, 486, 10, col('femur')); },
      patella: function () { return C(cx - 30, 498, 7, { fill: col('patella'), stroke: '#141631', w: 1.5 }) + C(cx + 30, 498, 7, { fill: col('patella'), stroke: '#141631', w: 1.5 }); },
      tibia: function () { return boneSeg(cx - 26, 512, cx - 26, 588, 8, col('tibia')) + boneSeg(cx + 26, 512, cx + 26, 588, 8, col('tibia')); },
      fibula: function () { return boneSeg(cx - 42, 514, cx - 40, 586, 4, col('fibula')) + boneSeg(cx + 42, 514, cx + 40, 586, 4, col('fibula')); },
      tarsals: function () { var s = ''; [[-30, 596], [-38, 598], [-24, 601]].forEach(function (p) { s += C(cx + p[0], p[1], 5, { fill: col('tarsals'), stroke: 'none' }) + C(cx - p[0], p[1], 5, { fill: col('tarsals'), stroke: 'none' }); }); return s; },
      metatarsals: function () { var s = ''; for (var i = 0; i < 5; i++) { s += L(cx - 42 + i * 6, 602, cx - 46 + i * 7, 612, col('metatarsals'), 3) + L(cx + 18 + i * 6, 602, cx + 20 + i * 7, 612, col('metatarsals'), 3); } return s; }
    };
    var order = ['vertebrae', 'scapula', 'ribs', 'sternum', 'clavicle', 'skull', 'mandible', 'humerus', 'radius', 'ulna', 'carpals', 'metacarpals', 'phalanges', 'pelvis', 'sacrum', 'coccyx', 'femur', 'patella', 'tibia', 'fibula', 'tarsals', 'metatarsals'];
    order.forEach(function (k) { h += parts[k](); });
    // label anchors (right side) and label rows
    var A = { skull: [cx + 30, 44], mandible: [cx + 18, 86], clavicle: [cx + 52, 112], scapula: [cx + 74, 150], sternum: [cx + 6, 160], ribs: [cx + 46, 186], humerus: [cx + 88, 196], vertebrae: [cx + 6, 290], radius: [cx + 90, 300], ulna: [cx + 106, 320], carpals: [cx + 100, 352], metacarpals: [cx + 112, 378], phalanges: [cx + 116, 404], pelvis: [cx + 54, 330], sacrum: [cx + 8, 340], coccyx: [cx + 2, 372], femur: [cx + 36, 430], patella: [cx + 36, 498], tibia: [cx + 30, 548], fibula: [cx + 42, 566], tarsals: [cx + 34, 598], metatarsals: [cx + 46, 610] };
    var keys = hi ? [hi] : ['skull', 'clavicle', 'scapula', 'sternum', 'ribs', 'humerus', 'vertebrae', 'radius', 'ulna', 'pelvis', 'carpals', 'femur', 'patella', 'tibia', 'fibula'];
    var rowY = {}; keys.forEach(function (k, i) { rowY[k] = hi ? A[k][1] : 40 + i * (H - 70) / (keys.length - 1); });
    keys.forEach(function (k) {
      var a = A[k], y = rowY[k], name = hi && f.lab === false ? '?' : cap(k);
      h += L(a[0], a[1], 384, y, hi ? GOLD : MUTE, 1.2) + C(a[0], a[1], 2.5, { fill: hi ? GOLD : MUTE, stroke: 'none' }) + T(390, y + 5, name, { anchor: 'start', size: 14, bold: !!hi, fill: hi ? GOLD : INK });
    });
    return svg(W, H, h, f.alt);
  };

  D.skull = function (f) {
    var view = f.view || 'front', male = f.sex !== 'f', hi = f.hi, h = '', W = 520, H = 400;
    function c(k) { return hi === k ? GOLD : BONE; }
    var lab = [];
    if (view === 'front') {
      var cx = 200;
      h += P('M' + (cx - 92) + ' 170 C' + (cx - 100) + ' 60 ' + (cx + 100) + ' 60 ' + (cx + 92) + ' 170 L' + (cx + 84) + ' 230 Q' + cx + ' 250 ' + (cx - 84) + ' 230 Z', { fill: c('frontal'), stroke: '#8a8070' });
      if (hi === 'parietal') h += P('M' + (cx - 92) + ' 150 C' + (cx - 96) + ' 80 ' + (cx - 40) + ' 64 ' + (cx - 20) + ' 66 L' + (cx - 60) + ' 120 Z M' + (cx + 92) + ' 150 C' + (cx + 96) + ' 80 ' + (cx + 40) + ' 64 ' + (cx + 20) + ' 66 L' + (cx + 60) + ' 120 Z', { fill: GOLD, stroke: 'none' });
      h += P('M' + (cx - 92) + ' 170 Q' + (cx - 104) + ' 200 ' + (cx - 86) + ' 236 M' + (cx + 92) + ' 170 Q' + (cx + 104) + ' 200 ' + (cx + 86) + ' 236', { stroke: hi === 'temporal' ? GOLD : '#8a8070', w: hi === 'temporal' ? 10 : 3 });
      var orb = male ? function (x) { return R(x - 30, 150, 60, 50, { rx: 12, fill: '#141631', stroke: hi === 'orbit' ? GOLD : '#8a8070', w: hi === 'orbit' ? 4 : 2 }); } : function (x) { return E(x, 176, 29, 27, { fill: '#141631', stroke: hi === 'orbit' ? GOLD : '#8a8070', w: hi === 'orbit' ? 4 : 2 }); };
      h += orb(cx - 42) + orb(cx + 42);
      h += P('M' + (cx - 10) + ' 196 L' + cx + ' 150 L' + (cx + 10) + ' 196', { fill: c('nasal'), stroke: '#8a8070' });
      h += P('M' + (cx - 16) + ' 238 Q' + (cx - 20) + ' 206 ' + cx + ' 200 Q' + (cx + 20) + ' 206 ' + (cx + 16) + ' 238 Z', { fill: '#141631', stroke: '#8a8070' });
      h += P('M' + (cx - 96) + ' 214 Q' + (cx - 70) + ' 222 ' + (cx - 56) + ' 212 M' + (cx + 96) + ' 214 Q' + (cx + 70) + ' 222 ' + (cx + 56) + ' 212', { stroke: hi === 'zygomatic' ? GOLD : '#8a8070', w: hi === 'zygomatic' ? 9 : 3 });
      h += R(cx - 60, 240, 120, 30, { rx: 10, fill: c('maxilla'), stroke: '#8a8070' });
      for (var i = 0; i < 8; i++) h += R(cx - 46 + i * 11.5, 262, 9, 14, { rx: 2, fill: '#fffaf0', stroke: '#8a8070', w: 1 });
      var jaw = male ? 'M' + (cx - 76) + ' 236 L' + (cx - 72) + ' 300 Q' + (cx - 66) + ' 336 ' + cx + ' 340 Q' + (cx + 66) + ' 336 ' + (cx + 72) + ' 300 L' + (cx + 76) + ' 236' : 'M' + (cx - 70) + ' 236 L' + (cx - 60) + ' 290 Q' + (cx - 30) + ' 344 ' + cx + ' 348 Q' + (cx + 30) + ' 344 ' + (cx + 60) + ' 290 L' + (cx + 70) + ' 236';
      h += P(jaw + ' L' + (cx + 56) + ' 278 Q' + cx + ' 300 ' + (cx - 56) + ' 278 Z', { fill: c('mandible'), stroke: '#8a8070' });
      for (i = 0; i < 8; i++) h += R(cx - 46 + i * 11.5, 280, 9, 13, { rx: 2, fill: '#fffaf0', stroke: '#8a8070', w: 1 });
      lab = [['frontal', cx + 30, 100], ['parietal', cx + 74, 108], ['temporal', cx + 96, 196], ['orbit', cx + 66, 176], ['nasal', cx + 6, 172], ['zygomatic', cx + 86, 216], ['maxilla', cx + 52, 252], ['mandible', cx + 50, 318]];
    } else {
      var ox = 60;
      h += P('M' + (ox + 50) + ' 170 C' + (ox + 40) + ' 60 ' + (ox + 270) + ' 40 ' + (ox + 300) + ' 150 C' + (ox + 312) + ' 200 ' + (ox + 290) + ' 240 ' + (ox + 250) + ' 250 L' + (ox + 150) + ' 250 L' + (ox + 110) + ' 270 L' + (ox + 50) + ' 250 Q' + (ox + 36) + ' 214 ' + (ox + 50) + ' 170 Z', { fill: BONE, stroke: '#8a8070' });
      var reg = {
        frontal: 'M' + (ox + 50) + ' 170 C' + (ox + 44) + ' 90 ' + (ox + 110) + ' 66 ' + (ox + 150) + ' 64 L' + (ox + 130) + ' 170 Z',
        parietal: 'M' + (ox + 150) + ' 64 C' + (ox + 210) + ' 56 ' + (ox + 260) + ' 80 ' + (ox + 280) + ' 112 L' + (ox + 220) + ' 160 L' + (ox + 130) + ' 160 Z',
        occipital: 'M' + (ox + 280) + ' 112 C' + (ox + 306) + ' 150 ' + (ox + 306) + ' 210 ' + (ox + 270) + ' 240 L' + (ox + 230) + ' 196 Z',
        temporal: 'M' + (ox + 140) + ' 168 L' + (ox + 222) + ' 164 L' + (ox + 236) + ' 200 Q' + (ox + 196) + ' 224 ' + (ox + 150) + ' 210 Z'
      };
      Object.keys(reg).forEach(function (k) { h += P(reg[k], { fill: hi === k ? GOLD : BONE, stroke: '#8a8070', w: 1.5 }); });
      h += P('M' + (ox + 150) + ' 64 Q' + (ox + 140) + ' 120 ' + (ox + 136) + ' 168 M' + (ox + 280) + ' 112 Q' + (ox + 250) + ' 150 ' + (ox + 232) + ' 196', { stroke: '#8a8070', w: 1.5, extra: ' stroke-dasharray="4 3"' });
      h += E(ox + 74, 182, male ? 24 : 22, male ? 20 : 22, { fill: '#141631', stroke: hi === 'orbit' ? GOLD : '#8a8070', w: hi === 'orbit' ? 4 : 2 });
      h += P('M' + (ox + 50) + ' 196 L' + (ox + 30) + ' 222 L' + (ox + 50) + ' 226', { fill: c('nasal'), stroke: '#8a8070' });
      h += P('M' + (ox + 96) + ' 214 H' + (ox + 186), { stroke: hi === 'zygomatic' ? GOLD : '#8a8070', w: hi === 'zygomatic' ? 10 : 6 });
      h += P('M' + (ox + 44) + ' 226 L' + (ox + 110) + ' 228 L' + (ox + 104) + ' 262 L' + (ox + 46) + ' 258 Z', { fill: c('maxilla'), stroke: '#8a8070' });
      h += E(ox + 236, 236, male ? 13 : 8, male ? 20 : 12, { fill: c('mastoid'), stroke: '#8a8070' });
      h += C(ox + 214, 214, 9, { fill: '#141631', stroke: '#8a8070' });
      var ram = male ? 'M' + (ox + 186) + ' 226 L' + (ox + 190) + ' 318' : 'M' + (ox + 182) + ' 226 L' + (ox + 204) + ' 312';
      h += P('M' + (ox + 50) + ' 268 Q' + (ox + 50) + ' ' + (male ? 316 : 324) + ' ' + (ox + 80) + ' 322 L' + (ox + 196) + ' 318 ' + ram.replace(/^M[^L]*/, '') + ' L' + (ox + 182) + ' 226 Q' + (ox + 150) + ' 262 ' + (ox + 104) + ' 266 Z', { fill: c('mandible'), stroke: '#8a8070' });
      h += P(ram, { stroke: hi === 'ramus' ? GOLD : '#8a8070', w: hi === 'ramus' ? 9 : 3 });
      h += P('M' + (ox + 262) + ' 228 q14 -6 22 -18', { stroke: hi === 'nuchal' ? GOLD : (male ? '#8a8070' : '#b3a98f'), w: hi === 'nuchal' ? 7 : (male ? 4 : 1.5), extra: male ? ' stroke-dasharray="3 3"' : '' });
      lab = [['frontal', ox + 96, 110], ['parietal', ox + 210, 98], ['occipital', ox + 286, 170], ['temporal', ox + 190, 190], ['orbit', ox + 74, 182], ['nasal', ox + 36, 214], ['zygomatic', ox + 150, 214], ['maxilla', ox + 76, 246], ['mandible', ox + 120, 300], ['mastoid', ox + 238, 244], ['ramus', ox + 192, 280], ['nuchal', ox + 276, 220]];
    }
    var show = hi ? lab.filter(function (l) { return l[0] === hi; }) : lab, ly = 40;
    show.forEach(function (l, i) {
      var y = hi ? l[2] : 40 + i * (H - 70) / Math.max(1, show.length - 1);
      h += L(l[1], l[2], 418, y, hi ? GOLD : MUTE, 1.2) + C(l[1], l[2], 2.5, { fill: hi ? GOLD : MUTE, stroke: 'none' }) + T(424, y + 5, hi && f.lab === false ? '?' : cap(l[0]), { anchor: 'start', size: 14, fill: hi ? GOLD : INK, bold: !!hi });
    });
    return svg(W, H, T(16, 24, 'Skull, ' + (view === 'front' ? 'front view' : 'side view'), { anchor: 'start', bold: true }) + h, f.alt);
  };

  D.sutures = function (f) {
    var W = 580, H = 390, cx = 190, cy = 204, h = '', fz = f.fused || 'none';
    var closed = { lambdoid: fz !== 'none', sagittal: fz === 'lambdoid+sagittal' || fz === 'all', coronal: fz === 'all' };
    h += E(cx, cy, 120, 160, { fill: BONE, stroke: '#8a8070' });
    function zig(pts, k) {
      var d = 'M' + pts[0][0] + ' ' + pts[0][1]; for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], n = 6; for (var j = 1; j <= n; j++) { var t = j / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, dx = -(b[1] - a[1]), dy = b[0] - a[0], ln = Math.sqrt(dx * dx + dy * dy) || 1, o = (j % 2 ? 5 : -5); d += 'L' + r1(x + o * dx / ln) + ' ' + r1(y + o * dy / ln); } }
      var on = f.hi === k; return P(d, { stroke: on ? GOLD : (closed[k] ? '#c8bfa6' : '#5a4f3a'), w: on ? 4 : (closed[k] ? 1.5 : 3), extra: closed[k] ? ' stroke-dasharray="2 4"' : '' });
    }
    h += zig([[cx - 112, cy - 60], [cx - 60, cy - 84], [cx, cy - 90], [cx + 60, cy - 84], [cx + 112, cy - 60]], 'coronal');
    h += zig([[cx, cy - 90], [cx, cy - 10], [cx, cy + 80]], 'sagittal');
    h += zig([[cx - 100, cy + 120], [cx - 50, cy + 100], [cx, cy + 80], [cx + 50, cy + 100], [cx + 100, cy + 120]], 'lambdoid');
    h += T(cx, cy - 128, 'FRONT (face)', { size: 12, fill: '#6b604a', bold: true }) + T(cx, cy + 148, 'BACK', { size: 12, fill: '#6b604a', bold: true });
    var lb = [['coronal', cx + 112, cy - 60, 'Coronal (closes by 50)'], ['sagittal', cx + 4, cy + 20, 'Sagittal (closes around 30)'], ['lambdoid', cx + 100, cy + 120, 'Lambdoid (closes before 30)']];
    lb.forEach(function (l, i) {
      var name = f.lab === false ? (f.hi === l[0] ? '?' : '') : l[3]; if (!name) return;
      var y = [92, 196, 318][i];
      h += L(l[1], l[2], 318, y, MUTE, 1.2) + T(322, y + 5, name, { anchor: 'start', size: 13 });
    });
    h += T(16, 24, 'Skull from above: the sutures', { anchor: 'start', bold: true }) + T(16, H - 10, 'Bold zig-zag = open suture · faint dotted = fused (closed)', { anchor: 'start', size: 12, fill: MUTE });
    return svg(W, H, h, f.alt);
  };

  D.jaw = function (f) {
    var list = f.sex === 'both' ? ['m', 'f'] : [f.sex || 'm'], W = Math.max(400, 230 * list.length + 20), H = 240, h = '';
    list.forEach(function (s, i) {
      var cx = list.length === 1 ? W / 2 : 125 + i * 230, d = s === 'm' ? 'M' + (cx - 70) + ' 60 L' + (cx - 66) + ' 150 Q' + (cx - 60) + ' 196 ' + cx + ' 198 Q' + (cx + 60) + ' 196 ' + (cx + 66) + ' 150 L' + (cx + 70) + ' 60' : 'M' + (cx - 62) + ' 60 L' + (cx - 46) + ' 140 Q' + (cx - 14) + ' 204 ' + cx + ' 206 Q' + (cx + 14) + ' 204 ' + (cx + 46) + ' 140 L' + (cx + 62) + ' 60';
      h += P(d, { stroke: BONE, w: 16 });
      h += T(cx, 232, list.length > 1 ? letter(i) : (s === 'm' ? 'U-shaped jaw' : 'V-shaped jaw'), { size: 14, bold: true });
    });
    return svg(W, H, T(16, 24, 'Lower jaw (mandible) seen from above', { anchor: 'start', bold: true }) + h, f.alt);
  };

  D.orbits = function (f) {
    var ks = ['A', 'B', 'C'], names = { A: 'African (her chart)', B: 'Asian (her chart)', C: 'European (her chart)' }, notes = { A: 'rectangular orbits · wide nasal opening', B: 'round orbits · heart-shaped nasal opening', C: '"aviator" orbits · narrow, high nasal opening' };
    var list = f.show && f.show !== 'all' ? [f.show] : ks, W = Math.max(440, 250 * list.length + 20), H = 300, h = '';
    list.forEach(function (k, i) {
      var cx = list.length === 1 ? W / 2 : 135 + i * 250;
      h += P('M' + (cx - 82) + ' 150 C' + (cx - 90) + ' 40 ' + (cx + 90) + ' 40 ' + (cx + 82) + ' 150 L' + (cx + 72) + ' 210 Q' + cx + ' 236 ' + (cx - 72) + ' 210 Z', { fill: BONE, stroke: '#8a8070' });
      [-1, 1].forEach(function (sd) {
        var x = cx + sd * 36;
        if (k === 'A') h += R(x - 26, 112, 52, 34, { rx: 5, fill: '#141631', stroke: '#8a8070' });
        if (k === 'B') h += C(x, 130, 22, { fill: '#141631', stroke: '#8a8070' });
        if (k === 'C') h += P('M' + (x - 26) + ' 116 H' + (x + 26) + ' Q' + (x + 28) + ' 150 ' + (x + 6) + ' 152 H' + (x - 6) + ' Q' + (x - 28) + ' 150 ' + (x - 26) + ' 116 Z', { fill: '#141631', stroke: '#8a8070' });
      });
      if (k === 'A') h += P('M' + (cx - 20) + ' 200 Q' + (cx - 22) + ' 166 ' + cx + ' 162 Q' + (cx + 22) + ' 166 ' + (cx + 20) + ' 200 Z', { fill: '#141631', stroke: '#8a8070' });
      if (k === 'B') h += P('M' + cx + ' 200 Q' + (cx - 22) + ' 186 ' + (cx - 14) + ' 168 Q' + (cx - 6) + ' 160 ' + cx + ' 170 Q' + (cx + 6) + ' 160 ' + (cx + 14) + ' 168 Q' + (cx + 22) + ' 186 ' + cx + ' 200 Z', { fill: '#141631', stroke: '#8a8070' });
      if (k === 'C') h += P('M' + (cx - 9) + ' 202 Q' + (cx - 11) + ' 160 ' + cx + ' 152 Q' + (cx + 11) + ' 160 ' + (cx + 9) + ' 202 Z', { fill: '#141631', stroke: '#8a8070' }) + L(cx, 204, cx, 214, '#8a8070', 3);
      h += T(cx, 262, f.lab ? names[k] : 'Skull ' + k, { size: 14, bold: true }) + T(cx, 282, notes[k], { size: 11, fill: MUTE });
    });
    return svg(W, H, T(16, 24, 'Eye orbits and nasal openings (front view)', { anchor: 'start', bold: true }) + h, f.alt);
  };

  D.pelvis = function (f) {
    var list = f.sex === 'both' ? ['m', 'f'] : [f.sex || 'f'], W = Math.max(560, 300 * list.length + 20), H = 320, h = '';
    list.forEach(function (s, i) {
      var cx = list.length === 1 ? W / 2 : 160 + i * 300, m = s === 'm', wide = m ? 96 : 122, ang = m ? 70 : 104, top = m ? 50 : 70;
      h += P('M' + (cx - 12) + ' 120 C' + (cx - wide) + ' ' + (top + 10) + ' ' + (cx - wide - 20) + ' ' + (top + 70) + ' ' + (cx - wide + 6) + ' 170 L' + (cx - 30) + ' 236 L' + (cx - 10) + ' 236 Z', { fill: BONE, stroke: '#8a8070' });
      h += P('M' + (cx + 12) + ' 120 C' + (cx + wide) + ' ' + (top + 10) + ' ' + (cx + wide + 20) + ' ' + (top + 70) + ' ' + (cx + wide - 6) + ' 170 L' + (cx + 30) + ' 236 L' + (cx + 10) + ' 236 Z', { fill: BONE, stroke: '#8a8070' });
      h += P('M' + (cx - 14) + ' 116 H' + (cx + 14) + ' L' + cx + ' ' + (m ? 196 : 184) + ' Z', { fill: '#ddd2b6', stroke: '#8a8070' });
      h += P('M' + cx + ' ' + (m ? 196 : 184) + ' q' + (m ? '6 14 -2 24' : '2 8 0 12'), { stroke: BONE, w: 5 });
      h += m ? P('M' + cx + ' 128 C' + (cx - 46) + ' 128 ' + (cx - 52) + ' 168 ' + cx + ' 196 C' + (cx + 52) + ' 168 ' + (cx + 46) + ' 128 ' + cx + ' 128 Z', { stroke: PINK, w: 2.5, extra: ' stroke-dasharray="5 4"' }) : E(cx, 156, 58, 40, { stroke: PINK, w: 2.5, extra: ' stroke-dasharray="5 4"' });
      var a = ang / 2 * Math.PI / 180, py = 236, len = 56;
      h += L(cx, py - 6, cx - len * Math.sin(a), py - 6 + len * Math.cos(a), GOLD, 2.5) + L(cx, py - 6, cx + len * Math.sin(a), py - 6 + len * Math.cos(a), GOLD, 2.5);
      h += P('M' + r1(cx - 26 * Math.sin(a)) + ' ' + r1(py - 6 + 26 * Math.cos(a)) + ' A26 26 0 0 0 ' + r1(cx + 26 * Math.sin(a)) + ' ' + r1(py - 6 + 26 * Math.cos(a)), { stroke: GOLD, w: 2 });
      h += T(cx, 300, f.lab === false ? letter(i) : (m ? 'Male: angle under 90°, heart-shaped opening' : 'Female: angle over 90°, oval opening'), { size: 13, bold: true });
    });
    return svg(W, H, T(16, 24, 'Pelvis, front view (gold = subpubic angle, pink = pelvic opening)', { anchor: 'start', bold: true, size: 14 }) + h, f.alt);
  };

  D.longbones = function (f) {
    var W = 520, H = 400, h = '', hi = f.hi;
    function bone(k, x1, y1, x2, y2, w, lx, ly) {
      var on = hi === k; h += boneSeg(x1, y1, x2, y2, w, on ? GOLD : BONE);
      var name = f.lab === false ? (on ? '?' : '') : cap(k);
      if (name) h += L((x1 + x2) / 2 + w, (y1 + y2) / 2, lx - 4, ly, on ? GOLD : MUTE, 1.2) + T(lx, ly + 5, name, { anchor: 'start', size: 14, fill: on ? GOLD : INK, bold: on });
      if (on && typeof f.cm === 'number') h += L(x1 - 24, y1, x1 - 24, y2, TEAL, 2) + L(x1 - 30, y1, x1 - 18, y1, TEAL, 2) + L(x1 - 30, y2, x1 - 18, y2, TEAL, 2) + T(x1 - 30, (y1 + y2) / 2, f.cm + ' cm', { anchor: 'end', size: 14, fill: TEAL, bold: true });
    }
    h += T(110, 30, 'ARM', { bold: true, fill: MUTE }) + T(370, 30, 'LEG', { bold: true, fill: MUTE });
    bone('humerus', 100, 50, 100, 190, 12, 150, 110);
    bone('radius', 92, 206, 92, 320, 6, 150, 250);
    bone('ulna', 112, 204, 116, 318, 6, 150, 290);
    bone('femur', 360, 46, 360, 220, 14, 410, 120);
    bone('tibia', 356, 236, 356, 370, 10, 410, 290);
    bone('fibula', 380, 240, 378, 366, 5, 410, 330);
    return svg(W, H, h, f.alt);
  };

  /* ===================== UNIT 4 ===================== */
  D.hair = function (f) {
    var W = 600, H = 400, h = '', hi = f.hi;
    function c(k, base) { return hi === k ? GOLD : base; }
    h += R(30, 300, 230, 80, { fill: '#6b4a3a', stroke: 'none' }) + T(46, 370, 'skin', { anchor: 'start', size: 12, fill: '#e6c9b5' });
    h += P('M140 290 Q128 330 140 356 Q152 370 164 356 Q176 330 164 290', { fill: c('follicle', '#c9a07a'), stroke: '#e6c9b5' });
    h += R(144, 70, 16, 236, { rx: 6, fill: c('shaft', '#7a5a2e'), stroke: '#c9a07a', w: 1.5 });
    // cut-away close-up
    var X = 300, Y = 60;
    h += P('M160 100 L' + X + ' ' + Y + ' M160 140 L' + X + ' ' + (Y + 160), { stroke: DIM, w: 1.5, extra: ' stroke-dasharray="4 4"' });
    h += R(X, Y, 90, 160, { rx: 10, fill: c('cuticle', '#b48a52'), stroke: '#e0c08a' });
    for (var i = 0; i < 9; i++) h += P('M' + X + ' ' + (Y + 12 + i * 17) + ' q45 -12 90 0', { stroke: '#e0c08a', w: 1.2 });
    h += R(X + 12, Y, 66, 160, { fill: c('cortex', '#8a5a2a'), stroke: 'none' });
    for (i = 0; i < 26; i++) h += C(X + 18 + (i * 37) % 56, Y + 8 + (i * 23) % 146, 1.8, { fill: '#3a2410', stroke: 'none' });
    h += R(X + 36, Y, 18, 160, { fill: c('medulla', '#e8d9b8'), stroke: 'none' });
    var lb = [['cuticle', X + 6, Y + 40, 'Cuticle (outer scales)'], ['cortex', X + 24, Y + 90, 'Cortex (color, strength)'], ['medulla', X + 45, Y + 140, 'Medulla (core)'], ['shaft', 160, 200, 'Shaft'], ['follicle', 166, 330, 'Follicle (root): has DNA']];
    lb.forEach(function (l, j) {
      var name = f.lab === false ? (hi === l[0] ? '?' : '') : l[3]; if (!name) return;
      var lx = j < 3 ? 400 : 190, ly = j < 3 ? [Y + 30, Y + 90, Y + 150][j] : [230, 340][j - 3];
      h += L(l[1], l[2], lx - 4, ly - 4, hi === l[0] ? GOLD : MUTE, 1.2) + T(lx, ly, name, { anchor: 'start', size: 13, fill: hi === l[0] ? GOLD : INK, bold: hi === l[0] });
    });
    return svg(W, H, T(16, 24, 'A hair and its three layers', { anchor: 'start', bold: true }) + h, f.alt);
  };

  function hairSeg(x, y, w, p) {
    var s = R(x, y, w, 46, { rx: 20, fill: '#9a6a34', stroke: '#e0c08a' }), my = y + 23, i;
    if (p === 'continuous') s += L(x + 14, my, x + w - 14, my, '#24160a', 10);
    if (p === 'interrupted') for (i = 0; i < 7; i++) s += L(x + 18 + i * (w - 36) / 7, my, x + 18 + i * (w - 36) / 7 + (w - 36) / 7 * 0.68, my, '#24160a', 10);
    if (p === 'fragmented') [[0.08, 0.05], [0.24, 0.03], [0.46, 0.08], [0.7, 0.04], [0.84, 0.06]].forEach(function (q) { s += L(x + w * q[0], my + (q[0] * 10 % 3 - 1) * 2, x + w * (q[0] + q[1]), my, '#24160a', 8); });
    return s;
  }
  D.medulla = function (f) {
    var ks = ['absent', 'fragmented', 'interrupted', 'continuous'];
    if (f.p !== 'all') return svg(440, 130, T(16, 24, f.lab === false ? 'Medulla pattern: ?' : 'Medulla: ' + cap(f.p), { anchor: 'start', bold: true }) + hairSeg(30, 50, 380, f.p), f.alt);
    var h = ''; ks.forEach(function (k, i) { h += hairSeg(150, 40 + i * 64, 330, k) + T(140, 70 + i * 64, f.lab === false ? letter(i) : cap(k), { anchor: 'end', size: 15, bold: true }); });
    return svg(500, 310, T(16, 24, 'Four medulla patterns', { anchor: 'start', bold: true }) + h, f.alt);
  };

  D.medidx = function (f) {
    var m = f.m || 30, w = f.w || 90, sc = 150 / Math.max(m, w), hw = w * sc, mw = m * sc, cy = 130, h = '';
    h += R(40, cy - hw / 2, 360, hw, { rx: Math.min(30, hw / 2), fill: '#9a6a34', stroke: '#e0c08a' });
    h += R(40, cy - mw / 2, 360, mw, { fill: '#24160a', stroke: 'none' });
    h += L(424, cy - hw / 2, 424, cy + hw / 2, GOLD, 2) + L(416, cy - hw / 2, 432, cy - hw / 2, GOLD, 2) + L(416, cy + hw / 2, 432, cy + hw / 2, GOLD, 2) + T(440, cy - 4, 'hair: ' + w + ' µm', { anchor: 'start', fill: GOLD, size: 14, bold: true });
    h += L(220, cy - mw / 2, 220, cy + mw / 2, TEAL, 2) + L(220, cy + mw / 2, 220, cy + hw / 2 + 16, TEAL, 1.5, ' stroke-dasharray="3 3"') + T(228, cy + hw / 2 + 22, 'medulla: ' + m + ' µm', { anchor: 'start', fill: TEAL, size: 14, bold: true });
    return svg(580, 270, T(16, 24, 'Measuring a hair under the microscope', { anchor: 'start', bold: true }) + h + T(16, 262, 'Medullary index = medulla width ÷ hair width', { anchor: 'start', size: 13, fill: MUTE }), f.alt);
  };

  function scalePanel(p, x, y, w, hh) {
    var s = R(x, y, w, hh, { rx: 10, fill: '#b48a52', stroke: '#e0c08a' }), i, j;
    if (p === 'imbricate') for (i = 0; i < 9; i++) s += P('M' + x + ' ' + (y + 14 + i * 18) + ' q' + (w * 0.25) + ' -10 ' + (w * 0.5) + ' -2 q' + (w * 0.25) + ' 8 ' + (w * 0.5) + ' -4', { stroke: '#5a3a14', w: 2 });
    if (p === 'coronal') for (i = 0; i < 7; i++) s += P('M' + x + ' ' + (y + 18 + i * 22) + ' q' + (w / 6) + ' -14 ' + (w / 3) + ' 0 q' + (w / 6) + ' -14 ' + (w / 3) + ' 0 q' + (w / 6) + ' -14 ' + (w / 3) + ' 0', { stroke: '#5a3a14', w: 2 });
    if (p === 'spinous') for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) s += P('M' + (x + 6 + j * (w - 12) / 4 + (i % 2) * 10) + ' ' + (y + 26 + i * 24) + ' l' + ((w - 12) / 8) + ' -18 l' + ((w - 12) / 8) + ' 18', { stroke: '#5a3a14', w: 2 });
    return s;
  }
  D.scales = function (f) {
    var nm = { imbricate: 'Imbricate (flat, overlapping): humans', coronal: 'Coronal (stacked crowns): rodents', spinous: 'Spinous (petal-shaped): cats' };
    if (f.p !== 'all') return svg(380, 260, T(16, 24, f.lab === false ? 'Cuticle scale pattern: ?' : nm[f.p], { anchor: 'start', bold: true, size: 14 }) + scalePanel(f.p, 110, 44, 160, 196), f.alt);
    var h = ''; ['imbricate', 'coronal', 'spinous'].forEach(function (k, i) { h += scalePanel(k, 30 + i * 200, 40, 150, 180) + T(105 + i * 200, 244, f.lab === false ? letter(i) : cap(k), { size: 14, bold: true }); });
    return svg(630, 260, T(16, 24, 'Cuticle scale patterns', { anchor: 'start', bold: true }) + h, f.alt);
  };

  function weavePanel(p, x, y, n, cell) {
    var s = '', i, j;
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
      var up; // true = the vertical (warp) thread is on top in this cell
      if (p === 'plain') up = (i + j) % 2 === 0;
      if (p === 'basket') up = (Math.floor(i / 2) + Math.floor(j / 2)) % 2 === 0;
      if (p === 'twill') up = ((i + j) % 3) !== 0;
      if (p === 'satin') up = ((i * 2 + j) % 5) === 0;
      var cx = x + i * cell, cy = y + j * cell;
      if (up) s += R(cx + cell * 0.12, cy - 1, cell * 0.76, cell + 2, { fill: '#4ab0f5', stroke: '#1b5f8f', w: 1.2 });
      else s += R(cx - 1, cy + cell * 0.12, cell + 2, cell * 0.76, { fill: '#f5c537', stroke: '#8f6f12', w: 1.2 });
    }
    return R(x - 4, y - 4, n * cell + 8, n * cell + 8, { rx: 6, fill: '#1b1e3d', stroke: '#2c3060' }) + s;
  }
  D.weave = function (f) {
    var nm = { plain: 'Plain weave (over one, under one)', twill: 'Twill weave (diagonal steps)', satin: 'Satin weave (long floats, shiny)', basket: 'Basket weave (two over, two under)' };
    if (f.p !== 'all') return svg(320, 320, T(16, 24, f.lab === false ? 'Weave pattern: ?' : nm[f.p], { anchor: 'start', bold: true, size: 14 }) + weavePanel(f.p, 50, 50, 10, 22), f.alt);
    var h = ''; ['plain', 'twill', 'satin', 'basket'].forEach(function (k, i) { h += weavePanel(k, 24 + i * 156, 44, 8, 16) + T(88 + i * 156, 196, f.lab === false ? letter(i) : cap(k), { size: 14, bold: true }); });
    return svg(640, 210, T(16, 24, 'Four weave patterns', { anchor: 'start', bold: true }) + h, f.alt);
  };

  function fiberPanel(p, cx, cy, r) {
    var id = 'fx' + (++uid), s = '<clipPath id="' + id + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath>' + C(cx, cy, r, { fill: '#e9f0f2', stroke: '#9aa0c3', w: 4 }) + '<g clip-path="url(#' + id + ')">', i;
    if (p === 'cotton') for (i = 0; i < 3; i++) { var y = cy - 40 + i * 40, d = 'M' + (cx - r) + ' ' + y; for (var k = 0; k < 8; k++) d += ' q' + (r / 8) + ' ' + (k % 2 ? 10 : -10) + ' ' + (r / 4) + ' 0'; s += P(d, { stroke: '#8a7a5a', w: 12, extra: ' opacity=".75"' }) + P(d, { stroke: '#c8b998', w: 4 }); }
    if (p === 'wool') { s += R(cx - r, cy - 16, 2 * r, 32, { fill: '#c9a06a', stroke: '#7a5a2e' }); for (i = 0; i < 12; i++) s += P('M' + (cx - r + i * 18) + ' ' + (cy - 16) + ' q8 16 0 32', { stroke: '#7a5a2e', w: 1.5 }); }
    if (p === 'silk') for (i = 0; i < 4; i++) s += P('M' + (cx - r) + ' ' + (cy - 30 + i * 20) + ' Q' + cx + ' ' + (cy - 40 + i * 24) + ' ' + (cx + r) + ' ' + (cy - 28 + i * 20), { stroke: '#b9a7d9', w: 4 });
    if (p === 'synthetic') for (i = 0; i < 3; i++) { s += L(cx - r, cy - 36 + i * 36, cx + r, cy - 30 + i * 36, '#6f8fbf', 14); for (k = 0; k < 6; k++) s += C(cx - r + 20 + k * 30, cy - 34 + i * 36 + k, 1.6, { fill: '#2b3a5a', stroke: 'none' }); }
    return s + '</g>';
  }
  D.fiberx = function (f) {
    var nm = { cotton: 'Cotton: flat, twisted ribbon', wool: 'Wool: scales like hair', silk: 'Silk: thin, smooth, shiny', synthetic: 'Synthetic: smooth, even rod' };
    if (f.p !== 'all') return svg(320, 300, T(16, 24, f.lab === false ? 'Fiber under the microscope: ?' : nm[f.p], { anchor: 'start', bold: true, size: 14 }) + fiberPanel(f.p, 160, 166, 116), f.alt);
    var h = ''; ['cotton', 'wool', 'silk', 'synthetic'].forEach(function (k, i) { h += fiberPanel(k, 86 + i * 156, 120, 66) + T(86 + i * 156, 212, f.lab === false ? letter(i) : cap(k), { size: 14, bold: true }); });
    return svg(640, 230, T(16, 24, 'Fibers under the microscope', { anchor: 'start', bold: true }) + h, f.alt);
  };

  /* ---- fingerprints: ridges drawn as nested curves, clipped to a fingertip ---- */
  function tipClip(id, cx, cy, rx, ry) { return '<clipPath id="' + id + '"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"/></clipPath>'; }
  function arches(cx, top, bottom, x0, x1, peak, tent) {
    var s = '', n = Math.round((bottom - top) / 11);
    for (var i = 0; i < n; i++) { var y = top + i * 11, hgt = peak * (0.25 + 0.75 * i / n); s += tent ? 'M' + x0 + ' ' + (y + hgt) + ' Q' + (cx - 30) + ' ' + (y + hgt * 0.9) + ' ' + cx + ' ' + y + ' Q' + (cx + 30) + ' ' + (y + hgt * 0.9) + ' ' + x1 + ' ' + (y + hgt) + ' ' : 'M' + x0 + ' ' + (y + hgt) + ' C' + (cx - 50) + ' ' + (y + hgt) + ' ' + (cx - 40) + ' ' + y + ' ' + cx + ' ' + y + ' S' + (cx + 50) + ' ' + (y + hgt) + ' ' + x1 + ' ' + (y + hgt) + ' '; }
    return s;
  }
  function loopRidges(cx, cy, n, dir, reach) { // hairpins around (cx, cy) that open toward dir (+1 right, -1 left)
    var s = '';
    for (var k = 1; k <= n; k++) { var r = k * 10, endX = cx + dir * reach; s += 'M' + endX + ' ' + (cy - r) + ' L' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 ' + (dir > 0 ? 0 : 1) + ' ' + cx + ' ' + (cy + r) + ' L' + endX + ' ' + (cy + r) + ' '; }
    return s;
  }
  function whorlRidges(cx, cy, n, rx, ry) { var s = ''; for (var k = 1; k <= n; k++) s += 'M' + (cx - k * rx) + ' ' + cy + ' A' + (k * rx) + ' ' + (k * ry) + ' 0 1 0 ' + (cx + k * rx) + ' ' + cy + ' A' + (k * rx) + ' ' + (k * ry) + ' 0 1 0 ' + (cx - k * rx) + ' ' + cy + ' '; return s; }
  function drawPrint(p, cx, cy, sc, opts) {
    opts = opts || {}; var id = 'fp' + (++uid), rx = 110 * sc, ry = 140 * sc, s = tipClip(id, cx, cy, rx, ry), d = '', core = null, deltas = [];
    var x0 = cx - rx, x1 = cx + rx;
    if (p === 'plain-arch' || p === 'tented-arch') { d = arches(cx, cy - ry + 10, cy + ry, x0, x1, (p === 'tented-arch' ? 70 : 46) * sc, p === 'tented-arch'); if (p === 'tented-arch') d += 'M' + cx + ' ' + (cy + ry) + ' L' + cx + ' ' + (cy - 10) + ' '; }
    if (p === 'ulnar' || p === 'radial') {
      var dir = p === 'ulnar' ? 1 : -1, n = opts.n || 6, lcx = cx - dir * 22 * sc, lcy = cy - 6 * sc;
      d += arches(cx, cy - ry, lcy - n * 10 - 6, x0, x1, 30 * sc, false);
      d += loopRidges(lcx, lcy, n, dir, rx + 30);
      for (var i = 0; i < 9; i++) { var yy = lcy + n * 10 + 12 + i * 11; d += 'M' + x0 + ' ' + (yy - 6) + ' Q' + cx + ' ' + (yy + 6) + ' ' + x1 + ' ' + (yy - 4) + ' '; }
      core = [lcx + dir * 2, lcy]; deltas.push([lcx - dir * (n * 10 + 14), lcy + n * 10 + 8]);
    }
    if (p === 'plain-whorl' || p === 'central-pocket' || p === 'accidental') {
      d += arches(cx, cy - ry, cy - 78 * sc, x0, x1, 28 * sc, false);
      d += whorlRidges(cx, cy, p === 'central-pocket' ? 3 : 6, 11, 10);
      if (p === 'central-pocket') d += loopRidges(cx - 4, cy, 6, 1, rx + 30).replace(/M[^M]*/, '') ;
      if (p === 'accidental') d += loopRidges(cx + 30, cy + 34, 4, -1, rx + 30);
      for (i = 0; i < 7; i++) { yy = cy + 74 * sc + i * 11; d += 'M' + x0 + ' ' + (yy - 6) + ' Q' + cx + ' ' + (yy + 6) + ' ' + x1 + ' ' + (yy - 4) + ' '; }
      core = [cx, cy]; deltas.push([cx - 76 * sc, cy + 62 * sc]); deltas.push([cx + 76 * sc, cy + 62 * sc]);
    }
    if (p === 'double-loop') {
      d += arches(cx, cy - ry, cy - 80 * sc, x0, x1, 26 * sc, false);
      d += loopRidges(cx - 16, cy - 18, 4, 1, 40) + loopRidges(cx + 16, cy + 18, 4, -1, 40);
      for (i = 0; i < 6; i++) { yy = cy + 80 * sc + i * 11; d += 'M' + x0 + ' ' + (yy - 6) + ' Q' + cx + ' ' + (yy + 6) + ' ' + x1 + ' ' + (yy - 4) + ' '; }
      for (i = 0; i < 3; i++) d += 'M' + (cx - 60 - i * 11) + ' ' + (cy - 70) + ' Q' + (cx - 100 - i * 6) + ' ' + cy + ' ' + (cx - 60 - i * 11) + ' ' + (cy + 70) + ' M' + (cx + 60 + i * 11) + ' ' + (cy - 70) + ' Q' + (cx + 100 + i * 6) + ' ' + cy + ' ' + (cx + 60 + i * 11) + ' ' + (cy + 70) + ' ';
      core = [cx, cy]; deltas.push([cx - 80 * sc, cy + 64 * sc]); deltas.push([cx + 80 * sc, cy + 64 * sc]);
    }
    s += E(cx, cy, rx, ry, { fill: PAPER, stroke: 'none' }) + '<g clip-path="url(#' + id + ')">' + P(d, { stroke: RIDGE, w: 3.4 }) + '</g>' + E(cx, cy, rx, ry, { stroke: '#cfc4ad', w: 2 });
    if (opts.core && core) s += C(core[0], core[1], 9, { stroke: PINK, w: 3 });
    if (opts.delta) deltas.forEach(function (q) { s += P('M' + q[0] + ' ' + (q[1] - 11) + 'l11 18h-22z', { stroke: BLUE, w: 3 }); });
    return { svg: s, core: core, deltas: deltas };
  }
  var PNAME = { ulnar: 'Ulnar loop', radial: 'Radial loop', 'plain-arch': 'Plain arch', 'tented-arch': 'Tented arch', 'plain-whorl': 'Plain whorl', 'central-pocket': 'Central pocket loop whorl', 'double-loop': 'Double loop whorl', accidental: 'Accidental whorl' };
  D.print = function (f) {
    var pr = drawPrint(f.p, 170, 176, 1, { core: f.core, delta: f.delta });
    var leg = (f.core ? C(330, 70, 7, { stroke: PINK, w: 3 }) + T(344, 75, 'core', { anchor: 'start', size: 13 }) : '') + (f.delta ? P('M330 92l9 15h-18z', { stroke: BLUE, w: 3 }) + T(344, 105, 'delta', { anchor: 'start', size: 13 }) : '');
    var side = f.p === 'ulnar' || f.p === 'radial' ? T(170, 344, 'Left hand print · thumb side ← → pinky side', { size: 12, fill: MUTE }) : '';
    return svg(420, 356, T(16, 24, f.lab === false ? 'Fingerprint pattern: ?' : PNAME[f.p], { anchor: 'start', bold: true }) + pr.svg + leg + side, f.alt);
  };

  D.minutiae = function (f) {
    var hi = f.hi;
    if (hi === 'core' || hi === 'delta') {
      var pr = drawPrint('ulnar', 170, 176, 1, { core: hi === 'core', delta: hi === 'delta' });
      return svg(420, 340, T(16, 24, f.lab === false ? 'What is circled?' : (hi === 'core' ? 'Core: the center of the pattern' : 'Delta: where ridges meet in a triangle'), { anchor: 'start', bold: true, size: 14 }) + pr.svg, f.alt);
    }
    var W = 520, H = 280, x0 = 20, x1 = 500, top = 50, gap = 16, n = 13, s = '', id = 'mn' + (++uid);
    function Y(i, x) { return top + i * gap + 3 * Math.sin(x / 45 + i * 0.3); }
    function ridge(i, xa, xb) { var d = 'M' + xa + ' ' + r1(Y(i, xa)); for (var x = xa + 10; x <= xb; x += 10) d += 'L' + x + ' ' + r1(Y(i, Math.min(x, xb))); return d + ' '; }
    var d = '', i;
    for (i = 0; i < n; i++) {
      if (i === 2) { d += ridge(i, x0, 130); continue; }                                    // ridge ending at x = 130
      if (i === 3) { d += ridge(i, x0, x1); continue; }
      if (i === 4) { d += ridge(i, x0, x1); d += 'M200 ' + r1(Y(4, 200)) + ' Q215 ' + r1(Y(4.5, 215)) + ' 232 ' + r1(Y(5, 232)) + ' '; continue; } // bifurcation into ridge 5
      if (i === 5) { d += ridge(i, x0, 150) + ridge(i, 232, x1); continue; }
      if (i === 7) { d += ridge(i, x0, 92) + ridge(i, 128, 270) + ridge(i, 340, x1); continue; } // dot gap 92–128, island gap 270–340
      if (i === 9) { d += ridge(i, x0, 300) + ridge(i, 360, x1); d += 'M300 ' + r1(Y(9, 300)) + ' Q330 ' + r1(Y(9, 330) - 9) + ' 360 ' + r1(Y(9, 360)) + ' M300 ' + r1(Y(9, 300)) + ' Q330 ' + r1(Y(9, 330) + 9) + ' 360 ' + r1(Y(9, 360)) + ' '; continue; } // enclosure
      d += ridge(i, x0, x1);
    }
    d += 'M110 ' + r1(Y(7, 110)) + ' L111 ' + r1(Y(7, 111)) + ' ';                                      // dot
    d += ridge(7, 290, 320);                                                                               // island (short ridge)
    d += 'M420 ' + r1(Y(10, 420)) + ' L432 ' + r1(Y(11, 432)) + ' ';                                     // crossover between ridges 10 and 11
    d += 'M180 ' + r1(Y(11, 180)) + ' L200 ' + r1(Y(11, 200) - 8) + ' ';                                  // spur off ridge 11
    var feats = { ending: [130, Y(2, 130)], bifurcation: [208, Y(4.4, 208)], dot: [110, Y(7, 110)], island: [305, Y(7, 305)], enclosure: [330, Y(9, 330)], crossover: [426, (Y(10, 426) + Y(11, 426)) / 2], spur: [192, Y(11, 192) - 4] };
    var nm = { ending: 'Ridge ending', bifurcation: 'Bifurcation (fork)', dot: 'Dot', island: 'Island (short ridge)', enclosure: 'Enclosure (lake)', crossover: 'Crossover (bridge)', spur: 'Spur' };
    s += '<clipPath id="' + id + '"><rect x="' + x0 + '" y="' + (top - 10) + '" width="' + (x1 - x0) + '" height="' + (n * gap + 4) + '" rx="12"/></clipPath>';
    s += R(x0, top - 10, x1 - x0, n * gap + 4, { rx: 12, fill: PAPER, stroke: '#cfc4ad' }) + '<g clip-path="url(#' + id + ')">' + P(d, { stroke: RIDGE, w: 3.4 }) + '<circle cx="110" cy="' + r1(Y(7, 110)) + '" r="3.2" fill="' + RIDGE + '"/></g>';
    var keys = hi ? [hi] : Object.keys(feats);
    keys.forEach(function (k, j) {
      var q = feats[k]; s += C(q[0], q[1], 15, { stroke: hi ? PINK : GOLD, w: 3 });
      if (hi) s += T(W / 2, H - 14, f.lab === false ? 'What is circled?' : nm[k], { bold: true, fill: PINK });
      else s += T(q[0], q[1] - 20, String(j + 1), { bold: true, size: 13, fill: '#7a5b00' });
    });
    if (!hi) s += T(W / 2, H - 14, keys.map(function (k, j) { return (j + 1) + ' ' + nm[k].replace(/ \(.*\)/, ''); }).join(' · '), { size: 11, fill: MUTE });
    return svg(W, H, T(16, 24, 'Minutiae: ridge details (close-up)', { anchor: 'start', bold: true }) + s, f.alt);
  };

  D.ridgecount = function (f) {
    var n = Math.max(2, Math.min(15, f.n || 8)), sc = 1, cx = 230, cy = 190;
    var id = 'rc' + (++uid), rx = 170, ry = 160, d = '', lcx = cx + 40, lcy = cy;
    d += loopRidges(lcx, lcy, n, 1, 300);
    var dx = lcx - (n * 10 + 12), dy = lcy;
    d += arches(cx, cy - ry, lcy - n * 10 - 6, cx - rx, cx + rx, 26, false);
    for (var i = 0; i < 10; i++) { var yy = lcy + n * 10 + 10 + i * 11; d += 'M' + (cx - rx) + ' ' + (yy - 8) + ' Q' + cx + ' ' + (yy + 4) + ' ' + (cx + rx) + ' ' + (yy - 4) + ' '; }
    var s = tipClip(id, cx, cy, rx, ry) + E(cx, cy, rx, ry, { fill: PAPER, stroke: 'none' }) + '<g clip-path="url(#' + id + ')">' + P(d, { stroke: RIDGE, w: 3 }) + '</g>' + E(cx, cy, rx, ry, { stroke: '#cfc4ad', w: 2 });
    s += L(dx, dy, lcx, lcy, PINK, 2.5) + C(lcx, lcy, 6, { stroke: PINK, w: 3 }) + P('M' + dx + ' ' + (dy - 10) + 'l10 17h-20z', { stroke: BLUE, w: 3 });
    s += T(dx - 16, dy + 4, 'delta', { anchor: 'end', size: 13, fill: BLUE, bold: true }) + T(lcx + 12, lcy - 10, 'core', { anchor: 'start', size: 13, fill: PINK, bold: true });
    return svg(460, 380, T(16, 24, 'Ridge count: count the ridges the pink line crosses', { anchor: 'start', bold: true, size: 14 }) + s, f.alt);
  };

  D.printtypes = function (f) {
    var ks = ['latent', 'patent', 'plastic'], nm = { latent: 'Latent: invisible until developed', patent: 'Patent: visible (blood, paint, ink)', plastic: 'Plastic: pressed into soft material' }, h = '';
    ks.forEach(function (k, i) {
      var x = 14 + i * 210, on = f.hi === k;
      h += on ? hiBox(x, 36, 198, 220) : R(x, 36, 198, 220, { rx: 12, stroke: '#2c3060', fill: '#1b1e3d' });
      var cx = x + 99;
      if (k === 'latent') { h += P('M' + (cx - 34) + ' 70 H' + (cx + 34) + ' L' + (cx + 26) + ' 200 H' + (cx - 26) + ' Z', { fill: 'rgba(188,215,255,.15)', stroke: '#bcd7ff' }); h += E(cx, 130, 14, 18, { stroke: 'rgba(233,234,246,.75)', w: 1, extra: ' stroke-dasharray="2 2"' }) + E(cx, 130, 9, 12, { stroke: 'rgba(233,234,246,.75)', w: 1, extra: ' stroke-dasharray="2 2"' }); h += L(cx + 40, 96, cx + 66, 70, '#c8a060', 5) + E(cx + 36, 100, 9, 6, { fill: '#555', stroke: 'none' }); }
      if (k === 'patent') { h += R(cx - 60, 60, 120, 160, { fill: '#cbbfa8', stroke: 'none' }); h += E(cx, 120, 16, 22, { fill: 'none', stroke: '#8e1c22', w: 3 }) + E(cx, 120, 10, 14, { fill: 'none', stroke: '#8e1c22', w: 3 }) + E(cx, 120, 4, 6, { fill: '#8e1c22', stroke: 'none' }); }
      if (k === 'plastic') { h += R(cx - 28, 90, 56, 120, { rx: 6, fill: '#efe2c4', stroke: '#c9b48a' }) + P('M' + cx + ' 90 q-6 -16 0 -28 q6 12 0 28', { fill: GOLD, stroke: 'none' }); h += E(cx, 140, 14, 18, { fill: '#d9c9a4', stroke: '#a8916a', w: 1.5 }) + E(cx, 140, 8, 11, { stroke: '#a8916a', w: 1.2 }) + E(cx, 140, 3, 5, { stroke: '#a8916a', w: 1.2 }); }
      h += T(cx, 244, f.lab === false ? letter(i) : cap(k), { size: 15, bold: true });
    });
    var foot = f.lab === false ? '' : T(320, 280, 'Latent = hidden · Patent = plain to see · Plastic = 3D impression', { size: 13, fill: MUTE });
    return svg(650, 292, T(16, 24, 'Three kinds of fingerprints', { anchor: 'start', bold: true }) + h + foot, f.alt);
  };

  // Real photos (2026-12-11, Colleen: "detail matters so cartoon versions won't be appropriate").
  // FS.photos[id] = { src, alt, cap, by, lic, page } from photos-u1.js … (Wikimedia Commons, free licenses).
  // Figure spec: { d: 'photo', p: 'id', alt?, cap?: false hides the caption (quiz questions), box?: [x%, y%, w%, h%] gold box }
  FS.photos = FS.photos || {};
  // captions may use <i> and <b> (species names); everything else is escaped
  FS.capHtml = function (s) { return esc(s || '').replace(/&lt;(\/?)(i|b|em|strong)&gt;/g, '<$1$2>'); };
  D.photo = function (f) {
    var ph = FS.photos[f.p]; if (!ph) return '';
    var box = f.box ? '<span class="pbox" style="left:' + f.box[0] + '%;top:' + f.box[1] + '%;width:' + f.box[2] + '%;height:' + f.box[3] + '%"></span>' : '';
    return '<span class="fphoto"><span class="pimg"><img src="' + esc(ph.src) + '" alt="' + esc(f.alt || ph.alt) + '" loading="lazy">' + box + '</span>' +
      '<span class="pcap">' + (f.cap === false ? '' : FS.capHtml(ph.cap) + ' ') + '<span class="pcr">' + FS.credit(ph) + '</span></span></span>';
  };
  // 2026-12-12 (Colleen): remakes say "Picture made for asl.cool" (no AI label) with a link to the real photo; old scenes say "colorized".
  FS.credit = function (ph) {
    var real = ph.page ? ' · <a href="' + esc(ph.page) + '" target="_blank" rel="noopener">' + (ph.made === 'colorized' ? 'See the original' : 'See the real photo') + '</a>' : '';
    if (ph.made === 'colorized') return 'Colorized for asl.cool from a photo by ' + esc(ph.by) + ', ' + esc(ph.lic) + real;
    if (ph.made === 'based') return 'Picture made for asl.cool, based on a photo by ' + esc(ph.by) + real;
    if (ph.made) return 'Picture made for asl.cool' + real;
    return 'Photo: ' + esc(ph.by) + ', ' + esc(ph.lic);
  };
  FS.diaIds = Object.keys(D);
  FS.dia = function (f) {
    if (!f || !D[f.d]) return '';
    try { return D[f.d](f); } catch (e) { if (window.console) console.error('dia ' + f.d, e); return ''; }
  };
})();
