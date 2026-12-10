window.HG = window.HG || {}; HG.U = HG.U || {};
/* asl.cool/aphg: our own model diagrams. Original drawings, built from data and math
   (pyramids from cohort numbers, DTM and bid-rent from formulas, hexagons from a lattice).
   HG.g(id) returns SVG markup; HG.graphNames and HG.graphUnit list every diagram. */
(function () {
  var C = { pink: '#f2668b', yel: '#f5c537', grn: '#3ecf8e', pur: '#a685f2', blu: '#4ab0f5', org: '#ff9f43', red: '#ff6b6b', teal: '#5ee0e0',
    txt: '#d6d9f2', mut: '#8b91b8', mut2: '#aab0d6', bg: '#12142a', card: '#1b1e3a', card2: '#262b52', ink: '#0f1126', line: '#3a4174', white: '#ffffff' };
  HG.C = C;
  var D = {}, NAMES = {}, UNIT = {};
  function reg(id, unit, name, fn) { D[id] = fn; NAMES[id] = name; UNIT[id] = unit; }

  /* ---------- drawing kit ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function svg(w, h, label, inner) {
    return '<svg class="graph" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"><rect width="' + w + '" height="' + h + '" rx="12" fill="' + C.ink + '"/>' + inner + '</svg>';
  }
  function wrap(s, max) {
    var paras = String(s).split('\n'), lines = [];
    for (var p = 0; p < paras.length; p++) {
      var words = paras[p].split(' '), cur = '';
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (!cur) cur = w;
        else if ((cur + ' ' + w).length <= max) cur += ' ' + w;
        else { lines.push(cur); cur = w; }
      }
      lines.push(cur);
    }
    return lines;
  }
  function T(x, y, s, o) {
    o = o || {};
    var size = o.s || 13, lines = (s instanceof Array) ? s : String(s).split('\n');
    var lh = o.lh || Math.round(size * 1.25);
    if (o.v === 'c') y = y + size * 0.35 - (lines.length - 1) * lh / 2;
    var at = ' x="' + r1(x) + '" y="' + r1(y) + '" fill="' + (o.c || C.txt) + '" font-size="' + size + '" font-weight="' + (o.w || 600) + '" text-anchor="' + (o.a || 'middle') + '"' +
      (o.it ? ' font-style="italic"' : '') + (o.op != null ? ' opacity="' + o.op + '"' : '') +
      (o.halo ? ' stroke="' + (o.halo === true ? C.ink : o.halo) + '" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke"' : '') +
      (o.rot ? ' transform="rotate(' + o.rot + ' ' + r1(x) + ' ' + r1(y) + ')"' : '');
    if (lines.length === 1) return '<text' + at + '>' + esc(lines[0]) + '</text>';
    var out = '<text' + at + '>';
    for (var i = 0; i < lines.length; i++) out += '<tspan x="' + r1(x) + '" dy="' + (i ? lh : 0) + '">' + esc(lines[i]) + '</tspan>';
    return out + '</text>';
  }
  function TW(x, y, s, max, o) { return T(x, y, wrap(s, max), o); }
  function st(o) {
    var s = ' fill="' + (o.f || 'none') + '"';
    if (o.fo != null) s += ' fill-opacity="' + o.fo + '"';
    if (o.s) s += ' stroke="' + o.s + '" stroke-width="' + (o.sw || 1.5) + '"';
    if (o.so != null) s += ' stroke-opacity="' + o.so + '"';
    if (o.dash) s += ' stroke-dasharray="' + o.dash + '"';
    if (o.lc) s += ' stroke-linecap="round" stroke-linejoin="round"';
    if (o.op != null) s += ' opacity="' + o.op + '"';
    if (o.fr) s += ' fill-rule="evenodd"';
    if (o.clip) s += ' clip-path="url(#' + o.clip + ')"';
    return s;
  }
  function Rc(x, y, w, h, o) { o = o || {}; return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '"' + (o.r ? ' rx="' + o.r + '"' : '') + st(o) + '/>'; }
  function Ci(cx, cy, r, o) { o = o || {}; return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(r) + '"' + st(o) + '/>'; }
  function El(cx, cy, rx, ry, o) { o = o || {}; return '<ellipse cx="' + r1(cx) + '" cy="' + r1(cy) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '"' + st(o) + '/>'; }
  function Pa(d, o) { return '<path d="' + d + '"' + st(o || {}) + '/>'; }
  function pd(pts) { var d = ''; for (var i = 0; i < pts.length; i++) d += (i ? ' L' : 'M') + r1(pts[i][0]) + ' ' + r1(pts[i][1]); return d; }
  function Po(pts, o) { return Pa(pd(pts) + 'Z', o); }
  function PL(pts, o) { return Pa(pd(pts), o); }
  function Ln(x1, y1, x2, y2, o) { o = o || {}; return Pa('M' + r1(x1) + ' ' + r1(y1) + ' L' + r1(x2) + ' ' + r1(y2), { s: o.c || C.mut, sw: o.w || 1.5, dash: o.dash, op: o.op, lc: 1 }); }
  function head(x2, y2, a, c, L) {
    return Po([[x2, y2], [x2 - L * Math.cos(a - 0.42), y2 - L * Math.sin(a - 0.42)], [x2 - L * Math.cos(a + 0.42), y2 - L * Math.sin(a + 0.42)]], { f: c });
  }
  function Ar(x1, y1, x2, y2, o) {
    o = o || {}; var c = o.c || C.txt, L = o.h || 10, a = Math.atan2(y2 - y1, x2 - x1);
    var out = Ln(x1, y1, x2 - L * 0.7 * Math.cos(a), y2 - L * 0.7 * Math.sin(a), { c: c, w: o.w || 2.2, dash: o.dash });
    out += head(x2, y2, a, c, L);
    if (o.both) out = Ln(x1 + L * 0.7 * Math.cos(a), y1 + L * 0.7 * Math.sin(a), x2 - L * 0.7 * Math.cos(a), y2 - L * 0.7 * Math.sin(a), { c: c, w: o.w || 2.2, dash: o.dash }) + head(x2, y2, a, c, L) + head(x1, y1, a + Math.PI, c, L);
    return out;
  }
  function ArQ(x1, y1, cx, cy, x2, y2, o) {
    o = o || {}; var c = o.c || C.txt, L = o.h || 10, a = Math.atan2(y2 - cy, x2 - cx);
    var ex = x2 - L * 0.7 * Math.cos(a), ey = y2 - L * 0.7 * Math.sin(a);
    return Pa('M' + r1(x1) + ' ' + r1(y1) + ' Q' + r1(cx) + ' ' + r1(cy) + ' ' + r1(ex) + ' ' + r1(ey), { s: c, sw: o.w || 2.2, dash: o.dash, lc: 1 }) + head(x2, y2, a, c, L);
  }
  function tw(s, size, w) { return String(s).length * size * (w >= 700 ? 0.58 : 0.54); }
  function pill(x, y, s, o) {
    o = o || {}; var size = o.s || 12.5, lines = (s instanceof Array) ? s : String(s).split('\n'), mw = 0, i;
    for (i = 0; i < lines.length; i++) mw = Math.max(mw, tw(lines[i], size, o.w || 700));
    var lh = Math.round(size * 1.25), w = mw + 16, h = lines.length * lh + 8;
    return Rc(x - w / 2, y - h / 2, w, h, { f: o.f || 'rgba(15,17,38,.92)', s: o.b || o.c || C.mut, sw: 1.3, r: Math.min(h / 2, 10) }) +
      T(x, y - h / 2 + 4 + size * 0.92, lines, { s: size, c: o.c || C.txt, w: o.w || 700, lh: lh });
  }
  function badge(x, y, n, col, r) { r = r || 11; return Ci(x, y, r, { f: col, s: C.ink, sw: 1.5 }) + T(x, y, n, { s: r > 10 ? 12.5 : 12, w: 800, c: C.ink, v: 'c' }); }
  function smooth(pts, closed) {
    var n = pts.length, d = 'M' + r1(pts[0][0]) + ' ' + r1(pts[0][1]), last = closed ? n : n - 1;
    for (var i = 0; i < last; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (!closed) { if (i === 0) p0 = p1; if (i + 2 >= n) p3 = p2; }
      d += ' C' + r1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + r1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + r1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + r1(p2[0]) + ' ' + r1(p2[1]);
    }
    return closed ? d + 'Z' : d;
  }
  function blob(cx, cy, rs, o, rot) {
    var pts = [], n = rs.length; rot = rot || 0;
    for (var i = 0; i < n; i++) { var a = rot + i * 2 * Math.PI / n; pts.push([cx + rs[i] * Math.cos(a), cy + rs[i] * Math.sin(a) * (o && o.sy ? o.sy : 1)]); }
    return Pa(smooth(pts, true), o);
  }
  function rng(seed) { var a = seed % 2147483647; if (a <= 0) a += 2147483646; return function () { a = a * 16807 % 2147483647; return (a - 1) / 2147483646; }; }
  function pol(cx, cy, r, deg) { var a = deg * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
  function wedge(cx, cy, r0, rr, a0, a1) {
    var p1 = pol(cx, cy, rr, a0), p2 = pol(cx, cy, rr, a1), lg = (a1 - a0) > 180 ? 1 : 0;
    var d = 'M' + r1(p1[0]) + ' ' + r1(p1[1]) + ' A' + rr + ' ' + rr + ' 0 ' + lg + ' 0 ' + r1(p2[0]) + ' ' + r1(p2[1]);
    if (r0 > 0) { var p3 = pol(cx, cy, r0, a1), p4 = pol(cx, cy, r0, a0); d += ' L' + r1(p3[0]) + ' ' + r1(p3[1]) + ' A' + r0 + ' ' + r0 + ' 0 ' + lg + ' 1 ' + r1(p4[0]) + ' ' + r1(p4[1]) + 'Z'; }
    else d += ' L' + r1(cx) + ' ' + r1(cy) + 'Z';
    return d;
  }
  function ring(cx, cy, r0, rr) { return 'M' + (cx - rr) + ' ' + cy + ' a' + rr + ' ' + rr + ' 0 1 0 ' + (2 * rr) + ' 0 a' + rr + ' ' + rr + ' 0 1 0 ' + (-2 * rr) + ' 0Z' + (r0 > 0 ? ' M' + (cx - r0) + ' ' + cy + ' a' + r0 + ' ' + r0 + ' 0 1 0 ' + (2 * r0) + ' 0 a' + r0 + ' ' + r0 + ' 0 1 0 ' + (-2 * r0) + ' 0Z' : ''); }
  function hex(cx, cy, R, rotDeg) { var pts = []; for (var k = 0; k < 6; k++) { var a = (rotDeg + 60 * k) * Math.PI / 180; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return pts; }
  /* legend: items [color, title, detail]; returns markup; rows grow with wrapped detail */
  function legend(x, y, items, o) {
    o = o || {}; var out = '', yy = y, max = o.max || 38, num = o.num;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (num) out += badge(x + 10, yy - 4, it[3] || String(i + 1), it[0], 10);
      else out += Rc(x + 2, yy - 12, 15, 15, { f: it[0], fo: it[4] == null ? 0.85 : it[4], r: 3, s: it[0], sw: 1 });
      out += T(x + 26, yy, it[1], { a: 'start', s: o.s || 13, w: 700, c: C.white });
      yy += o.ts || 16;
      if (it[2]) { var L = wrap(it[2], max); out += T(x + 26, yy, L, { a: 'start', s: 12, w: 500, c: C.mut2, lh: 14.5 }); yy += L.length * 14.5; }
      yy += o.gap == null ? 8 : o.gap;
    }
    return out;
  }
  /* caption under a panel: bold title, then paragraphs (first in text color, rest muted) */
  function cap(cx, y, title, paras, max, o) {
    o = o || {}; var a = o.a || 'middle';
    var out = T(cx, y, title, { s: o.ts || 14, w: 800, c: o.tc || C.white, a: a }), yy = y + 19;
    for (var i = 0; i < paras.length; i++) {
      var L = wrap(paras[i], max);
      out += T(cx, yy, L, { s: 12.5, w: i ? 500 : 600, c: i ? C.mut2 : C.txt, a: a, lh: 15 });
      yy += L.length * 15 + 4;
    }
    return out;
  }
  function panel(x, y, w, h) { return Rc(x, y, w, h, { f: C.card, r: 12 }); }
  function gridLines(map, x0, y0, cs, col, w) {
    var R = map.length, N = map[0].length, d = '';
    for (var r = 0; r < R; r++) for (var c = 0; c < N; c++) {
      var x = x0 + c * cs, y = y0 + r * cs, v = map[r][c];
      if (r === 0) d += 'M' + x + ' ' + y + ' H' + (x + cs) + ' ';
      if (c === 0) d += 'M' + x + ' ' + y + ' V' + (y + cs) + ' ';
      if (c === N - 1 || map[r][c + 1] !== v) d += 'M' + (x + cs) + ' ' + y + ' V' + (y + cs) + ' ';
      if (r === R - 1 || map[r + 1][c] !== v) d += 'M' + x + ' ' + (y + cs) + ' H' + (x + cs) + ' ';
    }
    return Pa(d, { s: col, sw: w, lc: 1 });
  }
  function house(x, y, s, col) { /* tiny house, (x,y) = bottom center */
    return Po([[x - s, y], [x - s, y - s], [x, y - s * 1.8], [x + s, y - s], [x + s, y]], { f: col || C.txt, s: C.ink, sw: 1 });
  }
  function tree(x, y, s) { return Po([[x, y - s * 2], [x - s, y], [x + s, y]], { f: '#2f9e6b', s: '#1d6e49', sw: 1 }); }
  function axes(x0, y0, x1, y1, ylab, xlab) {
    return Pa('M' + x0 + ' ' + (y1 - 6) + ' V' + y0 + ' H' + (x1 + 6), { s: C.mut, sw: 2 }) +
      (ylab ? T(x0 - 2, y1 - 14, ylab, { a: 'start', s: 13, w: 700 }) : '') +
      (xlab ? T(x1 + 4, y0 + 30, xlab, { a: 'end', s: 13, w: 700 }) : '');
  }
  function sig(z) { return 1 / (1 + Math.exp(-z)); }

  /* =================== Unit 1 =================== */
  reg('map-types', 1, 'Thematic map types', function () {
    var W = 640, H = 486, out = '', k, r, c, i;
    var off = [[[6, 10], [0, 2], [-4, 8], [-10, 14]], [[0, 0], [6, -4], [-6, 6], [-2, 0]], [[12, -6], [2, 4], [8, -2], [-14, -10]]];
    var vals = [[12, 28, 45], [20, 60, 35]];
    var P = [[15, 12, 'Choropleth map', 'Shades show a rate. Darker = higher.'], [330, 12, 'Dot density map', 'Each dot stands for a set number of things.'],
      [15, 248, 'Graduated symbol map', 'A bigger symbol = a bigger amount.'], [330, 248, 'Isoline map', 'Lines connect places with the same value.']];
    function V(ox, oy, r, c) { return [ox + c * 80 + off[r][c][0], oy + r * 70 + off[r][c][1]]; }
    function quad(ox, oy, r, c) { return [V(ox, oy, r, c), V(ox, oy, r, c + 1), V(ox, oy, r + 1, c + 1), V(ox, oy, r + 1, c)]; }
    function outline(ox, oy) { return [V(ox, oy, 0, 0), V(ox, oy, 0, 1), V(ox, oy, 0, 2), V(ox, oy, 0, 3), V(ox, oy, 1, 3), V(ox, oy, 2, 3), V(ox, oy, 2, 2), V(ox, oy, 2, 1), V(ox, oy, 2, 0), V(ox, oy, 1, 0)]; }
    var rnd = rng(11);
    for (k = 0; k < 4; k++) {
      var px = P[k][0], py = P[k][1], ox = px + 27, oy = py + 16;
      out += panel(px, py, 295, 228);
      out += Po(outline(ox, oy), { f: C.card2 });
      for (r = 0; r < 2; r++) for (c = 0; c < 3; c++) {
        var q = quad(ox, oy, r, c), v = vals[r][c];
        if (k === 0) out += Po(q, { f: C.pur, fo: v < 20 ? 0.18 : v < 35 ? 0.42 : v < 50 ? 0.68 : 0.95, s: C.ink, sw: 2 });
        else out += Po(q, { s: C.line, sw: 1.2 });
        if (k === 1) {
          var n = Math.round(v / 2);
          for (i = 0; i < n; i++) {
            var u = 0.12 + 0.76 * rnd(), w = 0.12 + 0.76 * rnd();
            var x = (1 - w) * ((1 - u) * q[0][0] + u * q[1][0]) + w * ((1 - u) * q[3][0] + u * q[2][0]);
            var y = (1 - w) * ((1 - u) * q[0][1] + u * q[1][1]) + w * ((1 - u) * q[3][1] + u * q[2][1]);
            out += Ci(x, y, 2.7, { f: C.yel });
          }
        }
        if (k === 2) {
          var cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
          out += Ci(cx, cy, 2.4 * Math.sqrt(v), { f: C.blu, fo: 0.5, s: C.blu, sw: 1.8 });
        }
      }
      if (k === 3) {
        out += '<clipPath id="hg-mt-clip"><path d="' + pd(outline(ox, oy)) + 'Z"/></clipPath>';
        var ex = ox + 130, ey = oy + 72, lev = [15, 30, 45];
        for (i = 0; i < lev.length; i++) {
          var f = Math.sqrt(2 * Math.log(60 / lev[i]));
          out += El(ex, ey, 60 * f, 38 * f, { s: C.grn, sw: 2, clip: 'hg-mt-clip' });
          out += T(ex + 60 * f * 0.7071, ey - 38 * f * 0.7071 + 4, String(lev[i]), { s: 12, w: 800, c: C.grn, halo: C.card2 });
        }
        out += Ci(ex, ey, 3.5, { f: C.grn }) + T(ex, ey + 17, '60', { s: 12, w: 800, c: C.grn, halo: C.card2 });
      }
      out += Po(outline(ox, oy), { s: C.mut, sw: 1.6 });
      out += cap(px + 147, py + 190, P[k][2], [P[k][3]], 44);
    }
    return svg(W, H, 'Four thematic maps of the same made-up region: choropleth, dot density, graduated symbol, and isoline', out);
  });

  reg('map-scale', 1, 'Map scale: large vs small', function () {
    var W = 680, H = 400, out = '', lx = 15, ly = 12, rx = 350, ry = 12, i, j;
    out += panel(lx, ly, 315, 270) + panel(rx, ry, 315, 270);
    /* large scale: a neighborhood */
    out += Rc(lx + 8, ly + 8, 299, 254, { f: '#1f2a3f', r: 8 });
    out += Rc(lx + 8, ly + 92, 299, 14, { f: '#3c4272' }) + Rc(lx + 8, ly + 186, 299, 14, { f: '#3c4272' });
    out += Rc(lx + 100, ly + 8, 14, 254, { f: '#3c4272' }) + Rc(lx + 210, ly + 8, 14, 254, { f: '#3c4272' });
    var bx = [[lx + 12, lx + 96], [lx + 118, lx + 206], [lx + 228, lx + 303]], by = [[ly + 12, ly + 88], [ly + 110, ly + 182], [ly + 204, ly + 258]];
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
      var x0 = bx[j][0], x1 = bx[j][1], y0 = by[i][0], y1 = by[i][1];
      if (i === 0 && j === 2) { out += Rc(x0, y0, x1 - x0, y1 - y0, { f: C.grn, fo: 0.28, r: 4 }); out += Ci(x0 + 18, y0 + 20, 8, { f: '#2f9e6b' }) + Ci(x0 + 56, y0 + 16, 9, { f: '#2f9e6b' }) + Ci(x0 + 36, y0 + 50, 8, { f: '#2f9e6b' }) + T((x0 + x1) / 2 + 12, y1 - 8, 'Park', { s: 12, w: 700, c: C.white }); continue; }
      if (i === 1 && j === 1) { out += Rc(x0 + 4, y0 + 6, x1 - x0 - 8, y1 - y0 - 12, { f: C.org, fo: 0.35, s: C.org, r: 4 }) + T((x0 + x1) / 2, (y0 + y1) / 2 + 4, 'School', { s: 12.5, w: 800, c: C.white }); continue; }
      if (i === 2 && j === 0) continue;
      for (var hx = x0 + 3; hx + 16 <= x1; hx += 22) for (var hy = y0 + 3; hy + 14 <= y1; hy += 21) out += Rc(hx, hy, 16, 14, { f: C.card2, s: C.mut, sw: 0.8, r: 2 });
    }
    out += T(lx + 160, ly + 103, 'Main St', { s: 12, w: 700, c: C.white });
    out += Rc(lx + 16, ly + 210, 80, 46, { f: 'rgba(15,17,38,.9)', r: 6 });
    out += Pa('M' + (lx + 24) + ' ' + (ly + 224) + ' V' + (ly + 230) + ' H' + (lx + 84) + ' V' + (ly + 224), { s: C.white, sw: 2 });
    out += T(lx + 54, ly + 246, '200 m', { s: 12, w: 700 });
    out += pill(lx + 258, ly + 238, '1 : 5,000', { c: C.yel });
    /* small scale: a continent */
    out += Rc(rx + 8, ry + 8, 299, 254, { f: '#16284a', r: 8 });
    var land = [[40, 60], [110, 28], [190, 40], [262, 30], [292, 90], [270, 150], [286, 210], [220, 250], [150, 236], [90, 250], [40, 200], [24, 130]];
    var lp = []; for (i = 0; i < land.length; i++) lp.push([rx + land[i][0], ry + land[i][1]]);
    out += '<clipPath id="hg-ms-clip"><path d="' + smooth(lp, true) + '"/></clipPath>';
    out += Pa(smooth(lp, true), { f: C.grn, fo: 0.3, s: C.grn, sw: 1.5 });
    var bl = [[[100, 0], [130, 120], [90, 270]], [[130, 120], [215, 135], [310, 200]], [[200, 0], [190, 90], [215, 135]]];
    for (i = 0; i < bl.length; i++) { var bp = []; for (j = 0; j < bl[i].length; j++) bp.push([rx + bl[i][j][0], ry + bl[i][j][1]]); out += Pa(smooth(bp, false), { s: C.mut2, sw: 1.3, dash: '5 4', clip: 'hg-ms-clip' }); }
    var cities = [[70, 120], [205, 185], [240, 80], [150, 70], [110, 200]];
    for (i = 0; i < cities.length; i++) out += Ci(rx + cities[i][0], ry + cities[i][1], i === 0 ? 5 : 3.5, { f: C.white });
    out += Rc(rx + 176, ry + 160, 12, 10, { s: C.yel, sw: 2 });
    out += Ln(rx + 182, ry + 170, rx + 200, ry + 196, { c: C.yel, w: 1.5 }) + pill(rx + 218, ry + 210, 'The neighborhood\nis in this box', { c: C.yel, s: 12 });
    out += Rc(rx + 16, ry + 210, 92, 46, { f: 'rgba(15,17,38,.9)', r: 6 });
    out += Pa('M' + (rx + 24) + ' ' + (ry + 224) + ' V' + (ry + 230) + ' H' + (rx + 100) + ' V' + (ry + 224), { s: C.white, sw: 2 });
    out += T(rx + 62, ry + 246, '1,000 km', { s: 12, w: 700 });
    out += pill(rx + 248, ry + 32, '1 : 20,000,000', { c: C.yel });
    out += cap(lx + 157, 304, 'Large-scale map', ['Zoomed in: a small area with lots of detail.', '1/5,000 is a large fraction, so it is “large scale.”'], 54);
    out += cap(rx + 157, 304, 'Small-scale map', ['Zoomed out: a big area with little detail.', '1/20,000,000 is a tiny fraction, so it is “small scale.”'], 54);
    return svg(W, H, 'The same place at large scale (a zoomed-in neighborhood) and small scale (a zoomed-out continent)', out);
  });

  reg('projections', 1, 'Map projections', function () {
    var W = 740, H = 380, out = '', i, j;
    var RX = [1, 0.9986, 0.9954, 0.99, 0.9822, 0.973, 0.96, 0.9427, 0.9216, 0.8962, 0.8679, 0.835, 0.7986, 0.7597, 0.7186, 0.6732, 0.6213, 0.5722, 0.5322];
    var RY = [0, 0.062, 0.124, 0.186, 0.248, 0.31, 0.372, 0.434, 0.4958, 0.5571, 0.6176, 0.6769, 0.7346, 0.7903, 0.8435, 0.8936, 0.9394, 0.9761, 1];
    var DEG = Math.PI / 180;
    function merc(l, p) { p = Math.max(-84 * DEG, Math.min(84 * DEG, p)); return [l, Math.log(Math.tan(Math.PI / 4 + p / 2))]; }
    function moll(l, p) {
      var t;
      if (Math.abs(p) > 1.5707) t = p > 0 ? Math.PI / 2 : -Math.PI / 2;
      else { t = p; var tg = Math.PI * Math.sin(p); for (var k = 0; k < 40; k++) { var dd = 2 + 2 * Math.cos(2 * t); if (dd < 1e-9) break; t -= (2 * t + Math.sin(2 * t) - tg) / dd; } }
      return [2 * Math.SQRT2 / Math.PI * l * Math.cos(t), Math.SQRT2 * Math.sin(t)];
    }
    function rob(l, p) {
      var d = Math.abs(p) / DEG, k = Math.min(17, Math.floor(d / 5)), f = (d - 5 * k) / 5;
      var X = RX[k] + (RX[k + 1] - RX[k]) * f, Y = RY[k] + (RY[k + 1] - RY[k]) * f;
      return [0.8487 * X * l, 1.3523 * Y * (p < 0 ? -1 : 1)];
    }
    var green = [[83, -35], [82, -20], [76, -18], [70, -22], [65, -38], [60, -44], [62, -50], [68, -53], [76, -68], [78, -72], [82, -60]];
    var afr = [[37, 10], [32, 32], [12, 44], [11, 51], [-1, 42], [-15, 40], [-26, 33], [-34, 26], [-34, 18], [-17, 12], [-5, 12], [4, 9], [5, -5], [4, -8], [15, -17], [21, -17], [28, -13], [35, -6]];
    var defs = [
      [merc, 125, 'Mercator', ['Keeps shapes and compass directions, so it is great for sailing.', 'Sizes swell near the poles: Greenland looks as big as Africa, which is really about 14 times bigger.'], 84, 200],
      [moll, 370, 'Equal-area (Mollweide)', ['Keeps true sizes. Shapes get squished and stretched near the edges.', 'Gall-Peters is another equal-area map.'], 90, 220],
      [rob, 615, 'Robinson (compromise)', ['A little of everything is off, but nothing is badly off.', 'Many classroom world maps use it.'], 90, 220]
    ];
    for (var m = 0; m < 3; m++) {
      var F = defs[m][0], cx = defs[m][1], cy = m ? 112 : 108, lim = defs[m][4] * DEG;
      var wid = F(Math.PI, 0)[0] * 2, k = defs[m][5] / wid;
      var S = function (l, p) { var q = F(l, p); return [cx + k * q[0], cy - k * q[1]]; };
      out += panel(cx - 117, 12, 234, 356);
      var ol = [], LA = [];
      for (j = -defs[m][4]; j < defs[m][4]; j += 5) LA.push(j);
      LA.push(defs[m][4]);
      for (j = 0; j < LA.length; j++) ol.push(S(Math.PI, LA[j] * DEG));
      for (j = LA.length - 1; j >= 0; j--) ol.push(S(-Math.PI, LA[j] * DEG));
      out += Po(ol, { f: '#16284a', s: C.mut, sw: 1.5 });
      for (i = -180; i <= 180; i += 30) { var mp = []; for (j = 0; j < LA.length; j++) mp.push(S(i * DEG, LA[j] * DEG)); out += PL(mp, { s: C.line, sw: 1 }); }
      var pars = [-60, -30, 0, 30, 60];
      for (j = 0; j < pars.length; j++) { var pp = []; for (i = -180; i <= 180; i += 10) pp.push(S(i * DEG, pars[j] * DEG)); out += PL(pp, { s: C.line, sw: 1 }); }
      var lands = [green, afr], cols = [C.pur, C.grn];
      for (var L = 0; L < 2; L++) {
        var lp = [], sx = 0, sy = 0;
        for (i = 0; i < lands[L].length; i++) { var q2 = S(lands[L][i][1] * DEG, Math.min(lands[L][i][0], defs[m][4]) * DEG); lp.push(q2); sx += q2[0]; sy += q2[1]; }
        out += Po(lp, { f: cols[L], fo: 0.6, s: cols[L], sw: 1.2 });
        sx /= lands[L].length; sy /= lands[L].length;
        if (L === 0) { var minx = 1e9; for (i = 0; i < lp.length; i++) minx = Math.min(minx, lp[i][0]); out += T(minx - 4, sy + 4, 'Greenland', { a: 'end', s: 12, w: 700, c: C.white, halo: '#16284a' }); }
        else out += T(sx, sy + 4, 'Africa', { s: 12, w: 800, c: C.white, halo: C.ink });
      }
      var tl = [0, 30, 60], rr = 9 * DEG;
      for (j = 0; j < 3; j++) {
        var tp = [], p0 = tl[j] * DEG, l0 = 135 * DEG;
        for (i = 0; i < 24; i++) { var t = i * Math.PI / 12; tp.push(S(l0 + rr * Math.cos(t) / Math.cos(p0), p0 + rr * Math.sin(t))); }
        out += Po(tp, { f: C.yel, fo: 0.55, s: C.yel, sw: 1.2 });
      }
      out += cap(cx, 222, defs[m][2], defs[m][3], 33);
    }
    return svg(W, H, 'Mercator, equal-area, and Robinson projections compared, with Greenland, Africa, and same-size circles showing distortion', out);
  });

  reg('distance-decay', 1, 'Distance decay', function () {
    var W = 640, H = 384, out = '', x0 = 70, x1 = 600, yb = 290, yt = 50, i;
    function X(d) { return x0 + d * (x1 - x0) / 10; } function Y(v) { return yb - v * (yb - yt) / 100; }
    out += Rc(x0, yt, x1 - x0, yb - yt, { f: C.card, r: 6 });
    out += axes(x0, yb, x1, yt, 'Amount of interaction (trips, calls, trade)', 'Distance from home →');
    var a = [], b = [];
    for (i = 0; i <= 100; i++) { var d = i / 10; a.push([X(d), Y(96 / (1 + 0.32 * d * d))]); b.push([X(d), Y(96 / (1 + 0.045 * d * d))]); }
    out += PL(b, { s: C.blu, sw: 2.6, dash: '7 6', lc: 1 });
    out += PL(a, { s: C.pink, sw: 3.2, lc: 1 });
    out += pill(X(2.9), Y(78), 'Lots of interaction with nearby places', { c: C.pink, s: 12.5 });
    out += pill(X(7.6), Y(14), 'Little interaction with far places', { c: C.pink, s: 12.5 });
    out += pill(X(7.2), Y(48), 'Faster travel and the internet\nflatten the curve', { c: C.blu, s: 12.5 });
    out += Ln(X(6.5), Y(40), X(6.2), Y(31.5), { c: C.blu });
    out += T(x0 + 4, 348, 'Tobler’s first law: near things are more related than distant things.', { a: 'start', s: 12.5, w: 600, c: C.mut2 });
    out += T(x0 + 4, 368, 'Example: most of your friends live near you.', { a: 'start', s: 12.5, w: 600, c: C.mut2 });
    return svg(W, H, 'Distance decay curve: interaction falls as distance grows; a flatter curve with modern technology', out);
  });

  reg('time-space', 1, 'Time-space compression', function () {
    var W = 680, H = 360, out = '', i;
    var pts = [[60, 200], [215, 105], [292, 125]], names = ['Los Angeles', 'Chicago', 'New York'];
    function draw(px, s, labels, title) {
      var cx = 165, cy = 150, P = [], o = '';
      for (i = 0; i < 3; i++) P.push([px + cx + (pts[i][0] - cx) * s, 12 + cy + (pts[i][1] - cy) * s]);
      o += panel(px, 12, 315, 270);
      o += T(px + 157, 38, title, { s: 14, w: 800, c: C.white });
      o += Ln(P[0][0], P[0][1], P[2][0], P[2][1], { c: C.org, w: 2.5, dash: '6 5' });
      o += Ln(P[1][0], P[1][1], P[2][0], P[2][1], { c: C.blu, w: 2.5, dash: '6 5' });
      for (i = 0; i < 3; i++) o += Ci(P[i][0], P[i][1], 6, { f: C.white, s: C.ink, sw: 2 });
      return { s: o, P: P };
    }
    var A = draw(15, 1, 0, 'Around 1850'), B = draw(350, 0.42, 0, 'Today');
    out += A.s + B.s;
    var P = A.P;
    out += T(P[0][0] - 4, P[0][1] + 22, names[0], { a: 'start', s: 12.5, w: 700 }) + T(P[1][0] - 10, P[1][1] - 8, names[1], { a: 'end', s: 12.5, w: 700 }) + T(P[2][0] - 4, P[2][1] + 32, names[2], { s: 12.5, w: 700 });
    out += pill((P[0][0] + P[2][0]) / 2 + 10, (P[0][1] + P[2][1]) / 2 + 34, 'Months by wagon', { c: C.org });
    out += pill(P[1][0] + 45, P[1][1] - 22, 'Weeks', { c: C.blu });
    P = B.P;
    out += T(P[0][0], P[0][1] + 20, 'LA', { s: 12.5, w: 700 }) + T(P[1][0] - 6, P[1][1] - 10, 'Chicago', { a: 'end', s: 12.5, w: 700 }) + T(P[2][0] + 8, P[2][1] + 4, 'New York', { a: 'start', s: 12.5, w: 700 });
    out += pill(507, 218, 'About 6 hours by plane', { c: C.org }) + pill(507, 250, 'About 2 hours by plane', { c: C.blu });
    out += Ar(340, 150, 362, 150, { c: C.mut, w: 2.5 });
    out += TW(340, 306, 'Time-space compression: faster travel and communication make places feel closer, even though the miles stay the same.', 92, { s: 12.5, w: 600, c: C.txt, lh: 16 });
    return svg(W, H, 'Time-space compression: travel between U.S. cities took weeks or months around 1850 and takes hours today', out);
  });

  reg('regions', 1, 'Types of regions', function () {
    var W = 720, H = 330, out = '', i;
    var xs = [15, 255, 495];
    for (i = 0; i < 3; i++) out += panel(xs[i], 12, 210, 306);
    /* formal */
    var cx = 120, cy = 95;
    out += blob(cx, cy, [62, 70, 58, 66, 60, 72, 64, 58], { f: C.pur, fo: 0.55, s: C.pur, sw: 2.5 });
    for (i = 0; i < 14; i++) { var a = i * 2.4, rr = 12 + (i * 37 % 40); out += Ci(cx + rr * Math.cos(a), cy + rr * Math.sin(a) * 0.8, 3, { f: C.white }); }
    out += pill(cx, cy + 82, 'Same trait everywhere', { c: C.pur, s: 12 });
    out += cap(120, 212, 'Formal (uniform)', ['One trait shared across the area, with a clear border.', 'Examples: a country, the Corn Belt.'], 30);
    /* functional */
    cx = 360;
    for (i = 3; i >= 1; i--) out += Ci(cx, cy, i * 24, { f: C.blu, fo: 0.1 + 0.12 * (4 - i) });
    for (i = 0; i < 9; i++) { var a2 = i * 0.7 + 0.3, r2 = 34 + (i * 23 % 40); var px = cx + r2 * Math.cos(a2), py = cy + r2 * Math.sin(a2) * 0.9; out += Ln(cx, cy, px, py, { c: C.blu, w: 1.3 }) + Ci(px, py, 3.5, { f: C.white }); }
    out += Ci(cx, cy, 9, { f: C.yel, s: C.ink, sw: 2 }) + T(cx, cy - 14, 'Node', { s: 12.5, w: 800, c: C.yel, halo: C.card });
    out += pill(cx, cy + 82, 'Linked to a center', { c: C.blu, s: 12 });
    out += cap(360, 212, 'Functional (nodal)', ['Built around a node and its connections; weaker farther out.', 'Examples: a TV station’s area, a pizza delivery zone.'], 30);
    /* perceptual */
    cx = 600;
    out += blob(cx - 8, cy, [52, 60, 48, 56, 50, 62], { f: C.org, fo: 0.18, s: C.org, sw: 2, dash: '6 5' });
    out += blob(cx + 10, cy + 4, [56, 46, 60, 50, 58, 48], { f: C.pink, fo: 0.18, s: C.pink, sw: 2, dash: '6 5' }, 0.6);
    out += blob(cx, cy - 6, [44, 58, 50, 62, 46, 54], { f: C.grn, fo: 0.16, s: C.grn, sw: 2, dash: '6 5' }, 1.2);
    out += T(cx, cy + 5, '“The South”', { s: 13, w: 800, c: C.white, halo: C.card });
    out += pill(cx, cy + 82, 'Each person draws it differently', { c: C.org, s: 12 });
    out += cap(600, 212, 'Perceptual (vernacular)', ['Exists in people’s minds; borders differ from person to person.', 'Examples: the South, the Midwest.'], 30);
    return svg(W, H, 'Formal, functional, and perceptual regions', out);
  });

  reg('scales-analysis', 1, 'Scales of analysis', function () {
    var W = 720, H = 346, out = '', r, c;
    function shade(v) { return 0.12 + 0.85 * Math.max(0, Math.min(1, (v - 35) / 65)); }
    var xs = [15, 255, 495];
    for (var k = 0; k < 3; k++) out += panel(xs[k], 12, 210, 280);
    var world = [[60, 72, 91, 88, 55, 48], [64, 85, 93, 79, 52, 40], [70, 66, 58, 74, 45, 62], [57, 61, 50, 68, 80, 77]];
    var gx = 21, gy = 30, gs = 33;
    for (r = 0; r < 4; r++) for (c = 0; c < 6; c++) out += Rc(gx + c * gs, gy + r * gs, gs - 2, gs - 2, { f: C.blu, fo: shade(world[r][c]), r: 3 });
    out += Rc(gx + gs, gy + gs, gs - 2, gs - 2, { s: C.yel, sw: 3, r: 3 });
    out += pill(120, 186, 'This country: 85%', { c: C.yel, s: 12.5 });
    var nat = [[92, 88, 70], [95, 81, 86]], nx = 270, ny = 40, ns = 60;
    for (r = 0; r < 2; r++) for (c = 0; c < 3; c++) { out += Rc(nx + c * ns, ny + r * ns, ns - 3, ns - 3, { f: C.blu, fo: shade(nat[r][c]), r: 5 }); out += T(nx + c * ns + 28, ny + r * ns + 34, nat[r][c] + '%', { s: 13, w: 800, c: C.white, halo: C.ink }); }
    out += Rc(nx + 2 * ns, ny, ns - 3, ns - 3, { s: C.yel, sw: 3, r: 5 });
    out += Pa('M' + (gx + 2 * gs - 2) + ' ' + (gy + gs) + ' L' + nx + ' ' + ny + ' M' + (gx + 2 * gs - 2) + ' ' + (gy + 2 * gs - 2) + ' L' + nx + ' ' + (ny + 2 * ns - 3), { s: C.yel, sw: 1.2, dash: '4 4', op: 0.7 });
    var loc = [[95, 88, 72, 60], [90, 76, 58, 45], [85, 70, 52, 40], [99, 80, 64, 48]], lx = 506, ly = 30, ls = 47;
    for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) { out += Rc(lx + c * ls, ly + r * ls, ls - 3, ls - 3, { f: C.blu, fo: shade(loc[r][c]), r: 4 }); out += T(lx + c * ls + 22, ly + r * ls + 27, loc[r][c] + '', { s: 12.5, w: 800, c: C.white, halo: C.ink }); }
    out += Pa('M' + (nx + 3 * ns - 3) + ' ' + ny + ' L' + lx + ' ' + ly + ' M' + (nx + 3 * ns - 3) + ' ' + (ny + ns - 3) + ' L' + lx + ' ' + (ly + 4 * ls - 3), { s: C.yel, sw: 1.2, dash: '4 4', op: 0.7 });
    out += cap(120, 232, 'Global scale', ['The country looks fine: 85% of homes are online.'], 30);
    out += cap(360, 232, 'National scale', ['States differ: from 70% to 95%.'], 30);
    out += cap(600, 232, 'Local scale', ['Neighborhoods differ even more: from 40% to 99%.'], 30);
    out += T(360, 334, 'Same data (made up), three scales, three different stories.', { s: 12.5, w: 700, c: C.yel });
    out += T(360, 312, 'Map data: share of homes with internet.', { s: 12.5, w: 600, c: C.mut2 });
    return svg(W, H, 'The same internet-access data shown at global, national, and local scales', out);
  });

  /* horizontal legend: items [color, label, 'line' | 'dash' | 'fill' | 'dot'] */
  function hleg(x, y, items, o) {
    o = o || {}; var out = '', xx = x, size = o.s || 12.5;
    for (var i = 0; i < items.length; i++) {
      var it = items[i], k = it[2] || 'fill';
      if (k === 'line' || k === 'dash') out += Ln(xx, y - 4, xx + 22, y - 4, { c: it[0], w: 3, dash: k === 'dash' ? '5 4' : null });
      else if (k === 'dot') out += Ci(xx + 8, y - 4, 6, { f: it[0] });
      else out += Rc(xx + 2, y - 11, 16, 14, { f: it[0], fo: 0.6, s: it[0], sw: 1, r: 3 });
      out += T(xx + 28, y, it[1], { a: 'start', s: size, w: 600 });
      xx += 28 + tw(it[1], size, 600) + 20;
    }
    return out;
  }

  /* =================== Unit 2 =================== */
  function dtmCBR(x) { return 11 + 29 * (1 - sig((x - 2.9) * 3.2)) - 3 * sig((x - 4.5) * 6); }
  function dtmCDR(x) { return 11 + 28 * (1 - sig((x - 1.6) * 3.4)) + 2.2 * sig((x - 4.5) * 6) + 3 * Math.sin(x * Math.PI * 5) * (1 - sig((x - 0.85) * 14)); }
  function dtmPop(n) { /* exponential growth from the natural increase: P' = rP */
    var out = [], I = 0, dx = 5 / n;
    for (var i = 0; i <= n; i++) { var x = i * dx; if (i) I += (dtmCBR(x - dx / 2) - dtmCDR(x - dx / 2)) * dx; out.push(Math.exp(0.06 * I)); }
    return out;
  }
  reg('dtm', 2, 'Demographic Transition Model', function () {
    var W = 720, H = 400, out = '', x0 = 72, x1 = 652, yT = 74, yB = 318, i, n = 200;
    function X(x) { return x0 + x * (x1 - x0) / 5; } function Y(v) { return yB - v * (yB - yT) / 45; }
    var names = ['High stationary', 'Early expanding', 'Late expanding', 'Low stationary', 'Declining'];
    for (i = 0; i < 5; i++) {
      out += Rc(X(i) + 1, yT - 2, X(1) - X(0) - 2, yB - yT + 2, { f: i % 2 ? C.card2 : C.card });
      out += T(X(i + 0.5), 32, 'Stage ' + (i + 1), { s: 13.5, w: 800, c: C.white });
      out += T(X(i + 0.5), 50, names[i], { s: 12, w: 600, c: C.mut2 });
    }
    for (i = 0; i <= 40; i += 10) out += T(x0 - 8, Y(i) + 4, String(i), { a: 'end', s: 12, w: 600, c: C.mut }) + Ln(x0, Y(i), x1, Y(i), { c: C.line, w: 0.8, op: 0.6 });
    out += Pa('M' + x0 + ' ' + yT + ' V' + yB + ' H' + x1, { s: C.mut, sw: 2 });
    out += T(24, (yT + yB) / 2, 'Births and deaths per 1,000 people', { s: 12.5, w: 700, rot: -90 });
    out += T(W - 30, (yT + yB) / 2, 'Total population', { s: 12.5, w: 700, c: C.grn, rot: 90 });
    var b = [], d = [], xc = 4.4;
    for (i = 0; i <= n; i++) { var x = 5 * i / n; b.push([X(x), Y(dtmCBR(x))]); d.push([X(x), Y(dtmCDR(x))]); }
    for (x = 4; x < 5; x += 0.002) if (dtmCDR(x) > dtmCBR(x)) { xc = x; break; }
    var gi = [], gd = [];
    for (x = 0.9; x <= xc; x += 0.02) gi.push([X(x), Y(dtmCBR(x))]);
    for (x = xc; x >= 0.9; x -= 0.02) gi.push([X(x), Y(dtmCDR(x))]);
    for (x = xc; x <= 5; x += 0.02) gd.push([X(x), Y(dtmCDR(x))]);
    for (x = 5; x >= xc; x -= 0.02) gd.push([X(x), Y(dtmCBR(x))]);
    out += Po(gi, { f: C.grn, fo: 0.16 }) + Po(gd, { f: C.pink, fo: 0.3 });
    var P = dtmPop(n), pmin = Math.min.apply(null, P), pmax = Math.max.apply(null, P), pp = [];
    for (i = 0; i <= n; i++) pp.push([X(5 * i / n), yB - 14 - (P[i] - pmin) / (pmax - pmin) * (yB - yT - 40)]);
    out += PL(pp, { s: C.grn, sw: 3.4, lc: 1 });
    out += PL(d, { s: C.blu, sw: 3, lc: 1 }) + PL(b, { s: C.pink, sw: 3, lc: 1 });
    out += T(X(2.45), Y(23), 'Natural increase', { s: 12.5, w: 800, c: C.grn, halo: C.card });
    out += T(X(4.5), Y(4.2), 'Natural decrease', { s: 12, w: 700, c: C.pink });
    out += hleg(x0, 352, [[C.pink, 'Crude birth rate (CBR)', 'line'], [C.blu, 'Crude death rate (CDR)', 'line'], [C.grn, 'Total population', 'line']]);
    out += hleg(x0, 378, [[C.grn, 'Births > deaths: growth'], [C.pink, 'Deaths > births: shrinking']]);
    return svg(W, H, 'Demographic Transition Model: five stages with birth rate, death rate, and total population', out);
  });

  function pyramid(id, name, M, F, note, label) {
    reg(id, 2, name, function () {
      var W = 640, H = 466, out = '', i, sum = 0;
      for (i = 0; i < 17; i++) sum += M[i] + F[i];
      var m = [], f = [], mx = 0;
      for (i = 0; i < 17; i++) { m.push(M[i] * 100 / sum); f.push(F[i] * 100 / sum); mx = Math.max(mx, m[i], f[i]); }
      var step = mx > 6 ? 2 : 1, top = Math.ceil(mx / step) * step;
      var cx = 320, gap = 30, half = 240, y0 = 40, bh = 16, bg = 2;
      function XL(v) { return cx - gap - v * half / top; } function XR(v) { return cx + gap + v * half / top; }
      out += T(XL(top / 2), 26, 'Males', { s: 13.5, w: 800, c: C.blu }) + T(XR(top / 2), 26, 'Females', { s: 13.5, w: 800, c: C.pink });
      for (var v = 0; v <= top; v += step) {
        out += Ln(XL(v), y0 - 4, XL(v), y0 + 17 * (bh + bg), { c: C.line, w: 0.8 }) + Ln(XR(v), y0 - 4, XR(v), y0 + 17 * (bh + bg), { c: C.line, w: 0.8 });
        out += T(XL(v), y0 + 17 * (bh + bg) + 16, String(v), { s: 12, w: 600, c: C.mut }) + T(XR(v), y0 + 17 * (bh + bg) + 16, String(v), { s: 12, w: 600, c: C.mut });
      }
      var ages = ['0–4', '5–9', '10–14', '15–19', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64', '65–69', '70–74', '75–79', '80+'];
      for (i = 0; i < 17; i++) {
        var y = y0 + (16 - i) * (bh + bg);
        out += Rc(XL(m[i]), y, XL(0) - XL(m[i]), bh, { f: C.blu, fo: 0.8, r: 2 });
        out += Rc(XR(0), y, XR(f[i]) - XR(0), bh, { f: C.pink, fo: 0.8, r: 2 });
        out += T(cx, y + 12.5, ages[i], { s: 12, w: 700, c: C.txt });
      }
      var yb = y0 + 17 * (bh + bg);
      out += T(cx, yb + 36, 'Percent of the total population', { s: 12.5, w: 700, c: C.mut2 });
      out += Rc(20, yb + 48, 600, H - yb - 58, { f: C.card, r: 10 });
      out += TW(36, yb + 70, note, 88, { a: 'start', s: 12.5, w: 600, lh: 16 });
      return svg(W, H, label, out);
    });
  }
  pyramid('pyramid-expansive', 'Population pyramid: expansive',
    [8.6, 7.6, 6.7, 5.8, 4.9, 4.1, 3.4, 2.8, 2.3, 1.9, 1.5, 1.2, 0.9, 0.7, 0.5, 0.3, 0.2],
    [8.4, 7.4, 6.5, 5.7, 4.9, 4.1, 3.4, 2.8, 2.3, 1.9, 1.6, 1.3, 1.0, 0.8, 0.6, 0.4, 0.3],
    'Wide base: a high birth rate and lots of children. Narrow top: fewer people reach old age. The population is young and growing fast (DTM Stage 2). Looks like: Niger, Uganda.',
    'Expansive population pyramid with a wide base and narrow top');
  pyramid('pyramid-stationary', 'Population pyramid: stationary',
    [3.0, 3.0, 3.1, 3.1, 3.2, 3.2, 3.2, 3.1, 3.1, 3.1, 3.0, 3.0, 2.9, 2.7, 2.4, 1.9, 2.0],
    [2.9, 2.9, 3.0, 3.0, 3.1, 3.1, 3.1, 3.1, 3.1, 3.1, 3.0, 3.0, 3.0, 2.9, 2.6, 2.2, 3.2],
    'Straight sides: bars stay about the same size until old age. Low birth and death rates mean little growth (DTM Stage 4). Looks like: Sweden, and roughly the United States.',
    'Stationary population pyramid with nearly straight sides');
  pyramid('pyramid-constrictive', 'Population pyramid: constrictive',
    [1.9, 2.0, 2.2, 2.3, 2.4, 2.5, 2.6, 2.9, 3.2, 3.7, 3.6, 3.2, 3.0, 3.1, 3.6, 2.8, 3.5],
    [1.8, 1.9, 2.1, 2.2, 2.3, 2.4, 2.5, 2.8, 3.1, 3.6, 3.6, 3.2, 3.1, 3.3, 4.0, 3.4, 6.3],
    'Narrow base: fewer babies now than in the past. Big older groups, with more women than men at the top (women live longer). Aging and shrinking (DTM Stage 5). Looks like: Japan, Italy.',
    'Constrictive population pyramid with a narrow base and large older age groups');

  reg('malthus', 2, 'Malthusian theory', function () {
    var W = 640, H = 380, out = '', x0 = 70, x1 = 600, yB = 290, yT = 46, i;
    function X(t) { return x0 + t * (x1 - x0) / 4; } function Y(v) { return yB - v * (yB - yT) / 16; }
    out += Rc(x0, yT, x1 - x0, yB - yT, { f: C.card, r: 6 });
    out += axes(x0, yB, x1, yT, 'Amount (people, or food to feed them)', '');
    var pop = [], food = [], sh = [];
    for (i = 0; i <= 100; i++) { var t = i / 25; pop.push([X(t), Y(Math.pow(2, t))]); food.push([X(t), Y(2 + t)]); }
    for (t = 2; t <= 4.001; t += 0.05) sh.push([X(t), Y(Math.pow(2, t))]);
    for (t = 4; t >= 1.999; t -= 0.05) sh.push([X(t), Y(2 + t)]);
    out += Po(sh, { f: C.pink, fo: 0.2 });
    for (i = 0; i <= 4; i++) out += T(X(i), yB + 18, 'Year ' + (i * 25), { s: 12, w: 600, c: C.mut });
    out += PL(food, { s: C.grn, sw: 3.2, lc: 1 }) + PL(pop, { s: C.pink, sw: 3.2, lc: 1 });
    for (i = 0; i <= 4; i++) { out += Ci(X(i), Y(Math.pow(2, i)), 4, { f: C.pink }) + Ci(X(i), Y(2 + i), 4, { f: C.grn }); }
    out += Ci(X(2), Y(4), 8, { s: C.yel, sw: 2.5 });
    out += pill(X(2) - 70, Y(4) - 44, 'Crisis point', { c: C.yel });
    out += Ln(X(2) - 40, Y(4) - 34, X(2) - 6, Y(4) - 6, { c: C.yel });
    out += T(X(3.5), Y(15.2), 'Population: 1, 2, 4, 8, 16', { a: 'end', s: 12.5, w: 800, c: C.pink });
    out += T(X(3.5), Y(15.2) + 16, '(grows geometrically)', { a: 'end', s: 12, w: 600, c: C.pink });
    out += T(X(4) - 4, Y(6) + 30, 'Food: 2, 3, 4, 5, 6', { a: 'end', s: 12.5, w: 800, c: C.grn }) + T(X(4) - 4, Y(6) + 46, '(grows arithmetically)', { a: 'end', s: 12, w: 600, c: C.grn });
    out += pill(X(3.12), Y(7.4), 'Not enough food:\nfamine, disease, war', { c: C.pink, s: 12 });
    out += T(X(0.9), Y(4.6), 'Enough food', { s: 12.5, w: 700, c: C.grn });
    out += TW(x0, 336, 'Malthus (1798): population will outgrow food. He did not predict new farm technology (like the Green Revolution); neo-Malthusians still worry about resources.', 90, { a: 'start', s: 12.5, w: 600, c: C.mut2, lh: 16 });
    return svg(W, H, 'Malthusian theory: population grows geometrically while food grows arithmetically until a crisis point', out);
  });

  reg('epi-transition', 2, 'Epidemiological transition', function () {
    var W = 680, H = 412, out = '', i;
    var rows = [
      ['Pestilence and famine', 'Infectious disease, famine, and violence keep death rates very high. Example: the Black Death.', 'DTM Stage 1'],
      ['Receding pandemics', 'Clean water, sewers, and better food cut deaths from cholera and other infections. Death rates fall fast.', 'DTM Stage 2'],
      ['Degenerative and human-created diseases', 'People live longer, so heart disease and cancer become the top causes of death.', 'DTM Stage 3'],
      ['Delayed degenerative diseases', 'Medicine (heart surgery, cancer treatment) pushes those diseases later in life. Life expectancy rises.', 'DTM Stage 4'],
      ['Reemergence of infectious diseases', 'Germs resist antibiotics, travel spreads disease fast, and poverty lets old diseases return. Examples: tuberculosis, COVID-19.', 'Possible Stage 5']
    ];
    var cols = [C.red, C.org, C.yel, C.grn, C.pur];
    for (i = 0; i < 5; i++) {
      var y = 12 + i * 78;
      out += Rc(15, y, 650, 70, { f: C.card, r: 10 }) + Rc(15, y, 6, 70, { f: cols[i] });
      out += badge(48, y + 35, String(i + 1), cols[i], 15);
      out += T(76, y + 23, rows[i][0], { a: 'start', s: 14, w: 800, c: C.white });
      out += TW(76, y + 42, rows[i][1], 78, { a: 'start', s: 12.5, w: 500, c: C.txt, lh: 15 });
      out += pill(600, y + 22, rows[i][2], { c: cols[i], s: 12 });
    }
    return svg(W, H, 'The five stages of the epidemiological transition, from pestilence and famine to the reemergence of infectious diseases', out);
  });

  reg('push-pull', 2, 'Push and pull factors (Ravenstein, Lee)', function () {
    var W = 720, H = 390, out = '';
    out += Rc(15, 60, 190, 250, { f: C.pink, fo: 0.12, s: C.pink, sw: 2, r: 14 });
    out += Rc(515, 60, 190, 250, { f: C.grn, fo: 0.12, s: C.grn, sw: 2, r: 14 });
    out += T(110, 88, 'Origin', { s: 16, w: 800, c: C.white }) + T(110, 108, 'Push factors', { s: 13, w: 700, c: C.pink });
    out += T(610, 88, 'Destination', { s: 16, w: 800, c: C.white }) + T(610, 108, 'Pull factors', { s: 13, w: 700, c: C.grn });
    var pu = ['War or persecution', 'No jobs, low pay', 'Drought, floods, disaster', 'Crime, few schools'], pl = ['Jobs, higher pay', 'Safety and freedom', 'Family already there', 'Good schools, services'];
    for (var i = 0; i < 4; i++) {
      out += Ci(34, 138 + i * 38, 4, { f: C.pink }) + T(46, 142 + i * 38, pu[i], { a: 'start', s: 12.5, w: 600 });
      out += Ci(534, 138 + i * 38, 4, { f: C.grn }) + T(546, 142 + i * 38, pl[i], { a: 'start', s: 12.5, w: 600 });
    }
    out += Ar(212, 170, 506, 170, { c: C.white, w: 3.5, h: 14 });
    out += T(252, 160, 'Migration', { s: 13, w: 800, c: C.white, halo: C.ink });
    /* obstacle: mountains on the path */
    out += Po([[300, 200], [330, 140], [352, 168], [372, 132], [402, 200]], { f: C.mut, fo: 0.6, s: C.mut2, sw: 1.5 });
    out += pill(352, 70, 'Intervening obstacle', { c: C.org });
    out += T(352, 100, 'Something in the way: mountains,', { s: 12, w: 600, c: C.mut2 }) + T(352, 114, 'a border, or the cost of travel', { s: 12, w: 600, c: C.mut2 });
    /* opportunity: a town partway */
    out += ArQ(430, 178, 445, 230, 430, 262, { c: C.yel, w: 2.5 });
    out += house(408, 288, 9, C.yel) + house(430, 290, 11, C.yel) + house(452, 288, 9, C.yel);
    out += pill(400, 322, 'Intervening opportunity', { c: C.yel });
    out += TW(400, 350, 'A good chance along the way (like a job), so the migrant stops there instead', 60, { s: 12, w: 600, c: C.mut2, lh: 14.5 });
    return svg(W, H, 'Push factors at the origin, pull factors at the destination, with an intervening obstacle and an intervening opportunity', out);
  });

  reg('step-migration', 2, 'Step migration', function () {
    var W = 680, H = 340, out = '', i;
    var labs = ['Village', 'Town', 'City', 'Capital city'], cols = [C.grn, C.yel, C.org, C.pink];
    for (i = 0; i < 4; i++) {
      var x = 18 + i * 162, top = 262 - i * 56;
      out += Rc(x, top, 156, 318 - top, { f: cols[i], fo: 0.18, s: cols[i], sw: 2, r: 8 });
      out += T(x + 78, top + 28, labs[i], { s: 14, w: 800, c: C.white }) + T(x + 78, top + 47, ['Few people, farms', 'A market, a school', 'Factories, many jobs', 'The most jobs and power'][i], { s: 12, w: 600, c: C.mut2 });
      var bx = x + 78, by = top - 4;
      if (i === 0) out += house(bx - 18, by, 8, C.txt) + house(bx + 2, by, 9, C.txt) + house(bx + 22, by, 7, C.txt);
      if (i === 1) for (var k = -2; k <= 2; k++) out += house(bx + k * 20, by, 8 + (k % 2 ? 1 : 0), C.txt);
      if (i === 2) { var hs = [30, 46, 38, 56, 34]; for (k = 0; k < 5; k++) out += Rc(bx - 48 + k * 20, by - hs[k], 16, hs[k], { f: C.card2, s: C.txt, sw: 1.2, r: 2 }); }
      if (i === 3) { var hs2 = [40, 70, 52, 86, 60, 46]; for (k = 0; k < 6; k++) out += Rc(bx - 62 + k * 21, by - hs2[k], 17, hs2[k], { f: C.card2, s: C.txt, sw: 1.2, r: 2 }); out += Pa('M' + (bx + 42) + ' ' + (by - 44) + ' a14 14 0 0 1 28 0Z', { f: C.yel, s: C.ink }); out += Rc(bx + 40, by - 44, 32, 44, { f: C.card2, s: C.txt, sw: 1.2 }); }
      if (i < 3) out += ArQ(x + 120, top - 40, x + 160, top - 90, x + 200, top - 100, { c: C.white, w: 2.2 });
    }
    out += T(18, 30, 'Each move is a short step to a bigger place.', { a: 'start', s: 13.5, w: 700 });
    out += T(18, 50, 'Example: farm village → market town → regional city → Mexico City', { a: 'start', s: 12.5, w: 500, c: C.mut2 });
    return svg(W, H, 'Step migration: a migrant moves from a village to a town to a city to the capital city', out);
  });

  reg('migration-transition', 2, 'Migration transition (Zelinsky)', function () {
    var W = 740, H = 370, out = '', i, x;
    var x0 = 20, cw = 140, yT = 48, yB = 140;
    function X(v) { return x0 + v * cw; } function Y(v) { return yB - v * (yB - yT) / 45; }
    var txt = ['Little long-distance migration. Daily and seasonal moves for food and work.',
      'Population booms. Many move from farms to cities, and many emigrate to other countries.',
      'Rural-to-urban moves slow down. Emigration falls; some immigrants start to arrive.',
      'Mostly city-to-suburb and city-to-city moves. Immigrants arrive from Stage 2 and 3 countries.',
      'Moves within and between cities. Immigrants help fill jobs as the population ages.'];
    var cols = [C.red, C.org, C.yel, C.grn, C.pur];
    for (i = 0; i < 5; i++) {
      out += Rc(X(i) + 2, yT - 6, cw - 4, yB - yT + 10, { f: C.card, r: 6 });
      out += T(X(i + 0.5), 30, 'Stage ' + (i + 1), { s: 13.5, w: 800, c: C.white });
      out += Rc(X(i) + 2, 182, cw - 4, 136, { f: cols[i], fo: 0.12, s: cols[i], sw: 1.5, r: 10 });
      out += TW(X(i + 0.5), 206, txt[i], 19, { s: 12.5, w: 600, lh: 16 });
    }
    var b = [], d = [];
    for (i = 0; i <= 200; i++) { x = i / 40; b.push([X(x), Y(dtmCBR(x))]); d.push([X(x), Y(dtmCDR(x))]); }
    out += PL(d, { s: C.blu, sw: 2.4 }) + PL(b, { s: C.pink, sw: 2.4 });
    out += T(x0 + 4, 168, 'Migration pattern (Zelinsky)', { a: 'start', s: 13, w: 800, c: C.yel });
    out += hleg(x0, 348, [[C.pink, 'Birth rate', 'line'], [C.blu, 'Death rate', 'line']]);
    out += T(W - 20, 348, 'As a country moves through the DTM, its migration changes.', { a: 'end', s: 12.5, w: 600, c: C.mut2 });
    return svg(W, H, 'Zelinsky migration transition lined up with the five stages of the demographic transition', out);
  });

  reg('density-types', 2, 'Three kinds of population density', function () {
    var W = 720, H = 360, out = '', i;
    out += panel(15, 12, 290, 336);
    out += T(160, 40, 'Country X (made up)', { s: 14, w: 800, c: C.white });
    out += blob(160, 150, [100, 92, 104, 86, 98, 108, 90, 96, 102, 94], { f: '#c9a66b', fo: 0.3, s: '#c9a66b', sw: 2, sy: 0.8 });
    out += blob(118, 176, [22, 18, 24, 20, 23, 17], { f: C.grn, fo: 0.85 }) + blob(196, 120, [16, 14, 18, 13, 17, 15], { f: C.grn, fo: 0.85 }, 0.5);
    out += Pa('M70 182 C 110 168, 140 192, 250 150', { s: C.blu, sw: 2.5 });
    out += Rc(30, 246, 16, 14, { f: '#c9a66b', fo: 0.6, r: 3 }) + T(54, 258, 'All land: 100,000 sq km', { a: 'start', s: 12.5, w: 600 });
    out += Rc(30, 270, 16, 14, { f: C.grn, fo: 0.85, r: 3 }) + T(54, 282, 'Arable (farmable): 10,000 sq km', { a: 'start', s: 12.5, w: 600 });
    out += T(30, 310, 'People: 20,000,000', { a: 'start', s: 12.5, w: 700, c: C.white });
    out += T(30, 330, 'Farmers: 4,000,000', { a: 'start', s: 12.5, w: 700, c: C.white });
    var cards = [
      ['Arithmetic density', 'All people ÷ all land', '20,000,000 ÷ 100,000 =', '200 people per sq km', 'Simple crowding. Easy to find, but hides a lot.', C.blu],
      ['Physiological density', 'All people ÷ arable land', '20,000,000 ÷ 10,000 =', '2,000 people per sq km', 'Pressure on farmland. Egypt’s is very high.', C.pink],
      ['Agricultural density', 'Farmers ÷ arable land', '4,000,000 ÷ 10,000 =', '400 farmers per sq km', 'High = farms are small and less mechanized.', C.org]
    ];
    for (i = 0; i < 3; i++) {
      var y = 12 + i * 114;
      out += Rc(320, y, 385, 106, { f: C.card, r: 10 }) + Rc(320, y, 6, 106, { f: cards[i][5] });
      out += T(340, y + 25, cards[i][0], { a: 'start', s: 14.5, w: 800, c: cards[i][5] });
      out += T(690, y + 25, cards[i][1], { a: 'end', s: 12.5, w: 700, c: C.white });
      out += T(340, y + 52, cards[i][2], { a: 'start', s: 13, w: 600 });
      out += T(340 + tw(cards[i][2], 13, 600) + 6, y + 52, cards[i][3], { a: 'start', s: 13, w: 800, c: C.yel });
      out += T(340, y + 80, cards[i][4], { a: 'start', s: 12.5, w: 500, c: C.mut2 });
    }
    return svg(W, H, 'Arithmetic, physiological, and agricultural density worked out for one made-up country', out);
  });

  /* =================== Unit 3 =================== */
  reg('diffusion-types', 3, 'Types of diffusion', function () {
    var W = 720, H = 540, out = '', i, j;
    var P = [[15, 12], [365, 12], [15, 278], [365, 278]];
    for (i = 0; i < 4; i++) out += panel(P[i][0], P[i][1], 340, 256);
    /* relocation */
    var x = 15, y = 12;
    out += blob(x + 80, y + 85, [52, 46, 56, 48, 54, 44], { f: C.grn, fo: 0.2, s: C.grn, sw: 1.5 });
    out += blob(x + 262, y + 85, [50, 56, 46, 52, 48, 54], { f: C.grn, fo: 0.2, s: C.grn, sw: 1.5 }, 0.4);
    var rnd = rng(5);
    for (i = 0; i < 12; i++) out += Ci(x + 52 + rnd() * 56, y + 62 + rnd() * 48, 4, { f: C.pur });
    for (i = 0; i < 4; i++) out += Ci(x + 245 + rnd() * 34, y + 70 + rnd() * 30, 4, { f: C.pur });
    out += ArQ(x + 120, y + 60, x + 171, y + 10, x + 222, y + 60, { c: C.pur, w: 2.5 });
    out += T(x + 171, y + 24, 'People move', { s: 12, w: 700, c: C.pur }) + T(x + 80, y + 152, 'Hearth', { s: 12.5, w: 700 }) + T(x + 262, y + 152, 'New home', { s: 12.5, w: 700 });
    out += cap(x + 170, y + 182, 'Relocation diffusion', ['People move and carry the trait with them.', 'Example: Chinese food came to U.S. cities with Chinese immigrants.'], 50);
    /* contagious */
    x = 365;
    for (i = 3; i >= 1; i--) out += Ci(x + 170, y + 85, i * 24, { s: C.pink, sw: 1.2, dash: '4 4' });
    for (i = 0; i < 13; i++) for (j = 0; j < 6; j++) {
      var dx = (i - 6) * 22, dy = (j - 2.5) * 22, dd = Math.sqrt(dx * dx + dy * dy);
      out += Ci(x + 170 + dx, y + 85 + dy, 4.5, { f: dd < 25 ? C.pink : dd < 49 ? C.pink : dd < 73 ? C.pink : C.mut, fo: dd < 25 ? 1 : dd < 49 ? 0.7 : dd < 73 ? 0.4 : 0.5 });
    }
    out += cap(x + 170, y + 182, 'Contagious diffusion', ['Spreads person to person to everyone nearby, like a ripple.', 'Example: a viral video, the flu.'], 50);
    /* hierarchical */
    x = 15; y = 278;
    var top = [x + 170, y + 22], mids = [[x + 80, y + 70], [x + 170, y + 70], [x + 260, y + 70]];
    for (i = 0; i < 3; i++) {
      out += Ar(top[0], top[1] + 12, mids[i][0], mids[i][1] - 9, { c: C.blu, w: 2 });
      for (j = -1; j <= 1; j += 2) { out += Ar(mids[i][0], mids[i][1] + 8, mids[i][0] + j * 24, mids[i][1] + 40, { c: C.blu, w: 1.6, h: 8 }); out += Ci(mids[i][0] + j * 24, mids[i][1] + 46, 5, { f: C.blu }); }
    }
    for (i = 0; i < 3; i++) out += Ci(mids[i][0], mids[i][1], 8, { f: C.blu });
    out += Ci(top[0], top[1], 12, { f: C.blu, s: C.white, sw: 2 });
    var rx = [[x + 30, y + 40], [x + 300, y + 40], [x + 125, y + 100], [x + 215, y + 104]];
    for (i = 0; i < rx.length; i++) out += Ci(rx[i][0], rx[i][1], 4, { f: C.mut, fo: 0.6 });
    out += T(top[0] + 18, top[1] + 5, 'Big city', { a: 'start', s: 12.5, w: 700 }) + T(x + 30, y + 154, 'Gray dots: nearby places it skips', { a: 'start', s: 12, w: 600, c: C.mut2 });
    out += cap(x + 170, y + 182, 'Hierarchical diffusion', ['Jumps from big or important places down to smaller ones.', 'Example: a new style starts in New York, then reaches small towns.'], 50);
    /* stimulus */
    x = 365;
    function burger(bx, by, patty) {
      return Pa('M' + (bx - 34) + ' ' + by + ' a34 26 0 0 1 68 0Z', { f: '#e0a050' }) + Rc(bx - 36, by + 2, 72, 8, { f: '#6ac46a', r: 4 }) + Rc(bx - 35, by + 11, 70, 13, { f: patty, r: 6 }) + Rc(bx - 34, by + 26, 68, 11, { f: '#e0a050', r: 5 });
    }
    out += burger(x + 80, y + 70, '#7a4a2a') + burger(x + 260, y + 70, '#e0c060');
    out += Ar(x + 128, y + 82, x + 212, y + 82, { c: C.yel, w: 2.5 });
    out += T(x + 170, y + 70, 'Idea spreads', { s: 12, w: 700, c: C.yel });
    out += T(x + 80, y + 132, 'Beef burger', { s: 12.5, w: 700 }) + T(x + 260, y + 132, 'Potato burger', { s: 12.5, w: 700 });
    out += T(x + 80, y + 148, '(United States)', { s: 12, w: 500, c: C.mut2 }) + T(x + 260, y + 148, '(India)', { s: 12, w: 500, c: C.mut2 });
    out += cap(x + 170, y + 182, 'Stimulus diffusion', ['The idea spreads, but people change it to fit their culture.', 'Example: McDonald’s in India sells the McAloo Tikki (no beef).'], 50);
    return svg(W, H, 'Four kinds of diffusion: relocation, contagious, hierarchical, and stimulus', out);
  });

  reg('reverse-hierarchical', 3, 'Reverse hierarchical diffusion', function () {
    var W = 700, H = 340, out = '', i;
    out += panel(15, 12, 420, 316);
    var big = [250, 60], cit = [[160, 150], [340, 150]], tow = [[90, 250], [170, 262], [250, 250], [330, 262], [410, 250]];
    out += T(30, 64, 'Big city', { a: 'start', s: 12.5, w: 700, c: C.mut2 }) + T(30, 154, 'Cities', { a: 'start', s: 12.5, w: 700, c: C.mut2 }) + T(30, 300, 'Small towns', { a: 'start', s: 12.5, w: 700, c: C.mut2 });
    out += Ar(tow[0][0] + 10, tow[0][1] + 4, tow[1][0] - 10, tow[1][1], { c: C.grn, w: 2, h: 8 });
    out += Ar(tow[1][0] + 10, tow[1][1] - 2, tow[2][0] - 10, tow[2][1] + 2, { c: C.grn, w: 2, h: 8 });
    out += Ar(tow[1][0], tow[1][1] - 12, cit[0][0] + 2, cit[0][1] + 16, { c: C.grn, w: 2.4 });
    out += Ar(tow[2][0] + 6, tow[2][1] - 10, cit[1][0] - 8, cit[1][1] + 16, { c: C.grn, w: 2.4 });
    out += Ar(cit[0][0] + 12, cit[0][1] - 12, big[0] - 14, big[1] + 18, { c: C.grn, w: 2.8 });
    out += Ar(cit[1][0] - 12, cit[1][1] - 12, big[0] + 14, big[1] + 18, { c: C.grn, w: 2.8 });
    for (i = 0; i < tow.length; i++) out += Ci(tow[i][0], tow[i][1], 7, { f: i < 3 ? C.grn : C.mut, fo: i < 3 ? 1 : 0.6 });
    out += Ci(tow[0][0], tow[0][1], 12, { s: C.yel, sw: 2.5 });
    out += Ci(cit[0][0], cit[0][1], 12, { f: C.grn }) + Ci(cit[1][0], cit[1][1], 12, { f: C.grn });
    out += Ci(big[0], big[1], 20, { f: C.grn, s: C.white, sw: 2 });
    out += pill(tow[0][0] + 6, tow[0][1] - 34, 'Starts here', { c: C.yel, s: 12 });
    out += Rc(450, 12, 235, 316, { f: C.card, r: 12 });
    out += T(466, 44, 'Reverse hierarchical', { a: 'start', s: 15, w: 800, c: C.grn });
    out += TW(466, 72, 'An idea or product starts in a small or rural place and spreads UP to bigger cities.', 32, { a: 'start', s: 12.5, w: 600, lh: 16 });
    out += TW(466, 168, 'Example: Walmart began in small Arkansas towns, then moved into big cities.', 32, { a: 'start', s: 12.5, w: 600, c: C.mut2, lh: 16 });
    out += TW(466, 250, 'Regular hierarchical diffusion goes the other way: big city → small town.', 32, { a: 'start', s: 12.5, w: 600, c: C.mut2, lh: 16 });
    return svg(W, H, 'Reverse hierarchical diffusion: a trait starts in a small town and spreads up to cities and the biggest city', out);
  });

  reg('language-tree', 3, 'Indo-European language family tree', function () {
    var W = 740, H = 448, out = '', i, j;
    var br = [['Germanic', C.blu, ['English', 'German', 'Dutch', 'Swedish', 'Norwegian']], ['Romance', C.pink, ['Spanish', 'Portuguese', 'French', 'Italian', 'Romanian']],
      ['Balto-Slavic', C.yel, ['Russian', 'Polish', 'Ukrainian', 'Czech', 'Lithuanian']], ['Indo-Iranian', C.grn, ['Hindi', 'Urdu', 'Bengali', 'Punjabi', 'Persian (Farsi)']]];
    out += Rc(260, 16, 220, 44, { f: C.pur, fo: 0.25, s: C.pur, sw: 2, r: 12 }) + T(370, 44, 'Indo-European family', { s: 15, w: 800, c: C.white });
    for (i = 0; i < 4; i++) {
      var cx = 100 + i * 180;
      out += Pa('M370 60 C 370 92, ' + cx + ' 88, ' + cx + ' 116', { s: br[i][1], sw: 2.5 });
      out += Rc(cx - 76, 116, 152, 38, { f: br[i][1], fo: 0.22, s: br[i][1], sw: 2, r: 10 }) + T(cx, 140, br[i][0], { s: 14, w: 800, c: C.white });
      out += T(cx, 172, 'branch', { s: 12, w: 600, c: C.mut });
      for (j = 0; j < 5; j++) {
        var y = 196 + j * 38;
        out += Ln(cx, y - 18, cx, y - 12, { c: br[i][1], w: 1.5 });
        out += pill(cx, y, br[i][2][j], { c: br[i][1], s: 12.5 });
      }
    }
    out += TW(370, 396, 'Family → branch → language. English is a Germanic language, even though many of its words come from Latin and French. Two ideas about the hearth: the steppe north of the Black Sea (spread by conquest) or Anatolia (spread by farming).', 100, { s: 12.5, w: 600, c: C.mut2, lh: 16 });
    return svg(W, H, 'Indo-European language family tree with Germanic, Romance, Balto-Slavic, and Indo-Iranian branches and example languages', out);
  });

  reg('religion-types', 3, 'Universalizing vs ethnic religions', function () {
    var W = 720, H = 430, out = '', k, i;
    var S = [
      ['Universalizing', C.pur, ['Open to anyone; tries to win converts all over the world.', 'Usually has a founder.', 'Spreads by relocation AND expansion diffusion.'],
        [['Christianity', 'Bethlehem and Jerusalem (Southwest Asia)'], ['Islam', 'Mecca and Medina (Arabian Peninsula)'], ['Buddhism', 'Northeastern India'], ['Sikhism', 'Punjab (India and Pakistan)']]],
      ['Ethnic', C.org, ['Tied to one group of people and its homeland.', 'Few converts; often no single founder.', 'Spreads mostly by relocation diffusion.'],
        [['Hinduism', 'Indus River valley (South Asia)'], ['Judaism', 'The eastern Mediterranean (Southwest Asia)'], ['Shinto', 'Japan'], ['Daoism', 'China']]]
    ];
    for (k = 0; k < 2; k++) {
      var x = 15 + k * 352, c = S[k][1];
      out += Rc(x, 12, 338, 406, { f: C.card, r: 12 }) + Rc(x, 12, 338, 48, { f: c, fo: 0.25, r: 12 }) + T(x + 169, 43, S[k][0], { s: 17, w: 800, c: C.white });
      var y = 84;
      for (i = 0; i < 3; i++) { out += Ci(x + 22, y - 4, 4, { f: c }); var L = wrap(S[k][2][i], 42); out += T(x + 34, y, L, { a: 'start', s: 12.5, w: 600, lh: 15 }); y += L.length * 15 + 8; }
      out += Ln(x + 16, y + 2, x + 322, y + 2, { c: C.line, w: 1 });
      out += T(x + 20, y + 24, 'Examples and hearths', { a: 'start', s: 12.5, w: 800, c: c });
      y += 52;
      for (i = 0; i < 4; i++) {
        out += T(x + 20, y, S[k][3][i][0], { a: 'start', s: 14, w: 800, c: C.white });
        out += T(x + 20, y + 18, S[k][3][i][1], { a: 'start', s: 12.5, w: 500, c: C.mut2 });
        y += 46;
      }
    }
    return svg(W, H, 'Universalizing and ethnic religions compared, with examples and hearths', out);
  });

  reg('acculturation-scale', 3, 'Assimilation, acculturation, syncretism, multiculturalism', function () {
    var W = 740, H = 368, out = '', i;
    out += Ar(30, 34, 710, 34, { c: C.mut2, w: 2.5, both: true });
    out += T(30, 58, 'Keeps more of the old culture', { a: 'start', s: 12.5, w: 700, c: C.mut2 }) + T(710, 58, 'Gives up more of the old culture', { a: 'end', s: 12.5, w: 700, c: C.mut2 });
    var cards = [
      ['Multiculturalism', 'Many cultures live side by side, and each keeps its own ways.', 'Example: Toronto’s many neighborhoods.'],
      ['Acculturation', 'Takes on some traits of the main culture but keeps its own.', 'Example: English at school, Spanish at home.'],
      ['Syncretism', 'Two cultures blend into something new.', 'Example: Tex-Mex food; Vodou (West African religion + Catholicism).'],
      ['Assimilation', 'Gives up the old culture and fully takes on the main one.', 'Example: grandkids of immigrants who speak only English.']
    ];
    for (i = 0; i < 4; i++) {
      var x = 15 + i * 180, cx = x + 85, cy = 124;
      out += Rc(x, 74, 170, 252, { f: C.card, r: 12 });
      if (i === 0) out += Ci(cx - 30, cy, 26, { f: C.blu, fo: 0.75 }) + Ci(cx + 30, cy, 26, { f: C.yel, fo: 0.75 });
      if (i === 1) out += Ci(cx + 18, cy, 30, { f: C.yel, fo: 0.35 }) + Ci(cx - 12, cy, 30, { f: C.blu, fo: 0.8 }) + Pa('M' + (cx + 3) + ' ' + (cy - 26) + ' a30 30 0 0 1 0 52 a30 30 0 0 1 0 -52Z', { f: C.yel, fo: 0.5 });
      if (i === 2) out += Ci(cx - 22, cy, 26, { f: C.blu, fo: 0.45 }) + Ci(cx + 22, cy, 26, { f: C.yel, fo: 0.45 }) + Ci(cx, cy, 20, { f: C.grn, s: C.white, sw: 1.5 }) + T(cx, cy + 4, 'new', { s: 12, w: 800, c: C.ink });
      if (i === 3) out += Ci(cx, cy, 34, { f: C.yel, fo: 0.8 }) + Ci(cx, cy, 12, { s: C.blu, sw: 1.5, dash: '3 3' });
      out += cap(cx, 188, cards[i][0], [cards[i][1], cards[i][2]], 23);
    }
    out += hleg(200, 352, [[C.blu, 'Newcomer’s culture', 'dot'], [C.yel, 'Main (host) culture', 'dot'], [C.grn, 'A new blend', 'dot']]);
    return svg(W, H, 'A scale from multiculturalism to acculturation to syncretism to assimilation', out);
  });

  /* =================== Unit 4 =================== */
  reg('state-shapes', 4, 'Shapes of states', function () {
    var W = 740, H = 300, out = '', i;
    var defs = [['Compact', 'Example: Poland', 'Easy to govern and defend; short trips across.'], ['Elongated', 'Examples: Chile, Vietnam', 'Long and thin; far ends can feel cut off.'],
      ['Prorupted', 'Examples: Thailand, Namibia', 'A long arm reaches out for land, water, or resources.'], ['Perforated', 'Example: South Africa (around Lesotho)', 'Completely surrounds another state.'],
      ['Fragmented', 'Examples: Indonesia, the Philippines', 'In pieces, split by water or land; hard to unite.']];
    var fill = { f: C.blu, fo: 0.55, s: C.blu, sw: 2 };
    for (i = 0; i < 5; i++) {
      var x = 15 + i * 144, cx = x + 67, cy = 86;
      out += panel(x, 12, 134, 276);
      if (i === 0) out += blob(cx, cy, [50, 46, 52, 48, 51, 45, 49, 47], fill);
      if (i === 1) out += Pa(smooth([[cx - 4, 22], [cx + 10, 44], [cx + 12, 84], [cx + 6, 124], [cx + 2, 156], [cx - 8, 158], [cx - 10, 122], [cx - 4, 84], [cx - 8, 44]], true), fill);
      if (i === 2) out += Pa(smooth([[cx - 44, 40], [cx - 10, 24], [cx + 38, 34], [cx + 48, 66], [cx + 30, 96], [cx + 10, 102], [cx + 12, 130], [cx + 6, 158], [cx - 4, 158], [cx - 4, 128], [cx - 10, 104], [cx - 38, 94], [cx - 52, 66]], true), fill);
      if (i === 3) {
        var outer = [], inner = [], k, rs = [56, 50, 58, 52, 55, 49, 57, 51];
        for (k = 0; k < 8; k++) { var a = k * Math.PI / 4; outer.push([cx + rs[k] * Math.cos(a), cy + rs[k] * Math.sin(a)]); inner.push([cx + 12 + 17 * Math.cos(a), cy + 6 + 15 * Math.sin(a)]); }
        out += Pa(smooth(outer, true) + ' ' + smooth(inner, true), { f: C.blu, fo: 0.55, s: C.blu, sw: 2, fr: 1 });
        out += Pa(smooth(inner, true), { f: C.org, fo: 0.7, s: C.org, sw: 1.5 });
      }
      if (i === 4) { var isl = [[-34, -26, 20], [10, -36, 13], [38, 0, 19], [-22, 24, 16], [18, 40, 12], [-44, 52, 9]]; for (k = 0; k < isl.length; k++) out += blob(cx + isl[k][0], cy + isl[k][1], [isl[k][2], isl[k][2] * 0.8, isl[k][2] * 1.1, isl[k][2] * 0.75, isl[k][2] * 0.95], fill, k); }
      out += cap(cx, 178, defs[i][0], [defs[i][2], defs[i][1]], 19, { ts: 14.5 });
    }
    return svg(W, H, 'Five state shapes: compact, elongated, prorupted, perforated, and fragmented', out);
  });

  reg('boundary-types', 4, 'Types of boundaries', function () {
    var W = 720, H = 544, out = '', i, k;
    var P = [[15, 12], [255, 12], [495, 12], [135, 278], [375, 278]];
    var txt = [['Antecedent', 'Drawn BEFORE many people lived there.', 'Example: the U.S.–Canada border along the 49th parallel.'],
      ['Subsequent', 'Drawn AFTER people settled, as the cultural landscape grew.', 'Example: many borders in Europe, redrawn after wars.'],
      ['Consequent', 'Drawn to separate cultural groups (language, religion, ethnicity).', 'Example: India and Pakistan (1947), mostly by religion.'],
      ['Superimposed', 'Forced on an area by outsiders, ignoring the people who live there.', 'Example: Africa’s borders after the Berlin Conference (1884–1885).'],
      ['Relic', 'No longer works as a border, but you can still see it.', 'Examples: the Berlin Wall, Hadrian’s Wall.']];
    var rnd = rng(3);
    for (i = 0; i < 5; i++) {
      var px = P[i][0], py = P[i][1], bx = px + 8, by = py + 8, bw = 194, bh = 112;
      out += panel(px, py, 210, 254) + Rc(bx, by, bw, bh, { f: C.grn, fo: 0.12, r: 8 });
      var mid = bx + bw / 2;
      if (i === 0) {
        for (k = 0; k < 9; k++) out += tree(bx + 16 + rnd() * 162, by + 26 + rnd() * 78, 7);
        out += house(bx + 30, by + 100, 7, C.txt) + house(bx + 170, by + 34, 7, C.txt);
        out += Ln(mid, by + 4, mid, by + bh - 4, { c: C.yel, w: 3, dash: '8 5' });
      }
      if (i === 1) {
        for (k = 0; k < 6; k++) { out += house(bx + 30 + (k % 3) * 20, by + 46 + Math.floor(k / 3) * 34, 7, C.txt); out += house(bx + 124 + (k % 3) * 20, by + 40 + Math.floor(k / 3) * 38, 7, C.txt); }
        out += Pa('M' + (mid + 6) + ' ' + (by + 4) + ' C ' + (mid - 14) + ' ' + (by + 40) + ', ' + (mid + 20) + ' ' + (by + 70) + ', ' + (mid - 4) + ' ' + (by + bh - 4), { s: C.yel, sw: 3, dash: '8 5' });
      }
      if (i === 2 || i === 3) {
        for (k = 0; k < 46; k++) {
          var x = bx + 10 + rnd() * (bw - 20), y = by + 10 + rnd() * (bh - 20), edge = mid + 22 * Math.sin((y - by) / 18);
          var col = i === 3 ? C.pur : (x < edge ? C.pink : C.blu);
          if (i === 2 && Math.abs(x - edge) < 7) continue;
          out += Ci(x, y, 3.6, { f: col });
        }
        if (i === 2) { var bp = []; for (k = 0; k <= 20; k++) { var yy = by + 4 + k * (bh - 8) / 20; bp.push([mid + 22 * Math.sin((yy - by) / 18), yy]); } out += PL(bp, { s: C.yel, sw: 3, dash: '8 5' }); }
        else { out += Ln(bx + 40, by + 4, bx + 160, by + bh - 4, { c: C.yel, w: 3, dash: '8 5' }); out += pill(bx + 150, by + 18, 'Outsiders', { c: C.yel, s: 12 }); }
      }
      if (i === 4) {
        for (k = 0; k < 30; k++) out += Ci(bx + 10 + rnd() * (bw - 20), by + 10 + rnd() * (bh - 20), 3.6, { f: C.grn });
        for (k = 0; k < 6; k++) out += Rc(mid - 4, by + 6 + k * 18, 8, 11, { f: C.mut, r: 1, op: k === 2 ? 0.25 : 0.9 });
        out += pill(mid + 50, by + 96, 'Old wall', { c: C.mut2, s: 12 });
      }
      out += cap(px + 105, py + 146, txt[i][0], [txt[i][1], txt[i][2]], 31, { ts: 14.5 });
    }
    return svg(W, H, 'Antecedent, subsequent, consequent, superimposed, and relic boundaries', out);
  });

  reg('geometric-physical', 4, 'Geometric vs physical boundaries', function () {
    var W = 700, H = 320, out = '', k;
    out += panel(15, 12, 330, 296) + panel(355, 12, 330, 296);
    var bx = 25, by = 22, bw = 310, bh = 160;
    out += Rc(bx, by, bw, 80, { f: C.org, fo: 0.25 }) + Rc(bx, by + 80, 140, 80, { f: C.pur, fo: 0.25 }) + Rc(bx + 140, by + 80, 170, 80, { f: C.grn, fo: 0.25 });
    out += Ln(bx, by + 80, bx + bw, by + 80, { c: C.yel, w: 3.5 }) + Ln(bx + 140, by + 80, bx + 140, by + bh, { c: C.yel, w: 3.5 });
    out += pill(bx + 250, by + 80, '22° N', { c: C.yel, s: 12 });
    out += T(bx + 70, by + 46, 'Country A', { s: 13, w: 700, c: C.white }) + T(bx + 70, by + 126, 'Country B', { s: 13, w: 700, c: C.white }) + T(bx + 225, by + 126, 'Country C', { s: 13, w: 700, c: C.white });
    out += cap(180, 210, 'Geometric boundary', ['Straight lines, often along a line of latitude or longitude.', 'Examples: Egypt–Sudan (22° N), U.S.–Canada (49° N).'], 44);
    bx = 365;
    var bnd = [];
    for (k = 0; k <= 12; k++) { var y = by + 4 + k * 7.5; bnd.push([bx + 152 + 16 * Math.sin(k * 0.9), y]); }
    var tail = [[bx + 160, by + 110], [bx + 166, by + 135], [bx + 170, by + bh]];
    var all = bnd.concat(tail);
    out += Po([[bx, by], [bnd[0][0], by]].concat(all).concat([[bx, by + bh]]), { f: C.pink, fo: 0.25 });
    out += Po([[bx + bw, by], [bnd[0][0], by]].concat(all).concat([[bx + bw, by + bh]]), { f: C.blu, fo: 0.25 });
    out += Pa(smooth(bnd, false), { s: C.blu, sw: 6, lc: 1 });
    for (k = 0; k < 3; k++) { var mx = bx + 160 + k * 4, my = by + 104 + k * 20; out += Po([[mx - 16, my + 16], [mx, my - 8], [mx + 16, my + 16]], { f: C.mut, s: C.mut2, sw: 1.2 }); }
    out += T(bx + 70, by + 80, 'Country D', { s: 13, w: 700, c: C.white }) + T(bx + 245, by + 80, 'Country E', { s: 13, w: 700, c: C.white });
    out += pill(bx + 214, by + 26, 'River', { c: C.blu, s: 12 }) + pill(bx + 222, by + 134, 'Mountains', { c: C.mut2, s: 12 });
    out += cap(520, 210, 'Physical boundary', ['Follows a natural feature: a river, mountains, or a lake.', 'Examples: the Rio Grande (U.S.–Mexico), the Pyrenees (France–Spain).'], 44);
    return svg(W, H, 'A geometric straight-line boundary compared with a physical boundary along a river and mountains', out);
  });

  reg('gerrymander', 4, 'Gerrymandering: packing and cracking', function () {
    var W = 720, H = 384, out = '', p, r, c;
    var party = function (r, c) { return c < 2 ? 'Y' : 'P'; };
    var maps = [
      [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]],
      [[0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3], [4, 4, 4, 4, 4]],
      [[0, 0, 0, 3, 4], [0, 0, 1, 3, 4], [1, 1, 1, 3, 4], [1, 2, 2, 3, 4], [2, 2, 2, 3, 4]]
    ];
    var info = [['Fair districts', 'Purple 3 seats, Yellow 2', 'Seats match the votes: 60% → 3 of 5.'],
      ['Cracking', 'Purple 5 seats, Yellow 0', 'Yellow voters are split up, so they lose everywhere.'],
      ['Packing', 'Yellow 3 seats, Purple 2', 'Purple voters are packed into 2 districts, so Yellow wins more seats with fewer votes.']];
    for (p = 0; p < 3; p++) {
      var x0 = 15 + p * 237, gx = x0 + 23, gy = 24, cs = 36, M = maps[p], win = {};
      out += panel(x0, 12, 226, 324);
      for (var d = 0; d < 5; d++) { var y = 0, n = 0; for (r = 0; r < 5; r++) for (c = 0; c < 5; c++) if (M[r][c] === d) { n++; if (party(r, c) === 'Y') y++; } win[d] = y * 2 > n ? 'Y' : 'P'; }
      for (r = 0; r < 5; r++) for (c = 0; c < 5; c++) {
        var wc = win[M[r][c]] === 'Y' ? C.yel : C.pur;
        out += Rc(gx + c * cs, gy + r * cs, cs, cs, { f: wc, fo: 0.2 });
        out += Ci(gx + c * cs + cs / 2, gy + r * cs + cs / 2, 9, { f: party(r, c) === 'Y' ? C.yel : C.pur });
      }
      out += gridLines(M, gx, gy, cs, C.white, 3.5);
      out += T(x0 + 113, 228, info[p][0], { s: 15, w: 800, c: C.white });
      out += T(x0 + 113, 249, info[p][1], { s: 13.5, w: 800, c: p === 2 ? C.yel : C.pur });
      out += TW(x0 + 113, 272, info[p][2], 30, { s: 12.5, w: 600, lh: 15 });
    }
    out += hleg(170, 366, [[C.pur, 'Purple party voter: 15 (60%)', 'dot'], [C.yel, 'Yellow party voter: 10 (40%)', 'dot']]);
    return svg(W, H, 'The same 25 voters split into five districts three ways: fair districts, cracking, and packing', out);
  });

  reg('maritime-zones', 4, 'Maritime boundaries (UNCLOS)', function () {
    var W = 740, H = 336, out = '';
    var xs = [150, 270, 390, 620, 725], names = ['Territorial sea', 'Contiguous zone', 'Exclusive economic zone (EEZ)', 'High seas'],
      desc = ['Full control, like land. Foreign ships may pass peacefully.', 'Can enforce customs, taxes, immigration, and pollution laws.', 'Only this country may fish, drill for oil and gas, or mine the seabed.', 'Open to every country.'],
      op = [0.55, 0.4, 0.26, 0.1];
    for (var i = 0; i < 4; i++) {
      out += Rc(i ? xs[i] : 120, 22, xs[i + 1] - (i ? xs[i] : 120) - 2, 228, { f: C.blu, fo: op[i] });
      out += Ln(xs[i], 22, xs[i], 262, { c: C.white, w: 1.5, dash: i ? '5 4' : null });
      var mx = (xs[i] + xs[i + 1]) / 2, max = Math.floor((xs[i + 1] - xs[i] - 14) / 7);
      out += TW(mx, 46, names[i], Math.floor((xs[i + 1] - xs[i] - 14) / 8), { s: 13, w: 800, c: C.white, lh: 17 });
      out += TW(mx, 104, desc[i], max, { s: 12.5, w: 500, c: C.txt, lh: 15 });
    }
    out += Pa('M15 22 H150 C 140 70, 162 110, 146 150 C 136 190, 158 220, 150 250 H15Z', { f: '#5a4a35' });
    out += T(70, 140, 'Land', { s: 15, w: 800, c: C.white });
    out += Pa('M150 22 C 140 70, 162 110, 146 150 C 136 190, 158 220, 150 250', { s: C.white, sw: 2 });
    var tk = [[150, 'Coast (0)'], [270, '12 nm'], [390, '24 nm'], [620, '200 nm']];
    for (i = 0; i < tk.length; i++) out += T(tk[i][0], 278, tk[i][1], { s: 12.5, w: 800, c: C.yel });
    out += Pa('M150 292 V300 H620 V292', { s: C.yel, sw: 1.5 });
    out += T(385, 318, 'The EEZ runs 200 nautical miles out from the coast (not to scale)', { s: 12.5, w: 600, c: C.mut2 });
    out += Po([[650, 214], [700, 214], [690, 226], [660, 226]], { f: C.txt }) + Rc(668, 200, 14, 14, { f: C.txt });
    return svg(W, H, 'Maritime zones under the Law of the Sea: territorial sea to 12 nautical miles, contiguous zone to 24, EEZ to 200, then the high seas', out);
  });

  reg('governance', 4, 'Unitary vs federal states', function () {
    var W = 720, H = 360, out = '', i;
    out += panel(15, 12, 338, 336) + panel(367, 12, 338, 336);
    /* unitary */
    out += Rc(84, 32, 200, 50, { f: C.pink, fo: 0.35, s: C.pink, sw: 2, r: 10 }) + T(184, 62, 'National government', { s: 13.5, w: 800, c: C.white });
    for (i = 0; i < 3; i++) {
      var x = 44 + i * 100;
      out += Ar(184, 84, x + 40, 148, { c: C.pink, w: 3, h: 11 });
      out += Rc(x, 150, 80, 38, { f: C.card2, s: C.mut, sw: 1.2, r: 8 }) + T(x + 40, 174, 'Region', { s: 12.5, w: 700 });
    }
    out += cap(184, 222, 'Unitary state', ['Power is held by the central government, which tells regions what to do.', 'Works best for smaller countries with one main culture. Examples: France, Japan, China.'], 44);
    /* federal */
    out += Rc(436, 32, 200, 50, { f: C.blu, fo: 0.35, s: C.blu, sw: 2, r: 10 }) + T(536, 62, 'National government', { s: 13.5, w: 800, c: C.white });
    for (i = 0; i < 3; i++) {
      var x2 = 396 + i * 100;
      out += Ar(536, 86, x2 + 40, 146, { c: C.blu, w: 3, h: 11, both: true });
      out += Rc(x2, 150, 80, 38, { f: C.blu, fo: 0.18, s: C.blu, sw: 1.5, r: 8 }) + T(x2 + 40, 174, 'State', { s: 12.5, w: 700 });
    }
    out += cap(536, 222, 'Federal state', ['Power is shared: states make many of their own laws.', 'Works well for big countries with many cultures. Examples: the United States, Germany, India, Mexico.'], 44);
    return svg(W, H, 'Unitary state with power flowing down from the center compared with a federal state where power is shared', out);
  });

  reg('centripetal-centrifugal', 4, 'Centripetal and centrifugal forces', function () {
    var W = 740, H = 380, out = '', i;
    var cx = 370, cy = 200;
    out += Ci(cx, cy, 72, { f: C.pur, fo: 0.25, s: C.pur, sw: 2.5 }) + T(cx, cy - 2, 'The state', { s: 15, w: 800, c: C.white }) + T(cx, cy + 16, '(country)', { s: 12, w: 600, c: C.mut2 });
    out += T(20, 34, 'Centripetal forces', { a: 'start', s: 15, w: 800, c: C.grn }) + T(20, 52, 'pull a country together', { a: 'start', s: 12.5, w: 600, c: C.mut2 });
    out += T(720, 34, 'Centrifugal forces', { a: 'end', s: 15, w: 800, c: C.pink }) + T(720, 52, 'pull a country apart', { a: 'end', s: 12.5, w: 600, c: C.mut2 });
    var L = ['A shared language or religion', 'National symbols: flag, anthem, holidays', 'Roads and rail linking every region', 'A common enemy or a shared history'];
    var R = ['Ethnic, language, or religious divides', 'Separatist movements (Catalonia, Québec)', 'Some regions much richer than others', 'Poor transport; isolated regions'];
    for (i = 0; i < 4; i++) {
      var y = 96 + i * 72, ang = (i - 1.5) * 0.42;
      out += Rc(20, y - 22, 222, 46, { f: C.grn, fo: 0.1, s: C.grn, sw: 1.3, r: 10 }) + TW(32, y - 4, L[i], 29, { a: 'start', s: 12.5, w: 600, lh: 15 });
      out += Ar(246, y, cx - 76 * Math.cos(ang), cy + 76 * Math.sin(ang), { c: C.grn, w: 2.5 });
      out += Rc(498, y - 22, 222, 46, { f: C.pink, fo: 0.1, s: C.pink, sw: 1.3, r: 10 }) + TW(510, y - 4, R[i], 29, { a: 'start', s: 12.5, w: 600, lh: 15 });
      out += Ar(cx + 76 * Math.cos(ang), cy + 76 * Math.sin(ang), 494, y, { c: C.pink, w: 2.5 });
    }
    return svg(W, H, 'Centripetal forces pulling a state together and centrifugal forces pulling it apart, with examples', out);
  });

  /* =================== Unit 5 =================== */
  reg('von-thunen', 5, 'Von Thünen model', function () {
    var W = 720, H = 420, out = '', i;
    var L = [[100, 40, C.pink], [70, 18, C.grn], [45, 7.5, C.yel], [22, 2.5, C.org]];
    function rent(k, d) { return L[k][0] - L[k][1] * d; }
    var cut = [0], k;
    for (k = 0; k < 3; k++) cut.push((L[k][0] - L[k + 1][0]) / (L[k][1] - L[k + 1][1]));
    cut.push(L[3][0] / L[3][1]);
    var cx = 196, cy = 206, sc = 188 / cut[4];
    for (k = 3; k >= 0; k--) out += Pa(ring(cx, cy, cut[k] * sc, r1(cut[k + 1] * sc)), { f: L[k][2], fo: 0.5, s: L[k][2], sw: 1.5, fr: 1 });
    out += Ci(cx, cy, 7, { f: C.white, s: C.ink, sw: 2 });
    for (k = 0; k < 4; k++) { var rm = (cut[k] + cut[k + 1]) / 2 * sc; out += badge(cx + rm * 0.707, cy - rm * 0.707, String(k + 1), L[k][2], 10); }
    out += Ln(cx, cy, cx - 90, cy + 118, { c: C.white, w: 1.5 }) + pill(cx - 90, cy + 130, 'Market (city)', { c: C.white, s: 12.5 });
    /* bid-rent graph */
    var x0 = 432, x1 = 700, yB = 220, yT = 36;
    function X(d) { return x0 + d * (x1 - x0) / cut[4]; } function Y(v) { return yB - v * (yB - yT) / 100; }
    out += axes(x0, yB, x1, yT + 4, 'Rent a farmer can pay', '');
    out += T(x1 + 4, yB + 18, 'Distance from market →', { a: 'end', s: 12.5, w: 700 });
    for (k = 0; k < 4; k++) {
      out += Ln(X(0), Y(rent(k, 0)), X(Math.min(cut[4], L[k][0] / L[k][1])), Y(Math.max(0, rent(k, Math.min(cut[4], L[k][0] / L[k][1])))), { c: L[k][2], w: 1.2, dash: '4 4', op: 0.6 });
      out += Po([[X(cut[k]), Y(0)], [X(cut[k]), Y(rent(k, cut[k]))], [X(cut[k + 1]), Y(rent(k, cut[k + 1]))], [X(cut[k + 1]), Y(0)]], { f: L[k][2], fo: 0.35 });
      out += Ln(X(cut[k]), Y(rent(k, cut[k])), X(cut[k + 1]), Y(rent(k, cut[k + 1])), { c: L[k][2], w: 3.2 });
    }
    out += legend(432, 262, [[C.pink, 'Market gardening and dairy', 'Milk and vegetables spoil fast.'], [C.grn, 'Forest', 'Wood is heavy; needed for fuel and building.'], [C.yel, 'Grains and field crops', 'Keep well and cost less to ship.'], [C.org, 'Ranching', 'Animals walk to market; needs lots of land.']], { num: 1, max: 42, ts: 15, gap: 5 });
    return svg(W, H, 'Von Thünen model: four rings around a market with the bid-rent lines that create them', out);
  });

  reg('settlement-patterns', 5, 'Rural settlement patterns', function () {
    var W = 720, H = 336, out = '', i, j;
    var xs = [15, 255, 495];
    for (i = 0; i < 3; i++) out += panel(xs[i], 12, 210, 312) + Rc(xs[i] + 8, 20, 194, 150, { f: C.grn, fo: 0.12, r: 8 });
    /* clustered */
    var cx = 120, cy = 95;
    for (i = 0; i < 8; i++) { var a0 = i * 45; out += Pa(wedge(cx, cy, 34, 74, a0 + 3, a0 + 42), { f: i % 2 ? C.yel : C.grn, fo: 0.22 }); }
    var hs = [[-14, -10], [0, -16], [14, -8], [-18, 6], [18, 8], [-6, 14], [8, 18], [-2, 0]];
    for (i = 0; i < hs.length; i++) out += house(cx + hs[i][0], cy + hs[i][1] + 6, 5.5, C.white);
    out += cap(120, 194, 'Clustered', ['Homes grouped in a village; farmers walk out to their fields.', 'Example: New England towns, much of Europe.'], 30);
    /* dispersed */
    var x0 = 263, y0 = 20;
    for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) { out += Rc(x0 + 4 + i * 48, y0 + 4 + j * 49, 44, 45, { f: (i + j) % 2 ? C.yel : C.grn, fo: 0.2, r: 2 }); out += house(x0 + 16 + i * 48 + ((i * 7 + j * 13) % 18), y0 + 26 + j * 49 + ((i * 5 + j * 3) % 12), 5.5, C.white); }
    out += cap(360, 194, 'Dispersed', ['Each family lives on its own farm, far from neighbors.', 'Example: U.S. Midwest farms.'], 30);
    /* linear */
    x0 = 503;
    out += Rc(x0, 88, 194, 12, { f: '#3c4272' });
    for (i = 0; i < 8; i++) {
      out += Rc(x0 + 2 + i * 24, 24, 22, 60, { f: i % 2 ? C.yel : C.grn, fo: 0.22 }) + Rc(x0 + 2 + i * 24, 104, 22, 62, { f: i % 2 ? C.grn : C.yel, fo: 0.22 });
      out += house(x0 + 13 + i * 24, 84, 5.5, C.white) + house(x0 + 13 + i * 24, 116, 5.5, C.white);
    }
    out += cap(600, 194, 'Linear', ['Homes in a line along a road, river, or shore.', 'Example: French long-lot farms along the St. Lawrence River.'], 30);
    return svg(W, H, 'Clustered, dispersed, and linear rural settlement patterns', out);
  });

  reg('survey-methods', 5, 'Land survey methods', function () {
    var W = 720, H = 306, out = '', i, j;
    var xs = [15, 255, 495];
    for (i = 0; i < 3; i++) out += panel(xs[i], 12, 210, 282);
    /* metes and bounds */
    var b = 23, t = 20;
    var parcels = [[[0, 0], [90, 0], [80, 50], [40, 70], [0, 60]], [[90, 0], [194, 0], [194, 40], [130, 64], [80, 50]], [[0, 60], [40, 70], [70, 118], [30, 160], [0, 160]],
      [[40, 70], [80, 50], [130, 64], [140, 112], [70, 118]], [[130, 64], [194, 40], [194, 160], [150, 160], [140, 112]], [[70, 118], [140, 112], [150, 160], [30, 160]]];
    var cols = [C.grn, C.yel, C.org, C.pur, C.blu, C.pink];
    for (i = 0; i < parcels.length; i++) { var pp = []; for (j = 0; j < parcels[i].length; j++) pp.push([b + parcels[i][j][0], t + parcels[i][j][1]]); out += Po(pp, { f: cols[i], fo: 0.2, s: C.white, sw: 1.8 }); }
    out += Pa('M' + (b + 20) + ' ' + (t + 160) + ' C ' + (b + 60) + ' ' + (t + 110) + ', ' + (b + 110) + ' ' + (t + 140) + ', ' + (b + 150) + ' ' + (t + 100) + ' S ' + (b + 180) + ' ' + (t + 50) + ', ' + (b + 194) + ' ' + (t + 30), { s: C.blu, sw: 3 });
    out += tree(b + 80, t + 56, 8) + tree(b + 40, t + 76, 7) + Ci(b + 132, t + 66, 5, { f: C.mut2 });
    out += T(b + 104, t + 40, 'oak tree', { s: 12, w: 600, c: C.white, halo: C.card }) + T(b + 150, t + 86, 'rock', { s: 12, w: 600, c: C.white, halo: C.card }) + T(b + 172, t + 128, 'creek', { s: 12, w: 600, c: C.blu, halo: C.card });
    out += cap(120, 204, 'Metes and bounds', ['Borders follow natural features and distances: trees, rocks, streams.', 'Example: the original 13 colonies, like Virginia.'], 31);
    /* township and range */
    var gx = 283, gy = 20, cs = 26;
    for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
      var n = i % 2 === 0 ? i * 6 + 6 - j : i * 6 + 1 + j;
      out += Rc(gx + j * cs, gy + i * cs, cs, cs, { f: n === 16 ? C.yel : C.grn, fo: n === 16 ? 0.4 : 0.15, s: C.white, sw: 1 });
      out += T(gx + j * cs + cs / 2, gy + i * cs + 17, String(n), { s: 12, w: 700, c: C.white });
    }
    out += Rc(gx, gy, 6 * cs, 6 * cs, { s: C.white, sw: 2.5 });
    out += T(360, 194, 'Section 16: often for a school', { s: 12, w: 600, c: C.yel });
    out += cap(360, 216, 'Township and range', ['A grid: each township is 6 × 6 miles, cut into 36 one-square-mile sections.', 'Example: the Midwest and West (Land Ordinance of 1785).'], 31);
    /* long lot */
    var lx = 503;
    for (i = 0; i < 9; i++) { out += Rc(lx + 2 + i * 21, 22, 19, 134, { f: i % 2 ? C.yel : C.grn, fo: 0.22, s: C.white, sw: 0.8 }); out += house(lx + 11 + i * 21, 150, 5, C.white); }
    out += Pa('M' + lx + ' 160 C ' + (lx + 60) + ' 150, ' + (lx + 130) + ' 170, ' + (lx + 194) + ' 156', { s: C.blu, sw: 7, lc: 1 });
    out += T(lx + 168, 182, 'River', { s: 12, w: 700, c: C.blu });
    out += cap(600, 204, 'Long lot', ['Long, narrow strips that each touch a river or road.', 'Example: French areas such as Quebec and Louisiana.'], 31);
    return svg(W, H, 'Metes and bounds, township and range, and long-lot land survey methods', out);
  });

  reg('ag-revolutions', 5, 'Agricultural revolutions', function () {
    var W = 740, H = 334, out = '', i, j;
    var R = [['First (Neolithic)', 'About 10,000 years ago', C.grn, ['Plants and animals are domesticated.', 'People settle in villages.', 'Food surplus lets some people do other jobs.', 'Population starts to grow.']],
      ['Second', '1700s–1800s, with the Industrial Revolution', C.org, ['New tools: seed drill, iron plow, later tractors.', 'Crop rotation and better breeding.', 'Railroads and canning ship food far.', 'Fewer farmers needed; people move to cities.']],
      ['Third (Green Revolution)', '1940s–1970s and after', C.blu, ['High-yield seeds of wheat and rice.', 'Chemical fertilizers, pesticides, and irrigation.', 'Big gains in Mexico and South Asia (Norman Borlaug).', 'Costs: pollution, debt, and less crop variety.']]];
    out += Ln(30, 34, 710, 34, { c: C.mut, w: 2.5 });
    for (i = 0; i < 3; i++) {
      var x = 15 + i * 240, cx = x + 115;
      out += Ci(cx, 34, 9, { f: R[i][2], s: C.ink, sw: 2 });
      out += Rc(x, 58, 230, 262, { f: C.card, r: 12 }) + Rc(x, 58, 230, 6, { f: R[i][2], r: 3 });
      out += T(cx, 90, R[i][0], { s: 15, w: 800, c: R[i][2] });
      var dl = wrap(R[i][1], 30); out += T(cx, 110, dl, { s: 12.5, w: 600, c: C.mut2, lh: 15 });
      var y = 122 + dl.length * 15;
      for (j = 0; j < 4; j++) {
        var L = wrap(R[i][3][j], 28);
        out += Ci(x + 20, y - 4, 3.5, { f: R[i][2] }) + T(x + 30, y, L, { a: 'start', s: 12.5, w: 600, lh: 15 });
        y += L.length * 15 + 12;
      }
    }
    return svg(W, H, 'Timeline of the first, second, and third (Green Revolution) agricultural revolutions with their key changes', out);
  });

  reg('intensive-extensive', 5, 'Intensive to extensive agriculture', function () {
    var W = 720, H = 478, out = '', i;
    var rows = [['Market gardening (truck farming)', 'Fruits and vegetables near big cities', 0.04, 'C'], ['Intensive subsistence (wet rice)', 'Rice paddies in East and South Asia', 0.1, 'S'],
      ['Plantation', 'One cash crop: bananas, coffee, sugar', 0.2, 'C'], ['Mixed crop and livestock', 'Corn fed to hogs and cattle (Corn Belt)', 0.38, 'C'],
      ['Grain farming', 'Huge wheat farms (Kansas, the Prairies)', 0.56, 'C'], ['Ranching', 'Cattle on big ranches (Texas, Argentina)', 0.74, 'C'],
      ['Shifting cultivation', 'Slash and burn, farm, move on (Amazon)', 0.86, 'S'], ['Nomadic herding', 'Herds move to new grass (Sahel, Mongolia)', 0.96, 'S']];
    out += '<defs><linearGradient id="hg-ie-g" x1="0" x2="1"><stop offset="0" stop-color="' + C.grn + '"/><stop offset="1" stop-color="' + C.org + '"/></linearGradient></defs>';
    var tx0 = 345, tx1 = 700;
    out += Rc(tx0, 26, tx1 - tx0, 10, { f: 'url(#hg-ie-g)', r: 5 });
    out += T(tx0, 56, 'INTENSIVE', { a: 'start', s: 12.5, w: 800, c: C.grn }) + T(tx1, 56, 'EXTENSIVE', { a: 'end', s: 12.5, w: 800, c: C.org });
    out += T(tx0, 72, 'Lots of work and money per acre', { a: 'start', s: 12, w: 600, c: C.mut2 }) + T(tx1, 72, 'Lots of land per farmer', { a: 'end', s: 12, w: 600, c: C.mut2 });
    for (i = 0; i < rows.length; i++) {
      var y = 92 + i * 47, r = rows[i];
      out += Rc(15, y, 690, 41, { f: C.card, r: 8 });
      out += T(28, y + 18, r[0], { a: 'start', s: 13.5, w: 800, c: C.white }) + T(28, y + 34, r[1], { a: 'start', s: 12, w: 500, c: C.mut2 });
      out += Ln(tx0, y + 21, tx1, y + 21, { c: C.line, w: 1.2 });
      var dx = tx0 + r[2] * (tx1 - tx0), col = r[2] < 0.5 ? C.grn : C.org;
      out += Ci(dx, y + 21, 8, { f: col, s: C.ink, sw: 2 });
      var tag = r[3] === 'C' ? 'Commercial' : 'Subsistence', tc = r[3] === 'C' ? C.blu : C.yel, wdt = tw(tag, 12, 700) + 16;
      out += pill(r[2] > 0.6 ? dx - 14 - wdt / 2 : dx + 14 + wdt / 2, y + 21, tag, { c: tc, s: 12 });
    }
    return svg(W, H, 'Types of agriculture placed from intensive to extensive, each marked commercial or subsistence', out);
  });

  reg('commodity-chain', 5, 'Commodity chain and agribusiness', function () {
    var W = 740, H = 344, out = '', i;
    var S = [['Inputs', 'Seeds, fertilizer, machines, feed', C.grn], ['Farm', 'Crops grown, animals raised', C.grn], ['Processing', 'Clean, cook, and package', C.yel],
      ['Distribution', 'Trucks, ships, warehouses', C.org], ['Retail', 'Grocery stores and restaurants', C.pink], ['Consumer', 'You buy it and eat it', C.pur]];
    out += Pa('M22 52 V40 H718 V52', { s: C.blu, sw: 2 }) + T(370, 30, 'Agribusiness: the whole food system run as a business', { s: 13, w: 800, c: C.blu });
    for (i = 0; i < 6; i++) {
      var x = 12 + i * 122, cx = x + 52;
      out += Rc(x, 64, 104, 134, { f: S[i][2], fo: 0.14, s: S[i][2], sw: 2, r: 12 });
      out += badge(cx, 88, String(i + 1), S[i][2], 12);
      out += T(cx, 122, S[i][0], { s: 13.5, w: 800, c: C.white });
      out += TW(cx, 142, S[i][1], 14, { s: 12, w: 500, c: C.txt, lh: 14.5 });
      if (i < 5) out += Ar(x + 106, 131, x + 120, 131, { c: C.white, w: 2.2, h: 8 });
    }
    out += Pa('M134 210 V222 H574 V210', { s: C.yel, sw: 2 });
    out += TW(354, 244, 'Vertical integration: one company owns several steps. Example: big chicken companies own the hatcheries, feed mills, and processing plants, and contract with the farms.', 74, { s: 12.5, w: 600, c: C.yel, lh: 16 });
    out += TW(370, 312, 'Example chain, breakfast cereal: corn seed → an Iowa cornfield → a cereal factory → a truck → the supermarket → your bowl', 100, { s: 12.5, w: 500, c: C.mut2, lh: 16 });
    return svg(W, H, 'Commodity chain from farm inputs to farm, processing, distribution, retail, and consumer, showing agribusiness and vertical integration', out);
  });

  reg('ag-hearths', 5, 'Agricultural hearths', function () {
    var W = 740, H = 400, out = '', i;
    var H8 = [['Mesoamerica', '(Mexico and Central America)', 'Corn (maize), beans, squash, chili peppers, cacao', 'Turkeys', C.yel],
      ['Fertile Crescent', '(Southwest Asia, the earliest: about 10,000 years ago)', 'Wheat, barley, lentils, peas', 'Sheep, goats, cattle, pigs', C.org],
      ['East Asia', '(China: Yellow and Yangtze rivers)', 'Rice, millet, soybeans', 'Pigs, silkworms', C.pink],
      ['Andes', '(Peru and Bolivia)', 'Potatoes, quinoa', 'Llamas, alpacas, guinea pigs', C.grn],
      ['Sub-Saharan Africa', '(West Africa and the Ethiopian Highlands)', 'Sorghum, millet, yams, coffee (Ethiopia)', 'Donkeys, guinea fowl', C.blu],
      ['Southeast Asia', '(cuttings, not seeds: vegetative planting)', 'Taro, yams, bananas', 'Chickens', C.pur]];
    var heads = ['The Americas', 'Southwest Asia and Africa', 'East and Southeast Asia'];
    for (i = 0; i < 3; i++) out += T(15 + i * 242 + 116, 24, heads[i], { s: 12.5, w: 700, c: C.mut });
    for (i = 0; i < 6; i++) {
      var col = i % 3, row = Math.floor(i / 3), x = 15 + col * 242, y = 36 + row * 166, h = H8[i];
      out += Rc(x, y, 232, 156, { f: C.card, r: 12 }) + Rc(x, y, 6, 156, { f: h[4] });
      out += T(x + 20, y + 26, h[0], { a: 'start', s: 15, w: 800, c: h[4] });
      var dl = wrap(h[1], 32); out += T(x + 20, y + 44, dl, { a: 'start', s: 12, w: 500, c: C.mut2, lh: 14 });
      var yy = y + 50 + dl.length * 14;
      out += T(x + 20, yy, 'Crops', { a: 'start', s: 12, w: 800, c: C.white });
      var cl = wrap(h[2], 30); out += T(x + 20, yy + 16, cl, { a: 'start', s: 12.5, w: 600, lh: 15 });
      yy += 22 + cl.length * 15;
      out += T(x + 20, yy, 'Animals', { a: 'start', s: 12, w: 800, c: C.white }) + T(x + 20, yy + 16, h[3], { a: 'start', s: 12.5, w: 600 });
    }
    out += T(370, 386, 'Crops spread from each hearth by diffusion; after 1492 the Columbian Exchange carried them around the world.', { s: 12.5, w: 600, c: C.mut2 });
    return svg(W, H, 'Chart of the main agricultural hearths with their early crops and animals', out);
  });

  /* =================== Unit 6 =================== */
  function note(x, y, s, max) { return TW(x, y, s, max, { a: 'start', s: 12.5, w: 500, c: C.mut2, lh: 15.5 }); }

  reg('burgess', 6, 'Concentric zone model (Burgess)', function () {
    var W = 700, H = 410, out = '', cx = 200, cy = 205, R = [38, 78, 118, 158, 196], cols = [C.pink, C.org, C.yel, C.grn, C.blu], k;
    for (k = 4; k >= 0; k--) out += Pa(ring(cx, cy, k ? R[k - 1] : 0, R[k]), { f: cols[k], fo: 0.42, s: cols[k], sw: 1.5, fr: 1 });
    for (k = 0; k < 5; k++) { var rm = k ? (R[k - 1] + R[k]) / 2 : 0, p = pol(cx, cy, rm, 40); out += badge(p[0], p[1], String(k + 1), cols[k], 12); }
    out += legend(420, 34, [[C.pink, 'Central business district (CBD)', 'Offices and stores at the center'], [C.org, 'Zone of transition', 'Factories and run-down housing; newest immigrants'],
      [C.yel, 'Working-class homes', 'Workers who moved out of zone 2'], [C.grn, 'Middle-class homes', 'Better homes, single-family houses'], [C.blu, 'Commuter zone', 'Suburbs; people travel in to work']], { num: 1, max: 36 });
    out += note(420, 318, 'Burgess (1925), based on Chicago: the city grows outward in rings. As groups get richer they move out (invasion and succession).', 40);
    return svg(W, H, 'Burgess concentric zone model with five rings from the CBD to the commuter zone', out);
  });

  reg('hoyt', 6, 'Sector model (Hoyt)', function () {
    var W = 700, H = 410, out = '', cx = 200, cy = 205, R = 196, k;
    var cols = { 2: C.org, 3: C.yel, 4: C.grn, 5: C.pur };
    var S = [[0, 50, 4], [50, 80, 3], [80, 110, 2], [110, 150, 3], [150, 200, 4], [200, 250, 5], [250, 360, 4]];
    for (k = 0; k < S.length; k++) out += Pa(wedge(cx, cy, 34, R, S[k][0], S[k][1]), { f: cols[S[k][2]], fo: 0.42, s: C.ink, sw: 2 });
    out += Ci(cx, cy, 34, { f: C.pink, fo: 0.6, s: C.pink, sw: 2 });
    var rl = pol(cx, cy, 36, 95), rl2 = pol(cx, cy, R - 4, 95);
    out += Ln(rl[0], rl[1], rl2[0], rl2[1], { c: '#cfd3ee', w: 5 }) + Ln(rl[0], rl[1], rl2[0], rl2[1], { c: C.ink, w: 3, dash: '2 6' });
    var hw = pol(cx, cy, 36, 225), hw2 = pol(cx, cy, R - 4, 225);
    out += Ln(hw[0], hw[1], hw2[0], hw2[1], { c: '#5a6090', w: 7 }) + Ln(hw[0], hw[1], hw2[0], hw2[1], { c: C.yel, w: 1.5, dash: '6 6' });
    var pr = pol(cx, cy, 165, 95); out += pill(pr[0] + 52, pr[1] - 6, 'Rail line', { c: C.white, s: 12 });
    var ph = pol(cx, cy, 150, 225); out += pill(ph[0] + 60, ph[1] + 18, 'Main road', { c: C.yel, s: 12 });
    out += badge(cx, cy, '1', C.pink, 12);
    var lab = [[103, 2], [65, 3], [130, 3], [25, 4], [175, 4], [225, 5], [300, 4]];
    for (k = 0; k < lab.length; k++) { var p = pol(cx, cy, 112, lab[k][0]); out += badge(p[0], p[1], String(lab[k][1]), cols[lab[k][1]], 12); }
    out += legend(420, 34, [[C.pink, 'Central business district (CBD)', ''], [C.org, 'Wholesale and light manufacturing', 'Along the rail line'], [C.yel, 'Low-income homes', 'Next to the factories'],
      [C.grn, 'Middle-income homes', 'The biggest area'], [C.pur, 'High-income homes', 'Along the best road, away from industry']], { num: 1, max: 36 });
    out += note(420, 300, 'Hoyt (1939): the city grows in wedges (sectors) along transportation lines, not just in rings. A sector keeps its type as it grows outward.', 40);
    return svg(W, H, 'Hoyt sector model with wedges of industry and low-, middle-, and high-income housing along transportation lines', out);
  });

  reg('multiple-nuclei', 6, 'Multiple nuclei model (Harris and Ullman)', function () {
    var W = 700, H = 410, out = '', r, c, k;
    var M = [[3, 3, 4, 4, 4, 5], [2, 2, 1, 4, 4, 5], [3, 2, 1, 1, 4, 5], [3, 3, 3, 4, 7, 5], [6, 6, 3, 4, 4, 8], [9, 6, 3, 4, 8, 8]];
    var cols = { 1: C.pink, 2: C.org, 3: C.yel, 4: C.grn, 5: C.pur, 6: C.red, 7: C.blu, 8: C.teal, 9: C.mut };
    var gx = 22, gy = 30, cs = 58;
    for (r = 0; r < 6; r++) for (c = 0; c < 6; c++) out += Rc(gx + c * cs, gy + r * cs, cs, cs, { f: cols[M[r][c]], fo: 0.42 });
    out += gridLines(M, gx, gy, cs, C.ink, 3);
    var seen = {};
    for (r = 0; r < 6; r++) for (c = 0; c < 6; c++) {
      if (seen[r + ',' + c]) continue;
      var v = M[r][c], stack = [[r, c]], comp = [];
      seen[r + ',' + c] = 1;
      while (stack.length) {
        var q = stack.pop(); comp.push(q);
        var nb = [[q[0] + 1, q[1]], [q[0] - 1, q[1]], [q[0], q[1] + 1], [q[0], q[1] - 1]];
        for (k = 0; k < 4; k++) { var a = nb[k][0], b = nb[k][1]; if (a >= 0 && a < 6 && b >= 0 && b < 6 && !seen[a + ',' + b] && M[a][b] === v) { seen[a + ',' + b] = 1; stack.push([a, b]); } }
      }
      var mr = 0, mc = 0; for (k = 0; k < comp.length; k++) { mr += comp[k][0]; mc += comp[k][1]; } mr /= comp.length; mc /= comp.length;
      var best = comp[0], bd = 99; for (k = 0; k < comp.length; k++) { var dd = Math.pow(comp[k][0] - mr, 2) + Math.pow(comp[k][1] - mc, 2); if (dd < bd) { bd = dd; best = comp[k]; } }
      out += badge(gx + best[1] * cs + cs / 2, gy + best[0] * cs + cs / 2, String(v), cols[v], 13);
    }
    out += legend(400, 34, [[C.pink, 'Central business district'], [C.org, 'Wholesale, light manufacturing'], [C.yel, 'Low-income homes'], [C.grn, 'Middle-income homes'], [C.pur, 'High-income homes'],
      [C.red, 'Heavy manufacturing'], [C.blu, 'Outlying business district'], [C.teal, 'Residential suburb'], [C.mut, 'Industrial suburb']], { num: 1, gap: 11 });
    out += note(400, 316, 'Harris and Ullman (1945): a city grows around several centers (nuclei), like an airport, a university, or a port, not just one CBD. Similar activities cluster; clashing ones stay apart.', 40);
    return svg(W, H, 'Harris and Ullman multiple nuclei model with nine kinds of districts around several centers', out);
  });

  reg('galactic', 6, 'Galactic city (edge cities)', function () {
    var W = 720, H = 420, out = '', cx = 215, cy = 210, k;
    out += Ci(cx, cy, 196, { f: C.yel, fo: 0.08, s: C.yel, sw: 1, so: 0.4 });
    var rnd = rng(21);
    for (k = 0; k < 150; k++) {
      var a = rnd() * 360, rr = 50 + rnd() * 140, near = (a % 60) < 7 || (a % 60) > 53 || Math.abs(rr - 120) < 10;
      if (near) continue;
      var p = pol(cx, cy, rr, a); out += Rc(p[0] - 2.5, p[1] - 2.5, 5, 5, { f: C.yel, fo: 0.75, r: 1 });
    }
    for (k = 0; k < 6; k++) { var e = pol(cx, cy, 200, k * 60); out += Ln(cx, cy, e[0], e[1], { c: '#5a6090', w: 5 }); }
    out += Ci(cx, cy, 120, { s: '#5a6090', sw: 8 }) + Ci(cx, cy, 120, { s: C.yel, sw: 1.2, dash: '6 6' });
    out += Rc(cx - 18, cy - 18, 36, 36, { f: C.pink, fo: 0.5, s: C.pink, sw: 1.5, r: 4 }) + Rc(cx - 12, cy - 14, 8, 20, { f: C.pink }) + Rc(cx + 2, cy - 10, 9, 16, { f: C.pink });
    var ec = [0, 120, 240];
    for (k = 0; k < 3; k++) { var q = pol(cx, cy, 120, ec[k]); out += Rc(q[0] - 20, q[1] - 20, 40, 40, { f: C.blu, fo: 0.35, s: C.blu, sw: 1.5, r: 6 }) + Rc(q[0] - 12, q[1] - 14, 8, 22, { f: C.blu }) + Rc(q[0] - 1, q[1] - 10, 8, 18, { f: C.blu }) + Rc(q[0] + 9, q[1] - 4, 6, 12, { f: C.blu }); }
    var ap = pol(cx, cy, 165, 300); out += Rc(ap[0] - 26, ap[1] - 14, 52, 28, { f: C.mut, fo: 0.5, s: C.mut2, sw: 1.2, r: 4 }) + Ln(ap[0] - 20, ap[1] + 6, ap[0] + 20, ap[1] - 6, { c: C.white, w: 3 });
    var ip = pol(cx, cy, 165, 180); out += Rc(ip[0] - 16, ip[1] - 22, 32, 44, { f: C.org, fo: 0.45, s: C.org, sw: 1.5, r: 4 });
    out += legend(450, 40, [[C.pink, 'Old downtown (CBD)', 'Still there, but no longer the only center'], [C.blu, 'Edge cities', 'Offices, malls, and hotels near beltway exits'], [C.yel, 'Suburban homes', 'Spread out; most people drive'],
      ['#5a6090', 'Beltway and highways', 'A ring road links the edge cities'], [C.org, 'Industrial park', ''], [C.mut, 'Airport', '']], { max: 34 });
    out += note(450, 340, 'Example of an edge city: Tysons, Virginia, near Washington, D.C.', 34);
    return svg(W, H, 'Galactic city model with an old downtown, a beltway, and edge cities, suburbs, an industrial park, and an airport around it', out);
  });

  reg('latin-american-city', 6, 'Latin American city model (Griffin-Ford)', function () {
    var W = 720, H = 420, out = '', cx = 210, cy = 210, k;
    var Z = [[30, 80, C.grn], [80, 135, C.yel], [135, 192, C.org]];
    for (k = 2; k >= 0; k--) out += Pa(ring(cx, cy, Z[k][0], Z[k][1]), { f: Z[k][2], fo: 0.4, s: Z[k][2], sw: 1.2, fr: 1 });
    out += Pa(wedge(cx, cy, 30, 192, 66, 114), { f: C.pur, fo: 0.6, s: C.ink, sw: 2 });
    out += Pa(wedge(cx, cy, 30, 192, 238, 266), { f: C.red, fo: 0.55, s: C.ink, sw: 2 });
    out += Ci(cx, cy, 30, { f: C.pink, fo: 0.7, s: C.pink, sw: 2 });
    out += Ln(cx, cy - 30, cx, cy - 168, { c: C.yel, w: 5 });
    out += Rc(cx - 9, cy - 186, 18, 16, { f: C.blu, s: C.ink, sw: 1.5, r: 3 });
    out += badge(cx, cy, '1', C.pink, 12);
    var B = [[2, 78, 110, C.pur], [3, 30, 55, C.grn], [4, 30, 108, C.yel], [5, 30, 164, C.org], [6, 252, 110, C.red]];
    for (k = 0; k < B.length; k++) { var p = pol(cx, cy, B[k][2], B[k][1]); out += badge(p[0], p[1], String(B[k][0]), B[k][3], 12); }
    out += legend(430, 30, [[C.pink, 'CBD', 'The old colonial plaza, offices, and markets'], [C.pur, 'Spine and elite residential sector', 'A grand boulevard with rich homes and shops; ends at a mall'],
      [C.grn, 'Zone of maturity', 'Solid older homes with city services'], [C.yel, 'Zone of in situ accretion', 'Modest homes that families keep adding onto'],
      [C.org, 'Peripheral squatter settlements', 'Self-built homes, few services (favelas, barrios)'], [C.red, 'Disamenity sector', 'The poorest areas: by dumps, rivers, or ravines']], { num: 1, max: 38, gap: 7 });
    out += pill(cx + 46, cy - 178, 'Mall', { c: C.blu, s: 12 });
    return svg(W, H, 'Griffin-Ford Latin American city model with a CBD, a commercial spine and elite sector, rings of maturity, in situ accretion, and squatter settlements, and a disamenity sector', out);
  });

  reg('african-city', 6, 'Sub-Saharan African city model (de Blij)', function () {
    var W = 720, H = 420, out = '', cx = 215, cy = 210, k;
    var S = [[0, 50, C.yel], [50, 95, C.grn], [95, 150, C.yel], [150, 200, C.grn], [200, 245, C.yel], [245, 290, C.grn], [320, 360, C.yel]];
    for (k = 0; k < S.length; k++) out += Pa(wedge(cx, cy, 66, 150, S[k][0], S[k][1]), { f: S[k][2], fo: 0.38, s: C.ink, sw: 2 });
    out += Pa(wedge(cx, cy, 66, 192, 290, 320), { f: C.blu, fo: 0.4, s: C.ink, sw: 2 });
    out += Ci(cx, cy, 66, { f: C.card2, s: C.ink, sw: 2 });
    var tw2 = [[30, 175, 17], [125, 176, 15], [205, 174, 18], [262, 178, 13]];
    for (k = 0; k < tw2.length; k++) { var tp = pol(cx, cy, tw2[k][1], tw2[k][0]); out += blob(tp[0], tp[1], [tw2[k][2], tw2[k][2] * 0.8, tw2[k][2] * 1.05, tw2[k][2] * 0.75, tw2[k][2] * 0.95], { f: C.org, fo: 0.55, s: C.org, sw: 1.5 }, k); }
    out += '<clipPath id="hg-af-clip"><circle cx="' + (cx - 24) + '" cy="' + (cy - 14) + '" r="27"/></clipPath>';
    out += Ci(cx - 24, cy - 14, 27, { f: C.pink, fo: 0.55, s: C.pink, sw: 2 });
    var gl = ''; for (k = -24; k <= 24; k += 8) gl += 'M' + (cx - 24 + k) + ' ' + (cy - 44) + ' V' + (cy + 16) + ' M' + (cx - 54) + ' ' + (cy - 14 + k) + ' H' + (cx + 6) + ' ';
    out += Pa(gl, { s: C.white, sw: 0.8, op: 0.5, clip: 'hg-af-clip' });
    out += Ci(cx + 26, cy - 14, 24, { f: C.pur, fo: 0.6, s: C.pur, sw: 2 });
    out += Ci(cx + 1, cy + 30, 22, { f: C.teal, fo: 0.5, s: C.teal, sw: 2 });
    out += badge(cx - 24, cy - 14, '1', C.pink, 11) + badge(cx + 26, cy - 14, '2', C.pur, 11) + badge(cx + 1, cy + 30, '3', C.teal, 11);
    var B = [[4, 25, 108, C.yel], [5, 72, 108, C.grn], [6, 305, 170, C.blu], [7, 125, 176, C.org]];
    for (k = 0; k < B.length; k++) { var p = pol(cx, cy, B[k][2], B[k][1]); out += badge(p[0], p[1], String(B[k][0]), B[k][3], 12); }
    out += legend(440, 30, [[C.pink, 'Colonial CBD', 'Built by Europeans: a street grid, high-rises'], [C.pur, 'Traditional CBD', 'Older local shops; busy and crowded'], [C.teal, 'Market zone', 'Open-air market and street vendors'],
      [C.yel, 'Ethnic neighborhoods', 'Each group in its own area'], [C.grn, 'Mixed neighborhoods', 'Groups living together'], [C.blu, 'Mining and manufacturing', ''], [C.org, 'Informal satellite townships', 'Squatter settlements at the edge']], { num: 1, max: 36, gap: 6 });
    return svg(W, H, 'De Blij Sub-Saharan African city model with three CBDs, ethnic and mixed neighborhoods, a mining and manufacturing zone, and informal satellite townships', out);
  });

  reg('se-asian-city', 6, 'Southeast Asian city model (McGee)', function () {
    var W = 720, H = 430, out = '', cx = 228, cy = 334, k;
    out += Rc(10, cy, 440, 86, { f: C.blu, fo: 0.18, r: 8 }) + T(228, cy + 50, 'Sea or river', { s: 12.5, w: 700, c: C.blu });
    out += Pa(wedge(cx, cy, 170, 212, 0, 180), { f: '#2f9e6b', fo: 0.55, s: C.ink, sw: 1.5 });
    out += Pa(wedge(cx, cy, 110, 170, 0, 180), { f: C.yel, fo: 0.28, s: C.ink, sw: 1.5 });
    out += Pa(wedge(cx, cy, 110, 212, 66, 104), { f: C.pur, fo: 0.55, s: C.ink, sw: 2 });
    out += Pa(wedge(cx, cy, 45, 110, 0, 60), { f: C.org, fo: 0.5, s: C.ink, sw: 2 }) + Pa(wedge(cx, cy, 45, 110, 60, 110), { f: C.blu, fo: 0.5, s: C.ink, sw: 2 }) + Pa(wedge(cx, cy, 45, 110, 110, 180), { f: C.pink, fo: 0.5, s: C.ink, sw: 2 });
    out += Pa(wedge(cx, cy, 0, 45, 0, 180), { f: C.teal, fo: 0.6, s: C.ink, sw: 2 });
    var sq = [[40, 140, 13], [158, 140, 12], [168, 192, 11]];
    for (k = 0; k < sq.length; k++) { var s = pol(cx, cy, sq[k][1], sq[k][0]); out += blob(s[0], s[1], [sq[k][2], sq[k][2] * 0.8, sq[k][2], sq[k][2] * 0.7, sq[k][2] * 0.9], { f: C.red, fo: 0.75, s: C.red }, k); }
    var ie = pol(cx, cy, 191, 18); out += Rc(ie[0] - 15, ie[1] - 12, 30, 24, { f: C.mut, fo: 0.8, s: C.white, sw: 1, r: 3 });
    out += Pa('M' + (cx - 212) + ' ' + cy + ' H' + (cx + 212), { s: C.white, sw: 2 });
    var B = [[1, 90, 24, C.teal], [2, 145, 78, C.pink], [3, 30, 78, C.org], [4, 85, 78, C.blu], [5, 120, 140, C.yel], [6, 85, 165, C.pur], [7, 40, 140, C.red], [8, 140, 192, '#2f9e6b'], [9, 18, 191, C.mut]];
    for (k = 0; k < B.length; k++) { var p = pol(cx, cy, B[k][2], B[k][1]); out += badge(p[0], p[1], String(B[k][0]), B[k][3], 11); }
    out += note(20, 30, 'McGee (1967): the city grows around the old colonial port. There is no single CBD; its jobs are spread across several zones.', 58);
    out += legend(470, 24, [[C.teal, 'Port zone', 'Docks and trade: the start of the city'], [C.pink, 'Western commercial zone', 'Banks, offices, hotels from colonial days'], [C.org, 'Alien commercial zone', 'Shops run by Chinese merchants'],
      [C.blu, 'Government zone', ''], [C.yel, 'Mixed land use', 'Homes, shops, small factories'], [C.pur, 'New suburbs', 'Newer homes for the middle class'], [C.red, 'Squatter areas', 'Self-built homes, few services'],
      ['#2f9e6b', 'Market gardening', 'Small farms that feed the city'], [C.mut, 'Industrial estate', 'Planned factory parks']], { num: 1, max: 36, gap: 4, ts: 15 });
    return svg(W, H, 'McGee Southeast Asian city model built around a port with commercial, government, mixed, suburban, squatter, market gardening, and industrial zones', out);
  });

  reg('bid-rent', 6, 'Bid-rent theory', function () {
    var W = 680, H = 410, out = '', x0 = 72, x1 = 640, yB = 270, yT = 44, k;
    var L = [[100, 50, C.pink, 'Commercial'], [65, 18, C.org, 'Industrial'], [40, 7, C.yel, 'Residential']];
    function rent(k, d) { return L[k][0] - L[k][1] * d; }
    var cut = [0, (L[0][0] - L[1][0]) / (L[0][1] - L[1][1]), (L[1][0] - L[2][0]) / (L[1][1] - L[2][1]), L[2][0] / L[2][1]], dmax = 6.6;
    function X(d) { return x0 + d * (x1 - x0) / dmax; } function Y(v) { return yB - v * (yB - yT) / 100; }
    out += Rc(x0, yT, x1 - x0, yB - yT, { f: C.card, r: 6 });
    out += axes(x0, yB, x1, yT, 'Rent people will pay for land', '');
    for (k = 0; k < 3; k++) {
      var dz = Math.min(dmax, L[k][0] / L[k][1]);
      out += Ln(X(0), Y(rent(k, 0)), X(dz), Y(rent(k, dz)), { c: L[k][2], w: 1.4, dash: '5 5', op: 0.7 });
      out += Po([[X(cut[k]), Y(0)], [X(cut[k]), Y(rent(k, cut[k]))], [X(cut[k + 1]), Y(rent(k, cut[k + 1]))], [X(cut[k + 1]), Y(0)]], { f: L[k][2], fo: 0.28 });
      out += Ln(X(cut[k]), Y(rent(k, cut[k])), X(cut[k + 1]), Y(rent(k, cut[k + 1])), { c: L[k][2], w: 3.6 });
      if (k) out += Ln(X(cut[k]), Y(0), X(cut[k]), Y(rent(k, cut[k])), { c: C.white, w: 1, dash: '3 4', op: 0.6 });
      out += Rc(X(cut[k]), yB + 12, X(cut[k + 1]) - X(cut[k]) - 2, 28, { f: L[k][2], fo: 0.5, r: 4 }) + T((X(cut[k]) + X(cut[k + 1])) / 2, yB + 31, L[k][3], { s: 12.5, w: 800, c: C.white });
    }
    out += Rc(X(cut[3]), yB + 12, x1 - X(cut[3]), 28, { f: C.grn, fo: 0.3, r: 4 }) + T((X(cut[3]) + x1) / 2, yB + 31, 'Farms', { s: 12.5, w: 800, c: C.white });
    out += pill(X(1.05), Y(90), 'Commercial: steepest', { c: C.pink, s: 12 });
    out += pill(X(1.95), Y(48), 'Industrial', { c: C.org, s: 12 });
    out += pill(X(3.6), Y(26), 'Residential: flattest', { c: C.yel, s: 12 });
    out += T(x1, yB + 62, 'Distance from the CBD →', { a: 'end', s: 13, w: 700 });
    out += T(x0, yB + 62, 'CBD', { a: 'start', s: 13, w: 800, c: C.pink });
    out += note(x0, yB + 92, 'Each use outbids the others where its line is highest. Stores pay the most for the center (the most customers pass by); homes can’t pay as much, so they spread out where land is cheaper.', 88);
    return svg(W, H, 'Bid-rent curves for commercial, industrial, and residential land falling with distance from the CBD', out);
  });

  reg('rank-size', 6, 'Rank-size rule vs primate city', function () {
    var W = 720, H = 400, out = '', p, i;
    var D2 = [['Country A: rank-size rule', C.blu, [12, 6, 4, 3, 2.4, 2], '2nd city is 1/2 the biggest, 3rd is 1/3, and so on.', 'Close to this: the United States.'],
      ['Country B: primate city', C.pink, [12, 2.5, 1.8, 1.4, 1.2, 1], 'The biggest city is more than twice the 2nd; it dominates.', 'Like this: the United Kingdom (London), Mexico, Thailand.']];
    for (p = 0; p < 2; p++) {
      var x0 = 15 + p * 355, d = D2[p], bx = x0 + 44, yB = 250, yT = 70;
      var Y = function (v) { return yB - v * (yB - yT) / 14; };
      out += panel(x0, 12, 340, 376);
      out += T(x0 + 170, 40, d[0], { s: 15, w: 800, c: d[1] });
      for (i = 0; i <= 12; i += 4) out += Ln(bx - 4, Y(i), x0 + 326, Y(i), { c: C.line, w: 0.8 }) + T(bx - 8, Y(i) + 4, String(i), { a: 'end', s: 12, w: 600, c: C.mut });
      var dl = [];
      for (i = 0; i < 6; i++) {
        var x = bx + 8 + i * 46, v = d[2][i];
        out += Rc(x, Y(v), 32, yB - Y(v), { f: d[1], fo: 0.75, r: 3 });
        out += T(x + 16, Y(v) - 6, v + 'M', { s: 12, w: 700 });
        out += T(x + 16, yB + 16, ['1st', '2nd', '3rd', '4th', '5th', '6th'][i], { s: 12, w: 600, c: C.mut });
        dl.push([x + 16, Y(12 / (i + 1))]);
      }
      out += PL(dl, { s: C.white, sw: 1.6, dash: '4 4', op: 0.8 });
      out += T(bx - 30, 60, 'Millions of people', { a: 'start', s: 12, w: 600, c: C.mut2 });
      out += T(x0 + 170, yB + 36, 'City rank', { s: 12, w: 600, c: C.mut2 });
      out += TW(x0 + 170, yB + 64, d[3], 44, { s: 12.5, w: 600, lh: 15 }) + TW(x0 + 170, yB + 100, d[4], 44, { s: 12.5, w: 500, c: C.mut2, lh: 15 });
    }
    out += Ln(560, 80, 590, 80, { c: C.white, w: 1.6, dash: '4 4' }) + T(596, 84, 'rank-size', { a: 'start', s: 12, w: 600, c: C.mut2 });
    return svg(W, H, 'Bar charts of the six largest cities in a rank-size country and a primate-city country', out);
  });

  reg('central-place', 6, 'Central place theory (Christaller)', function () {
    var W = 720, H = 420, out = '', s = 46, cx = 225, cy = 210, i, j, h;
    out += '<clipPath id="hg-cp-clip"><rect x="15" y="12" width="420" height="396" rx="12"/></clipPath>';
    out += Rc(15, 12, 420, 396, { f: C.card, r: 12 });
    var pts = [];
    for (i = -9; i <= 9; i++) for (j = -9; j <= 9; j++) {
      var x = cx + i * s + j * s / 2, y = cy + j * s * Math.sqrt(3) / 2;
      if (x < -40 || x > 480 || y < -40 || y > 460) continue;
      var lvl = (((i % 3) + 3) % 3 === 0 && ((j % 3) + 3) % 3 === 0) ? 2 : (((i + 2 * j) % 3) + 3) % 3 === 0 ? 1 : 0;
      pts.push([x, y, lvl]);
    }
    var g0 = '', g1 = '', g2 = '';
    for (h = 0; h < pts.length; h++) {
      g0 += pd(hex(pts[h][0], pts[h][1], s / Math.sqrt(3), 30)) + 'Z ';
      if (pts[h][2] >= 1) g1 += pd(hex(pts[h][0], pts[h][1], s, 0)) + 'Z ';
      if (pts[h][2] === 2) g2 += pd(hex(pts[h][0], pts[h][1], s * Math.sqrt(3), 30)) + 'Z ';
    }
    out += Pa(g0, { s: C.mut, sw: 0.8, so: 0.6, clip: 'hg-cp-clip' });
    out += Pa(g1, { s: C.grn, sw: 1.8, clip: 'hg-cp-clip' });
    out += Pa(pd(hex(cx, cy, s * Math.sqrt(3), 30)) + 'Z', { f: C.pink, fo: 0.12 });
    out += Pa(g2, { s: C.pink, sw: 3, clip: 'hg-cp-clip' });
    for (h = 0; h < pts.length; h++) {
      var p = pts[h]; if (p[0] < 22 || p[0] > 428 || p[1] < 20 || p[1] > 400) continue;
      out += p[2] === 2 ? Ci(p[0], p[1], 9, { f: C.pink, s: C.ink, sw: 2 }) : p[2] === 1 ? Ci(p[0], p[1], 6, { f: C.grn, s: C.ink, sw: 1.5 }) : Ci(p[0], p[1], 3.5, { f: C.yel });
    }
    out += legend(452, 34, [[C.pink, 'City (high order)', 'Hospital, big mall, pro sports. Large market area; few of them.'], [C.grn, 'Town (middle order)', 'Supermarket, high school.'], [C.yel, 'Village (low order)', 'Gas station, small store. Small market area; many of them.']], { max: 34, ts: 16 });
    out += note(452, 230, 'Range: how far people will travel for a good or service.', 34);
    out += note(452, 276, 'Threshold: how many customers a business needs to stay open.', 34);
    out += note(452, 322, 'Christaller (1933) used hexagons so every place is served with no gaps or overlaps.', 34);
    return svg(W, H, 'Christaller central place theory: nested hexagon market areas around a city, towns, and villages', out);
  });

  reg('gravity-model', 6, 'Gravity model', function () {
    var W = 700, H = 380, out = '';
    out += Ci(140, 100, 52, { f: C.blu, fo: 0.45, s: C.blu, sw: 2.5 }) + T(140, 98, 'City A', { s: 14, w: 800, c: C.white }) + T(140, 116, '4 million', { s: 12.5, w: 600 });
    out += Ci(560, 100, 30, { f: C.pink, fo: 0.45, s: C.pink, sw: 2.5 }) + T(560, 146, 'City B', { s: 14, w: 800, c: C.white }) + T(560, 162, '1 million', { s: 12.5, w: 600 });
    out += Ar(196, 100, 526, 100, { c: C.yel, w: 2.5, both: true }) + T(361, 90, 'Distance (d)', { s: 13, w: 800, c: C.yel });
    out += Rc(130, 186, 440, 48, { f: C.card, s: C.yel, sw: 1.5, r: 12 });
    out += T(350, 216, 'Interaction = (Population A × Population B) ÷ d²', { s: 15, w: 800, c: C.white });
    var cards = [['Double a population', '→ 2 times the interaction', 'Bigger cities pull more trips, calls, and trade.', C.grn], ['Double the distance', '→ only 1/4 the interaction', 'Distance is squared, so it matters a lot.', C.pink],
      ['Big and close', '→ the most interaction', 'Example: New York and Philadelphia.', C.blu]];
    for (var i = 0; i < 3; i++) {
      var x = 15 + i * 227;
      out += Rc(x, 252, 217, 116, { f: C.card, r: 12 }) + Rc(x, 252, 217, 5, { f: cards[i][3], r: 2 });
      out += T(x + 108, 282, cards[i][0], { s: 14, w: 800, c: cards[i][3] }) + T(x + 108, 302, cards[i][1], { s: 13, w: 700, c: C.white });
      out += TW(x + 108, 326, cards[i][2], 30, { s: 12.5, w: 500, c: C.mut2, lh: 15 });
    }
    return svg(W, H, 'Gravity model: interaction between two cities grows with their populations and falls with the distance squared', out);
  });

  /* =================== Unit 7 =================== */
  reg('rostow', 7, 'Rostow’s stages of economic growth', function () {
    var W = 740, H = 420, out = '', i;
    var S = [['Traditional society', 'Subsistence farming; little technology or trade.'], ['Preconditions for take-off', 'Leaders invest in roads, schools, and banks; some cash crops.'],
      ['Take-off', 'A few industries (like textiles) grow fast; factories and cities boom.'], ['Drive to maturity', 'Technology spreads to many industries; more skilled jobs.'], ['High mass consumption', 'Most jobs are in services; people buy cars, homes, and gadgets.']];
    var cols = [C.red, C.org, C.yel, C.grn, C.blu];
    for (i = 0; i < 5; i++) {
      var x = 15 + i * 143, top = 372 - i * 62, cx = x + 70;
      out += Rc(x, top, 138, 408 - top, { f: cols[i], fo: 0.22, s: cols[i], sw: 2, r: 8 });
      out += T(cx, top + 30, String(i + 1), { s: 22, w: 800, c: cols[i] });
      var nl = wrap(S[i][0], 16), dl = wrap(S[i][1], 21), hgt = nl.length * 17 + dl.length * 15 + 6, y = top - 12 - hgt + 13;
      out += T(cx, y, nl, { s: 14, w: 800, c: C.white, lh: 17 });
      out += T(cx, y + nl.length * 17 + 4, dl, { s: 12, w: 500, c: C.mut2, lh: 15 });
    }
    return svg(W, H, 'Rostow’s five stages of growth drawn as stairs from traditional society to high mass consumption', out);
  });

  reg('world-systems', 7, 'World-systems theory (Wallerstein)', function () {
    var W = 720, H = 400, out = '', cx = 200, cy = 205;
    out += Ci(cx, cy, 186, { f: C.org, fo: 0.25, s: C.org, sw: 2 }) + Ci(cx, cy, 122, { f: C.yel, fo: 0.3, s: C.yel, sw: 2 }) + Ci(cx, cy, 58, { f: C.blu, fo: 0.5, s: C.blu, sw: 2 });
    out += T(cx, cy + 5, 'Core', { s: 16, w: 800, c: C.white });
    out += T(cx, cy - 92, 'Semi-periphery', { s: 14, w: 800, c: C.white });
    out += T(cx, cy - 150, 'Periphery', { s: 14, w: 800, c: C.white });
    out += ArQ(cx - 170, cy + 40, cx - 120, cy + 80, cx - 52, cy + 22, { c: C.grn, w: 3, h: 12 });
    out += ArQ(cx + 52, cy + 22, cx + 120, cy + 80, cx + 170, cy + 40, { c: C.pink, w: 3, h: 12 });
    out += pill(cx - 96, cy + 118, 'Raw materials,\ncheap labor, profits', { c: C.grn, s: 12 });
    out += pill(cx + 96, cy + 118, 'Factory goods,\ninvestment', { c: C.pink, s: 12 });
    var R = [['Core', C.blu, 'Rich, high-tech, high wages; controls trade and money.', 'Examples: the United States, Japan, Germany.'],
      ['Semi-periphery', C.yel, 'Some industry and growing cities; both exploited and exploiting.', 'Examples: Brazil, India, China, Mexico.'],
      ['Periphery', C.org, 'Raw materials, farming, low wages, little power.', 'Examples: Chad, Haiti.']];
    var y = 36;
    for (var i = 0; i < 3; i++) {
      out += T(410, y, R[i][0], { a: 'start', s: 14.5, w: 800, c: R[i][1] });
      var L = wrap(R[i][2], 40); out += T(410, y + 19, L, { a: 'start', s: 12.5, w: 600, lh: 15 });
      var L2 = wrap(R[i][3], 40); out += T(410, y + 23 + L.length * 15, L2, { a: 'start', s: 12.5, w: 500, c: C.mut2, lh: 15 });
      y += 40 + (L.length + L2.length) * 15 + 8;
    }
    out += note(410, y + 4, 'Wallerstein (1974): one world economy links every country, and wealth flows toward the core.', 40);
    return svg(W, H, 'Wallerstein world-systems theory: core, semi-periphery, and periphery with flows of goods and money', out);
  });

  reg('weber', 7, 'Weber’s least-cost theory', function () {
    var W = 720, H = 400, out = '', k;
    var V = [[60, 296, 2, 'Raw material 1', '(iron ore)', C.org], [360, 296, 2, 'Raw material 2', '(coal)', C.org], [210, 60, 1.5, 'Market', '(city)', C.blu]];
    var x = 210, y = 220;
    for (var it = 0; it < 200; it++) { var nx = 0, ny = 0, dn = 0; for (k = 0; k < 3; k++) { var d = Math.max(1e-6, Math.sqrt(Math.pow(x - V[k][0], 2) + Math.pow(y - V[k][1], 2))); nx += V[k][2] * V[k][0] / d; ny += V[k][2] * V[k][1] / d; dn += V[k][2] / d; } x = nx / dn; y = ny / dn; }
    out += Po([[V[0][0], V[0][1]], [V[1][0], V[1][1]], [V[2][0], V[2][1]]], { f: C.card, s: C.mut, sw: 1.5, dash: '6 5' });
    for (k = 0; k < 3; k++) out += Ln(x, y, V[k][0], V[k][1], { c: V[k][5], w: 1.5 + V[k][2], op: 0.75 });
    for (k = 0; k < 3; k++) {
      out += Ci(V[k][0], V[k][1], 10, { f: V[k][5], s: C.ink, sw: 2 });
      var ly = k === 2 ? V[k][1] - 34 : V[k][1] + 26;
      out += T(V[k][0], ly, V[k][3], { s: 12.5, w: 800, c: C.white }) + T(V[k][0], ly + 15, V[k][4], { s: 12, w: 500, c: C.mut2 });
    }
    out += Rc(x - 9, y - 9, 18, 18, { f: C.yel, s: C.ink, sw: 2, r: 3 });
    out += pill(x + 66, y - 36, 'Least-cost factory', { c: C.yel, s: 12 });
    out += note(24, 356, 'Weber (1909): put the factory where total shipping cost is lowest. Thicker line = heavier load to ship.', 56);
    var P = [['Weight-losing (bulk-reducing)', 'The product weighs less than its inputs, so build near the raw materials.', 'Examples: copper smelting, lumber, steel.', 0],
      ['Weight-gaining (bulk-gaining)', 'The product weighs more (water is added), so build near the market.', 'Examples: soft drink and beer bottling.', 1]];
    for (k = 0; k < 2; k++) {
      var py = 12 + k * 194;
      out += panel(415, py, 290, 184);
      out += T(430, py + 26, P[k][0], { a: 'start', s: 14, w: 800, c: k ? C.blu : C.org });
      out += Ln(445, py + 66, 675, py + 66, { c: C.mut, w: 2, dash: '5 4' });
      out += Ci(445, py + 66, 8, { f: C.org }) + Ci(675, py + 66, 8, { f: C.blu });
      out += T(445, py + 92, 'Raw material', { s: 12, w: 600, c: C.mut2 }) + T(675, py + 92, 'Market', { s: 12, w: 600, c: C.mut2 });
      var fx = k ? 640 : 480; out += Rc(fx - 9, py + 57, 18, 18, { f: C.yel, s: C.ink, sw: 2, r: 3 });
      out += TW(430, py + 118, P[k][1], 40, { a: 'start', s: 12.5, w: 600, lh: 15 }) + T(430, py + 118 + wrap(P[k][1], 40).length * 15 + 4, P[k][2], { a: 'start', s: 12, w: 500, c: C.mut2 });
    }
    return svg(W, H, 'Weber least-cost triangle with two raw material sources and a market, plus weight-losing and weight-gaining industries', out);
  });

  reg('sectors', 7, 'Economic sectors and development', function () {
    var W = 720, H = 360, out = '', i, k;
    var cols = [C.grn, C.org, C.blu], names = ['Primary', 'Secondary', 'Tertiary'], ex = ['farming, fishing, mining', 'factories, building', 'services: stores, schools, offices'];
    for (k = 0; k < 3; k++) { var lx = 20 + k * 233; out += Rc(lx, 18, 16, 16, { f: cols[k], fo: 0.85, r: 3 }) + T(lx + 24, 31, names[k], { a: 'start', s: 13.5, w: 800, c: C.white }) + T(lx + 24, 48, ex[k], { a: 'start', s: 12, w: 500, c: C.mut2 }); }
    var R = [['Country A', 'less developed', [65, 10, 25]], ['Country B', 'middle', [30, 25, 45]], ['Country C', 'more developed', [2, 20, 78]]];
    var x0 = 180, x1 = 700;
    for (i = 0; i < 3; i++) {
      var y = 78 + i * 80, x = x0;
      out += T(20, y + 26, R[i][0], { a: 'start', s: 14, w: 800, c: C.white }) + T(20, y + 44, '(' + R[i][1] + ')', { a: 'start', s: 12.5, w: 500, c: C.mut2 });
      for (k = 0; k < 3; k++) {
        var w = R[i][2][k] * (x1 - x0) / 100;
        out += Rc(x, y, w - 2, 56, { f: cols[k], fo: 0.75, r: 4 });
        if (w > 44) out += T(x + w / 2, y + 33, R[i][2][k] + '%', { s: 13.5, w: 800, c: C.ink });
        else out += T(x + w / 2, y - 6, R[i][2][k] + '%', { s: 12, w: 700, c: cols[k] });
        x += w;
      }
    }
    out += note(20, 326, 'As countries develop, jobs shift from primary to secondary to tertiary. Many rich countries also have quaternary (information) and quinary (top decision-making) jobs. Made-up numbers.', 105);
    return svg(W, H, 'Stacked bars of primary, secondary, and tertiary jobs in a less developed, a middle, and a more developed country', out);
  });

  reg('dev-measures', 7, 'Measures of development', function () {
    var W = 720, H = 430, out = '', i;
    var Cd = [['GDP', 'Gross domestic product', 'Value of all goods and services made INSIDE a country’s borders in a year, no matter who owns the company.', 'A Toyota plant in Kentucky counts in U.S. GDP.', C.blu],
      ['GNI', 'Gross national income', 'Income earned by a country’s people and companies, wherever they are. GNI = GDP + income from abroad − income sent to foreign owners.', 'Toyota’s Kentucky profits count in Japan’s GNI.', C.grn],
      ['GNI per capita (PPP)', 'Per person, adjusted for prices', 'GNI ÷ population, adjusted with purchasing power parity so a dollar buys the same basket everywhere.', 'The best single money number for comparing countries.', C.yel]];
    for (i = 0; i < 3; i++) {
      var x = 15 + (i % 2) * 352, y = 12 + Math.floor(i / 2) * 208;
      out += Rc(x, y, 338, 198, { f: C.card, r: 12 }) + Rc(x, y, 6, 198, { f: Cd[i][4] });
      out += T(x + 22, y + 30, Cd[i][0], { a: 'start', s: 17, w: 800, c: Cd[i][4] }) + T(x + 22, y + 50, Cd[i][1], { a: 'start', s: 12.5, w: 600, c: C.mut2 });
      var L = wrap(Cd[i][2], 46); out += T(x + 22, y + 76, L, { a: 'start', s: 12.5, w: 600, lh: 15.5 });
      out += TW(x + 22, y + 86 + L.length * 15.5, 'Example: ' + Cd[i][3], 46, { a: 'start', s: 12.5, w: 500, c: C.mut2, lh: 15.5 });
    }
    var x2 = 367, y2 = 220;
    out += Rc(x2, y2, 338, 198, { f: C.card, r: 12 }) + Rc(x2, y2, 6, 198, { f: C.pink });
    out += T(x2 + 22, y2 + 30, 'HDI', { a: 'start', s: 17, w: 800, c: C.pink }) + T(x2 + 22, y2 + 50, 'Human Development Index (UN)', { a: 'start', s: 12.5, w: 600, c: C.mut2 });
    var ing = [['Health', 'life expectancy at birth'], ['Education', 'years of schooling'], ['Income', 'GNI per capita (PPP)']];
    for (i = 0; i < 3; i++) { var yy = y2 + 64 + i * 32; out += Rc(x2 + 20, yy, 304, 26, { f: C.pink, fo: 0.12, s: C.pink, sw: 1, r: 8 }) + T(x2 + 32, yy + 18, ing[i][0], { a: 'start', s: 12.5, w: 800, c: C.white }) + T(x2 + 106, yy + 18, ing[i][1], { a: 'start', s: 12, w: 500, c: C.txt }); }
    out += T(x2 + 22, y2 + 182, 'Score from 0 to 1; higher = more developed.', { a: 'start', s: 12.5, w: 700, c: C.yel });
    return svg(W, H, 'GDP, GNI, GNI per capita at purchasing power parity, and the three ingredients of the Human Development Index', out);
  });

  reg('gii-hdi', 7, 'Gender Inequality Index vs HDI', function () {
    var W = 680, H = 420, out = '', i, x0 = 80, x1 = 640, yB = 330, yT = 44;
    function X(v) { return x0 + (v - 0.35) * (x1 - x0) / 0.65; } function Y(v) { return yB - v * (yB - yT) / 0.7; }
    var P = [[0.40, 0.62], [0.45, 0.58], [0.48, 0.66], [0.52, 0.55], [0.58, 0.50], [0.61, 0.42], [0.65, 0.47], [0.70, 0.38], [0.74, 0.33], [0.78, 0.25], [0.82, 0.20], [0.86, 0.15], [0.90, 0.08], [0.94, 0.05], [0.81, 0.46]];
    out += Rc(x0, yT, x1 - x0, yB - yT, { f: C.card, r: 6 });
    for (i = 0; i <= 7; i++) { var g = i / 10; out += Ln(x0, Y(g), x1, Y(g), { c: C.line, w: 0.7 }) + T(x0 - 8, Y(g) + 4, g.toFixed(1), { a: 'end', s: 12, w: 600, c: C.mut }); }
    for (i = 4; i <= 10; i++) { var h = i / 10; out += T(X(h), yB + 18, h.toFixed(1), { s: 12, w: 600, c: C.mut }); }
    out += axes(x0, yB, x1, yT, 'Gender Inequality Index (higher = less equal)', '');
    out += T(x1, yB + 42, 'Human Development Index (higher = more developed) →', { a: 'end', s: 13, w: 700 });
    var n = P.length - 1, sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (i = 0; i < n; i++) { sx += P[i][0]; sy += P[i][1]; sxx += P[i][0] * P[i][0]; sxy += P[i][0] * P[i][1]; }
    var m = (n * sxy - sx * sy) / (n * sxx - sx * sx), b = (sy - m * sx) / n;
    out += Ln(X(0.37), Y(m * 0.37 + b), X(0.97), Y(m * 0.97 + b), { c: C.pink, w: 2.5, dash: '7 5' });
    for (i = 0; i < P.length; i++) {
      var out1 = i === P.length - 1;
      out += Ci(X(P[i][0]), Y(P[i][1]), 7, { f: out1 ? C.yel : C.blu, s: C.ink, sw: 1.5 });
      out += T(X(P[i][0]) + 10, Y(P[i][1]) - 7, String.fromCharCode(65 + i), { a: 'start', s: 12, w: 800, c: out1 ? C.yel : C.txt });
    }
    out += pill(X(0.81) + 10, Y(0.46) - 40, 'Country O: high HDI, but a high GII', { c: C.yel, s: 12 });
    out += T(X(0.81) + 10, Y(0.66), 'Dashed line = the trend', { s: 12.5, w: 800, c: C.pink });
    out += T(x0, yB + 70, 'Made-up countries. As HDI rises, GII usually falls, but wealth alone does not guarantee it.', { a: 'start', s: 12.5, w: 500, c: C.mut2 });
    return svg(W, H, 'Scatter plot of made-up countries: as HDI rises, the Gender Inequality Index falls', out);
  });

  HG.graphNames = NAMES; HG.graphUnit = UNIT;
  var cache = {};
  HG.g = function (id) { if (!D.hasOwnProperty(id)) return ''; if (!cache[id]) cache[id] = D[id](); return cache[id]; };
})();
