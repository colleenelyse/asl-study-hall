window.GV = window.GV || {}; GV.U = GV.U || {};
/* asl.cool/gov: our own diagrams for AP U.S. Government and Politics. Original drawings:
   flowcharts, comparison tables, Venn diagrams, timelines, and labeled box-and-arrow pictures.
   Text blocks size their boxes from their own line counts, so text stays inside.
   GV.g(id) returns SVG markup; GV.graphNames and GV.graphUnit list every diagram. */
(function () {
  var C = { pink: '#f2668b', yel: '#f5c537', grn: '#3ecf8e', pur: '#a685f2', blu: '#4ab0f5', org: '#ff9f43', red: '#ff6b6b', teal: '#5ee0e0',
    txt: '#d6d9f2', mut: '#8b91b8', mut2: '#aab0d6', bg: '#12142a', card: '#1b1e3a', card2: '#262b52', ink: '#0f1126', line: '#3a4174', white: '#ffffff' };
  GV.C = C;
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

  /* ---------- text blocks that size themselves (so text never leaves its box) ---------- */
  function cw(size, bold) { return size * (bold ? 0.57 : 0.53); }
  function wl(s, width, size, bold) { return wrap(s, Math.max(5, Math.floor(width / cw(size, bold)))); }
  function hT(t, c, s) { s = s || 14.5; return { t: t, s: s, w: 800, c: c || C.white, lh: Math.round(s * 1.22) }; }
  function bT(t, c) { return { t: t, s: 12.5, w: 600, c: c || C.txt, lh: 15.5 }; }
  function mT(t) { return { t: t, s: 12, w: 500, c: C.mut2, lh: 15 }; }
  function kT(t, c) { return { t: t, s: 12, w: 800, c: c || C.yel, lh: 15, gap: 7 }; }
  function bu(it, c) { it.bu = c || C.mut; it.gap = it.gap == null ? 6 : it.gap; return it; }
  /* stack of text items; returns {m: markup, h: height} */
  function stk(x, y, width, items, a) {
    var m = '', yy = y, i, first = true;
    a = a || 'start';
    for (i = 0; i < items.length; i++) {
      var it = items[i]; if (!it) continue;
      if (!first) yy += (it.gap != null ? it.gap : 4);
      first = false;
      var ind = it.bu ? 14 : 0, L = wl(it.t, width - ind, it.s, it.w >= 700);
      if (it.bu) m += Ci(x + 4, yy + it.s * 0.6, 3.5, { f: it.bu });
      var tx = a === 'middle' ? x + width / 2 : x + ind;
      m += T(tx, yy + it.s * 0.92, L, { s: it.s, w: it.w, c: it.c, a: a, lh: it.lh, it: it.it });
      yy += L.length * it.lh;
    }
    return { m: m, h: yy - y };
  }
  function sh(width, items) { return stk(0, 0, width, items).h; }
  function box(x, y, w, h, col, fo) { return Rc(x, y, w, h, { f: col, fo: fo == null ? 0.12 : fo, s: col, sw: 1.6, r: 12 }); }
  /* a row of equal-height cards. list: [{c: color, it: items, a: anchor, ic: fn(x, y, w) for the icon strip}] */
  function cards(x, y, w, gap, list, o) {
    o = o || {}; var n = list.length, cwid = (w - gap * (n - 1)) / n, pad = o.pad || 12, top = o.top || 0, h = 0, i, m = '';
    for (i = 0; i < n; i++) h = Math.max(h, stk(0, 0, cwid - 2 * pad, list[i].it, list[i].a).h + 2 * pad + top);
    for (i = 0; i < n; i++) {
      var cx = x + i * (cwid + gap);
      m += box(cx, y, cwid, h, list[i].c, o.fo);
      if (list[i].ic) m += list[i].ic(cx, y, cwid);
      m += stk(cx + pad, y + pad + top, cwid - 2 * pad, list[i].it, list[i].a).m;
    }
    return { m: m, h: h, w: cwid };
  }
  /* table: widths per column, head [[text, color]], rows of cells (string or items) */
  function table(x, y, widths, head, rows, o) {
    o = o || {}; var pad = 9, m = '', yy = y, i, j, n = widths.length;
    function its(v, j, hd) {
      if (typeof v !== 'string') return v;
      if (hd) return [hT(v, C.white, 13.5)];
      if (j === 0 && !o.plainFirst) return [{ t: v, s: 13, w: 800, c: C.white, lh: 16 }];
      return [bT(v)];
    }
    var all = [head].concat(rows);
    for (i = 0; i < all.length; i++) {
      var h = 0, xx = x;
      for (j = 0; j < n; j++) { var cv = i === 0 ? (head[j] && head[j][0]) : all[i][j]; if (cv !== '' && cv != null) h = Math.max(h, sh(widths[j] - 2 * pad, its(cv, j, i === 0))); }
      h += 2 * pad;
      for (j = 0; j < n; j++) {
        var v = all[i][j], hc = i === 0 ? (head[j] && head[j][1]) : null;
        if (i === 0) { if (head[j] && head[j][0]) { m += Rc(xx + 1.5, yy + 1.5, widths[j] - 3, h - 3, { f: hc || C.card2, fo: hc ? 0.32 : 1, s: hc || C.line, sw: 1.2, r: 7 }); m += stk(xx + pad, yy + pad, widths[j] - 2 * pad, its(head[j][0], j, true), o.ha || 'start').m; } }
        else {
          var rc = o.rowCol ? o.rowCol[i - 1] : null;
          m += Rc(xx + 1.5, yy + 1.5, widths[j] - 3, h - 3, { f: j === 0 ? (rc || C.card2) : C.card, fo: j === 0 && rc ? 0.25 : 1, s: j === 0 && rc ? rc : null, r: 7 });
          if (v !== '' && v != null) m += stk(xx + pad, yy + pad, widths[j] - 2 * pad, its(v, j, false)).m;
        }
        xx += widths[j];
      }
      yy += h;
    }
    return { m: m, h: yy - y };
  }
  function person(x, y, s, col, op) { /* (x, y) = feet center, s = head radius */
    var o = { f: col }; if (op != null) o.op = op;
    return Ci(x, y - s * 3.1, s, o) + Pa('M' + r1(x - s * 1.5) + ' ' + r1(y) + ' Q' + r1(x - s * 1.5) + ' ' + r1(y - s * 2.1) + ' ' + r1(x) + ' ' + r1(y - s * 2.1) + ' Q' + r1(x + s * 1.5) + ' ' + r1(y - s * 2.1) + ' ' + r1(x + s * 1.5) + ' ' + r1(y) + 'Z', o);
  }
  function chip(x, y, s, col, o) { /* left-aligned chip, (x, y) = left middle; returns {m, w} */
    o = o || {}; var size = o.s || 12, w = tw(s, size, 800) + 16;
    return { m: Rc(x, y - 11, w, 22, { f: col, fo: 0.25, s: col, sw: 1.2, r: 11 }) + T(x + w / 2, y + 4.3, s, { s: size, w: 800, c: C.white }), w: w };
  }
  function chips(x, y, list) { var m = '', xx = x; for (var i = 0; i < list.length; i++) { var c = chip(xx, y, list[i][0], list[i][1]); m += c.m; xx += c.w + 6; } return m; }
  function coin(x, y, r) { return Ci(x, y, r, { f: C.yel, s: '#b8901c', sw: 2 }) + T(x, y, '$', { s: r * 1.15, w: 800, c: C.ink, v: 'c' }); }
  function vmid(y0, y1, h) { return (y0 + y1) / 2 - h / 2; }
  /* triangle of three boxes with a pair of arrows on each side */
  function triPair(P, Q, c1, c2, off) {
    var dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L * off, ny = dx / L * off;
    return Ar(P[0] + nx, P[1] + ny, Q[0] + nx, Q[1] + ny, { c: c1, w: 3, h: 13 }) + Ar(Q[0] - nx, Q[1] - ny, P[0] - nx, P[1] - ny, { c: c2, w: 3, h: 13 });
  }
  function triBox(cx, cy, t, sub, col) {
    return Rc(cx - 125, cy - 38, 250, 76, { f: col, fo: 0.25, s: col, sw: 2.2, r: 14 }) + T(cx, cy - 6, t, { s: 16, w: 800, c: C.white }) + T(cx, cy + 16, sub, { s: 12.5, w: 600, c: C.mut2 });
  }
  /* A top, B bottom left, Cn bottom right: [title, sub, color]; arrows: A→B outer, A→C outer, B→C below */
  function tri3(A, B, Cn, pills, foot) {
    var W = 800, out = '', a = [400, 54], b = [140, 522], c = [660, 522];
    out += triPair([306, 94], [176, 482], A[2], B[2], 12);
    out += triPair([494, 94], [624, 482], A[2], Cn[2], -12);
    out += triPair([267, 522], [533, 522], B[2], Cn[2], 12);
    out += triBox(a[0], a[1], A[0], A[1], A[2]) + triBox(b[0], b[1], B[0], B[1], B[2]) + triBox(c[0], c[1], Cn[0], Cn[1], Cn[2]);
    for (var i = 0; i < pills.length; i++) out += pill(pills[i][0], pills[i][1], pills[i][2], { c: pills[i][3], s: 12.5 });
    var y = 606, f = stk(30, y, W - 60, foot, 'middle');
    out += f.m;
    return { m: out, h: y + f.h + 16, W: W };
  }
  /* left and right columns of cards around a center picture */
  function hub(W, colW, left, right, centerFn, gap) {
    gap = gap || 14; var pad = 12, out = '', hl = 0, hr = 0, i, hs = [[], []], sides = [left, right];
    for (var s = 0; s < 2; s++) for (i = 0; i < sides[s].length; i++) { var h = sh(colW - 2 * pad, sides[s][i].it) + 2 * pad; hs[s].push(h); if (s) hr += h + gap; else hl += h + gap; }
    var H = Math.max(hl, hr) - gap, top = 14, pos = [[], []];
    for (s = 0; s < 2; s++) {
      var tot = (s ? hr : hl) - gap, yy = top + (H - tot) / 2, x = s ? W - 14 - colW : 14;
      for (i = 0; i < sides[s].length; i++) {
        var it = sides[s][i];
        out += box(x, yy, colW, hs[s][i], it.c) + stk(x + pad, yy + pad, colW - 2 * pad, it.it).m;
        pos[s].push([s ? x : x + colW, yy + hs[s][i] / 2, it.c]);
        yy += hs[s][i] + gap;
      }
    }
    var cx = W / 2, cy = top + H / 2;
    out = centerFn(cx, cy, pos) + out;
    return { m: out, h: top + H };
  }

  /* =================== Unit 1 =================== */
  reg('democracy-models', 1, 'Three models of democracy', function () {
    var W = 760, out = '', cols = [C.grn, C.blu, C.pur];
    function gov(cx, y) { return Rc(cx - 52, y + 12, 104, 26, { f: C.card2, s: C.mut2, sw: 1.3, r: 6 }) + T(cx, y + 30, 'Government', { s: 12, w: 800, c: C.white }); }
    var ic = [
      function (x, y, w) { var m = gov(x + w / 2, y), i; for (i = 0; i < 7; i++) { var px = x + w / 2 + (i - 3) * 28; m += Ar(px, y + 70, x + w / 2 + (i - 3) * 10, y + 42, { c: cols[0], w: 1.6, h: 7 }) + person(px, y + 100, 5, cols[0]); } return m; },
      function (x, y, w) { var m = gov(x + w / 2, y), gc = [C.yel, C.org, C.teal], g, k; for (g = 0; g < 3; g++) { var gx = x + w / 2 + (g - 1) * 70; m += Ar(gx, y + 70, x + w / 2 + (g - 1) * 26, y + 42, { c: gc[g], w: 3, h: 10 }); for (k = -1; k <= 1; k++) m += person(gx + k * 16, y + 100, 5, gc[g]); } return m; },
      function (x, y, w) { var m = gov(x + w / 2, y), i; for (i = 0; i < 7; i++) { var px = x + w / 2 + (i - 3) * 28, el = i === 2 || i === 4; if (el) m += Ar(px, y + 70, x + w / 2 + (i - 3) * 10, y + 42, { c: cols[2], w: 2.2, h: 8 }); m += person(px, y + 100, 5, el ? cols[2] : C.mut, el ? null : 0.55); } return m; }];
    var D3 = [
      ['Participatory democracy', 'As many citizens as possible, taking part directly in decisions.', 'A New England town meeting, or a state ballot initiative or referendum where voters decide a law. Brutus No. 1 worried a large republic would be too far from the people.'],
      ['Pluralist democracy', 'Many groups that compete with each other; no one group wins every time.', 'Interest groups such as AARP, the National Rifle Association, and the Sierra Club lobbying Congress. Federalist No. 10: many competing factions in a large republic keep any one from taking over.'],
      ['Elite democracy', 'A small number of wealthy, educated, or well-connected people.', 'The Electoral College, and senators chosen by state legislatures until the 17th Amendment (1913).']];
    var list = [];
    for (var i = 0; i < 3; i++) list.push({ c: cols[i], ic: ic[i], it: [hT(D3[i][0], cols[i]), kT('Who holds power', C.yel), bT(D3[i][1]), kT('Example', C.yel), mT(D3[i][2])] });
    var r = cards(14, 14, W - 28, 12, list, { top: 104 });
    out += r.m;
    var y = 14 + r.h + 22;
    out += T(W / 2, y, 'All three models can be seen in the U.S. today.', { s: 12.5, w: 600, c: C.mut2 });
    return svg(W, y + 14, 'Participatory, pluralist, and elite democracy: who holds power in each, with examples', out);
  });

  reg('articles-vs-constitution', 1, 'Articles of Confederation vs the Constitution', function () {
    var W = 760, out = '', y = 14, lw = 324, lx = 14, rx = W - 14 - lw;
    var R = [
      ['Congress could not tax; it could only ask the states for money.', 'Congress can lay and collect taxes.'],
      ['No national army; Shays’ Rebellion (1786–1787) showed the national government could not keep order.', 'Congress can raise an army and navy; the President is commander in chief.'],
      ['Congress could not regulate trade between the states.', 'The commerce clause lets Congress regulate trade among the states and with other nations.'],
      ['No executive branch to carry out laws.', 'A President heads the executive branch (Article II).'],
      ['No national court system.', 'A Supreme Court and lower federal courts (Article III).'],
      ['Each state had one vote in a one-house Congress.', 'A two-house Congress: the House by population, the Senate with two per state.'],
      ['Laws needed 9 of 13 states to pass.', 'Laws need a simple majority in both houses, plus the President’s signature (or an override).'],
      ['Amendments needed all 13 states to agree.', 'Amendments need 3/4 of the states to ratify.'],
      ['States printed their own money.', 'Only Congress can coin money.']];
    out += Rc(lx, y, lw, 34, { f: C.pink, fo: 0.3, s: C.pink, sw: 1.5, r: 9 }) + T(lx + lw / 2, y + 22, 'Weakness under the Articles (1781–1789)', { s: 13.5, w: 800, c: C.white });
    out += Rc(rx, y, lw, 34, { f: C.grn, fo: 0.3, s: C.grn, sw: 1.5, r: 9 }) + T(rx + lw / 2, y + 22, 'How the Constitution fixed it (1789)', { s: 13.5, w: 800, c: C.white });
    y += 44;
    for (var i = 0; i < R.length; i++) {
      var a = [bT(R[i][0])], b = [bT(R[i][1])], h = Math.max(sh(lw - 24, a), sh(lw - 24, b)) + 20;
      out += box(lx, y, lw, h, C.pink, 0.1) + stk(lx + 12, vmid(y, y + h, sh(lw - 24, a)), lw - 24, a).m;
      out += box(rx, y, lw, h, C.grn, 0.1) + stk(rx + 12, vmid(y, y + h, sh(lw - 24, b)), lw - 24, b).m;
      out += Ar(lx + lw + 8, y + h / 2, rx - 8, y + h / 2, { c: C.yel, w: 2.6, h: 11 });
      y += h + 7;
    }
    return svg(W, y + 7, 'Weaknesses of the Articles of Confederation and how the Constitution fixed each one', out);
  });

  reg('compromises', 1, 'Compromises at the Constitutional Convention', function () {
    var W = 760, out = '', y = 14;
    var Cm = [
      [C.blu, 'Great (Connecticut) Compromise', 'Large states (Virginia Plan) wanted', 'Representation based on population.', 'Small states (New Jersey Plan) wanted', 'Equal representation for every state.', 'A two-house Congress: the House by population, the Senate with two senators per state.'],
      [C.org, 'Three-Fifths Compromise', 'Southern states wanted', 'To count enslaved people fully, to get more House seats.', 'Northern states wanted', 'Not to count enslaved people for representation.', 'Three of every five enslaved people were counted for House seats and direct taxes. (Ended by the 13th and 14th Amendments.)'],
      [C.pur, 'Electoral College', 'Some delegates wanted', 'Congress to choose the President.', 'Others wanted', 'The people to elect the President directly.', 'Each state picks electors equal to its House seats plus its two senators; the electors choose the President.'],
      [C.teal, 'Commerce and Slave Trade Compromise', 'Northern states wanted', 'Congress to regulate trade, including taxes on imports and exports.', 'Southern states wanted', 'No taxes on their exports and no ban on the slave trade.', 'Congress can regulate interstate and foreign trade, but cannot tax exports, and could not ban the import of enslaved people until 1808.']];
    for (var r = 0; r < 2; r++) {
      var list = [];
      for (var k = 0; k < 2; k++) { var c = Cm[r * 2 + k]; list.push({ c: c[0], it: [hT(c[1], c[0]), kT(c[2], C.yel), bT(c[3]), kT(c[4], C.yel), bT(c[5]), kT('The deal', C.grn), bT(c[6], C.white)] }); }
      var res = cards(14, y, W - 28, 12, list);
      out += res.m; y += res.h + 12;
    }
    return svg(W, y + 2, 'Four compromises of the Constitutional Convention: what each side wanted and the deal', out);
  });

  reg('checks-balances', 1, 'Checks and balances', function () {
    var P = [
      [122, 272, 'Override vetoes\n(2/3 of both houses)\nImpeach (House)\nRemove (Senate, 2/3)\nConfirm appointments\nRatify treaties\nControl the budget', C.blu],
      [362, 268, 'Veto bills\nCall special sessions', C.org],
      [680, 272, 'Confirm judges\nImpeach and\nremove judges\nSet the number\nof justices\nCreate lower courts\nPropose amendments', C.blu],
      [468, 348, 'Judicial review:\nstrike down laws', C.pur],
      [400, 458, 'Judicial review: can rule\npresidential actions\nunconstitutional', C.pur],
      [400, 566, 'Nominate judges\nGrant pardons', C.org]];
    var t = tri3(['Legislative branch', 'Congress: makes laws', C.blu], ['Executive branch', 'President: carries out laws', C.org], ['Judicial branch', 'Courts: interpret laws', C.pur], P,
      [mT('Each arrow points from the branch doing the checking to the branch being checked. Arrow color = the branch doing the checking.'), mT('Federalist No. 51: “Ambition must be made to counteract ambition.”')]);
    return svg(t.W, t.h, 'Checks and balances among Congress, the President, and the courts', t.m);
  });

  reg('federalism-powers', 1, 'Division of powers (federalism)', function () {
    var W = 800, out = '', cy = 268, lx = 290, rx = 510, R = 222;
    out += Ci(lx, cy, R, { f: C.blu, fo: 0.16, s: C.blu, sw: 2.2 }) + Ci(rx, cy, R, { f: C.grn, fo: 0.16, s: C.grn, sw: 2.2 });
    out += T(150, 36, 'National government', { s: 16, w: 800, c: C.blu }) + T(650, 36, 'State governments', { s: 16, w: 800, c: C.grn });
    var L = [kT('Enumerated (expressed) powers', C.blu), bT('Coin money; declare war; raise an army; regulate interstate and foreign trade; make treaties; run the post office'), kT('Implied powers', C.blu), mT('From the necessary and proper clause: create a national bank (McCulloch v. Maryland, 1819); create an air force')];
    var M = [kT('Concurrent (shared) powers', C.yel), bT('Collect taxes; borrow money; make and enforce laws; set up courts; build roads')];
    var Rr = [kT('Reserved powers (10th Amendment)', C.grn), bT('Run elections; set up schools and local governments; regulate trade inside the state; issue licenses (driver’s, marriage); police powers: health, safety, and morals')];
    var w1 = 178, w2 = 140, hL = sh(w1, L), hM = sh(w2, M), hR = sh(w1, Rr);
    out += stk(112, cy - hL / 2, w1, L).m + stk(rx - (rx - lx) / 2 - w2 / 2, cy - hM / 2, w2, M, 'middle').m + stk(W - 112 - w1, cy - hR / 2, w1, Rr).m;
    var y = cy + R + 18, f = stk(40, y, W - 80, [bT('Supremacy clause (Article VI): when a valid national law conflicts with a state law, the national law wins.', C.white)], 'middle');
    out += f.m;
    return svg(W, y + f.h + 16, 'Venn diagram of national, concurrent, and reserved powers with examples', out);
  });

  reg('amend-process', 1, 'Amending the Constitution', function () {
    var W = 780, out = '', bw = 236, lx = 14, rx = W - 14 - bw, y0 = 56;
    out += T(lx + bw / 2, 30, 'Step 1: Propose (national level)', { s: 14.5, w: 800, c: C.yel });
    out += T(rx + bw / 2, 30, 'Step 2: Ratify (state level)', { s: 14.5, w: 800, c: C.grn });
    var B = [[C.blu, 'Congress', '2/3 vote of both the House and the Senate', 'Used for all 27 amendments'], [C.pur, 'National convention', 'Called by Congress when 2/3 of state legislatures (34 of 50) ask', 'Never used'],
      [C.grn, 'State legislatures', '3/4 of state legislatures approve (38 of 50)', 'Used for 26 amendments'], [C.teal, 'State conventions', 'Special ratifying conventions in 3/4 of the states (38 of 50)', 'Used once: the 21st Amendment (1933), which ended Prohibition']];
    var hs = [], i, h = 0;
    for (i = 0; i < 4; i++) { hs.push([hT(B[i][1], B[i][0]), bT(B[i][2]), mT(B[i][3])]); h = Math.max(h, sh(bw - 24, hs[i]) + 24); }
    var ys = [y0, y0 + h + 60], mid = [];
    for (i = 0; i < 4; i++) { var x = i < 2 ? lx : rx, yy = ys[i % 2]; out += box(x, yy, bw, h, B[i][0], 0.14) + stk(x + 12, yy + 12, bw - 24, hs[i]).m; mid.push(yy + h / 2); }
    var ax0 = lx + bw + 6, ax1 = rx - 6;
    out += Ar(ax0, mid[1] - 10, ax1, mid[2] + 10, { c: C.mut, w: 2, dash: '6 5', h: 10 }) + Ar(ax0, mid[1] + 6, ax1, mid[3] + 6, { c: C.mut, w: 2, dash: '6 5', h: 10 });
    out += Ar(ax0, mid[0] + 10, ax1, mid[3] - 10, { c: C.teal, w: 2.6, h: 11 });
    out += Ar(ax0, mid[0] - 8, ax1, mid[2] - 8, { c: C.grn, w: 4.5, h: 14 });
    out += pill(W / 2, mid[0] - 8, 'The usual path:\n26 amendments', { c: C.grn, s: 12.5 });
    out += pill(W / 2 + 40, (mid[0] + mid[3]) / 2 + 14, '1 amendment', { c: C.teal, s: 12 });
    out += pill(W / 2 + 34, mid[1] + 6, 'never used', { c: C.mut, s: 12 });
    var y = ys[1] + h + 26;
    var f = stk(30, y, W - 60, [bT('Congress chooses which way the states ratify. The President plays no formal role: no signature and no veto.', C.white), mT('Article V. Proposing happens at the national level; ratifying happens at the state level, which reflects federalism.')], 'middle');
    out += f.m;
    return svg(W, y + f.h + 16, 'Two ways to propose an amendment and two ways to ratify it, with how often each path has been used', out);
  });

  reg('grants', 1, 'Grants and mandates', function () {
    var W = 800, out = '';
    out += '<defs><linearGradient id="gv-gr-g" x1="0" x2="1"><stop offset="0" stop-color="' + C.pink + '"/><stop offset="1" stop-color="' + C.grn + '"/></linearGradient></defs>';
    out += Rc(30, 24, W - 60, 12, { f: 'url(#gv-gr-g)', r: 6 }) + head(W - 14, 30, 0, C.grn, 18) + head(14, 30, Math.PI, C.pink, 18);
    out += T(30, 60, 'More national control: states have less choice', { a: 'start', s: 13, w: 800, c: C.pink });
    out += T(W - 30, 60, 'More state freedom', { a: 'end', s: 13, w: 800, c: C.grn });
    function rules(x, y) { return Rc(x - 16, y - 20, 32, 40, { f: C.card2, s: C.txt, sw: 1.5, r: 3 }) + Ln(x - 9, y - 9, x + 9, y - 9, { c: C.txt, w: 2 }) + Ln(x - 9, y, x + 9, y, { c: C.txt, w: 2 }) + Ln(x - 9, y + 9, x + 4, y + 9, { c: C.txt, w: 2 }); }
    function noCoin(x, y) { return Ci(x, y, 16, { s: C.mut, sw: 2, dash: '4 3' }) + T(x, y, '$', { s: 17, w: 800, c: C.mut, v: 'c' }) + Ln(x - 13, y + 13, x + 13, y - 13, { c: C.red, w: 3 }); }
    function strings(x, y, n) { var m = ''; for (var k = 0; k < n; k++) { var sx = x - (n - 1) * 7 + k * 14; m += Pa('M' + sx + ' ' + (y + 15) + ' q-5 9 0 16 q5 7 0 14', { s: C.mut2, sw: 1.6, lc: 1 }); } return m; }
    var col = [C.pink, C.org, C.yel, C.grn];
    var ic = [function (x, y, w) { return rules(x + w / 2 - 24, y + 36) + noCoin(x + w / 2 + 24, y + 36); },
      function (x, y, w) { return rules(x + w / 2 - 24, y + 36) + coin(x + w / 2 + 24, y + 36, 16); },
      function (x, y, w) { return coin(x + w / 2, y + 28, 16) + strings(x + w / 2, y + 28, 5); },
      function (x, y, w) { return coin(x + w / 2, y + 28, 16) + strings(x + w / 2, y + 28, 1); }];
    var D4 = [['Unfunded mandate', 'Money: none · Rules: required', 'The national government orders states to do something but does not pay for it.', 'Example: the Americans with Disabilities Act (1990) requires accessible public buildings; states and cities pay. The Unfunded Mandates Reform Act (1995) made new ones harder to pass.'],
      ['Mandate with money', 'Money: yes · Rules: required', 'States must follow the rule, and federal money helps pay for it.', 'Example: the Help America Vote Act (2002) set new voting rules and gave states money for new voting equipment.'],
      ['Categorical grant', 'Money: yes · Strings: many', 'Money for one specific purpose, with strict conditions. A state can say no, but then it gets no money.', 'Example: federal highway money tied to a drinking age of 21 (1984); Medicaid.'],
      ['Block grant', 'Money: yes · Strings: few', 'Money for a broad area; states decide how to spend it.', 'Example: Temporary Assistance for Needy Families (TANF, 1996); Community Development Block Grants.']];
    var list = [];
    for (var i = 0; i < 4; i++) list.push({ c: col[i], ic: ic[i], it: [hT(D4[i][0], col[i], 14), kT(D4[i][1], C.yel), bT(D4[i][2]), mT(D4[i][3])] });
    var r = cards(14, 80, W - 28, 10, list, { top: 70 });
    out += r.m;
    var y = 80 + r.h + 18, f = stk(30, y, W - 60, [mT('Fiscal federalism: the national government uses money, and the rules (strings) attached to it, to influence what states do.')], 'middle');
    return svg(W, y + f.h + 14, 'Unfunded mandates, mandates with money, categorical grants, and block grants, from most to least national control', out + f.m);
  });

  /* =================== Unit 2 =================== */
  reg('house-vs-senate', 2, 'House vs Senate', function () {
    var W = 760, out = '';
    var t = table(10, 12, [150, 295, 295], [['', null], ['House of Representatives', C.blu], ['Senate', C.pur]], [
      ['Members', '435, divided among the states by population (at least 1 per state)', '100: two per state'],
      ['Term', '2 years; every seat is up every 2 years', '6 years; about 1/3 of seats are up every 2 years'],
      ['Requirements', 'At least 25 years old; a citizen for 7 years; lives in the state', 'At least 30 years old; a citizen for 9 years; lives in the state'],
      ['Constituency', 'A district (about 760,000 people on average)', 'The whole state'],
      ['Leader', 'Speaker of the House', 'The Vice President presides (votes only to break a tie); the majority leader runs the floor'],
      ['Unique powers', 'Starts all tax (revenue) bills; impeaches (charges) officials; picks the President if no one wins an Electoral College majority', 'Confirms appointments (majority); ratifies treaties (2/3); holds impeachment trials (2/3 to remove); picks the Vice President if needed'],
      ['Debate rules', 'Rules Committee sets time limits and which amendments are allowed; strict and fast', 'Unlimited debate: a filibuster can block a vote; cloture (60 votes) ends it; holds and unanimous consent']]);
    out += t.m;
    return svg(W, 12 + t.h + 12, 'Comparison of the House of Representatives and the Senate', out);
  });

  reg('bill-to-law', 2, 'How a bill becomes a law', function () {
    var W = 780, out = '', y = 14, cw2 = 352, lx = 14, rx = W - 14 - cw2, i;
    var top = stk(30, y, W - 60, [bT('A bill can start in either chamber, except tax (revenue) bills, which must start in the House.', C.white)], 'middle');
    out += top.m; y += top.h + 12;
    out += Rc(lx, y, cw2, 32, { f: C.blu, fo: 0.32, s: C.blu, sw: 1.5, r: 9 }) + T(lx + cw2 / 2, y + 21, 'House of Representatives', { s: 14, w: 800, c: C.white });
    out += Rc(rx, y, cw2, 32, { f: C.pur, fo: 0.32, s: C.pur, sw: 1.5, r: 9 }) + T(rx + cw2 / 2, y + 21, 'Senate', { s: 14, w: 800, c: C.white });
    y += 44;
    var S = [
      [['Introduced', 'A member drops the bill in the hopper.'], ['Introduced', 'A senator introduces the bill.']],
      [['Committee', 'Subcommittee and committee hold hearings and a markup. Most bills die here. A discharge petition (218 members) can force a bill out.'], ['Committee', 'Subcommittee and committee hold hearings and a markup. Most bills die here.']],
      [['Rules Committee', 'Sets the rule for debate: time limits and which amendments are allowed.'], ['Floor debate', 'Unlimited debate. A filibuster can block a vote; cloture (60 votes) ends it.']],
      [['Floor vote', 'A simple majority passes it (218 when all 435 seats are filled).'], ['Floor vote', 'A simple majority passes it (51 of 100; the Vice President breaks ties).']]];
    for (i = 0; i < S.length; i++) {
      var a = [hT(S[i][0][0], C.white, 13.5), bT(S[i][0][1])], b = [hT(S[i][1][0], C.white, 13.5), bT(S[i][1][1])];
      var h = Math.max(sh(cw2 - 56, a), sh(cw2 - 56, b)) + 20;
      out += box(lx, y, cw2, h, C.blu, 0.1) + badge(lx + 22, y + 21, String(i + 1), C.blu, 12) + stk(lx + 44, y + 10, cw2 - 56, a).m;
      out += box(rx, y, cw2, h, C.pur, 0.1) + badge(rx + 22, y + 21, String(i + 1), C.pur, 12) + stk(rx + 44, y + 10, cw2 - 56, b).m;
      y += h;
      if (i < S.length - 1) { out += Ar(lx + cw2 / 2, y + 2, lx + cw2 / 2, y + 16, { c: C.blu, w: 2.4, h: 9 }) + Ar(rx + cw2 / 2, y + 2, rx + cw2 / 2, y + 16, { c: C.pur, w: 2.4, h: 9 }); y += 18; }
    }
    var cfw = 520, cfx = (W - cfw) / 2, yc = y + 40;
    out += ArQ(lx + cw2 / 2, y + 2, lx + cw2 / 2, yc + 10, cfx - 4, yc + 20, { c: C.blu, w: 2.4 }) + ArQ(rx + cw2 / 2, y + 2, rx + cw2 / 2, yc + 10, cfx + cfw + 4, yc + 20, { c: C.pur, w: 2.4 });
    var cf = [hT('If the two versions differ', C.yel, 13.5), bT('A conference committee (members of both chambers) writes one version, or one chamber accepts the other’s. Both chambers must pass the exact same bill.')];
    var hc = sh(cfw - 24, cf) + 20;
    out += box(cfx, yc, cfw, hc, C.yel, 0.12) + stk(cfx + 12, yc + 10, cfw - 24, cf, 'middle').m;
    y = yc + hc;
    out += Ar(W / 2, y + 2, W / 2, y + 22, { c: C.txt, w: 2.4, h: 9 }); y += 24;
    var pr = [hT('The President', C.org, 13.5), bT('Has 10 days (not counting Sundays) to act on the bill.')], hp = sh(400, pr) + 20;
    out += box((W - 424) / 2, y, 424, hp, C.org, 0.14) + stk((W - 424) / 2 + 12, y + 10, 400, pr, 'middle').m;
    y += hp;
    var O = [[C.grn, 'Signs it', 'The bill becomes a law.'], [C.pink, 'Vetoes it', 'It goes back to Congress. A 2/3 vote in both houses overrides the veto and it becomes law; if not, it dies.'],
      [C.teal, 'Does nothing (Congress in session)', 'After 10 days it becomes law without a signature.'], [C.mut, 'Does nothing (Congress adjourns)', 'Pocket veto: the bill dies and cannot be overridden.']];
    var list = [], ow = (W - 28 - 30) / 4;
    for (i = 0; i < 4; i++) { list.push({ c: O[i][0], it: [hT(O[i][1], O[i][0] === C.mut ? C.white : O[i][0], 13.5), bT(O[i][2])] }); out += Ar(W / 2, y + 2, 14 + i * (ow + 10) + ow / 2, y + 30, { c: O[i][0], w: 2.2, h: 9 }); }
    var r = cards(14, y + 32, W - 28, 10, list);
    out += r.m;
    return svg(W, y + 32 + r.h + 14, 'Flowchart of how a bill becomes a law in the House and Senate, through conference committee to the President', out);
  });

  reg('committees', 2, 'Kinds of congressional committees', function () {
    var W = 760, out = '', y = 14;
    function ic(tags) { return function (x, yy) { return chips(x + 12, yy + 22, tags); }; }
    var K = [
      [C.blu, 'Standing committee', [['House or Senate', C.mut], ['Permanent', C.grn]], 'Handles bills on one subject, from one Congress to the next. Most bills are sent to these.', 'Examples: House Ways and Means (taxes); Senate Judiciary (federal judges, crime); Appropriations in each chamber (spending).'],
      [C.org, 'Select committee', [['House or Senate', C.mut], ['Usually temporary', C.yel]], 'Set up to investigate or study a special issue.', 'Examples: the Senate Watergate Committee (1973); the Senate Select Committee on Intelligence (a permanent one).'],
      [C.pur, 'Joint committee', [['Both chambers', C.pur], ['Permanent', C.grn]], 'Members of the House and Senate study an issue or oversee an area; usually cannot send bills to the floor.', 'Examples: the Joint Economic Committee; the Joint Committee on Taxation.'],
      [C.teal, 'Conference committee', [['Both chambers', C.pur], ['Temporary', C.yel]], 'Settles the differences between the House and Senate versions of one bill, then ends.', 'Example: House and Senate members meeting to merge two versions of a farm bill.']];
    for (var r = 0; r < 2; r++) {
      var list = [];
      for (var k = 0; k < 2; k++) { var c = K[r * 2 + k]; list.push({ c: c[0], ic: ic(c[2]), it: [hT(c[1], c[0]), bT(c[3]), mT(c[4])] }); }
      var res = cards(14, y, W - 28, 12, list, { top: 32 });
      out += res.m; y += res.h + 12;
    }
    var f = stk(30, y + 4, W - 60, [mT('Committees let members specialize, hold hearings, and do oversight of the bureaucracy.')], 'middle');
    return svg(W, y + 4 + f.h + 12, 'Standing, select, joint, and conference committees: who serves, how long, the job, and examples', out + f.m);
  });

  reg('delegate-trustee', 2, 'Delegate, trustee, and politico', function () {
    var W = 780, out = '';
    out += '<defs><linearGradient id="gv-dt-g" x1="0" x2="1"><stop offset="0" stop-color="' + C.blu + '"/><stop offset="0.5" stop-color="' + C.pur + '"/><stop offset="1" stop-color="' + C.org + '"/></linearGradient></defs>';
    out += Rc(40, 50, W - 80, 12, { f: 'url(#gv-dt-g)', r: 6 }) + head(W - 22, 56, 0, C.org, 18) + head(22, 56, Math.PI, C.blu, 18);
    out += T(30, 32, 'Follows what voters want', { a: 'start', s: 13.5, w: 800, c: C.blu });
    out += T(W - 30, 32, 'Follows own judgment', { a: 'end', s: 13.5, w: 800, c: C.org });
    var xs = [140, W / 2, W - 140], cols = [C.blu, C.pur, C.org], i;
    for (i = 0; i < 3; i++) out += Ci(xs[i], 56, 11, { f: cols[i], s: C.ink, sw: 2.5 });
    var K = [['Delegate', 'Votes the way most people in the district or state want, even if the member disagrees.', 'Polls show 70% of the district supports a bill the member dislikes. The delegate votes yes.'],
      ['Politico', 'Acts as a delegate on issues voters care a lot about, and as a trustee on others.', 'Votes with the district on that high-profile bill, but uses own judgment on a technical bill few voters follow.'],
      ['Trustee', 'Uses own judgment about what is best, even when voters disagree (Edmund Burke’s idea).', 'Votes no on the bill because the member believes it is bad policy.']];
    var list = [];
    for (i = 0; i < 3; i++) list.push({ c: cols[i], it: [hT(K[i][0], cols[i], 15.5), bT(K[i][1]), kT('Same scenario', C.yel), mT(K[i][2])] });
    for (i = 0; i < 3; i++) out += Ln(xs[i], 68, xs[i], 92, { c: cols[i], w: 2 });
    var r = cards(14, 92, W - 28, 12, list);
    out += r.m;
    var y = 92 + r.h + 16, f = stk(30, y, W - 60, [mT('Other pulls on a vote: party leaders, the President, interest groups, donors, and the member’s own ideology.')], 'middle');
    return svg(W, y + f.h + 14, 'Models of representation on a scale from following voters (delegate) to own judgment (trustee), with politico in between', out + f.m);
  });

  reg('pres-powers', 2, 'Formal and informal presidential powers', function () {
    var W = 780, out = '', pw = 370, lx = 14, rx = W - 14 - pw;
    var F = [['Commander in chief', 'leads the armed forces'], ['Veto', 'Congress can override with 2/3 of both houses; also the pocket veto'], ['Make treaties', 'the Senate must approve by 2/3'],
      ['Appoint officials', 'judges, ambassadors, and cabinet secretaries; the Senate confirms'], ['Pardons and reprieves', 'for federal crimes'], ['State of the Union', 'and calling Congress into special session'],
      ['Receive ambassadors', 'recognizing other countries'], ['“Take care that the laws be faithfully executed”', 'carry out the laws']];
    var I = [['Executive orders', 'directions to federal agencies that carry the force of law; a later President can undo them'], ['Executive agreements', 'deals with leaders of other countries; no Senate vote needed'],
      ['Signing statements', 'notes on how the President will interpret or carry out a new law'], ['Bargaining and persuasion', 'working with members of Congress to pass the agenda'],
      ['Bully pulpit', 'going public to rally support: speeches, TV, and social media'], ['Executive privilege', 'keeping some talks private (limited by United States v. Nixon, 1974)'], ['Party leader', 'sets the party’s agenda and helps its candidates']];
    function items(L, c) { var it = []; for (var i = 0; i < L.length; i++) { it.push(bu({ t: L[i][0], s: 13, w: 800, c: C.white, lh: 16 }, c)); it.push({ t: L[i][1], s: 12, w: 500, c: C.mut2, lh: 15, gap: 1, bu: null }); } return it; }
    var a = [hT('Formal powers', C.blu, 16), mT('Written in the Constitution (Article II)')].concat(items(F, C.blu));
    var b = [hT('Informal powers', C.org, 16), mT('Not written in the Constitution; grew through practice')].concat(items(I, C.org));
    var pad = 14, hA = stkI(0, 0, pw - 2 * pad, a).h, hB = stkI(0, 0, pw - 2 * pad, b).h, h = Math.max(hA, hB) + 2 * pad;
    out += box(lx, 14, pw, h, C.blu, 0.1) + stkI(lx + pad, 14 + pad, pw - 2 * pad, a).m;
    out += box(rx, 14, pw, h, C.org, 0.1) + stkI(rx + pad, 14 + pad, pw - 2 * pad, b).m;
    var y = 14 + h + 16, f = stk(30, y, W - 60, [mT('Federalist No. 70: one energetic executive acts with “decision, activity, secrecy, and despatch.”')], 'middle');
    return svg(W, y + f.h + 14, 'Formal powers of the President in Article II compared with informal powers', out + f.m);
  });
  /* stack where non-bulleted lines after a bullet are indented under it */
  function stkI(x, y, width, items) {
    var out = [], i, inB = false;
    for (i = 0; i < items.length; i++) {
      var it = items[i], cp = {}; for (var k in it) if (it.hasOwnProperty(k)) cp[k] = it[k];
      out.push(cp);
    }
    var m = '', yy = y, first = true;
    for (i = 0; i < out.length; i++) {
      var o = out[i];
      if (!first) yy += (o.gap != null ? o.gap : 4);
      first = false;
      if (o.bu) inB = true;
      var ind = (o.bu || inB) ? 14 : 0, L = wl(o.t, width - ind, o.s, o.w >= 700);
      if (o.bu) m += Ci(x + 4, yy + o.s * 0.6, 3.5, { f: o.bu });
      m += T(x + ind, yy + o.s * 0.92, L, { s: o.s, w: o.w, c: o.c, a: 'start', lh: o.lh });
      yy += L.length * o.lh;
    }
    return { m: m, h: yy - y };
  }

  reg('court-system', 2, 'The federal and state court systems', function () {
    var W = 790, out = '', lc = 14, lw = 150, fx = 178, fw = 290, sx = 486, sw = 290, i;
    function cbox(x, y, w, h, col, it) { return box(x, y, w, h, col, 0.14) + stk(x + 12, y + 10, w - 24, it).m; }
    var sc = [hT('U.S. Supreme Court', C.yel, 16), bT('9 justices. Mostly appellate: hears about 60 cases a year out of thousands of requests. Original jurisdiction only in a few cases, such as disputes between states.')];
    var hS = sh(fw + sw - 24 + 18, sc) + 20, y = 14;
    out += cbox(fx, y, sx + sw - fx, hS, C.yel, sc);
    var ySC = y + hS; y = ySC + 56;
    var rows = [
      [null, [hT('State supreme court', C.grn, 14), bT('The final word on the state’s own laws and constitution.')]],
      [[hT('U.S. Courts of Appeals', C.blu, 14), bT('13 courts: 12 regional circuits plus the Federal Circuit. Judges review the trial record for legal errors; no juries.')], [hT('State appeals courts', C.grn, 14), bT('Review trial court decisions for legal errors.')]],
      [[hT('U.S. District Courts', C.blu, 14), bT('94 trial courts. Most federal cases start here: witnesses, evidence, and often a jury.')], [hT('State trial courts', C.grn, 14), bT('Most cases in the U.S. start and end here.')]]];
    var note = [hT('Writ of certiorari', C.yel, 13.5), mT('The Supreme Court takes a case when 4 of the 9 justices agree (the rule of four).')];
    var ys = [], hs = [];
    for (i = 0; i < 3; i++) {
      var h = Math.max(rows[i][0] ? sh(fw - 24, rows[i][0]) : sh(fw - 104, note), sh(sw - 24, rows[i][1])) + 20;
      ys.push(y); hs.push(h);
      if (rows[i][0]) out += cbox(fx, y, fw, h, C.blu, rows[i][0]); else out += Rc(fx + 80, y, fw - 80, h, { f: C.card, r: 12, s: C.line, dash: '5 4' }) + stk(fx + 92, y + 10, fw - 104, note).m;
      out += cbox(sx, y, sw, h, C.grn, rows[i][1]);
      y += h + 34;
    }
    var yl = ys[2] + hs[2] + 22;
    out += T(fx + fw / 2, yl, 'Federal courts', { s: 14, w: 800, c: C.blu }) + T(sx + sw / 2, yl, 'State courts', { s: 14, w: 800, c: C.grn });
    /* arrows */
    out += Ar(fx + fw / 2, ys[2] - 3, fx + fw / 2, ys[1] + hs[1] + 3, { c: C.blu, w: 2.4, h: 10 });
    out += Ar(fx + 40, ys[1] - 3, fx + 40, ySC + 3, { c: C.blu, w: 2.4, h: 10 });
    out += Ar(sx + sw / 2, ys[2] - 3, sx + sw / 2, ys[1] + hs[1] + 3, { c: C.grn, w: 2.4, h: 10 });
    out += Ar(sx + sw / 2, ys[1] - 3, sx + sw / 2, ys[0] + hs[0] + 3, { c: C.grn, w: 2.4, h: 10 });
    out += Ar(sx + sw / 2, ys[0] - 3, sx + sw / 2, ySC + 3, { c: C.grn, w: 2.4, h: 10, dash: '6 4' });
    out += pill(sx + sw / 2, (ySC + ys[0]) / 2, 'Only cases with a federal\nor constitutional question', { c: C.grn, s: 12 });
    /* side labels */
    var ap = [hT('Appellate jurisdiction', C.pur, 13.5), mT('Reviews a lower court’s decision.')], og = [hT('Original jurisdiction', C.org, 13.5), mT('Hears the case first, as a trial.')];
    var aTop = ys[0], aBot = ys[1] + hs[1];
    out += Rc(lc, aTop, lw, aBot - aTop, { f: C.pur, fo: 0.12, s: C.pur, sw: 1.4, r: 10 }) + stk(lc + 10, vmid(aTop, aBot, sh(lw - 20, ap)), lw - 20, ap).m;
    out += Rc(lc, ys[2], lw, hs[2], { f: C.org, fo: 0.12, s: C.org, sw: 1.4, r: 10 }) + stk(lc + 10, vmid(ys[2], ys[2] + hs[2], sh(lw - 20, og)), lw - 20, og).m;
    return svg(W, yl + 14, 'Federal and state court systems leading to the U.S. Supreme Court, with original and appellate jurisdiction', out);
  });

  reg('judicial-philosophy', 2, 'Judicial restraint vs activism, and precedent', function () {
    var W = 780, out = '';
    out += '<defs><linearGradient id="gv-jp-g" x1="0" x2="1"><stop offset="0" stop-color="' + C.blu + '"/><stop offset="1" stop-color="' + C.org + '"/></linearGradient></defs>';
    out += Rc(40, 30, W - 80, 12, { f: 'url(#gv-jp-g)', r: 6 }) + head(W - 22, 36, 0, C.org, 18) + head(22, 36, Math.PI, C.blu, 18);
    var list = [
      { c: C.blu, it: [hT('Judicial restraint', C.blu, 15.5), bT('Judges defer to the elected branches. They strike down a law only when it clearly breaks the Constitution, and they usually follow precedent.'), mT('Supporters say unelected judges should leave most choices to voters and their representatives.')] },
      { c: C.org, it: [hT('Judicial activism', C.org, 15.5), bT('Judges are more willing to strike down laws or overturn precedent to protect rights or fix what they see as errors.'), mT('Often used as a criticism. Rulings by both liberal and conservative judges have been called activist.')] }];
    var r = cards(14, 58, W - 28, 14, list);
    out += r.m;
    var y = 58 + r.h + 14;
    var sd = [hT('Precedent and stare decisis (“let the decision stand”)', C.yel, 15), bT('Courts usually follow earlier rulings, which keeps the law stable and predictable. But the Supreme Court can overturn its own precedent:'),
      bu(bT('Brown v. Board of Education (1954) overturned Plessy v. Ferguson (1896).'), C.yel), bu(bT('Dobbs v. Jackson Women’s Health Organization (2022) overturned Roe v. Wade (1973).'), C.yel)];
    var hs = sh(W - 52, sd) + 26;
    out += box(14, y, W - 28, hs, C.yel, 0.1) + stk(26, y + 13, W - 52, sd).m;
    y += hs + 14;
    var r2 = cards(14, y, W - 28, 14, [
      { c: C.teal, it: [hT('Originalism', C.teal, 14), mT('Read the Constitution by what its words meant when they were written.')] },
      { c: C.pur, it: [hT('Living Constitution', C.pur, 14), mT('Read the Constitution in light of today’s society and values.')] }]);
    out += r2.m;
    return svg(W, y + r2.h + 14, 'Judicial restraint compared with judicial activism, precedent and stare decisis, and two ways to read the Constitution', out);
  });

  reg('bureaucracy-org', 2, 'How the federal bureaucracy is organized', function () {
    var W = 780, out = '', i;
    out += Rc(W / 2 - 110, 14, 220, 46, { f: C.yel, fo: 0.25, s: C.yel, sw: 2, r: 12 }) + T(W / 2, 43, 'The President', { s: 16, w: 800, c: C.white });
    var K = [[C.blu, 'Cabinet departments', '15 departments, each led by a secretary (the Justice Department by the Attorney General). Heads are confirmed by the Senate and serve at the President’s pleasure.', 'Examples: State, Defense, Education, Homeland Security. Agencies inside them: the FBI (Justice), the FDA (Health and Human Services).'],
      [C.pur, 'Independent regulatory commissions', 'Make and enforce rules for one part of the economy. Led by boards whose members serve fixed, staggered terms, to keep them more independent of the President.', 'Examples: the Securities and Exchange Commission (SEC), the Federal Communications Commission (FCC), the Federal Reserve Board.'],
      [C.grn, 'Independent executive agencies', 'Outside the departments, but closer to the President, who appoints and can remove their heads.', 'Examples: NASA, the Environmental Protection Agency (EPA), the Central Intelligence Agency (CIA).'],
      [C.org, 'Government corporations', 'Run like businesses and charge for services, but owned by the government.', 'Examples: the U.S. Postal Service, Amtrak, the Federal Deposit Insurance Corporation (FDIC).']];
    var y = 96, cwd = (W - 28 - 12) / 2;
    out += Ln(W / 2, 60, W / 2, 80, { c: C.mut2, w: 2 }) + Ln(14 + cwd / 2, 80, W - 14 - cwd / 2, 80, { c: C.mut2, w: 2 });
    for (var r = 0; r < 2; r++) {
      var list = [];
      for (var k = 0; k < 2; k++) { var c = K[r * 2 + k]; list.push({ c: c[0], it: [hT(c[1], c[0]), bT(c[2]), mT(c[3])] }); }
      if (r === 0) { out += Ar(14 + cwd / 2, 80, 14 + cwd / 2, y - 2, { c: C.mut2, w: 2, h: 9 }) + Ar(W - 14 - cwd / 2, 80, W - 14 - cwd / 2, y - 2, { c: C.mut2, w: 2, h: 9 }); }
      var res = cards(14, y, W - 28, 12, list);
      if (r === 1) { out += Ln(W / 2, 80, W / 2, y - 2, { c: C.mut2, w: 2 }) + Ar(W / 2, y - 6, 14 + cwd / 2, y - 6, { c: C.mut2, w: 2, h: 0.1 }) + Ln(W / 2, y - 6, W - 14 - cwd / 2, y - 6, { c: C.mut2, w: 2 }) + Ar(14 + cwd / 2, y - 6, 14 + cwd / 2, y - 1, { c: C.mut2, w: 2, h: 6 }) + Ar(W - 14 - cwd / 2, y - 6, W - 14 - cwd / 2, y - 1, { c: C.mut2, w: 2, h: 6 }); }
      out += res.m; y += res.h + 24;
    }
    return svg(W, y - 10, 'The federal bureaucracy: cabinet departments, independent regulatory commissions, independent executive agencies, and government corporations', out);
  });

  reg('iron-triangle', 2, 'Iron triangle', function () {
    var P = [
      [150, 272, 'Funding (budget)\nand oversight', C.blu],
      [352, 268, 'Expert information;\ncarries out policies', C.org],
      [655, 272, 'Laws that help\nthe group; access', C.blu],
      [462, 350, 'Campaign help,\nPAC donations,\nand information', C.grn],
      [400, 462, 'Lobbying, information,\nand support for\nthe agency’s budget', C.grn],
      [400, 566, 'Favorable rules\nand decisions', C.org]];
    var t = tri3(['Congressional committee', 'Makes laws, sets budgets', C.blu], ['Bureaucratic agency', 'Carries out policy', C.org], ['Interest group', 'Wants helpful policy', C.grn], P,
      [bT('Example: veterans’ policy. The Department of Veterans Affairs, the House and Senate Veterans’ Affairs Committees, and veterans groups such as the American Legion.', C.white), mT('Each side helps the other two, so the relationship is stable and hard for outsiders to break into.')]);
    return svg(t.W, t.h, 'Iron triangle of a congressional committee, a bureaucratic agency, and an interest group, with what flows between them', t.m);
  });

  reg('issue-network', 2, 'Issue network vs iron triangle', function () {
    var W = 800, out = '', cx = 200, cy = 220, i, j;
    var N = ['Members of Congress\nand staff', 'Agency\nofficials', 'Interest groups\non all sides', 'Think tanks', 'Professors\nand experts', 'Journalists', 'Advocacy\ngroups', 'State and local\nofficials'];
    var cols = [C.blu, C.org, C.grn, C.pur, C.teal, C.yel, C.pink, C.mut2], P = [];
    for (i = 0; i < N.length; i++) { var a = 90 - i * 45; P.push([cx + 125 * Math.cos(a * Math.PI / 180), cy - 165 * Math.sin(a * Math.PI / 180)]); }
    for (i = 0; i < N.length; i++) for (j = i + 1; j < N.length; j++) if ((i + j) % 3 !== 0 || j - i === 1) out += Ln(P[i][0], P[i][1], P[j][0], P[j][1], { c: C.line, w: 1.4 });
    out += pill(cx, cy, 'One issue:\nstudent loans', { c: C.white, s: 13 });
    for (i = 0; i < N.length; i++) out += pill(P[i][0], P[i][1], N[i], { c: cols[i], s: 12 });
    var t = table(410, 14, [118, 128, 130], [['', null], ['Iron triangle', C.org], ['Issue network', C.teal]], [
      ['Who', '3 players: a committee, an agency, and an interest group', 'Many players, inside and outside government'],
      ['Open?', 'Closed; hard for outsiders to join', 'Open to anyone with expertise or interest'],
      ['Agreement', 'Members help each other; little conflict', 'Members often disagree'],
      ['How long', 'Lasts for years', 'Forms around an issue; can change or fade']]);
    out += t.m;
    var H = Math.max(cy + 186, 14 + t.h + 14);
    return svg(W, H, 'An issue network of many actors around one issue, compared with an iron triangle', out);
  });

  /* =================== Unit 3 =================== */
  reg('bill-of-rights', 3, 'The Bill of Rights', function () {
    var W = 780, out = '', y = 14, cwd = (W - 28 - 12) / 2, i;
    var B = [['Religion, speech, press, assembly, and petition', 'Government can’t set up an official religion or stop you from practicing yours; protects speech, press, assembly, and petition.'],
      ['Right to bear arms', 'The right to keep and bear arms (applied to the states in McDonald v. Chicago, 2010).'],
      ['No quartering of soldiers', 'Government can’t force people to house soldiers in peacetime.'],
      ['Search and seizure', 'No unreasonable searches and seizures; warrants need probable cause.'],
      ['Rights of the accused', 'Grand jury for serious federal crimes; no double jeopardy; no forced self-incrimination; due process; fair pay for property taken (eminent domain).'],
      ['Fair trial', 'A speedy, public trial; an impartial jury; know the charges; confront witnesses; a lawyer.'],
      ['Civil jury trials', 'A jury trial in many federal lawsuits (over $20).'],
      ['Bail, fines, and punishment', 'No excessive bail or fines; no cruel and unusual punishment.'],
      ['Rights not listed', 'Listing some rights does not mean people lack others.'],
      ['Powers reserved', 'Powers not given to the national government, nor denied to the states, are reserved to the states or the people.']];
    var cols = [C.blu, C.org, C.mut2, C.pur, C.pink, C.pink, C.teal, C.red, C.grn, C.yel];
    for (var r = 0; r < 5; r++) {
      var h = 0, k;
      for (k = 0; k < 2; k++) { i = r + k * 5; h = Math.max(h, sh(cwd - 64, [hT(B[i][0], C.white, 13.5), bT(B[i][1])]) + 22); }
      for (k = 0; k < 2; k++) {
        i = r + k * 5; var x = 14 + k * (cwd + 12);
        out += box(x, y, cwd, h, cols[i], 0.1) + badge(x + 26, y + h / 2, String(i + 1), cols[i], 16);
        out += stk(x + 52, y + 11, cwd - 64, [hT(B[i][0], C.white, 13.5), bT(B[i][1])]).m;
      }
      y += h + 9;
    }
    return svg(W, y + 5, 'The ten amendments of the Bill of Rights with a one-line summary of each', out);
  });

  reg('incorporation', 3, 'Selective incorporation', function () {
    var W = 800, out = '', i;
    var lb = [hT('Bill of Rights (1791)', C.blu, 15), mT('At first it limited only the national government (Barron v. Baltimore, 1833).')];
    var rb = [hT('State and local governments', C.grn, 15), mT('Now must respect most of the Bill of Rights too.')];
    var bw = 190, hL = sh(bw - 24, lb) + 24, hR = sh(bw - 24, rb) + 24, py = 130, ph = 64;
    var hb = Math.max(hL, hR);
    out += box(14, py + ph / 2 - hb / 2, bw, hb, C.blu, 0.16) + stk(26, py + ph / 2 - hb / 2 + 12, bw - 24, lb).m;
    out += box(W - 14 - bw, py + ph / 2 - hb / 2, bw, hb, C.grn, 0.16) + stk(W - 2 - bw, py + ph / 2 - hb / 2 + 12, bw - 24, rb).m;
    var x0 = 14 + bw + 10, x1 = W - 14 - bw - 22;
    out += '<defs><linearGradient id="gv-inc-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7cc4"/><stop offset="0.5" stop-color="#3a4174"/><stop offset="1" stop-color="#262b52"/></linearGradient></defs>';
    out += Rc(x0, py, x1 - x0, ph, { f: 'url(#gv-inc-g)', s: C.mut2, sw: 1.5, r: 6 });
    out += Rc(x0 - 6, py - 8, 14, ph + 16, { f: C.card2, s: C.mut2, sw: 1.5, r: 3 }) + Rc(x1 - 8, py - 8, 14, ph + 16, { f: C.card2, s: C.mut2, sw: 1.5, r: 3 });
    out += T((x0 + x1) / 2, py + 27, '14th Amendment (1868)', { s: 15, w: 800, c: C.white }) + T((x0 + x1) / 2, py + 47, 'due process clause', { s: 13, w: 700, c: C.yel });
    out += head(W - 14 - bw - 4, py + ph / 2, 0, C.grn, 18);
    var q = stk(x0, 20, x1 - x0, [{ t: '“nor shall any State deprive any person of life, liberty, or property, without due process of law”', s: 13, w: 600, c: C.txt, lh: 16, it: 1 }, mT('Through this clause the Supreme Court applies rights to the states one at a time, case by case.')], 'middle');
    out += q.m;
    var y = Math.max(py + ph, py + ph / 2 + hb / 2) + 30;
    out += T(W / 2, y, 'Landmark incorporation cases (★ = a required case)', { s: 14, w: 800, c: C.white });
    y += 14;
    var K = [['Gitlow v. New York', '1925', 'Free speech (1st)'], ['Near v. Minnesota', '1931', 'Free press (1st)'], ['Everson v. Board of Education', '1947', 'Establishment clause (1st)'],
      ['Mapp v. Ohio', '1961', 'Exclusionary rule: illegally seized evidence (4th)'], ['Gideon v. Wainwright ★', '1963', 'Right to a lawyer (6th)'], ['Malloy v. Hogan', '1964', 'No self-incrimination (5th)'],
      ['Benton v. Maryland', '1969', 'No double jeopardy (5th)'], ['McDonald v. Chicago ★', '2010', 'Right to keep and bear arms (2nd)'], ['Timbs v. Indiana', '2019', 'No excessive fines (8th)']];
    var cols = [C.blu, C.blu, C.blu, C.pur, C.pink, C.pink, C.pink, C.org, C.red];
    for (var r = 0; r < 3; r++) {
      var list = [];
      for (var k = 0; k < 3; k++) { i = r * 3 + k; list.push({ c: cols[i], it: [kT(K[i][1], cols[i]), { t: K[i][0], s: 13, w: 800, c: C.white, lh: 16, gap: 2 }, mT(K[i][2])] }); }
      var res = cards(14, y, W - 28, 10, list, { pad: 10 });
      out += res.m; y += res.h + 8;
    }
    var f = stk(30, y + 6, W - 60, [mT('A few rights are not incorporated, such as the 5th Amendment grand jury right and the 7th Amendment civil jury right.')], 'middle');
    return svg(W, y + 6 + f.h + 12, 'The 14th Amendment due process clause as a pipe carrying Bill of Rights protections to the states, with landmark cases', out + f.m);
  });

  reg('religion-clauses', 3, 'The two religion clauses', function () {
    var W = 780, out = '';
    var list = [
      { c: C.blu, it: [hT('Establishment clause', C.blu, 16), { t: '“Congress shall make no law respecting an establishment of religion”', s: 12.5, w: 600, c: C.txt, lh: 15.5, it: 1 },
        kT('Meaning', C.yel), bT('Government can’t set up an official religion or favor one religion over others (or religion over non-religion).'),
        kT('Cases', C.yel), bu(bT('Engel v. Vitale (1962, required): a state-written prayer led in public schools is unconstitutional, even if students may stay silent.'), C.blu),
        bu(mT('Lemon v. Kurtzman (1971, non-required): created the Lemon test for government aid to religious schools.'), C.blu)] },
      { c: C.grn, it: [hT('Free exercise clause', C.grn, 16), { t: '“or prohibiting the free exercise thereof”', s: 12.5, w: 600, c: C.txt, lh: 15.5, it: 1 },
        kT('Meaning', C.yel), bT('People may believe and practice their religion. Government can still limit some actions.'),
        kT('Cases', C.yel), bu(bT('Wisconsin v. Yoder (1972, required): Amish parents could not be forced to keep children in school past 8th grade.'), C.grn),
        bu(mT('Employment Division v. Smith (1990, non-required): a neutral law that applies to everyone (a drug law) can be enforced even if it burdens a religious practice.'), C.grn)] }];
    var r = cards(14, 14, W - 28, 14, list, { pad: 14 });
    out += r.m;
    var y = 14 + r.h + 14;
    var both = [hT('Where the clauses meet', C.yel, 14), bT('Kennedy v. Bremerton School District (2022, non-required): a public school coach’s personal prayer on the field after games was protected by free exercise and free speech. The Court said the Lemon test is no longer the rule.')];
    var hb = sh(W - 52, both) + 24;
    out += box(14, y, W - 28, hb, C.yel, 0.1) + stk(26, y + 12, W - 52, both).m;
    out += Ar(14 + r.w / 2, 14 + r.h + 2, W / 2 - 60, y - 2, { c: C.blu, w: 2, h: 8 }) + Ar(W - 14 - r.w / 2, 14 + r.h + 2, W / 2 + 60, y - 2, { c: C.grn, w: 2, h: 8 });
    return svg(W, y + hb + 14, 'The establishment clause and the free exercise clause with Supreme Court cases on each', out);
  });

  reg('speech-limits', 3, 'Free speech: protected and not protected', function () {
    var W = 780, out = '';
    var list = [
      { c: C.grn, it: [hT('Protected speech', C.grn, 16),
        bu(bT('Political speech, including criticizing the government and its leaders.'), C.grn),
        bu(bT('Symbolic speech: actions that send a message. Tinker v. Des Moines (1969, required): black armbands protesting the Vietnam War. Texas v. Johnson (1989, non-required): burning the flag.'), C.grn),
        bu(bT('Student speech, unless it substantially disrupts school (Tinker).'), C.grn),
        bu(bT('Unpopular or offensive ideas.'), C.grn),
        bu(bT('Prior restraint (blocking publication ahead of time) is almost never allowed: New York Times Co. v. United States (1971, required).'), C.grn)] },
      { c: C.pink, it: [hT('Not protected', C.pink, 16),
        bu(bT('Clear and present danger: Schenck v. United States (1919, required) upheld punishing anti-draft leaflets in wartime. Today’s test is stricter: speech must incite imminent lawless action (Brandenburg v. Ohio, 1969, non-required).'), C.pink),
        bu(bT('Defamation: false statements that hurt someone’s reputation (libel is written, slander is spoken). Public officials must also prove “actual malice.”'), C.pink),
        bu(bT('Obscenity, as defined by the courts.'), C.pink),
        bu(bT('True threats and fighting words.'), C.pink)] }];
    var r = cards(14, 14, W - 28, 14, list, { pad: 14 });
    out += r.m;
    var y = 14 + r.h + 14;
    var tp = [hT('Time, place, and manner limits', C.yel, 14), bT('Government may limit when, where, and how people speak, as long as the rule is content-neutral (the same for every viewpoint) and leaves other ways to speak.'), mT('Examples: a permit for a parade, or no loud sound trucks in neighborhoods late at night.')];
    var hb = sh(W - 52, tp) + 24;
    out += box(14, y, W - 28, hb, C.yel, 0.1) + stk(26, y + 12, W - 52, tp).m;
    return svg(W, y + hb + 14, 'Protected and unprotected speech under the First Amendment, with time, place, and manner limits', out);
  });

  reg('rights-accused', 3, 'Rights of the accused', function () {
    var W = 780, out = '';
    var t = table(10, 12, [120, 300, 340], [['Amendment', C.mut], ['The rule', C.blu], ['A landmark case', C.pur]], [
      ['4th', 'No unreasonable searches and seizures; warrants need probable cause.', [{ t: 'Mapp v. Ohio (1961, non-required)', s: 13, w: 800, c: C.white, lh: 16 }, bT('Exclusionary rule: evidence found in an illegal search can’t be used in state courts.')]],
      ['5th', 'The right to remain silent (no self-incrimination); no double jeopardy; due process.', [{ t: 'Miranda v. Arizona (1966, non-required)', s: 13, w: 800, c: C.white, lh: 16 }, bT('Police must tell suspects in custody their rights before questioning them.')]],
      ['6th', 'A speedy, public trial; an impartial jury; the right to a lawyer.', [{ t: 'Gideon v. Wainwright (1963, required)', s: 13, w: 800, c: C.yel, lh: 16 }, bT('States must provide a lawyer to defendants in felony cases who cannot afford one.')]],
      ['8th', 'No excessive bail or fines; no cruel and unusual punishment.', [{ t: 'Roper v. Simmons (2005, non-required)', s: 13, w: 800, c: C.white, lh: 16 }, bT('No death penalty for crimes committed before age 18.')]]], { rowCol: [C.blu, C.org, C.grn, C.pink] });
    out += t.m;
    var y = 12 + t.h + 14, f = stk(30, y, W - 60, [mT('These protections reach the states through selective incorporation and the 14th Amendment’s due process clause.')], 'middle');
    return svg(W, y + f.h + 12, 'The 4th, 5th, 6th, and 8th Amendments: the rule and a landmark case for each', out + f.m);
  });

  reg('civil-rights-timeline', 3, 'Civil rights timeline', function () {
    var W = 780, out = '', lx = W / 2, cw3 = 322, i;
    var TY = { a: [C.pur, 'Amendment'], l: [C.grn, 'Law'], c: [C.blu, 'Court case'], d: [C.yel, 'Required document'] };
    out += hleg(150, 28, [[C.pur, 'Amendment'], [C.grn, 'Law'], [C.blu, 'Court case'], [C.yel, 'Document']]);
    var E = [['1865', 'a', '13th Amendment', 'Ends slavery, except as punishment for a crime.'],
      ['1868', 'a', '14th Amendment', 'Citizenship for everyone born or naturalized in the U.S.; equal protection; due process.'],
      ['1870', 'a', '15th Amendment', 'The right to vote can’t be denied because of race. (Poll taxes and literacy tests were later used to block Black voters.)'],
      ['1896', 'c', 'Plessy v. Ferguson (non-required)', 'Allowed “separate but equal” segregation.'],
      ['1920', 'a', '19th Amendment', 'Women’s right to vote.'],
      ['1954', 'c', 'Brown v. Board of Education (required)', 'Segregated public schools violate equal protection; overturned Plessy.'],
      ['1963', 'd', '“Letter from a Birmingham Jail”', 'Martin Luther King Jr. defends nonviolent protest and breaking unjust laws.'],
      ['1964', 'a', '24th Amendment', 'Bans poll taxes in federal elections.'],
      ['1964', 'l', 'Civil Rights Act of 1964', 'Bans discrimination by race, color, religion, sex, or national origin in public places and jobs.'],
      ['1965', 'l', 'Voting Rights Act of 1965', 'Suspends literacy tests (a nationwide ban came in 1970); federal oversight of voting rules in places with a history of discrimination.'],
      ['1972', 'l', 'Title IX', 'No sex discrimination in school programs that get federal money.']];
    var y = 52, last = [0, 0], prev = 0, items = [];
    for (i = 0; i < E.length; i++) {
      var side = i % 2, ty = TY[E[i][1]], it = [kT(E[i][0] + ' · ' + ty[1], ty[0]), hT(E[i][2], C.white, 13.5), bT(E[i][3])], h = sh(cw3 - 24, it) + 20;
      var yy = Math.max(last[side] + 10, prev + 34, y);
      items.push([side, yy, h, it, ty[0], E[i][0]]);
      last[side] = yy + h; prev = yy;
    }
    var bot = Math.max(last[0], last[1]);
    out += Ln(lx, 48, lx, bot, { c: C.line, w: 4 });
    for (i = 0; i < items.length; i++) {
      var s = items[i], x = s[0] ? lx + 34 : lx - 34 - cw3, cy = s[1] + 20;
      out += box(x, s[1], cw3, s[2], s[4], 0.12) + stk(x + 12, s[1] + 10, cw3 - 24, s[3]).m;
      out += Ln(s[0] ? lx + 8 : lx - 8, cy, s[0] ? x : x + cw3, cy, { c: s[4], w: 2 }) + Ci(lx, cy, 8, { f: s[4], s: C.ink, sw: 2 });
    }
    return svg(W, bot + 14, 'Timeline of civil rights amendments, laws, court cases, and documents from 1865 to 1972', out);
  });

  /* =================== Unit 4 =================== */
  reg('socialization', 4, 'Agents of political socialization', function () {
    var W = 780;
    var L = [{ c: C.blu, it: [hT('Family', C.blu), bT('Usually the first and strongest influence. Many people share their parents’ party identification.')] },
      { c: C.grn, it: [hT('School', C.grn), bT('Civics classes, the Pledge of Allegiance, student government, and mock elections teach civic values.')] },
      { c: C.yel, it: [hT('Peers', C.yel), bT('Friends, classmates, and coworkers shape views through everyday talk.')] }];
    var R = [{ c: C.pur, it: [hT('Media', C.pur), bT('News, TV, and social media decide which issues seem important and how they are framed.')] },
      { c: C.org, it: [hT('Religion', C.org), bT('Religious groups and beliefs often shape views on social issues.')] },
      { c: C.pink, it: [hT('Generational events', C.pink), bT('Big shared events, like the Great Depression, the 9/11 attacks, or the COVID-19 pandemic, shape a whole generation.')] }];
    var r = hub(W, 250, L, R, function (cx, cy, pos) {
      var m = Ci(cx, cy, 92, { f: C.card2, s: C.mut2, sw: 2 }) + person(cx, cy + 26, 15, C.white) + T(cx, cy + 50, 'You', { s: 15, w: 800, c: C.white });
      for (var s = 0; s < 2; s++) for (var i = 0; i < pos[s].length; i++) { var p = pos[s][i], a = Math.atan2(p[1] - cy, p[0] - cx); m += Ar(p[0] + (s ? -4 : 4), p[1], cx + 98 * Math.cos(a), cy + 98 * Math.sin(a), { c: p[2], w: 2.6, h: 11 }); }
      return m;
    });
    var y = r.h + 18, f = stk(30, y, W - 60, [bT('Socialization is how people learn their political beliefs and values. It lasts a lifetime.', C.white), mT('Lifecycle effect: views can change with age and life stage (a first job, taxes, children). Generational effect: events shared by people of the same age.')], 'middle');
    return svg(W, y + f.h + 14, 'Agents of political socialization around a person: family, school, peers, media, religion, and generational events', r.m + f.m);
  });

  reg('ideology-spectrum', 4, 'Ideology grid: economy and personal life', function () {
    var W = 800, out = '', x0 = 150, x1 = 650, y0 = 54, y1 = 454, mx = 400, my = 254;
    var Q = [[x0, y0, C.teal, 'Liberal', 'More regulation of business and more spending on social programs; fewer government limits on personal choices.'],
      [mx, y0, C.yel, 'Libertarian', 'Less government in both: low taxes, few business rules, and few limits on personal choices.'],
      [x0, my, C.grn, 'Communitarian', 'More government in both: economic programs and laws that promote shared social values.'],
      [mx, my, C.pur, 'Conservative', 'Lower taxes, less regulation, and free markets; more support for laws that uphold traditional social values.']];
    var i;
    for (i = 0; i < 4; i++) out += Rc(Q[i][0], Q[i][1], 250, 200, { f: Q[i][2], fo: 0.12, s: Q[i][2], so: 0.5, sw: 1 });
    out += Ar(mx, my, x0 - 4, my, { c: C.mut2, w: 2.2 }) + Ar(mx, my, x1 + 4, my, { c: C.mut2, w: 2.2 }) + Ar(mx, my, mx, y0 - 4, { c: C.mut2, w: 2.2 }) + Ar(mx, my, mx, y1 + 4, { c: C.mut2, w: 2.2 });
    for (i = 0; i < 4; i++) {
      var it = [hT(Q[i][3], Q[i][2], 15), bT(Q[i][4])], bw = 196, h = sh(bw, it);
      var top = i < 2, left = i % 2 === 0;
      var bx = left ? Q[i][0] + 14 : Q[i][0] + 250 - 14 - bw, by = top ? Q[i][1] + 12 : Q[i][1] + 200 - 12 - h;
      out += stk(bx, by, bw, it).m;
    }
    out += Ci(mx, my, 62, { f: C.card2, s: C.white, sw: 2 }) + T(mx, my - 8, 'Moderate', { s: 14.5, w: 800, c: C.white }) + T(mx, my + 10, 'a mix of views', { s: 12, w: 600, c: C.mut2 }) + T(mx, my + 25, 'from each side', { s: 12, w: 600, c: C.mut2 });
    out += T(mx, y0 - 14, '↑ Less government in personal life (social issues)', { s: 13, w: 800, c: C.white });
    out += T(mx, y1 + 24, '↓ More government in personal life (social issues)', { s: 13, w: 800, c: C.white });
    out += stk(10, my - 34, 128, [hT('← More government in the economy', C.white, 13)], 'middle').m;
    out += stk(W - 138, my - 34, 128, [hT('Less government in the economy →', C.white, 13)], 'middle').m;
    var y = y1 + 46, f = stk(30, y, W - 60, [mT('Positions are general tendencies, not rules. Many Americans mix views from more than one box.')], 'middle');
    return svg(W, y + f.h + 12, 'A two-axis grid of ideologies by the role of government in the economy and in personal life: liberal, conservative, libertarian, communitarian, and moderate', out + f.m);
  });

  reg('poll-quality', 4, 'What makes a good poll', function () {
    var W = 800, out = '', lw = 400, i;
    var K = [['Random sample', 'Everyone in the population has an equal chance to be picked. Opt-in online polls are not random.'],
      ['Big enough sample', 'About 1,000 people can stand for the whole country.'],
      ['Margin of error', 'Shows how far the result could be from the true number (about ±3 points for 1,000 people).'],
      ['Neutral wording', 'No leading or loaded questions. Bad: “Do you support the reckless plan to…?”'],
      ['Mode and timing', 'Phone, online, or in person: who might be left out? When was it taken?'],
      ['Weighted to match', 'Results are adjusted to match the population by age, gender, race, education, and region.']];
    var y = 14, pad = 14, left = '', right = '';
    var yy = y + pad, first = stk(14 + pad, yy, lw - 2 * pad, [hT('A good poll checklist', C.grn, 15)]);
    left += first.m; yy += first.h;
    for (i = 0; i < K.length; i++) {
      yy += 9;
      var b = stk(14 + pad + 30, yy, lw - 2 * pad - 30, [{ t: K[i][0], s: 13, w: 800, c: C.white, lh: 16 }, { t: K[i][1], s: 12, w: 500, c: C.mut2, lh: 15, gap: 1 }]);
      left += Ci(14 + pad + 10, yy + 8, 10, { f: C.grn }) + Pa('M' + (14 + pad + 5) + ' ' + (yy + 8) + ' l4 4 l7 -8', { s: C.ink, sw: 2.4, lc: 1 }) + b.m;
      yy += b.h;
    }
    var hLeft = yy - y + pad;
    /* margin of error example */
    var px = 14 + lw + 14, pw = W - 14 - px;
    var ex = stk(px + 14, y + 14, pw - 28, [hT('Reading the margin of error', C.blu, 15), mT('A poll of 1,000 likely voters, margin of error ±3 points:')]);
    right += ex.m;
    var ax0 = px + 30, ax1 = px + pw - 24, v0 = 40, v1 = 56;
    function X(v) { return ax0 + (v - v0) * (ax1 - ax0) / (v1 - v0); }
    var ty = y + 14 + ex.h + 30;
    var bars = [['Candidate A: 48%', 48, C.yel], ['Candidate B: 46%', 46, C.pink]];
    var ov0 = X(45), ov1 = X(49), axy = ty + 140;
    for (i = 0; i < 2; i++) {
      var by = ty + i * 58;
      right += T(ax0, by - 8, bars[i][0], { a: 'start', s: 13, w: 800, c: bars[i][2] });
      right += Rc(X(bars[i][1] - 3), by, X(bars[i][1] + 3) - X(bars[i][1] - 3), 18, { f: bars[i][2], fo: 0.35, s: bars[i][2], sw: 1.5, r: 4 });
      right += Ln(X(bars[i][1]), by - 3, X(bars[i][1]), by + 21, { c: C.white, w: 3 });
      right += T(X(bars[i][1] - 3), by + 34, String(bars[i][1] - 3), { s: 12, w: 600, c: C.mut2 }) + T(X(bars[i][1] + 3), by + 34, String(bars[i][1] + 3), { s: 12, w: 600, c: C.mut2 });
    }
    right += Rc(ov0, axy - 7, ov1 - ov0, 14, { f: C.white, fo: 0.25, r: 3 }) + Ln(ax0, axy, ax1, axy, { c: C.mut, w: 1.5 }) + T((ov0 + ov1) / 2, axy - 13, 'overlap', { s: 12, w: 800, c: C.white });
    for (var v = v0; v <= v1; v += 2) right += Ln(X(v), axy - 4, X(v), axy + 4, { c: C.mut }) + T(X(v), axy + 18, v + '%', { s: 12, w: 600, c: C.mut });
    var cc = stk(px + 14, axy + 34, pw - 28, [bT('The ranges overlap (45% to 49%), so the race is too close to call: a statistical tie.', C.white), mT('If the ranges did not overlap, for example 55% vs 43%, the leader would be clearly ahead.')]);
    right += cc.m;
    var h = Math.max(hLeft, axy + 34 + cc.h + 14 - y);
    out += box(14, y, lw, h, C.grn, 0.08) + left + box(px, y, pw, h, C.blu, 0.08) + right;
    return svg(W, y + h + 14, 'A checklist for a good poll and an example of overlapping margins of error', out);
  });

  reg('fiscal-monetary', 4, 'Fiscal policy vs monetary policy', function () {
    var W = 780, out = '';
    var t = table(10, 12, [150, 305, 305], [['', null], ['Fiscal policy', C.blu], ['Monetary policy', C.grn]], [
      ['Who decides', 'Congress and the President, through the budget and tax laws', 'The Federal Reserve (the Fed), the nation’s central bank'],
      ['Tools', 'Taxes and government spending', 'Interest rates (the federal funds rate), the money supply (buying and selling government bonds), and rules for bank reserves'],
      ['To boost a slow economy', 'Cut taxes and/or raise spending (this can grow the deficit)', 'Lower interest rates; put more money into the economy'],
      ['To cool inflation', 'Raise taxes and/or cut spending', 'Raise interest rates; take money out of the economy'],
      ['Good to know', 'Needs Congress to pass laws, so it can be slow and political', 'Fed governors are nominated by the President, confirmed by the Senate, and serve 14-year terms, so the Fed is more independent of elections']]);
    out += t.m;
    return svg(W, 12 + t.h + 12, 'Fiscal policy by Congress and the President compared with monetary policy by the Federal Reserve', out);
  });

  reg('econ-theories', 4, 'Keynesian, supply-side, and monetarist economics', function () {
    var W = 780, out = '', cols = [C.blu, C.org, C.grn];
    var K = [['Keynesian', 'Demand side', 'In a downturn, government spending puts money in people’s pockets, which raises demand and creates jobs.', 'Fiscal policy: more spending and tax cuts in a recession, even if it means a deficit.', 'Economist John Maynard Keynes; the New Deal (1930s); the 2009 stimulus law.'],
      ['Supply-side', 'Producers', 'Lower taxes and fewer regulations on businesses and investors lead to more investment, production, and jobs.', 'Tax cuts (on income, businesses, and investment) and deregulation.', 'President Reagan’s 1981 tax cuts (“Reaganomics”); the 2017 Tax Cuts and Jobs Act.'],
      ['Monetarist', 'Money supply', 'The amount of money in the economy drives inflation, so grow the money supply slowly and steadily.', 'Monetary policy by the Federal Reserve.', 'Economist Milton Friedman; the Fed under Paul Volcker raising interest rates to fight high inflation (about 1979–1982).']];
    var list = [];
    for (var i = 0; i < 3; i++) list.push({ c: cols[i], ic: (function (k) { return function (x, y) { return chips(x + 12, y + 22, [[K[k][1], cols[k]]]); }; })(i),
      it: [hT(K[i][0], cols[i], 16), kT('Main idea', C.yel), bT(K[i][2]), kT('Main tool', C.yel), bT(K[i][3]), kT('Linked to', C.yel), mT(K[i][4])] });
    var r = cards(14, 14, W - 28, 12, list, { top: 30 });
    out += r.m;
    var y = 14 + r.h + 16, f = stk(30, y, W - 60, [mT('Each theory has supporters and critics, and real policy often mixes ideas from all three.')], 'middle');
    return svg(W, y + f.h + 12, 'Keynesian, supply-side, and monetarist economic theories: main idea, main tool, and examples', out + f.m);
  });

  /* =================== Unit 5 =================== */
  reg('turnout-factors', 5, 'What raises and lowers voter turnout', function () {
    var W = 780, out = '';
    var t = table(10, 12, [150, 305, 305], [['Factor', C.mut], ['↑ Higher turnout', C.grn], ['↓ Lower turnout', C.pink]], [
      ['Age', 'Older adults, especially 65 and up', 'Young adults (ages 18–24 vote the least)'],
      ['Education', 'College graduates', 'People without a high school diploma'],
      ['Income', 'Higher income', 'Lower income'],
      ['Registration rules', 'Same-day or automatic registration; early and mail voting', 'Early registration deadlines; extra steps to register or vote'],
      ['Competitiveness', 'Close, hard-fought races; swing states', 'Safe seats; one-sided races'],
      ['Type of election', 'Presidential general elections (about 55–66% of eligible voters since 2000)', 'Midterms (about 35–50%); primaries and local elections (often much lower)'],
      ['Other', 'Strong party identification; high political efficacy; contact from a campaign', 'Voting on a workday (Tuesday); low efficacy; the feeling that one vote does not matter']]);
    out += t.m;
    return svg(W, 12 + t.h + 12, 'Factors that raise and lower voter turnout', out);
  });

  reg('voting-models', 5, 'Models of voting behavior', function () {
    var W = 780, out = '', y = 14, cols = [C.blu, C.org, C.grn, C.pur];
    var icons = [
      function (x, yy) { var cx = x + 40, cy = yy + 34; return Ln(cx - 24, cy - 12, cx + 24, cy - 12, { c: C.blu, w: 2.5 }) + Ln(cx, cy - 20, cx, cy + 16, { c: C.blu, w: 2.5 }) + Pa('M' + (cx - 32) + ' ' + (cy + 2) + ' l8 -14 l8 14Z', { f: C.blu, fo: 0.4, s: C.blu }) + Pa('M' + (cx + 16) + ' ' + (cy + 2) + ' l8 -14 l8 14Z', { f: C.blu, fo: 0.4, s: C.blu }) + Ln(cx - 10, cy + 16, cx + 10, cy + 16, { c: C.blu, w: 3 }); },
      function (x, yy) { var cx = x + 40, cy = yy + 34; return Ci(cx, cy, 18, { s: C.org, sw: 2.5 }) + Ln(cx, cy, cx, cy - 11, { c: C.org, w: 2.5 }) + Ln(cx, cy, cx - 8, cy + 4, { c: C.org, w: 2.5 }) + ArQ(cx + 8, cy - 24, cx - 22, cy - 30, cx - 26, cy - 6, { c: C.org, w: 2, h: 8 }); },
      function (x, yy) { var cx = x + 40, cy = yy + 34; return Ar(cx - 28, cy, cx + 30, cy, { c: C.grn, w: 3, h: 12 }) + Ci(cx - 10, cy - 13, 5, { f: C.grn }) + Ci(cx + 8, cy - 13, 5, { f: C.grn }) + Ln(cx - 28, cy + 14, cx + 30, cy + 14, { c: C.grn, w: 1.5, dash: '3 3' }); },
      function (x, yy) { var cx = x + 40, cy = yy + 34, m = Rc(cx - 22, cy - 22, 44, 46, { f: C.card2, s: C.pur, sw: 1.8, r: 4 }); for (var k = 0; k < 3; k++) m += Rc(cx - 14, cy - 15 + k * 13, 9, 9, { f: C.pur, r: 2 }) + Ln(cx, cy - 10 + k * 13, cx + 14, cy - 10 + k * 13, { c: C.mut2, w: 2 }); return m; }];
    var K = [['Rational choice', 'Voting for what is best for you personally (your own interests).', 'A retiree votes for the candidate who promises to protect Social Security benefits.'],
      ['Retrospective', 'Judging the party in power by what it has already done.', '“Am I better off than four years ago?” A voter who thinks the economy got worse votes against the incumbent’s party.'],
      ['Prospective', 'Voting based on what a candidate will probably do in the future.', 'A voter compares each candidate’s plan for health care and picks the one they think will work best.'],
      ['Party-line', 'Voting for the candidates of one party (a straight ticket), based on party identification.', 'A voter picks the same party for President, Senate, House, and governor.']];
    for (var r = 0; r < 2; r++) {
      var list = [];
      for (var k = 0; k < 2; k++) { var i = r * 2 + k; list.push({ c: cols[i], ic: (function (fn) { return function (x, yy) { return fn(x + 4, yy + 4); }; })(icons[i]), it: [hT(K[i][0], cols[i], 16), bT(K[i][1]), kT('Example', C.yel), mT(K[i][2])] }); }
      var res = cards(14, y, W - 28, 12, list, { pad: 14, top: 58 });
      out += res.m; y += res.h + 12;
    }
    var f = stk(30, y + 2, W - 60, [mT('Split-ticket voting: choosing candidates from different parties on the same ballot.')], 'middle');
    return svg(W, y + 2 + f.h + 12, 'Rational choice, retrospective, prospective, and party-line voting, with examples', out + f.m);
  });

  reg('linkage', 5, 'Linkage institutions', function () {
    var W = 800, out = '', cxw = 370, cx0 = (W - cxw) / 2, y = 20, i;
    var K = [[C.blu, 'Political parties', 'Nominate candidates, write platforms, and get voters to the polls; organize the government once elected.'],
      [C.grn, 'Interest groups', 'Bring members’ views to lawmakers and agencies through lobbying, lawsuits, and campaign help.'],
      [C.yel, 'Elections', 'Citizens choose leaders and hold them accountable by voting them in or out.'],
      [C.pur, 'Media', 'Informs citizens about government, sets the agenda, and acts as a watchdog.']];
    var ys = [];
    for (i = 0; i < 4; i++) { var it = [hT(K[i][1], K[i][0]), bT(K[i][2])], h = sh(cxw - 24, it) + 20; out += box(cx0, y, cxw, h, K[i][0], 0.13) + stk(cx0 + 12, y + 10, cxw - 24, it).m; ys.push([y + h / 2, K[i][0]]); y += h + 14; }
    var bot = y - 14, mid = (20 + bot) / 2;
    out += Rc(14, 20, 150, bot - 20, { f: C.card, s: C.line, sw: 1.5, r: 14 }) + Rc(W - 164, 20, 150, bot - 20, { f: C.card, s: C.line, sw: 1.5, r: 14 });
    out += T(89, mid - 70, 'Citizens', { s: 16, w: 800, c: C.white });
    for (i = 0; i < 6; i++) out += person(49 + (i % 3) * 40, mid - 12 + Math.floor(i / 3) * 52, 7, [C.blu, C.grn, C.yel, C.pur, C.org, C.teal][i]);
    out += T(W - 89, mid - 70, 'Government', { s: 16, w: 800, c: C.white }) + T(W - 89, mid - 52, '(policymakers)', { s: 12, w: 600, c: C.mut2 });
    out += Po([[W - 129, mid - 18], [W - 89, mid - 38], [W - 49, mid - 18]], { f: C.card2, s: C.mut2, sw: 1.5 }) + Rc(W - 129, mid + 46, 80, 8, { f: C.card2, s: C.mut2, sw: 1.5 });
    for (i = 0; i < 4; i++) out += Rc(W - 124 + i * 20, mid - 16, 10, 62, { f: C.card2, s: C.mut2, sw: 1.2 });
    for (i = 0; i < 4; i++) { out += Ar(170, ys[i][0], cx0 - 6, ys[i][0], { c: ys[i][1], w: 2.4, h: 10, both: true }) + Ar(cx0 + cxw + 6, ys[i][0], W - 170, ys[i][0], { c: ys[i][1], w: 2.4, h: 10, both: true }); }
    var f = stk(30, bot + 16, W - 60, [mT('Linkage institutions carry what people want to the government, and carry news of what the government does back to the people.')], 'middle');
    return svg(W, bot + 16 + f.h + 12, 'Linkage institutions connecting citizens and government: parties, interest groups, elections, and media', out + f.m);
  });

  reg('party-functions', 5, 'What political parties do', function () {
    var W = 800;
    var L = [{ c: C.blu, it: [hT('Recruit and nominate candidates', C.blu, 14), bT('Find people to run and pick nominees through primaries, caucuses, and conventions.')] },
      { c: C.grn, it: [hT('Mobilize voters', C.grn, 14), bT('Register voters and “get out the vote” on Election Day.')] },
      { c: C.yel, it: [hT('Inform voters', C.yel, 14), bT('A platform tells voters what the party stands for; the party label is a shortcut for voters.')] }];
    var R = [{ c: C.pur, it: [hT('Organize the government', C.pur, 14), bT('The majority party in each chamber picks its leaders (the Speaker, the majority leader) and every committee chair.')] },
      { c: C.org, it: [hT('Raise money and run campaigns', C.org, 14), bT('Party committees provide money, data, ads, and volunteers.')] },
      { c: C.pink, it: [hT('Act as a check', C.pink, 14), bT('The party out of power criticizes the party in power and offers other choices (the loyal opposition).')] }];
    var r = hub(W, 260, L, R, function (cx, cy, pos) {
      var m = Ci(cx, cy, 84, { f: C.card2, s: C.mut2, sw: 2 }) + T(cx, cy - 4, 'Political', { s: 17, w: 800, c: C.white }) + T(cx, cy + 18, 'party', { s: 17, w: 800, c: C.white });
      for (var s = 0; s < 2; s++) for (var i = 0; i < pos[s].length; i++) { var p = pos[s][i], a = Math.atan2(p[1] - cy, p[0] - cx); m += Ar(cx + 88 * Math.cos(a), cy + 88 * Math.sin(a), p[0] + (s ? -4 : 4), p[1], { c: p[2], w: 2.6, h: 11 }); }
      return m;
    });
    var y = r.h + 18;
    var t = T(W / 2, y + 4, 'Three parts of a party', { s: 14, w: 800, c: C.white });
    var res = cards(14, y + 16, W - 28, 10, [{ c: C.teal, it: [hT('Party in the electorate', C.teal, 13.5), mT('Voters who identify with the party')] },
      { c: C.teal, it: [hT('Party organization', C.teal, 13.5), mT('National, state, and local committees and their staff')] },
      { c: C.teal, it: [hT('Party in government', C.teal, 13.5), mT('Officeholders elected under the party’s label')] }], { pad: 10 });
    return svg(W, y + 16 + res.h + 14, 'The functions of political parties around a party, and the three parts of a party', r.m + t + res.m);
  });

  reg('realignment', 5, 'Critical elections and party eras', function () {
    var W = 780, out = '', ax = 70, y0 = 30, k = 2.5, i;
    function Y(yr) { return y0 + (yr - 1790) * k; }
    var E = [[1796, 1824, C.teal, 1800, 'First party system (1796–1824)', 'Critical election: 1800, Thomas Jefferson. Democratic-Republicans dominate; the Federalists fade away.'],
      [1828, 1856, C.blu, 1828, 'Second party system (1828–1856)', 'Critical election: 1828, Andrew Jackson. Democrats vs Whigs; more white men can vote; national conventions begin.'],
      [1860, 1892, C.pur, 1860, 'Third party system (1860–1892)', 'Critical election: 1860, Abraham Lincoln. The new Republican Party rises; Civil War and Reconstruction; Republicans win most presidential races.'],
      [1896, 1928, C.org, 1896, 'Fourth party system (1896–1928)', 'Critical election: 1896, William McKinley. Republicans dominate the industrial era, strong in the North and in cities.'],
      [1932, 1964, C.grn, 1932, 'Fifth party system: the New Deal (1932–1964)', 'Critical election: 1932, Franklin D. Roosevelt. The New Deal coalition (labor unions, the South, cities, many immigrant groups, and, from the 1930s, most Black voters) makes Democrats the majority.'],
      [1968, 2025, C.yel, 1968, 'Since about 1968 (debated)', 'No single critical election. Divided government is common; the South shifts toward Republicans (1968, 1980); more voters call themselves independents (dealignment).']];
    var bot = Y(2025);
    out += Ln(ax, y0, ax, bot, { c: C.line, w: 3 });
    for (var yr = 1800; yr <= 2020; yr += 20) out += Ln(ax - 5, Y(yr), ax, Y(yr), { c: C.mut }) + T(ax - 10, Y(yr) + 4, String(yr), { a: 'end', s: 12, w: 600, c: C.mut });
    var prev = 0, bx = 250, bw = W - 14 - bx;
    for (i = 0; i < E.length; i++) {
      var e = E[i];
      out += Rc(ax + 8, Y(e[0]), 18, Y(e[1]) - Y(e[0]), { f: e[2], fo: 0.6, r: 4 });
      var it = [hT(e[4], e[2], 14), bT(e[5])], h = sh(bw - 24, it) + 20, mid = (Y(e[0]) + Y(e[1])) / 2, yy = Math.max(mid - h / 2, prev + 8, 14);
      out += box(bx, yy, bw, h, e[2], 0.1) + stk(bx + 12, yy + 10, bw - 24, it).m;
      var py = Y(e[3]);
      out += Ci(ax, py, 7, { f: e[2], s: C.ink, sw: 2 });
      out += pill(ax + 82, py, i === 5 ? '1968 / 1980' : String(e[3]), { c: e[2], s: 12.5 });
      out += Ln(ax + 82 + (i === 5 ? 44 : 26), py, bx - 2, Math.min(Math.max(py, yy + 12), yy + h - 12), { c: e[2], w: 1.5, dash: '4 3' });
      prev = yy + h;
    }
    var y = Math.max(prev, bot) + 16;
    var f = stk(30, y, W - 60, [mT('Critical election: a turning point that sets up a long-lasting new party coalition. Realignment: groups of voters switch parties for many years. Dealignment: voters drift away from both parties.')], 'middle');
    return svg(W, y + f.h + 12, 'Timeline of party eras and the critical elections that began them, from 1800 to today', out + f.m);
  });

  reg('third-parties', 5, 'Third parties: why they struggle and what they do', function () {
    var W = 800, out = '', pw = 380, lx = 14, rx = W - 14 - pw;
    var L = [hT('Why third parties struggle', C.pink, 16),
      bu(bT('Winner-take-all, single-member districts: only the top vote-getter wins, so a party with 15% everywhere can win no seats. This pushes toward two parties (Duverger’s law).'), C.pink),
      bu(bT('The Electoral College is winner-take-all in 48 states and D.C.'), C.pink),
      bu(bT('Ballot access: new parties must gather many signatures in each state; the two major parties are already on the ballot.'), C.pink),
      bu(bT('Debates: the Commission on Presidential Debates requires about 15% support in national polls.'), C.pink),
      bu(bT('Less money and news coverage; federal campaign funds go only to parties that won at least 5% last time.'), C.pink),
      bu(bT('Major parties often adopt their popular ideas.'), C.pink)];
    var R = [hT('What third parties do', C.grn, 16),
      bu(bT('Spoiler: pull votes from a major-party candidate. In 1912, Theodore Roosevelt’s Progressive (Bull Moose) Party split the Republican vote, and Democrat Woodrow Wilson won.'), C.grn),
      bu(bT('Push issues: the Populists (1890s) called for an income tax and the direct election of senators, later the 16th and 17th Amendments (1913).'), C.grn),
      bu(bT('Kinds: splinter (Bull Moose), ideological (Libertarian, Green), and single-issue (Prohibition).'), C.grn)];
    var hL = sh(pw - 28, L), hR = sh(pw - 28, R) + 150, h = Math.max(hL, hR) + 28;
    out += box(lx, 14, pw, h, C.pink, 0.08) + stk(lx + 14, 28, pw - 28, L).m;
    out += box(rx, 14, pw, h, C.grn, 0.08);
    var r = stk(rx + 14, 28, pw - 28, R);
    out += r.m;
    var cy = 28 + r.h + 24, bx0 = rx + 150, bmax = pw - 14 - 150 - 46;
    out += T(rx + 14, cy, 'Ross Perot, 1992', { a: 'start', s: 13.5, w: 800, c: C.yel });
    var B = [['Popular vote', 19, 'about 19%'], ['Electoral votes', 0, '0 of 538']];
    for (var i = 0; i < 2; i++) {
      var by = cy + 20 + i * 40;
      out += T(rx + 14, by + 15, B[i][0], { a: 'start', s: 12.5, w: 700 });
      out += Rc(bx0, by, bmax, 22, { f: C.card2, r: 4 }) + (B[i][1] ? Rc(bx0, by, bmax * B[i][1] / 40, 22, { f: C.yel, fo: 0.8, r: 4 }) : '');
      out += T(bx0 + (B[i][1] ? bmax * B[i][1] / 40 + 8 : 8), by + 16, B[i][2], { a: 'start', s: 12.5, w: 800, c: C.white });
    }
    out += T(rx + 14, cy + 112, 'Winner-take-all: lots of votes, but no state won.', { a: 'start', s: 12, w: 500, c: C.mut2 });
    return svg(W, 14 + h + 14, 'Why third parties struggle in the U.S. and what they do, with Ross Perot’s 1992 results', out);
  });

  reg('election-path', 5, 'The road to the White House', function () {
    var W = 820, out = '', n = 5, gap = 6, x0 = 14, cwd = (W - 28 - gap * (n - 1)) / n, i;
    var S = [[C.teal, 'Invisible primary', 'The year or more before voting', 'Candidates raise money, win endorsements, hire staff, and try to climb in the polls.'],
      [C.blu, 'Primaries and caucuses', 'January to June', 'States hold contests to win delegates. Open primaries let any voter take part; closed primaries are for party members. Early wins build momentum.'],
      [C.pur, 'National conventions', 'Summer', 'Delegates officially nominate the candidate, approve the party platform, and confirm the running mate.'],
      [C.org, 'General election', 'September to November', 'Candidates debate and focus on swing states. Election Day is the Tuesday after the first Monday in November.'],
      [C.pink, 'Electoral College', 'December to January', 'Electors vote in each state in December; Congress counts the votes in January; the new President takes office on January 20.']];
    var ch = 64, y = 14;
    for (i = 0; i < n; i++) {
      var x = x0 + i * (cwd + gap), tip = 16;
      var pts = i === 0 ? [[x, y], [x + cwd - tip, y], [x + cwd, y + ch / 2], [x + cwd - tip, y + ch], [x, y + ch]] : [[x - tip + 6, y], [x + cwd - tip, y], [x + cwd, y + ch / 2], [x + cwd - tip, y + ch], [x - tip + 6, y + ch], [x + 6, y + ch / 2]];
      if (i === n - 1) pts = [[x - tip + 6, y], [x + cwd, y], [x + cwd, y + ch], [x - tip + 6, y + ch], [x + 6, y + ch / 2]];
      out += Po(pts, { f: S[i][0], fo: 0.35, s: S[i][0], sw: 2 });
      var tl = wl(S[i][1], cwd - 36, 13.5, true);
      out += T(x + cwd / 2 - 2, y + ch / 2, tl, { s: 13.5, w: 800, c: C.white, v: 'c', lh: 16 });
    }
    var list = [];
    for (i = 0; i < n; i++) list.push({ c: S[i][0], it: [kT(S[i][2], S[i][0]), bT(S[i][3])] });
    var r = cards(x0, y + ch + 14, W - 28, gap, list, { pad: 10 });
    out += r.m;
    var yy = y + ch + 14 + r.h + 16, f = stk(30, yy, W - 60, [mT('Front-loading: states move their primaries earlier to get more attention, which makes the early months matter more.')], 'middle');
    return svg(W, yy + f.h + 12, 'The path to the presidency: invisible primary, primaries and caucuses, conventions, general election, and Electoral College', out + f.m);
  });

  reg('electoral-college', 5, 'The Electoral College', function () {
    var W = 780, out = '', x0 = 30, x1 = W - 30, sc = (x1 - x0) / 538, y = 56;
    out += Rc(x0, y, 435 * sc, 40, { f: C.blu, fo: 0.5, s: C.blu, sw: 1.5 });
    out += Rc(x0 + 435 * sc, y, 100 * sc, 40, { f: C.pur, fo: 0.6, s: C.pur, sw: 1.5 });
    out += Rc(x0 + 535 * sc, y, 3 * sc, 40, { f: C.yel, s: C.yel, sw: 1 });
    out += T(x0 + 135 * sc, y + 25, '435: one for each House seat', { s: 13.5, w: 800, c: C.white });
    out += T(x0 + 435 * sc + 50 * sc, y + 19, '100', { s: 13.5, w: 800, c: C.white }) + T(x0 + 435 * sc + 50 * sc, y + 34, '2 per state', { s: 12, w: 600, c: C.white });
    out += T(x1, y + 60, '3 for Washington, D.C. (23rd Amendment) ↑', { a: 'end', s: 12.5, w: 700, c: C.yel });
    var mx = x0 + 270 * sc;
    out += Ln(mx, y - 14, mx, y + 50, { c: C.white, w: 3, dash: '6 4' });
    out += T(mx, y - 22, '270 = a majority of 538: needed to win', { s: 14, w: 800, c: C.white });
    out += T(x0, y + 60, '538 electors in all', { a: 'start', s: 12.5, w: 700, c: C.mut2 });
    y += 82;
    var f1 = [hT('A state’s electors = its House seats + its 2 senators', C.yel, 14), bT('The smallest states have 3 (for example, Wyoming). The largest, California, has 54 (for the 2024 and 2028 elections). Seats are reassigned after each census.')];
    var hf = sh(W - 52, f1) + 22;
    out += box(14, y, W - 28, hf, C.yel, 0.1) + stk(26, y + 11, W - 52, f1).m;
    y += hf + 12;
    function mini(x, yy, n, cols) { var m = ''; for (var k = 0; k < n; k++) m += Rc(x + k * 22, yy, 18, 18, { f: cols[k], r: 4 }); return m; }
    var K = [
      [C.blu, 'Winner-take-all', 'In 48 states and D.C., the candidate with the most votes in the state wins all of its electors.', function (x, yy) { return mini(x + 12, yy + 14, 6, [C.grn, C.grn, C.grn, C.grn, C.grn, C.grn]) + T(x + 150, yy + 28, 'all to the winner', { a: 'start', s: 12, w: 600, c: C.mut2 }); }],
      [C.grn, 'Maine and Nebraska', 'Two electors go to the statewide winner, and one goes to the winner of each congressional district, so their votes can split.', function (x, yy) { return mini(x + 12, yy + 14, 4, [C.grn, C.grn, C.grn, C.org]) + T(x + 106, yy + 28, 'Maine (4) can split 3–1', { a: 'start', s: 12, w: 600, c: C.mut2 }); }],
      [C.pur, 'If no one gets 270', 'The House picks the President (each state delegation gets one vote), and the Senate picks the Vice President (12th Amendment).', null],
      [C.org, 'Popular vote vs electoral vote', 'A candidate can win the Electoral College without winning the national popular vote, as in 2000 and 2016.', null]];
    for (var r = 0; r < 2; r++) {
      var list = [];
      for (var k = 0; k < 2; k++) { var c = K[r * 2 + k]; list.push({ c: c[0], ic: c[3], it: [hT(c[1], c[0]), bT(c[2])] }); }
      var res = cards(14, y, W - 28, 12, list, { top: r === 0 ? 34 : 0 });
      out += res.m; y += res.h + 12;
    }
    return svg(W, y + 2, 'How the 538 electors work: 270 to win, winner-take-all, Maine and Nebraska, and contingent elections', out);
  });

  reg('campaign-finance', 5, 'Campaign finance', function () {
    var W = 780, out = '';
    var t = table(10, 12, [128, 250, 220, 162], [['', null], ['What it is', C.blu], ['Limits (2025–2026 cycle)', C.yel], ['Donors made public?', C.grn]], [
      ['Hard money', 'Money given straight to a candidate’s campaign.', 'A person can give $3,500 per candidate per election (the primary and general count separately). A PAC can give $5,000.', 'Yes: reported to the Federal Election Commission (FEC).'],
      ['Soft money', 'Money given to parties for “party-building,” not for one candidate.', 'Unlimited until 2002; the Bipartisan Campaign Reform Act (McCain-Feingold) banned it for national parties.', 'No longer allowed for national parties.'],
      ['PACs', 'Groups tied to a business, union, or cause that pool members’ money and give it to candidates.', 'Can take up to $5,000 a year from a person; can give $5,000 per candidate per election.', 'Yes'],
      ['Super PACs', 'Spend on ads for or against candidates (independent expenditures), but cannot give to or coordinate with campaigns. Allowed after Citizens United v. FEC (2010).', 'No limits: people, corporations, and unions can give any amount.', 'Yes, to the FEC (but some money comes through groups that do not name donors).'],
      ['501(c)(4) groups', 'Nonprofit “social welfare” groups that may spend on politics as long as politics is not their main purpose.', 'No limits.', 'No: donors do not have to be named (“dark money”).']], { rowCol: [C.blu, C.mut, C.org, C.pur, C.pink] });
    out += t.m;
    var y = 12 + t.h + 14, f = stk(30, y, W - 60, [mT('A person’s limit for giving to a candidate rises with inflation every two years. Citizens United (2010): the First Amendment protects independent political spending by corporations and unions.')], 'middle');
    return svg(W, y + f.h + 12, 'Hard money, soft money, PACs, super PACs, and 501(c)(4) groups: what each is, limits, and disclosure', out + f.m);
  });

  reg('media-roles', 5, 'Roles of the media', function () {
    var W = 780, out = '', cols = [C.blu, C.yel, C.pink];
    var icons = [
      function (x, y, w) { var cx = x + w / 2, cy = y + 34, m = ''; m += Rc(cx - 34, cy - 22, 8, 44, { f: C.blu }) + Rc(cx + 26, cy - 22, 8, 44, { f: C.blu }); for (var k = 0; k < 4; k++) m += Ln(cx - 22 + k * 7, cy - 14, cx - 22 + k * 7, cy + 18, { c: C.blu, w: 2.5 }); m += Ln(cx - 26, cy - 14, cx - 4, cy - 14, { c: C.blu, w: 2.5 }) + Ar(cx - 2, cy + 2, cx + 22, cy + 2, { c: C.white, w: 2, h: 8 }); return m; },
      function (x, y, w) { var cx = x + w / 2, cy = y + 34; return Rc(cx - 46, cy - 22, 92, 44, { f: C.card2, s: C.yel, sw: 2, r: 6 }) + T(cx - 22, cy - 6, 'A', { s: 12, w: 800, c: C.mut2 }) + T(cx + 22, cy - 6, 'B', { s: 12, w: 800, c: C.mut2 }) + T(cx - 22, cy + 15, '48', { s: 17, w: 800, c: C.yel }) + T(cx + 22, cy + 15, '46', { s: 17, w: 800, c: C.yel }); },
      function (x, y, w) { var cx = x + w / 2 - 6, cy = y + 30; return Ci(cx, cy, 17, { s: C.pink, sw: 3 }) + Ln(cx + 12, cy + 12, cx + 28, cy + 28, { c: C.pink, w: 5 }) + El(cx, cy, 9, 6, { f: C.pink, fo: 0.5 }) + Ci(cx, cy, 3, { f: C.white }); }];
    var K = [['Gatekeeper', 'Decides which stories and issues get covered. That shapes what the public thinks is important (agenda setting).'],
      ['Scorekeeper', 'Keeps track of who is winning and losing: polls, fundraising, and early primary results. Coverage can build or break a candidate’s momentum.'],
      ['Watchdog', 'Investigates and exposes wrongdoing by officials. Example: The Washington Post’s reporting on Watergate (1972–1974).']];
    var list = [];
    for (var i = 0; i < 3; i++) list.push({ c: cols[i], ic: icons[i], it: [hT(K[i][0], cols[i], 16), bT(K[i][1])] });
    var r = cards(14, 14, W - 28, 12, list, { top: 66 });
    out += r.m;
    var y = 14 + r.h + 14, hb = 150;
    out += box(14, y, W - 28, hb, C.org, 0.08);
    var tx = stk(30, y + 14, 300, [hT('Horse-race coverage', C.org, 15), bT('News that focuses on who is ahead in the polls and on campaign strategy, more than on the candidates’ positions on issues.')]);
    out += tx.m;
    var t0 = 360, t1 = W - 40, lanes = [['Candidate A', 0.78, C.yel], ['Candidate B', 0.7, C.blu], ['Candidate C', 0.34, C.grn]];
    for (i = 0; i < 3; i++) {
      var ly = y + 32 + i * 38;
      out += Ln(t0, ly + 14, t1, ly + 14, { c: C.line, w: 1.5 });
      var px = t0 + (t1 - t0) * lanes[i][1];
      out += Ci(px, ly, 12, { f: lanes[i][2], s: C.ink, sw: 2 }) + T(px, ly + 4.5, lanes[i][0].slice(-1), { s: 12, w: 800, c: C.ink });
      out += T(t0, ly + 4, lanes[i][0], { a: 'start', s: 12, w: 600, c: C.mut2 });
    }
    out += Ln(t1, y + 16, t1, y + 132, { c: C.white, w: 3, dash: '5 4' }) + T(t1 - 6, y + 142, 'Election Day', { a: 'end', s: 12, w: 700, c: C.white });
    var hNeed = Math.max(tx.h + 28, 150);
    y += hNeed + 14;
    var f = stk(30, y, W - 60, [mT('Changing media: many more news choices, social media, and partisan outlets let people pick sources that match their views (echo chambers).')], 'middle');
    return svg(W, y + f.h + 12, 'The media as gatekeeper, scorekeeper, and watchdog, and horse-race coverage', out + f.m);
  });

  GV.graphNames = NAMES; GV.graphUnit = UNIT;
  var cache = {};
  GV.g = function (id) { if (!D.hasOwnProperty(id)) return ''; if (!cache[id]) cache[id] = D[id](); return cache[id]; };
})();
