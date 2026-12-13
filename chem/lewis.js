/* asl.cool/chem: Lewis Structures & Shapes (Chem Prep Unit 3: Lewis dot structures, VSEPR shapes, polarity).
   The usual method one step at a time; the Lewis structure is drawn once the bonds are known, and a ball-and-stick
   shape at the end. Only molecules with one central atom that follows the octet rule. */
(function () {
  'use strict';
  var C = window.Chem;
  var VAL = { H: 1, C: 4, Si: 4, N: 5, P: 5, O: 6, S: 6, F: 7, Cl: 7 };
  /* formula, name, center, outer atoms [symbol, bond order], lone pairs on the center */
  var MOLS = [
    ['CH4', 'methane', 'C', [['H', 1], ['H', 1], ['H', 1], ['H', 1]], 0], ['NH3', 'ammonia', 'N', [['H', 1], ['H', 1], ['H', 1]], 1],
    ['H2O', 'water', 'O', [['H', 1], ['H', 1]], 2], ['CO2', 'carbon dioxide', 'C', [['O', 2], ['O', 2]], 0],
    ['CCl4', 'carbon tetrachloride', 'C', [['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], 0], ['PCl3', 'phosphorus trichloride', 'P', [['Cl', 1], ['Cl', 1], ['Cl', 1]], 1],
    ['H2S', 'hydrogen sulfide', 'S', [['H', 1], ['H', 1]], 2], ['HCN', 'hydrogen cyanide', 'C', [['H', 1], ['N', 3]], 0],
    ['CH2O', 'formaldehyde', 'C', [['O', 2], ['H', 1], ['H', 1]], 0], ['SiH4', 'silane', 'Si', [['H', 1], ['H', 1], ['H', 1], ['H', 1]], 0],
    ['PH3', 'phosphine', 'P', [['H', 1], ['H', 1], ['H', 1]], 1], ['OF2', 'oxygen difluoride', 'O', [['F', 1], ['F', 1]], 2],
    ['CS2', 'carbon disulfide', 'C', [['S', 2], ['S', 2]], 0], ['NCl3', 'nitrogen trichloride', 'N', [['Cl', 1], ['Cl', 1], ['Cl', 1]], 1],
    ['SCl2', 'sulfur dichloride', 'S', [['Cl', 1], ['Cl', 1]], 2], ['CHCl3', 'chloroform', 'C', [['H', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], 0]
  ];
  var SHAPES = ['Linear', 'Bent', 'Trigonal planar', 'Trigonal pyramidal', 'Tetrahedral'];
  var ANGLE = { Linear: '180°', Bent: 'about 105°', 'Trigonal planar': '120°', 'Trigonal pyramidal': 'about 107°', Tetrahedral: '109.5°' };
  function shapeOf(n, lp) { return n + lp === 2 ? 'Linear' : n + lp === 3 ? (lp ? 'Bent' : 'Trigonal planar') : lp === 0 ? 'Tetrahedral' : lp === 1 ? 'Trigonal pyramidal' : 'Bent'; }
  function info(m) {
    var p = C.parseFormula(m[0]), total = 0, parts = [];
    p.order.forEach(function (e) { total += VAL[e] * p.atoms[e]; parts.push(p.atoms[e] + ' ' + e + ' × ' + VAL[e]); });
    var outer = m[3], n = outer.length, outerLP = 0;
    outer.forEach(function (o) { if (o[0] !== 'H') outerLP += 6; });
    var left = total - 2 * n - outerLP, around = 2 * n + left, maxBo = Math.max.apply(null, outer.map(function (o) { return o[1]; }));
    var same = outer.every(function (o) { return o[0] === outer[0][0]; }), polar = m[4] > 0 || !same;
    return { p: p, total: total, parts: parts, n: n, outerLP: outerLP, left: left, around: around, maxBo: maxBo, shape: shapeOf(n, m[4]), polar: polar, same: same };
  }
  /* the Lewis structure: center in the middle, outer atoms right, left, below, above; dots for lone pairs */
  function lewis(m) {
    var W = 260, H = 200, cx = W / 2, cy = H / 2, L = 66, out = [], dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var n = m[3].length, used = n === 3 ? [0, 1, 2] : n === 2 ? [0, 1] : [0, 1, 2, 3];
    function txt(x, y, s) { return '<text x="' + x + '" y="' + (y + 8) + '" text-anchor="middle" font-size="24" font-weight="800" fill="currentColor" font-family="system-ui,sans-serif">' + s + '</text>'; }
    function pair(x, y, d) { var px = -d[1] * 5, py = d[0] * 5; return '<circle cx="' + (x + px) + '" cy="' + (y + py) + '" r="3.2" fill="#f5c537"/><circle cx="' + (x - px) + '" cy="' + (y - py) + '" r="3.2" fill="#f5c537"/>'; }
    m[3].forEach(function (o, i) {
      var d = dirs[used[i]], x = cx + d[0] * L, y = cy + d[1] * L, k = o[1];
      for (var j = 0; j < k; j++) {
        var off = (j - (k - 1) / 2) * 7, ox = -d[1] * off, oy = d[0] * off;
        out.push('<line x1="' + (cx + d[0] * 16 + ox) + '" y1="' + (cy + d[1] * 16 + oy) + '" x2="' + (x - d[0] * 16 + ox) + '" y2="' + (y - d[1] * 16 + oy) + '" stroke="#a685f2" stroke-width="3" stroke-linecap="round"/>');
      }
      out.push(txt(x, y, o[0]));
      if (o[0] !== 'H') {
        var lp = (8 - 2 * k) / 2, sides = [d, [-d[1], d[0]], [d[1], -d[0]]];
        for (var q = 0; q < lp; q++) { var s = sides[q]; out.push(pair(x + s[0] * 19, y + s[1] * 19, s)); }
      }
    });
    var free = [0, 1, 2, 3].filter(function (i) { return used.indexOf(i) < 0; });
    if (n === 2 && m[4] === 2) free = [2, 3];
    for (var q2 = 0; q2 < m[4]; q2++) { var d2 = dirs[free[q2]]; out.push(pair(cx + d2[0] * 19, cy + d2[1] * 19, d2)); }
    out.push(txt(cx, cy, m[2]));
    return '<svg class="lewis" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Lewis structure of ' + m[0] + '">' + out.join('') + '</svg>';
  }
  /* ball-and-stick picture of the shape */
  function model(m, shape, arrows) {
    var W = 240, H = 200, cx = 120, cy = 100, L = 62, pts, lobes = [];
    var D = function (a, s) { return [cx + Math.cos(a * Math.PI / 180) * L * (s || 1), cy + Math.sin(a * Math.PI / 180) * L * (s || 1)]; };
    if (shape === 'Linear') pts = [D(0), D(180)];
    else if (shape === 'Bent') { pts = [D(38), D(142)]; cy -= 0; lobes = [D(-45, 0.62), D(-135, 0.62)]; }
    else if (shape === 'Trigonal planar') pts = [D(-90), D(30), D(150)];
    else if (shape === 'Trigonal pyramidal') { pts = [D(140, 0.95), D(40, 0.95), [cx, cy + L * 0.75]]; lobes = [D(-90, 0.6)]; }
    else pts = [D(-90), D(150, 0.95), D(30, 0.95), [cx + 8, cy + L * 0.8]];
    var outer = m[3].map(function (o) { return o[0]; }), h = '';
    lobes.forEach(function (p) { h += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="15" ry="22" fill="rgba(245,197,55,.25)" stroke="#f5c537" stroke-dasharray="3 3" transform="rotate(' + (Math.atan2(p[1] - cy, p[0] - cx) * 180 / Math.PI + 90) + ' ' + p[0] + ' ' + p[1] + ')"/>'; });
    pts.forEach(function (p) { h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#c7cbe6" stroke-width="6" stroke-linecap="round"/>'; });
    var arr = '';
    if (arrows) m[3].forEach(function (o, i) {
      var a = C.ptBy[m[2]].en, b = C.ptBy[o[0]].en; if (Math.abs(a - b) < 0.5) return;
      var p0 = [cx, cy], p1 = pts[i], dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len, nx = -uy * 15, ny = ux * 15;
      var from = b > a ? 0.3 : 0.85, to = b > a ? 0.85 : 0.3, x1 = cx + dx * from + nx, y1 = cy + dy * from + ny, x2 = cx + dx * to + nx, y2 = cy + dy * to + ny, sx = (x2 - x1) / len / Math.abs(to - from), sy = (y2 - y1) / len / Math.abs(to - from);
      arr += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + (x2 - sx * 7).toFixed(1) + '" y2="' + (y2 - sy * 7).toFixed(1) + '" stroke="#f2668b" stroke-width="3.5" stroke-linecap="round"/>' +
        '<polygon points="' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' ' + (x2 - sx * 11 - sy * 6).toFixed(1) + ',' + (y2 - sy * 11 + sx * 6).toFixed(1) + ' ' + (x2 - sx * 11 + sy * 6).toFixed(1) + ',' + (y2 - sy * 11 - sx * 6).toFixed(1) + '" fill="#f2668b"/>' +
        '<line x1="' + (x1 - sy * 6 + sx * 4).toFixed(1) + '" y1="' + (y1 + sx * 6 + sy * 4).toFixed(1) + '" x2="' + (x1 + sy * 6 + sx * 4).toFixed(1) + '" y2="' + (y1 - sx * 6 + sy * 4).toFixed(1) + '" stroke="#f2668b" stroke-width="3" stroke-linecap="round"/>';
    });
    if (arrows) {
      var same = m[3].every(function (o) { return o[0] === m[3][0][0]; }), sx0 = 0, sy0 = 0;
      m[3].forEach(function (o, i) { var a = C.ptBy[m[2]].en, b = C.ptBy[o[0]].en; if (Math.abs(a - b) < 0.5) return; var k = b > a ? 1 : -1, dx = pts[i][0] - cx, dy = pts[i][1] - cy, l = Math.sqrt(dx * dx + dy * dy); sx0 += k * dx / l; sy0 += k * dy / l; });
      var mag = Math.sqrt(sx0 * sx0 + sy0 * sy0);
      if (!(same && m[4] === 0) && mag > 0.3) {
        var ux0 = sx0 / mag, uy0 = sy0 / mag, bx = W - 34, by = 46, ax0 = bx - ux0 * 24, ay0 = by - uy0 * 24, ax1 = bx + ux0 * 24, ay1 = by + uy0 * 24;
        arr += '<line x1="' + ax0.toFixed(1) + '" y1="' + ay0.toFixed(1) + '" x2="' + (ax1 - ux0 * 10).toFixed(1) + '" y2="' + (ay1 - uy0 * 10).toFixed(1) + '" stroke="#f2668b" stroke-width="7" stroke-linecap="round"/>' +
          '<polygon points="' + ax1.toFixed(1) + ',' + ay1.toFixed(1) + ' ' + (ax1 - ux0 * 16 - uy0 * 10).toFixed(1) + ',' + (ay1 - uy0 * 16 + ux0 * 10).toFixed(1) + ' ' + (ax1 - ux0 * 16 + uy0 * 10).toFixed(1) + ',' + (ay1 - uy0 * 16 - ux0 * 10).toFixed(1) + '" fill="#f2668b"/>' +
          '<text x="' + bx + '" y="' + (by + 42) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#f2668b" font-family="system-ui,sans-serif">net pull</text>';
      }
    }
    var order = pts.map(function (p, i) { return i; }).sort(function (a, b) { return pts[a][1] - pts[b][1]; });
    var front = shape === 'Tetrahedral' ? 3 : shape === 'Trigonal pyramidal' ? 2 : -1;
    order.forEach(function (i) { if (i !== front) h += C.ball(outer[i], pts[i][0], pts[i][1], outer[i] === 'H' ? 13 : 18, true); });
    h += C.ball(m[2], cx, cy, 22, true);
    if (front >= 0) h += C.ball(outer[front], pts[front][0], pts[front][1], outer[front] === 'H' ? 15 : 20, true);
    h += arr;
    return '<svg class="lewis" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + shape + ' shape">' + h + '</svg>';
  }
  /* VSEPR, acted out: the electron groups (bonded atoms and lone-pair clouds) start bunched on one side, then push
     each other apart to their final spots. Same layout as model(). Groups never pass through each other. */
  function pushPic(m, shape) {
    var W = 260, H = 236, cx = 130, cy = 104, L = 62, D = 6.5, g = [];
    function add(a, s, lone) { g.push({ a: a, s: s || 1, lone: lone }); }
    if (shape === 'Linear') { add(0); add(180); }
    else if (shape === 'Bent') { add(38); add(142); add(-45, 0.62, 1); add(-135, 0.62, 1); }
    else if (shape === 'Trigonal planar') { add(-90); add(30); add(150); }
    else if (shape === 'Trigonal pyramidal') { add(140, 0.95); add(40, 0.95); add(90, 0.75); add(-90, 0.6, 1); }
    else { add(-90); add(150, 0.95); add(30, 0.95); add(84, 0.8); }
    var outer = m[3].map(function (o) { return o[0]; }), bi = 0;
    g.forEach(function (q) { if (!q.lone) q.sym = outer[bi++]; q.rel = ((q.a + 90) % 360 + 360) % 360; q.sg = q.rel <= 180 ? q.rel : q.rel - 360; });
    var ord = g.slice().sort(function (a, b) { return a.sg - b.sg; });
    ord.forEach(function (q, i) { q.a0 = -90 + (i - (g.length - 1) / 2) * 34; q.a1 = -90 + q.sg; });
    function k(t) { return (t / D).toFixed(3); }
    var kt = [0, 1.0, 2.6, 5.6, D].map(k).join(';'), spl = 'calcMode="spline" keySplines="0 0 1 1;.4 0 .2 1;0 0 1 1;.4 0 .6 1"';
    function rot(a0, a1, x, y) { return '<animateTransform attributeName="transform" type="rotate" values="' + [a0, a0, a1, a1, a0].map(function (a) { return a.toFixed(1) + ' ' + x + ' ' + y; }).join(';') + '" keyTimes="' + kt + '" ' + spl + ' dur="' + D + 's" repeatCount="indefinite"/>'; }
    function grp(q) {
      var len = L * q.s, bx = cx + len, inner;
      if (q.lone) inner = '<ellipse cx="' + (cx + L * 0.62) + '" cy="' + cy + '" rx="23" ry="15" fill="rgba(245,197,55,.28)" stroke="#f5c537" stroke-dasharray="3 3"/>' +
        '<circle cx="' + (cx + L * 0.62 + 6) + '" cy="' + (cy - 4) + '" r="3" fill="#f5c537"/><circle cx="' + (cx + L * 0.62 + 6) + '" cy="' + (cy + 4) + '" r="3" fill="#f5c537"/>';
      else inner = '<line x1="' + cx + '" y1="' + cy + '" x2="' + bx + '" y2="' + cy + '" stroke="#c7cbe6" stroke-width="6" stroke-linecap="round"/>' +
        '<g transform="rotate(' + (-q.a0) + ' ' + bx + ' ' + cy + ')">' + rot(-q.a0, -q.a1, bx, cy) + C.ball(q.sym, bx, cy, q.sym === 'H' ? 13 : 18, true) + '</g>';
      return '<g transform="rotate(' + q.a0 + ' ' + cx + ' ' + cy + ')">' + rot(q.a0, q.a1, cx, cy) + inner + '</g>';
    }
    var front = g.filter(function (q) { return !q.lone && (q.a === 84 || q.a === 90); })[0], h = '';
    g.forEach(function (q) { if (q !== front) h += grp(q); });
    h += C.ball(m[2], cx, cy, 22, true);
    if (front) h += grp(front);
    var lp = g.filter(function (q) { return q.lone; }).length;
    h += '<text x="' + cx + '" y="' + (H - 22) + '" text-anchor="middle" font-size="11.5" fill="#cfd3ea" font-family="system-ui,sans-serif">' + (lp ? 'Groups (yellow clouds = lone pairs) push apart' : 'Electron groups push as far apart as they can') + '</text>' +
      '<text x="' + cx + '" y="' + (H - 5) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">→ ' + shape.toLowerCase() + ', ' + ANGLE[shape] + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Electron groups spreading out into a ' + shape + ' shape">' + h + '</svg></div>';
  }
  /* polar or nonpolar, acted out as a tug of war: each bond gets an arrow toward the atom that pulls harder
     (bigger electronegativity; longer = bigger difference), and each lone pair on the center pulls too (yellow).
     Then copies of all the arrows line up tip to tail on the right: if they end where they started, the pulls
     cancel (nonpolar); if not, the red net arrow shows the lopsided pull (polar). 10 s loop. */
  function polPic(m, I) {
    var W = 320, H = 240, Dur = 10, h = '', cx = 92, cy = 120, L = 60, S = 34, LPV = 0.5;
    function k(t) { return (Math.max(0, Math.min(Dur, t)) / Dur).toFixed(4); }
    function win(a1, b1) { return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a1, a1 + 0.25, b1 - 0.25, b1, Dur].map(k).join(';') + '" dur="' + Dur + 's" repeatCount="indefinite"/>'; }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"';
    var AT = { Linear: [0, 180], Bent: [38, 142], 'Trigonal planar': [-90, 30, 150], 'Trigonal pyramidal': [35, 90, 145], Tetrahedral: [-45, 45, 135, 225] };
    var LPA = { Bent: [-60, -120], 'Trigonal pyramidal': [-90] };
    var en = function (s) { return C.ptBy[s].en; }, rad = function (a) { return a * Math.PI / 180; };
    var vecs = [];
    function arrow(x1, y1, x2, y2, col, w) {
      var a = Math.atan2(y2 - y1, x2 - x1), hx = x2 - Math.cos(a) * 7, hy = y2 - Math.sin(a) * 7;
      return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
        '<path d="M' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' L' + (hx - Math.sin(a) * 5).toFixed(1) + ' ' + (hy + Math.cos(a) * 5).toFixed(1) + ' L' + (hx + Math.sin(a) * 5).toFixed(1) + ' ' + (hy - Math.cos(a) * 5).toFixed(1) + ' Z" fill="' + col + '"/>';
    }
    var ang = AT[I.shape];
    /* bonds and outer atoms */
    m[3].forEach(function (o, i) {
      var a = rad(ang[i]), ux = Math.cos(a), uy = Math.sin(a), x = cx + ux * L, y = cy + uy * L;
      for (var j = 0; j < o[1]; j++) { var off = (j - (o[1] - 1) / 2) * 5; h += '<line x1="' + (cx - uy * off).toFixed(1) + '" y1="' + (cy + ux * off).toFixed(1) + '" x2="' + (x - uy * off).toFixed(1) + '" y2="' + (y + ux * off).toFixed(1) + '" stroke="#c7cbe6" stroke-width="3"/>'; }
      h += C.ball(o[0], x, y, o[0] === 'H' ? 11 : 15, true);
      var d = en(o[0]) - en(m[2]), len = Math.abs(d) * S, sgn = d >= 0 ? 1 : -1;
      vecs.push([ux * sgn * len, uy * sgn * len, '#4ab0f5']);
      if (len > 2) {
        var mx = cx + ux * L * 0.5 - uy * 13, my = cy + uy * L * 0.5 + ux * 13, sx = mx - ux * sgn * len / 2, sy = my - uy * sgn * len / 2;
        h += '<g opacity="0">' + win(0.6 + i * 0.4, Dur - 0.3) + arrow(sx, sy, sx + ux * sgn * len, sy + uy * sgn * len, '#4ab0f5', 3) + '</g>';
      }
    });
    (LPA[I.shape] || []).forEach(function (deg, i) {
      var a = rad(deg), ux = Math.cos(a), uy = Math.sin(a), px = cx + ux * 30, py = cy + uy * 30;
      h += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="9" ry="14" transform="rotate(' + (deg + 90) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')" fill="rgba(245,197,55,.28)" stroke="#f5c537" stroke-dasharray="3 2"/>' +
        '<circle cx="' + (px - uy * 4).toFixed(1) + '" cy="' + (py + ux * 4).toFixed(1) + '" r="2.6" fill="#f5c537"/><circle cx="' + (px + uy * 4).toFixed(1) + '" cy="' + (py - ux * 4).toFixed(1) + '" r="2.6" fill="#f5c537"/>';
      vecs.push([ux * LPV * S, uy * LPV * S, '#f5c537']);
      h += '<g opacity="0">' + win(2.2 + i * 0.3, Dur - 0.3) + arrow(px + ux * 14, py + uy * 14, px + ux * (14 + LPV * S), py + uy * (14 + LPV * S), '#f5c537', 3) + '</g>';
    });
    h += C.ball(m[2], cx, cy, 18, true);
    /* tip to tail on the right */
    var ext = vecs.reduce(function (a, v) { return a + Math.hypot(v[0], v[1]); }, 0), sc = Math.max(1, Math.min(2.2, 120 / Math.max(1, ext * 0.75)));
    vecs = vecs.map(function (v) { return [v[0] * sc, v[1] * sc, v[2]]; });
    var pts = [[0, 0]]; vecs.forEach(function (v) { var p = pts[pts.length - 1]; pts.push([p[0] + v[0], p[1] + v[1]]); });
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), bx = 250 - (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, by = 128 - (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
    h += '<line x1="186" y1="44" x2="186" y2="200" stroke="#353a62" stroke-width="1.5"/><text x="252" y="48" font-size="11.5" fill="#a4aaca"' + T + ' opacity="0">' + win(3.3, Dur - 0.3) + 'Add up the pulls</text>';
    vecs.forEach(function (v, i) {
      var p = pts[i], q = pts[i + 1], t0 = 3.6 + i * 0.45;
      var lin = I.shape === 'Linear' && i % 2 ? 7 : 0;
      if (Math.abs(v[0]) + Math.abs(v[1]) > 2) h += '<g opacity="0">' + win(t0, Dur - 0.3) + arrow(bx + p[0], by + p[1] + lin, bx + q[0], by + q[1] + lin, v[2], 2.5) + '</g>';
    });
    var end = pts[pts.length - 1], net = Math.hypot(end[0], end[1]), tN = 3.6 + vecs.length * 0.45 + 0.3;
    h += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="3.5" fill="#eef0fa" opacity="0">' + win(3.5, Dur - 0.3) + '</circle>';
    if (I.polar && net > 3) h += '<g opacity="0">' + win(tN, Dur - 0.3) + arrow(bx, by, bx + end[0], by + end[1], '#f2668b', 4.5) + '</g>';
    else h += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="9" fill="none" stroke="#3ecf8e" stroke-width="2.5" opacity="0">' + win(tN, Dur - 0.3) + '</circle>';
    h += '<text x="' + W / 2 + '" y="18" font-size="12.5" fill="#eef0fa"' + T + '>Tug of war: arrows point to the stronger pull</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 8) + '" font-size="13" fill="' + (I.polar ? '#f2668b' : '#3ecf8e') + '"' + T + ' opacity="0">' + win(tN + 0.3, Dur - 0.3) + (I.polar ? 'The pulls don’t cancel → polar' : 'Back to the start: the pulls cancel → nonpolar') + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="' + (I.polar ? 'Polar' : 'Nonpolar') + ': adding up the pulls">' + h + '</svg></div>';
  }
  var uid = 0;
  function prob(m) {
    var I = info(m), id = 'lw' + (++uid), lpWord = function (k) { return k + ' lone pair' + (k === 1 ? '' : 's'); };
    var elems = I.p.order, outerNames = m[3].map(function (o) { return o[0]; });
    var needWhy = I.around === 8 ? 'The center has ' + I.n + ' bonds × 2 = ' + 2 * I.n + (I.left ? ' + ' + I.left + ' leftover = 8' : ' = 8') + '. Done: <b>all single bonds</b>.'
      : 'The center has only ' + I.around + ' electrons. Move lone pairs from the outer atom' + (I.maxBo === 3 ? '' : 's') + ' in to share: ' + m[3].filter(function (o) { return o[1] > 1; }).map(function (o) { return (o[1] === 2 ? 'a double bond to ' : 'a triple bond to ') + o[0]; }).join(' and ') + '. Now everyone has 8.';
    var bondAns = I.around === 8 ? 'Yes, it already has 8 (all single bonds)' : I.maxBo === 3 ? 'No: make a triple bond' : 'No: make double bonds';
    return {
      intro: '<p class="given-line">Draw the Lewis structure of <b>' + C.fmt(m[0]) + '</b> (' + m[1] + ') and find its shape.</p><div class="art center" id="' + id + '"></div>',
      steps: [
        { type: 'num', label: 'Valence electrons:', q: 'Add up the <b>valence electrons</b> of every atom in ' + C.fmt(m[0]) + '. (Count the electrons on each yellow outer ring, then multiply by how many of that atom.)', art: '<div class="valrow">' + elems.map(function (e) { return '<figure>' + C.valencePic(e, 136) + '<figcaption>' + I.p.atoms[e] + ' × ' + e + ' (' + VAL[e] + ' each)</figcaption></figure>'; }).join('') + '</div>', ans: I.total,
          fb: function (v) { return v === elems.reduce(function (a, e) { return a + VAL[e]; }, 0) ? 'Remember to count EVERY atom. ' + C.fmt(m[0]) + ' has more than one of some atoms.' : 'Use the group number: H 1, C and Si 4, N and P 5, O and S 6, F and Cl 7.'; },
          hint: 'Valence electrons: H 1, C 4, N 5, O 6, F 7 (same group = same number). Multiply by how many of each atom.', why: I.parts.join(' + ').replace(/ × /g, '×') + ' = <b>' + I.total + '</b>' },
        { type: 'choice', label: 'Central atom:', q: 'Which atom goes in the <b>middle</b>?', cols: Math.min(elems.length, 3),
          opts: C.opts(m[2], elems.filter(function (e) { return e !== m[2]; }).map(function (e) { return { h: e, fb: e === 'H' ? 'Hydrogen only makes one bond, so it is never in the middle.' : 'The center is usually the atom there is only one of, and the one that can make the most bonds.' }; })),
          hint: 'H is never in the middle. The central atom is usually the one there is just one of (and it is often C).', why: m[2] + ' goes in the middle with ' + outerNames.join(', ') + ' around it.' },
        { type: 'num', label: 'Left for the center:', q: 'Connect each outer atom to ' + m[2] + ' with a single bond (2 electrons each). Then give each outer atom a full shell (8, but only 2 for H). How many electrons are <b>left over</b>?', ans: I.left,
          fb: function (v) { return 'Start with ' + I.total + '. Subtract 2 for each of the ' + I.n + ' bonds, then 6 more for each outer atom that isn’t H.'; },
          hint: I.total + ' − ' + 2 * I.n + ' (bonds)' + (I.outerLP ? ' − ' + I.outerLP + ' (lone pairs on the outer atoms)' : '') + ' = ?', why: I.total + ' − ' + 2 * I.n + (I.outerLP ? ' − ' + I.outerLP : '') + ' = <b>' + I.left + '</b>' + (I.left ? ', which go on ' + m[2] + ' as ' + lpWord(I.left / 2) + '.' : '. Nothing is left for the center.') },
        { type: 'choice', label: 'Full shell?', q: 'Count the electrons around ' + m[2] + ' (each bond counts 2). Does it have 8?', cols: 1,
          opts: C.opts(bondAns, ['Yes, it already has 8 (all single bonds)', 'No: make double bonds', 'No: make a triple bond'].filter(function (x) { return x !== bondAns; }).map(function (x) { return { h: x, fb: 'Count: ' + I.n + ' bonds × 2' + (I.left ? ' + ' + I.left : '') + ' = ' + I.around + '. Each double bond adds 2 more; a triple adds 4.' }; })),
          hint: 'Count: ' + I.n + ' bonds × 2' + (I.left ? ' + ' + I.left + ' leftover' : '') + '. If it is short of 8, turn outer lone pairs into double (or triple) bonds.',
          why: needWhy, after: function () { var el = document.getElementById(id); if (el) el.innerHTML = lewis(m) + '<div class="tsub" style="align-self:center">Yellow dots = lone pairs<br>Purple lines = bonds (2 electrons each)</div>'; } },
        { type: 'num', label: 'Lone pairs on ' + m[2] + ':', q: 'Look at the Lewis structure. How many <b>lone pairs</b> are on the central atom (' + m[2] + ')?', ans: m[4],
          hint: 'Count only the dot pairs right next to ' + m[2] + ', not the ones on the outer atoms.', why: m[2] + ' has ' + lpWord(m[4]) + '.' },
        { type: 'num', label: 'Electron groups:', q: 'How many <b>electron groups</b> are around ' + m[2] + '? (Each bonded atom counts as 1, even with a double or triple bond. Each lone pair counts as 1.)', ans: I.n + m[4],
          fb: function (v) { return v === I.n + m[4] + (I.maxBo - 1) ? 'A double or triple bond still counts as ONE group.' : 'Count the atoms attached to ' + m[2] + ', then add its lone pairs.'; },
          hint: I.n + ' bonded atoms + ' + lpWord(m[4]) + ' = ?', why: I.n + ' bonded atom' + (I.n > 1 ? 's' : '') + ' + ' + lpWord(m[4]) + ' = <b>' + (I.n + m[4]) + ' groups</b>.' },
        { type: 'choice', label: 'Shape:', q: 'Electron groups push as far apart as they can. What is the <b>shape</b>?', cols: 2,
          opts: C.opts(I.shape, SHAPES.filter(function (s) { return s !== I.shape; }).map(function (s) { return { h: s, fb: s === 'Tetrahedral' && m[4] ? 'Lone pairs push, but you can’t see them. Name the shape by the ATOMS only.' : 'Use the chart: groups and lone pairs.' }; })),
          hint: '2 groups → linear. 3 groups → trigonal planar. 4 groups: 0 lone pairs → tetrahedral, 1 → trigonal pyramidal, 2 → bent.',
          why: (I.n + m[4]) + ' groups with ' + lpWord(m[4]) + ' → <b>' + I.shape.toLowerCase() + '</b> (' + ANGLE[I.shape] + ').' + pushPic(m, I.shape), after: function () { var el = document.getElementById(id); if (el) el.innerHTML += '<div>' + model(m, I.shape) + '</div>'; } },
        { type: 'choice', label: 'Polarity:', q: 'Is the molecule <b>polar</b> or <b>nonpolar</b>?', cols: 2,
          opts: C.opts(I.polar ? 'Polar' : 'Nonpolar', [{ h: I.polar ? 'Nonpolar' : 'Polar', fb: I.polar ? 'Is it perfectly balanced? Look for lone pairs on the center, or different outer atoms.' : 'Every pull is the same and evenly spaced, so the pulls cancel.' }]),
          hint: 'Nonpolar: no lone pairs on the center AND all outer atoms the same (the pulls cancel). Otherwise, polar.',
          why: I.polar ? (m[4] ? 'The lone pair' + (m[4] > 1 ? 's' : '') + ' on ' + m[2] + ' make' + (m[4] > 1 ? '' : 's') + ' it lopsided, so the pulls don’t cancel → <b>polar</b>.' : 'The outer atoms are different (' + outerNames.join(', ') + '), so the pulls don’t cancel → <b>polar</b>.') : 'All outer atoms are the same and evenly spread, so the pulls cancel → <b>nonpolar</b>.' }
      ],
      done: '<div class="final">' + C.fmt(m[0]) + ': ' + I.shape.toLowerCase() + ', ' + (I.polar ? 'polar' : 'nonpolar') + '</div>' + polPic(m, I)
    };
  }
  /* ---------- Accel 3.2: expanded octets (5 and 6 electron groups) ---------- */
  var VALX = { P: 5, S: 6, Se: 6, Cl: 7, Br: 7, I: 7, Xe: 8, F: 7 };
  var EXP = [['PCl5', 'phosphorus pentachloride', 'P', 'Cl', 5, 0], ['SF4', 'sulfur tetrafluoride', 'S', 'F', 4, 1], ['SeCl4', 'selenium tetrachloride', 'Se', 'Cl', 4, 1],
    ['ClF3', 'chlorine trifluoride', 'Cl', 'F', 3, 2], ['BrF3', 'bromine trifluoride', 'Br', 'F', 3, 2], ['XeF2', 'xenon difluoride', 'Xe', 'F', 2, 3], ['SF6', 'sulfur hexafluoride', 'S', 'F', 6, 0],
    ['BrF5', 'bromine pentafluoride', 'Br', 'F', 5, 1], ['IF5', 'iodine pentafluoride', 'I', 'F', 5, 1], ['XeF4', 'xenon tetrafluoride', 'Xe', 'F', 4, 2], ['XeCl4', 'xenon tetrachloride', 'Xe', 'Cl', 4, 2]];
  var XSHAPE = { '5,0': 'Trigonal bipyramidal', '4,1': 'Seesaw', '3,2': 'T-shaped', '2,3': 'Linear', '6,0': 'Octahedral', '5,1': 'Square pyramidal', '4,2': 'Square planar' };
  var XANG = { 'Trigonal bipyramidal': '90° and 120°', Seesaw: 'about 90° and 120°', 'T-shaped': 'about 90°', Linear: '180°', Octahedral: '90°', 'Square pyramidal': 'about 90°', 'Square planar': '90°' };
  var XPOLAR = { 'Trigonal bipyramidal': 0, Seesaw: 1, 'T-shaped': 1, Linear: 0, Octahedral: 0, 'Square pyramidal': 1, 'Square planar': 0 };
  /* positions: 5 groups = 2 axial + 3 equatorial (lone pairs go equatorial); 6 groups = 2 axial + 4 equatorial (1 lone pair: bottom; 2: top and bottom) */
  function xModel(m) {
    var W = 260, H = 230, cx = 130, cy = 115, L = 72, nb = m[4], lp = m[5], groups = nb + lp, pos = [], h = '';
    var eqP = function (deg) { var a = deg * Math.PI / 180; return [cx + Math.cos(a) * L, cy + Math.sin(a) * L * 0.38, Math.sin(a)]; };
    if (groups === 5) { var eq = [eqP(0), eqP(120), eqP(240)], ax = [[cx, cy - L, 0], [cx, cy + L, 0]]; pos = { lone: eq.slice(0, lp), atoms: ax.concat(eq.slice(lp)) }; }
    else { var eq4 = [eqP(45), eqP(135), eqP(225), eqP(315)], ax2 = [[cx, cy - L, 0], [cx, cy + L, 0]]; pos = lp === 0 ? { lone: [], atoms: ax2.concat(eq4) } : lp === 1 ? { lone: [ax2[1]], atoms: [ax2[0]].concat(eq4) } : { lone: ax2, atoms: eq4 }; }
    pos.lone.forEach(function (p) { var ang = Math.atan2(p[1] - cy, p[0] - cx) * 180 / Math.PI + 90, mx = cx + (p[0] - cx) * 0.62, my = cy + (p[1] - cy) * 0.62; h += '<ellipse cx="' + mx + '" cy="' + my + '" rx="15" ry="24" fill="rgba(245,197,55,.25)" stroke="#f5c537" stroke-dasharray="3 3" transform="rotate(' + ang + ' ' + mx + ' ' + my + ')"/>'; });
    var back = pos.atoms.filter(function (p) { return p[2] < -0.1; }), front = pos.atoms.filter(function (p) { return p[2] >= -0.1; });
    back.forEach(function (p) { h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#c7cbe6" stroke-width="5" stroke-dasharray="4 3"/>' + C.ball(m[3], p[0], p[1], 15, true); });
    front.forEach(function (p) { h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#c7cbe6" stroke-width="6" stroke-linecap="round"/>'; });
    h += C.ball(m[2], cx, cy, 22, true);
    front.forEach(function (p) { h += C.ball(m[3], p[0], p[1], p[2] > 0.5 ? 19 : 17, true); });
    return '<svg class="lewis" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + XSHAPE[nb + ',' + lp] + ' shape">' + h + '</svg>';
  }
  function low(x) { return x === 'T-shaped' ? x : x.toLowerCase(); }
  function expProb(m) {
    m = m || C.pick(EXP);
    var tot = VALX[m[2]] + m[4] * VALX[m[3]], outer = m[4] * 6, left = tot - 2 * m[4] - outer, shape = XSHAPE[m[4] + ',' + m[5]], g = m[4] + m[5], polar = XPOLAR[shape];
    var id = 'xp' + (++uid);
    return { intro: '<p class="given-line">Find the shape of <b>' + C.fmt(m[0]) + '</b> (' + m[1] + '). The center can hold <b>more than 8</b> electrons.</p><div class="art center" id="' + id + '"></div>', steps: [
      { type: 'num', label: 'Valence electrons:', q: 'Add up the valence electrons: 1 ' + m[2] + ' + ' + m[4] + ' ' + m[3] + '.', ans: tot, art: '<div class="valrow"><figure>' + C.valencePic(m[2], 120) + '<figcaption>' + m[2] + ' (' + VALX[m[2]] + ')</figcaption></figure><figure>' + C.valencePic(m[3], 120) + '<figcaption>' + m[4] + ' × ' + m[3] + ' (' + VALX[m[3]] + ' each)</figcaption></figure></div>',
        hint: m[2] + ' has ' + VALX[m[2]] + '. Each ' + m[3] + ' has 7. ' + VALX[m[2]] + ' + ' + m[4] + ' × 7 = ?', why: VALX[m[2]] + ' + ' + m[4] + ' × 7 = <b>' + tot + '</b>.' },
      { type: 'num', label: 'Left for the center:', q: 'Single bonds to each ' + m[3] + ' (2 each), then 6 more on each ' + m[3] + ' to fill it. How many are left over?', ans: left,
        hint: tot + ' − ' + 2 * m[4] + ' (bonds) − ' + outer + ' (outer lone pairs) = ?', why: tot + ' − ' + 2 * m[4] + ' − ' + outer + ' = <b>' + left + '</b>' + (left ? ': they go on ' + m[2] + ' as ' + left / 2 + ' lone pair' + (left > 2 ? 's' : '') + '.' : '. Nothing extra.') },
      { type: 'num', label: 'Electron groups:', q: 'Count the <b>electron groups</b> on ' + m[2] + ': bonded atoms + lone pairs.', ans: g,
        hint: m[4] + ' bonded atoms + ' + m[5] + ' lone pair' + (m[5] === 1 ? '' : 's') + '.', why: m[4] + ' + ' + m[5] + ' = <b>' + g + ' groups</b>. That’s ' + 2 * g + ' electrons around ' + m[2] + ': an <b>expanded octet</b> (allowed from row 3 down).' },
      { type: 'choice', label: 'Shape:', q: 'What is the shape? (Name it by the atoms only.)', cols: 2,
        opts: C.opts(shape, Object.keys(XSHAPE).map(function (k) { return XSHAPE[k]; }).filter(function (x) { return x !== shape; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3).map(function (x) { return { h: x, fb: 'Use the chart: ' + g + ' groups with ' + m[5] + ' lone pair' + (m[5] === 1 ? '' : 's') + '.' }; })),
        hint: '5 groups: 0 lone pairs → trigonal bipyramidal, 1 → seesaw, 2 → T-shaped, 3 → linear. 6 groups: 0 → octahedral, 1 → square pyramidal, 2 → square planar.',
        why: g + ' groups, ' + m[5] + ' lone pair' + (m[5] === 1 ? '' : 's') + ' → <b>' + low(shape) + '</b> (' + XANG[shape] + ').' + (g === 5 && m[5] ? ' Lone pairs take the roomy middle (equatorial) spots.' : ''),
        after: function () { var el = document.getElementById(id); if (el) el.innerHTML = xModel(m); } },
      { type: 'choice', label: 'Polarity:', q: 'All the outer atoms are ' + m[3] + '. Is the molecule polar or nonpolar?', cols: 2,
        opts: C.opts(polar ? 'Polar' : 'Nonpolar', [{ h: polar ? 'Nonpolar' : 'Polar', fb: polar ? 'Look at the picture: the lone pair' + (m[5] > 1 ? 's' : '') + ' leave' + (m[5] > 1 ? '' : 's') + ' it lopsided.' : 'The lone pairs (if any) sit opposite each other, so everything balances.' }]),
        hint: 'Look at the 3D picture. Is it the same on every side? Lone pairs opposite each other still balance.',
        why: polar ? 'Lopsided → the pulls don’t cancel → <b>polar</b>.' : (m[5] ? 'The lone pairs sit opposite each other, and the atoms are evenly spread → <b>nonpolar</b>.' : 'Same atoms, evenly spread, no lone pairs → <b>nonpolar</b>.') }
    ], done: '<div class="final">' + C.fmt(m[0]) + ': ' + low(shape) + ', ' + (polar ? 'polar' : 'nonpolar') + '</div>' };
  }
  var LMODE_KEY = 'aslcool-chem-lewis', lmode = 'oct'; try { lmode = localStorage.getItem(LMODE_KEY) || 'oct'; } catch (x) {}
  C.LEWIS = { MOLS: MOLS, model: model, shapeOf: shapeOf };
  var exN = 0, EX = ['H2O', 'CO2', 'NH3', 'CH4'];
  C.ACT_LEWIS = {
    id: 'lewis', title: 'Lewis Structures & Shapes', icon: '🔗', unit: [6], blurb: 'Count electrons, draw the Lewis structure, then find the shape and polarity.',
    top: '<div class="chips" id="lwMode">' + [['oct', 'Octet (up to 4 groups)'], ['exp', '⚡ Expanded octets (5–6 groups)'], ['both', 'Both']].map(function (m) { return '<button class="chipbtn' + (m[0] === lmode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { if (lmode === 'exp') return expProb(EXP[[2, 10, 3][exN++ % 3]]); var f = EX[exN++ % EX.length]; return prob(MOLS.filter(function (m) { return m[0] === f; })[0]); },
    make: function () { var m = lmode === 'both' ? C.pick(['oct', 'oct', 'exp']) : lmode; return C.tw(m === 'exp' ? expProb() : prob(C.pick(MOLS)), m === 'exp' ? 'exp' : 'oct'); },
    accelMake: function () { return C.tw(expProb(), 'exp'); },
    mount: function (stage) {
      var b = stage.querySelector('#lwMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { lmode = x.dataset.v; try { localStorage.setItem(LMODE_KEY, lmode); } catch (y) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_LEWIS.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: Lewis structures and shapes</summary><ol>' +
      '<li>Add up the valence electrons (H 1, C 4, N 5, O 6, F and Cl 7).</li><li>Put the central atom in the middle (never H).</li>' +
      '<li>Single bonds to each outer atom, then fill outer atoms to 8 (H gets 2). Leftovers go on the center.</li>' +
      '<li>Center short of 8? Turn outer lone pairs into double or triple bonds.</li></ol>' +
      '<table class="dtab"><tr><th>Groups</th><th>Lone pairs on center</th><th>Shape</th><th>Angle</th></tr>' +
      '<tr><td>2</td><td>0</td><td>Linear</td><td>180°</td></tr><tr><td>3</td><td>0</td><td>Trigonal planar</td><td>120°</td></tr>' +
      '<tr><td>4</td><td>0</td><td>Tetrahedral</td><td>109.5°</td></tr><tr><td>4</td><td>1</td><td>Trigonal pyramidal</td><td>≈107°</td></tr><tr><td>4</td><td>2</td><td>Bent</td><td>≈105°</td></tr></table>' +
      '<p>Polar or nonpolar: lone pairs on the center, or different outer atoms → <b>polar</b>. Same outer atoms, evenly spread, no lone pairs on the center → <b>nonpolar</b>. (Watch out: H₂S and PH₃ have almost nonpolar bonds, but the lone pairs on the center still make them slightly polar.)</p></details>'
  };
})();
