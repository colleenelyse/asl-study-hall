// asl.cool/aphg: picture questions (2026-12-12). AP-style multiple choice that starts from a map, chart, table,
// or population pyramid. Every map is a made-up country (no real maps), and every number is made up unless it says "about".
// Each diagram is added to HG.g (not to HG.graphUnit, so they stay out of the Models lists); each question goes into
// HG.U[n].q with s: '<diagram id>', so quizzes, finals, Daily 10, print tests, and games all show the picture.
(function () {
  if (!window.HG || !HG.g || !HG.U) return;
  var C = HG.C, D = {}, NM = {}, cache = {};
  function reg(id, name, fn) { D[id] = fn; NM[id] = name; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function svg(w, h, label, inner) {
    return '<svg class="graph" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"><rect width="' + w + '" height="' + h + '" rx="12" fill="' + C.ink + '"/>' + inner + '</svg>';
  }
  function T(x, y, s, o) {
    o = o || {}; var size = o.s || 13, lines = String(s).split('\n'), lh = Math.round(size * 1.25), out = '';
    for (var i = 0; i < lines.length; i++) out += '<text x="' + r1(x) + '" y="' + r1(y + i * lh) + '" fill="' + (o.c || C.txt) + '" font-size="' + size + '" font-weight="' + (o.w || 600) + '" text-anchor="' + (o.a || 'middle') + '"' + (o.halo ? ' stroke="' + C.ink + '" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke"' : '') + '>' + esc(lines[i]) + '</text>';
    return out;
  }
  function st(o) { return ' fill="' + (o.f || 'none') + '"' + (o.fo != null ? ' fill-opacity="' + o.fo + '"' : '') + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 1.5) + '"' : '') + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + ' stroke-linecap="round" stroke-linejoin="round"'; }
  function R(x, y, w, h, o) { o = o || {}; return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(0, w)) + '" height="' + r1(Math.max(0, h)) + '" rx="' + (o.r || 0) + '"' + st(o) + '/>'; }
  function Ci(x, y, r, o) { return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '"' + st(o || {}) + '/>'; }
  function El(x, y, rx, ry, o) { return '<ellipse cx="' + r1(x) + '" cy="' + r1(y) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '"' + st(o || {}) + '/>'; }
  function Pa(d, o) { return '<path d="' + d + '"' + st(o || {}) + '/>'; }
  function pd(p) { var d = ''; for (var i = 0; i < p.length; i++) d += (i ? ' L' : 'M') + r1(p[i][0]) + ' ' + r1(p[i][1]); return d; }
  function Po(p, o) { return Pa(pd(p) + 'Z', o); }
  function Ln(x1, y1, x2, y2, o) { o = o || {}; return Pa('M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2) + ' ' + r1(y2), { s: o.c || C.mut, sw: o.w || 1.5, dash: o.dash }); }
  function Ar(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), L = 10;
    return Ln(x1, y1, x2 - L * 0.7 * Math.cos(a), y2 - L * 0.7 * Math.sin(a), { c: c, w: w || 2.2 }) +
      Po([[x2, y2], [x2 - L * Math.cos(a - 0.42), y2 - L * Math.sin(a - 0.42)], [x2 - L * Math.cos(a + 0.42), y2 - L * Math.sin(a + 0.42)]], { f: c });
  }
  function smooth(pts, closed) {
    var n = pts.length, d = 'M' + r1(pts[0][0]) + ' ' + r1(pts[0][1]), last = closed ? n : n - 1;
    for (var i = 0; i < last; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (!closed) { if (i === 0) p0 = p1; if (i + 2 >= n) p3 = p2; }
      d += ' C' + r1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + r1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + r1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + r1(p2[0]) + ' ' + r1(p2[1]);
    }
    return closed ? d + 'Z' : d;
  }
  function blobPts(cx, cy, rs, sy) { var p = [], n = rs.length; for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; p.push([cx + rs[i] * Math.cos(a), cy + rs[i] * Math.sin(a) * (sy || 1)]); } return p; }
  function blob(cx, cy, rs, o, sy) { return Pa(smooth(blobPts(cx, cy, rs, sy), true), o); }
  function rng(seed) { var a = seed; return function () { a = a * 16807 % 2147483647; return (a - 1) / 2147483646; }; }
  function gauss(r) { return (r() + r() + r() - 1.5) / 1.5; }
  function title(s, sub) { return T(24, 32, s, { a: 'start', s: 16, w: 800, c: C.white }) + (sub ? T(24, 52, sub, { a: 'start', s: 12.5, w: 500, c: C.mut2 }) : ''); }
  function land(o) { return { f: o || '#2b3a5c', s: '#5b6aa0', sw: 2 }; }

  /* bar chart: o.items [[label, value, color?]], o.max, o.step, o.fmt */
  function bars(o) {
    var W = o.W || 640, H = o.H || 380, x0 = 64, x1 = W - 24, yb = H - (o.lab2 ? 64 : 50), yt = o.sub ? 84 : 70, out = title(o.title, o.sub);
    var n = o.items.length, max = o.max, step = o.step, fmt = o.fmt || function (v) { return String(v); };
    function Y(v) { return yb - (yb - yt) * v / max; }
    for (var v = 0; v <= max + 1e-9; v += step) { out += Ln(x0, Y(v), x1, Y(v), { c: C.line, w: v ? 0.8 : 1.6 }) + T(x0 - 8, Y(v) + 4, fmt(v), { a: 'end', s: 12, c: C.mut }); }
    if (o.ylab) out += T(x0 - 2, yt - 14, o.ylab, { a: 'start', s: 12, w: 700, c: C.mut2 });
    var slot = (x1 - x0) / n, bw = Math.min(70, slot * 0.62);
    for (var i = 0; i < n; i++) {
      var it = o.items[i], cx = x0 + slot * (i + 0.5), val = it[1];
      out += R(cx - bw / 2, Y(val), bw, yb - Y(val), { f: it[2] || C.blu, fo: 0.9, r: 3 });
      out += T(cx, Y(val) - 7, o.vfmt ? o.vfmt(val) : fmt(val), { s: 13, w: 800, c: C.white });
      out += T(cx, yb + 18, it[0], { s: 12, w: 700, c: C.txt });
    }
    if (o.note) out += T(24, H - 12, o.note, { a: 'start', s: 12, w: 500, c: C.mut2 });
    return svg(W, H, o.label || o.title, out);
  }
  /* line chart: o.series [{name, c, pts:[[x,y]], dash}], o.xmin/xmax/xticks, o.ymax/ystep, o.bands [[x0,x1,label]] */
  function lineChart(o) {
    var W = o.W || 640, H = o.H || 390, x0 = 64, x1 = W - 28, yb = H - 70, yt = o.sub && o.ylab ? 94 : 78, out = title(o.title, o.sub);
    function X(v) { return x0 + (x1 - x0) * (v - o.xmin) / (o.xmax - o.xmin); }
    function Y(v) { return yb - (yb - yt) * v / o.ymax; }
    var i, k;
    (o.bands || []).forEach(function (b, j) { out += R(X(b[0]), yt - 6, X(b[1]) - X(b[0]), yb - yt + 6, { f: j % 2 ? C.card2 : C.card, fo: 0.9 }) + T((X(b[0]) + X(b[1])) / 2, yt + 10, b[2], { s: 12.5, w: 800, c: C.yel }); });
    for (var v = 0; v <= o.ymax + 1e-9; v += o.ystep) out += Ln(x0, Y(v), x1, Y(v), { c: C.line, w: v ? 0.7 : 1.6 }) + T(x0 - 8, Y(v) + 4, (o.yfmt || String)(v), { a: 'end', s: 12, c: C.mut });
    o.xticks.forEach(function (t) { out += T(X(t), yb + 18, String(t), { s: 12, c: C.mut }); });
    if (o.ylab) out += T(x0 - 2, yt - 16, o.ylab, { a: 'start', s: 12, w: 700, c: C.mut2 });
    for (k = 0; k < o.series.length; k++) {
      var s = o.series[k], d = '';
      for (i = 0; i < s.pts.length; i++) d += (i ? ' L' : 'M') + r1(X(s.pts[i][0])) + ' ' + r1(Y(s.pts[i][1]));
      out += Pa(d, { s: s.c, sw: 3.2, dash: s.dash });
      if (s.dots) for (i = 0; i < s.pts.length; i++) out += Ci(X(s.pts[i][0]), Y(s.pts[i][1]), 4.5, { f: s.c, s: C.ink, sw: 1.5 }) + (s.vals ? T(X(s.pts[i][0]), Y(s.pts[i][1]) - 10, s.vals(s.pts[i][1]), { s: 12, w: 800, c: C.white, halo: 1 }) : '');
      out += R(x0 + 4 + k * (o.leg || 290), H - 34, 22, 5, { f: s.c, r: 2 }) + T(x0 + 32 + k * (o.leg || 290), H - 28, s.name, { a: 'start', s: 12.5, w: 700 });
    }
    return svg(W, H, o.label || o.title, out);
  }
  /* table: o.head [..] (may use \n), o.rows [[..]], o.cols [widths] */
  function table(o) {
    var W = o.W || 640, rh = 34, hh = 46, y0 = 66, H = y0 + hh + rh * o.rows.length + 20, out = title(o.title, o.sub), i, j;
    var xs = [24]; for (j = 0; j < o.cols.length; j++) xs.push(xs[j] + o.cols[j]);
    var tw = xs[xs.length - 1] - 24;
    out += R(24, y0, tw, hh, { f: C.card2, r: 6 });
    for (j = 0; j < o.head.length; j++) { var two = o.head[j].indexOf('\n') >= 0; out += T(xs[j] + o.cols[j] / 2, y0 + (two ? 19 : 28), o.head[j], { s: 12, w: 800, c: C.white }); }
    for (i = 0; i < o.rows.length; i++) {
      var y = y0 + hh + rh * i;
      if (i % 2) out += R(24, y, tw, rh, { f: C.card, r: 4 });
      for (j = 0; j < o.rows[i].length; j++) out += T(xs[j] + o.cols[j] / 2, y + 22, o.rows[i][j], { s: 14, w: j ? 600 : 800, c: j ? C.txt : C.yel });
    }
    return svg(W, H, o.label || o.title, out);
  }
  /* population pyramid from 17 five-year groups (percent of the total) */
  function pyr(id, name, M, F, sub) {
    reg(id, name, function () {
      var W = 640, H = 430, cx = 320, gap = 30, half = 230, y0 = 66, bh = 16, bg = 2, out = title(name, sub), i, mx = 0, sum = 0;
      for (i = 0; i < 17; i++) sum += M[i] + F[i];
      M = M.map(function (v) { return v * 100 / sum; }); F = F.map(function (v) { return v * 100 / sum; });
      for (i = 0; i < 17; i++) mx = Math.max(mx, M[i], F[i]);
      var step = mx > 8 ? 4 : 2, top = Math.ceil(mx / step) * step;
      function XL(v) { return cx - gap - v * half / top; } function XR(v) { return cx + gap + v * half / top; }
      out += T(XL(top / 2), y0 - 8, 'Males', { s: 13, w: 800, c: C.blu }) + T(XR(top / 2), y0 - 8, 'Females', { s: 13, w: 800, c: C.pink });
      var yb = y0 + 17 * (bh + bg);
      for (var v = 0; v <= top; v += step) out += Ln(XL(v), y0, XL(v), yb, { c: C.line, w: 0.8 }) + Ln(XR(v), y0, XR(v), yb, { c: C.line, w: 0.8 }) + T(XL(v), yb + 16, String(v), { s: 12, c: C.mut }) + T(XR(v), yb + 16, String(v), { s: 12, c: C.mut });
      var ages = ['0–4', '5–9', '10–14', '15–19', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64', '65–69', '70–74', '75–79', '80+'];
      for (i = 0; i < 17; i++) {
        var y = y0 + (16 - i) * (bh + bg);
        out += R(XL(M[i]), y, XL(0) - XL(M[i]), bh, { f: C.blu, fo: 0.82, r: 2 }) + R(XR(0), y, XR(F[i]) - XR(0), bh, { f: C.pink, fo: 0.82, r: 2 }) + T(cx, y + 12.5, ages[i], { s: 11.5, w: 700 });
      }
      out += T(cx, yb + 36, 'Percent of the total population', { s: 12.5, w: 700, c: C.mut2 });
      return svg(W, H, name + ': population pyramid', out);
    });
  }

  /* ===================== Unit 1 ===================== */
  reg('q-choro', 'Map: Country Q by county', function () {
    var W = 640, H = 400, out = title('Country Q', 'Percent of adults with a college degree, by county'), r = rng(7), i, j;
    var cols = 5, rows = 3, ox = 40, oy = 80, cw = 92, ch = 88, P = [];
    for (i = 0; i <= rows; i++) { P.push([]); for (j = 0; j <= cols; j++) P[i].push([ox + j * cw + (j && j < cols ? (r() - 0.5) * 40 : 0), oy + i * ch + (i && i < rows ? (r() - 0.5) * 34 : (r() - 0.5) * 14)]); }
    var val = [[1, 2, 4, 2, 1], [2, 3, 4, 3, 0], [0, 1, 2, 1, 0]], shade = ['#2c2f5a', '#4b3f87', '#6f4fb5', '#9466dc', '#c39bff'];
    for (i = 0; i < rows; i++) for (j = 0; j < cols; j++) out += Po([P[i][j], P[i][j + 1], P[i + 1][j + 1], P[i + 1][j]], { f: shade[val[i][j]], s: C.ink, sw: 2 });
    var lx = 520, ly = 96, lab = ['Under 15%', '15–24%', '25–34%', '35–44%', '45% or more'];
    out += T(lx, ly - 8, 'Key', { a: 'start', s: 13, w: 800, c: C.white });
    for (i = 0; i < 5; i++) out += R(lx, ly + i * 28, 20, 20, { f: shade[i], s: C.mut, sw: 1, r: 3 }) + T(lx + 28, ly + i * 28 + 15, lab[i], { a: 'start', s: 12, w: 600 });
    return svg(W, H, 'Made-up map of Country Q with counties shaded by percent of adults with a college degree', out);
  });
  reg('q-iso', 'Map: two trails up Hill H', function () {
    var W = 640, H = 380, out = title('Hill H', 'Two hiking trails to the top'), cx = 420, cy = 210, k;
    for (k = 4; k >= 0; k--) {
      var R0 = 34 + 38 * k, x = cx - 30 * k;
      out += El(x, cy, R0, R0 * 0.62, { f: k === 0 ? '#3c5a3a' : 'none', s: '#8fd18b', sw: 1.8 });
      out += T(x, cy - R0 * 0.62 - 4, (500 - 100 * k) + ' m', { s: 11.5, w: 700, c: '#bfe9bb', halo: 1 });
    }
    out += Po([[cx, cy - 9], [cx - 8, cy + 6], [cx + 8, cy + 6]], { f: C.white });
    out += Pa('M70 ' + cy + ' L' + (cx - 12) + ' ' + cy, { s: C.yel, sw: 3, dash: '8 6' }) + T(96, cy - 12, 'Trail 1', { s: 13, w: 800, c: C.yel });
    out += Pa('M600 ' + cy + ' L' + (cx + 12) + ' ' + cy, { s: C.org, sw: 3, dash: '8 6' }) + T(570, cy - 12, 'Trail 2', { s: 13, w: 800, c: C.org });
    out += T(24, H - 16, 'Each line is labeled with its elevation in meters.', { a: 'start', s: 12, w: 500, c: C.mut2 });
    return svg(W, H, 'Made-up isoline map of a hill with two trails, one from the west and one from the east', out);
  });
  reg('q-gradsym', 'Map: Country R’s cities', function () {
    var W = 640, H = 400, out = title('Country R'), rs = [190, 170, 150, 165, 200, 185, 160, 150, 175, 205, 195, 180];
    out += blob(280, 220, rs, land(), 0.72);
    var cities = [[200, 170, 6.2], [330, 250, 1.1], [380, 160, 2.6], [150, 260, 0.6], [270, 300, 0.9], [420, 230, 0.4], [250, 210, 0.3]];
    cities.forEach(function (c) { out += Ci(c[0], c[1], 9 * Math.sqrt(c[2]) + 2, { f: C.org, fo: 0.75, s: C.white, sw: 1.2 }); });
    out += T(490, 120, 'Key', { a: 'start', s: 13, w: 800, c: C.white });
    [[0.5, 'half a million'], [2, '2 million'], [6, '6 million']].forEach(function (k, i) { var y = 152 + i * 52, rr = 9 * Math.sqrt(k[0]) + 2; out += Ci(510, y, rr, { f: C.org, fo: 0.75, s: C.white, sw: 1.2 }) + T(540, y + 4, k[1], { a: 'start', s: 12, w: 600 }); });
    return svg(W, H, 'Made-up map of Country R with circles of different sizes on its cities', out);
  });
  reg('q-dots', 'Map: farms in Country F', function () {
    var W = 640, H = 400, out = title('Country F', 'Farms'), r = rng(31), i;
    out += blob(300, 220, [200, 185, 170, 180, 210, 190, 175, 165, 185, 205, 210, 195], land(), 0.72);
    var riv = [[160, 80], [210, 140], [240, 200], [300, 240], [360, 290], [420, 360]];
    out += Pa(smooth(riv, false), { s: '#4ab0f5', sw: 4 });
    for (i = 0; i < 150; i++) { var t = r() * 4.6, a = Math.floor(t), f = t - a, p = [riv[a][0] + (riv[a + 1][0] - riv[a][0]) * f, riv[a][1] + (riv[a + 1][1] - riv[a][1]) * f]; out += Ci(p[0] + gauss(r) * 18, p[1] + gauss(r) * 14, 2.4, { f: C.yel }); }
    for (i = 0; i < 9; i++) out += Ci(150 + r() * 300, 120 + r() * 200, 2.4, { f: C.yel });
    out += Ci(530, 150, 3, { f: C.yel }) + T(542, 154, '= 1,000 farms', { a: 'start', s: 12, w: 600 });
    out += Pa('M522 190 L560 190', { s: '#4ab0f5', sw: 4 }) + T(568, 194, 'River', { a: 'start', s: 12, w: 600 });
    return svg(W, H, 'Made-up dot density map of farms in Country F', out);
  });
  reg('q-scale', 'Two maps at different scales', function () {
    var W = 640, H = 330, out = '', i, j;
    out += R(16, 16, 296, 298, { f: C.card, r: 12 }) + R(328, 16, 296, 298, { f: C.card, r: 12 });
    out += T(164, 42, 'Map A', { s: 15, w: 800, c: C.white }) + T(476, 42, 'Map B', { s: 15, w: 800, c: C.white });
    for (i = 0; i < 4; i++) out += R(40, 82 + i * 50, 248, 10, { f: '#4b5384' });
    for (j = 0; j < 3; j++) out += R(90 + j * 80, 60, 10, 210, { f: '#4b5384' });
    var r = rng(5);
    for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) for (var k = 0; k < 3; k++) { var hx = 50 + j * 80 + k * 13 + (j ? -40 : 0), hy = 106 + i * 50; if (hx > 40 && hx < 280 && r() > 0.25) out += R(hx + 10, hy, 9, 9, { f: C.yel, fo: 0.85, r: 1 }); }
    out += T(164, 296, 'Scale 1:5,000', { s: 13, w: 800, c: C.teal });
    out += blob(476, 170, [95, 88, 80, 92, 104, 96, 84, 80, 90, 100, 102, 98], land(), 0.9);
    [[440, 140], [500, 190], [470, 220], [520, 140]].forEach(function (c) { out += Ci(c[0], c[1], 4, { f: C.yel }); });
    out += T(476, 296, 'Scale 1:20,000,000', { s: 13, w: 800, c: C.teal });
    return svg(W, H, 'Map A shows a few streets at 1 to 5,000; Map B shows a whole country at 1 to 20,000,000', out);
  });
  reg('q-decay', 'Chart: where a store’s shoppers live', function () {
    return bars({ title: 'Where a grocery store’s shoppers live', sub: 'Share of shoppers, by distance from home to the store', max: 50, step: 10, fmt: function (v) { return v + '%'; },
      items: [['0–1 mi', 48], ['1–2 mi', 26], ['2–3 mi', 13], ['3–4 mi', 8], ['4–5 mi', 5]].map(function (x) { return [x[0], x[1], C.teal]; }) });
  });
  reg('q-scaleanal', 'Chart: internet at two scales', function () {
    return bars({ title: 'Homes with high-speed internet, Country T', sub: 'The whole country, then each of its four regions', max: 100, step: 20, fmt: function (v) { return v + '%'; },
      items: [['Whole country', 72, C.yel], ['North', 88, C.pur], ['East', 79, C.pur], ['South', 55, C.pur], ['West', 64, C.pur]] });
  });
  reg('q-region', 'Map: Region X', function () {
    var W = 640, H = 380, out = title('Region X', 'Lines link each town to the city whose TV station it watches'), r = rng(19), i, cx = 300, cy = 215;
    out += blob(cx, cy, [215, 190, 170, 185, 205, 180, 175, 195, 210, 200, 180, 200], { f: 'none', s: C.yel, sw: 2, dash: '8 6' }, 0.68);
    for (i = 0; i < 26; i++) { var a = r() * Math.PI * 2, d = 40 + r() * 140, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.62; out += Ln(cx, cy, x, y, { c: '#6b74b3', w: 1.2 }) + Ci(x, y, 4, { f: C.txt }); }
    out += Ci(cx, cy, 11, { f: C.yel, s: C.ink, sw: 2 });
    out += Ci(540, 300, 6, { f: C.yel }) + T(552, 304, 'City', { a: 'start', s: 12, w: 600 }) + Ci(540, 324, 4, { f: C.txt }) + T(552, 328, 'Town', { a: 'start', s: 12, w: 600 });
    return svg(W, H, 'Made-up map: towns linked by lines to one city, with a dashed line around them all', out);
  });
  reg('q-timespace', 'Chart: time to cross the Atlantic', function () {
    return bars({ title: 'Time to cross the Atlantic Ocean', sub: 'About how many days the trip took', max: 45, step: 15, lab2: 1, vfmt: function (v) { return v < 1 ? '7 hours' : v + ' days'; },
      items: [['1800\nsailing ship', 42, C.org], ['1900\nsteamship', 7, C.blu], ['2000\njet plane', 0.3, C.grn]] });
  });

  /* ===================== Unit 2 ===================== */
  pyr('q-pyr-exp', 'Country E', [8, 7.1, 6.3, 5.5, 4.7, 3.9, 3.2, 2.6, 2.1, 1.7, 1.3, 1, 0.7, 0.5, 0.35, 0.2, 0.1], [7.7, 6.9, 6.1, 5.4, 4.7, 4, 3.3, 2.7, 2.2, 1.8, 1.4, 1.1, 0.8, 0.6, 0.4, 0.25, 0.15]);
  pyr('q-pyr-stat', 'Country S', [2.9, 3, 3, 3, 3.1, 3.1, 3.1, 3, 3, 2.9, 2.9, 2.8, 2.7, 2.5, 2.2, 1.7, 1.3], [2.8, 2.9, 2.9, 2.9, 3, 3, 3, 3, 3, 2.9, 2.9, 2.9, 2.8, 2.7, 2.5, 2.1, 2]);
  pyr('q-pyr-work', 'Country G', [4, 3.6, 3.2, 3.4, 7.5, 10.5, 10.8, 9, 6.5, 3.6, 2.2, 1.4, 0.9, 0.5, 0.3, 0.2, 0.1], [3.8, 3.5, 3.1, 2.9, 3, 3.2, 3.1, 2.6, 2, 1.4, 1, 0.7, 0.5, 0.4, 0.3, 0.2, 0.1]);
  pyr('q-pyr-boom', 'Country B', [2.5, 2.6, 2.7, 2.8, 2.9, 3, 3.6, 3.9, 3.8, 3.2, 2.9, 3, 3.9, 4.3, 4, 2, 1.1], [2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 3.5, 3.8, 3.7, 3.2, 3, 3.1, 4, 4.5, 4.3, 2.5, 2]);
  reg('q-bd', 'Chart: Country X births and deaths', function () {
    return lineChart({ title: 'Country X, 1750 to 2020', sub: 'Births and deaths per 1,000 people each year', xmin: 1750, xmax: 2020, xticks: [1750, 1800, 1850, 1900, 1950, 2000], ymax: 50, ystep: 10,
      bands: [[1750, 1820, 'Period A'], [1820, 1900, 'Period B'], [1900, 1980, 'Period C'], [1980, 2020, 'Period D']],
      series: [{ name: 'Crude birth rate', c: C.grn, pts: [[1750, 41], [1800, 40], [1820, 40], [1860, 40], [1900, 39], [1930, 30], [1960, 21], [1980, 14], [2000, 12], [2020, 11]] },
        { name: 'Crude death rate', c: C.pink, pts: [[1750, 38], [1790, 37], [1820, 36], [1860, 28], [1900, 20], [1930, 14], [1960, 10], [1980, 9], [2000, 9], [2020, 9]] }] });
  });
  reg('q-demtable', 'Table: four countries’ population data', function () {
    return table({ title: 'Four made-up countries', head: ['Country', 'Births\nper 1,000', 'Deaths\nper 1,000', 'Natural\nincrease', 'Total fertility\nrate (TFR)', 'Infant deaths\nper 1,000 births'], cols: [80, 90, 90, 90, 118, 124],
      rows: [['A', '38', '9', '2.9%', '5.1', '52'], ['B', '18', '7', '1.1%', '2.2', '14'], ['C', '9', '11', '−0.2%', '1.3', '3'], ['D', '12', '8', '0.4%', '1.7', '4']] });
  });
  reg('q-density', 'Table: three countries’ densities', function () {
    return table({ title: 'Three made-up countries', head: ['Country', 'People per km²\nof all land', 'Share of land\nthat can be farmed', 'People per km²\nof farmland'], cols: [110, 160, 160, 162],
      rows: [['P', '100', '3%', '3,333'], ['Q', '120', '45%', '267'], ['R', '10', '30%', '33']] });
  });
  reg('q-dep', 'Chart: Country M by age group', function () {
    return bars({ title: 'Country M: people by age group', sub: 'Millions of people', max: 60, step: 20, fmt: function (v) { return v + ' M'; }, vfmt: function (v) { return v + ' million'; },
      items: [['Ages 0–14', 30, C.grn], ['Ages 15–64', 50, C.blu], ['Ages 65+', 10, C.pur]] });
  });
  reg('q-migdist', 'Chart: how far migrants moved', function () {
    return bars({ title: 'How far migrants moved, Country N', sub: 'Share of all people who moved in one year', max: 60, step: 20, fmt: function (v) { return v + '%'; },
      items: [['Under 50 km', 52], ['50–200 km', 22], ['200–500 km', 14], ['500–2,000 km', 8], ['Over 2,000 km', 4]].map(function (x) { return [x[0], x[1], C.org]; }) });
  });
  reg('q-remit', 'Chart: money flowing into Country K', function () {
    return lineChart({ title: 'Money flowing into Country K', sub: 'Billions of dollars each year', xmin: 2000, xmax: 2020, xticks: [2000, 2005, 2010, 2015, 2020], ymax: 20, ystep: 5, yfmt: function (v) { return '$' + v; },
      series: [{ name: 'Sent home by K’s workers abroad', c: C.yel, dots: 1, pts: [[2000, 2], [2005, 5], [2010, 9], [2015, 13], [2020, 17]] }, { name: 'Foreign aid', c: C.mut2, dash: '7 6', dots: 1, pts: [[2000, 3], [2005, 3.2], [2010, 3], [2015, 3.1], [2020, 3]] }] });
  });

  /* ===================== Unit 3 ===================== */
  reg('q-hier', 'Map: how a phone app spread in Country V', function () {
    var W = 640, H = 400, out = title('How a new phone app spread in Country V', 'The year most people in each place started using it') + '<g transform="translate(-30,0)">';
    out += blob(290, 230, [215, 200, 180, 195, 220, 200, 185, 175, 195, 215, 220, 205], land(), 0.7);
    var big = [170, 210], mids = [[330, 160], [380, 280], [240, 300]], smalls = [[420, 190], [450, 250], [300, 120], [400, 330], [330, 320], [190, 330], [130, 280], [270, 250]], rural = [[205, 180], [150, 235], [215, 245], [190, 270]];
    mids.forEach(function (m) { out += Ar(big[0], big[1], m[0] - (m[0] - big[0]) * 0.1, m[1] - (m[1] - big[1]) * 0.1, C.white, 1.6); });
    [[0, 0], [0, 2], [1, 1], [1, 3], [1, 4], [2, 5], [2, 6], [2, 7]].forEach(function (p) { var a = mids[p[0]], b = smalls[p[1]]; out += Ar(a[0], a[1], b[0] - (b[0] - a[0]) * 0.18, b[1] - (b[1] - a[1]) * 0.18, '#8b91b8', 1.3); });
    rural.forEach(function (p) { out += Ci(p[0], p[1], 4, { f: '#5b6290' }); });
    smalls.forEach(function (p) { out += Ci(p[0], p[1], 6, { f: C.pur, s: C.ink, sw: 1.5 }); });
    mids.forEach(function (p) { out += Ci(p[0], p[1], 10, { f: C.grn, s: C.ink, sw: 1.5 }); });
    out += Ci(big[0], big[1], 15, { f: C.yel, s: C.ink, sw: 2 });
    out += '</g>';
    var k = [[C.yel, 15, 'Largest city: 2010'], [C.grn, 10, 'Big cities: 2012'], [C.pur, 6, 'Small cities: 2015'], ['#5b6290', 4, 'Farm villages: 2019']];
    k.forEach(function (x, i) { out += Ci(490, 120 + i * 40, x[1] * 0.8, { f: x[0] }) + T(506, 124 + i * 40, x[2], { a: 'start', s: 11.5, w: 700 }); });
    return svg(W, H, 'Made-up map: an app reached the largest city first, then big cities, then small cities, skipping nearby villages', out);
  });
  reg('q-cont', 'Map: how something spread in Town W', function () {
    var W = 640, H = 380, out = title('How something spread through Town W', 'Each square is one home'), cols = ['#f5c537', '#ff9f43', '#f2668b', '#a685f2'], i, j, ox = 60, oy = 82, s = 26;
    for (i = 0; i < 10; i++) for (j = 0; j < 14; j++) { var d = Math.sqrt((i - 4) * (i - 4) + (j - 5) * (j - 5) * 0.8), w = d < 1.6 ? 0 : d < 3.2 ? 1 : d < 4.8 ? 2 : 3; out += R(ox + j * s, oy + i * s, s - 4, s - 4, { f: cols[w], fo: 0.9, r: 3 }); }
    out += Ci(ox + 5 * s + 11, oy + 4 * s + 11, 5, { f: C.ink });
    ['Week 1', 'Week 2', 'Week 3', 'Week 4'].forEach(function (t, k) { out += R(462, 110 + k * 36, 22, 22, { f: cols[k], r: 3 }) + T(492, 126 + k * 36, t, { a: 'start', s: 12.5, w: 700 }); });
    out += Ci(473, 270, 5, { f: C.txt }) + T(492, 274, 'Where it started', { a: 'start', s: 12, w: 600 });
    return svg(W, H, 'Made-up grid of homes: something spread outward week by week from one home to its neighbors', out);
  });
  reg('q-reloc', 'Map: where Custom Z is practiced', function () {
    var W = 640, H = 360, out = title('Where Custom Z is practiced', 'Made-up land and ocean'), r = rng(23), i;
    out += R(16, 70, 608, 270, { f: '#16305a', r: 12 });
    out += blob(130, 210, [100, 92, 85, 95, 110, 98, 90, 84, 92, 104, 108, 100], land('#344a3a'), 1);
    out += blob(520, 220, [90, 84, 80, 92, 100, 92, 84, 80, 88, 96, 98, 92], land('#344a3a'), 1);
    function star(x, y) { return Po([[x, y - 6], [x + 2, y - 2], [x + 6, y - 2], [x + 3, y + 1], [x + 4, y + 6], [x, y + 3], [x - 4, y + 6], [x - 3, y + 1], [x - 6, y - 2], [x - 2, y - 2]], { f: C.yel }); }
    for (i = 0; i < 26; i++) out += star(130 + gauss(r) * 70, 210 + gauss(r) * 70);
    for (i = 0; i < 9; i++) out += star(470 + gauss(r) * 22, 180 + gauss(r) * 22);
    out += Pa('M215 170 Q330 90 445 165', { s: C.white, sw: 2.4, dash: '9 6' }) + Po([[452, 170], [438, 168], [446, 156]], { f: C.white });
    out += T(330, 112, 'Migrants, 1880s', { s: 12.5, w: 800, c: C.white, halo: 1 });
    out += star(372, 324) + T(386, 328, '= people who practice Custom Z', { a: 'start', s: 12, w: 600 });
    return svg(W, H, 'Made-up map: Custom Z in a home region and in one small area across an ocean, linked by a migration arrow', out);
  });
  reg('q-relig', 'Chart: followers of two religions by region', function () {
    var W = 640, H = 380, out = title('Where the followers of two religions live', 'Share of each religion’s followers in five world regions (made-up data)');
    var x0 = 64, x1 = 616, yb = 300, yt = 90, M = [22, 18, 25, 15, 20], N = [94, 3, 1, 1, 1];
    function Y(v) { return yb - (yb - yt) * v / 100; }
    for (var v = 0; v <= 100; v += 25) out += Ln(x0, Y(v), x1, Y(v), { c: C.line, w: v ? 0.8 : 1.6 }) + T(x0 - 8, Y(v) + 4, v + '%', { a: 'end', s: 12, c: C.mut });
    for (var i = 0; i < 5; i++) {
      var cx = x0 + (x1 - x0) / 5 * (i + 0.5);
      out += R(cx - 34, Y(M[i]), 30, yb - Y(M[i]), { f: C.teal, r: 3 }) + R(cx + 4, Y(N[i]), 30, yb - Y(N[i]), { f: C.org, r: 3 });
      out += T(cx - 19, Y(M[i]) - 6, M[i] + '%', { s: 11.5, w: 800, c: C.white }) + T(cx + 19, Y(N[i]) - 6, N[i] + '%', { s: 11.5, w: 800, c: C.white });
      out += T(cx, yb + 18, 'Region ' + (i + 1), { s: 12, w: 700 });
    }
    out += R(70, 344, 22, 10, { f: C.teal, r: 2 }) + T(100, 353, 'Religion M', { a: 'start', s: 12.5, w: 700 }) + R(240, 344, 22, 10, { f: C.org, r: 2 }) + T(270, 353, 'Religion N', { a: 'start', s: 12.5, w: 700 });
    return svg(W, H, 'Religion M has followers spread across five regions; Religion N has 94 percent in one region', out);
  });
  reg('q-heritage', 'Chart: language at home by generation', function () {
    return bars({ title: 'Immigrant families in Country L', sub: 'Share who speak the family’s first language at home', max: 100, step: 25, fmt: function (v) { return v + '%'; },
      items: [['Immigrants', 92, C.yel], ['Their children', 47, C.org], ['Their grandchildren', 11, C.pink]] });
  });
  reg('q-sequent', 'Three views of the same river valley', function () {
    var W = 640, H = 300, out = '', i, P = [[16, '1700'], [224, '1900'], [432, '2020']];
    P.forEach(function (p) { out += R(p[0], 16, 192, 268, { f: C.card, r: 12 }) + T(p[0] + 96, 42, p[1], { s: 15, w: 800, c: C.white }) + Pa('M' + p[0] + ' 236 Q' + (p[0] + 96) + ' 218 ' + (p[0] + 192) + ' 240', { s: '#4ab0f5', sw: 8 }); });
    function tri(x, y, s) { return Po([[x, y - s * 1.8], [x - s, y], [x + s, y]], { f: '#2f9e6b' }); }
    for (i = 0; i < 6; i++) out += tri(40 + i * 28, 140 + (i % 2) * 18, 12);
    for (i = 0; i < 3; i++) out += Po([[60 + i * 40, 205], [74 + i * 40, 180], [88 + i * 40, 205]], { f: '#c9a26b', s: C.ink, sw: 1 });
    for (i = 0; i < 4; i++) out += R(236 + i * 44, 92, 36, 36, { f: i % 2 ? '#c8b45a' : '#9bbf5a', fo: 0.8 });
    out += Po([[250, 205], [250, 175], [266, 160], [282, 175], [282, 205]], { f: C.org, s: C.ink, sw: 1 }) + R(300, 165, 50, 40, { f: '#b84a4a' }) + Po([[296, 165], [325, 145], [354, 165]], { f: '#8a3434' }) + R(366, 150, 18, 55, { f: '#c0c4d8' });
    [[450, 70, 30, 135], [486, 100, 26, 105], [516, 60, 34, 145], [556, 90, 28, 115], [590, 120, 26, 85]].forEach(function (b) { out += R(b[0], b[1], b[2], b[3], { f: '#6f7bb8' }); for (var y = b[1] + 8; y < b[1] + b[3] - 6; y += 12) out += R(b[0] + 5, y, b[2] - 10, 4, { f: C.yel, fo: 0.6 }); });
    out += R(508, 180, 50, 25, { f: '#b84a4a' }) + Po([[504, 180], [533, 162], [562, 180]], { f: '#8a3434' });
    return svg(W, H, 'The same river valley in 1700 with huts, in 1900 with a farm and barn, and in 2020 with tall buildings and the old barn kept', out);
  });
  reg('q-lingua', 'Chart: languages in City L', function () {
    return bars({ title: 'Languages in City L', sub: 'First language of residents, and the share who also speak Language X', max: 100, step: 25, fmt: function (v) { return v + '%'; }, lab2: 1,
      items: [['First:\nLanguage A', 30, C.blu], ['First:\nLanguage B', 25, C.blu], ['First:\nLanguage C', 20, C.blu], ['First:\nLanguage D', 15, C.blu], ['First:\nLanguage E', 10, C.blu], ['Also speak\nLanguage X', 85, C.yel]] });
  });
  reg('q-online', 'Chart: share of the world online', function () {
    return lineChart({ title: 'Share of the world’s people who use the internet', sub: 'About, from international estimates', xmin: 2000, xmax: 2023, xticks: [2000, 2005, 2010, 2015, 2020], ymax: 80, ystep: 20, yfmt: function (v) { return v + '%'; },
      series: [{ name: 'People online', c: C.teal, dots: 1, vals: function (v) { return v + '%'; }, pts: [[2000, 7], [2005, 16], [2010, 29], [2015, 40], [2020, 59], [2023, 67]] }] });
  });

  /* ===================== Unit 4 ===================== */
  reg('q-shapes', 'Five made-up states', function () {
    var W = 640, H = 420, out = '', cells = [[16, 16], [224, 16], [432, 16], [120, 216], [328, 216]], f = land('#3a4f7a');
    cells.forEach(function (c, i) { out += R(c[0], c[1], 192, 188, { f: C.card, r: 12 }) + T(c[0] + 18, c[1] + 26, 'ABCDE'[i], { s: 18, w: 800, c: C.yel }); });
    out += blob(112, 116, [62, 58, 60, 64, 60, 57, 61, 63], f, 1);
    out += Pa('M260 160 C268 120 300 104 312 70 C318 56 336 54 340 66 C346 84 318 104 308 128 C296 158 290 180 276 190 C264 198 254 182 260 160Z', f);
    out += blob(500, 92, [48, 44, 46, 50, 46, 44, 47, 49], f, 1) + Pa('M520 120 L580 178 L592 168 L536 110Z', f);
    out += blob(216, 316, [70, 66, 68, 72, 68, 65, 69, 71], f, 1) + blob(222, 318, [20, 18, 21, 19, 22, 18], { f: '#7a5aa8', s: '#b89be0', sw: 2 }, 1);
    [[372, 290, 26], [412, 330, 18], [468, 300, 30], [500, 352, 14], [440, 370, 10]].forEach(function (b) { out += blob(b[0], b[1], [b[2], b[2] * 0.9, b[2] * 1.05, b[2] * 0.95, b[2], b[2] * 0.9], f, 0.8); });
    return svg(W, H, 'Five made-up state outlines labeled A to E', out);
  });
  reg('q-bounds', 'Map: the boundary between Country 1 and Country 2', function () {
    var W = 640, H = 380, out = title('Country 1 and Country 2'), riv = 'M300 70 C330 100 280 130 315 165 C345 195 290 215 320 220';
    out += R(40, 70, 560, 290, { f: '#2b3a5c', r: 10 });
    out += Pa('M40 70 L300 70 C330 100 280 130 315 165 C345 195 290 215 320 220 L320 360 L40 360Z', { f: '#3d5a46' });
    out += Pa(riv, { s: '#4ab0f5', sw: 5 }) + Ln(320, 220, 320, 360, { c: C.yel, w: 4 });
    out += T(170, 220, 'Country 1', { s: 16, w: 800, c: C.white }) + T(470, 220, 'Country 2', { s: 16, w: 800, c: C.white });
    out += T(350, 120, 'Segment 1', { a: 'start', s: 13, w: 800, c: '#9fd4ff', halo: 1 }) + T(332, 300, 'Segment 2', { a: 'start', s: 13, w: 800, c: C.yel, halo: 1 });
    return svg(W, H, 'Made-up map: the northern boundary segment follows a river; the southern segment is a straight line', out);
  });
  reg('q-superimp', 'Two maps of the same area', function () {
    var W = 640, H = 340, out = '', r = rng(41), i;
    [[16, 'Before 1880'], [328, 'After 1885']].forEach(function (p, k) {
      out += R(p[0], 16, 296, 270, { f: C.card, r: 12 }) + T(p[0] + 148, 42, p[1], { s: 15, w: 800, c: C.white });
      var rr = rng(41);
      for (i = 0; i < 40; i++) out += Ci(p[0] + 80 + gauss(rr) * 46, 120 + gauss(rr) * 40, 4, { f: C.yel });
      for (i = 0; i < 40; i++) out += Ci(p[0] + 200 + gauss(rr) * 46, 200 + gauss(rr) * 40, 4, { f: C.pur });
      if (k) out += Ln(p[0] + 30, 78, p[0] + 270, 270, { c: C.white, w: 3, dash: '10 7' });
    });
    out += Ci(40, 314, 5, { f: C.yel }) + T(52, 318, 'Group 1', { a: 'start', s: 12.5, w: 700 }) + Ci(140, 314, 5, { f: C.pur }) + T(152, 318, 'Group 2', { a: 'start', s: 12.5, w: 700 });
    out += Ln(250, 314, 290, 314, { c: C.white, w: 3, dash: '10 7' }) + T(298, 318, 'Boundary drawn by a distant colonial power', { a: 'start', s: 12.5, w: 700 });
    return svg(W, H, 'Two groups live in separate clusters; later a straight boundary drawn by an outside power cuts through both', out);
  });
  reg('q-gerry', 'Map: State Z’s five districts', function () {
    var W = 640, H = 360, out = title('State Z: 25 voters, 5 districts'), ox = 60, oy = 72, s = 52, i, j;
    var g = ['GGGOO', 'GGGOO', 'GGGOO', 'OOOOO', 'GOOOO'];
    for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) { var G = g[i][j] === 'G'; out += R(ox + j * s + 3, oy + i * s + 3, s - 6, s - 6, { f: G ? C.grn : C.org, fo: 0.85, r: 6 }) + T(ox + j * s + s / 2, oy + i * s + s / 2 + 5, G ? 'G' : 'O', { s: 14, w: 800, c: C.ink }); }
    for (i = 0; i < 5; i++) out += R(ox, oy + i * s, 5 * s, s, { s: C.white, sw: 3, r: 4 }) + T(ox + 5 * s + 14, oy + i * s + s / 2 + 5, 'District ' + (i + 1), { a: 'start', s: 13, w: 700 });
    out += T(440, 110, 'G = a Green Party voter', { a: 'start', s: 12.5, w: 700, c: C.grn }) + T(440, 134, 'O = an Orange Party voter', { a: 'start', s: 12.5, w: 700, c: C.org });
    out += T(440, 170, 'White boxes = district lines', { a: 'start', s: 12.5, w: 600 }) + T(440, 194, 'Each district elects', { a: 'start', s: 12.5, w: 600 }) + T(440, 212, 'one representative.', { a: 'start', s: 12.5, w: 600 });
    return svg(W, H, 'A 5 by 5 grid of Green and Orange voters split into five row districts', out);
  });
  reg('q-sea', 'Diagram: four ships off Country C', function () {
    var W = 640, H = 330, out = title('Four ships off the coast of Country C', 'Distances in nautical miles from the coast (not to scale)');
    out += R(16, 70, 90, 240, { f: '#3d5a46', r: 8 }) + T(61, 194, 'Country\nC', { s: 13, w: 800, c: C.white }) + R(106, 70, 518, 240, { f: '#16305a', r: 8 });
    [[190, '12'], [270, '24'], [520, '200']].forEach(function (l) { out += Ln(l[0], 76, l[0], 304, { c: '#9fd4ff', w: 2, dash: '6 5' }) + T(l[0], 92, l[1], { s: 13, w: 800, c: '#9fd4ff', halo: 1 }); });
    function ship(x, y, L) { return Po([[x - 16, y], [x + 16, y], [x + 10, y + 9], [x - 10, y + 9]], { f: C.white }) + R(x - 5, y - 9, 10, 9, { f: C.yel }) + T(x, y + 30, L, { s: 15, w: 800, c: C.yel, halo: 1 }); }
    out += ship(150, 190, 'A') + ship(232, 220, 'B') + ship(400, 170, 'C') + ship(578, 210, 'D');
    return svg(W, H, 'Ship A is 6 nautical miles out, B is 18, C is 110, and D is 240', out);
  });
  reg('q-africa', 'Chart: independent countries in Africa', function () {
    return bars({ title: 'Independent countries in Africa', sub: 'About how many, by year', max: 60, step: 20,
      items: [['1950', 4], ['1960', 27], ['1970', 42], ['1980', 51], ['1993', 53], ['2011', 54]].map(function (x) { return [x[0], x[1], C.grn]; }) });
  });
  reg('q-devol', 'Chart: Region R compared with its country', function () {
    return bars({ title: 'Region R, inside Country V', sub: 'Region R’s share of each total (made-up data)', max: 100, step: 25, fmt: function (v) { return v + '%'; }, lab2: 1,
      items: [['Share of\nCountry V’s people', 12, C.blu], ['Share of\nCountry V’s income', 30, C.yel], ['Speak Region R’s own\nlanguage at home', 70, C.pink]] });
  });
  reg('q-supra', 'Chart: members of Trade Group T', function () {
    return lineChart({ title: 'Member countries of Trade Group T', sub: 'Members share one market, and some share one currency', xmin: 1960, xmax: 2020, xticks: [1960, 1975, 1990, 2005, 2020], ymax: 30, ystep: 10,
      series: [{ name: 'Member countries', c: C.pur, dots: 1, vals: String, pts: [[1960, 6], [1975, 9], [1990, 12], [2005, 25], [2020, 27]] }] });
  });

  // drawing tools shared with stim2.js (Units 5 to 7)
  HG.stimKit = { svg: svg, T: T, R: R, Ci: Ci, Pa: Pa, Po: Po, Ln: Ln, Ar: Ar, smooth: smooth, blob: blob, land: land, title: title, bars: bars, lineChart: lineChart, table: table, r1: r1 };

  /* ---------- hook the diagrams into HG.g ---------- */
  var base = HG.g;
  HG.g = function (id) { if (D.hasOwnProperty(id)) { if (!cache[id]) cache[id] = D[id](); return cache[id]; } return base(id); };
  for (var id in NM) HG.graphNames[id] = NM[id];

  /* ---------- the questions (first choice is right; the app shuffles) ---------- */
  function Q(u, t, lvl, s, g, q, c, w) { HG.U[u].q.push({ t: t, lvl: lvl, s: s, g: g || undefined, q: q, c: c, w: w }); }

  // Unit 1
  Q(1, '1.1', 1, 'q-choro', 'map-types', 'What kind of thematic map is this?',
    ['Choropleth map', 'Dot density map', 'Graduated symbol map', 'Isoline map'],
    ['Right. Whole areas (counties) are shaded lighter or darker by a value.', 'A dot density map uses many dots, each standing for a set amount.', 'A graduated symbol map uses symbols that grow with the amount.', 'An isoline map uses lines that connect places with the same value.']);
  Q(1, '1.1', 2, 'q-choro', 'map-types', 'This map shades counties by the PERCENT of adults with a college degree, not the total number of graduates. Why is a percent the better choice?',
    ['Totals would make big or crowded counties look high just because they have more people', 'Percents are easier to collect than totals', 'Choropleth maps can only show numbers below 100', 'Totals would hide where the county borders are'],
    ['Right. Choropleth maps work best with rates, so a county’s size or population doesn’t decide its shade.', 'Both come from the same census data.', 'A choropleth map can show any value; rates are just fairer.', 'County borders show the same either way.']);
  Q(1, '1.1', 2, 'q-iso', 'map-types', 'Which trail climbs more steeply, and how can you tell?',
    ['Trail 2, because the lines are closer together on that side', 'Trail 1, because it is longer', 'Trail 1, because the lines are farther apart on that side', 'Neither; both trails climb 400 meters, so they are equally steep'],
    ['Right. On an isoline (contour) map, lines close together mean the elevation changes quickly: steep land.', 'A longer trail spreads the same climb over more distance, so it is gentler.', 'Lines far apart mean a gentle slope.', 'They climb the same height, but Trail 2 does it in a much shorter distance, so it is steeper.']);
  Q(1, '1.1', 1, 'q-iso', 'map-types', 'On this map, what does each line connect?',
    ['Places with the same elevation', 'Places with the same number of people', 'Places along the same trail', 'Places with the same temperature'],
    ['Right. These are contour lines, a kind of isoline. Each one joins points at the same height (100 m, 200 m, and so on).', 'People are not shown on this map.', 'The trails are the dashed lines, not the solid ones.', 'Isotherms connect equal temperatures, but these lines are labeled in meters.']);
  Q(1, '1.1', 1, 'q-gradsym', 'map-types', 'What kind of thematic map is this?',
    ['Graduated symbol map', 'Choropleth map', 'Cartogram', 'Reference map'],
    ['Right. The circles get bigger as the amount gets bigger.', 'A choropleth map shades whole areas; this one puts sized symbols on points.', 'A cartogram resizes the countries themselves.', 'A reference map shows locations, not one theme.']);
  Q(1, '1.2', 2, 'q-gradsym', 'map-types', 'Which data would fit this kind of map best?',
    ['The number of people living in each city', 'The percent of each county that is forest', 'Places with the same yearly rainfall', 'The road network between the cities'],
    ['Right. Graduated symbols are best for totals at points, like city populations.', 'Percents over areas fit a choropleth map.', 'Equal values across space fit an isoline map.', 'Roads belong on a reference map.']);
  Q(1, '1.4', 1, 'q-dots', 'map-types', 'Which phrase best describes the pattern of farms on this map?',
    ['Clustered along the river', 'Spread out evenly across the country', 'Clustered in the corners of the country', 'Placed at random, with no pattern'],
    ['Right. The dots crowd close to the river in a long, linear cluster, where water and good soil are.', 'An even pattern would put the same space between dots everywhere.', 'The corners have almost no farms.', 'There is a clear pattern: the dots follow the river.']);
  Q(1, '1.1', 1, 'q-scale', 'map-scale', 'Which statement about these two maps is true?',
    ['Map A is a large-scale map, so it shows a small area in more detail', 'Map B is a large-scale map, because it shows a large area', 'Both maps are the same scale, because both fit the same box', 'Map A is a small-scale map, because it shows only a few streets'],
    ['Right. 1:5,000 is a big fraction, so Map A is large-scale: small area, lots of detail.', 'It’s backward. 1:20,000,000 is a tiny fraction, so Map B is small-scale.', 'The ratios (1:5,000 and 1:20,000,000) are very different.', 'It’s backward. Showing a small area in detail makes Map A large-scale.']);
  Q(1, '1.4', 1, 'q-decay', 'distance-decay', 'Which concept does this graph show?',
    ['Distance decay', 'Time-space compression', 'Hierarchical diffusion', 'Environmental determinism'],
    ['Right. The farther away people live, the less they interact with the store.', 'Time-space compression is about places feeling closer as travel and communication get faster.', 'Hierarchical diffusion spreads from big places to smaller ones.', 'Environmental determinism says the environment controls what people do.']);
  Q(1, '1.4', 2, 'q-decay', 'time-space', 'A fast new highway opens next to the store. How would the bars most likely change?',
    ['More shoppers would come from 3 to 5 miles away, so the bars would flatten', 'Fewer shoppers would come from far away', 'The bars would not change, because distance stays the same', 'Only the 0–1 mile bar would grow'],
    ['Right. Faster travel lowers the friction of distance, so distance decay weakens and the store draws from farther away.', 'Easier travel brings MORE people from far away, not fewer.', 'The miles stay the same, but the travel TIME shrinks, and time is what people feel.', 'The highway helps far-away shoppers most.']);
  Q(1, '1.6', 2, 'q-scaleanal', 'scales-analysis', 'What does this chart show about scales of analysis?',
    ['A national average can hide big differences between regions', 'The country’s data must be wrong, because no region equals 72%', 'Regional data is always less accurate than national data', 'The South has the most homes with internet'],
    ['Right. At the national scale it looks like 72%, but zooming in to the regional scale shows a range from 55% to 88%.', 'An average does not have to match any one region.', 'Different scales show different patterns; neither is "wrong".', 'The South is the LOWEST at 55%.']);
  Q(1, '1.7', 1, 'q-region', 'regions', 'The dashed line surrounds every town that watches the city’s TV station. What kind of region is this?',
    ['Functional (nodal) region', 'Formal region', 'Perceptual (vernacular) region', 'Uniform region'],
    ['Right. It is organized around a central node (the city) and the connections to it.', 'A formal region shares one trait everywhere, like a language or climate.', 'A perceptual region is based on how people FEEL about a place, like "the South".', 'Uniform region is another name for a formal region.']);
  Q(1, '1.4', 1, 'q-timespace', 'time-space', 'Which concept does this chart show?',
    ['Time-space compression', 'Distance decay', 'Carrying capacity', 'Absolute location'],
    ['Right. New technology cut the trip from weeks to hours, so faraway places feel closer.', 'Distance decay is about interaction falling off with distance.', 'Carrying capacity is how many people an area can support.', 'Absolute location is an exact position, like latitude and longitude.']);

  // Unit 2
  Q(2, '2.5', 1, 'q-pyr-exp', 'dtm', 'A country with this population pyramid is most likely in which stage of the Demographic Transition Model?',
    ['Stage 2', 'Stage 4', 'Stage 5', 'A stage where deaths are higher than births'],
    ['Right. The very wide base shows high birth rates, and each older group is much smaller: fast growth, as in Stage 2.', 'Stage 4 pyramids have narrow bases and straight sides.', 'Stage 5 pyramids get narrower at the bottom (constrictive).', 'This country has far more births than deaths; it is growing fast.']);
  Q(2, '2.3', 2, 'q-pyr-stat', 'dtm', 'Which is most likely true of a country with this population pyramid?',
    ['Its fertility rate is near replacement, and most people live to old age', 'It has a high infant death rate', 'Its population will double in about 20 years', 'Most of its people are under age 15'],
    ['Right. Straight, even sides mean each new group is about the same size (TFR near 2.1), and many people reach their 70s and 80s.', 'High infant death rates come with a wide base that narrows fast.', 'Fast doubling needs a wide base; this pyramid barely grows.', 'Fewer than 1 in 5 people here are under 15.']);
  Q(2, '2.3', 2, 'q-pyr-work', '', 'What best explains the huge bulge of MEN ages 20 to 44 in Country G?',
    ['Many male guest workers have moved in for jobs', 'A baby boom happened 20 to 44 years ago', 'A war killed many women ages 20 to 44', 'Men live longer than women in Country G'],
    ['Right. Only one sex bulges, at working ages: a sign of labor migration, as in oil-rich Persian Gulf states.', 'A baby boom would add boys AND girls.', 'The women’s bars are normal; the men’s bars are what is unusual.', 'The bulge is at working ages, not old ages.']);
  Q(2, '2.3', 2, 'q-pyr-boom', '', 'Country B has a big bulge at ages 60 to 74 and a smaller bulge at ages 30 to 44. What most likely caused the smaller bulge?',
    ['The children of the large baby-boom generation (an "echo")', 'A wave of retirees moving in', 'A pandemic that hit people ages 30 to 44', 'A one-child policy'],
    ['Right. When the big baby-boom group had children, it made a second, smaller bulge about 30 years younger.', 'Retirees would add to the OLDER bars.', 'A pandemic would make a dent, not a bulge.', 'A one-child policy would shrink a generation.']);
  Q(2, '2.5', 1, 'q-bd', 'dtm', 'In which period did the death rate fall while the birth rate stayed high?',
    ['Period B', 'Period A', 'Period C', 'Period D'],
    ['Right. In Period B the pink line drops and the green line stays near 40, so the population grows fast (Stage 2).', 'In Period A both rates are high (Stage 1).', 'In Period C the BIRTH rate falls too (Stage 3).', 'In Period D both rates are low (Stage 4).']);
  Q(2, '2.5', 2, 'q-bd', 'dtm', 'What most likely caused the death rate to drop in Period B?',
    ['Better food supplies, clean water, and new medicine', 'More women going to school and working', 'Moving from farms to cities, where children cost more', 'A government policy limiting births'],
    ['Right. Stage 2 starts when food, sanitation, and medicine improve, so fewer people die young.', 'This lowers the BIRTH rate, which happens later, in Period C.', 'Urbanization lowers the BIRTH rate (Stage 3).', 'Birth policies change births, not deaths.']);
  Q(2, '2.5', 2, 'q-bd', 'dtm', 'Which change best explains the falling birth rate in Period C?',
    ['As people moved to cities, children became costly, and women had more schooling and jobs', 'New vaccines kept more children alive, so families wanted more children', 'The death rate rose', 'Farm families needed more children to work the land'],
    ['Right. In Stage 3, urbanization, education for women, and the cost of raising children push birth rates down.', 'Lower child death rates lead families to have FEWER children over time.', 'The death rate keeps falling in Period C.', 'This is a reason birth rates stay HIGH in farming societies.']);
  Q(2, '2.4', 1, 'q-demtable', 'dtm', 'Use the rule of 70. Which country’s population will double in about 24 years?',
    ['Country A', 'Country B', 'Country C', 'Country D'],
    ['Right. 70 ÷ 2.9 ≈ 24 years.', '70 ÷ 1.1 ≈ 64 years.', 'Country C is shrinking (−0.2%), so it will not double.', '70 ÷ 0.4 = 175 years.']);
  Q(2, '2.5', 2, 'q-demtable', 'dtm', 'Which country is most likely in Stage 5 of the Demographic Transition Model?',
    ['Country C', 'Country A', 'Country B', 'Country D'],
    ['Right. Its death rate (11) is higher than its birth rate (9), so the population is shrinking.', 'High births and a high TFR fit Stage 2.', 'A TFR of 2.2 and growth of 1.1% fit Stage 3.', 'Low births and deaths with slow growth fit Stage 4.']);
  Q(2, '2.4', 1, 'q-demtable', '', 'How was Country B’s natural increase of 1.1% found?',
    ['(18 − 7) ÷ 10', '(18 + 7) ÷ 10', '18 ÷ 7', '2.2 ÷ 2'],
    ['Right. Births minus deaths per 1,000 gives 11 per 1,000; divide by 10 to get a percent: 1.1%.', 'You subtract deaths from births; you don’t add them.', 'Dividing births by deaths is not the rate of natural increase.', 'TFR is the average number of children per woman, not a growth rate.']);
  Q(2, '2.1', 2, 'q-density', 'density-types', 'Country Q has the highest arithmetic density. Which country has the most pressure on its farmland?',
    ['Country P, because it has the highest physiological density', 'Country Q, because it has the most people per km² of all land', 'Country R, because it has the fewest people', 'Country Q, because 45% of its land can be farmed'],
    ['Right. Physiological density (people per km² of farmland) shows pressure on farmland: 3,333 in P.', 'Arithmetic density counts ALL land, even land that cannot be farmed.', 'R has the LEAST pressure: 33 people per km² of farmland.', 'Lots of farmland lowers the pressure.']);
  Q(2, '2.1', 2, 'q-density', 'density-types', 'Country P’s numbers (very little farmland, almost everyone living on it) look most like which real country?',
    ['Egypt', 'Canada', 'Brazil', 'The United States'],
    ['Right. About 95% of Egyptians live on the small strip of farmland along the Nile, so its physiological density is very high.', 'Canada has very few people for its farmland.', 'Brazil has plenty of farmland for its people.', 'The United States has lots of farmland for its people.']);
  Q(2, '2.3', 2, 'q-dep', '', 'What is Country M’s dependency ratio?',
    ['80', '40', '60', '125'],
    ['Right. Dependents (30 + 10 = 40 million) ÷ working age (50 million) × 100 = 80.', '40 is the number of dependents in millions, not the ratio.', '60 would mean only 30 million dependents.', '125 divides the workers by the dependents; it’s upside down.']);
  Q(2, '2.10', 1, 'q-migdist', 'push-pull', 'Which of Ravenstein’s laws of migration does this chart support?',
    ['Most migrants move only a short distance', 'Most long-distance migrants go to big cities', 'Each migration flow creates a counterflow', 'Most migrants are young adult men'],
    ['Right. More than half moved under 50 km, and the bars shrink as distance grows.', 'True for Ravenstein, but this chart is about distance, not destinations.', 'True for Ravenstein, but the chart shows nothing about return flows.', 'The chart shows distance, not age or sex.']);
  Q(2, '2.12', 1, 'q-remit', '', 'What is the yellow line, the money that K’s workers abroad send home, called?',
    ['Remittances', 'Foreign direct investment', 'Brain drain', 'Tariffs'],
    ['Right. Remittances are money migrants send back to family at home, and they can be bigger than foreign aid.', 'FDI is a company investing in another country.', 'Brain drain is the loss of skilled people, not money.', 'Tariffs are taxes on imports.']);

  // Unit 3
  Q(3, '3.4', 1, 'q-hier', 'diffusion-types', 'What type of diffusion does this map show?',
    ['Hierarchical diffusion', 'Contagious diffusion', 'Relocation diffusion', 'Stimulus diffusion'],
    ['Right. The app jumped from the largest city to big cities to small cities, skipping the villages right next to the largest city.', 'Contagious diffusion spreads to the nearest neighbors first; here, nearby villages got it last.', 'Relocation diffusion happens when people move and bring a trait with them.', 'Stimulus diffusion is when an idea spreads but changes to fit a new culture.']);
  Q(3, '3.4', 1, 'q-cont', 'diffusion-types', 'What type of diffusion does this map show?',
    ['Contagious diffusion', 'Hierarchical diffusion', 'Relocation diffusion', 'Reverse hierarchical diffusion'],
    ['Right. It spread outward to the nearest homes first, like ripples, reaching everyone in the end.', 'Hierarchical diffusion jumps between important places and skips the space between.', 'Relocation needs people to move away and bring it to a new place.', 'Reverse hierarchical diffusion starts in small places and moves UP to big ones.']);
  Q(3, '3.4', 2, 'q-cont', 'diffusion-types', 'Which of these would most likely spread in the pattern shown?',
    ['A flu virus spreading person to person', 'A new phone sold first in the biggest cities', 'A food brought to a new country by immigrants', 'A fashion that starts with celebrities'],
    ['Right. A virus moves to whoever is nearby, the classic example of contagious diffusion.', 'That is hierarchical diffusion.', 'That is relocation diffusion.', 'Starting with powerful or famous people is hierarchical diffusion.']);
  Q(3, '3.4', 1, 'q-reloc', 'diffusion-types', 'What type of diffusion does this map show?',
    ['Relocation diffusion', 'Contagious diffusion', 'Hierarchical diffusion', 'Expansion diffusion'],
    ['Right. Migrants carried Custom Z across the ocean, while the places in between never got it.', 'Contagious diffusion would fill in the space next to the home region.', 'Hierarchical diffusion moves through a ladder of places, not across an ocean with migrants.', 'Expansion diffusion spreads OUT from the hearth and stays strong there; here the custom jumped.']);
  Q(3, '3.5', 2, 'q-reloc', '', 'Which real example matches the pattern on this map?',
    ['English spreading to Australia with British settlers', 'A video game catching on through friends at school', 'Christianity spreading after a Roman emperor adopted it', 'Hip-hop spreading from cities to small towns'],
    ['Right. Settlers carried their language to a new continent, far from the hearth.', 'Friend to friend is contagious diffusion.', 'Starting with a powerful leader is hierarchical diffusion.', 'Big cities to small towns is hierarchical diffusion.']);
  Q(3, '3.7', 2, 'q-relig', 'religion-types', 'Which statement best fits this chart?',
    ['Religion M is most likely universalizing, and Religion N is most likely ethnic', 'Religion N is most likely universalizing, because it has the biggest bar', 'Both religions are most likely ethnic', 'Religion M has more followers than Religion N'],
    ['Right. Universalizing religions seek converts and spread widely; ethnic religions stay mostly in their hearth region.', 'One very tall bar means it is concentrated in ONE place, which fits an ethnic religion.', 'Religion M is spread across all five regions.', 'The chart shows shares of each religion’s followers, not total numbers.']);
  Q(3, '3.8', 1, 'q-heritage', 'acculturation-scale', 'What process does this chart show?',
    ['Assimilation', 'Syncretism', 'Multiculturalism', 'Cultural divergence'],
    ['Right. By the third generation, almost no one speaks the old language at home; the families have taken on the main culture.', 'Syncretism blends two cultures into something new.', 'Multiculturalism keeps several cultures side by side.', 'Divergence is cultures drifting APART; here they become more alike.']);
  Q(3, '3.2', 2, 'q-sequent', '', 'These three views show the same valley over 320 years. Which concept do they show?',
    ['Sequent occupance', 'Placelessness', 'Environmental determinism', 'Ethnic enclave'],
    ['Right. Each group that lived there left its mark on the landscape, and the old barn is a layer that survived.', 'Placelessness is when places lose what makes them unique.', 'Environmental determinism says nature decides how people live.', 'An ethnic enclave is a neighborhood where one group clusters.']);
  Q(3, '3.7', 1, 'q-lingua', '', 'Most people in City L speak Language X as a second language, though few grew up with it. What role does Language X play?',
    ['A lingua franca', 'An isolated language', 'An extinct language', 'A dialect'],
    ['Right. A lingua franca is a shared language that lets people with different first languages talk to each other.', 'An isolated language is unrelated to any other.', 'An extinct language has no speakers left.', 'A dialect is a regional version of one language.']);
  Q(3, '3.6', 1, 'q-online', 'time-space', 'How does the trend in this chart affect culture?',
    ['Popular culture can now spread around the world in days', 'Folk cultures are spreading faster than popular culture', 'Fewer languages are used online each year, so diffusion is slowing', 'Distance now matters more for spreading ideas'],
    ['Right. The internet speeds up time-space compression, so songs, videos, and trends diffuse almost instantly.', 'The internet mostly speeds up POPULAR culture, which can threaten folk cultures.', 'The chart shows growth in use, which speeds diffusion.', 'Distance matters LESS when billions are online.']);

  // Unit 4
  Q(4, '4.4', 1, 'q-shapes', 'state-shapes', 'Which state is perforated?',
    ['State D', 'State A', 'State C', 'State E'],
    ['Right. State D completely surrounds another state (the purple one), like South Africa around Lesotho.', 'State A is compact.', 'State C is prorupted: it has a long arm.', 'State E is fragmented: it is in pieces.']);
  Q(4, '4.4', 2, 'q-shapes', 'state-shapes', 'Which state would most likely have the hardest time connecting and governing all of its people?',
    ['State E', 'State A', 'State D', 'State C'],
    ['Right. A fragmented state is split by water, so travel, trade, and a shared identity are harder, as in Indonesia or the Philippines.', 'A compact state is the easiest to govern.', 'Being perforated affects only its border with the inside state.', 'A proruption is one part that sticks out; the rest is connected.']);
  Q(4, '4.4', 1, 'q-shapes', 'state-shapes', 'Which state has the same shape type as Chile?',
    ['State B', 'State A', 'State C', 'State D'],
    ['Right. Chile is elongated: long and thin, like State B.', 'State A is compact, like Poland.', 'State C is prorupted, like Thailand.', 'State D is perforated, like South Africa.']);
  Q(4, '4.4', 1, 'q-bounds', 'geometric-physical', 'Segment 2 is a straight line drawn along a line of longitude. What kind of boundary is it?',
    ['Geometric', 'Physical', 'Relic', 'Antecedent'],
    ['Right. Geometric boundaries follow straight lines of latitude or longitude.', 'Segment 1 is physical (it follows a river); Segment 2 does not follow a land feature.', 'A relic boundary no longer works as a border.', 'Antecedent describes WHEN it was drawn (before settlement), not its look.']);
  Q(4, '4.4', 1, 'q-bounds', 'geometric-physical', 'What kind of boundary is Segment 1?',
    ['Physical (natural)', 'Geometric', 'Superimposed', 'Consequent'],
    ['Right. It follows a river, a feature of the land.', 'Geometric boundaries are straight lines, like Segment 2.', 'Superimposed means forced on by outsiders; the map doesn’t say who drew it.', 'Consequent (ethnographic) lines follow cultural differences.']);
  Q(4, '4.4', 1, 'q-superimp', 'boundary-types', 'Which term best describes the boundary drawn after 1885?',
    ['Superimposed boundary', 'Antecedent boundary', 'Consequent boundary', 'Relic boundary'],
    ['Right. An outside power drew it with no regard for the groups living there, as Europeans did in Africa after the Berlin Conference.', 'An antecedent boundary is drawn BEFORE many people live in an area.', 'A consequent boundary follows cultural lines; this one cuts right through them.', 'A relic boundary no longer works; this one is new.']);
  Q(4, '4.4', 2, 'q-superimp', 'centripetal-centrifugal', 'Which problem is this boundary most likely to cause?',
    ['Each group is split between two states, which can lead to conflict and calls to redraw the border', 'Both groups will quickly assimilate into one culture', 'The boundary will become a relic within a few years', 'Each state will have only one ethnic group'],
    ['Right. Splitting a nation across borders is a centrifugal force and can lead to irredentism or civil conflict.', 'Splitting groups usually increases tension, not blending.', 'Superimposed boundaries in Africa have lasted for over a century.', 'Both new states end up with parts of BOTH groups.']);
  Q(4, '4.6', 2, 'q-gerry', 'gerrymander', 'Orange voters are 60% of State Z, but Green wins 3 of the 5 districts. What did the district lines do to Orange voters?',
    ['Packed many of them into a few districts that Orange wins by huge margins', 'Gave them a fair share of the seats', 'Reapportioned their seats to another state', 'Created a majority-minority district for them'],
    ['Right. Packing wastes Orange votes in Districts 4 and 5, while Green wins Districts 1 to 3 by small margins.', '60% of the votes earned only 40% of the seats, so it is not fair.', 'Reapportionment moves seats between states after the census; this is how lines are drawn inside one state.', 'A majority-minority district is drawn so a minority group can elect its choice; this map hurts the majority party.']);
  Q(4, '4.6', 1, 'q-gerry', 'gerrymander', 'How many of the five districts does the Orange Party win?',
    ['2', '3', '5', '0'],
    ['Right. Orange wins only Districts 4 and 5, even with 15 of the 25 voters.', 'Green wins 3 (Districts 1, 2, and 3), each 3 to 2.', 'Orange has 60% of the voters but does not win everywhere.', 'Orange wins Districts 4 and 5.']);
  Q(4, '4.5', 2, 'q-sea', 'maritime-zones', 'Under UNCLOS, at which ship’s location may Country C control fishing and oil drilling, but must let foreign ships pass freely?',
    ['Ship C', 'Ship A', 'Ship B', 'Ship D'],
    ['Right. Ship C is in the exclusive economic zone (EEZ), which reaches 200 nautical miles: resource rights, but open passage.', 'Ship A is in the territorial sea (12 nm), where the state has full sovereignty.', 'Ship B is in the contiguous zone, where the state enforces customs and immigration laws.', 'Ship D is past 200 nm, on the high seas, open to every country.']);
  Q(4, '4.5', 1, 'q-sea', 'maritime-zones', 'Ship D is 240 nautical miles from the coast. What are those waters called?',
    ['The high seas (international waters)', 'The territorial sea', 'The exclusive economic zone', 'The contiguous zone'],
    ['Right. Beyond 200 nm, the waters belong to no single country.', 'The territorial sea ends at 12 nm.', 'The EEZ ends at 200 nm.', 'The contiguous zone ends at 24 nm.']);
  Q(4, '4.2', 1, 'q-africa', '', 'What best explains the big jump in independent countries between 1950 and 1970?',
    ['Decolonization: colonies won independence from European powers', 'The Berlin Conference divided Africa into new states', 'The breakup of the Soviet Union', 'African countries joined to form larger states'],
    ['Right. After World War II, independence movements ended most European colonial rule.', 'The Berlin Conference (1884–85) divided Africa into COLONIES, not independent states.', 'The Soviet Union broke up in 1991, and that created new states in Europe and Asia.', 'The number went up, so states were not merging.']);
  Q(4, '4.8', 2, 'q-devol', 'centripetal-centrifugal', 'Based on this data, what is Region R most likely to do?',
    ['Push for more self-rule (devolution) or even independence', 'Ask the central government for more control over its affairs', 'Give up its own language to fit in', 'Ask for more money from the rest of Country V'],
    ['Right. A wealthy region with its own language often feels it pays more than its share and is culturally different: strong centrifugal forces, as in Catalonia.', 'That is the opposite of what a distinct, wealthy region usually wants.', 'A strong local language usually becomes a reason for self-rule.', 'Region R earns more than its share, so it is more likely to resent sending money away.']);
  Q(4, '4.9', 1, 'q-supra', '', 'What process does the growth of Trade Group T show?',
    ['Supranationalism', 'Devolution', 'Balkanization', 'Irredentism'],
    ['Right. More and more states are joining one organization and giving it some of their power, as in the European Union.', 'Devolution moves power DOWN to regions inside a state.', 'Balkanization breaks a region into smaller, hostile states.', 'Irredentism is trying to take land where your nation’s people live.']);
})();
